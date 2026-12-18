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

//! The READONLY rule (`backend` module docs, *Failover of a regular Redis*): a regular Redis with a
//! replica fails over, the old primary stays up as a read-only replica, and the connection to it
//! stays open - a role swap. Every write on that connection is refused with `READONLY`, so the reply
//! opens the managed connection again and the refused command is sent once more.
//!
//! Two RESP doubles are the primary and its replica, behind a relay that stands for a managed
//! primary endpoint: `retarget` leads every new connection to the other server and leaves the open
//! ones where they are. Twin of the Java `ReadOnlyFailoverTest`.

use std::time::Duration;

use redis_connection::{is_read_only, RedisBackend, RedisConfig, READ_ONLY_RESET_HOLD};
use redis_test_double::{start_resp_double, BounceProxy, SharedStore};

struct Pair {
    backend: RedisBackend,
    endpoint: BounceProxy,
    first_port: u16,
    second_port: u16,
    second_store: SharedStore,
}

/// A backend through the endpoint, which leads to the first server; the heartbeat is off, so
/// that a test meets the role swap with a command.
async fn pair() -> Pair {
    let (first_port, _first_store, _journal) = start_resp_double("7.4.0").await;
    let (second_port, second_store, _journal) = start_resp_double("7.4.0").await;
    let endpoint = BounceProxy::start(first_port).await;
    let config =
        RedisConfig::new("127.0.0.1", endpoint.port(), "", false, 0, 5000).with_heartbeat(0);
    let backend = RedisBackend::connect_standalone(&config)
        .await
        .expect("backend connects");
    backend
        .query::<()>(redis::cmd("SET").arg("failover-test").arg("before"))
        .await
        .expect("a write before the failover");
    // a connection that is refused right after it was opened is kept: let this one grow past
    // the window
    tokio::time::sleep(READ_ONLY_RESET_HOLD + Duration::from_millis(100)).await;
    Pair {
        backend,
        endpoint,
        first_port,
        second_port,
        second_store,
    }
}

/// The role of a server, set on a connection of its own: `Some(port)` makes it the read-only
/// replica of that port, `None` a primary again.
async fn role(server_port: u16, replica_of: Option<u16>) {
    let client = redis::Client::open(format!("redis://127.0.0.1:{server_port}/")).expect("client");
    let mut direct = client
        .get_multiplexed_async_connection()
        .await
        .expect("a direct connection");
    let mut command = redis::cmd("REPLICAOF");
    match replica_of {
        Some(primary) => command.arg("127.0.0.1").arg(primary),
        None => command.arg("NO").arg("ONE"),
    };
    command
        .query_async::<()>(&mut direct)
        .await
        .expect("the role is set");
}

fn held(store: &SharedStore, key: &str) -> Option<Vec<u8>> {
    store
        .lock()
        .expect("store")
        .get(key.as_bytes())
        .and_then(|value| value.text().map(<[u8]>::to_vec))
}

/// The roles swap and the endpoint moves while the connection stays open: the write that the
/// old primary refuses is sent once more through the endpoint, and the caller sees its reply.
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_role_swap_under_an_open_connection_is_followed_without_a_failed_command() {
    let pair = pair().await;
    role(pair.first_port, Some(pair.second_port)).await;
    pair.endpoint.retarget(pair.second_port);

    // not declared idempotent: a refused command is sent again whatever it is
    pair.backend
        .query::<()>(redis::cmd("SET").arg("failover-test").arg("after"))
        .await
        .expect("refused by the old primary, then accepted by the new one");
    assert_eq!(1, pair.backend.lifecycle().read_only_resets());
    assert_eq!(
        Some(b"after".to_vec()),
        held(&pair.second_store, "failover-test"),
        "the write reached the new primary"
    );
    pair.backend
        .query::<()>(redis::cmd("SET").arg("failover-test").arg("again"))
        .await
        .expect("the new connection is the live one");
    assert_eq!(1, pair.backend.lifecycle().read_only_resets());
    assert_eq!(0, pair.backend.lifecycle().retries(), "no lost connection");
}

/// The endpoint has not moved yet: the new connection reaches the same read-only server. The
/// write is refused - 503, as for a Redis that cannot be reached - and a connection just opened
/// is kept, so the refusals cost one reconnect per window and not one per command.
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_server_that_stays_read_only_is_refused_and_costs_one_reconnect_per_window() {
    let pair = pair().await;
    role(pair.first_port, Some(pair.second_port)).await;

    let refused = pair
        .backend
        .query::<()>(redis::cmd("SET").arg("failover-test").arg("refused"))
        .await
        .expect_err("the server is read-only");
    assert_eq!(503, refused.status());
    assert_eq!(
        "Redis unavailable - READONLY You can't write against a read only replica.",
        refused.message()
    );
    assert_eq!(1, pair.backend.lifecycle().read_only_resets());
    pair.backend
        .query::<()>(redis::cmd("SET").arg("failover-test").arg("refused"))
        .await
        .expect_err("still read-only");
    assert_eq!(
        1,
        pair.backend.lifecycle().read_only_resets(),
        "a connection just opened is kept: no reconnect per command"
    );
    // a read is served by the replica and opens nothing again
    let read: Option<String> = pair
        .backend
        .query(redis::cmd("GET").arg("failover-test"))
        .await
        .expect("a read on the replica");
    assert_eq!(Some("before".to_string()), read);
    assert_eq!(1, pair.backend.lifecycle().read_only_resets());

    // the endpoint moves, and the first write past the window follows it
    pair.endpoint.retarget(pair.second_port);
    tokio::time::sleep(READ_ONLY_RESET_HOLD + Duration::from_millis(100)).await;
    pair.backend
        .query::<()>(redis::cmd("SET").arg("failover-test").arg("after"))
        .await
        .expect("accepted by the new primary");
    assert_eq!(2, pair.backend.lifecycle().read_only_resets());
    assert_eq!(
        Some(b"after".to_vec()),
        held(&pair.second_store, "failover-test")
    );
}

/// A caller that drives the crate's API itself through `attempt` is covered by the same rule,
/// and keeps its own error: the refusal is the crate's `ReadOnly` kind.
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_caller_of_attempt_meets_the_same_rule() {
    let pair = pair().await;
    role(pair.first_port, Some(pair.second_port)).await;

    let refused = pair
        .backend
        .attempt(redis_connection::Replay::NotIdempotent, || {
            let mut connection = pair.backend.connection();
            async move {
                redis::cmd("SET")
                    .arg("failover-test")
                    .arg("refused")
                    .query_async::<()>(&mut connection)
                    .await
            }
        })
        .await
        .expect_err("the endpoint has not moved");
    match refused {
        redis_connection::CommandError::Redis(error) => assert!(is_read_only(&error), "{error}"),
        other => panic!("a refusal, not {other}"),
    }

    pair.endpoint.retarget(pair.second_port);
    tokio::time::sleep(READ_ONLY_RESET_HOLD + Duration::from_millis(100)).await;
    pair.backend
        .attempt(redis_connection::Replay::NotIdempotent, || {
            let mut connection = pair.backend.connection();
            async move {
                redis::cmd("SET")
                    .arg("failover-test")
                    .arg("after")
                    .query_async::<()>(&mut connection)
                    .await
            }
        })
        .await
        .expect("followed to the new primary");
    assert_eq!(
        Some(b"after".to_vec()),
        held(&pair.second_store, "failover-test")
    );
}

/// Another answer of the server is no failover: nothing is opened again, and it stays a 500.
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn another_command_error_is_no_failover() {
    let pair = pair().await;
    let wrong = pair
        .backend
        .query::<()>(&redis::cmd("NOSUCHCOMMAND"))
        .await
        .expect_err("the server answers an error");
    assert_eq!(500, wrong.status(), "{}", wrong.message());
    assert_eq!(0, pair.backend.lifecycle().read_only_resets());
}

async fn length(backend: &RedisBackend, key: &str) -> i64 {
    backend
        .query(redis::cmd("LLEN").arg(key))
        .await
        .expect("LLEN")
}

/// An atomic block is refused as a whole - a read-only replica refuses each write when it is
/// queued and discards the block - so it is sent once more as one command is, and is applied
/// once.
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn an_atomic_block_that_the_old_primary_refuses_is_sent_once_more() {
    let pair = pair().await;
    role(pair.first_port, Some(pair.second_port)).await;
    pair.endpoint.retarget(pair.second_port);

    let mut block = redis::pipe();
    block
        .atomic()
        .cmd("RPUSH")
        .arg("failover-list")
        .arg("one")
        .ignore()
        .cmd("EXPIRE")
        .arg("failover-list")
        .arg(60)
        .ignore();
    pair.backend
        .query_pipeline::<()>(&block)
        .await
        .expect("refused by the old primary, then accepted by the new one");
    assert_eq!(1, pair.backend.lifecycle().read_only_resets());
    assert_eq!(1, length(&pair.backend, "failover-list").await);
}

/// A plain batch of several commands is refused command by command. One that is not idempotent
/// is not sent again: the connection is opened again, the caller sees the refusal, and the next
/// call follows the endpoint. One that is idempotent is sent once more.
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_plain_batch_is_sent_once_more_only_when_it_is_idempotent() {
    let pair = pair().await;
    role(pair.first_port, Some(pair.second_port)).await;
    pair.endpoint.retarget(pair.second_port);

    let mut pushes = redis::pipe();
    pushes
        .cmd("RPUSH")
        .arg("failover-list")
        .arg("one")
        .ignore()
        .cmd("RPUSH")
        .arg("failover-list")
        .arg("two")
        .ignore();
    let refused = pair
        .backend
        .query_pipeline::<()>(&pushes)
        .await
        .expect_err("not sent again");
    assert_eq!(503, refused.status(), "{}", refused.message());
    assert_eq!(
        "Redis unavailable - READONLY You can't write against a read only replica.",
        refused.message()
    );
    assert_eq!(1, pair.backend.lifecycle().read_only_resets());
    assert_eq!(
        0,
        length(&pair.backend, "failover-list").await,
        "nothing of the refused batch reached the new primary"
    );
    pair.backend
        .query_pipeline::<()>(&pushes)
        .await
        .expect("the next call is on the new connection");
    assert_eq!(2, length(&pair.backend, "failover-list").await);

    // the roles swap back under the open connection: an idempotent batch follows by itself
    role(pair.first_port, None).await;
    role(pair.second_port, Some(pair.first_port)).await;
    pair.endpoint.retarget(pair.first_port);
    tokio::time::sleep(READ_ONLY_RESET_HOLD + Duration::from_millis(100)).await;
    let mut writes = redis::pipe();
    writes
        .cmd("SETEX")
        .arg("failover-a")
        .arg(60)
        .arg("1")
        .ignore()
        .cmd("SETEX")
        .arg("failover-b")
        .arg(60)
        .arg("2")
        .ignore();
    pair.backend
        .query_pipeline_idempotent::<()>(&writes)
        .await
        .expect("refused, then accepted by the server that is the primary again");
    assert_eq!(2, pair.backend.lifecycle().read_only_resets());
    let read: Option<String> = pair
        .backend
        .query(redis::cmd("GET").arg("failover-b"))
        .await
        .expect("a read");
    assert_eq!(Some("2".to_string()), read);
}

/// An atomic block whose server became read-only between the queueing and `EXEC` is discarded
/// at `EXEC`, with the reason: the same refusal, read from the reason.
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_block_discarded_at_its_exec_is_the_same_refusal() {
    let pair = pair().await;
    let mut direct = redis::Client::open(format!("redis://127.0.0.1:{}/", pair.first_port))
        .expect("client")
        .get_multiplexed_async_connection()
        .await
        .expect("a direct connection");
    redis::cmd("MULTI")
        .query_async::<()>(&mut direct)
        .await
        .expect("MULTI");
    redis::cmd("RPUSH")
        .arg("failover-list")
        .arg("one")
        .query_async::<String>(&mut direct)
        .await
        .expect("queued");
    role(pair.first_port, Some(pair.second_port)).await;
    let discarded = redis::cmd("EXEC")
        .query_async::<()>(&mut direct)
        .await
        .expect_err("discarded");
    assert!(is_read_only(&discarded), "{discarded}");
    let classified = redis_connection::classify_command_error(&discarded, Duration::from_secs(5));
    assert_eq!(503, classified.status());
    assert_eq!(
        "Redis unavailable - READONLY You can't write against a read only replica.",
        classified.message()
    );
}

/// A script is refused at its first write. A server from Redis 7 on answers with the `READONLY`
/// code; an older one wraps the refusal in the script's error. Both are the same refusal.
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_script_refused_at_its_first_write_is_the_same_refusal_on_an_older_server() {
    for (version, words) in [
        (
            "7.4.12",
            "You can't write against a read only replica. script: \
             0000000000000000000000000000000000000000, on @user_script:1.",
        ),
        ("6.2.11", "You can't write against a read only replica."),
    ] {
        let (port, _store, _journal) = start_resp_double(version).await;
        role(port, Some(1)).await;
        let mut direct = redis::Client::open(format!("redis://127.0.0.1:{port}/"))
            .expect("client")
            .get_multiplexed_async_connection()
            .await
            .expect("a direct connection");
        let refused = redis::cmd("EVAL")
            .arg("return redis.call('RPUSH', KEYS[1], ARGV[1])")
            .arg(1)
            .arg("failover-list")
            .arg("one")
            .query_async::<i64>(&mut direct)
            .await
            .expect_err("refused");
        assert!(is_read_only(&refused), "{version}: {refused}");
        let classified = redis_connection::classify_command_error(&refused, Duration::from_secs(5));
        assert_eq!(503, classified.status(), "{version}");
        assert_eq!(
            format!("Redis unavailable - READONLY {words}"),
            classified.message(),
            "{version}"
        );
    }
}
