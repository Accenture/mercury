//
// Copyright 2018-2026 Accenture Technology
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

//! The store on the server it is given — the Rust twin of the Java suite's
//! `theStoreFollowsTheTopologyOfItsServer` and
//! `recordsRoundTripWhereverTheirKeysLive`.
//!
//! By default the server is the in-process double, a regular Redis. With
//! `MERCURY_TEST_REDIS=host:port` it is a server that is already running: a
//! regular Redis, the primary of a pair with a replica, or a node of a Redis
//! Cluster. The store then finds the topology by itself, as an application's
//! default does (`redis.cluster.detect=auto`), and the same test runs on it.
//!
//! Forty correlation ids give forty keys. On a regular Redis they live on one
//! server; on a Redis Cluster their slots belong to different nodes, and every
//! command must reach the node that owns its key - for the write, for the read
//! from outside the store, and for both consume strategies.

use redis_test_double as common;

use std::sync::Arc;
use std::time::Duration;

use async_trait::async_trait;
use platform_core::{
    main_application, overrides, AppError, AutoStart, EntryPoint, EventEnvelope, Platform,
    PostOffice,
};
use redis_connection::{RedisBackend, RedisConfig};
use rmpv::Value;

use minigraph_state_redis::{PERSIST_ROUTE, RETRIEVE_ROUTE};

const TIMEOUT: Duration = Duration::from_secs(8);
const GRAPH_ID: &str = "order-workflow";
const RECORDS: usize = 40;

#[main_application]
struct RedisTopologyTestApp;

#[async_trait]
impl EntryPoint for RedisTopologyTestApp {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        Ok(())
    }
}

async fn request(po: &PostOffice, route: &str, kind: &str, body: Value) -> EventEnvelope {
    po.request(
        EventEnvelope::new()
            .set_to(route)
            .set_header("type", kind)
            .set_raw_body(body),
        TIMEOUT,
    )
    .await
    .expect("round trip")
}

fn node_of(body: &Value) -> Option<&str> {
    if let Value::Map(entries) = body {
        for (key, value) in entries {
            if key.as_str() == Some("node") {
                return value.as_str();
            }
        }
    }
    None
}

/// The server under test: `MERCURY_TEST_REDIS`, or the double with a twin of the store's script.
async fn server() -> (String, u16) {
    if let Ok(address) = std::env::var("MERCURY_TEST_REDIS") {
        let (host, port) = address
            .rsplit_once(':')
            .expect("MERCURY_TEST_REDIS is host:port");
        return (
            host.to_string(),
            port.parse().expect("MERCURY_TEST_REDIS is host:port"),
        );
    }
    let twin: common::ScriptTwin = Arc::new(|call, server| {
        let key = call.keys.first().expect("one key");
        match server.get(key) {
            Some(value) => {
                server.del(key);
                common::ScriptReply::Bulk(value)
            }
            None => common::ScriptReply::Nil,
        }
    });
    let (port, _store, _journal) = common::start_resp_double_with_scripts("7.4.1", twin).await;
    ("127.0.0.1".to_string(), port)
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn records_round_trip_wherever_their_keys_live() {
    test_support::run_at_exit(platform_core::util::elastic_queue::shutdown_cleanup);
    let (host, port) = server().await;
    platform_core::resources::prepend_resource_root("tests/resources");
    overrides::set("redis.host", &host);
    overrides::set("redis.port", &port.to_string());
    AutoStart::main(vec![]).await.expect("lifecycle");
    let platform = Platform::get_instance();
    let po = PostOffice::new(&platform);

    // a second connection to the same server, through the shared backend so that it reads a key
    // on whichever node holds it: the test looks at the store's keys from outside the store
    let outside = RedisBackend::connect(
        &RedisConfig::new(host.as_str(), port, "", false, 0, 5000).with_cluster(true, false, ""),
    )
    .await
    .expect("the test's own connection");

    for i in 0..RECORDS {
        let cid = uuid::Uuid::new_v4().simple().to_string();
        let key = format!("graph:{GRAPH_ID}:{cid}");
        let envelope = Value::Map(vec![
            (Value::from("cid"), Value::from(cid.as_str())),
            (Value::from("graph"), Value::from(GRAPH_ID)),
            (Value::from("node"), Value::from("step-1")),
            (Value::from("ttl"), Value::from(30)),
            (
                Value::from("model"),
                Value::Map(vec![(Value::from("amount"), Value::from(42))]),
            ),
        ]);
        let stored = request(&po, PERSIST_ROUTE, "put", envelope).await;
        assert_eq!(200, stored.status(), "persist {i}: {:?}", stored.body());
        // the first persist opened the store's connection and detected the strategy: from here
        // on the two strategies alternate, so both run on the server under test
        minigraph_state_redis::force_consume_strategy(i % 2 == 0);
        let held: Option<Vec<u8>> = outside
            .query(redis::cmd("GET").arg(&key))
            .await
            .expect("read from outside");
        assert!(
            held.is_some(),
            "record {i} is readable on the node that holds it"
        );
        let restored = request(
            &po,
            RETRIEVE_ROUTE,
            "get",
            Value::Map(vec![
                (Value::from("cid"), Value::from(cid.as_str())),
                (Value::from("graph"), Value::from(GRAPH_ID)),
            ]),
        )
        .await;
        assert_eq!(
            200,
            restored.status(),
            "retrieve {i}: {:?}",
            restored.body()
        );
        assert_eq!(Some("step-1"), node_of(restored.body()), "record {i}");
        let gone: Option<Vec<u8>> = outside
            .query(redis::cmd("GET").arg(&key))
            .await
            .expect("read from outside");
        assert!(gone.is_none(), "record {i} is consumed");
    }
    minigraph_state_redis::force_consume_strategy(true);

    // the store follows the topology of its server: compare what it chose with what the server
    // says of itself, asked on a plain connection to the address the suite was given
    let client = redis::Client::open(format!("redis://{host}:{port}/")).expect("client");
    let mut plain = client
        .get_multiplexed_async_connection()
        .await
        .expect("a plain connection");
    let info: String = redis::cmd("INFO")
        .arg("cluster")
        .query_async(&mut plain)
        .await
        .unwrap_or_default();
    let reported = info.contains("cluster_enabled:1");
    assert_eq!(
        reported,
        outside.cluster(),
        "the test's own connection follows the server"
    );
    assert_eq!(
        reported,
        minigraph_state_redis::cluster(),
        "the store follows the server"
    );
}
