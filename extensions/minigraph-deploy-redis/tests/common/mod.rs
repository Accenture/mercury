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

//! What the suites of this crate share: a twin of the store's two scripts for the test double,
//! and the Redis a suite runs against.
//!
//! The double runs no Lua, so it answers the two scripts through this twin, which does what each
//! script does and refuses any other text. The scripts themselves run when a suite is pointed at
//! a real server: `MERCURY_TEST_REDIS=host:port` in the environment. The same steps then hold
//! against the server, so a twin that differed from its script would fail there.

#![allow(dead_code)]

use std::sync::Arc;
use std::time::Duration;

use minigraph_deploy_redis::{COMMIT, REMOVE};
use redis_connection::RedisConfig;
use redis_test_double::{
    start_resp_double_with_scripts, ScriptCall, ScriptReply, ScriptServer, ScriptTwin,
};

/// The twin of [`COMMIT`] and [`REMOVE`].
pub fn script_twin() -> ScriptTwin {
    Arc::new(|call: &ScriptCall, server: &mut ScriptServer| {
        if call.script == COMMIT.as_bytes() {
            commit(call, server)
        } else if call.script == REMOVE.as_bytes() {
            remove(call, server)
        } else {
            panic!("the twin answers the two scripts of the deployment store and no other text")
        }
    })
}

fn commit(call: &ScriptCall, server: &mut ScriptServer) -> ScriptReply {
    let (records, packs, owners) = (&call.keys[0], &call.keys[1], &call.keys[2]);
    let (set, digest) = (&call.args[0], &call.args[1]);
    let ids = &call.args[6..];
    let mut taken = Vec::new();
    for id in ids {
        if let Some(owner) = server.hget(owners, id) {
            if &owner != set {
                taken.push(id.clone());
                taken.push(owner);
            }
        }
    }
    if !taken.is_empty() {
        taken.insert(0, b"conflict".to_vec());
        return ScriptReply::Array(taken);
    }
    let held = server.hget(records, set);
    if let Some(held) = &held {
        if contains(held, digest) {
            return ScriptReply::Array(vec![b"same".to_vec(), held.clone()]);
        }
    }
    release(server, owners, set);
    for id in ids {
        server.hset(owners, id, set);
    }
    server.hset(packs, set, &call.args[3]);
    server.hset(records, set, &call.args[2]);
    let op = if held.is_some() { "update" } else { "add" };
    let event = serde_json::json!({
        "op": op,
        "set": text(set),
        "sha256": text(digest),
        "origin": text(&call.args[4]),
    });
    server.publish(&call.args[5], event.to_string().as_bytes());
    match held {
        Some(held) => ScriptReply::Array(vec![op.as_bytes().to_vec(), held]),
        None => ScriptReply::Array(vec![op.as_bytes().to_vec()]),
    }
}

fn remove(call: &ScriptCall, server: &mut ScriptServer) -> ScriptReply {
    let (records, packs, owners) = (&call.keys[0], &call.keys[1], &call.keys[2]);
    let set = &call.args[0];
    let Some(held) = server.hget(records, set) else {
        return ScriptReply::Nil;
    };
    server.hdel(records, set);
    server.hdel(packs, set);
    release(server, owners, set);
    let event =
        serde_json::json!({"op": "delete", "set": text(set), "origin": text(&call.args[1])});
    server.publish(&call.args[2], event.to_string().as_bytes());
    ScriptReply::Bulk(held)
}

/// Every graph id the set owns is given up.
fn release(server: &mut ScriptServer, owners: &[u8], set: &[u8]) {
    for (id, owner) in server.hgetall(owners) {
        if owner == set {
            server.hdel(owners, &id);
        }
    }
}

fn contains(text: &[u8], part: &[u8]) -> bool {
    !part.is_empty() && text.windows(part.len()).any(|window| window == part)
}

fn text(bytes: &[u8]) -> String {
    String::from_utf8_lossy(bytes).into_owned()
}

/// The Redis a suite runs against: the double with the twin, or the server the environment names.
pub struct Server {
    pub host: String,
    pub port: u16,
    /// True for a real server: the scripts themselves run, and other suites may share it.
    pub real: bool,
}

impl Server {
    pub async fn start() -> Server {
        if let Ok(address) = std::env::var("MERCURY_TEST_REDIS") {
            let (host, port) = address
                .rsplit_once(':')
                .expect("MERCURY_TEST_REDIS is host:port");
            return Server {
                host: host.to_string(),
                port: port.parse().expect("MERCURY_TEST_REDIS is host:port"),
                real: true,
            };
        }
        let (port, _store, _journal) = start_resp_double_with_scripts("7.4.0", script_twin()).await;
        Server {
            host: "127.0.0.1".to_string(),
            port,
            real: false,
        }
    }

    pub fn settings(&self) -> RedisConfig {
        settings(&self.host, self.port)
    }

    /// A plain client, for what a suite reads and writes beside the store.
    pub async fn client(&self) -> redis::aio::MultiplexedConnection {
        redis::Client::open(format!("redis://{}:{}/", self.host, self.port))
            .expect("a client")
            .get_multiplexed_async_connection()
            .await
            .expect("a connection")
    }

    /// A subscription to one channel.
    pub async fn subscribe(&self, channel: &str) -> redis::aio::PubSub {
        let mut pubsub = redis::Client::open(format!("redis://{}:{}/", self.host, self.port))
            .expect("a client")
            .get_async_pubsub()
            .await
            .expect("a subscription");
        pubsub.subscribe(channel).await.expect("subscribed");
        pubsub
    }
}

/// Connection settings without a heartbeat and with a short deadline, so that an unreachable
/// Redis is reported soon.
pub fn settings(host: &str, port: u16) -> RedisConfig {
    RedisConfig::new(host, port, "", false, 0, 2000).with_heartbeat(0)
}

/// Wait until the condition holds, at most for the time given.
pub async fn until(limit: Duration, condition: impl Fn() -> bool) -> bool {
    let started = std::time::Instant::now();
    while started.elapsed() < limit {
        if condition() {
            return true;
        }
        tokio::time::sleep(Duration::from_millis(25)).await;
    }
    condition()
}
