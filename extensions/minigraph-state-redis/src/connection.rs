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

//! Lazily initialized, shared Redis connection for the graph state-store
//! functions — Rust port of the Java `RedisStateConnection`.
//!
//! The connection is the shared `mercury-redis-connection` backend, as in the
//! Java module, so the store runs on a regular Redis (one primary, with or
//! without replicas) and on a Redis Cluster alike: `redis.cluster.detect=auto`,
//! the default, asks the server which one it is, and otherwise
//! `redis.cluster.mode` decides. Every operation of the store is one command on
//! one key, so on a cluster the client sends it to the node that owns the key's
//! slot and no command spans two slots.
//!
//! The connection is created on first use, so an application that includes
//! this extension boots normally even when Redis is unreachable — the first
//! suspend or resume then fails loudly instead. A failed first connection is
//! not cached: the next call retries, with the configuration and the topology
//! read afresh.
//!
//! Configuration keys (shared with the cache, the sync-over-async family and
//! the deployment store, so an application configures Redis once):
//! `redis.host`, `redis.port`, `redis.username`, `redis.password`, `redis.ssl`,
//! `redis.database`, `redis.timeout.ms`, `redis.cluster.detect`,
//! `redis.cluster.mode` and `redis.cluster.nodes` — all resolvable through the
//! usual `${ENV_VAR:default}` substitution, e.g.
//! `redis.password=${REDIS_PASSWORD:}`.
//!
//! `redis.timeout.ms` is the one deadline of a round trip, as the Java store
//! gives it to Lettuce. The `redis` crate has timeouts of its own - 500 ms for
//! a response, one second for a connection attempt - so the backend builds its
//! connection with the configured value for both; left at the crate's defaults
//! they answered first.

use std::sync::atomic::{AtomicBool, Ordering};

use platform_core::AppError;
use redis_connection::{ConnectError, RedisBackend, RedisConfig, BASE_PREFIX};
use tokio::sync::OnceCell;

/// One shared namespace so a workflow suspended by one application instance
/// can resume on any other instance sharing the same Redis.
const KEY_NAMESPACE: &str = "graph:";

/// Compose the store key: `graph:{graph_id}:{cid}`, or
/// `graph:{graph_id}:{cid}:{index}` for one iteration of a `for_each` fan-out
/// (Java `RedisStateConnection.storeKey`).
///
/// The graph ID scopes the record, so the same business correlation ID may
/// suspend independently in each domain's graph and in each subgraph - a
/// resume only ever sees its own graph's record. The index scopes it one level
/// further, because every iteration of a fan-out inherits the parent's
/// correlation ID by design and would otherwise share one record.
///
/// The index is appended ONLY when there is one. Every other record keeps the
/// two-segment key it has always had, so a single delegation is unaffected and
/// records written before this feature stay reachable. The key format is a
/// cross-engine contract: a mixed Java/Rust fleet sharing one Redis must
/// compose it identically.
pub(crate) fn store_key(graph_id: &str, cid: &str, index: Option<&str>) -> String {
    match index.map(str::trim).filter(|index| !index.is_empty()) {
        Some(index) => format!("{KEY_NAMESPACE}{graph_id}:{cid}:{index}"),
        None => format!("{KEY_NAMESPACE}{graph_id}:{cid}"),
    }
}

const REDIS_VERSION: &str = "redis_version:";
const UNKNOWN: &str = "unknown";

/// GET and DEL as one script on one key, for a server without GETDEL (the Java
/// `RedisStateConnection.CONSUME_SCRIPT`, the same text). A script runs as a
/// whole, so the pair is atomic on a regular Redis and on a Redis Cluster,
/// where the client sends the script to the node that owns the key. A
/// MULTI/EXEC transaction is tied to one connection to one node.
pub(crate) const CONSUME_SCRIPT: &str =
    "local v = redis.call('GET', KEYS[1]) if v then redis.call('DEL', KEYS[1]) end return v";

static BACKEND: OnceCell<RedisBackend> = OnceCell::const_new();

/// Whether the connected server supports GETDEL (Redis 6.2+). Enterprise
/// deployments rarely control their managed Redis version (AWS/Azure/GCP),
/// and the redis-standalone Windows binary is 5.0.14 — detected once from
/// `INFO server` when the shared backend is first built. Because the backend
/// reconnects internally, a mid-run failover to a DIFFERENT-version server
/// keeps the detected strategy (the Java port has the same exposure).
static NATIVE_GETDEL: AtomicBool = AtomicBool::new(true);

/// True when the consume strategy is native GETDEL (Redis 6.2+); false
/// selects the equally atomic script that pairs GET with DEL.
pub(crate) fn native_getdel() -> bool {
    NATIVE_GETDEL.load(Ordering::Relaxed)
}

/// The store's shared backend, connecting on first use (Java
/// `RedisStateConnection.commands()`). The backend is a cheap clone over one
/// multiplexed connection - the managed, reconnecting one on a regular Redis,
/// the cluster connection on a Redis Cluster - and a command is issued through
/// it the same way for both.
pub(crate) async fn backend() -> Result<RedisBackend, AppError> {
    BACKEND
        .get_or_try_init(connect)
        .await
        .cloned()
        .map_err(|e| AppError::new(500, format!("Redis unavailable - {e}")))
}

/// True when the store's backend is open and talks to a Redis Cluster.
pub fn cluster() -> bool {
    BACKEND.get().is_some_and(RedisBackend::cluster)
}

/// Force the consume strategy (true = native GETDEL, false = the script), for a
/// suite that runs both on one server (Java `overrideConsumeStrategy`). The
/// first connection detects the strategy, so a suite forces it after that.
#[doc(hidden)]
pub fn force_consume_strategy(native: bool) {
    NATIVE_GETDEL.store(native, Ordering::Relaxed);
}

async fn connect() -> Result<RedisBackend, ConnectError> {
    let config = RedisConfig::from_prefix(BASE_PREFIX);
    // establishes the first connection now, so an unreachable Redis fails
    // loudly on the first suspend/resume instead of hanging silently
    let backend = RedisBackend::connect(&config).await?;
    // detect the consume strategy from the server version - an undetectable
    // version selects the scripted fallback, which works everywhere
    let mut probe = backend.connection();
    let version = match tokio::time::timeout(
        config.timeout(),
        redis::cmd("INFO")
            .arg("server")
            .query_async::<redis::Value>(&mut probe),
    )
    .await
    {
        Ok(Ok(info)) => redis_version_in(&info),
        _ => UNKNOWN.to_string(),
    };
    let getdel = supports_getdel(&version);
    NATIVE_GETDEL.store(getdel, Ordering::Relaxed);
    let topology = if backend.cluster() {
        "a Redis Cluster".to_string()
    } else {
        format!("database {}", config.database())
    };
    log::info!(
        "Graph state store connected to Redis at {} ({topology}, Redis {version}, consume via {})",
        backend.endpoint(),
        if getdel { "GETDEL" } else { "scripted GET+DEL" }
    );
    Ok(backend)
}

/// The server version in the reply to `INFO server`. A regular Redis answers
/// one text; a cluster connection asks every primary and answers one text per
/// node, so the reply is searched wherever its texts are - the first version
/// found is the cluster's, or "unknown".
fn redis_version_in(reply: &redis::Value) -> String {
    match reply {
        redis::Value::BulkString(bytes) => redis_version(&String::from_utf8_lossy(bytes)),
        redis::Value::SimpleString(text) => redis_version(text),
        redis::Value::VerbatimString { text, .. } => redis_version(text),
        redis::Value::Array(items) | redis::Value::Set(items) => first_version(items.iter()),
        redis::Value::Map(entries) => first_version(entries.iter().map(|(_, value)| value)),
        _ => UNKNOWN.to_string(),
    }
}

fn first_version<'a>(values: impl Iterator<Item = &'a redis::Value>) -> String {
    values
        .map(redis_version_in)
        .find(|version| version != UNKNOWN)
        .unwrap_or_else(|| UNKNOWN.to_string())
}

/// Extract the server version from `INFO server` output, or "unknown" when
/// absent (Java `RedisStateConnection.redisVersion`).
fn redis_version(server_info: &str) -> String {
    for line in server_info.lines() {
        if let Some(version) = line.strip_prefix(REDIS_VERSION) {
            return version.trim().to_string();
        }
    }
    UNKNOWN.to_string()
}

/// GETDEL needs Redis 6.2 or later; an unparseable version selects the
/// scripted fallback, which works on every server (Java
/// `RedisStateConnection.supportsGetdel`).
fn supports_getdel(version: &str) -> bool {
    let mut parts = version.split('.');
    let (Some(major), Some(minor)) = (parts.next(), parts.next()) else {
        return false;
    };
    match (major.parse::<i32>(), minor.parse::<i32>()) {
        (Ok(major), Ok(minor)) => major > 6 || (major == 6 && minor >= 2),
        _ => false,
    }
}

#[cfg(test)]
mod tests {
    use super::{redis_version, store_key, supports_getdel};

    /// The Java-identical key composition: two segments for an ordinary
    /// record, the iteration appended as a third segment only when present.
    #[test]
    fn store_key_appends_the_iteration_only_when_present() {
        assert_eq!(
            "graph:order-workflow:cid-1",
            store_key("order-workflow", "cid-1", None)
        );
        assert_eq!(
            "graph:order-workflow:cid-1",
            store_key("order-workflow", "cid-1", Some("")),
            "a blank index is no index, not an empty segment"
        );
        assert_eq!(
            "graph:order-workflow:cid-1",
            store_key("order-workflow", "cid-1", Some("  "))
        );
        assert_eq!(
            "graph:order-workflow:cid-1:0",
            store_key("order-workflow", "cid-1", Some("0"))
        );
        assert_eq!(
            "graph:order-workflow:cid-1:2",
            store_key("order-workflow", "cid-1", Some(" 2 ")),
            "trimmed like the cid - padding must not split one iteration across two keys"
        );
    }

    #[test]
    fn version_is_extracted_from_info_server_output() {
        let info = "# Server\r\nredis_version:6.2.7\r\nredis_git_sha1:0\r\n";
        assert_eq!("6.2.7", redis_version(info));
        assert_eq!("5.0.14.1", redis_version("redis_version:5.0.14.1\n"));
        assert_eq!("unknown", redis_version("# Server\nos:Linux\n"));
        assert_eq!("unknown", redis_version(""));
    }

    #[test]
    fn getdel_needs_redis_6_2_or_later() {
        for version in ["6.2.0", "6.2.7", "7.4.1", "8.0"] {
            assert!(supports_getdel(version), "{version} must use GETDEL");
        }
        for version in ["6.0.9", "3.0.504", "unknown", "x.y.z", "7"] {
            assert!(!supports_getdel(version), "{version} must use the fallback");
        }
        // the Windows community binary reports four segments - major 5 fails the gate
        assert!(!supports_getdel("5.0.14.1"));
    }
}
