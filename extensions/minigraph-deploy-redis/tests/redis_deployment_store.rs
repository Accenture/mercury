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

//! The contract of the Redis deployment store - the twin of the Java `RedisDeploymentStoreTest`:
//! a commit writes the record and the package and announces an `add`; the same bytes again write
//! nothing and announce nothing; a new version is an `update` and returns the record it replaced;
//! a graph id another set owns is refused and nothing is written; a removal deletes the record,
//! the package and the ownership and announces a `delete`; the keys carry the namespace in one
//! hash tag and never expire; a store that cannot be reached says why, and the next command tries
//! again. Against the test double the two scripts are answered by their twin; with
//! `MERCURY_TEST_REDIS=host:port` the scripts themselves run on that server.

mod common;

use std::collections::BTreeMap;
use std::sync::atomic::{AtomicU16, Ordering};
use std::sync::Arc;
use std::time::Duration;

use common::Server;
use futures_util::StreamExt;
use knowledge_graph::deployment_store::{CommitError, DeploymentStore};
use minigraph_deploy_redis::{RedisDeploymentStore, COMMIT, REMOVE};
use redis::AsyncCommands;
use sha2::{Digest, Sha256};

const ORIGIN: &str = "instance-a";

struct Fixture {
    server: Server,
    store: RedisDeploymentStore,
    namespace: String,
    events: redis::aio::PubSub,
}

impl Fixture {
    /// A store in a namespace of the test's own, and a subscription to its channel.
    async fn start(name: &str) -> Fixture {
        let server = Server::start().await;
        let namespace = format!("unit-{name}-{}", std::process::id());
        let settings = server.settings();
        let store = RedisDeploymentStore::new(move || settings.clone(), &namespace, ORIGIN);
        let events = server.subscribe(store.channel()).await;
        let fixture = Fixture {
            server,
            store,
            namespace,
            events,
        };
        fixture.clear().await;
        fixture
    }

    fn key(&self, part: &str) -> String {
        format!("graphset:{{{}}}:{part}", self.namespace)
    }

    /// Nothing of the test is left in a server that outlives it.
    async fn clear(&self) {
        let mut client = self.server.client().await;
        for part in ["records", "packs", "owners"] {
            let _: i64 = client.del(self.key(part)).await.expect("DEL");
        }
    }

    async fn field(&self, part: &str, field: &str) -> Option<Vec<u8>> {
        let mut client = self.server.client().await;
        client.hget(self.key(part), field).await.expect("HGET")
    }

    /// The next event of the channel, or `None` when none arrives in the time given.
    async fn event(&mut self, wait: Duration) -> Option<serde_json::Value> {
        let mut messages = self.events.on_message();
        match tokio::time::timeout(wait, messages.next()).await {
            Ok(Some(message)) => serde_json::from_slice(message.get_payload_bytes()).ok(),
            _ => None,
        }
    }

    async fn announced(&mut self) -> serde_json::Value {
        self.event(Duration::from_secs(3))
            .await
            .expect("an event is announced")
    }

    async fn nothing_announced(&mut self) {
        let event = self.event(Duration::from_millis(300)).await;
        assert!(event.is_none(), "no event is expected: {event:?}");
    }
}

fn sha256(bytes: &[u8]) -> String {
    Sha256::digest(bytes)
        .iter()
        .map(|b| format!("{b:02x}"))
        .collect()
}

fn record(set: &str, version: &str, digest: &str) -> String {
    format!("set: {set}\nversion: '{version}'\nsha256: {digest}\n")
}

fn ids(names: &[&str]) -> Vec<String> {
    names.iter().map(|name| name.to_string()).collect()
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_commit_writes_the_record_and_the_package_and_announces_an_add() {
    let mut f = Fixture::start("commit").await;
    let pack = b"the package's bytes \x00\xff".to_vec();
    let digest = sha256(&pack);
    let text = record("alpha", "1", &digest);

    let replaced = f
        .store
        .commit(
            "alpha",
            &digest,
            &text,
            &pack,
            &ids(&["alpha", "alpha-sub"]),
        )
        .expect("committed");
    assert_eq!(None, replaced, "an add replaces nothing");

    assert_eq!(
        Some(text.clone().into_bytes()),
        f.field("records", "alpha").await
    );
    assert_eq!(Some(pack.clone()), f.field("packs", "alpha").await);
    assert_eq!(Some(b"alpha".to_vec()), f.field("owners", "alpha").await);
    assert_eq!(
        Some(b"alpha".to_vec()),
        f.field("owners", "alpha-sub").await
    );
    let event = f.announced().await;
    assert_eq!("add", event["op"]);
    assert_eq!("alpha", event["set"]);
    assert_eq!(digest.as_str(), event["sha256"]);
    assert_eq!(ORIGIN, event["origin"]);

    let expected: BTreeMap<String, String> = [("alpha".to_string(), text.clone())].into();
    assert_eq!(expected, f.store.records().expect("records"));
    assert_eq!(Some(text), f.store.record_of("alpha").expect("record"));
    assert_eq!(Some(pack), f.store.pack_of("alpha").expect("package"));
    assert_eq!(None, f.store.record_of("no-such-set").expect("record"));
    assert_eq!(None, f.store.pack_of("no-such-set").expect("package"));
    f.clear().await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn the_same_bytes_again_write_nothing_and_announce_nothing() {
    let mut f = Fixture::start("same").await;
    let pack = b"one package".to_vec();
    let digest = sha256(&pack);
    let text = record("alpha", "1", &digest);
    f.store
        .commit("alpha", &digest, &text, &pack, &ids(&["alpha"]))
        .expect("committed");
    assert_eq!("add", f.announced().await["op"]);

    // the store's record names the digest: the record is returned, and the upload changed nothing
    let later = record("alpha", "written-later", &digest);
    let held = f
        .store
        .commit("alpha", &digest, &later, &pack, &ids(&["alpha"]))
        .expect("answered");
    assert_eq!(Some(text.clone()), held);
    assert_eq!(Some(text.into_bytes()), f.field("records", "alpha").await);
    f.nothing_announced().await;
    f.clear().await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_new_version_is_an_update_and_returns_the_record_it_replaced() {
    let mut f = Fixture::start("update").await;
    let (first, second) = (b"version one".to_vec(), b"version two".to_vec());
    let (digest_1, digest_2) = (sha256(&first), sha256(&second));
    let (text_1, text_2) = (
        record("alpha", "1", &digest_1),
        record("alpha", "2", &digest_2),
    );
    f.store
        .commit(
            "alpha",
            &digest_1,
            &text_1,
            &first,
            &ids(&["alpha", "alpha-sub"]),
        )
        .expect("committed");
    assert_eq!("add", f.announced().await["op"]);

    let replaced = f
        .store
        .commit("alpha", &digest_2, &text_2, &second, &ids(&["alpha"]))
        .expect("committed");
    assert_eq!(Some(text_1), replaced);
    let event = f.announced().await;
    assert_eq!("update", event["op"]);
    assert_eq!(digest_2.as_str(), event["sha256"]);
    assert_eq!(Some(text_2.into_bytes()), f.field("records", "alpha").await);
    assert_eq!(Some(second), f.field("packs", "alpha").await);
    // the graph id the new version no longer holds is given up
    assert_eq!(Some(b"alpha".to_vec()), f.field("owners", "alpha").await);
    assert_eq!(None, f.field("owners", "alpha-sub").await);
    f.clear().await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_graph_id_another_set_owns_is_refused_and_nothing_is_written() {
    let mut f = Fixture::start("conflict").await;
    let owner = b"the owner".to_vec();
    let digest = sha256(&owner);
    f.store
        .commit(
            "owner",
            &digest,
            &record("owner", "1", &digest),
            &owner,
            &ids(&["owner", "shared"]),
        )
        .expect("committed");
    assert_eq!("add", f.announced().await["op"]);

    let second = b"the second".to_vec();
    let digest = sha256(&second);
    let refused = f.store.commit(
        "second",
        &digest,
        &record("second", "1", &digest),
        &second,
        &ids(&["second", "shared"]),
    );
    match refused {
        Err(CommitError::Conflict(taken)) => {
            let expected: BTreeMap<String, String> =
                [("shared".to_string(), "owner".to_string())].into();
            assert_eq!(expected, taken);
        }
        other => panic!(
            "a conflict is expected: {:?}",
            other.map_err(|_| "unavailable")
        ),
    }
    assert_eq!(None, f.field("records", "second").await);
    assert_eq!(None, f.field("packs", "second").await);
    assert_eq!(None, f.field("owners", "second").await);
    assert_eq!(Some(b"owner".to_vec()), f.field("owners", "shared").await);
    f.nothing_announced().await;
    f.clear().await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_removal_deletes_the_record_the_package_and_the_ownership_and_announces_a_delete() {
    let mut f = Fixture::start("remove").await;
    let pack = b"to be removed".to_vec();
    let digest = sha256(&pack);
    let text = record("alpha", "1", &digest);
    f.store
        .commit(
            "alpha",
            &digest,
            &text,
            &pack,
            &ids(&["alpha", "alpha-sub"]),
        )
        .expect("committed");
    assert_eq!("add", f.announced().await["op"]);

    assert_eq!(Some(text), f.store.remove("alpha").expect("removed"));
    let event = f.announced().await;
    assert_eq!("delete", event["op"]);
    assert_eq!("alpha", event["set"]);
    assert_eq!(ORIGIN, event["origin"]);
    assert_eq!(None, f.field("records", "alpha").await);
    assert_eq!(None, f.field("packs", "alpha").await);
    assert_eq!(None, f.field("owners", "alpha").await);
    assert_eq!(None, f.field("owners", "alpha-sub").await);

    // a set the store does not hold: nothing removed, nothing announced
    assert_eq!(None, f.store.remove("alpha").expect("answered"));
    f.nothing_announced().await;

    f.store.announce_sync().expect("announced");
    let event = f.announced().await;
    assert_eq!("sync", event["op"]);
    assert_eq!(ORIGIN, event["origin"]);
    f.clear().await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn the_keys_carry_the_namespace_in_one_hash_tag_and_never_expire() {
    let f = Fixture::start("keys").await;
    assert_eq!(
        format!("redis graphset:{{{}}}", f.namespace),
        f.store.describe()
    );
    assert_eq!(f.key("events"), f.store.channel());
    let pack = b"kept".to_vec();
    let digest = sha256(&pack);
    f.store
        .commit(
            "alpha",
            &digest,
            &record("alpha", "1", &digest),
            &pack,
            &ids(&["alpha"]),
        )
        .expect("committed");
    let mut client = f.server.client().await;
    for part in ["records", "packs", "owners"] {
        let key = f.key(part);
        assert!(key.contains(&format!("{{{}}}", f.namespace)), "{key}");
        let ttl: i64 = client.ttl(&key).await.expect("TTL");
        assert_eq!(-1, ttl, "{key} never expires");
    }
    assert!(RedisDeploymentStore::is_valid_namespace(
        "settlement-engine"
    ));
    for refused in ["", "a b", "a{b", "a}b", "tab\tbed"] {
        assert!(
            !RedisDeploymentStore::is_valid_namespace(refused),
            "'{refused}'"
        );
    }
    f.clear().await;
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_store_that_cannot_be_reached_says_why_and_the_next_command_tries_again() {
    let server = Server::start().await;
    // a port nothing listens on: bound, read and given up
    let closed = std::net::TcpListener::bind("127.0.0.1:0")
        .expect("a port")
        .local_addr()
        .expect("its address")
        .port();
    let port = Arc::new(AtomicU16::new(closed));
    let (host, read) = (server.host.clone(), port.clone());
    let namespace = format!("unit-unreachable-{}", std::process::id());
    let store = RedisDeploymentStore::new(
        move || common::settings(&host, read.load(Ordering::SeqCst)),
        &namespace,
        ORIGIN,
    );
    let named = format!("Redis at {}:{closed} - ", server.host);

    let failure = store.records().expect_err("unreachable");
    assert!(failure.reason().starts_with(&named), "{}", failure.reason());
    let failure = store.record_of("alpha").expect_err("unreachable");
    assert!(failure.reason().starts_with(&named), "{}", failure.reason());
    match store.commit("alpha", "digest", "record", b"pack", &ids(&["alpha"])) {
        Err(CommitError::Unavailable(failure)) => {
            assert!(failure.reason().starts_with(&named), "{}", failure.reason())
        }
        _ => panic!("an unreachable store refuses a commit"),
    }
    assert!(store.remove("alpha").is_err());
    assert!(store.announce_sync().is_err());

    // the settings are read when a connection is opened: Redis is there now
    port.store(server.port, Ordering::SeqCst);
    assert_eq!(None, store.record_of("alpha").expect("reached"));

    store.close();
    let failure = store.records().expect_err("closed");
    assert!(
        failure.reason().ends_with("is closed"),
        "{}",
        failure.reason()
    );
}

/// The two scripts are the Java extension's text, so that the store an application's Java and
/// Rust instances share is changed by one script whichever instance took the upload. The
/// digests are those of the text blocks in the Java `RedisDeploymentStore`.
#[test]
fn the_scripts_are_the_java_extensions() {
    assert_eq!(
        "d2959ac0311dba299c3e35c5710063cc0fc4e66bf9c91028c39c7ec05cac4465",
        sha256(COMMIT.as_bytes())
    );
    assert_eq!(
        "5de82d18ba71bd0763a7a089827f24cbe37048438f148014bb2e81080d362fae",
        sha256(REMOVE.as_bytes())
    );
}
