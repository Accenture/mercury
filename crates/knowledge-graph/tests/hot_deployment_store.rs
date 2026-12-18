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
//! Hot deployment with a deployment store (RFC-0021 in the Java repository's register) - the twin of the Java
//! `HotDeploymentStoreTest`, over a store double: a deployment is committed to the store before it is served,
//! and a store that cannot be reached refuses and leaves nothing; an undeployment is the store's; another
//! instance loads from the store when it starts; an instance's own reconcile loads and never removes, and a
//! sync removes; an announcement is confirmed against the store; one hot-deployed set owns a graph id, and the
//! refusal reads the same wherever it is decided; an unknown graph id is 503 until the instance has read the
//! store, 404 from then on; the start clears the working copy of a previous run; `graph.hot.store` selects the
//! installed store; and the list and the sync entries. Each step uses a folder and graph ids of its own.
use std::collections::{BTreeMap, HashMap};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Mutex, MutexGuard, Once};
use std::time::Duration;

use async_trait::async_trait;
use event_script::conversions::{display, from_json};
use event_script::mlm::MultiLevelMap;
use knowledge_graph::deployment_store::{CommitError, DeploymentStore, Unavailable};
use knowledge_graph::{graph_set, graphs, hot_deployment};
use platform_core::automation::AsyncHttpRequest;
use platform_core::canonical_packager::Builder;
use platform_core::{
    main_application, overrides, AppError, AutoStart, ConfigValue, EntryPoint, EventEnvelope,
    Platform, PostOffice,
};
use rmpv::Value;
use sha2::{Digest, Sha256};

const JSON: &str = "application/json";
const DEPLOYED: &str = "/api/graph-set/deployed";
const SYNC: &str = "/api/graph-set/sync";
const STORE: &str = "memory:unit-test";
const UNREACHABLE: &str = "the deployment store cannot be reached";
const ONLY_HERE: &str = "deployed on this instance only - the store holds no record of it";

#[derive(Default)]
struct Held {
    records: BTreeMap<String, String>,
    packs: HashMap<String, Vec<u8>>,
    owners: HashMap<String, String>,
    announced: Vec<String>,
    served_at_commit: HashMap<String, bool>,
    down: bool,
}

/// The store double: two maps and the list of what it announced. A commit notes whether the set was served
/// already when it ran, which is how a step sees that the commit comes before the swap.
#[derive(Default)]
struct MemoryStore(Mutex<Held>);

impl MemoryStore {
    fn held(&self) -> MutexGuard<'_, Held> {
        self.0.lock().expect("the store double")
    }

    fn reach(&self) -> Result<MutexGuard<'_, Held>, Unavailable> {
        let held = self.held();
        if held.down {
            return Err(Unavailable::new("connection refused by the test's store"));
        }
        Ok(held)
    }

    fn down(&self, down: bool) {
        self.held().down = down;
    }

    fn record(&self, set: &str) -> Option<String> {
        self.held().records.get(set).cloned()
    }

    fn pack(&self, set: &str) -> Option<Vec<u8>> {
        self.held().packs.get(set).cloned()
    }

    fn announced(&self) -> Vec<String> {
        self.held().announced.clone()
    }

    /// The store loses a set, and nothing is announced - as when the store's data is lost.
    fn lose(&self, set: &str) {
        let mut held = self.held();
        held.records.remove(set);
        held.packs.remove(set);
        held.owners.retain(|_, owner| owner != set);
    }

    /// Another instance's deployment arrives in this store, and this instance has not heard of it.
    fn take(&self, other: &MemoryStore, set: &str) {
        let from = other.held();
        let mut held = self.held();
        held.records
            .insert(set.to_string(), from.records[set].clone());
        held.packs.insert(set.to_string(), from.packs[set].clone());
        held.owners.retain(|_, owner| owner != set);
        for (id, owner) in &from.owners {
            if owner == set {
                held.owners.insert(id.clone(), set.to_string());
            }
        }
    }
}

impl DeploymentStore for MemoryStore {
    fn describe(&self) -> String {
        STORE.to_string()
    }

    fn records(&self) -> Result<BTreeMap<String, String>, Unavailable> {
        Ok(self.reach()?.records.clone())
    }

    fn record_of(&self, set: &str) -> Result<Option<String>, Unavailable> {
        Ok(self.reach()?.records.get(set).cloned())
    }

    fn pack_of(&self, set: &str) -> Result<Option<Vec<u8>>, Unavailable> {
        Ok(self.reach()?.packs.get(set).cloned())
    }

    fn commit(
        &self,
        set: &str,
        sha256: &str,
        record_text: &str,
        pack: &[u8],
        graphs: &[String],
    ) -> Result<Option<String>, CommitError> {
        let mut held = self.reach()?;
        let taken: BTreeMap<String, String> = graphs
            .iter()
            .filter_map(|id| {
                held.owners
                    .get(id)
                    .filter(|owner| owner.as_str() != set)
                    .map(|owner| (id.clone(), owner.clone()))
            })
            .collect();
        if !taken.is_empty() {
            return Err(CommitError::Conflict(taken));
        }
        held.served_at_commit
            .insert(set.to_string(), graphs::graph_exists(set));
        let before = held.records.get(set).cloned();
        if before.as_ref().is_some_and(|text| text.contains(sha256)) {
            return Ok(before);
        }
        held.owners.retain(|_, owner| owner != set);
        for id in graphs {
            held.owners.insert(id.clone(), set.to_string());
        }
        held.packs.insert(set.to_string(), pack.to_vec());
        held.records
            .insert(set.to_string(), record_text.to_string());
        let op = if before.is_none() { "add" } else { "update" };
        held.announced.push(format!("{op} {set}"));
        Ok(before)
    }

    fn remove(&self, set: &str) -> Result<Option<String>, Unavailable> {
        let mut held = self.reach()?;
        let before = held.records.remove(set);
        if before.is_some() {
            held.packs.remove(set);
            held.owners.retain(|_, owner| owner != set);
            held.announced.push(format!("delete {set}"));
        }
        Ok(before)
    }

    fn announce_sync(&self) -> Result<(), Unavailable> {
        self.reach()?.announced.push("sync".to_string());
        Ok(())
    }
}

/// A scratch folder removed when the step ends - never inside the Playground's temporary folder.
struct Scratch(PathBuf);

impl Scratch {
    fn new() -> Self {
        static COUNTER: AtomicUsize = AtomicUsize::new(0);
        let dir = std::env::temp_dir().join(format!(
            "hot-deployment-store-{}-{}",
            std::process::id(),
            COUNTER.fetch_add(1, Ordering::SeqCst)
        ));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).expect("scratch folder");
        Scratch(dir)
    }
}

impl Drop for Scratch {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.0);
    }
}

/// The startup sequence of an instance: the store installed, configured before the manifests, read after.
fn start_an_instance(store: &Arc<MemoryStore>, location: &str) {
    hot_deployment::set_store(Some(store.clone() as Arc<dyn DeploymentStore>));
    hot_deployment::configure_with(true, location, 0);
    hot_deployment::reconcile_all();
}

/// One step: an instance started with a store of the step's own, forgotten when the step ends.
struct Step {
    scratch: Scratch,
    store: Arc<MemoryStore>,
    location: String,
    registered: Vec<String>,
}

impl Step {
    fn new() -> Self {
        let scratch = Scratch::new();
        let store = Arc::new(MemoryStore::default());
        let location = format!("file:{}", scratch.0.join("deploy").display());
        start_an_instance(&store, &location);
        assert!(hot_deployment::is_enabled());
        assert_eq!(Some(STORE.to_string()), hot_deployment::store_description());
        Step {
            scratch,
            store,
            location,
            registered: Vec::new(),
        }
    }

    /// Another instance of the application: its own empty working copy, and a registry without the sets.
    fn become_another_instance(
        &mut self,
        store: &Arc<MemoryStore>,
        folder_name: &str,
        ids: &[&str],
    ) {
        for id in ids {
            graphs::remove_graph(id);
        }
        self.location = format!("file:{}", self.scratch.0.join(folder_name).display());
        start_an_instance(store, &self.location);
    }

    fn try_deploy(
        &mut self,
        bytes: &[u8],
        id: &str,
    ) -> Result<hot_deployment::Deployment, AppError> {
        self.registered.push(id.to_string());
        hot_deployment::deploy(bytes, None)
    }

    fn deploy(&mut self, bytes: &[u8], id: &str) -> hot_deployment::Deployment {
        self.try_deploy(bytes, id)
            .unwrap_or_else(|e| panic!("deploy failed: {} {}", e.status(), e.message()))
    }

    fn folder(&self) -> PathBuf {
        PathBuf::from(self.location.trim_start_matches("file:"))
    }

    fn files(&self) -> Vec<String> {
        files_in(&self.folder())
    }

    /// This instance runs version 1 of one set and a second set; the store holds version 2 of the first, a
    /// third set this instance never heard of, and no record of the second. The store's other content was
    /// deployed by another instance, into a store of its own, and arrives here unannounced.
    fn diverge_from_the_store(&mut self, kept: &str, only_here: &str, only_in_store: &str) {
        let elsewhere = Arc::new(MemoryStore::default());
        let store = self.store.clone();
        self.become_another_instance(&elsewhere, "elsewhere", &[]);
        self.deploy(&pack(kept, "2", "v2"), kept);
        self.deploy(&pack(only_in_store, "1", "new"), only_in_store);
        self.become_another_instance(&store, "here", &[kept, only_in_store]);
        self.deploy(&pack(kept, "1", "v1"), kept);
        self.deploy(&pack(only_here, "1", "local"), only_here);
        store.take(&elsewhere, kept);
        store.take(&elsewhere, only_in_store);
        store.lose(only_here);
    }
}

impl Drop for Step {
    fn drop(&mut self) {
        // the registry is shared by every step in this process
        for id in &self.registered {
            graphs::remove_graph(id);
        }
        hot_deployment::set_store(None);
        hot_deployment::reset();
    }
}

fn files_in(folder: &Path) -> Vec<String> {
    let mut names: Vec<String> = std::fs::read_dir(folder)
        .map(|entries| {
            entries
                .flatten()
                .map(|e| e.file_name().to_string_lossy().to_string())
                .collect()
        })
        .unwrap_or_default();
    names.sort();
    names
}

fn graph(id: &str, answer: &str) -> Value {
    from_json(&serde_json::json!({
        "nodes": [
            {"alias": "root", "types": ["Root"],
             "properties": {"purpose": "a set deployed through a store", "name": id}},
            {"alias": "end", "types": ["End"],
             "properties": {"skill": "graph.data.mapper", "mapping": [format!("text({answer}) -> output.body")]}}],
        "connections": [{"source": "root", "target": "end", "relations": [{"type": "done", "properties": {}}]}]
    }))
}

fn graph_without_end(id: &str) -> Value {
    from_json(&serde_json::json!({
        "nodes": [{"alias": "root", "types": ["Root"], "properties": {"purpose": "no end node", "name": id}}],
        "connections": []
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

fn status_by_set() -> BTreeMap<String, String> {
    hot_deployment::list()
        .expect("the list")
        .into_iter()
        .map(|row| (row.set, row.status))
        .collect()
}

fn texts(pairs: &[(&str, &str)]) -> BTreeMap<String, String> {
    pairs
        .iter()
        .map(|(key, value)| (key.to_string(), value.to_string()))
        .collect()
}

fn names(ids: &[&str]) -> Vec<String> {
    ids.iter().map(|id| id.to_string()).collect()
}

fn base_url() -> String {
    let addr = platform_core::automation::server_address().expect("server bound");
    format!("http://127.0.0.1:{}", addr.port())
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

async fn http(po: &PostOffice, method: &str, path: &str, body: Option<Value>) -> EventEnvelope {
    let mut request = AsyncHttpRequest::new()
        .set_method(method)
        .set_target_host(&base_url())
        .set_url(path)
        .set_header("accept", JSON);
    if let Some(body) = body {
        request = request.set_header("content-type", JSON).set_body(body);
    }
    po.request(
        EventEnvelope::new()
            .set_to("async.http.request")
            .set_raw_body(request.to_value()),
        Duration::from_secs(10),
    )
    .await
    .expect("http request")
}

async fn run(po: &PostOffice, graph_id: &str) -> EventEnvelope {
    http(
        po,
        "POST",
        &format!("/api/graph/{graph_id}"),
        Some(Value::Map(vec![])),
    )
    .await
}

async fn answer_of(po: &PostOffice, graph_id: &str) -> String {
    let reply = run(po, graph_id).await;
    assert_eq!(200, reply.status(), "{graph_id}: {}", message(&reply));
    display(reply.body())
}

fn text_list(mm: &MultiLevelMap, key: &str) -> Vec<String> {
    match mm.get_element(key) {
        Some(Value::Array(items)) => items.iter().map(display).collect(),
        other => panic!("{key} is a list: {other:?}"),
    }
}

#[main_application]
struct HotDeploymentStoreTestApp;

#[async_trait]
impl EntryPoint for HotDeploymentStoreTestApp {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        log::info!("graphs compiled: {}", graphs::get_all_graphs().len());
        Ok(())
    }
}

async fn boot() -> Platform {
    static INIT: Once = Once::new();
    INIT.call_once(|| {
        let dir = test_support::temp_path("hot-deployment-store-temp");
        std::fs::create_dir_all(&dir).expect("temp dir");
        overrides::set("location.graph.temp", &format!("file:{}", dir.display()));
        overrides::set("rest.server.port", "0");
        // the application names a store, so the sync function registers and its entry is served
        overrides::set(hot_deployment::STORE_KEY, hot_deployment::REDIS_STORE);
    });
    platform_core::resources::prepend_resource_root("tests/resources");
    AutoStart::main(vec![]).await.expect("lifecycle");
    Platform::get_instance()
}

/// One runtime for every step: a second `#[tokio::test]` gets its own runtime, which would drop the platform
/// the first one started.
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn hot_deployment_with_a_store() {
    test_support::run_at_exit(platform_core::util::elastic_queue::shutdown_cleanup);
    let platform = boot().await;
    let po = PostOffice::new(&platform);
    // the application names the store and no crate installed one: off for the run, and it says why
    assert!(!hot_deployment::is_enabled());
    a_deployment_is_committed_to_the_store_before_it_is_served(&po).await;
    a_store_that_cannot_be_reached_refuses_and_leaves_nothing(&po).await;
    a_set_the_gate_refuses_never_reaches_the_store();
    an_undeployment_is_the_stores_and_is_announced(&po).await;
    another_instance_loads_from_the_store_when_it_starts(&po).await;
    an_instances_own_reconcile_loads_and_never_removes(&po).await;
    a_sync_makes_the_instance_equal_to_the_store(&po).await;
    an_announcement_is_confirmed_against_the_store(&po).await;
    a_graph_id_another_set_owns_in_the_store_is_refused_by_the_store(&po).await;
    an_ownership_refusal_reads_the_same_wherever_it_is_decided(&po).await;
    the_instance_tells_what_differs_from_the_store(&po).await;
    an_unknown_id_is_503_until_the_store_is_read_and_404_after(&po).await;
    the_start_clears_the_working_copy_of_a_previous_run(&po).await;
    the_store_key_selects_the_installed_store();
    the_list_names_the_store_and_the_sync_entry_answers_this_instances_result(&po).await;
}

async fn a_deployment_is_committed_to_the_store_before_it_is_served(po: &PostOffice) {
    let mut step = Step::new();
    let id = "unit-store-first";
    let bytes = pack(id, "1", "first");
    let deployment = step.deploy(&bytes, id);
    assert!(deployment.changed);
    assert_eq!(None, deployment.replaced);
    // the commit ran while the set was not yet served: the swap follows it
    assert_eq!(Some(&false), step.store.held().served_at_commit.get(id));
    assert_eq!(Some(bytes.clone()), step.store.pack(id));
    let record = step.store.record(id).expect("the store's record");
    assert!(record.contains(&deployment.sha256), "{record}");
    assert_eq!(names(&["add unit-store-first"]), step.store.announced());
    assert_eq!("first", answer_of(po, id).await);
    // this instance's own record is the text the store holds
    let own = std::fs::read_to_string(
        step.folder()
            .join(format!("{id}{}", hot_deployment::RECORD_EXTENSION)),
    )
    .expect("the working copy's record");
    assert_eq!(record, own);
    // the same bytes again: the store's record decides, nothing is written and nothing announced
    let again = step.deploy(&bytes, id);
    assert!(!again.changed);
    assert_eq!(names(&["add unit-store-first"]), step.store.announced());
    // another version: the store's previous record is what it replaced
    let next = step.deploy(&pack(id, "2", "second"), id);
    assert!(next.changed);
    assert_eq!(
        Some(("1".to_string(), deployment.sha256.clone())),
        next.replaced
    );
    assert_eq!(
        names(&["add unit-store-first", "update unit-store-first"]),
        step.store.announced()
    );
    assert_eq!("second", answer_of(po, id).await);
}

async fn a_store_that_cannot_be_reached_refuses_and_leaves_nothing(po: &PostOffice) {
    let mut step = Step::new();
    let id = "unit-store-refused";
    let bytes = pack(id, "1", "x");
    step.store.down(true);
    let refused = step.try_deploy(&bytes, id).expect_err("the store is away");
    assert_eq!(503, refused.status());
    assert!(
        refused.message().contains(UNREACHABLE),
        "{}",
        refused.message()
    );
    assert!(!graphs::graph_exists(id));
    assert!(step.files().is_empty(), "{:?}", step.files());
    assert!(step.store.held().records.is_empty());
    assert!(step.store.announced().is_empty());
    // a set that is served keeps being served while the store is away, and no change is taken
    step.store.down(false);
    step.deploy(&bytes, id);
    step.store.down(true);
    assert_eq!(
        503,
        hot_deployment::undeploy(id).expect_err("away").status()
    );
    assert_eq!(503, hot_deployment::list().expect_err("away").status());
    assert_eq!(503, hot_deployment::sync().expect_err("away").status());
    assert_eq!("x", answer_of(po, id).await);
    assert_eq!(names(&["add unit-store-refused"]), step.store.announced());
}

fn a_set_the_gate_refuses_never_reaches_the_store() {
    let mut step = Step::new();
    let id = "unit-store-half";
    let no_end = "unit-store-half-no-end";
    // packed without the packager's own check, so the refusal is the deployment gate's
    let bytes = Builder::new()
        .manifest(graph_set::SET, id)
        .expect("manifest")
        .add(&format!("{id}.json"), graph(id, "x"))
        .expect("entry")
        .add(&format!("{no_end}.json"), graph_without_end(no_end))
        .expect("entry")
        .build()
        .expect("bytes");
    let refused = step.try_deploy(&bytes, id).expect_err("the gate refuses");
    assert_eq!(400, refused.status());
    assert!(refused.message().contains(no_end), "{}", refused.message());
    assert!(step.store.held().served_at_commit.is_empty());
    assert!(step.store.held().records.is_empty());
    assert!(step.files().is_empty(), "{:?}", step.files());
    assert!(!graphs::graph_exists(id));
}

async fn an_undeployment_is_the_stores_and_is_announced(po: &PostOffice) {
    let mut step = Step::new();
    let id = "unit-store-gone";
    step.deploy(&pack(id, "1", "x"), id);
    let removed = hot_deployment::undeploy(id).expect("undeployed");
    assert_eq!(names(&[id]), removed.graphs);
    assert_eq!("1", removed.version);
    assert_eq!(None, step.store.record(id));
    assert_eq!(None, step.store.pack(id));
    assert_eq!(
        names(&["add unit-store-gone", "delete unit-store-gone"]),
        step.store.announced()
    );
    assert_eq!(404, run(po, id).await.status());
    assert!(step.files().is_empty(), "{:?}", step.files());
    // the store holds no record of it: 404, and nothing announced
    let again = hot_deployment::undeploy(id).expect_err("already gone");
    assert_eq!(404, again.status());
    assert_eq!(
        format!("set {id} is not deployed in {STORE}"),
        again.message()
    );
    assert_eq!(2, step.store.announced().len());
}

async fn another_instance_loads_from_the_store_when_it_starts(po: &PostOffice) {
    let mut step = Step::new();
    let id = "unit-store-started";
    step.deploy(&pack(id, "3", "from the store"), id);
    let store = step.store.clone();
    step.become_another_instance(&store, "second", &[id]);
    // nothing was announced to it and its folder was empty: the start read the store
    assert_eq!(
        Some("3".to_string()),
        graphs::graph_set(id).map(|set| set.version)
    );
    assert_eq!("from the store", answer_of(po, id).await);
    assert_eq!(
        names(&[
            "unit-store-started.deployed.yaml",
            "unit-store-started.json",
            "unit-store-started.pack"
        ]),
        step.files()
    );
    assert_eq!(texts(&[(id, "deployed")]), status_by_set());
}

async fn an_instances_own_reconcile_loads_and_never_removes(po: &PostOffice) {
    let mut step = Step::new();
    let (kept, only_here, only_in_store) = (
        "unit-store-rec-kept",
        "unit-store-rec-here",
        "unit-store-rec-store",
    );
    step.diverge_from_the_store(kept, only_here, only_in_store);
    let another_version = format!(
        "not deployed - this instance runs another version (SHA-256 {})",
        sha256(&pack(kept, "1", "v1"))
    );
    assert_eq!(
        texts(&[
            (kept, &another_version),
            (
                only_in_store,
                "not deployed - not registered on this instance"
            ),
            (only_here, ONLY_HERE),
        ]),
        status_by_set()
    );
    let result = hot_deployment::reconcile_with_store().expect("the store is read");
    assert_eq!(names(&[only_in_store]), result.loaded);
    assert_eq!(names(&[kept]), result.replaced);
    assert!(result.removed.is_empty());
    assert_eq!(names(&[only_here]), result.unknown);
    assert_eq!("v2", answer_of(po, kept).await);
    assert_eq!("new", answer_of(po, only_in_store).await);
    // the set the store lost is kept: a deletion this instance missed and a lost store look the same
    assert_eq!("local", answer_of(po, only_here).await);
    // a second pass finds nothing to do
    let again = hot_deployment::reconcile_with_store().expect("the store is read");
    assert!(again.loaded.is_empty());
    assert!(again.replaced.is_empty());
}

async fn a_sync_makes_the_instance_equal_to_the_store(po: &PostOffice) {
    let mut step = Step::new();
    let (kept, only_here, only_in_store) = (
        "unit-store-sync-kept",
        "unit-store-sync-here",
        "unit-store-sync-store",
    );
    step.diverge_from_the_store(kept, only_here, only_in_store);
    step.store.held().announced.clear();
    let result = hot_deployment::sync().expect("the sync");
    assert_eq!(names(&["sync"]), step.store.announced());
    assert_eq!(names(&[only_in_store]), result.loaded);
    assert_eq!(names(&[kept]), result.replaced);
    assert_eq!(names(&[only_here]), result.removed);
    assert!(result.unknown.is_empty());
    assert!(result.refused.is_empty());
    assert_eq!("v2", answer_of(po, kept).await);
    assert_eq!("new", answer_of(po, only_in_store).await);
    assert_eq!(404, run(po, only_here).await.status());
    assert!(!step.folder().join(format!("{only_here}.pack")).exists());
    assert_eq!(
        texts(&[(kept, "deployed"), (only_in_store, "deployed")]),
        status_by_set()
    );
}

async fn an_announcement_is_confirmed_against_the_store(po: &PostOffice) {
    let mut step = Step::new();
    let id = "unit-store-event";
    step.deploy(&pack(id, "1", "v1"), id);
    // a delete that a new deployment of the name has overtaken: the store holds a record, the set stays
    hot_deployment::on_event("delete", id);
    assert_eq!("v1", answer_of(po, id).await);
    // an add for a set the store does not hold, and an operation nobody knows: nothing
    hot_deployment::on_event("add", "unit-store-event-none");
    hot_deployment::on_event("rename", id);
    assert!(!graphs::graph_exists("unit-store-event-none"));
    // another instance replaced the set: the event names it, the store's record is what is loaded
    let elsewhere = Arc::new(MemoryStore::default());
    let store = step.store.clone();
    step.become_another_instance(&elsewhere, "elsewhere", &[id]);
    step.deploy(&pack(id, "2", "v2"), id);
    step.become_another_instance(&store, "back", &[id]);
    assert_eq!("v1", answer_of(po, id).await);
    store.take(&elsewhere, id);
    hot_deployment::on_event("update", id);
    assert_eq!("v2", answer_of(po, id).await);
    // while the store is away an event changes nothing and raises nothing
    store.down(true);
    hot_deployment::on_event("delete", id);
    assert_eq!("v2", answer_of(po, id).await);
    store.down(false);
    // the store no longer holds the set: the delete is taken
    store.lose(id);
    hot_deployment::on_event("delete", id);
    assert_eq!(404, run(po, id).await.status());
    assert!(step.files().is_empty(), "{:?}", step.files());
}

async fn a_graph_id_another_set_owns_in_the_store_is_refused_by_the_store(po: &PostOffice) {
    let mut step = Step::new();
    let (first, second, shared) = (
        "unit-store-own-a",
        "unit-store-own-b",
        "unit-store-own-shared",
    );
    step.registered.push(shared.to_string());
    step.deploy(&pack_with(first, shared), first);
    // an instance that has not read the store yet: its registry does not hold the first set, so its own
    // ownership check passes - as when two sets are uploaded to two instances at one moment
    let store = step.store.clone();
    store.down(true);
    step.become_another_instance(&store, "late", &[first, shared]);
    store.down(false);
    assert!(!graphs::graph_exists(shared));
    let announced_before = store.announced();
    let bytes = pack_with(second, shared);
    let refused = step.try_deploy(&bytes, second).expect_err("owned");
    assert_eq!(409, refused.status());
    assert_eq!(
        format!("graph id {shared} is owned by set {first} in {STORE}"),
        refused.message()
    );
    // nothing changed: no record, no announcement, no registration, no file in the working copy
    assert_eq!(None, store.record(second));
    assert_eq!(announced_before, store.announced());
    assert!(!graphs::graph_exists(second));
    assert!(step.files().is_empty(), "{:?}", step.files());
    // the owner's own ids are free to it, and a removed set frees them for another
    hot_deployment::undeploy(first).expect("the owner is removed");
    step.deploy(&bytes, second);
    assert_eq!("main", answer_of(po, second).await);
}

async fn an_ownership_refusal_reads_the_same_wherever_it_is_decided(po: &PostOffice) {
    let mut step = Step::new();
    let (first, second, shared) = (
        "unit-store-word-a",
        "unit-store-word-b",
        "unit-store-word-shared",
    );
    step.registered.push(shared.to_string());
    step.deploy(&pack_with(first, shared), first);
    let bytes = pack_with(second, shared);
    // this instance runs the owner, so its own registry refuses - in the store's words, not its folder's
    let here = step.try_deploy(&bytes, second).expect_err("owned");
    assert_eq!(409, here.status());
    assert_eq!(
        format!("graph id {shared} is owned by set {first} in {STORE}"),
        here.message()
    );
    assert!(
        !here.message().contains(&step.location),
        "{}",
        here.message()
    );
    // an instance that has not heard of the owner: the store refuses, and the text is the same
    let store = step.store.clone();
    store.down(true);
    step.become_another_instance(&store, "words", &[first, shared]);
    store.down(false);
    let elsewhere = step.try_deploy(&bytes, second).expect_err("owned");
    assert_eq!(409, elsewhere.status());
    assert_eq!(here.message(), elsewhere.message());
    // the store loses the owner and this instance still runs it: the owner is not said to be in the store
    hot_deployment::reconcile_with_store().expect("the store is read");
    store.lose(first);
    hot_deployment::reconcile_with_store().expect("the store is read");
    assert_eq!(names(&[first]), hot_deployment::only_here());
    let kept = step.try_deploy(&bytes, second).expect_err("owned");
    assert_eq!(409, kept.status());
    assert_eq!(
        format!("graph id {shared} is owned by set {first}, {ONLY_HERE}"),
        kept.message()
    );
    // a sync removes the set nobody records, and the id is free
    hot_deployment::sync().expect("the sync");
    step.deploy(&bytes, second);
    assert_eq!("main", answer_of(po, second).await);
}

async fn the_instance_tells_what_differs_from_the_store(po: &PostOffice) {
    let mut step = Step::new();
    let (kept, only_here, only_in_store) = (
        "unit-store-diff-kept",
        "unit-store-diff-here",
        "unit-store-diff-store",
    );
    step.diverge_from_the_store(kept, only_here, only_in_store);
    // the store holds the record of the kept set's version 2 and has lost its package
    let lost = step.store.held().packs.remove(kept).expect("the package");
    assert!(
        hot_deployment::only_here().is_empty(),
        "not known before the store is read"
    );
    hot_deployment::reconcile_with_store().expect("the store is read");
    assert_eq!(names(&[only_here]), hot_deployment::only_here());
    assert_eq!(
        texts(&[(kept, "the store holds the set's record and not its package")]),
        hot_deployment::refusals()
    );
    // the package arrives and is announced: the refusal is over
    step.store.held().packs.insert(kept.to_string(), lost);
    hot_deployment::on_event("update", kept);
    assert!(hot_deployment::refusals().is_empty());
    assert_eq!("v2", answer_of(po, kept).await);
    // a sync removes the set the store does not hold, so nothing is left that differs
    hot_deployment::sync().expect("the sync");
    assert!(hot_deployment::only_here().is_empty());
    assert_eq!(404, run(po, only_here).await.status());
}

async fn an_unknown_id_is_503_until_the_store_is_read_and_404_after(po: &PostOffice) {
    let mut step = Step::new();
    let id = "unit-store-late";
    step.deploy(&pack(id, "1", "late"), id);
    let store = step.store.clone();
    store.down(true);
    step.become_another_instance(&store, "late", &[id]);
    // the instance started while the store was away: what its manifests hold is served
    assert!(graphs::graph_exists("tutorial-1"));
    let pending = run(po, id).await;
    assert_eq!(503, pending.status());
    assert!(
        message(&pending).contains("has not yet read its deployment store"),
        "{}",
        message(&pending)
    );
    assert_eq!(503, run(po, "unit-store-never-deployed").await.status());
    store.down(false);
    let result = hot_deployment::reconcile_with_store().expect("the store is read");
    assert_eq!(names(&[id]), result.loaded);
    assert_eq!("late", answer_of(po, id).await);
    assert_eq!(404, run(po, "unit-store-never-deployed").await.status());
    // a later outage changes nothing for an instance that has read the store
    store.down(true);
    assert_eq!(404, run(po, "unit-store-never-deployed").await.status());
    assert_eq!("late", answer_of(po, id).await);
}

async fn the_start_clears_the_working_copy_of_a_previous_run(po: &PostOffice) {
    let mut step = Step::new();
    let id = "unit-store-stale";
    step.deploy(&pack(id, "1", "stale"), id);
    assert_eq!(3, step.files().len());
    // the same folder at the next start, as in a container restarted in place - and the store lost the set
    step.store.lose(id);
    graphs::remove_graph(id);
    start_an_instance(&step.store, &step.location);
    assert!(!graphs::graph_exists(id));
    assert!(step.files().is_empty(), "{:?}", step.files());
    assert_eq!(404, run(po, id).await.status());
}

/// A configuration of the step's own, stated key by key. This application names the store as a runtime
/// argument, which is read before any file, so a file of the step could not name another durable copy.
fn configure_stating(pairs: &[(&str, &str)]) {
    hot_deployment::configure_from(&|key| {
        pairs
            .iter()
            .find(|(name, _)| *name == key)
            .map(|(_, value)| ConfigValue::Text(value.to_string()))
    });
}

fn the_store_key_selects_the_installed_store() {
    let step = Step::new();
    let (deploy_key, store_key, location_key) = (
        hot_deployment::DEPLOY_KEY,
        hot_deployment::STORE_KEY,
        hot_deployment::LOCATION_KEY,
    );
    let folder = format!("file:{}", step.scratch.0.join("selected").display());
    let stating = |store: &str| {
        configure_stating(&[
            (deploy_key, "true"),
            (store_key, store),
            (location_key, &folder),
        ]);
    };
    stating("redis");
    assert!(hot_deployment::is_enabled());
    assert_eq!(Some(STORE.to_string()), hot_deployment::store_description());
    // the value is read as an optional service's condition is: without regard to case
    stating("Redis");
    assert_eq!(Some(STORE.to_string()), hot_deployment::store_description());
    // the folder by name, with a store installed all the same: the key decides, and the store is not used
    stating("folder");
    assert!(hot_deployment::is_enabled());
    assert_eq!(None, hot_deployment::store_description());
    // the key not set at all: the folder is the durable copy
    configure_stating(&[(deploy_key, "true"), (location_key, &folder)]);
    assert!(hot_deployment::is_enabled());
    assert_eq!(None, hot_deployment::store_description());
    // a store the engine does not know turns hot deployment off, installed store or not
    stating("nfs");
    assert!(!hot_deployment::is_enabled());
    assert_eq!(None, hot_deployment::store_description());
}

async fn the_list_names_the_store_and_the_sync_entry_answers_this_instances_result(
    po: &PostOffice,
) {
    let mut step = Step::new();
    let (kept, only_here, only_in_store) = (
        "unit-store-rest-kept",
        "unit-store-rest-here",
        "unit-store-rest-store",
    );
    step.diverge_from_the_store(kept, only_here, only_in_store);
    // the list: the store by name, its records first and after them the set this instance alone runs
    let listed = http(po, "GET", DEPLOYED, None).await;
    assert_eq!(200, listed.status(), "{}", message(&listed));
    let mm = MultiLevelMap::from_value(listed.body().clone());
    assert_eq!(
        Some(Value::from(step.location.as_str())),
        mm.get_element("location")
    );
    assert_eq!(Some(Value::from(STORE)), mm.get_element("store"));
    assert_eq!(
        Some(Value::from(only_here)),
        mm.get_element("sets[2].set"),
        "{:?}",
        listed.body()
    );
    assert_eq!(
        Some(Value::from(ONLY_HERE)),
        mm.get_element("sets[2].status")
    );
    // the sync entry: announced through the store, and the answer is this instance's own result
    step.store.held().announced.clear();
    let synced = http(po, "POST", SYNC, Some(Value::Map(vec![]))).await;
    assert_eq!(200, synced.status(), "{}", message(&synced));
    assert_eq!(names(&["sync"]), step.store.announced());
    let mm = MultiLevelMap::from_value(synced.body().clone());
    assert_eq!(Some(Value::from(STORE)), mm.get_element("store"));
    assert_eq!(names(&[only_in_store]), text_list(&mm, "loaded"));
    assert_eq!(names(&[kept]), text_list(&mm, "replaced"));
    assert_eq!(names(&[only_here]), text_list(&mm, "removed"));
    assert_eq!(Some(Value::Map(vec![])), mm.get_element("refused"));
    // a store that cannot be reached: the list and the sync answer 503 with the reason, and say so
    step.store.down(true);
    for (method, path) in [("GET", DEPLOYED), ("POST", SYNC)] {
        let body = (method == "POST").then(|| Value::Map(vec![]));
        let refused = http(po, method, path, body).await;
        assert_eq!(503, refused.status(), "{path}");
        assert_eq!(
            format!("{UNREACHABLE} - connection refused by the test's store"),
            message(&refused),
            "{path}"
        );
    }
    step.store.down(false);
    // with the folder as the durable copy there is nothing to be made equal to
    hot_deployment::set_store(None);
    hot_deployment::configure_with(true, &step.location, 0);
    let refused = http(po, "POST", SYNC, Some(Value::Map(vec![]))).await;
    assert_eq!(503, refused.status());
    assert_eq!(
        "this engine has no deployment store - sync makes an instance equal to one",
        message(&refused)
    );
}
