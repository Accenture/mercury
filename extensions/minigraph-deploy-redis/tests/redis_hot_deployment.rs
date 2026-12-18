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

//! Hot deployment over the Redis deployment store, end to end - the twin of the Java
//! `RedisHotDeploymentTest`: one booted application with this crate linked and
//! `graph.hot.store=redis`, and a second store object in the place of another instance. A set
//! deployed here is committed to the store and announced; a set another instance commits is
//! loaded here, then replaced, then removed; a graph id another set owns in the store is refused
//! by the store; a set whose record the store lost is kept until a sync; the health function
//! follows the subscription; Redis stopped while the instance runs; an instance that starts
//! while Redis is down gets its sets when Redis returns.
//!
//! The instance reaches Redis through a relay, so that the suite can take Redis away and bring
//! it back; the other instance reaches it directly. Against the test double the two scripts are
//! answered by their twin; with `MERCURY_TEST_REDIS=host:port` the scripts themselves run. When
//! that server is a node of a Redis Cluster the subscription still passes through the relay, and
//! the commands do not - a cluster client reaches the nodes at their own addresses - so the two
//! steps that take Redis away are left out there, and the run says so.

mod common;

use std::collections::BTreeMap;
use std::sync::Once;
use std::time::Duration;

use async_trait::async_trait;
use common::{until, Server};
use event_script::conversions::{display, from_json};
use futures_util::StreamExt;
use knowledge_graph::deployment_store::DeploymentStore;
use knowledge_graph::hot_deployment::{self, SetStatus};
use knowledge_graph::{graph_set, graphs};
use minigraph_deploy_redis::{RedisDeploymentStore, HEALTH_ROUTE};
use platform_core::{
    main_application, overrides, AppError, AutoStart, EntryPoint, EventEnvelope, Platform,
    PostOffice,
};
use redis::AsyncCommands;
use redis_test_double::BounceProxy;
use rmpv::Value;
use sha2::{Digest, Sha256};

const NAMESPACE: &str = "unit-hot";
const STORE: &str = "redis graphset:{unit-hot}";
const WAIT: Duration = Duration::from_secs(15);

#[main_application]
struct DeployRedisTestApp;

#[async_trait]
impl EntryPoint for DeployRedisTestApp {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        log::info!("graphs compiled: {}", graphs::get_all_graphs().len());
        Ok(())
    }
}

/// The Redis of the run, the relay this instance reaches it through, and another instance.
struct World {
    server: Server,
    proxy: BounceProxy,
    other: RedisDeploymentStore,
}

impl World {
    async fn start() -> World {
        let server = Server::start().await;
        let proxy = BounceProxy::start(server.port).await;
        let settings = server.settings();
        let other = RedisDeploymentStore::new(move || settings.clone(), NAMESPACE, "other");
        let world = World {
            server,
            proxy,
            other,
        };
        world.clear().await;
        world
    }

    fn key(part: &str) -> String {
        format!("graphset:{{{NAMESPACE}}}:{part}")
    }

    /// Nothing of the suite is left in a server that outlives it.
    async fn clear(&self) {
        let mut client = self.server.client().await;
        for part in ["records", "packs", "owners"] {
            let _: i64 = client.del(Self::key(part)).await.expect("DEL");
        }
    }

    /// The store loses a set and nothing is announced.
    async fn lose(&self, set: &str) {
        let mut client = self.server.client().await;
        for part in ["records", "packs", "owners"] {
            let _: i64 = client.hdel(Self::key(part), set).await.expect("HDEL");
        }
    }

    /// The record and the package of a set as this engine writes them, with the set deployed
    /// nowhere afterwards: what another instance commits.
    fn written(&self, bytes: &[u8]) -> (String, Vec<u8>) {
        let done = hot_deployment::deploy(bytes, None).expect("deployed");
        let record = self
            .other
            .record_of(&done.set)
            .expect("store")
            .expect("record");
        hot_deployment::undeploy(&done.set).expect("undeployed");
        assert!(!graphs::graph_exists(&done.set));
        (record, bytes.to_vec())
    }
}

fn graph(id: &str, answer: &str) -> Value {
    from_json(&serde_json::json!({
        "nodes": [
            {"alias": "root", "types": ["Root"],
             "properties": {"purpose": "a set deployed through Redis", "name": id}},
            {"alias": "end", "types": ["End"],
             "properties": {"skill": "graph.data.mapper", "mapping": [format!("text({answer}) -> output.body")]}}],
        "connections": [{"source": "root", "target": "end", "relations": [{"type": "done", "properties": {}}]}]
    }))
}

fn pack(set_name: &str, version: &str, answer: &str) -> Vec<u8> {
    let models: BTreeMap<String, Value> = [(set_name.to_string(), graph(set_name, answer))].into();
    let fields = vec![("version".to_string(), version.to_string())];
    graph_set::pack(set_name, &fields, &models).expect("a set")
}

/// A set that holds its main graph and one subgraph.
fn pack_with(set_name: &str, subgraph: &str) -> Vec<u8> {
    let models: BTreeMap<String, Value> = [
        (set_name.to_string(), graph(set_name, "main")),
        (subgraph.to_string(), graph(subgraph, "sub")),
    ]
    .into();
    let fields = vec![("version".to_string(), "1".to_string())];
    graph_set::pack(set_name, &fields, &models).expect("a set")
}

fn sha256(bytes: &[u8]) -> String {
    Sha256::digest(bytes)
        .iter()
        .map(|b| format!("{b:02x}"))
        .collect()
}

fn ids(names: &[&str]) -> Vec<String> {
    names.iter().map(|name| name.to_string()).collect()
}

/// The list's row of a set on this instance.
fn row(set: &str) -> Option<SetStatus> {
    hot_deployment::list()
        .expect("the list")
        .into_iter()
        .find(|row| row.set == set)
}

fn version_here(set: &str) -> Option<String> {
    if !graphs::graph_exists(set) {
        return None;
    }
    row(set).map(|row| row.version)
}

fn message(reply: &EventEnvelope) -> String {
    match reply.body() {
        Value::Map(entries) => entries
            .iter()
            .find(|(k, _)| k.as_str() == Some("message"))
            .map(|(_, v)| display(v))
            .unwrap_or_else(|| display(reply.body())),
        other => display(other),
    }
}

fn field(reply: &EventEnvelope, name: &str) -> String {
    match reply.body() {
        Value::Map(entries) => entries
            .iter()
            .find(|(k, _)| k.as_str() == Some(name))
            .map(|(_, v)| display(v))
            .unwrap_or_default(),
        _ => String::new(),
    }
}

async fn ask(po: &PostOffice, route: &str, kind: Option<&str>) -> EventEnvelope {
    let mut event = EventEnvelope::new().set_to(route);
    if let Some(kind) = kind {
        event = event.set_header("type", kind);
    }
    po.request(event, Duration::from_secs(20))
        .await
        .expect("an answer")
}

async fn health(po: &PostOffice) -> EventEnvelope {
    ask(po, HEALTH_ROUTE, Some("health")).await
}

/// Wait until the health function answers the status, and return its answer.
async fn health_becomes(po: &PostOffice, status: i32) -> EventEnvelope {
    let started = std::time::Instant::now();
    loop {
        let reply = health(po).await;
        if reply.status() == status || started.elapsed() > WAIT {
            assert_eq!(status, reply.status(), "{}", message(&reply));
            return reply;
        }
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
}

async fn boot(world: &World) -> Platform {
    static INIT: Once = Once::new();
    INIT.call_once(|| {
        let temp = test_support::temp_path("deploy-redis-temp");
        let hot = test_support::temp_path("deploy-redis-hot");
        std::fs::create_dir_all(&temp).expect("temp dir");
        overrides::set("location.graph.temp", &format!("file:{}", temp.display()));
        overrides::set("location.graph.deploy", &format!("file:{}", hot.display()));
        overrides::set("rest.server.port", "0");
        overrides::set("graph.hot.redis.host", "127.0.0.1");
        overrides::set("graph.hot.redis.port", &world.proxy.port().to_string());
        // an unreachable Redis is reported after two seconds, not five
        overrides::set("graph.hot.redis.timeout.ms", "2000");
    });
    platform_core::resources::prepend_resource_root("tests/resources");
    AutoStart::main(vec![]).await.expect("lifecycle");
    Platform::get_instance()
}

/// One runtime for every step: a second `#[tokio::test]` would get a runtime of its own and
/// drop the platform the first one started.
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn hot_deployment_with_the_redis_store() {
    test_support::run_at_exit(platform_core::util::elastic_queue::shutdown_cleanup);
    let world = World::start().await;
    let platform = boot(&world).await;
    let po = PostOffice::new(&platform);
    // the setup installed the store before the engine read its durable copy
    assert!(hot_deployment::is_enabled());
    assert_eq!(Some(STORE.to_string()), hot_deployment::store_description());
    health_becomes(&po, 200).await;

    a_set_deployed_here_is_committed_to_the_store_and_announced_to_the_others(&world, &po).await;
    a_set_another_instance_commits_is_loaded_here_then_replaced_then_removed(&world).await;
    a_graph_id_another_set_owns_in_the_store_is_refused_by_the_store(&world).await;
    a_set_whose_record_the_store_lost_is_kept_until_a_sync(&world, &po).await;
    the_health_function_follows_the_subscription(&world, &po).await;
    if world.server.cluster {
        // the relay stands in front of one address, and a cluster client reaches the nodes at
        // their own: the relay cannot take a Redis Cluster away, so the two steps that do are
        // for a regular Redis and for the double
        eprintln!(
            "a Redis Cluster at {}:{} - the two steps that take Redis away through the relay are \
             left out",
            world.server.host, world.server.port
        );
    } else {
        redis_stopped_while_the_instance_runs(&world, &po).await;
        an_instance_that_starts_while_redis_is_down_gets_its_sets_when_redis_returns(&world, &po)
            .await;
    }

    world.clear().await;
}

async fn a_set_deployed_here_is_committed_to_the_store_and_announced_to_the_others(
    world: &World,
    po: &PostOffice,
) {
    let mut events = world.server.subscribe(&World::key("events")).await;
    let bytes = pack("alpha", "1", "one");
    let done = hot_deployment::deploy(&bytes, None).expect("deployed");
    assert!(done.changed);
    assert!(graphs::graph_exists("alpha"));

    // the store holds the record and the package, as another instance reads them
    let record = world
        .other
        .record_of("alpha")
        .expect("store")
        .expect("record");
    assert!(record.contains(&sha256(&bytes)), "{record}");
    assert_eq!(
        Some(bytes.clone()),
        world.other.pack_of("alpha").expect("store")
    );

    let message = tokio::time::timeout(WAIT, events.on_message().next())
        .await
        .expect("an event")
        .expect("the subscription");
    let event: serde_json::Value =
        serde_json::from_slice(message.get_payload_bytes()).expect("JSON");
    assert_eq!("add", event["op"]);
    assert_eq!("alpha", event["set"]);
    assert_eq!(sha256(&bytes).as_str(), event["sha256"]);
    assert_eq!(Platform::origin(), event["origin"]);

    // the list is the store's records with their status here, and names the store
    assert_eq!("deployed", row("alpha").expect("listed").status);
    let listed = ask(po, "list.deployed.sets", None).await;
    assert_eq!(200, listed.status(), "{}", message_of(&listed));
    assert_eq!(STORE, field(&listed, "store"));

    // the same bytes again: the store's record decides that nothing changed
    assert!(
        !hot_deployment::deploy(&bytes, None)
            .expect("answered")
            .changed
    );

    hot_deployment::undeploy("alpha").expect("undeployed");
    assert!(!graphs::graph_exists("alpha"));
    assert_eq!(None, world.other.record_of("alpha").expect("store"));
}

fn message_of(reply: &EventEnvelope) -> String {
    message(reply)
}

async fn a_set_another_instance_commits_is_loaded_here_then_replaced_then_removed(world: &World) {
    let (first, pack_1) = world.written(&pack("beta", "1", "one"));
    let (second, pack_2) = world.written(&pack("beta", "2", "two"));
    assert_eq!(None, version_here("beta"));

    world
        .other
        .commit("beta", &sha256(&pack_1), &first, &pack_1, &ids(&["beta"]))
        .expect("committed elsewhere");
    assert!(until(WAIT, || version_here("beta").as_deref() == Some("1")).await);

    world
        .other
        .commit("beta", &sha256(&pack_2), &second, &pack_2, &ids(&["beta"]))
        .expect("committed elsewhere");
    assert!(until(WAIT, || version_here("beta").as_deref() == Some("2")).await);

    world.other.remove("beta").expect("removed elsewhere");
    assert!(until(WAIT, || !graphs::graph_exists("beta")).await);
    assert!(row("beta").is_none());
}

async fn a_graph_id_another_set_owns_in_the_store_is_refused_by_the_store(world: &World) {
    // the store names an owner this instance never heard of
    let mut client = world.server.client().await;
    let _: i64 = client
        .hset(World::key("owners"), "shared", "elsewhere")
        .await
        .expect("HSET");

    let refused = hot_deployment::deploy(&pack_with("mine", "shared"), None).expect_err("refused");
    assert_eq!(409, refused.status());
    assert_eq!(
        format!("graph id shared is owned by set elsewhere in {STORE}"),
        refused.message()
    );
    assert!(!graphs::graph_exists("mine"));
    assert_eq!(None, world.other.record_of("mine").expect("store"));

    // the owner gone, the same package is deployed
    let _: i64 = client
        .hdel(World::key("owners"), "shared")
        .await
        .expect("HDEL");
    hot_deployment::deploy(&pack_with("mine", "shared"), None).expect("deployed");
    assert!(graphs::graph_exists("mine"));
    hot_deployment::undeploy("mine").expect("undeployed");
}

async fn a_set_whose_record_the_store_lost_is_kept_until_a_sync(world: &World, po: &PostOffice) {
    hot_deployment::deploy(&pack("gamma", "1", "g"), None).expect("deployed");
    world.lose("gamma").await;

    // the subscription is established again: a reconcile loads and never removes
    world.proxy.bounce().await;
    assert!(until(WAIT, || hot_deployment::only_here() == ids(&["gamma"])).await);
    assert!(graphs::graph_exists("gamma"));
    let differs = health_becomes(po, 503).await;
    assert_eq!(
        format!(
            "this instance differs from {STORE} - refused [], running without a record in the store \
             [gamma]; read GET /api/graph-set/deployed, then POST /api/graph-set/sync"
        ),
        message(&differs)
    );

    // the sync entry makes the instance equal to the store
    let synced = ask(po, "sync.graph.sets", None).await;
    assert_eq!(200, synced.status(), "{}", message(&synced));
    assert_eq!(STORE, field(&synced, "store"));
    assert!(
        field(&synced, "removed").contains("gamma"),
        "{}",
        display(synced.body())
    );
    assert!(!graphs::graph_exists("gamma"));
    assert!(hot_deployment::only_here().is_empty());
    health_becomes(po, 200).await;
}

async fn the_health_function_follows_the_subscription(world: &World, po: &PostOffice) {
    let info = ask(po, HEALTH_ROUTE, Some("info")).await;
    assert_eq!(200, info.status());
    assert_eq!("graph.deployment", field(&info, "service"));
    assert_eq!(STORE, field(&info, "href"));

    let healthy = health_becomes(po, 200).await;
    assert_eq!("subscribed and reconciled", field(&healthy, "status"));
    assert_eq!(STORE, field(&healthy, "store"));

    // the subscription is cut: 503 with the reason; it joins again: 200
    world.proxy.outage().await;
    let cut = health_becomes(po, 503).await;
    let not_subscribed = format!("not subscribed to {STORE} - ");
    assert!(
        message(&cut).starts_with(&not_subscribed),
        "{}",
        message(&cut)
    );
    world.proxy.restore();
    let joined = health_becomes(po, 200).await;
    assert_eq!("subscribed and reconciled", field(&joined, "status"));

    let refused = ask(po, HEALTH_ROUTE, None).await;
    assert_eq!(400, refused.status());
    assert_eq!("type must be info or health", message(&refused));
}

async fn redis_stopped_while_the_instance_runs(world: &World, po: &PostOffice) {
    let (elsewhere, elsewhere_pack) = world.written(&pack("zeta", "1", "z"));
    hot_deployment::deploy(&pack("delta", "1", "d"), None).expect("deployed");

    world.proxy.outage().await;
    let down = health_becomes(po, 503).await;
    let not_subscribed = format!("not subscribed to {STORE} - ");
    assert!(
        message(&down).starts_with(&not_subscribed),
        "{}",
        message(&down)
    );

    // the instance serves what it has, and a change is refused with the reason
    assert!(graphs::graph_exists("delta"));
    let unreachable = format!(
        "the deployment store cannot be reached - Redis at 127.0.0.1:{} - ",
        world.proxy.port()
    );
    let refused = hot_deployment::deploy(&pack("epsilon", "1", "e"), None).expect_err("refused");
    assert_eq!(503, refused.status());
    assert!(
        refused.message().starts_with(&unreachable),
        "{}",
        refused.message()
    );
    assert!(!graphs::graph_exists("epsilon"));
    let refused = hot_deployment::undeploy("delta").expect_err("refused");
    assert_eq!(503, refused.status());
    assert!(graphs::graph_exists("delta"));
    let refused = hot_deployment::list().expect_err("refused");
    assert_eq!(503, refused.status());
    assert!(
        refused.message().starts_with(&unreachable),
        "{}",
        refused.message()
    );

    // another instance, which reaches Redis, deploys a set meanwhile
    world
        .other
        .commit(
            "zeta",
            &sha256(&elsewhere_pack),
            &elsewhere,
            &elsewhere_pack,
            &ids(&["zeta"]),
        )
        .expect("committed elsewhere");
    assert!(!graphs::graph_exists("zeta"));

    // Redis returns: subscribed again, and the reconcile that follows loads what was missed
    world.proxy.restore();
    assert!(until(WAIT, || graphs::graph_exists("zeta")).await);
    health_becomes(po, 200).await;
    assert_eq!("deployed", row("delta").expect("listed").status);
}

async fn an_instance_that_starts_while_redis_is_down_gets_its_sets_when_redis_returns(
    world: &World,
    po: &PostOffice,
) {
    // the store holds delta and zeta
    world.proxy.outage().await;
    health_becomes(po, 503).await;

    // a start of this instance: nothing registered, the configuration read, the store read - in vain
    graphs::remove_graph("delta");
    graphs::remove_graph("zeta");
    hot_deployment::reset();
    hot_deployment::reconcile_all();
    assert!(
        hot_deployment::is_enabled(),
        "an unreachable store does not turn hot deployment off"
    );
    assert!(!graphs::graph_exists("delta"));
    // until the store is read an unknown graph id is not a 404
    let pending = graphs::not_found("delta not found");
    assert_eq!(503, pending.status());
    assert!(pending.message().contains(STORE), "{}", pending.message());

    world.proxy.restore();
    assert!(
        until(WAIT, || graphs::graph_exists("delta")
            && graphs::graph_exists("zeta"))
        .await
    );
    health_becomes(po, 200).await;
    assert_eq!(404, graphs::not_found("no-such-graph not found").status());

    hot_deployment::undeploy("delta").expect("undeployed");
    hot_deployment::undeploy("zeta").expect("undeployed");
}
