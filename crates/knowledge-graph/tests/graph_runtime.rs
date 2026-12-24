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

//! End-to-end graph execution — parity ports of the Java `GraphTests`
//! (tutorials 1/2/4/7/8/9/13) and `GraphTaskTest` (unit-test-task-1..7, 9, lookup-1),
//! running the real `graph-executor` flow through the flow engine. Tutorials
//! needing `graph.api.fetcher` / `graph.extension` join at K-5/K-6.
//! Rust-supplement graphs (listed in `graphs.yaml` like everything else —
//! deployed execution is compiled-or-404) cover the join barrier, loop
//! detection and the `graph.js` retirement.

use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::time::Duration;

use async_trait::async_trait;
use event_script::mlm::MultiLevelMap;
use event_script::FlowExecutor;
use platform_core::{
    main_application, preload, trace, AppError, AutoStart, ComposableFunction, EntryPoint,
    EventEnvelope, Platform, PostOffice,
};
use rmpv::Value;

// ---- Java-parity test functions ----

/// Java `FileStateStore` (`v1.file.state.store`): the temp-file mock state
/// store for the suspend/resume engine tests — MsgPack wrapper
/// `{expires_at, data}` under /tmp/suspend-resume, DELETE-ON-READ
/// (consume-on-retrieve: at-most-once resume), expiry honored on read.
/// Like the Redis reference implementation, records are scoped by
/// graph + cid — plus the optional for_each iteration index — so the same
/// business transaction may suspend independently in a parent graph, in each
/// subgraph, and in each iteration of a subgraph fan-out.
#[preload(route = "v1.file.state.store", instances = 10)]
struct FileStateStore;

const STORE_DIR: &str = "/tmp/suspend-resume";

fn store_file(graph_id: &str, cid: &str) -> std::path::PathBuf {
    store_file_indexed(graph_id, cid, None)
}

/// The record's file: `{graph}:{cid}`, plus `:{index}` for one iteration of a
/// for_each fan-out — the same optional third segment as the Redis reference
/// implementation's key.
fn store_file_indexed(graph_id: &str, cid: &str, index: Option<&str>) -> std::path::PathBuf {
    let key = match index {
        Some(index) => format!("{graph_id}:{cid}:{index}"),
        None => format!("{graph_id}:{cid}"),
    };
    let safe: String = key
        .chars()
        .map(|c| {
            if c.is_alphanumeric() || c == '-' || c == '_' {
                c
            } else {
                '_'
            }
        })
        .collect();
    std::path::Path::new(STORE_DIR).join(safe)
}

fn pack_value(value: &Value) -> Vec<u8> {
    let mut out = Vec::new();
    rmpv::encode::write_value(&mut out, value).expect("msgpack encode");
    out
}

fn unpack_value(bytes: &[u8]) -> Value {
    rmpv::decode::read_value(&mut &bytes[..]).unwrap_or(Value::Nil)
}

fn now_millis() -> i64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis() as i64)
        .unwrap_or(0)
}

#[async_trait]
impl ComposableFunction for FileStateStore {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        std::fs::create_dir_all(STORE_DIR)
            .map_err(|e| AppError::new(500, format!("Unable to create {STORE_DIR} - {e}")))?;
        let request = MultiLevelMap::from_value(input.body().clone());
        let cid = request
            .get_element("cid")
            .map(|v| event_script::conversions::display(&v))
            .unwrap_or_default();
        // fail fast like the Redis reference implementation - a missing graph id
        // would collapse every graph's records into one shared key space
        let graph_id = match request.get_element("graph") {
            Some(v) => {
                let text = event_script::conversions::display(&v);
                if text.trim().is_empty() {
                    return Err(AppError::new(400, "Missing graph"));
                }
                text
            }
            None => return Err(AppError::new(400, "Missing graph")),
        };
        // optional: scopes the record to one for_each iteration, so N concurrent
        // iterations of one subgraph - which share the parent's business cid by
        // design - do not collide on one record
        let index = match request.get_element("index") {
            Some(Value::String(text)) => {
                let text = text.as_str().unwrap_or_default().trim().to_string();
                if text.is_empty() {
                    None
                } else {
                    Some(text)
                }
            }
            _ => None,
        };
        let file = store_file_indexed(&graph_id, &cid, index.as_deref());
        match headers.get("type").map(String::as_str) {
            Some("put") => {
                let ttl_seconds = match request.get_element("ttl") {
                    Some(Value::Integer(n)) => n.as_i64().unwrap_or(30),
                    _ => 30,
                };
                let wrapper = Value::Map(vec![
                    (
                        Value::from("expires_at"),
                        Value::from(now_millis() + ttl_seconds * 1000),
                    ),
                    (Value::from("data"), input.body().clone()),
                ]);
                std::fs::write(&file, pack_value(&wrapper))
                    .map_err(|e| AppError::new(500, e.to_string()))?;
                EventEnvelope::new().set_body(serde_json::json!({"stored": true}))
            }
            Some("get") => {
                if !file.exists() {
                    return Ok(EventEnvelope::new().set_raw_body(Value::Map(vec![])));
                }
                let bytes = std::fs::read(&file).map_err(|e| AppError::new(500, e.to_string()))?;
                std::fs::remove_file(&file).ok();
                let wrapper = MultiLevelMap::from_value(unpack_value(&bytes));
                let expiry = match wrapper.get_element("expires_at") {
                    Some(Value::Integer(n)) => n.as_i64().unwrap_or(0),
                    _ => 0,
                };
                if now_millis() > expiry {
                    return Ok(EventEnvelope::new().set_raw_body(Value::Map(vec![])));
                }
                Ok(EventEnvelope::new()
                    .set_raw_body(wrapper.get_element("data").unwrap_or(Value::Map(vec![]))))
            }
            _ => Err(AppError::new(400, "type must be put or get")),
        }
    }
}

/// Java `CountingStepTask` (`v1.counting.step`): counts executions per
/// step+cid and records the business correlation id each execution saw
/// (injected `my_correlation_id`) — the no-re-execution and business-cid
/// assertions read these registries.
#[preload(route = "v1.counting.step", instances = 10)]
struct CountingStepTask;

fn step_counters() -> &'static Mutex<HashMap<String, i64>> {
    static COUNTERS: std::sync::OnceLock<Mutex<HashMap<String, i64>>> = std::sync::OnceLock::new();
    COUNTERS.get_or_init(|| Mutex::new(HashMap::new()))
}

fn step_business_cids() -> &'static Mutex<HashMap<String, String>> {
    static CIDS: std::sync::OnceLock<Mutex<HashMap<String, String>>> = std::sync::OnceLock::new();
    CIDS.get_or_init(|| Mutex::new(HashMap::new()))
}

fn step_count(step: &str, cid: &str) -> i64 {
    *step_counters()
        .lock()
        .unwrap()
        .get(&format!("{step}:{cid}"))
        .unwrap_or(&0)
}

fn step_business_cid(step: &str, cid: &str) -> Option<String> {
    step_business_cids()
        .lock()
        .unwrap()
        .get(&format!("{step}:{cid}"))
        .cloned()
}

#[async_trait]
impl ComposableFunction for CountingStepTask {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let body = MultiLevelMap::from_value(input.body().clone());
        let display = event_script::conversions::display;
        let step = body
            .get_element("step")
            .map(|v| display(&v))
            .unwrap_or_default();
        let cid = body
            .get_element("cid")
            .map(|v| display(&v))
            .unwrap_or_default();
        // the business correlation ID injected by the platform at delivery -
        // the suspend/resume tests assert it matches the caller's cid
        if let Some(my_cid) = headers.get("my_correlation_id") {
            step_business_cids()
                .lock()
                .unwrap()
                .insert(format!("{step}:{cid}"), my_cid.clone());
        }
        let count = {
            let mut counters = step_counters().lock().unwrap();
            let entry = counters.entry(format!("{step}:{cid}")).or_insert(0);
            *entry += 1;
            *entry
        };
        let mut result = serde_json::json!({"step": step, "count": count});
        if let Some(prior) = body.get_element("prior") {
            result["prior"] = serde_json::to_value(&prior).unwrap_or_default();
        }
        EventEnvelope::new().set_body(result)
    }
}

/// Java `DemoTaskFunction` (`v1.demo.task`): echoes the body and the `hello`
/// request header, doubles `amount`, returns a response header; the
/// `exception` field triggers the error path.
/// The headers the demo task last received: the engine's graph context on every task request
/// (RFC-0012 section 8) is asserted from here.
static LAST_TASK_HEADERS: Mutex<Option<HashMap<String, String>>> = Mutex::new(None);

#[preload(route = "v1.demo.task", instances = 10)]
struct DemoTaskFunction;

#[async_trait]
impl ComposableFunction for DemoTaskFunction {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        *LAST_TASK_HEADERS.lock().expect("task headers") = Some(headers.clone());
        let body: serde_json::Value = input.body_as().unwrap_or(serde_json::Value::Null);
        if body.get("exception").is_some() {
            return Err(AppError::new(400, "just a test"));
        }
        let mut result = serde_json::json!({"received": body});
        if let Some(hello) = headers.get("hello") {
            result["hello_header"] = serde_json::json!(hello);
        }
        if let Some(amount) = body.get("amount").and_then(|v| v.as_f64()) {
            result["doubled"] = serde_json::json!(amount * 2.0);
        }
        Ok(EventEnvelope::new()
            .set_header("x-task", "demo")
            .set_body(result)?)
    }
}

/// Java `GraphContextEcho` (`v1.graph.context`): returns the graph context that a task node set on
/// its request - the graph, the node and, when the request is one iteration of a `for_each`, the
/// iteration's index. The key `iteration` is absent when the header is.
#[preload(route = "v1.graph.context", instances = 20)]
struct GraphContextEcho;

#[async_trait]
impl ComposableFunction for GraphContextEcho {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let body: serde_json::Value = input.body_as().unwrap_or(serde_json::Value::Null);
        let mut context = serde_json::json!({
            "graph": headers.get("x-graph-id"),
            "node": headers.get("x-node"),
            "item": body.get("item"),
        });
        if let Some(index) = headers.get("x-iteration-index") {
            context["iteration"] = serde_json::json!(index);
        }
        EventEnvelope::new().set_body(context)
    }
}

/// The elements of a fan-out that started, per business correlation id.
fn started_elements() -> &'static Mutex<HashMap<String, Vec<String>>> {
    static STARTED: std::sync::OnceLock<Mutex<HashMap<String, Vec<String>>>> =
        std::sync::OnceLock::new();
    STARTED.get_or_init(|| Mutex::new(HashMap::new()))
}

fn started(cid: &str) -> Vec<String> {
    let mut items = started_elements()
        .lock()
        .expect("started elements")
        .get(cid)
        .cloned()
        .unwrap_or_default();
    items.sort();
    items
}

/// Java `IterationOutcome` (`v1.iteration.outcome`): one element's work in a `for_each`
/// fan-out. It answers `{item}` for every element except the one named by `fail_on`, which
/// fails with `fail_status` (500 when absent). An element takes `delay` milliseconds and the
/// failing one `fail_delay`, so a test decides which of them ends first. The elements that
/// started are kept per business correlation id, so a test can tell that an element never ran.
#[preload(route = "v1.iteration.outcome", instances = 20)]
struct IterationOutcome;

#[async_trait]
impl ComposableFunction for IterationOutcome {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let body: serde_json::Value = input.body_as().unwrap_or(serde_json::Value::Null);
        let item = body["item"].as_str().unwrap_or_default().to_string();
        if let Some(cid) = headers.get("my_correlation_id") {
            started_elements()
                .lock()
                .expect("started elements")
                .entry(cid.clone())
                .or_default()
                .push(item.clone());
        }
        let failing = body["fail_on"].as_str() == Some(item.as_str());
        let delay = body[if failing { "fail_delay" } else { "delay" }]
            .as_u64()
            .unwrap_or(0);
        if delay > 0 {
            tokio::time::sleep(Duration::from_millis(delay)).await;
        }
        if failing {
            let status = body["fail_status"].as_i64().unwrap_or(0);
            let status = if status < 400 { 500 } else { status as i32 };
            return Err(AppError::new(
                status,
                format!("upstream failure for {item}"),
            ));
        }
        EventEnvelope::new().set_body(serde_json::json!({"item": item}))
    }
}

/// Java `DecisionTableFunction` (`v1.decision.table`): a generic decision-table
/// lookup - the TABLE arrives in the request, nothing about it is compiled into
/// the function. `table.keys` names the rules in priority order and each rule
/// is a property listing that rule's member keys, the shape a skill-less
/// DecisionTable node carries in a graph (unit-test-task-9).
#[preload(route = "v1.decision.table", instances = 10)]
struct DecisionTableFunction;

#[async_trait]
impl ComposableFunction for DecisionTableFunction {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let body: serde_json::Value = input.body_as().unwrap_or(serde_json::Value::Null);
        let Some(table) = body.get("table").and_then(|t| t.as_object()) else {
            return Err(AppError::new(400, "Missing decision table"));
        };
        let key = body.get("key").and_then(|k| k.as_str()).unwrap_or("");
        for rule in as_list(table.get("keys")) {
            if as_list(table.get(rule.as_str()))
                .iter()
                .any(|member| member == key)
            {
                return EventEnvelope::new()
                    .set_body(serde_json::json!({"rule": rule, "key": key}));
            }
        }
        Err(AppError::new(404, format!("No rule for {key}")))
    }
}

/// A node property authored as `keys=[ "a", "b" ]` arrives as JSON text and is
/// reconstructed here (Java: SimpleMapper); a `keys[]=a` list property, or a
/// dataset from `f:json`, arrives as a list already.
fn as_list(value: Option<&serde_json::Value>) -> Vec<String> {
    match value {
        Some(serde_json::Value::Array(items)) => items
            .iter()
            .filter_map(|item| item.as_str().map(str::to_string))
            .collect(),
        Some(serde_json::Value::String(text)) => serde_json::from_str(text).unwrap_or_default(),
        _ => Vec::new(),
    }
}

#[derive(serde::Deserialize)]
struct TaskPoJo {
    name: String,
    amount: i64,
}

/// Java `DemoPoJoTask` (`v1.pojo.task`): the request body converts to the
/// PoJo at the function boundary.
#[preload(route = "v1.pojo.task", instances = 10)]
struct DemoPoJoTask;

#[async_trait]
impl ComposableFunction for DemoPoJoTask {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let pojo: TaskPoJo = input.body_as()?;
        EventEnvelope::new().set_body(serde_json::json!({
            "name": pojo.name,
            "total": pojo.amount * 2,
        }))
    }
}

// `mock.mdm.profile` and `mock.account.details` are provided by the engine's
// dev-gated mocks (`knowledge_graph::mock`, each
// `#[optional_service("app.env=dev")]`); with `app.env: dev` in this crate's
// test `application.yml` they register automatically — no local copies needed.

/// Java `DemoAuth` (`@FetchFeature("demo-auth")`), declared with the Rust
/// macro: a before-feature adding a demo bearer token — the field-installation
/// pattern for OAuth 2.0 access-token insertion. The token is the fetcher's
/// node name so the test can validate it on the wire (Java parity).
#[knowledge_graph::fetch_feature("demo-auth")]
struct DemoAuth;

impl knowledge_graph::features::FeatureRunner for DemoAuth {
    fn run_before(&self) -> bool {
        true
    }

    fn execute(
        &self,
        request: Option<&mut platform_core::automation::AsyncHttpRequest>,
        _response: Option<&knowledge_graph::features::HttpResponseView>,
        _state: &mut MultiLevelMap,
        node_name: &str,
    ) {
        if let Some(request) = request {
            *request = request
                .clone()
                .set_header("Authorization", &format!("Bearer {node_name}"));
        }
    }
}

/// Counts every provider call it receives — the cache-key regression probe
/// (increment 54, parity F6): two fetches whose DICTIONARY-declared inputs
/// match must produce exactly one call, regardless of fetcher-level staging.
static CACHE_PROBE_CALLS: std::sync::atomic::AtomicI64 = std::sync::atomic::AtomicI64::new(0);

#[preload(route = "mock.cache.counter", instances = 10)]
struct MockCacheCounter;

#[async_trait]
impl ComposableFunction for MockCacheCounter {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        _input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let n = CACHE_PROBE_CALLS.fetch_add(1, std::sync::atomic::Ordering::SeqCst) + 1;
        EventEnvelope::new().set_body(serde_json::json!({"count": n}))
    }
}

/// Echoes the Authorization header it received on the wire.
#[preload(route = "mock.echo.auth", instances = 10)]
struct MockEchoAuth;

#[async_trait]
impl ComposableFunction for MockEchoAuth {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let request: serde_json::Value = input.body_as()?;
        EventEnvelope::new().set_body(serde_json::json!({
            "auth": request["headers"]["authorization"],
        }))
    }
}

#[main_application]
struct GraphRuntimeTestApp;

#[async_trait]
impl EntryPoint for GraphRuntimeTestApp {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        // referencing both engine crates guarantees their inventories link
        log::info!(
            "Flows ready: {:?}, graphs compiled: {}",
            event_script::flows::get_all_flows().len(),
            knowledge_graph::graphs::get_all_graphs().len()
        );
        Ok(())
    }
}

// ---- helpers ----

/// The inbound route of every Playground session a step opens, closed when the scenario ends.
static OPENED: Mutex<Vec<String>> = Mutex::new(Vec::new());

/// Create a session, mimicking the WebSocket "open" event.
async fn open_session(po: &PostOffice, in_route: &str) {
    OPENED
        .lock()
        .expect("opened sessions")
        .push(in_route.to_string());
    po.send(
        EventEnvelope::new()
            .set_to("graph.command.singleton")
            .set_raw_body(rmpv::Value::Map(vec![
                (rmpv::Value::from("type"), rmpv::Value::from("open")),
                (rmpv::Value::from("in"), rmpv::Value::from(in_route)),
            ])),
    )
    .await
    .expect("open dispatched");
}

/// Close every session the steps opened, as a closing WebSocket does, so the engine removes each
/// session's draft from the graph temporary folder. A request, not a send: the reply comes after
/// the session is closed.
async fn close_sessions(platform: &Platform) {
    let po = PostOffice::new(platform);
    let opened = std::mem::take(&mut *OPENED.lock().expect("opened sessions"));
    for in_route in opened {
        po.request(
            EventEnvelope::new()
                .set_to("graph.command.singleton")
                .set_raw_body(rmpv::Value::Map(vec![
                    (rmpv::Value::from("type"), rmpv::Value::from("close")),
                    (
                        rmpv::Value::from("in"),
                        rmpv::Value::from(in_route.as_str()),
                    ),
                ])),
            Duration::from_secs(5),
        )
        .await
        .expect("session closed");
    }
}

async fn boot() -> Platform {
    platform_core::resources::prepend_resource_root("tests/resources");
    AutoStart::main(vec![]).await.expect("lifecycle");
    // AutoStart runs only once per process (Java parity) — a repeated
    // execution is a no-op, not a route-collision error
    AutoStart::main(vec![])
        .await
        .expect("second call must be a no-op");
    let platform = Platform::get_instance();
    // the engine serves (the dev Playground registers websocket services), so
    // the lifecycle already started the HTTP server the API-fetcher tutorials
    // call over real HTTP — recover its bound port.
    let addr =
        platform_core::automation::server_address().expect("rest server started by lifecycle");
    assert_eq!(8090, addr.port(), "rest.server.port from test config");
    platform
}

/// The Java `runTutorial`/`runGraph` analog: POST /api/graph/{graph-id}
/// through the graph-executor flow.
async fn run_graph(
    platform: &Platform,
    graph_id: &str,
    body: serde_json::Value,
    headers: serde_json::Value,
) -> EventEnvelope {
    let dataset = serde_json::json!({
        "body": body,
        "header": headers,
        "path_parameter": {"graph_id": graph_id},
        "method": "POST",
    });
    FlowExecutor::request(
        platform,
        "graph-executor",
        event_script::conversions::from_json(&dataset),
        &format!("cid-{graph_id}"),
        Duration::from_secs(8),
        Some((&trace::new_trace_id(), &format!("TEST /graph/{graph_id}"))),
    )
    .await
    .unwrap_or_else(|e| panic!("graph {graph_id} failed: {} {}", e.status(), e.message()))
}

/// Like [`run_graph`] but with an explicit business correlation id — the
/// suspend/resume tests drive several runs sharing ONE cid.
async fn run_graph_cid(
    platform: &Platform,
    graph_id: &str,
    cid: &str,
    body: serde_json::Value,
) -> EventEnvelope {
    let dataset = serde_json::json!({
        "body": body,
        "header": {},
        "path_parameter": {"graph_id": graph_id},
        "method": "POST",
    });
    FlowExecutor::request(
        platform,
        "graph-executor",
        event_script::conversions::from_json(&dataset),
        cid,
        Duration::from_secs(8),
        Some((&trace::new_trace_id(), &format!("TEST /graph/{graph_id}"))),
    )
    .await
    .unwrap_or_else(|e| panic!("graph {graph_id} failed: {} {}", e.status(), e.message()))
}

fn body_map(reply: &EventEnvelope) -> MultiLevelMap {
    MultiLevelMap::from_value(reply.body().clone())
}

/// A minimal polyglot peer: an /api/event endpoint that decodes the relayed
/// event envelope and answers with a reply envelope - the same wire contract
/// a python or node.js function host speaks.
async fn start_stub_peer(port: u16) {
    use tokio::io::{AsyncReadExt, AsyncWriteExt};
    let listener = tokio::net::TcpListener::bind(("127.0.0.1", port))
        .await
        .expect("stub peer port");
    tokio::spawn(async move {
        loop {
            let Ok((mut socket, _)) = listener.accept().await else {
                break;
            };
            tokio::spawn(async move {
                let mut buf: Vec<u8> = Vec::new();
                let mut tmp = [0u8; 4096];
                let header_end = loop {
                    match socket.read(&mut tmp).await {
                        Ok(0) | Err(_) => return,
                        Ok(n) => buf.extend_from_slice(&tmp[..n]),
                    }
                    if let Some(pos) = buf.windows(4).position(|w| w == b"\r\n\r\n") {
                        break pos + 4;
                    }
                };
                let head = String::from_utf8_lossy(&buf[..header_end]).to_string();
                let head_text = head.to_lowercase();
                let content_length: usize = head_text
                    .lines()
                    .find_map(|line| line.strip_prefix("content-length:"))
                    .and_then(|v| v.trim().parse().ok())
                    .unwrap_or(0);
                // the transport headers a graph.task node declares with server.header[] (RFC-0017 D16),
                // echoed with their case kept so the test sees what the provider saw
                let header_value = |name: &str| -> String {
                    head.lines()
                        .find_map(|line| {
                            let (k, v) = line.split_once(':')?;
                            k.trim()
                                .eq_ignore_ascii_case(name)
                                .then(|| v.trim().to_string())
                        })
                        .unwrap_or_default()
                };
                let authorization = header_value("authorization");
                let note = header_value("x-hot-note");
                while buf.len() < header_end + content_length {
                    match socket.read(&mut tmp).await {
                        Ok(0) | Err(_) => return,
                        Ok(n) => buf.extend_from_slice(&tmp[..n]),
                    }
                }
                let request =
                    EventEnvelope::from_bytes(&buf[header_end..header_end + content_length])
                        .expect("relayed envelope");
                let reply_body = Value::Map(vec![
                    ("language".into(), "stub".into()),
                    ("route".into(), request.to().unwrap_or("").into()),
                    ("echo".into(), request.body().clone()),
                    ("authorization".into(), authorization.into()),
                    ("note".into(), note.into()),
                ]);
                let payload = EventEnvelope::new()
                    .set_body(reply_body)
                    .expect("reply body")
                    .to_bytes()
                    .expect("reply bytes");
                let head = format!(
                    "HTTP/1.1 200 OK\r\ncontent-type: application/octet-stream\r\ncontent-length: {}\r\nconnection: close\r\n\r\n",
                    payload.len()
                );
                let _ = socket.write_all(head.as_bytes()).await;
                let _ = socket.write_all(&payload).await;
                let _ = socket.shutdown().await;
            });
        }
    });
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn graph_runtime_end_to_end() {
    test_support::run_at_exit(platform_core::util::elastic_queue::shutdown_cleanup);
    let platform = boot().await;
    graphs_run_end_to_end_like_java(&platform).await;
    graph_task_matches_java_semantics(&platform).await;
    date_plugins_compute_the_end_of_a_term_and_the_months_used(&platform).await;
    date_plugins_end_a_term_on_the_last_day_of_a_shorter_month(&platform).await;
    month_and_year_plugins_refuse_what_the_day_plugins_refuse(&platform).await;
    decimal_statement_matches_java_semantics(&platform).await;
    text_value_statements_match_java_semantics(&platform).await;
    compute_ternary_matches_java_semantics(&platform).await;
    decimal_precision_matches_java_semantics(&platform).await;
    join_loop_retirement_and_health(&platform).await;
    api_fetcher_matches_java_semantics(&platform).await;
    a_synchronous_target_outlives_the_node_that_waits_for_it(&platform).await;
    fetcher_cache_key_uses_dictionary_declared_inputs_only(&platform).await;
    graph_extension_matches_java_semantics(&platform).await;
    activated_hello_graphs_match_java_semantics(&platform).await;
    suspend_resume_matches_java_semantics(&platform).await;
    same_cid_suspends_independently_per_graph(&platform).await;
    orchestrator_parent_drives_suspending_subgraph_path(&platform).await;
    for_each_iterations_suspend_under_their_own_records(&platform).await;
    generic_exception_context_serves_every_node(&platform).await;
    one_failing_element_fails_a_fan_out(&platform).await;
    graph_context_states_an_iteration(&platform).await;
    statement_commands_resolve_dynamic_variables(&platform).await;
    mapping_source_resolves_dynamic_variables_verbatim(&platform).await;
    json_path_source_takes_the_mercury_shape(&platform).await;
    a_value_substituted_into_json_path_is_checked_where_it_lands(&platform).await;
    successful_retry_resolves_the_error_context(&platform).await;
    suspend_resume_x_run_over_the_real_http_stack(&platform).await;
    openapi_document_on_demand(&platform).await;
    openapi_draft_file_name_follows_the_graph_id_rule(&platform).await;
    input_validation_at_the_root(&platform).await;
    dry_run_validates_the_input_at_the_root(&platform).await;
    suspend_resume_store_calls_chain_to_their_skill_spans(&platform).await;
    rejected_deployed_graph_is_not_executable(&platform).await;
    // Run in this single test so the whole file shares one runtime + one booted
    // server: a second `#[tokio::test]` gets its own runtime, which drops (killing
    // the shared HTTP server task) when the first finishes — the harness flake.
    companion_sync_returns_outcome_in_band(&platform).await;
    companion_sync_rejects_session_topology_commands(&platform).await;
    companion_sync_import_fallback_reports_ok(&platform).await;
    companion_sync_contract_gaps_closed(&platform).await;
    companion_sync_pre_run_check_rejects_broken_suspend_contract(&platform).await;
    companion_sync_instantiate_creates_model_cid(&platform).await;
    mock_upload_loads_every_member_instance(&platform).await;
    mock_header_upload_loads_every_member_instance(&platform).await;
    mock_headers_are_processed_as_a_request(&platform).await;
    mock_upload_rest_edge_refuses_bad_input(&platform).await;
    graph_import_loads_every_member_draft(&platform).await;
    companion_sync_inspect_error_shows_context(&platform).await;
    companion_sync_inspect_error_reports_recovery(&platform).await;
    companion_dry_run_resumes_across_instantiations(&platform).await;
    companion_unnamed_draft_resumes_across_instantiations(&platform).await;
    math_for_each_blocks_and_iteration(&platform).await;
    join_barrier_waits_for_a_retrying_branch(&platform).await;
    chained_join_counts_only_a_fired_upstream_join(&platform).await;
    close_sessions(&platform).await;
}

/// Findings #62/#63 (HTTPS drive pre-flight): the `/sync` contract gaps.
/// #62 — a synchronous companion RPC is a deliberate request: the 1-second
/// identical-command dedup guard (a WS double-submit protection) must NOT
/// silently swallow a repeat; the guard stays intact for the WS path.
/// #63 — a malformed command answered with a `Syntax: …` usage hint did
/// nothing: the envelope must say `ok:false` with the hint as the error.
async fn companion_sync_contract_gaps_closed(platform: &Platform) {
    let po = PostOffice::new(platform);
    let sid = "ws-770004-1";
    let in_route = "ws.770004.1.in";
    open_session(&po, in_route).await;
    for _ in 0..50 {
        if knowledge_graph::commands::has_session(sid) {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(knowledge_graph::commands::has_session(sid), "session ready");

    async fn sync_cmd(platform: &Platform, sid: &str, command: &str) -> serde_json::Value {
        let event = EventEnvelope::new().set_raw_body(rmpv::Value::Map(vec![
            (
                rmpv::Value::from("parameters"),
                rmpv::Value::Map(vec![(
                    rmpv::Value::from("path"),
                    rmpv::Value::Map(vec![(rmpv::Value::from("id"), rmpv::Value::from(sid))]),
                )]),
            ),
            (rmpv::Value::from("body"), rmpv::Value::from(command)),
            (rmpv::Value::from("method"), rmpv::Value::from("POST")),
        ]));
        let resp = knowledge_graph::rest::post_companion_command_sync(platform, event)
            .await
            .expect("sync endpoint returns Ok");
        let json = event_script::conversions::to_json_string(resp.body());
        serde_json::from_str(&json).expect("response body is JSON")
    }

    // #62 — the same command twice, back-to-back (well inside the 1s window):
    // both must execute and both envelopes must carry the echo + output
    let first = sync_cmd(platform, sid, "list nodes").await;
    let second = sync_cmd(platform, sid, "list nodes").await;
    for (label, envelope) in [("first", &first), ("second", &second)] {
        assert_eq!(
            envelope["ok"],
            serde_json::json!(true),
            "{label} repeat must execute: {envelope}"
        );
        assert!(
            envelope["output"].as_array().is_some_and(|a| a
                .iter()
                .any(|l| l.as_str().is_some_and(|s| s.contains("list nodes")))),
            "{label} envelope must carry the echo (not silently dropped): {envelope}"
        );
    }

    // #63 — a malformed command answered with the usage hint is a failed
    // command: ok:false, the hint in-band as the error
    let bad = sync_cmd(platform, sid, "connect a to b with type x").await;
    assert_eq!(
        bad["ok"],
        serde_json::json!(false),
        "usage response must classify as failure: {bad}"
    );
    assert!(
        bad["error"]
            .as_str()
            .is_some_and(|e| e.starts_with("Syntax:")),
        "the usage hint must be the in-band error: {bad}"
    );

    // the WS-path guard is untouched: two identical NON-direct commands within
    // the window — the second is dropped, so the console sees exactly one echo
    let sid2 = "ws-770005-1";
    let in2 = "ws.770005.1.in";
    open_session(&po, in2).await;
    for _ in 0..50 {
        if knowledge_graph::commands::has_session(sid2) {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    let tap = Arc::new(Mutex::new(Vec::<String>::new()));
    platform
        .register("ws.770005.1.out", Arc::new(OutTap { seen: tap.clone() }), 1)
        .expect("register out tap");
    for _ in 0..2 {
        po.send(
            EventEnvelope::new()
                .set_to("graph.command.singleton")
                .set_raw_body(rmpv::Value::Map(vec![
                    (rmpv::Value::from("type"), rmpv::Value::from("command")),
                    (rmpv::Value::from("in"), rmpv::Value::from(in2)),
                    (
                        rmpv::Value::from("out"),
                        rmpv::Value::from("ws.770005.1.out"),
                    ),
                    (
                        rmpv::Value::from("message"),
                        rmpv::Value::from("list nodes"),
                    ),
                ])),
        )
        .await
        .expect("ws command dispatched");
    }
    tokio::time::sleep(Duration::from_millis(300)).await;
    let echoes = tap
        .lock()
        .expect("tap")
        .iter()
        .filter(|l| l.contains("list nodes"))
        .count();
    assert_eq!(
        1, echoes,
        "WS double-submit guard must still drop the duplicate (saw {echoes} echoes)"
    );
}

/// Chained joins: an upstream join that evaluated and SANK is still marked in
/// skill_run (its skill ran fine), so a downstream join must judge it by the
/// OUTCOME it recorded, not the run mark. Topology: slow-x (200 ms) and
/// fast-y feed j-one; j-one chains into j-two alongside pace-z (100 ms).
/// fast-y makes j-one evaluate-and-sink at ~1 ms; pace-z reaches j-two at
/// ~100 ms — before the fix, j-two counted the sunk j-one off its run mark
/// and fired prematurely, losing branch X from the output.
async fn chained_join_counts_only_a_fired_upstream_join(platform: &Platform) {
    let reply = run_graph(
        platform,
        "rust-join-chain",
        serde_json::json!({}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "join-chain failed: {:?}", reply.body());
    let mm = body_map(&reply);
    // j-two waited for j-one to actually FIRE: all three branches present
    assert_eq!(Some(Value::from("X")), mm.get_element("x"));
    assert_eq!(Some(Value::from("Y")), mm.get_element("y"));
    assert_eq!(Some(Value::from("Z")), mm.get_element("z"));
}

/// Join + RESET interplay (backlog probe): a join barrier must not count a
/// branch whose skill FAILED into its `exception=` route (skill_run is
/// success-only), and `RESET` clears the completion mark along with the
/// run-once guard and state. Fork: fetch-a fails on the exception flag and
/// retries through pause (300 ms) → recover-a, while br-b reaches the join
/// almost immediately — before the fix, the join fired prematurely off
/// fetch-a's failed-run mark and the output silently lost branch A.
async fn join_barrier_waits_for_a_retrying_branch(platform: &Platform) {
    let reply = run_graph(
        platform,
        "rust-join-retry",
        serde_json::json!({"person_id": 100, "exception": true}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "join-retry failed: {:?}", reply.body());
    let mm = body_map(&reply);
    // the join waited for fetch-a's successful retry: branch A's data is
    // present in the assembled output (premature fire would have lost it)
    assert_eq!(Some(Value::from("Peter")), mm.get_element("a-name"));
    assert_eq!(Some(Value::from("B")), mm.get_element("b"));
}

/// `graph.math` `for_each` + `BEGIN`/`END` semantics (finding #29 spec probe;
/// Java `GraphMath.executeNode`/`executeForEach`/`splitBlocks` parity):
/// pre-block once → each-block per element (strictly sequential, loop
/// variables rebound each iteration) → post-block once; a taken IF jump
/// breaks the loop and skips the post-block; without BEGIN the whole list is
/// the loop body; scalar for_each entries bind once; an unresolvable LHS
/// removes the model key; empty lists skip the body but keep pre/post.
async fn math_for_each_blocks_and_iteration(platform: &Platform) {
    // A) happy path: 3 elements, parallel arrays, scalar + unresolvable binds
    let reply = run_graph(
        platform,
        "rust-foreach",
        serde_json::json!({"items": [7, 8, 9], "prices": [10, 20, 30]}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "run A failed: {:?}", reply.body());
    let mm = body_map(&reply);
    // pre once, post once — in that order
    assert_eq!(vec!["pre", "post"], str_list(&mm, "phases"));
    // strictly sequential iteration; loop variables rebound per element
    assert_eq!(vec![7, 8, 9], int_list(&mm, "seen"));
    // parallel arrays bind in lockstep (same index each iteration)
    assert_eq!(vec![10, 20, 30], int_list(&mm, "prices"));
    // the each-block ran exactly once per element
    assert_eq!(Some(Value::from(3)), mm.get_element("count"));
    // a scalar for_each entry binds once (not per iteration)
    assert_eq!(Some(Value::from("fixed")), mm.get_element("tag"));
    // an unresolvable for_each LHS REMOVES the model key; the later mapping
    // of the removed key is skipped (unresolvable source), so no output key
    assert_eq!(None, mm.get_element("ghost"));
    // no BEGIN: the whole statement list is the loop body (node `plain`) —
    // the per-element COMPUTE ran three times (COMPUTE yields doubles)
    assert_eq!(vec![7, 8, 9], int_list(&mm, "seen2"));
    let Some(Value::Array(lines)) = mm.get_element("lines") else {
        panic!("expected per-element line totals");
    };
    assert_eq!(
        vec![70.0, 160.0, 270.0],
        lines
            .iter()
            .map(|v| v.as_f64().unwrap())
            .collect::<Vec<_>>()
    );
    // the pure-COMPUTE accumulator (node `totaler`): read model.total back
    // into the expression each iteration
    assert_eq!(Some(Value::from(500.0)), mm.get_element("total"));
    // ...and the f:add accumulator on the SAME doubles (node `plain`):
    // numeric promotion lets f:add consume COMPUTE results — any floating
    // arg promotes the fold to f64 (all-integral input still stays exact i64)
    assert_eq!(Some(Value::from(500.0)), mm.get_element("lsum"));

    // B) early exit: the IF jump at element 99 breaks the loop, skips post
    let reply = run_graph(
        platform,
        "rust-foreach",
        serde_json::json!({"items": [7, 99, 13], "prices": [1, 2, 3]}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "run B failed: {:?}", reply.body());
    let mm_b = body_map(&reply);
    // the jump routed traversal to `bail`; the post-block never ran
    assert_eq!(vec!["pre", "bailed"], str_list(&mm_b, "phases"));
    // element 0 completed; element 1's IF fired before its mappings;
    // element 2 never started — the taken jump BREAKS the loop
    assert_eq!(vec![7], int_list(&mm_b, "seen"));
    assert_eq!(vec![1], int_list(&mm_b, "prices"));
    // post-block outputs (count/tag) skipped with it
    assert_eq!(None, mm_b.get_element("count"));
    // traversal continued from `bail`, so `plain`/`totaler` never executed
    assert_eq!(None, mm_b.get_element("seen2"));
    assert_eq!(None, mm_b.get_element("total"));

    // C) empty lists: zero iterations, pre/post still run
    let reply = run_graph(
        platform,
        "rust-foreach",
        serde_json::json!({"items": [], "prices": []}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "run C failed: {:?}", reply.body());
    let mm_c = body_map(&reply);
    // zero iterations, but pre and post blocks still run
    assert_eq!(vec!["pre", "post"], str_list(&mm_c, "phases"));
    assert_eq!(Some(Value::from(0)), mm_c.get_element("count"));
    // scalar entries bind during for_each RESOLUTION, even with empty lists
    assert_eq!(Some(Value::from("fixed")), mm_c.get_element("tag"));
    assert_eq!(None, mm_c.get_element("seen"));
}

fn str_list(mm: &MultiLevelMap, key: &str) -> Vec<String> {
    let Some(Value::Array(items)) = mm.get_element(key) else {
        panic!("expected a list at {key}");
    };
    items
        .iter()
        .map(|v| v.as_str().unwrap_or_default().to_string())
        .collect()
}

fn int_list(mm: &MultiLevelMap, key: &str) -> Vec<i64> {
    let Some(Value::Array(items)) = mm.get_element(key) else {
        panic!("expected a list at {key}");
    };
    items.iter().map(|v| v.as_i64().unwrap_or(-1)).collect()
}

/// Java `GraphExecutionTest.testGraphExecutionMath/Js` + `GraphTests.tutorial113`
/// — the graphs that carried `graph.js`, activated by the maintainer-directed
/// swap to `graph.math` (2026-07-17). The former JS variant now renders
/// numbers as doubles (math-engine semantics); `rust-js-retired` remains the
/// single `graph.js` case proving the retirement error.
async fn activated_hello_graphs_match_java_semantics(platform: &Platform) {
    let platform = platform.clone();

    // --- hello (MATH variant): fetch + math + join + extension composite
    let reply = run_graph(
        &platform,
        "hello",
        serde_json::json!({"person_id": 100}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "hello failed: {:?}", reply.body());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("Peter")), mm.get_element("name"));
    assert_eq!(
        Some(Value::from("100 World Blvd")),
        mm.get_element("address")
    );
    assert_eq!(Some(Value::from(558.0)), mm.get_element("sum"));
    assert_eq!(Some(Value::from(50000.0)), mm.get_element("multiply"));
    let Some(Value::Array(accounts)) = mm.get_element("accounts") else {
        panic!("expected accounts, got {:?}", reply.body());
    };
    assert_eq!(5, accounts.len());

    // --- helloworld (CONVERT variant): deprecated-syntax conversion + joins
    let reply = run_graph(
        &platform,
        "helloworld",
        serde_json::json!({"person_id": 100}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "helloworld failed: {:?}", reply.body());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("Peter")), mm.get_element("name"));
    assert_eq!(
        Some(Value::from("100 World Blvd")),
        mm.get_element("address")
    );

    // --- hellojs (the former JS variant, now math semantics — doubles)
    let reply = run_graph(
        &platform,
        "hellojs",
        serde_json::json!({"person_id": 100}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "hellojs failed: {:?}", reply.body());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("Peter")), mm.get_element("name"));
    assert_eq!(
        Some(Value::from("100 World Blvd")),
        mm.get_element("address")
    );
    assert_eq!(Some(Value::from(558.0)), mm.get_element("sum"));
    assert_eq!(Some(Value::from(50000.0)), mm.get_element("multiply"));
    let Some(Value::Array(accounts)) = mm.get_element("accounts") else {
        panic!("expected accounts, got {:?}", reply.body());
    };
    assert_eq!(5, accounts.len());
    let Some(Value::Array(details)) = mm.get_element("account_details") else {
        panic!("expected account details, got {:?}", reply.body());
    };
    assert_eq!(5, details.len());

    // --- rust-auth: the declarative #[fetch_feature] (OAuth-bearer pattern) —
    // the before-feature injects the bearer token into the provider request
    let reply = run_graph(
        &platform,
        "rust-auth",
        serde_json::json!({"person_id": 7}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "rust-auth failed: {:?}", reply.body());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("Bearer fetcher")), mm.get_element("auth"));
    // log-request-headers, declared after the auth feature, shows that the header was inserted
    // and holds *** in place of its value: a mapper node copies the fetcher's header.request
    // section to the output, and the token (the fetcher's node name) is not in it
    assert_eq!(
        Some(Value::from("***")),
        mm.get_element("request_headers.Authorization")
    );
    assert_eq!(
        Some(Value::from("application/json")),
        mm.get_element("request_headers.accept")
    );
    assert_eq!(
        Some(Value::from("application/json")),
        mm.get_element("request_headers.content-type")
    );
    let logged = format!("{:?}", mm.get_element("request_headers"));
    assert!(
        !logged.contains("fetcher"),
        "the request-header log must not hold the token: {logged}"
    );

    // --- tutorial 113: the retry pattern (error-handler + clear-exception)
    let reply = run_graph(
        &platform,
        "tutorial-113",
        serde_json::json!({"person_id": 100, "exception": true}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(
        200,
        reply.status(),
        "tutorial-113 failed: {:?}",
        reply.body()
    );
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("Peter")), mm.get_element("name"));
    assert_eq!(
        Some(Value::from("100 World Blvd")),
        mm.get_element("address")
    );
}

/// Java `GraphTests` tutorials 10/11 + `GraphExecutionTest` helloworld2:
/// graph.extension delegating to a sub-graph and to a `flow://` flow.
async fn graph_extension_matches_java_semantics(platform: &Platform) {
    let platform = platform.clone();

    // --- tutorial 10: extension -> the tutorial-3 sub-graph
    let reply = run_graph(
        &platform,
        "tutorial-10",
        serde_json::json!({"person_id": 100}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(
        200,
        reply.status(),
        "tutorial-10 failed: {:?}",
        reply.body()
    );
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("Peter")), mm.get_element("name"));
    assert_eq!(
        Some(Value::from("100 World Blvd")),
        mm.get_element("address")
    );

    // --- tutorial 11: extension -> flow://flow-11 (echo flow)
    let reply = run_graph(
        &platform,
        "tutorial-11",
        serde_json::json!({"hello": "world", "message": "this is a good day"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(
        200,
        reply.status(),
        "tutorial-11 failed: {:?}",
        reply.body()
    );
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("world")), mm.get_element("hello"));
    assert_eq!(
        Some(Value::from("this is a good day")),
        mm.get_element("message")
    );

    // --- helloworld2 (GraphExecutionTest, MATH variant): fetcher ->
    // for-each extension over the helloext sub-graph -> math -> end
    let reply = run_graph(
        &platform,
        "helloworld2",
        serde_json::json!({"person_id": 100}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(
        200,
        reply.status(),
        "helloworld2 failed: {:?}",
        reply.body()
    );
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("Peter")), mm.get_element("name"));
    assert_eq!(
        Some(Value::from("100 World Blvd")),
        mm.get_element("address")
    );
    // graph.math renders numbers as doubles (Java parity)
    assert_eq!(Some(Value::from(558.0)), mm.get_element("sum"));
    assert_eq!(Some(Value::from(50000.0)), mm.get_element("multiply"));
    let Some(Value::Array(accounts)) = mm.get_element("accounts") else {
        panic!("expected an accounts list, got {:?}", reply.body());
    };
    let mut ids: Vec<String> = accounts
        .iter()
        .map(event_script::conversions::display)
        .collect();
    ids.sort();
    assert_eq!(vec!["a101", "b202", "c303", "d400", "e500"], ids);
    let Some(Value::Array(details)) = mm.get_element("account_details") else {
        panic!("expected account details, got {:?}", reply.body());
    };
    assert_eq!(5, details.len());
    // the fetcher's output header mapping surfaces as a response header
    assert_eq!(
        Some("world"),
        reply.headers().get("x-hello").map(String::as_str)
    );
}

/// Increment 54 (parity F6): the provider cache key is built EXCLUSIVELY from
/// dictionary-declared inputs (Java `makeRegularHttpCall` reads the
/// `{node}.dd.{alias}.*` namespace). Two sequential fetchers stage a
/// DIFFERENT undeclared fetcher-level parameter (`extra` = alpha/beta) while
/// their dictionaries declare the same `person_id` — Java reuses the cached
/// response; the pre-fix Rust keyed on the whole staged map and re-fired the
/// provider call.
async fn fetcher_cache_key_uses_dictionary_declared_inputs_only(platform: &Platform) {
    let before = CACHE_PROBE_CALLS.load(std::sync::atomic::Ordering::SeqCst);
    let reply = run_graph(
        platform,
        "rust-cache-key",
        serde_json::json!({"person_id": 100}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(
        200,
        reply.status(),
        "rust-cache-key failed: {:?}",
        reply.body()
    );
    let after = CACHE_PROBE_CALLS.load(std::sync::atomic::Ordering::SeqCst);
    assert_eq!(
        1,
        after - before,
        "equivalent dictionary requests must share ONE provider call (Java parity)"
    );
    // both fetches surfaced the SAME cached response
    let mm = body_map(&reply);
    let count1 = mm.get_element("count1");
    let count2 = mm.get_element("count2");
    assert!(count1.is_some(), "count1 missing: {:?}", reply.body());
    assert_eq!(
        count1, count2,
        "the second fetch must reuse the first fetch's cached response"
    );
}

/// Java `GraphTests` fetcher tutorials + `GraphExecutionTest.unitTest1HappyPath`:
/// dictionary/provider fetch over real HTTP against the mock endpoints.
async fn api_fetcher_matches_java_semantics(platform: &Platform) {
    let platform = platform.clone();

    // --- tutorial 3: two dictionaries share one provider (cache exercised)
    let reply = run_graph(
        &platform,
        "tutorial-3",
        serde_json::json!({"person_id": 100}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "tutorial-3 failed: {:?}", reply.body());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("Peter")), mm.get_element("name"));
    assert_eq!(
        Some(Value::from("100 World Blvd")),
        mm.get_element("address")
    );

    // --- tutorial 3 negative: a missing profile aborts with the mock's error
    let reply = run_graph(
        &platform,
        "tutorial-3",
        serde_json::json!({"person_id": 10}),
        serde_json::json!({}),
    )
    .await;
    let mm = body_map(&reply);
    assert_eq!(
        Some(Value::from("Profile 10 not found")),
        mm.get_element("message")
    );
    assert_eq!(Some(Value::from(400)), mm.get_element("status"));
    assert_eq!(Some(Value::from("error")), mm.get_element("type"));

    // --- tutorial 5: fork-join branches fetch two profiles, join merges them
    let reply = run_graph(
        &platform,
        "tutorial-5",
        serde_json::json!({"person1": 100, "person2": 200}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "tutorial-5 failed: {:?}", reply.body());
    let mm = body_map(&reply);
    let Some(Value::Array(profiles)) = mm.get_element("profile") else {
        panic!("expected a profile list, got {:?}", reply.body());
    };
    assert_eq!(2, profiles.len());
    let mut names: Vec<String> = profiles
        .iter()
        .map(|p| {
            event_script::conversions::display(
                &MultiLevelMap::from_value(p.clone())
                    .get_element("name")
                    .expect("name"),
            )
        })
        .collect();
    names.sort();
    assert_eq!(vec!["Mary".to_string(), "Peter".to_string()], names);

    // --- tutorial 6: for_each fork-join over the account list
    let reply = run_graph(
        &platform,
        "tutorial-6",
        serde_json::json!({"person_id": 100}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "tutorial-6 failed: {:?}", reply.body());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("Peter")), mm.get_element("name"));
    assert_eq!(
        Some(Value::from("100 World Blvd")),
        mm.get_element("address")
    );
    let Some(Value::Array(accounts)) = mm.get_element("accounts") else {
        panic!("expected an account list, got {:?}", reply.body());
    };
    assert_eq!(5, accounts.len());
    for account in &accounts {
        let account = MultiLevelMap::from_value(account.clone());
        let id = event_script::conversions::display(&account.get_element("id").expect("id"));
        let balance = account.get_element("balance").and_then(|v| v.as_f64());
        match id.as_str() {
            "a101" => {
                assert_eq!(Some(Value::from("Saving")), account.get_element("type"));
                assert_eq!(Some(25032.13), balance);
            }
            "b202" => assert_eq!(Some(6020.68), balance),
            "c303" => assert_eq!(Some(120000.0), balance),
            "d400" => assert_eq!(Some(6000.0), balance),
            "e500" => assert_eq!(Some(8200.0), balance),
            other => panic!("unexpected account id {other}"),
        }
    }

    // --- tutorial 12: mapper + math + fetcher + island combined
    let reply = run_graph(
        &platform,
        "tutorial-12",
        serde_json::json!({"person_id": 100, "exception": true}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(
        200,
        reply.status(),
        "tutorial-12 failed: {:?}",
        reply.body()
    );
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("Peter")), mm.get_element("name"));
    assert_eq!(
        Some(Value::from("100 World Blvd")),
        mm.get_element("address")
    );

    // --- tutorial 114: loop detection with a fetcher in the cycle
    let reply = run_graph(
        &platform,
        "tutorial-114",
        serde_json::json!({"person_id": 100, "exception": true}),
        serde_json::json!({}),
    )
    .await;
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from(400)), mm.get_element("status"));
    assert_eq!(
        Some(Value::from("Node fetcher executed too frequently")),
        mm.get_element("message")
    );

    // --- unit-test-1 (GraphExecutionTest happy path)
    let reply = run_graph(
        &platform,
        "unit-test-1",
        serde_json::json!({"person_id": 100}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(
        200,
        reply.status(),
        "unit-test-1 failed: {:?}",
        reply.body()
    );
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("Peter")), mm.get_element("name"));
    assert_eq!(
        Some(Value::from("100 World Blvd")),
        mm.get_element("address")
    );

    // --- the api.fetcher stamps x-ttl from its effective deadline (Java
    // DeadlineEnforcementTest twins): the mock MDM endpoint echoes the header
    // exactly as observed on the wire. Node ttl 7s -> "7000".
    let reply = run_graph(
        &platform,
        "unit-test-ttl-wire",
        serde_json::json!({"person_id": 100}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "ttl-wire failed: {:?}", reply.body());
    let mm = body_map(&reply);
    assert_eq!(
        Some(Value::from("7000")),
        mm.get_element("observed_ttl"),
        "the api.fetcher must stamp x-ttl from the node ttl"
    );
    // without a node ttl the fetcher stamps the propagated model.ttl. The
    // Java twin pins "30000" (its rest.yaml HTTP entry); this harness drives
    // the graph-executor flow directly, so the propagated value is the flow
    // template's own ttl (60s) - same mechanism, harness-visible number.
    let reply = run_graph(
        &platform,
        "unit-test-ttl-wire-default",
        serde_json::json!({"person_id": 100}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(
        200,
        reply.status(),
        "ttl-wire-default failed: {:?}",
        reply.body()
    );
    let mm = body_map(&reply);
    assert_eq!(
        Some(Value::from("60000")),
        mm.get_element("observed_ttl"),
        "the api.fetcher must stamp the propagated model.ttl when no node ttl is declared"
    );
}

/// A synchronous `graph.extension` target outlives the node that waits for it (the Java
/// `DeadlineEnforcementTest` twin): a flow's timeout must be larger than the timeout of the task
/// that waits for it, or the two timers race.
async fn a_synchronous_target_outlives_the_node_that_waits_for_it(platform: &Platform) {
    // Both nodes declare ttl 2s, which is how long each waits for its target. The target's flow
    // is given one second more, so the node's wait always expires first and a target that does
    // not answer in time is the node's 408. The target answers with the deadline its flow runs
    // under.
    let reply = run_graph(
        platform,
        "unit-test-ttl-extension",
        serde_json::json!({"items": ["a", "b"]}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(
        200,
        reply.status(),
        "ttl-extension failed: {:?}",
        reply.body()
    );
    let mm = body_map(&reply);
    assert_eq!(
        "3000",
        text_of(&mm, "single"),
        "a single call's target must run under the node's deadline plus the margin: {:?}",
        reply.body()
    );
    for (index, item) in ["a", "b"].iter().enumerate() {
        assert_eq!(*item, text_of(&mm, &format!("each[{index}].item")));
        assert_eq!(
            "3000",
            text_of(&mm, &format!("each[{index}].ttl")),
            "each element's target must run under the node's deadline plus the margin: {:?}",
            reply.body()
        );
    }
}

async fn graphs_run_end_to_end_like_java(platform: &Platform) {
    let platform = platform.clone();

    // --- tutorial 1: the hello-world graph (a single data-mapper end node)
    let reply = run_graph(
        &platform,
        "tutorial-1",
        serde_json::json!({}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status());
    assert_eq!(&Value::from("hello world"), reply.body());

    // --- tutorial 2: echo the request body
    let reply = run_graph(
        &platform,
        "tutorial-2",
        serde_json::json!({"hello": "world"}),
        serde_json::json!({}),
    )
    .await;
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("world")), mm.get_element("hello"));

    // --- tutorial 4: math decision routing (a < b takes the else branch)
    let reply = run_graph(
        &platform,
        "tutorial-4",
        serde_json::json!({"a": 100, "b": 200}),
        serde_json::json!({}),
    )
    .await;
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("a < b")), mm.get_element("message"));
    assert_eq!(Some(Value::from(300.0)), mm.get_element("sum"));
    assert_eq!(Some(Value::from(true)), mm.get_element("less_than"));

    // --- tutorial 4 again: a > b takes the then branch (next)
    let reply = run_graph(
        &platform,
        "tutorial-4",
        serde_json::json!({"a": 300, "b": 200}),
        serde_json::json!({}),
    )
    .await;
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("a >= b")), mm.get_element("message"));
    assert_eq!(Some(Value::from(false)), mm.get_element("less_than"));
    assert_eq!(Some(Value::from(500.0)), mm.get_element("sum"));

    // --- tutorial 7: mapper with model arrays and an f: plugin
    let reply = run_graph(
        &platform,
        "tutorial-7",
        serde_json::json!({"profile": {"name": "Peter",
            "address1": "100 World Blvd", "address2": "New York"}}),
        serde_json::json!({}),
    )
    .await;
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("Peter")), mm.get_element("name"));
    assert_eq!(Some(Value::from("world")), mm.get_element("hello"));
    assert_eq!(
        Some(Value::from("100 World Blvd")),
        mm.get_element("address[0]")
    );
    assert_eq!(Some(Value::from("New York")), mm.get_element("address[1]"));
    assert!(
        mm.get_element("time").is_some(),
        "f:now plugin output expected"
    );

    // --- tutorial 8: nested structures pass through the mapper
    let reply = run_graph(
        &platform,
        "tutorial-8",
        serde_json::json!({"profile": {"name": "Peter", "account": [
            {"id": "100", "amount": 18000.30, "description": "Time deposit", "type": "C/D"},
            {"id": "200", "amount": 62050.80, "description": "Saving account", "type": "Saving"}
        ]}}),
        serde_json::json!({}),
    )
    .await;
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("Peter")), mm.get_element("name"));
    assert_eq!(
        Some(Value::from(18000.30)),
        mm.get_element("account[0].amount")
    );
    assert_eq!(
        Some(Value::from(62050.80)),
        mm.get_element("account[1].amount")
    );
    assert_eq!(Some(Value::from("100")), mm.get_element("account[0].id"));
    assert_eq!(Some(Value::from("C/D")), mm.get_element("account[0].type"));
    assert_eq!(
        Some(Value::from("Saving")),
        mm.get_element("account[1].type")
    );

    // --- tutorial 9: EXECUTE statement merge + island branch
    let reply = run_graph(
        &platform,
        "tutorial-9",
        serde_json::json!({"a": 10, "b": 20}),
        serde_json::json!({}),
    )
    .await;
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from(30.0)), mm.get_element("sum"));

    // --- tutorial 13: graph.task invoking the AsyncHttpClient - the input
    // mapping stages 'model.person_id' and resolves it as a dynamic variable
    // in the url; success proves CompileGraph resolved ${rest.server.port:8080}
    // when the deployed model was loaded
    let reply = run_graph(
        &platform,
        "tutorial-13",
        serde_json::json!({"person_id": 100}),
        serde_json::json!({}),
    )
    .await;
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("100")), mm.get_element("profile.id"));
    assert_eq!(Some(Value::from("Peter")), mm.get_element("profile.name"));
    assert_eq!(
        Some(Value::from("100 World Blvd")),
        mm.get_element("profile.address")
    );
    // 'text(5000) -> headers.x-ttl' sets the HTTP timeout and rides the wire
    // as the X-TTL request header - the mock echoes what it observed
    assert_eq!(Some(Value::from("5000")), mm.get_element("observed_ttl"));
}

/// The decimal places of a DECIMAL result (ADR-0034; Java `DecimalStatementTest`'s precision tests): the test
/// configuration does not set `big.decimal.precision`, so the default of 6 applies to a node without a
/// precision property; a node's precision, written as text or as a number, replaces it; and a malformed one
/// is rejected at the gate, so the graph answers 404 as if nonexistent (compiled-or-404).
async fn decimal_precision_matches_java_semantics(platform: &Platform) {
    let reply = run_graph(
        platform,
        "unit-test-decimal-precision",
        serde_json::json!({"amount": "1"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "{:?}", reply.body());
    let body = body_map(&reply);
    let text = |key: &str| {
        let value = body
            .get_element(key)
            .unwrap_or_else(|| panic!("{key} is missing"));
        assert!(
            value.is_str(),
            "{key} is a decimal string, never a JSON number: {value:?}"
        );
        event_script::conversions::display(&value)
    };
    // the non-terminating quotient's 34 digits are rounded HALF_UP to the default 6 places
    assert_eq!("0.333333", text("third"));
    assert_eq!("0.666667", text("two_thirds"));
    assert_eq!("-0.666667", text("negative"), "half up is away from zero");
    // a result within the limit keeps its computed scale: the limit never pads
    assert_eq!("1.5", text("short"));
    assert_eq!(
        "1.000000",
        text("carried"),
        "a carry keeps the limit's scale, as round() does"
    );
    assert_eq!(
        "0",
        text("dust"),
        "a value that rounds to zero is the canonical zero"
    );
    // precision=2 as text
    assert_eq!("0.33", text("price"));
    assert_eq!("0.13", text("half_cent"));
    assert_eq!("1.5", text("exact"));
    // precision=10 as a number, more than the application default
    assert_eq!("0.3333333333", text("tenth"));
    // precision=0: whole numbers
    assert_eq!("3", text("rounded"));

    // precision=two fails the model validator, so CompileGraph never deploys the graph
    let reply = run_graph(
        platform,
        "unit-test-decimal-precision-bad",
        serde_json::json!({"amount": "1"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(404, reply.status());
    let text = event_script::conversions::to_json_string(reply.body());
    assert!(
        text.contains("not found"),
        "unexpected error response: {text}"
    );
}

/// Java parity (`ComputeTernaryTest`): a ternary in a COMPUTE statement, end to end. The statement computes
/// a number, the branch's value, as a DECIMAL does. Before the rule a COMPUTE that carried a comparison was a
/// boolean statement whatever else it held, so `2 > 3 ? 100 : 50` stored `true`, the truth of 50, without an
/// error.
async fn compute_ternary_matches_java_semantics(platform: &Platform) {
    const TERNARY_GRAPH: &str = "unit-test-compute-ternary";
    const QUOTED_GRAPH: &str = "unit-test-compute-ternary-quoted";
    const BOOLEAN_GRAPH: &str = "unit-test-compute-ternary-boolean";
    const LARGER: &str = "100.5";
    const SMALLER: &str = "99.5";
    const LATER: &str = "2025-07-15";
    const EARLIER: &str = "2025-01-01";
    let run = |graph: &'static str, x: &'static str, y: &'static str| async move {
        let body = serde_json::json!({"x": x, "y": y});
        run_graph(platform, graph, body, serde_json::json!({})).await
    };
    let message = |reply: &EventEnvelope| {
        assert_eq!(400, reply.status(), "{:?}", reply.body());
        body_map(reply)
            .get_element("message")
            .map(|m| event_script::conversions::display(&m))
            .unwrap_or_default()
    };

    // a ternary stores its branch's value, and a ternary inside arithmetic is a number too
    let taken = run(TERNARY_GRAPH, LARGER, SMALLER).await;
    assert_eq!(200, taken.status(), "{:?}", taken.body());
    let taken = body_map(&taken);
    assert_eq!(Some(Value::from(100.0)), taken.get_element("d"));
    assert_eq!(Some(Value::from(200.0)), taken.get_element("e"));
    // the other branch's value, where the truth of 50 used to be stored
    let other = body_map(&run(TERNARY_GRAPH, SMALLER, LARGER).await);
    assert_eq!(Some(Value::from(50.0)), other.get_element("d"));
    assert_eq!(Some(Value::from(100.0)), other.get_element("e"));
    // a comparison without a ternary is still a boolean
    assert_eq!(Some(Value::from(true)), taken.get_element("f"));
    assert_eq!(Some(Value::from(false)), other.get_element("f"));

    // text that is not a number fails by name, as in a DECIMAL
    let refused = message(&run(TERNARY_GRAPH, LATER, EARLIER).await);
    assert!(
        refused.starts_with(
            "Not a number: input.body.x in '{input.body.x} >= {input.body.y} ? 100 : 50'"
        ),
        "{refused}"
    );

    // inside quotes the author wrote, the test compares text
    let quoted = |x: &'static str, y: &'static str| async move {
        let reply = run(QUOTED_GRAPH, x, y).await;
        assert_eq!(200, reply.status(), "{:?}", reply.body());
        body_map(&reply).get_element("d")
    };
    assert_eq!(Some(Value::from(100.0)), quoted(LATER, EARLIER).await);
    assert_eq!(Some(Value::from(50.0)), quoted(EARLIER, LATER).await);

    // a boolean result fails by name
    let boolean = message(&run(BOOLEAN_GRAPH, LARGER, SMALLER).await);
    assert!(
        boolean.starts_with("Boolean result where a number was expected"),
        "{boolean}"
    );
}

/// Java parity (`TextValueStatementTest`): a text value from a request, read by a graph.math statement end
/// to end. In a number expression it is one number or the statement fails naming the selector, and it is
/// never evaluated as part of the expression. Before the rule a date written as ISO text computed as a
/// subtraction (2025-07-15 gave 2003) and a later date compared as the earlier one, both without an error.
async fn text_value_statements_match_java_semantics(platform: &Platform) {
    const DECIMAL_GRAPH: &str = "unit-test-text-value-decimal";
    const COMPUTE_GRAPH: &str = "unit-test-text-value-compute";
    const CONDITION_GRAPH: &str = "unit-test-text-value-condition";
    const TERNARY_GRAPH: &str = "unit-test-text-value-ternary";
    const QUOTED_GRAPH: &str = "unit-test-text-value-quoted";
    const NOT_A_NUMBER: &str = "Not a number: input.body.x in '";
    const LATER: &str = "2025-07-15";
    const EARLIER: &str = "2025-01-01";
    let run = |graph: &'static str, x: &'static str, y: &'static str| async move {
        let body = serde_json::json!({"x": x, "y": y});
        run_graph(platform, graph, body, serde_json::json!({})).await
    };
    let result = |reply: &EventEnvelope| {
        assert_eq!(200, reply.status(), "{:?}", reply.body());
        body_map(reply).get_element("d")
    };
    let refused = |reply: &EventEnvelope, expression: &str| {
        assert_eq!(400, reply.status(), "{:?}", reply.body());
        let message = body_map(reply)
            .get_element("message")
            .map(|m| event_script::conversions::display(&m))
            .unwrap_or_default();
        assert!(
            message.starts_with(&format!("{NOT_A_NUMBER}{expression}")),
            "{message}"
        );
        message
    };

    // text that is not a number fails a DECIMAL statement and a COMPUTE by name
    for value in [
        "2*3",
        "10-1",
        "(5)",
        LATER,
        "A4352",
        "5 5",
        "1,000",
        "PI",
        "max(1,2)",
        "3 > 2 ? 1 : 0",
    ] {
        refused(
            &run(DECIMAL_GRAPH, value, value).await,
            "{input.body.x} * 2'",
        );
        refused(
            &run(COMPUTE_GRAPH, value, value).await,
            "{input.body.x} * 2'",
        );
    }
    // the value stays out of the error
    let message = refused(
        &run(DECIMAL_GRAPH, LATER, LATER).await,
        "{input.body.x} * 2'",
    );
    assert!(!message.contains(LATER), "{message}");

    // text that spells one number computes as it always did
    let decimal = |x: &'static str| async move { result(&run(DECIMAL_GRAPH, x, "").await) };
    assert_eq!(Some(Value::from("200.50")), decimal("100.25").await);
    assert_eq!(Some(Value::from("2000")), decimal("1e3").await);
    assert_eq!(Some(Value::from("14")), decimal("007").await);
    assert_eq!(Some(Value::from("-10")), decimal("-5").await);
    let compute = |x: &'static str| async move { result(&run(COMPUTE_GRAPH, x, "").await) };
    assert_eq!(Some(Value::from(200.5)), compute("100.25").await);
    assert_eq!(Some(Value::from(2000.0)), compute("1e3").await);

    // the statement as written computes a number, so a value carrying '>' cannot make it a boolean
    assert_eq!(400, run(COMPUTE_GRAPH, "3 > 2", "").await.status());
    assert_eq!(Some(Value::from(6.0)), compute("3").await);

    // read as arithmetic, 2025-07-15 is 2003 and 2025-01-01 is 2023: the later date compared as the earlier
    for (x, y) in [(LATER, EARLIER), (EARLIER, LATER), (LATER, LATER)] {
        refused(&run(TERNARY_GRAPH, x, y).await, "");
    }
    // two numbers written as text compare as numbers
    assert_eq!(
        Some(Value::from("100")),
        result(&run(TERNARY_GRAPH, "100.5", "99.5").await)
    );
    assert_eq!(
        Some(Value::from("0")),
        result(&run(TERNARY_GRAPH, "99.5", "100.5").await)
    );

    // inside quotes the author wrote, the dates compare as text
    let quoted =
        |x: &'static str, y: &'static str| async move { result(&run(QUOTED_GRAPH, x, y).await) };
    assert_eq!(Some(Value::from("100")), quoted(LATER, EARLIER).await);
    assert_eq!(Some(Value::from("0")), quoted(EARLIER, LATER).await);
    assert_eq!(Some(Value::from("100")), quoted(LATER, LATER).await);
    // a quote in the value stays inside the literal
    assert_eq!(Some(Value::from("100")), quoted("z' >= 'a", EARLIER).await);
    // quotes make a string, not a text comparison: two canonical numbers still compare as numbers
    // (as text '100.5' sorts before '99.5'), and a zero-padded code compares as text
    assert_eq!(Some(Value::from("100")), quoted("100.5", "99.5").await);
    assert_eq!(Some(Value::from("0")), quoted("007", "7").await);

    // a CONDITION compares the same values as text
    for value in ["2*3", LATER, "A4352", "O'Brien", "a\\b"] {
        assert_eq!(
            Some(Value::from(true)),
            result(&run(CONDITION_GRAPH, value, value).await),
            "{value}"
        );
    }
    assert_eq!(
        Some(Value::from(false)),
        result(&run(CONDITION_GRAPH, LATER, EARLIER).await)
    );
}

/// Java parity (`DecimalStatementTest`): the DECIMAL statement end to end (RFC-0001), the high-precision
/// COMPUTE. Decimal strings and whole numbers go in, canonical decimal strings come out, a JSON number is
/// accepted through its shortest decimal text, and COMPUTE keeps its meaning.
async fn decimal_statement_matches_java_semantics(platform: &Platform) {
    let run = |body: serde_json::Value| async move {
        let reply = run_graph(platform, "unit-test-decimal", body, serde_json::json!({})).await;
        assert_eq!(200, reply.status(), "{:?}", reply.body());
        body_map(&reply)
    };
    let text = |mm: &MultiLevelMap, key: &str| {
        let value = mm
            .get_element(key)
            .unwrap_or_else(|| panic!("{key} is missing"));
        assert!(
            value.is_str(),
            "{key} is a decimal string, never a JSON number: {value:?}"
        );
        event_script::conversions::display(&value)
    };

    // decimal strings in, canonical strings out: 100.25 * 0.0375 is exact (the scales add, 2 + 4 = 6)
    let body = run(serde_json::json!({"amount": "100.25", "rate": "0.0375", "qty": 3})).await;
    assert_eq!("3.759375", text(&body, "fee"));
    assert_eq!("3.76", text(&body, "rounded"));
    // a whole number is exact; 3 * 3.76 keeps the scale of the rounded amount
    assert_eq!("11.28", text(&body, "total"));
    // a zero of any scale is "0"
    assert_eq!("0", text(&body, "zero"));

    // IF compares the decimal string as a number: '187.50' > '99.5' although it sorts before it as text
    let big = run(serde_json::json!({"amount": "5000.00", "rate": "0.0375", "qty": 1})).await;
    assert_eq!("187.50", text(&big, "rounded"));
    assert_eq!("big", text(&big, "size"));
    let small = run(serde_json::json!({"amount": "100.25", "rate": "0.0375", "qty": 1})).await;
    assert_eq!("small", text(&small, "size"));

    // COMPUTE still stores a double: a JSON number, not a string
    let doubled = body.get_element("doubled").expect("doubled");
    assert_eq!(Some(6.0), doubled.as_f64(), "{doubled:?}");

    // a JSON number is accepted through its shortest decimal text - the lenient choice the guide declares
    let number = run(serde_json::json!({"amount": "100.25", "rate": 0.0375, "qty": 3})).await;
    assert_eq!("3.759375", text(&number, "fee"));
    assert_eq!("11.28", text(&number, "total"));

    // a number and the same decimal as a string give the same answer: 0.0005 prints as 5.0E-4, which would
    // parse as 0.00050 - a spurious trailing zero the conversion removes
    let as_string = run(serde_json::json!({"amount": "1000", "rate": "0.0005", "qty": 1})).await;
    let as_number = run(serde_json::json!({"amount": "1000", "rate": 0.0005, "qty": 1})).await;
    assert_eq!("0.5000", text(&as_string, "fee"));
    for key in ["fee", "rounded", "total", "zero", "size"] {
        assert_eq!(
            as_string.get_element(key),
            as_number.get_element(key),
            "{key}"
        );
    }

    // a decimal survives the serializer that suspend and resume use: it is a string, the same before and after
    let model = Value::Map(vec![
        (Value::from("fee"), Value::from("3.759375")),
        (Value::from("zero"), Value::from("0")),
    ]);
    let restored = unpack_value(&pack_value(&model));
    assert_eq!(model, restored);
    assert_eq!(
        "14.259375",
        knowledge_graph::math::DecimalEvaluator::evaluate("'3.759375' + '10.50'").unwrap()
    );
    assert_eq!(
        "1",
        knowledge_graph::math::DecimalEvaluator::evaluate("'3.759375' > '10.50' ? 0 : 1").unwrap()
    );

    // the documented money loop: the seed is the string 0, each pass adds the exact line total, the post-block
    // rounds at the currency scale, and a decimal plugin runs in a mapping. 73.50 + 162.00 + 270 = 505.50
    let loop_run = |body: serde_json::Value| async move {
        let reply = run_graph(
            platform,
            "unit-test-decimal-loop",
            body,
            serde_json::json!({}),
        )
        .await;
        assert_eq!(200, reply.status(), "{:?}", reply.body());
        body_map(&reply)
    };
    let sum =
        loop_run(serde_json::json!({"prices": ["10.50", "20.25", "30"], "quantities": [7, 8, 9]}))
            .await;
    assert_eq!("505.50", text(&sum, "total"));
    assert_eq!("505.60", text(&sum, "plus_dime"));
    assert_eq!("506", text(&sum, "whole"));
    // 1.50 - 1.50 stores "0" (a zero of any scale is "0"); the next scaled addend restores the scale
    let zero =
        loop_run(serde_json::json!({"prices": ["1.50", "-1.50"], "quantities": [1, 1]})).await;
    assert_eq!("0", text(&zero, "total"));
    assert_eq!("0.10", text(&zero, "plus_dime"));
    let cents =
        loop_run(serde_json::json!({"prices": ["0.10", "0.20"], "quantities": [1, 1]})).await;
    assert_eq!("0.30", text(&cents, "total"));
}

async fn graph_task_matches_java_semantics(platform: &Platform) {
    let platform = platform.clone();

    // --- unit-test-task-1: whole-body '*' seed + field merge + headers
    let reply = run_graph(
        &platform,
        "unit-test-task-1",
        serde_json::json!({"hello": "world", "amount": 5}),
        serde_json::json!({"x-demo": "sunshine"}),
    )
    .await;
    assert_eq!(200, reply.status());
    let mm = body_map(&reply);
    // 'input.body -> *' seeds the whole body and 'int(100) -> amount' merges
    assert_eq!(Some(Value::from("world")), mm.get_element("received.hello"));
    assert_eq!(Some(Value::from(100)), mm.get_element("received.amount"));
    // 'input.header.x-demo -> header.hello' becomes a function request header
    assert_eq!(
        Some(Value::from("sunshine")),
        mm.get_element("hello_header")
    );
    assert_eq!(Some(Value::from(200.0)), mm.get_element("doubled"));
    // 'text(alpha) -> model.token' stages a model variable (Event Script
    // parity) and the next entry references it as a dynamic variable into a
    // composite body path
    assert_eq!(
        Some(Value::from("Bearer alpha")),
        mm.get_element("received.nested.auth")
    );
    // the function's response header maps to the graph output header
    assert_eq!(
        Some("demo"),
        reply.headers().get("x-task").map(String::as_str)
    );
    // the engine's graph context on every task request (RFC-0012 section 8): the graph's id and
    // the node's alias, set after the input mapping
    let task_headers = LAST_TASK_HEADERS
        .lock()
        .expect("task headers")
        .clone()
        .expect("the demo task ran");
    assert_eq!(
        Some("unit-test-task-1"),
        task_headers.get("x-graph-id").map(String::as_str)
    );
    assert_eq!(
        Some("demo-task"),
        task_headers.get("x-node").map(String::as_str)
    );

    // --- unit-test-task-2: field mapping into a PoJo function
    let reply = run_graph(
        &platform,
        "unit-test-task-2",
        serde_json::json!({"name": "apple", "amount": 7}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("apple")), mm.get_element("name"));
    assert_eq!(Some(Value::from(14)), mm.get_element("total"));

    // --- unit-test-task-3: for_each fork-join over an array
    let reply = run_graph(
        &platform,
        "unit-test-task-3",
        serde_json::json!({"items": [1, 2, 3]}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status());
    let Value::Array(results) = reply.body() else {
        panic!("expected a list body, got {:?}", reply.body());
    };
    assert_eq!(3, results.len());
    let mut doubled: Vec<f64> = results
        .iter()
        .map(|r| {
            MultiLevelMap::from_value(r.clone())
                .get_element("doubled")
                .and_then(|v| v.as_f64())
                .expect("doubled")
        })
        .collect();
    doubled.sort_by(|a, b| a.partial_cmp(b).expect("ordered"));
    assert_eq!(vec![2.0, 4.0, 6.0], doubled);

    // --- unit-test-task-4: exception handler node recovers the error
    let reply = run_graph(
        &platform,
        "unit-test-task-4",
        serde_json::json!({"hello": "world"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("recovered")), mm.get_element("message"));
    assert_eq!(Some(Value::from(400)), mm.get_element("status"));

    // --- unit-test-task-7: a foreign route reached through the declarative
    // event-over-http map (yaml.event.over.http) - the way python/node.js
    // polyglot functions join a knowledge graph. The stub peer speaks the
    // standard envelope wire format on /api/event.
    start_stub_peer(8391).await; // matches stub.peer.port in application.yml
    let reply = run_graph(
        &platform,
        "unit-test-task-7",
        serde_json::json!({"text": "polyglot"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(
        200,
        reply.status(),
        "foreign route failed: {}",
        event_script::conversions::to_json_string(reply.body())
    );
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("stub")), mm.get_element("language"));
    assert_eq!(
        Some(Value::from("polyglot.stub.function")),
        mm.get_element("route")
    );
    assert_eq!(Some(Value::from("polyglot")), mm.get_element("echo.text"));

    // --- unit-test-task-5: a missing task route fails fast
    let reply = run_graph(
        &platform,
        "unit-test-task-5",
        serde_json::json!({"hello": "world"}),
        serde_json::json!({}),
    )
    .await;
    assert_ne!(200, reply.status());
    let text = event_script::conversions::to_json_string(reply.body());
    assert!(
        text.contains("does not exist"),
        "unexpected error response: {text}"
    );

    // --- tutorial-13 negative: the mock mdm service throws for an unknown
    // person id and the graph returns the HTTP error as its output
    let reply = run_graph(
        &platform,
        "tutorial-13",
        serde_json::json!({"person_id": 999}),
        serde_json::json!({}),
    )
    .await;
    assert_ne!(200, reply.status());
    let text = event_script::conversions::to_json_string(reply.body());
    assert!(
        text.contains("Profile 999 not found"),
        "unexpected error response: {text}"
    );

    // --- unit-test-task-6: an input mapping must not overwrite engine-managed
    // model metadata - the deployment gate rejects the graph so it answers 404
    // as if nonexistent (compiled-or-404)
    let reply = run_graph(
        &platform,
        "unit-test-task-6",
        serde_json::json!({"hello": "world"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(404, reply.status());
    let text = event_script::conversions::to_json_string(reply.body());
    assert!(
        text.contains("not found"),
        "unexpected error response: {text}"
    );

    // --- unit-test-task-9: a static decision table is graph DATA. The table is
    // a skill-less DecisionTable node whose values are JSON arrays written as
    // text ('keys=[ "a", "b" ]'); every node's properties land in the state
    // machine at instantiation, so 'state-rules -> table' hands the WHOLE table
    // to a generic lookup function in one input entry (the function reconstructs
    // the lists), and a sibling node carries the same table as one JSON text
    // property that 'f:json(...)' parses at mapping time. Nothing about the table
    // is compiled into the function.
    for (state, rule) in [("TX", "community-property"), ("NY", "separate-property")] {
        let reply = run_graph(
            &platform,
            "unit-test-task-9",
            serde_json::json!({"state": state}),
            serde_json::json!({}),
        )
        .await;
        assert_eq!(200, reply.status(), "state {state}");
        let mm = body_map(&reply);
        assert_eq!(Some(Value::from(rule)), mm.get_element("rule"));
        assert_eq!(Some(Value::from(rule)), mm.get_element("rule_from_json"));
    }
    // a key the table does not know is the function's own 404, returned as the
    // graph output
    let reply = run_graph(
        &platform,
        "unit-test-task-9",
        serde_json::json!({"state": "ZZ"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(404, reply.status());
    let text = event_script::conversions::to_json_string(reply.body());
    assert!(
        text.contains("No rule for ZZ"),
        "unexpected error response: {text}"
    );

    // --- unit-test-lookup-1: the common case of the same table - a
    // graph.data.mapper decision node resolves the rule in ONE entry,
    // 'f:lookup(state-rules, input.body.state, text(unknown))', the optional
    // third argument being the default for a miss, reading the node's JSON-text
    // values directly; no composable function is involved
    for (state, rule) in [
        ("TX", "community-property"),
        ("ny", "separate-property"),
        ("ZZ", "unknown"),
    ] {
        let reply = run_graph(
            &platform,
            "unit-test-lookup-1",
            serde_json::json!({"state": state}),
            serde_json::json!({}),
        )
        .await;
        assert_eq!(200, reply.status(), "state {state}");
        let mm = body_map(&reply);
        assert_eq!(
            Some(Value::from(rule)),
            mm.get_element("rule"),
            "state {state}"
        );
        assert_eq!(Some(Value::from(state)), mm.get_element("state"));
        // probe of the null-source rule shared with Event Script (Java #453): a
        // null source CLEARS a model.* target - 'text(preset)' then an absent
        // 'input.body.missing' leaves no model.probe, so a default for a model
        // variable is supplied by the plugin's third argument (or a later
        // f:defaultValue), never by default-then-overlay ...
        assert_eq!(Some(Value::from("removed")), mm.get_element("probe"));
        // ... while any other target is left untouched by a null source:
        // 'text(kept)' survives the absent overlay on output.body.kept
        assert_eq!(Some(Value::from("kept")), mm.get_element("kept"));
    }

    // --- unit-test-range-lookup-1 (the Java GraphTaskTest twin): the
    // rangeLookup simple plugin in a data mapper decision node -
    // 'f:rangeLookup(loyalty-tiers, input.body.annual_spend, text(unknown))'
    // places a spend in a half-open money band, compared exactly as a decimal,
    // and 'f:rangeLookup(cut-off, input.body.instructed_at)' a time in an
    // ISO-8601 window compared as text; both tables are skill-less nodes
    for (spend, at, tier, processing) in [
        (
            serde_json::json!("12500.75"),
            "15:30",
            "gold",
            Some(Value::from("same_day")),
        ),
        (
            serde_json::json!(2499.99),
            "16:00",
            "standard",
            Some(Value::from("next_day")),
        ),
        // a miss without a default is a null source: the output.body target is left unset
        (serde_json::json!(0), "", "standard", None),
    ] {
        let reply = run_graph(
            &platform,
            "unit-test-range-lookup-1",
            serde_json::json!({"annual_spend": spend, "instructed_at": at}),
            serde_json::json!({}),
        )
        .await;
        assert_eq!(200, reply.status(), "spend {spend} at {at}");
        let mm = body_map(&reply);
        assert_eq!(
            Some(Value::from(tier)),
            mm.get_element("tier"),
            "spend {spend}"
        );
        assert_eq!(processing, mm.get_element("processing"), "at {at}");
    }

    // --- unit-test-range-bounds-1 (the Java GraphTaskTest twin): the band the
    // lookup chose is read back through a dynamic key -
    // 'f:minRange(loyalty-tiers.{model.tier}, int(0))' and
    // 'f:maxRange(loyalty-tiers.{model.tier})' - and its bounds are typed by
    // the notation: whole numbers for a money band, text for a time; a
    // graph.math node computes the distance to the next tier from the upper
    // bound when there is one
    for (spend, tier, from, to, distance) in [
        (
            serde_json::json!("12500.75"),
            "gold",
            10000i64,
            Some(25000i64),
            Some("12499.25"),
        ),
        // the lower end of the standard band is open: the default 0 answers
        (
            serde_json::json!(100),
            "standard",
            0,
            Some(2500),
            Some("2400"),
        ),
        // the upper end of the platinum band is open: no bound, no distance -
        // the math node took its ELSE path
        (serde_json::json!(30000), "platinum", 25000, None, None),
    ] {
        let reply = run_graph(
            &platform,
            "unit-test-range-bounds-1",
            serde_json::json!({"annual_spend": spend, "product_code": "0450"}),
            serde_json::json!({}),
        )
        .await;
        assert_eq!(200, reply.status(), "spend {spend}");
        let mm = body_map(&reply);
        assert_eq!(
            Some(Value::from(tier)),
            mm.get_element("tier"),
            "spend {spend}"
        );
        // a quoted zero-padded code table compares as written and its bound stays
        // text; a decimal bound is its exact text, and f:double converts it for a
        // floating-point output value
        assert_eq!(Some(Value::from("legacy")), mm.get_element("product_line"));
        assert_eq!(Some(Value::from("1000")), mm.get_element("current_from"));
        assert_eq!(Some(Value::from("7.5")), mm.get_element("mid_to_text"));
        assert_eq!(Some(Value::from(7.5)), mm.get_element("mid_to"));
        assert_eq!(
            Some(Value::from(from)),
            mm.get_element("tier_from"),
            "spend {spend}"
        );
        assert_eq!(
            to.map(Value::from),
            mm.get_element("tier_to"),
            "spend {spend}"
        );
        assert_eq!(
            Some(Value::from("16:00")),
            mm.get_element("same_day_until"),
            "spend {spend}"
        );
        assert_eq!(
            distance.map(Value::from),
            mm.get_element("to_next_tier"),
            "spend {spend}"
        );
    }
    // a miss - no spend in the request - names the default tier, and the band
    // read back through the dynamic key is nothing: a Nil range answers Nil,
    // never the default, so tier_from and tier_to stay unset, the math node
    // takes its ELSE path, and the run never aborts
    let reply = run_graph(
        &platform,
        "unit-test-range-bounds-1",
        serde_json::json!({"product_code": "0450"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "a miss");
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("unknown")), mm.get_element("tier"));
    assert_eq!(None, mm.get_element("tier_from"));
    assert_eq!(None, mm.get_element("tier_to"));
    assert_eq!(None, mm.get_element("to_next_tier"));
    assert_eq!(Some(Value::from("legacy")), mm.get_element("product_line"));

    // --- unit-test-date-arithmetic-1 (the Java GraphTaskTest twin):
    // 'f:addDays(input.body.invoice_date, input.body.term_days)' gives the due
    // date, and f:daysBetween counts the whole days between it and the payment
    // date - the earlier date excluded, the later one included - with the same
    // answer in either order; the terms may arrive as text
    for (invoice, terms, paid, due, before_due, apart, check) in [
        (
            "2027-01-15",
            serde_json::json!(15),
            "2027-02-02",
            "2027-01-30",
            "2027-01-29",
            3,
            15,
        ),
        (
            "2028-02-15",
            serde_json::json!("14"),
            "2028-02-28",
            "2028-02-29",
            "2028-02-28",
            1,
            14,
        ),
    ] {
        let reply = run_graph(
            &platform,
            "unit-test-date-arithmetic-1",
            serde_json::json!({"invoice_date": invoice, "term_days": terms, "paid_on": paid}),
            serde_json::json!({}),
        )
        .await;
        assert_eq!(200, reply.status(), "invoice {invoice}");
        let mm = body_map(&reply);
        assert_eq!(Some(Value::from(due)), mm.get_element("due_date"));
        assert_eq!(
            Some(Value::from(before_due)),
            mm.get_element("last_day_before_due")
        );
        assert_eq!(Some(Value::from(apart)), mm.get_element("days_apart"));
        assert_eq!(
            Some(Value::from(apart)),
            mm.get_element("days_apart_swapped")
        );
        assert_eq!(Some(Value::from(check)), mm.get_element("term_check"));
    }
    // a date is YYYY-MM-DD only, so a date-time aborts the run with the reason,
    // and so does an absent request field, which reaches the plugin as Nil
    for (body, message) in [
        (
            serde_json::json!({"invoice_date": "2027-01-15T00:00:00Z", "term_days": 15, "paid_on": "2027-02-02"}),
            "Expected a date written as YYYY-MM-DD",
        ),
        (
            serde_json::json!({"term_days": 15, "paid_on": "2027-02-02"}),
            "Expected a date written as YYYY-MM-DD, with no time and no time zone, in addDays - got null",
        ),
        (
            serde_json::json!({"invoice_date": "2027-01-15", "paid_on": "2027-02-02"}),
            "The days of addDays must be a whole number - got null",
        ),
    ] {
        let reply = run_graph(
            &platform,
            "unit-test-date-arithmetic-1",
            body.clone(),
            serde_json::json!({}),
        )
        .await;
        assert_eq!(400, reply.status(), "{body}");
        let text = event_script::conversions::to_json_string(reply.body());
        assert!(text.contains(message), "{body}: {text}");
    }

    // --- unit-test-math-1 (Java #453): the seed's overlay
    // 'input.body.threshold -> model.threshold' clears the model variable when
    // the input is absent and 'model.factor' is never set, so the COMPUTE over
    // {model.threshold} * {model.factor} resolves neither - the failure names
    // every unresolved variable, joined by 'or', not the rendered text 'null'
    let reply = run_graph(
        &platform,
        "unit-test-math-1",
        serde_json::json!({}),
        serde_json::json!({}),
    )
    .await;
    assert_ne!(200, reply.status());
    let text = event_script::conversions::to_json_string(reply.body());
    assert!(
        text.contains("Unknown identifier: model.threshold or model.factor"),
        "unexpected error response: {text}"
    );
    assert!(
        text.contains("{model.threshold} * {model.factor}"),
        "unexpected error response: {text}"
    );
    // one resolved: only the other is named
    let reply = run_graph(
        &platform,
        "unit-test-math-1",
        serde_json::json!({"factor": 2}),
        serde_json::json!({}),
    )
    .await;
    assert_ne!(200, reply.status());
    let text = event_script::conversions::to_json_string(reply.body());
    assert!(
        text.contains("Unknown identifier: model.threshold ("),
        "unexpected error response: {text}"
    );
    // the evaluator's own 'Unknown identifier: null' - a variable holding the
    // TEXT "null" passes the pre-check and renders as the identifier null - is
    // pinpointed by re-rendering the selectors: the culprit alone is named
    let reply = run_graph(
        &platform,
        "unit-test-math-1",
        serde_json::json!({"threshold": "null", "factor": 2}),
        serde_json::json!({}),
    )
    .await;
    assert_ne!(200, reply.status());
    let text = event_script::conversions::to_json_string(reply.body());
    assert!(
        text.contains("Unknown identifier: model.threshold ("),
        "unexpected error response: {text}"
    );
    assert!(
        !text.contains("model.threshold or model.factor"),
        "unexpected error response: {text}"
    );
    // with both inputs supplied the same expression computes
    let reply = run_graph(
        &platform,
        "unit-test-math-1",
        serde_json::json!({"threshold": 5.5, "factor": 2}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from(11.0)), mm.get_element("doubled"));

    // --- unit-test-math-2 (the field's "wrong answer" rulings, Java twin): a
    // dispatcher node routes each case to one node per behaviour
    // case 1: CONDITION stores a declared boolean - a comparison, a bare boolean
    // variable, a boolean operation over a prior result
    let reply = run_graph(
        &platform,
        "unit-test-math-2",
        serde_json::json!({"case": 1, "a": 1, "b": 2, "flag": true}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(
        200,
        reply.status(),
        "{}",
        event_script::conversions::to_json_string(reply.body())
    );
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from(true)), mm.get_element("ok"));
    assert_eq!(Some(Value::from(true)), mm.get_element("same"));
    assert_eq!(Some(Value::from(true)), mm.get_element("gate"));
    let reply = run_graph(
        &platform,
        "unit-test-math-2",
        serde_json::json!({"case": 1, "a": 3, "b": 2, "flag": false}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from(false)), mm.get_element("ok"));
    assert_eq!(Some(Value::from(false)), mm.get_element("same"));
    assert_eq!(Some(Value::from(false)), mm.get_element("gate"));
    // cases 2, 6, 7: a JSON boolean in a numeric slot never computes as 1 or 0 -
    // arithmetic, a relational comparison and a bare boolean COMPUTE result all fail
    // naming the selector
    for case in [2, 6, 7] {
        let reply = run_graph(
            &platform,
            "unit-test-math-2",
            serde_json::json!({"case": case, "flag": true}),
            serde_json::json!({}),
        )
        .await;
        assert_ne!(200, reply.status(), "case {case}");
        let text = event_script::conversions::to_json_string(reply.body());
        assert!(
            text.contains("Boolean operand: model.flag (true)"),
            "case {case}: {text}"
        );
        assert!(text.contains("CONDITION"), "case {case}: {text}");
    }
    let reply = run_graph(
        &platform,
        "unit-test-math-2",
        serde_json::json!({"case": 6, "flag": false}),
        serde_json::json!({}),
    )
    .await;
    assert_ne!(200, reply.status());
    let text = event_script::conversions::to_json_string(reply.body());
    assert!(
        text.contains("Boolean operand: model.flag (false) in '{model.flag} < 1'"),
        "unexpected error response: {text}"
    );
    // case 4: a misspelled function is rejected by name, never a silent no-op
    let reply = run_graph(
        &platform,
        "unit-test-math-2",
        serde_json::json!({"case": 4, "a": 1, "b": 2}),
        serde_json::json!({}),
    )
    .await;
    assert_ne!(200, reply.status());
    let text = event_script::conversions::to_json_string(reply.body());
    assert!(
        text.contains("Unknown function: mn"),
        "unexpected error response: {text}"
    );
    // case 3: an overflow fails naming the operator instead of traveling on as Infinity
    let reply = run_graph(
        &platform,
        "unit-test-math-2",
        serde_json::json!({"case": 3, "big": 1e308}),
        serde_json::json!({}),
    )
    .await;
    assert_ne!(200, reply.status());
    let text = event_script::conversions::to_json_string(reply.body());
    assert!(
        text.contains("Arithmetic overflow in '*' (result Infinity)"),
        "unexpected error response: {text}"
    );
    // case 5: a division by zero is an error, not an infinite amount - and the same
    // expression computes with a non-zero divisor
    let reply = run_graph(
        &platform,
        "unit-test-math-2",
        serde_json::json!({"case": 5, "a": 1, "b": 0}),
        serde_json::json!({}),
    )
    .await;
    assert_ne!(200, reply.status());
    let text = event_script::conversions::to_json_string(reply.body());
    assert!(
        text.contains("Division by zero or arithmetic overflow in '/'"),
        "unexpected error response: {text}"
    );
    let reply = run_graph(
        &platform,
        "unit-test-math-2",
        serde_json::json!({"case": 5, "a": 1, "b": 4}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from(0.25)), mm.get_element("x"));

    // --- unit-test-task-10: the provider named on the node wins over the local function, and the URL
    // without a path gets /api/event (RFC-0017 D16; Java `theProviderNamedOnTheNodeWinsAndGetsTheDefaultPath`)
    let reply = run_graph(
        &platform,
        "unit-test-task-10",
        serde_json::json!({"text": "remote"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "{:?}", reply.body());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("stub")), mm.get_element("language"));
    assert_eq!(Some(Value::from("v1.demo.task")), mm.get_element("route"));
    assert_eq!(Some(Value::from("remote")), mm.get_element("echo.text"));

    // --- unit-test-task-11: the node's transport headers travel once per for_each element
    // (Java `theProvidersHeadersTravelOncePerForEachElement`)
    let reply = run_graph(
        &platform,
        "unit-test-task-11",
        serde_json::json!({"items": [1, 2, 3]}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "{:?}", reply.body());
    let Value::Array(results) = reply.body() else {
        panic!("a list of results: {:?}", reply.body())
    };
    assert_eq!(3, results.len());
    for item in results {
        let mm = MultiLevelMap::from_value(item.clone());
        assert_eq!(Some(Value::from("stub")), mm.get_element("language"));
        assert_eq!(
            Some(Value::from("polyglot.header.function")),
            mm.get_element("route")
        );
        assert_eq!(
            Some(Value::from("Bearer unit-token")),
            mm.get_element("authorization")
        );
        assert_eq!(Some(Value::from("provider")), mm.get_element("note"));
    }

    // --- unit-test-task-12: a route the provider does not host is the node's error - the provider is this
    // engine's own /api/event, which serves its local routes only (Java `aWrongRouteAtTheProviderIsTheNodesError`)
    let reply = run_graph(
        &platform,
        "unit-test-task-12",
        serde_json::json!({"hello": "world"}),
        serde_json::json!({}),
    )
    .await;
    assert_ne!(200, reply.status());
    let text = event_script::conversions::to_json_string(reply.body());
    assert!(
        text.contains("no.such.function.hot"),
        "unexpected error response: {text}"
    );
}

/// The Java `GraphTaskTest.datePluginsComputeTheEndOfATermAndTheMonthsUsed` twin.
async fn date_plugins_compute_the_end_of_a_term_and_the_months_used(platform: &Platform) {
    // unit-test-date-arithmetic-2: f:addMonths(input.body.start_date, input.body.term_months)
    // gives the end of the term and, with a negative number, the notice date before it.
    // f:monthsBetween and f:yearsBetween count the whole months and years completed between
    // two dates, with the same answer in either order
    let reply = run_graph(
        platform,
        "unit-test-date-arithmetic-2",
        serde_json::json!({"start_date": "2026-06-01", "term_months": 24, "as_of": "2027-05-31"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "{:?}", reply.body());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("2028-06-01")), mm.get_element("end_date"));
    assert_eq!(
        Some(Value::from("2028-03-01")),
        mm.get_element("notice_date")
    );
    assert_eq!(
        Some(Value::from("2027-06-01")),
        mm.get_element("first_anniversary")
    );
    // the twelfth month and the first year are complete on 2027-06-01, a day after the date
    // asked about
    assert_eq!(Some(Value::from(11)), mm.get_element("months_used"));
    assert_eq!(Some(Value::from(11)), mm.get_element("months_used_swapped"));
    assert_eq!(Some(Value::from(12)), mm.get_element("months_remaining"));
    assert_eq!(Some(Value::from(24)), mm.get_element("term_check"));
    assert_eq!(Some(Value::from(0)), mm.get_element("years_used"));
    assert_eq!(Some(Value::from(0)), mm.get_element("years_used_swapped"));
    // a whole year later the same request counts 23 months and one year
    let reply = run_graph(
        platform,
        "unit-test-date-arithmetic-2",
        serde_json::json!({"start_date": "2026-06-01", "term_months": 24, "as_of": "2028-05-31"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "{:?}", reply.body());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from(23)), mm.get_element("months_used"));
    assert_eq!(Some(Value::from(0)), mm.get_element("months_remaining"));
    assert_eq!(Some(Value::from(1)), mm.get_element("years_used"));
    assert_eq!(Some(Value::from(1)), mm.get_element("years_used_swapped"));
}

/// The Java `GraphTaskTest.datePluginsEndATermOnTheLastDayOfAShorterMonth` twin.
async fn date_plugins_end_a_term_on_the_last_day_of_a_shorter_month(platform: &Platform) {
    // unit-test-date-arithmetic-2: 29 February plus 12 months is 28 February, the last day of
    // a month that lacks day 29. The months may arrive as text. The day of the month is kept
    // going back, so the notice date is the 28th. The end date does not reach day 29, so the
    // term counts 11 whole months and no whole year
    let reply = run_graph(
        platform,
        "unit-test-date-arithmetic-2",
        serde_json::json!({"start_date": "2028-02-29", "term_months": "12", "as_of": "2029-02-28"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "{:?}", reply.body());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("2029-02-28")), mm.get_element("end_date"));
    assert_eq!(
        Some(Value::from("2028-11-28")),
        mm.get_element("notice_date")
    );
    assert_eq!(
        Some(Value::from("2029-02-28")),
        mm.get_element("first_anniversary")
    );
    assert_eq!(Some(Value::from(11)), mm.get_element("term_check"));
    assert_eq!(Some(Value::from(11)), mm.get_element("months_used"));
    assert_eq!(Some(Value::from(0)), mm.get_element("months_remaining"));
    assert_eq!(Some(Value::from(0)), mm.get_element("years_used"));
}

/// The Java `GraphTaskTest.monthAndYearPluginsRefuseWhatTheDayPluginsRefuse` twin.
async fn month_and_year_plugins_refuse_what_the_day_plugins_refuse(platform: &Platform) {
    // unit-test-date-arithmetic-2: a date-time, an absent request field, which reaches the
    // plugin as Nil, and a fraction of a month each abort the run with the reason
    for (body, message) in [
        (
            serde_json::json!({"start_date": "2026-06-01T00:00:00Z", "term_months": 24, "as_of": "2027-05-31"}),
            "Expected a date written as YYYY-MM-DD",
        ),
        (
            serde_json::json!({"term_months": 24, "as_of": "2027-05-31"}),
            "Expected a date written as YYYY-MM-DD, with no time and no time zone, in addMonths - got null",
        ),
        (
            serde_json::json!({"start_date": "2026-06-01", "as_of": "2027-05-31"}),
            "The months of addMonths must be a whole number - got null",
        ),
        (
            serde_json::json!({"start_date": "2026-06-01", "term_months": 1.5, "as_of": "2027-05-31"}),
            "The months of addMonths must be a whole number - got 1.5",
        ),
    ] {
        let reply = run_graph(
            platform,
            "unit-test-date-arithmetic-2",
            body.clone(),
            serde_json::json!({}),
        )
        .await;
        assert_eq!(400, reply.status(), "{body}");
        let text = event_script::conversions::to_json_string(reply.body());
        assert!(text.contains(message), "{body}: {text}");
    }
}

async fn join_loop_retirement_and_health(platform: &Platform) {
    let platform = platform.clone();

    // --- rust-join: the join barrier waits for both branches
    let reply = run_graph(
        &platform,
        "rust-join",
        serde_json::json!({"go": true}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("alpha")), mm.get_element("a"));
    assert_eq!(Some(Value::from("beta")), mm.get_element("b"));
    assert_eq!(Some(Value::from("joined")), mm.get_element("message"));

    // --- rust-js-retired: graph.js fails with the explicit retirement message
    let reply = run_graph(
        &platform,
        "rust-js-retired",
        serde_json::json!({"x": 1}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(400, reply.status());
    let mm = body_map(&reply);
    let message = mm
        .get_element("message")
        .map(|v| event_script::conversions::display(&v));
    assert!(
        message.as_deref().unwrap_or_default().contains("retired"),
        "expected the retirement message, got {message:?}"
    );
    assert!(message
        .as_deref()
        .unwrap_or_default()
        .contains("graph.math"));

    // --- rust-loop: loop detection aborts a self-resetting node
    let reply = run_graph(
        &platform,
        "rust-loop",
        serde_json::json!({"x": 1}),
        serde_json::json!({}),
    )
    .await;
    let mm = body_map(&reply);
    assert_eq!(
        Some(Value::from("Node spinner executed too frequently")),
        mm.get_element("message")
    );
    assert_eq!(Some(Value::from(400)), mm.get_element("status"));

    // --- graph.health joins the actuator protocol (Java healthCheck)
    let po = platform_core::PostOffice::new(&platform);
    let info = po
        .request(
            EventEnvelope::new()
                .set_to("graph.health")
                .set_header("type", "info"),
            Duration::from_secs(2),
        )
        .await
        .expect("info");
    let mm = MultiLevelMap::from_value(info.body().clone());
    assert_eq!(
        Some(Value::from("mini-graph service")),
        mm.get_element("service")
    );
    let health = po
        .request(
            EventEnvelope::new()
                .set_to("graph.health")
                .set_header("type", "health"),
            Duration::from_secs(2),
        )
        .await
        .expect("health");
    let mm = MultiLevelMap::from_value(health.body().clone());
    assert_eq!(
        Some(Value::from("I am doing fine")),
        mm.get_element("mini-graph")
    );

    // --- the housekeeper clears graph instances when flows end
    tokio::time::sleep(Duration::from_millis(300)).await;
    assert!(
        knowledge_graph::model::get_instance("no-such-instance").is_none(),
        "registry lookup sanity"
    );
}

/// Stand-in for a session's WebSocket `.out` route — captures whatever the sync
/// endpoint tees to the live console (proves real-time human+AI collaboration).
struct OutTap {
    seen: Arc<Mutex<Vec<String>>>,
}

#[async_trait]
impl ComposableFunction for OutTap {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        if let Value::String(s) = input.body() {
            self.seen
                .lock()
                .expect("tap")
                .push(s.as_str().unwrap_or_default().to_string());
        }
        EventEnvelope::new().set_body("ok")
    }
}

/// Prototype: the **synchronous** companion endpoint returns the command outcome
/// in-band — `ok`/`output`/`error`/`result` — instead of a fire-and-forget ack
/// (design: `draft-design-specs/ai-companion-sync.md`). This is the Tut-4 blind-spot fix:
/// an invalid command's error is now in the HTTP response, not WS-only — and the
/// output is *also* teed to the session's `.out` so a human watches live.
async fn companion_sync_returns_outcome_in_band(platform: &Platform) {
    let po = PostOffice::new(platform);
    let sid = "ws-770001-1";
    let in_route = "ws.770001.1.in";

    // create the session (mimic the WebSocket "open" event)
    open_session(&po, in_route).await;
    for _ in 0..50 {
        if knowledge_graph::commands::has_session(sid) {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(
        knowledge_graph::commands::has_session(sid),
        "session must exist before a companion command"
    );

    // stand in for the session's WebSocket console to prove the sync endpoint
    // tees output there (the real-time human+AI collaboration path)
    let tap = Arc::new(Mutex::new(Vec::<String>::new()));
    platform
        .register("ws.770001.1.out", Arc::new(OutTap { seen: tap.clone() }), 1)
        .expect("register out tap");

    // call the synchronous endpoint and decode its structured body
    async fn sync_cmd(platform: &Platform, sid: &str, command: &str) -> serde_json::Value {
        let event = EventEnvelope::new().set_raw_body(rmpv::Value::Map(vec![
            (
                rmpv::Value::from("parameters"),
                rmpv::Value::Map(vec![(
                    rmpv::Value::from("path"),
                    rmpv::Value::Map(vec![(rmpv::Value::from("id"), rmpv::Value::from(sid))]),
                )]),
            ),
            (rmpv::Value::from("body"), rmpv::Value::from(command)),
            (rmpv::Value::from("method"), rmpv::Value::from("POST")),
        ]));
        let resp = knowledge_graph::rest::post_companion_command_sync(platform, event)
            .await
            .expect("sync endpoint returns Ok");
        let json = event_script::conversions::to_json_string(resp.body());
        serde_json::from_str(&json).expect("response body is JSON")
    }

    // 1) an invalid command → ok:false, error present in-band (the blind spot, closed)
    let bad = sync_cmd(platform, sid, "flibbertigibbet not a command").await;
    assert_eq!(
        bad["ok"],
        serde_json::json!(false),
        "invalid command → ok:false"
    );
    assert!(
        bad["error"].is_string(),
        "error text returned in-band, not WS-only: {bad}"
    );

    // 2) a valid command → ok:true, error null, output populated
    let good = sync_cmd(platform, sid, "create node root\nwith type Root").await;
    assert_eq!(
        good["ok"],
        serde_json::json!(true),
        "valid command → ok:true: {good}"
    );
    assert!(good["error"].is_null(), "no error on success: {good}");
    assert!(
        good["output"].as_array().is_some_and(|a| !a.is_empty()),
        "console output returned in-band: {good}"
    );

    // 3) the tee — the same output also reached the session's WebSocket .out route,
    //    so a human (or a subscribed session) watches live, not just the AI caller
    tokio::time::sleep(Duration::from_millis(150)).await;
    let teed = tap.lock().expect("tap").clone();
    assert!(
        teed.iter().any(|l| l.contains("node root created")),
        "sync output must be teed to the session's WS .out for live human view: {teed:?}"
    );
}

/// A companion is an **assistant to** a session, not a WebSocket session of its
/// own (maintainer decision, 2026-07-18) — so **both** companion endpoints limit
/// the `session` command to the read-only status query: the topology subcommands
/// (`subscribe`/`unsubscribe`/`reset`) are rejected before dispatch. Executed on
/// the sync path they would durably register the per-request
/// `companion.sync.<uuid>` capture route as a subscriber (observed live during
/// the tutorial-5 companion test).
/// Lock-step with Java `SessionManagementTest.mockUploadLoadsEveryMemberInstanceTest`
/// (Increment 154): a mock-data upload (REST `POST /api/mock/{id}`) reaches every
/// member of a collaborative session. The primary loads it and replays it into
/// each subscriber's instance; a subscriber's upload travels through the primary;
/// every member's console confirms the load; a session without an instance is
/// refused at the REST edge.
async fn mock_upload_loads_every_member_instance(platform: &Platform) {
    let po = PostOffice::new(platform);
    let (sid_a, in_a, out_a) = ("ws-770090-1", "ws.770090.1.in", "ws.770090.1.out");
    let (sid_b, in_b, out_b) = ("ws-770091-1", "ws.770091.1.in", "ws.770091.1.out");
    let tap_a = Arc::new(Mutex::new(Vec::<String>::new()));
    let tap_b = Arc::new(Mutex::new(Vec::<String>::new()));
    platform
        .register(
            out_a,
            Arc::new(OutTap {
                seen: tap_a.clone(),
            }),
            1,
        )
        .expect("register out tap A");
    platform
        .register(
            out_b,
            Arc::new(OutTap {
                seen: tap_b.clone(),
            }),
            1,
        )
        .expect("register out tap B");
    for in_route in [in_a, in_b] {
        open_session(&po, in_route).await;
    }
    for sid in [sid_a, sid_b] {
        for _ in 0..50 {
            if knowledge_graph::commands::has_session(sid) {
                break;
            }
            tokio::time::sleep(Duration::from_millis(20)).await;
        }
        assert!(
            knowledge_graph::commands::has_session(sid),
            "session {sid} open"
        );
    }

    async fn ws(po: &PostOffice, in_route: &str, out_route: &str, command: &str) {
        po.send(
            EventEnvelope::new()
                .set_to("graph.command.singleton")
                .set_raw_body(rmpv::Value::Map(vec![
                    (rmpv::Value::from("type"), rmpv::Value::from("command")),
                    (rmpv::Value::from("in"), rmpv::Value::from(in_route)),
                    (rmpv::Value::from("out"), rmpv::Value::from(out_route)),
                    (rmpv::Value::from("message"), rmpv::Value::from(command)),
                ])),
        )
        .await
        .expect("command dispatched");
    }
    async fn wait_for(tap: &Arc<Mutex<Vec<String>>>, needle: &str) -> bool {
        for _ in 0..150 {
            if tap.lock().expect("tap").iter().any(|l| l.contains(needle)) {
                return true;
            }
            tokio::time::sleep(Duration::from_millis(20)).await;
        }
        false
    }
    fn seen(tap: &Arc<Mutex<Vec<String>>>) -> Vec<String> {
        tap.lock().expect("tap").clone()
    }
    const LOADED: &str = "Mock data loaded into 'input.body' namespace";

    // B subscribes to A; A builds root -> end and instantiates, replayed into B's session
    ws(&po, in_b, out_b, &format!("session subscribe {sid_a}")).await;
    assert!(
        wait_for(&tap_b, &format!("Subscribed to {sid_a}")).await,
        "B subscribed to A: {:?}",
        seen(&tap_b)
    );
    for command in [
        "create node root",
        "create node end",
        "connect root to end with relates",
        "instantiate graph",
    ] {
        ws(&po, in_a, out_a, command).await;
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
    assert!(
        wait_for(&tap_a, "Graph instance created").await,
        "A instantiated: {:?}",
        seen(&tap_a)
    );
    assert!(
        wait_for(&tap_b, "Graph instance created").await,
        "B instantiated by the replay: {:?}",
        seen(&tap_b)
    );

    // the subscriber uploads: forwarded to the primary, loaded there, replayed into B
    tap_a.lock().expect("tap").clear();
    tap_b.lock().expect("tap").clear();
    let payload = rmpv::Value::Map(vec![(
        rmpv::Value::from("person_id"),
        rmpv::Value::from(100),
    )]);
    assert!(
        knowledge_graph::commands::upload_content(platform, sid_b, payload, "body").await,
        "the subscriber's upload is accepted"
    );
    assert!(
        wait_for(&tap_a, LOADED).await,
        "A loaded the subscriber's upload: {:?}",
        seen(&tap_a)
    );
    assert!(
        wait_for(&tap_b, LOADED).await,
        "B loaded its own upload on the replay: {:?}",
        seen(&tap_b)
    );
    for sid in [sid_a, sid_b] {
        let body = knowledge_graph::commands::download_content(sid, "input.body")
            .unwrap_or_else(|| panic!("{sid} holds input.body"));
        assert_eq!(
            event_script::conversions::to_json_string(&body),
            r#"{"person_id":100}"#,
            "{sid} input.body after the subscriber's upload"
        );
    }

    // the primary uploads: every subscriber's instance follows
    tap_a.lock().expect("tap").clear();
    tap_b.lock().expect("tap").clear();
    let payload = rmpv::Value::Map(vec![(
        rmpv::Value::from("person_id"),
        rmpv::Value::from(200),
    )]);
    assert!(knowledge_graph::commands::upload_content(platform, sid_a, payload, "body").await);
    assert!(
        wait_for(&tap_a, LOADED).await,
        "A loaded its own upload: {:?}",
        seen(&tap_a)
    );
    assert!(
        wait_for(&tap_b, LOADED).await,
        "B loaded the primary's upload: {:?}",
        seen(&tap_b)
    );
    let body = knowledge_graph::commands::download_content(sid_b, "input.body")
        .expect("B holds input.body");
    assert_eq!(
        event_script::conversions::to_json_string(&body),
        r#"{"person_id":200}"#
    );

    // an unknown session, or one without an instance, is refused at the REST edge
    assert!(
        !knowledge_graph::commands::upload_content(
            platform,
            "ws-000000-0",
            rmpv::Value::Map(vec![]),
            "body"
        )
        .await,
        "no session, no upload"
    );
}

/// The header namespace of the mock upload (`POST /api/mock/{id}?namespace=header`,
/// Java `mockHeaderUploadLoadsEveryMemberInstanceTest`): a JSON object of text values
/// becomes every member's `input.header` as a request delivers it - the names in
/// lower case, and the correlation-id header carrying the member's `model.cid` when
/// the upload has none - the body untouched; the model namespace sets every member's
/// model variables; the invitation names the three endpoints.
async fn mock_header_upload_loads_every_member_instance(platform: &Platform) {
    let po = PostOffice::new(platform);
    let (sid_a, in_a, out_a) = ("ws-770092-1", "ws.770092.1.in", "ws.770092.1.out");
    let (sid_b, in_b, out_b) = ("ws-770093-1", "ws.770093.1.in", "ws.770093.1.out");
    let tap_a = Arc::new(Mutex::new(Vec::<String>::new()));
    let tap_b = Arc::new(Mutex::new(Vec::<String>::new()));
    platform
        .register(
            out_a,
            Arc::new(OutTap {
                seen: tap_a.clone(),
            }),
            1,
        )
        .expect("register out tap A");
    platform
        .register(
            out_b,
            Arc::new(OutTap {
                seen: tap_b.clone(),
            }),
            1,
        )
        .expect("register out tap B");
    for in_route in [in_a, in_b] {
        open_session(&po, in_route).await;
    }
    for sid in [sid_a, sid_b] {
        for _ in 0..50 {
            if knowledge_graph::commands::has_session(sid) {
                break;
            }
            tokio::time::sleep(Duration::from_millis(20)).await;
        }
        assert!(
            knowledge_graph::commands::has_session(sid),
            "session {sid} open"
        );
    }
    async fn ws(po: &PostOffice, in_route: &str, out_route: &str, command: &str) {
        po.send(
            EventEnvelope::new()
                .set_to("graph.command.singleton")
                .set_raw_body(rmpv::Value::Map(vec![
                    (rmpv::Value::from("type"), rmpv::Value::from("command")),
                    (rmpv::Value::from("in"), rmpv::Value::from(in_route)),
                    (rmpv::Value::from("out"), rmpv::Value::from(out_route)),
                    (rmpv::Value::from("message"), rmpv::Value::from(command)),
                ])),
        )
        .await
        .expect("command dispatched");
    }
    async fn wait_for(tap: &Arc<Mutex<Vec<String>>>, needle: &str) -> bool {
        for _ in 0..150 {
            if tap.lock().expect("tap").iter().any(|l| l.contains(needle)) {
                return true;
            }
            tokio::time::sleep(Duration::from_millis(20)).await;
        }
        false
    }
    fn seen(tap: &Arc<Mutex<Vec<String>>>) -> Vec<String> {
        tap.lock().expect("tap").clone()
    }
    const HEADERS_LOADED: &str = "Mock data loaded into 'input.header' namespace";
    const BODY_LOADED: &str = "Mock data loaded into 'input.body' namespace";
    const MODEL_LOADED: &str = "Mock data loaded into 'model' namespace";

    ws(&po, in_b, out_b, &format!("session subscribe {sid_a}")).await;
    assert!(
        wait_for(&tap_b, &format!("Subscribed to {sid_a}")).await,
        "B subscribed to A: {:?}",
        seen(&tap_b)
    );
    for command in [
        "create node root",
        "create node end",
        "connect root to end with relates",
        "instantiate graph",
    ] {
        ws(&po, in_a, out_a, command).await;
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
    assert!(
        wait_for(&tap_a, "Graph instance created").await,
        "A: {:?}",
        seen(&tap_a)
    );
    assert!(
        wait_for(&tap_b, "Graph instance created").await,
        "B: {:?}",
        seen(&tap_b)
    );

    // the subscriber uploads mock headers: forwarded to the primary, loaded there, replayed into B
    tap_a.lock().expect("tap").clear();
    tap_b.lock().expect("tap").clear();
    let headers = rmpv::Value::Map(vec![(
        rmpv::Value::from("X-Request-Id"),
        rmpv::Value::from("abc-123"),
    )]);
    assert!(
        knowledge_graph::commands::upload_content(platform, sid_b, headers, "header").await,
        "the subscriber's header upload is accepted"
    );
    assert!(
        wait_for(&tap_a, HEADERS_LOADED).await,
        "A loaded the headers: {:?}",
        seen(&tap_a)
    );
    assert!(
        wait_for(&tap_b, HEADERS_LOADED).await,
        "B loaded the headers: {:?}",
        seen(&tap_b)
    );
    assert!(
        wait_for(&tap_b, "input.header.x-correlation-id = ").await,
        "B names the derived header: {:?}",
        seen(&tap_b)
    );
    for sid in [sid_a, sid_b] {
        let cid = knowledge_graph::commands::download_content(sid, "model.cid")
            .unwrap_or_else(|| panic!("{sid} holds model.cid"));
        let header = knowledge_graph::commands::download_content(sid, "input.header")
            .unwrap_or_else(|| panic!("{sid} holds input.header"));
        assert_eq!(
            event_script::conversions::to_json_string(&header),
            format!(
                r#"{{"x-correlation-id":"{}","x-request-id":"abc-123"}}"#,
                event_script::conversions::display(&cid)
            ),
            "{sid} input.header after the subscriber's upload"
        );
    }
    // a body upload leaves the headers in place
    tap_a.lock().expect("tap").clear();
    tap_b.lock().expect("tap").clear();
    let payload = rmpv::Value::Map(vec![(
        rmpv::Value::from("person_id"),
        rmpv::Value::from(300),
    )]);
    assert!(knowledge_graph::commands::upload_content(platform, sid_a, payload, "body").await);
    assert!(
        wait_for(&tap_a, BODY_LOADED).await,
        "A loaded the body: {:?}",
        seen(&tap_a)
    );
    assert!(
        wait_for(&tap_b, BODY_LOADED).await,
        "B loaded the body: {:?}",
        seen(&tap_b)
    );
    let header = knowledge_graph::commands::download_content(sid_b, "input.header.x-request-id")
        .expect("B keeps input.header");
    assert_eq!(event_script::conversions::display(&header), "abc-123");
    let body = knowledge_graph::commands::download_content(sid_b, "input.body")
        .expect("B holds input.body");
    assert_eq!(
        event_script::conversions::to_json_string(&body),
        r#"{"person_id":300}"#
    );
    // model variables travel the same way and leave model.cid in place
    let cid_b = knowledge_graph::commands::download_content(sid_b, "model.cid").expect("B cid");
    tap_a.lock().expect("tap").clear();
    tap_b.lock().expect("tap").clear();
    let variables = rmpv::Value::Map(vec![(rmpv::Value::from("tier"), rmpv::Value::from("gold"))]);
    assert!(knowledge_graph::commands::upload_content(platform, sid_b, variables, "model").await);
    for (tap, label) in [(&tap_a, "A"), (&tap_b, "B")] {
        assert!(
            wait_for(tap, MODEL_LOADED).await,
            "{label} loaded the model variables: {:?}",
            seen(tap)
        );
    }
    for sid in [sid_a, sid_b] {
        let tier = knowledge_graph::commands::download_content(sid, "model.tier")
            .unwrap_or_else(|| panic!("{sid} holds model.tier"));
        assert_eq!(event_script::conversions::display(&tier), "gold");
    }
    assert_eq!(
        knowledge_graph::commands::download_content(sid_b, "model.cid"),
        Some(cid_b)
    );
    // the invitation names the three endpoints
    tap_a.lock().expect("tap").clear();
    ws(&po, in_a, out_a, "upload mock data").await;
    assert!(
        wait_for(&tap_a, "?namespace=header").await,
        "the invitation names the header endpoint: {:?}",
        seen(&tap_a)
    );
    assert!(
        seen(&tap_a).iter().any(|l| l.contains("?namespace=model")),
        "the invitation names the model endpoint: {:?}",
        seen(&tap_a)
    );
}

/// Mock headers are processed as a real request's are (Java
/// `mockHeadersAreProcessedAsARequestTest`): the names in lower case, CR and LF
/// removed from a value, the correlation-id header seeding `model.cid` and
/// `x-iteration-index` seeding `model.iteration_index` - each derived value named on
/// the console; model variables uploaded after them are set as given, dotted and
/// indexed paths included.
async fn mock_headers_are_processed_as_a_request(platform: &Platform) {
    let po = PostOffice::new(platform);
    let (sid, in_route, out_route) = ("ws-770096-1", "ws.770096.1.in", "ws.770096.1.out");
    let tap = Arc::new(Mutex::new(Vec::<String>::new()));
    platform
        .register(out_route, Arc::new(OutTap { seen: tap.clone() }), 1)
        .expect("register out tap");
    open_session(&po, in_route).await;
    for _ in 0..50 {
        if knowledge_graph::commands::has_session(sid) {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(knowledge_graph::commands::has_session(sid), "session open");
    async fn ws(po: &PostOffice, in_route: &str, out_route: &str, command: &str) {
        po.send(
            EventEnvelope::new()
                .set_to("graph.command.singleton")
                .set_raw_body(rmpv::Value::Map(vec![
                    (rmpv::Value::from("type"), rmpv::Value::from("command")),
                    (rmpv::Value::from("in"), rmpv::Value::from(in_route)),
                    (rmpv::Value::from("out"), rmpv::Value::from(out_route)),
                    (rmpv::Value::from("message"), rmpv::Value::from(command)),
                ])),
        )
        .await
        .expect("command dispatched");
    }
    async fn wait_for(tap: &Arc<Mutex<Vec<String>>>, needle: &str) -> bool {
        for _ in 0..150 {
            if tap.lock().expect("tap").iter().any(|l| l.contains(needle)) {
                return true;
            }
            tokio::time::sleep(Duration::from_millis(20)).await;
        }
        false
    }
    fn seen(tap: &Arc<Mutex<Vec<String>>>) -> Vec<String> {
        tap.lock().expect("tap").clone()
    }
    fn text(sid: &str, path: &str) -> String {
        knowledge_graph::commands::download_content(sid, path)
            .map(|v| event_script::conversions::to_json_string(&v))
            .unwrap_or_else(|| panic!("{sid} holds {path}"))
    }
    for command in [
        "create node root",
        "create node end",
        "connect root to end with next",
        "instantiate graph",
    ] {
        ws(&po, in_route, out_route, command).await;
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
    assert!(
        wait_for(&tap, "Graph instance created").await,
        "{:?}",
        seen(&tap)
    );
    tap.lock().expect("tap").clear();
    let headers = rmpv::Value::Map(vec![
        (
            rmpv::Value::from("X-Correlation-Id"),
            rmpv::Value::from("order-1001"),
        ),
        (
            rmpv::Value::from("X-Iteration-Index"),
            rmpv::Value::from(" 2 "),
        ),
        (rmpv::Value::from("X-Note"), rmpv::Value::from("a\r\nb")),
    ]);
    assert!(knowledge_graph::commands::upload_content(platform, sid, headers, "header").await);
    for line in [
        "model.cid = order-1001 (from input.header.x-correlation-id)",
        "model.iteration_index = 2 (from input.header.x-iteration-index)",
    ] {
        assert!(wait_for(&tap, line).await, "{line}: {:?}", seen(&tap));
    }
    assert_eq!(
        text(sid, "input.header"),
        r#"{"x-correlation-id":"order-1001","x-iteration-index":" 2 ","x-note":"ab"}"#
    );
    assert_eq!(text(sid, "model.cid"), r#""order-1001""#);
    assert_eq!(text(sid, "model.iteration_index"), r#""2""#);
    tap.lock().expect("tap").clear();
    let variables = rmpv::Value::Map(vec![
        (rmpv::Value::from("tier"), rmpv::Value::from("gold")),
        (rmpv::Value::from("limits.daily"), rmpv::Value::from(500)),
        (rmpv::Value::from("flags[0]"), rmpv::Value::from(true)),
    ]);
    assert!(knowledge_graph::commands::upload_content(platform, sid, variables, "model").await);
    assert!(
        wait_for(&tap, "Mock data loaded into 'model' namespace").await,
        "{:?}",
        seen(&tap)
    );
    assert_eq!(text(sid, "model.tier"), r#""gold""#);
    assert_eq!(text(sid, "model.limits.daily"), "500");
    assert_eq!(text(sid, "model.flags"), "[true]");
    assert_eq!(text(sid, "model.cid"), r#""order-1001""#);
}

/// The REST edge of the mock upload (Java `mockHeaderUploadRestEdgeRefusesBadInputTest`
/// and `mockModelUploadRestEdgeRefusesBadInputTest`) refuses an unknown namespace, two
/// header names that differ only by case, a model payload that is not a JSON object, a
/// model variable with an empty path segment, a bad index or no value, and - after the
/// shape check - an unknown session.
async fn mock_upload_rest_edge_refuses_bad_input(platform: &Platform) {
    fn request(namespace: &str, body: rmpv::Value) -> EventEnvelope {
        EventEnvelope::new().set_raw_body(rmpv::Value::Map(vec![
            (
                rmpv::Value::from("parameters"),
                rmpv::Value::Map(vec![
                    (
                        rmpv::Value::from("path"),
                        rmpv::Value::Map(vec![(
                            rmpv::Value::from("id"),
                            rmpv::Value::from("ws-000000-0"),
                        )]),
                    ),
                    (
                        rmpv::Value::from("query"),
                        rmpv::Value::Map(vec![(
                            rmpv::Value::from("namespace"),
                            rmpv::Value::from(namespace),
                        )]),
                    ),
                ]),
            ),
            (rmpv::Value::from("body"), body),
        ]))
    }
    fn map(entries: Vec<(&str, rmpv::Value)>) -> rmpv::Value {
        rmpv::Value::Map(
            entries
                .into_iter()
                .map(|(k, v)| (rmpv::Value::from(k), v))
                .collect(),
        )
    }
    let cases = [
        (
            request("cookie", map(vec![("a", rmpv::Value::from("b"))])),
            "Unknown mock namespace 'cookie' - use body, header or model",
        ),
        (
            request("header", map(vec![("count", rmpv::Value::from(5))])),
            "Mock headers must be a JSON object with text values",
        ),
        (
            request(
                "header",
                map(vec![
                    ("X-Tenant", rmpv::Value::from("a")),
                    ("x-tenant", rmpv::Value::from("b")),
                ]),
            ),
            "Duplicate mock header 'x-tenant' - header names are case-insensitive",
        ),
        (
            request("model", rmpv::Value::Array(vec![rmpv::Value::from("a")])),
            "Mock model variables must be a JSON object",
        ),
        (
            request("model", map(vec![("a..b", rmpv::Value::from(1))])),
            "Invalid mock model variable 'a..b' - empty path segment",
        ),
        (
            request("model", map(vec![(".", rmpv::Value::from(1))])),
            "Invalid mock model variable '.' - empty path segment",
        ),
        (
            request("model", map(vec![("tier", rmpv::Value::Nil)])),
            "Mock model variable 'tier' has no value",
        ),
        (
            request("model", map(vec![("tier", rmpv::Value::from("gold"))])),
            "Session ws-000000-0 is expired or invalid",
        ),
    ];
    for (event, expected) in cases {
        let error = knowledge_graph::rest::upload_mock_content(platform, event)
            .await
            .expect_err(expected);
        assert_eq!(error.status(), 400, "{expected}");
        assert_eq!(error.message(), expected);
    }
    // a bad index is refused with this engine's composite-path reason
    let error = knowledge_graph::rest::upload_mock_content(
        platform,
        request("model", map(vec![("items[x]", rmpv::Value::from(1))])),
    )
    .await
    .expect_err("a bad index");
    assert!(
        error
            .message()
            .starts_with("Invalid mock model variable 'items[x]' - "),
        "{}",
        error.message()
    );
}

async fn companion_sync_rejects_session_topology_commands(platform: &Platform) {
    let po = PostOffice::new(platform);
    let sid = "ws-770002-1";
    let in_route = "ws.770002.1.in";
    let peer = "ws-770001-1"; // the session opened by the previous helper

    open_session(&po, in_route).await;
    for _ in 0..50 {
        if knowledge_graph::commands::has_session(sid) {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(knowledge_graph::commands::has_session(sid), "session open");

    let tap = Arc::new(Mutex::new(Vec::<String>::new()));
    platform
        .register("ws.770002.1.out", Arc::new(OutTap { seen: tap.clone() }), 1)
        .expect("register out tap");

    async fn sync_cmd(platform: &Platform, sid: &str, command: &str) -> serde_json::Value {
        let event = EventEnvelope::new().set_raw_body(rmpv::Value::Map(vec![
            (
                rmpv::Value::from("parameters"),
                rmpv::Value::Map(vec![(
                    rmpv::Value::from("path"),
                    rmpv::Value::Map(vec![(rmpv::Value::from("id"), rmpv::Value::from(sid))]),
                )]),
            ),
            (rmpv::Value::from("body"), rmpv::Value::from(command)),
            (rmpv::Value::from("method"), rmpv::Value::from("POST")),
        ]));
        let resp = knowledge_graph::rest::post_companion_command_sync(platform, event)
            .await
            .expect("sync endpoint returns Ok");
        let json = event_script::conversions::to_json_string(resp.body());
        serde_json::from_str(&json).expect("response body is JSON")
    }

    // 1) every topology-mutating form is rejected in-band, without dispatch
    for command in [
        format!("session subscribe {peer}"),
        "session unsubscribe".to_string(),
        "session reset".to_string(),
    ] {
        let resp = sync_cmd(platform, sid, &command).await;
        assert_eq!(resp["ok"], serde_json::json!(false), "rejected: {resp}");
        assert!(
            resp["error"]
                .as_str()
                .is_some_and(|e| e.contains("not available on the companion endpoint")),
            "refusal reason returned in-band: {resp}"
        );
    }

    // 2) no subscription was registered anywhere: the peer's status must not list
    //    a subscriber (in particular no companion.sync.* capture route), and this
    //    session must still be primary (not "subscribed to")
    let peer_status = sync_cmd(platform, peer, "session").await;
    let peer_text = peer_status["output"].to_string();
    assert!(
        !peer_text.contains("companion.sync") && !peer_text.contains("subscribed by"),
        "no capture-route subscriber may be registered on the peer: {peer_status}"
    );
    let my_status = sync_cmd(platform, sid, "session").await;
    assert_eq!(
        my_status["ok"],
        serde_json::json!(true),
        "read-only 'session' status stays allowed: {my_status}"
    );
    assert!(
        !my_status["output"].to_string().contains("subscribed to"),
        "the rejected subscribe must not mark this session as subscribed: {my_status}"
    );

    // 3) the refusal is also teed to the session's WS console for the human
    tokio::time::sleep(Duration::from_millis(150)).await;
    let teed = tap.lock().expect("tap").clone();
    assert!(
        teed.iter()
            .any(|l| l.contains("not available on the companion endpoint")),
        "refusal must be visible on the live console: {teed:?}"
    );

    // 4) the fire-and-forget sibling is RETIRED (2026-09-02, lock-step with the
    //    Java engine): the REST-layer 404 pin lives in tests/playground.rs; there is
    //    no direct function to call anymore - /sync (tested above) is the only
    //    companion endpoint.
}

/// The `/sync` `ok` flag is derived from the console output — and `import
/// graph from {deployed}` legitimately prints "Graph model not found in
/// /tmp/…" before falling back to the deployed classpath copy (finding #40).
/// The classification is whole-output-aware: the benign fallback pair reports
/// `ok:true`, while a genuine miss (the not-found line alone) stays `ok:false`.
async fn companion_sync_import_fallback_reports_ok(platform: &Platform) {
    let po = PostOffice::new(platform);
    let sid = "ws-770003-1";
    let in_route = "ws.770003.1.in";

    open_session(&po, in_route).await;
    for _ in 0..50 {
        if knowledge_graph::commands::has_session(sid) {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(knowledge_graph::commands::has_session(sid), "session open");

    async fn sync_cmd(platform: &Platform, sid: &str, command: &str) -> serde_json::Value {
        let event = EventEnvelope::new().set_raw_body(rmpv::Value::Map(vec![
            (
                rmpv::Value::from("parameters"),
                rmpv::Value::Map(vec![(
                    rmpv::Value::from("path"),
                    rmpv::Value::Map(vec![(rmpv::Value::from("id"), rmpv::Value::from(sid))]),
                )]),
            ),
            (rmpv::Value::from("body"), rmpv::Value::from(command)),
            (rmpv::Value::from("method"), rmpv::Value::from("POST")),
        ]));
        let resp = knowledge_graph::rest::post_companion_command_sync(platform, event)
            .await
            .expect("sync endpoint returns Ok");
        let json = event_script::conversions::to_json_string(resp.body());
        serde_json::from_str(&json).expect("response body is JSON")
    }

    // 1) benign fallback: the deployed model imports; the "not found in /tmp"
    //    line must NOT mark the command failed
    let imported = sync_cmd(platform, sid, "import graph from tutorial-3").await;
    let text = imported["output"].to_string();
    assert!(
        text.contains("Graph model not found in"),
        "the benign fallback line is still reported: {imported}"
    );
    assert!(
        text.contains("Found deployed graph model"),
        "fallback success marker expected: {imported}"
    );
    assert_eq!(
        imported["ok"],
        serde_json::json!(true),
        "benign import fallback must be ok:true: {imported}"
    );
    assert!(
        imported["error"].is_null(),
        "no error on success: {imported}"
    );

    // 2) genuine miss: the not-found line alone stays an error
    let missing = sync_cmd(platform, sid, "import graph from no-such-graph-xyz").await;
    assert_eq!(
        missing["ok"],
        serde_json::json!(false),
        "a genuine miss must stay ok:false: {missing}"
    );
    assert!(
        missing["error"]
            .as_str()
            .is_some_and(|e| e.contains("not found")),
        "genuine miss carries the not-found error: {missing}"
    );
}

/// The Java `GraphSuspendResumeTest` twin: workflow suspension end to end
/// against the temp-file mock store — persistence-envelope shape, resume
/// without re-execution, multi-checkpoint, join-across-suspension,
/// fresh-vs-expired as application logic, and the forged-record
/// reserved-key strip.
async fn suspend_resume_matches_java_semantics(platform: &Platform) {
    // --- suspend-1: suspend at step-1, resume continues without re-execution
    let cid = "wf-suspend-basic-001";
    let first = run_graph_cid(platform, "unit-test-suspend-1", cid, serde_json::json!({})).await;
    assert_eq!(200, first.status(), "run 1: {:?}", first.body());
    let suspended = body_map(&first);
    assert_eq!(
        Some(Value::from("suspended")),
        suspended.get_element("type")
    );
    assert_eq!(Some(Value::from(cid)), suspended.get_element("cid"));
    assert_eq!(1, step_count("one", cid));
    assert_eq!(0, step_count("two", cid));
    // the business correlation ID propagates through the walker's internal
    // events into every skill and task - not the engine's callback IDs
    assert_eq!(Some(cid.to_string()), step_business_cid("one", cid));
    // the persisted record has the documented envelope shape and no reserved
    // model keys
    let record = MultiLevelMap::from_value(unpack_value(
        &std::fs::read(store_file("unit-test-suspend-1", cid)).expect("suspension record file"),
    ));
    assert_eq!(Some(Value::from("step-1")), record.get_element("data.node"));
    assert_eq!(Some(Value::from(cid)), record.get_element("data.cid"));
    // cid + graph form the retrieval key: the record carries the graph that suspended
    assert_eq!(
        Some(Value::from("unit-test-suspend-1")),
        record.get_element("data.graph")
    );
    assert_eq!(
        Some(Value::from(1)),
        record.get_element("data.model.step1_count")
    );
    for reserved in ["cid", "instance", "flow", "trace", "run"] {
        assert_eq!(
            None,
            record.get_element(&format!("data.model.{reserved}")),
            "reserved model key '{reserved}' must not persist"
        );
    }
    assert_eq!(
        Some(Value::from(true)),
        record.get_element("data.run.step-1")
    );
    // run 2 with the same correlation ID: resume continues past the checkpoint
    let second = run_graph_cid(platform, "unit-test-suspend-1", cid, serde_json::json!({})).await;
    assert_eq!(200, second.status(), "run 2: {:?}", second.body());
    let completed = body_map(&second);
    assert_eq!(Some(Value::from("two")), completed.get_element("step"));
    assert_eq!(
        Some(Value::from(1)),
        completed.get_element("prior"),
        "restored model.step1_count must reach step-2"
    );
    assert_eq!(
        1,
        step_count("one", cid),
        "the suspension point must not re-execute"
    );
    assert_eq!(1, step_count("two", cid));
    assert_eq!(
        Some("resume"),
        second.header("x-run"),
        "graph.resume must flag the resumed condition"
    );
    assert!(
        !store_file("unit-test-suspend-1", cid).exists(),
        "the record must be consumed on resume"
    );

    // --- suspend-2: multiple checkpoints, three runs, one cid
    let cid = "wf-suspend-multi-002";
    let r1 = run_graph_cid(platform, "unit-test-suspend-2", cid, serde_json::json!({})).await;
    assert_eq!(
        Some(Value::from("suspended")),
        body_map(&r1).get_element("type")
    );
    let r2 = run_graph_cid(platform, "unit-test-suspend-2", cid, serde_json::json!({})).await;
    assert_eq!(
        Some(Value::from("suspended")),
        body_map(&r2).get_element("type")
    );
    let r3 = run_graph_cid(platform, "unit-test-suspend-2", cid, serde_json::json!({})).await;
    assert_eq!(200, r3.status(), "run 3: {:?}", r3.body());
    let completed = body_map(&r3);
    assert_eq!(Some(Value::from("c")), completed.get_element("step"));
    assert_eq!(
        Some(Value::from(1)),
        completed.get_element("prior"),
        "model.b_count must survive the second suspension"
    );
    for step in ["a", "b", "c"] {
        assert_eq!(
            1,
            step_count(step, cid),
            "step {step} must run exactly once"
        );
    }

    // --- suspend-3: a join barrier is still satisfied after resume
    let cid = "wf-suspend-join-003";
    let r1 = run_graph_cid(platform, "unit-test-suspend-3", cid, serde_json::json!({})).await;
    assert_eq!(200, r1.status(), "join run 1: {:?}", r1.body());
    assert_eq!(
        Some(Value::from("suspended")),
        body_map(&r1).get_element("type")
    );
    // without the restored bookkeeping, the join would never see the
    // pre-suspension branch and the run would time out
    let r2 = run_graph_cid(platform, "unit-test-suspend-3", cid, serde_json::json!({})).await;
    assert_eq!(200, r2.status(), "join run 2: {:?}", r2.body());
    let completed = body_map(&r2);
    assert_eq!(Some(Value::from("final")), completed.get_element("step"));
    assert_eq!(Some(Value::from(1)), completed.get_element("prior"));
    assert_eq!(
        1,
        step_count("gamma", cid),
        "gamma must not re-execute after resume"
    );

    // --- suspend-4: fresh-vs-expired is APPLICATION logic on the resume path
    // (absent and expired records are indistinguishable to the engine: the
    // graph's own gate rejects an invalid fresh request with a declaratively
    // staged 404, and the reply carries run=fresh so the caller knows why)
    let cid = "wf-suspend-fresh-004";
    let response = run_graph_cid(platform, "unit-test-suspend-4", cid, serde_json::json!({})).await;
    assert_eq!(404, response.status(), "gate: {:?}", response.body());
    let body = body_map(&response);
    assert_eq!(Some(Value::from("no-record")), body.get_element("reason"));
    assert_eq!(
        Some(Value::from("fresh")),
        body.get_element("run"),
        "graph.resume must flag the fresh condition"
    );
    assert_eq!(Some(Value::from(404)), body.get_element("status"));
    assert_eq!(
        0,
        step_count("x", cid),
        "the gate must not run the normal path"
    );
    // a valid fresh request passes the same gate (the probe reads
    // input.body.start via the null-safe '=' prefix)
    let accepted = run_graph_cid(
        platform,
        "unit-test-suspend-4",
        cid,
        serde_json::json!({"start": true}),
    )
    .await;
    assert_eq!(200, accepted.status(), "accepted: {:?}", accepted.body());

    // --- suspend-5: an expired record falls back to a fresh run
    let cid = "wf-suspend-expire-005";
    let r1 = run_graph_cid(platform, "unit-test-suspend-5", cid, serde_json::json!({})).await;
    assert_eq!(
        Some(Value::from("suspended")),
        body_map(&r1).get_element("type")
    );
    assert_eq!(1, step_count("expiry", cid));
    tokio::time::sleep(Duration::from_millis(1200)).await;
    // the 1s record has expired: the resume falls back to a fresh run and
    // suspends again
    let r2 = run_graph_cid(platform, "unit-test-suspend-5", cid, serde_json::json!({})).await;
    assert_eq!(
        Some(Value::from("suspended")),
        body_map(&r2).get_element("type")
    );
    assert_eq!(
        2,
        step_count("expiry", cid),
        "an expired record means a fresh run"
    );
    // the run ends suspended, so its record is removed from the store folder
    let _ = std::fs::remove_file(store_file("unit-test-suspend-5", cid));

    // --- forged record: the store is pluggable, so a record is EXTERNAL
    // input - reserved keys injected by a hostile writer must never reach
    // the state machine (model.cid is a capability)
    let cid = "wf-suspend-forge-006";
    let first = run_graph_cid(platform, "unit-test-suspend-1", cid, serde_json::json!({})).await;
    assert_eq!(200, first.status());
    let file = store_file("unit-test-suspend-1", cid);
    let mut record = MultiLevelMap::from_value(unpack_value(
        &std::fs::read(&file).expect("record to forge"),
    ));
    // the forged keys are inserted LITERALLY into the record's model map —
    // "cid.x" / "ttl[0]" must arrive as single literal keys (a set_element
    // path write would nest them), because the composite-path shape is
    // exactly the bypass vector: a path-interpreting merge would descend
    // into and REPLACE the real model.cid / model.ttl despite the
    // literal-name reserved-key filter
    {
        let mut wrapper = record.to_value();
        let model = get_map_mut(&mut wrapper, &["data", "model"]).expect("record model map");
        for (key, value) in [
            ("cid", "stolen-cid"),
            ("instance", "bogus"),
            ("flow", "bogus"),
            ("run", "resume"),
            ("cid.x", "path-bypass"),
            ("ttl[0]", "path-bypass"),
        ] {
            model.push((Value::from(key), Value::from(value)));
        }
        record = MultiLevelMap::from_value(wrapper);
    }
    std::fs::write(&file, pack_value(&record.to_value())).expect("write forged record");
    // resume with the REAL correlation ID: the workflow continues, and none
    // of the forged reserved keys reach the state machine — neither the
    // flat names nor the composite-path shapes (the merge is a literal
    // key-level putAll, Java parity)
    let second = run_graph_cid(platform, "unit-test-suspend-1", cid, serde_json::json!({})).await;
    assert_eq!(200, second.status(), "forged resume: {:?}", second.body());
    let completed = body_map(&second);
    assert_eq!(Some(Value::from("two")), completed.get_element("step"));
    assert_eq!(
        Some(cid.to_string()),
        step_business_cid("two", cid),
        "the current run's identity must survive a forged record"
    );
    // the step counter is keyed by the cid DELIVERED through the
    // `model.cid -> cid` input mapping: a composite-path forgery that
    // replaced model.cid with a fresh map would break this key
    assert_eq!(
        1,
        step_count("two", cid),
        "model.cid must survive a composite-path forgery (cid.x / ttl[0])"
    );

    // --- suspend-6: JUMP MODE - a decision jumps to the island-anchored
    // suspend node and is RE-EXECUTED against the new input on every resume
    let cid = "wf-suspend-jump-007";
    // run 1: no decision - the gate jumps to suspend and stages its own waiting reply
    let r1 = run_graph_cid(
        platform,
        "unit-test-suspend-6",
        cid,
        serde_json::json!({"noise": true}),
    )
    .await;
    assert_eq!(200, r1.status(), "jump run 1: {:?}", r1.body());
    let waiting1 = body_map(&r1);
    assert_eq!(
        Some(Value::from("waiting")),
        waiting1.get_element("stage"),
        "the decision stages the caller's reply"
    );
    assert_eq!(Some(Value::from("fresh")), waiting1.get_element("run"));
    // the persisted suspension point is the DECISION that jumped
    let record = MultiLevelMap::from_value(unpack_value(
        &std::fs::read(store_file("unit-test-suspend-6", cid)).expect("jump record"),
    ));
    assert_eq!(Some(Value::from("gate")), record.get_element("data.node"));
    // run 2: still no decision - the gate re-executes and re-suspends (before
    // jump-mode re-execution this dead-ended: a node marked seen never
    // re-dispatches, and the persisted seen marks include the gate)
    let r2 = run_graph_cid(
        platform,
        "unit-test-suspend-6",
        cid,
        serde_json::json!({"noise": true}),
    )
    .await;
    assert_eq!(200, r2.status(), "jump run 2: {:?}", r2.body());
    let waiting2 = body_map(&r2);
    assert_eq!(Some(Value::from("waiting")), waiting2.get_element("stage"));
    assert_eq!(
        Some(Value::from("resume")),
        waiting2.get_element("run"),
        "the second wait is a resumed run"
    );
    let record2 = MultiLevelMap::from_value(unpack_value(
        &std::fs::read(store_file("unit-test-suspend-6", cid)).expect("re-suspension record"),
    ));
    assert_eq!(
        Some(Value::from("gate")),
        record2.get_element("data.node"),
        "re-suspension re-persists"
    );
    assert_eq!(
        0,
        step_count("go-step", cid),
        "the continuing path must not run yet"
    );
    // run 3: the decision arrives - the re-executed gate routes onward
    let r3 = run_graph_cid(
        platform,
        "unit-test-suspend-6",
        cid,
        serde_json::json!({"decision": "go"}),
    )
    .await;
    assert_eq!(200, r3.status(), "jump run 3: {:?}", r3.body());
    assert_eq!(
        Some(Value::from("go-step")),
        body_map(&r3).get_element("step")
    );
    assert_eq!(1, step_count("go-step", cid));
    assert!(
        !store_file("unit-test-suspend-6", cid).exists(),
        "the record must be consumed on the final resume"
    );

    // --- compat: the retired 'suspend=true' property with NO drawn edge
    // deploys (gate WARN) and never suspends
    let cid = "wf-suspend-compat-008";
    let response = run_graph_cid(
        platform,
        "unit-test-suspend-compat-1",
        cid,
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, response.status(), "compat: {:?}", response.body());
    assert_eq!(
        Some(Value::from("finished")),
        body_map(&response).get_element("stage")
    );
    assert_eq!(1, step_count("compat-step", cid));
    assert!(
        !store_file("unit-test-suspend-compat-1", cid).exists(),
        "the retired property must not suspend"
    );
}

/// The field scenario (Java `sameCorrelationIdSuspendsIndependentlyPerGraph`):
/// one business transaction suspends in more than one graph - each record is
/// scoped by graph + cid, so a shared business correlation ID never collides
/// across domains or subgraphs.
async fn same_cid_suspends_independently_per_graph(platform: &Platform) {
    let cid = "wf-suspend-isolation-009";
    let r1 = run_graph_cid(platform, "unit-test-suspend-1", cid, serde_json::json!({})).await;
    assert_eq!(
        Some(Value::from("suspended")),
        body_map(&r1).get_element("type")
    );
    let r2 = run_graph_cid(platform, "unit-test-suspend-5", cid, serde_json::json!({})).await;
    assert_eq!(
        Some(Value::from("suspended")),
        body_map(&r2).get_element("type")
    );
    let record1 = MultiLevelMap::from_value(unpack_value(
        &std::fs::read(store_file("unit-test-suspend-1", cid)).expect("suspend-1 record"),
    ));
    assert_eq!(
        Some(Value::from("unit-test-suspend-1")),
        record1.get_element("data.graph")
    );
    let record5 = MultiLevelMap::from_value(unpack_value(
        &std::fs::read(store_file("unit-test-suspend-5", cid)).expect("suspend-5 record"),
    ));
    assert_eq!(
        Some(Value::from("unit-test-suspend-5")),
        record5.get_element("data.graph")
    );
    // resuming one graph consumes only its own record
    let done = run_graph_cid(platform, "unit-test-suspend-1", cid, serde_json::json!({})).await;
    assert_eq!(200, done.status(), "resume: {:?}", done.body());
    assert_eq!(
        Some(Value::from("two")),
        body_map(&done).get_element("step")
    );
    assert!(!store_file("unit-test-suspend-1", cid).exists());
    assert!(
        store_file("unit-test-suspend-5", cid).exists(),
        "another graph's record for the same cid must survive"
    );
    // the run ends suspended, so its record is removed from the store folder
    let _ = std::fs::remove_file(store_file("unit-test-suspend-1", cid));
    let _ = std::fs::remove_file(store_file("unit-test-suspend-5", cid));
}

/// The orchestrator pattern (Java `orchestratorParentDrivesSuspendingSubgraphPath`):
/// the parent delegates a processing path to a subgraph via graph.extension;
/// the subgraph inherits the business correlation ID, suspends at its own
/// checkpoint under graph:{subgraph}:{cid}, and the parent routes on the
/// suspended reply. Re-invoking the parent with the same cid resumes the
/// subgraph past its checkpoint.
async fn orchestrator_parent_drives_suspending_subgraph_path(platform: &Platform) {
    let cid = "wf-orchestrator-010";
    // run 1: the subgraph reaches its checkpoint - the parent reports 'waiting'
    let first = run_graph_cid(
        platform,
        "unit-test-orchestrator",
        cid,
        serde_json::json!({"item": "widget-7"}),
    )
    .await;
    assert_eq!(200, first.status(), "run 1: {:?}", first.body());
    let waiting = body_map(&first);
    assert_eq!(Some(Value::from("waiting")), waiting.get_element("stage"));
    assert_eq!(Some(Value::from("suspended")), waiting.get_element("type"));
    assert_eq!(
        Some(Value::from(cid)),
        waiting.get_element("cid"),
        "the subgraph must suspend under the business cid, not a per-call random id"
    );
    assert_eq!(1, step_count("sub", cid));
    // the parent's business correlation ID propagated into the subgraph's task
    assert_eq!(Some(cid.to_string()), step_business_cid("sub", cid));
    // the record is scoped by the SUBGRAPH's id and only that record exists
    let stored = MultiLevelMap::from_value(unpack_value(
        &std::fs::read(store_file("unit-test-sub-suspend", cid)).expect("subgraph record"),
    ));
    assert_eq!(
        Some(Value::from("unit-test-sub-suspend")),
        stored.get_element("data.graph")
    );
    assert_eq!(
        Some(Value::from("prepare")),
        stored.get_element("data.node")
    );
    assert_eq!(
        Some(Value::from("widget-7")),
        stored.get_element("data.model.item")
    );
    assert!(
        !store_file("unit-test-orchestrator", cid).exists(),
        "the parent did not suspend - only the subgraph's record exists"
    );
    // run 2 with the same cid: the subgraph resumes past its checkpoint
    let second = run_graph_cid(
        platform,
        "unit-test-orchestrator",
        cid,
        serde_json::json!({"item": "ignored-on-resume"}),
    )
    .await;
    assert_eq!(200, second.status(), "run 2: {:?}", second.body());
    let done = body_map(&second);
    assert_eq!(Some(Value::from("done")), done.get_element("stage"));
    assert_eq!(Some(Value::from("resume")), done.get_element("run"));
    assert_eq!(Some(Value::from(cid)), done.get_element("cid_check"));
    assert_eq!(
        Some(Value::from("widget-7")),
        done.get_element("item"),
        "the restored model must carry the original item"
    );
    assert_eq!(Some(Value::from(1)), done.get_element("result.prior"));
    assert_eq!(
        1,
        step_count("sub", cid),
        "the checkpoint step must not re-execute"
    );
    assert_eq!(1, step_count("deliver", cid));
    assert!(
        !store_file("unit-test-sub-suspend", cid).exists(),
        "the record must be consumed on resume"
    );
}

/// The for_each collision the iteration index exists for (pinned at the store
/// level by the Java `RedisStateStoreTest`; the Rust twin also drives it end
/// to end through the engine): a parent fans out to N iterations of ONE
/// suspending subgraph, and every iteration inherits the parent's business
/// correlation ID by design — so before the index joined the key they all
/// wrote graph:{id}:{cid} and only the last survived, concurrently, at random.
/// Now the extension skill carries each iteration's position as a header, the
/// executor lifts it into the reserved model.iteration_index, and each
/// iteration suspends under its own record; re-invoking the parent with a
/// positionally consistent array resumes every iteration past its checkpoint.
async fn for_each_iterations_suspend_under_their_own_records(platform: &Platform) {
    let cid = "wf-foreach-020";
    let subgraph = "unit-test-sub-suspend";
    // hygiene: an aborted earlier run must not leave records for this fixed cid
    for file in [
        store_file(subgraph, cid),
        store_file_indexed(subgraph, cid, Some("0")),
        store_file_indexed(subgraph, cid, Some("1")),
    ] {
        std::fs::remove_file(file).ok();
    }
    let items = serde_json::json!({"items": ["phone", "laptop"]});
    // run 1: both iterations reach their checkpoint - the parent relays two
    // suspended replies
    let first = run_graph_cid(platform, "rust-orchestrator-foreach", cid, items.clone()).await;
    assert_eq!(200, first.status(), "run 1: {:?}", first.body());
    let replies = match body_map(&first).get_element("paths") {
        Some(Value::Array(replies)) => replies,
        other => panic!("expected one reply per iteration, got {other:?}"),
    };
    assert_eq!(2, replies.len(), "one reply per iteration");
    for reply in &replies {
        let reply = MultiLevelMap::from_value(reply.clone());
        assert_eq!(Some(Value::from("suspended")), reply.get_element("type"));
        assert_eq!(
            Some(Value::from(cid)),
            reply.get_element("cid"),
            "every iteration suspends under the inherited business cid"
        );
    }
    // the working step ran once per iteration, under the inherited cid
    assert_eq!(2, step_count("sub", cid));
    assert_eq!(Some(cid.to_string()), step_business_cid("sub", cid));
    // TWO records, keyed by iteration - the pre-fix behaviour left exactly ONE,
    // under the un-indexed key, holding whichever iteration wrote last
    assert!(
        !store_file(subgraph, cid).exists(),
        "no iteration may write the un-indexed key"
    );
    let mut persisted_items = Vec::new();
    for index in ["0", "1"] {
        let file = store_file_indexed(subgraph, cid, Some(index));
        assert!(file.exists(), "iteration {index} must own its record");
        let stored = MultiLevelMap::from_value(unpack_value(
            &std::fs::read(&file).expect("iteration record"),
        ));
        assert_eq!(
            Some(Value::from(index)),
            stored.get_element("data.index"),
            "the store contract carries the iteration index"
        );
        assert_eq!(
            Some(Value::from(subgraph)),
            stored.get_element("data.graph")
        );
        assert_eq!(
            Some(Value::from("prepare")),
            stored.get_element("data.node")
        );
        // the reserved key is never persisted: the current run supplies it
        assert_eq!(None, stored.get_element("data.model.iteration_index"));
        persisted_items.push(event_script::conversions::display(
            &stored
                .get_element("data.model.item")
                .expect("persisted item"),
        ));
    }
    persisted_items.sort();
    assert_eq!(
        vec!["laptop".to_string(), "phone".to_string()],
        persisted_items,
        "each iteration persisted ITS item, not its neighbour's"
    );
    // run 2 with the same cid and a positionally consistent array: every
    // iteration resumes past its own checkpoint with its own model
    let second = run_graph_cid(platform, "rust-orchestrator-foreach", cid, items).await;
    assert_eq!(200, second.status(), "run 2: {:?}", second.body());
    let replies = match body_map(&second).get_element("paths") {
        Some(Value::Array(replies)) => replies,
        other => panic!("expected one reply per iteration, got {other:?}"),
    };
    assert_eq!(2, replies.len());
    let mut delivered_items = Vec::new();
    let mut restored_priors = Vec::new();
    for reply in &replies {
        let reply = MultiLevelMap::from_value(reply.clone());
        assert_eq!(Some(Value::from("resume")), reply.get_element("run"));
        assert_eq!(Some(Value::from(cid)), reply.get_element("cid_check"));
        delivered_items.push(event_script::conversions::display(
            &reply.get_element("item").expect("restored item"),
        ));
        restored_priors.push(event_script::conversions::display(
            &reply
                .get_element("result.prior")
                .expect("restored prep_count"),
        ));
    }
    delivered_items.sort();
    assert_eq!(
        vec!["laptop".to_string(), "phone".to_string()],
        delivered_items,
        "each iteration restored ITS OWN model"
    );
    // the iterations share the parent's cid, so the counting step's sub:{cid}
    // counter read 1 for whichever iteration prepared first and 2 for the
    // other - and each resumed run carried back the value ITS record held,
    // which is the per-iteration isolation seen from the model side
    restored_priors.sort();
    assert_eq!(
        vec!["1".to_string(), "2".to_string()],
        restored_priors,
        "each iteration restored its own prep_count, not a shared record's"
    );
    assert_eq!(
        2,
        step_count("sub", cid),
        "the checkpoint step must not re-execute on resume"
    );
    assert_eq!(2, step_count("deliver", cid));
    for index in ["0", "1"] {
        assert!(
            !store_file_indexed(subgraph, cid, Some(index)).exists(),
            "iteration {index}'s record must be consumed on resume"
        );
    }
}

/// Java `GraphErrorContextTest`: when a failed node routes to its exception=
/// handler, the walker stages error.source/code/message (and error.stack when
/// the failure carries one - this engine has no native stack-trace transport,
/// a documented port divergence), so ONE island-anchored handler serves every
/// node without naming any failing node in its data mapping. Also pins the
/// reserved 'error' alias rejection (compiled-or-404).
async fn generic_exception_context_serves_every_node(platform: &Platform) {
    // a failing composable function (v1.demo.task throws 400 "just a test")
    let cid = "wf-error-context-011";
    let response = run_graph_cid(
        platform,
        "unit-test-error-context",
        cid,
        serde_json::json!({"mode": "task"}),
    )
    .await;
    assert_eq!(200, response.status(), "task mode: {:?}", response.body());
    let body = body_map(&response);
    assert_eq!(Some(Value::from("handled")), body.get_element("stage"));
    // the handler reads the generic context - it never names the failing node
    assert_eq!(Some(Value::from("fail-task")), body.get_element("source"));
    assert_eq!(Some(Value::from(400)), body.get_element("code"));
    let message =
        event_script::conversions::display(&body.get_element("message").unwrap_or(Value::Nil));
    assert!(
        message.contains("just a test"),
        "unexpected message: {message}"
    );
    // an exception handler node connects onward like any node
    assert_eq!(Some(Value::from(1)), body.get_element("relay_count"));
    assert_eq!(1, step_count("relay", cid));

    // the SAME handler serves a failing HTTP call (the mock's x-exception -> 401)
    let cid2 = "wf-error-context-012";
    let response = run_graph_cid(
        platform,
        "unit-test-error-context",
        cid2,
        serde_json::json!({"mode": "http"}),
    )
    .await;
    assert_eq!(200, response.status(), "http mode: {:?}", response.body());
    let body = body_map(&response);
    assert_eq!(Some(Value::from("handled")), body.get_element("stage"));
    assert_eq!(
        Some(Value::from("fetch-profile")),
        body.get_element("source")
    );
    assert_eq!(Some(Value::from(401)), body.get_element("code"));
    let message =
        event_script::conversions::display(&body.get_element("message").unwrap_or(Value::Nil));
    assert!(
        message.contains("simulated exception"),
        "unexpected message: {message}"
    );
    assert_eq!(1, step_count("relay", cid2));

    // a node aliased 'error' shadows the exception-context namespace - the
    // graph model rejects the reserved alias, so the gate rejection is
    // inherited and the endpoint answers 404 as if nonexistent
    let alias_cid = uuid::Uuid::new_v4().simple().to_string();
    let rejected = run_graph_cid(
        platform,
        "unit-test-error-alias",
        &alias_cid,
        serde_json::json!({}),
    )
    .await;
    assert_eq!(404, rejected.status(), "alias: {:?}", rejected.body());
    let text = event_script::conversions::display(rejected.body());
    assert!(text.contains("not found"), "unexpected: {text}");
}

const FAN_OUT_EXTENSION: &str = "unit-test-foreach-1";
const FAN_OUT_EXTENSION_HANDLED: &str = "unit-test-foreach-2";
const FAN_OUT_TASK: &str = "unit-test-foreach-3";
const FAN_OUT_TASK_HANDLED: &str = "unit-test-foreach-4";
const FAN_OUT_FETCHER: &str = "unit-test-foreach-5";
const FAN_OUT_FETCHER_HANDLED: &str = "unit-test-foreach-6";

fn text_of(mm: &MultiLevelMap, key: &str) -> String {
    event_script::conversions::display(&mm.get_element(key).unwrap_or(Value::Nil))
}

fn items_of(items: &[&str]) -> Value {
    Value::Array(
        items
            .iter()
            .map(|item| Value::Map(vec![(Value::from("item"), Value::from(*item))]))
            .collect(),
    )
}

async fn run_fan_out(
    platform: &Platform,
    graph_id: &str,
    body: serde_json::Value,
) -> EventEnvelope {
    let cid = uuid::Uuid::new_v4().simple().to_string();
    run_graph_cid(platform, graph_id, &cid, body).await
}

/// One failing element fails a synchronous `for_each` fan-out (the twin of the Java
/// `ForEachFailureTest`, mercury-composable #682), for the three skills that fan out
/// (`graph.extension`, `graph.task`, `graph.api.fetcher`) and for a fetcher's dictionary
/// items, which are called one after the other. The node carries the status and the error of
/// the first failing element in list order, whatever the other elements answered and whenever
/// they ended; an element that does not answer within the node's deadline is a 408; the output
/// mappings are skipped; no batch starts after a batch with a failure; and the aggregated
/// result follows the source list.
/// The graph context of a task request says when the request is one iteration of a `for_each`
/// (RFC-0022 section 4.1; Java `GraphContextIterationTest`): `x-iteration-index` is absent for an
/// ordinary request, it is the element's position when the node itself carries `for_each`, and it
/// is the run's position when the graph runs as one iteration of a parent's fan-out. A function
/// that must not run in an iteration reads it.
async fn graph_context_states_an_iteration(platform: &Platform) {
    const PLAIN: &str = "unit-test-context-1";
    const TASK_FAN_OUT: &str = "unit-test-context-2";
    const EXTENSION_FAN_OUT: &str = "unit-test-context-3";
    const AUTHOR_MAPPED: &str = "unit-test-context-4";
    let text = |value: &str| Some(Value::from(value));

    // an ordinary request carries no iteration index
    let reply = run_graph(
        platform,
        PLAIN,
        serde_json::json!({"item": "a"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "{:?}", reply.body());
    let body = body_map(&reply);
    assert_eq!(text(PLAIN), body.get_element("graph"));
    assert_eq!(text("work"), body.get_element("node"));
    assert_eq!(text("a"), body.get_element("item"));
    assert_eq!(
        None,
        body.get_element("iteration"),
        "the header is absent outside a for_each"
    );

    // an element of the node's own fan-out carries its position; the aggregated result follows
    // the source list, so element i is at position i
    let items = ["a", "b", "c", "d", "e"];
    let reply = run_graph(
        platform,
        TASK_FAN_OUT,
        serde_json::json!({"items": items}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "{:?}", reply.body());
    let body = body_map(&reply);
    for (i, item) in items.iter().enumerate() {
        let element = format!("results[{i}].");
        assert_eq!(text(item), body.get_element(&format!("{element}item")));
        assert_eq!(
            text(&i.to_string()),
            body.get_element(&format!("{element}iteration"))
        );
        assert_eq!(
            text(TASK_FAN_OUT),
            body.get_element(&format!("{element}graph"))
        );
        assert_eq!(text("fan-out"), body.get_element(&format!("{element}node")));
    }

    // a task inside a subgraph iteration carries the run's position; the task is the subgraph's
    // own node, so the context names the subgraph
    let items = ["a", "b", "c"];
    let reply = run_graph(
        platform,
        EXTENSION_FAN_OUT,
        serde_json::json!({"items": items}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "{:?}", reply.body());
    let body = body_map(&reply);
    for (i, item) in items.iter().enumerate() {
        let element = format!("results[{i}].");
        assert_eq!(text(item), body.get_element(&format!("{element}item")));
        assert_eq!(
            text(&i.to_string()),
            body.get_element(&format!("{element}iteration"))
        );
        assert_eq!(text(PLAIN), body.get_element(&format!("{element}graph")));
        assert_eq!(text("work"), body.get_element(&format!("{element}node")));
    }

    // the node maps text(7) to the header: outside a for_each the engine leaves it out
    let reply = run_graph(
        platform,
        AUTHOR_MAPPED,
        serde_json::json!({"item": "a"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "{:?}", reply.body());
    let body = body_map(&reply);
    assert_eq!(text("a"), body.get_element("item"));
    assert_eq!(
        None,
        body.get_element("iteration"),
        "the engine alone states an iteration"
    );
}

async fn one_failing_element_fails_a_fan_out(platform: &Platform) {
    a_failing_element_fails_the_node_with_its_own_status(platform).await;
    the_order_the_elements_end_in_plays_no_part(platform).await;
    the_handler_receives_the_failing_elements_status(platform).await;
    no_batch_starts_after_a_batch_with_a_failure(platform).await;
    an_element_that_does_not_answer_is_a_timeout(platform).await;
    the_result_follows_the_source_list(platform).await;
    a_failing_element_fails_a_fetcher_fan_out(platform).await;
    the_first_failing_dictionary_item_fails_the_fetcher(platform).await;
}

async fn a_failing_element_fails_the_node_with_its_own_status(platform: &Platform) {
    // one batch of three: the element in the middle fails, the other two succeed
    for graph in [FAN_OUT_EXTENSION, FAN_OUT_TASK] {
        let reply = run_fan_out(
            platform,
            graph,
            serde_json::json!({"items": ["a", "b", "c"], "fail_on": "b"}),
        )
        .await;
        assert_eq!(500, reply.status(), "{graph}: {:?}", reply.body());
        let body = body_map(&reply);
        assert_eq!(
            "upstream failure for b",
            text_of(&body, "message"),
            "{graph}"
        );
        assert_eq!(
            None,
            body.get_element("results"),
            "{graph}: the output mappings are skipped"
        );
        assert_eq!(
            None,
            body.get_element("stage"),
            "{graph}: the run stops at the failed node"
        );
        // the body names its target once: a subgraph's error keeps its own - the function
        // that failed - where the node's would be the subgraph, and a task's is its route
        let targets = match reply.body() {
            Value::Map(pairs) => pairs
                .iter()
                .filter(|(key, _)| key.as_str() == Some("target"))
                .count(),
            _ => 0,
        };
        assert_eq!(1, targets, "{graph}: {:?}", reply.body());
        assert_eq!(
            Some(Value::from("v1.iteration.outcome")),
            body.get_element("target"),
            "{graph}"
        );
    }
}

async fn the_order_the_elements_end_in_plays_no_part(platform: &Platform) {
    // the failing element is the slowest of its batch, then the fastest
    for graph in [FAN_OUT_EXTENSION, FAN_OUT_TASK] {
        for delays in [
            serde_json::json!({"fail_delay": 200}),
            serde_json::json!({"delay": 200}),
        ] {
            let mut request = serde_json::json!({
                "items": ["a", "b", "c"], "fail_on": "b", "fail_status": 503,
            });
            for (key, value) in delays.as_object().expect("delays") {
                request[key] = value.clone();
            }
            let reply = run_fan_out(platform, graph, request).await;
            assert_eq!(503, reply.status(), "{graph} {delays}: {:?}", reply.body());
        }
    }
}

async fn the_handler_receives_the_failing_elements_status(platform: &Platform) {
    for graph in [FAN_OUT_EXTENSION_HANDLED, FAN_OUT_TASK_HANDLED] {
        let reply = run_fan_out(
            platform,
            graph,
            serde_json::json!({"items": ["a", "b", "c"], "fail_on": "b"}),
        )
        .await;
        assert_eq!(200, reply.status(), "{graph}: {:?}", reply.body());
        let body = body_map(&reply);
        assert_eq!(
            Some(Value::from("handled")),
            body.get_element("stage"),
            "{graph}"
        );
        assert_eq!(
            Some(Value::from("fan-out")),
            body.get_element("source"),
            "{graph}"
        );
        assert_eq!(
            Some(Value::from(500)),
            body.get_element("code"),
            "{graph}: {:?}",
            reply.body()
        );
        assert_eq!(
            None,
            body.get_element("results"),
            "{graph}: the output mappings are skipped"
        );
        // the node holds what succeeded, in list order - the failed element contributes nothing
        assert_eq!(
            Some(items_of(&["a", "c"])),
            body.get_element("partial"),
            "{graph}"
        );
        let message = text_of(&body, "message");
        assert!(
            message.contains("upstream failure for b"),
            "{graph}: {message}"
        );
    }
}

async fn no_batch_starts_after_a_batch_with_a_failure(platform: &Platform) {
    // four elements, three at a time: the first fails, so the fourth never starts
    let elements = serde_json::json!(["a", "b", "c", "d"]);
    for graph in [FAN_OUT_EXTENSION, FAN_OUT_TASK] {
        let cid = uuid::Uuid::new_v4().simple().to_string();
        let reply = run_graph_cid(
            platform,
            graph,
            &cid,
            serde_json::json!({"items": elements, "fail_on": "a"}),
        )
        .await;
        assert_eq!(500, reply.status(), "{graph}: {:?}", reply.body());
        assert_eq!(
            "upstream failure for a",
            text_of(&body_map(&reply), "message"),
            "{graph}"
        );
        assert_eq!(vec!["a", "b", "c"], started(&cid), "{graph}");
    }
    for graph in [FAN_OUT_EXTENSION_HANDLED, FAN_OUT_TASK_HANDLED] {
        let reply = run_fan_out(
            platform,
            graph,
            serde_json::json!({"items": elements, "fail_on": "a"}),
        )
        .await;
        let body = body_map(&reply);
        assert_eq!(Some(Value::from(500)), body.get_element("code"), "{graph}");
        assert_eq!(
            Some(items_of(&["b", "c"])),
            body.get_element("partial"),
            "{graph}"
        );
    }
    // the last element fails alone in its batch: the three before it ran, and the node still fails
    for graph in [FAN_OUT_EXTENSION, FAN_OUT_TASK] {
        let cid = uuid::Uuid::new_v4().simple().to_string();
        let reply = run_graph_cid(
            platform,
            graph,
            &cid,
            serde_json::json!({"items": elements, "fail_on": "d"}),
        )
        .await;
        assert_eq!(500, reply.status(), "{graph}: {:?}", reply.body());
        assert_eq!(vec!["a", "b", "c", "d"], started(&cid), "{graph}");
    }
}

async fn an_element_that_does_not_answer_is_a_timeout(platform: &Platform) {
    // the node waits 2 seconds; element b takes 4, a and c answer at once
    let request = serde_json::json!({"items": ["a", "b", "c"], "fail_on": "b", "fail_delay": 4000});
    for graph in ["unit-test-foreach-7", "unit-test-foreach-8"] {
        let reply = run_fan_out(platform, graph, request.clone()).await;
        assert_eq!(408, reply.status(), "{graph}: {:?}", reply.body());
        assert_eq!(
            "Timeout for 2000 ms",
            text_of(&body_map(&reply), "message"),
            "{graph}"
        );
    }
    let reply = run_fan_out(platform, "unit-test-foreach-9", request).await;
    let caught = body_map(&reply);
    assert_eq!(Some(Value::from("handled")), caught.get_element("stage"));
    assert_eq!(
        Some(Value::from(408)),
        caught.get_element("code"),
        "{:?}",
        reply.body()
    );
    assert_eq!("Timeout for 2000 ms", text_of(&caught, "message"));
    assert_eq!(Some(items_of(&["a", "c"])), caught.get_element("partial"));
}

async fn the_result_follows_the_source_list(platform: &Platform) {
    // nine elements in three batches, then the fetcher's five accounts in two
    let elements = ["a", "b", "c", "d", "e", "f", "g", "h", "i"];
    for graph in [FAN_OUT_EXTENSION, FAN_OUT_TASK] {
        let reply = run_fan_out(platform, graph, serde_json::json!({"items": elements})).await;
        assert_eq!(200, reply.status(), "{graph}: {:?}", reply.body());
        let body = body_map(&reply);
        assert_eq!(
            Some(items_of(&elements)),
            body.get_element("results"),
            "{graph}"
        );
        assert_eq!(
            Some(Value::from("continued")),
            body.get_element("stage"),
            "{graph}"
        );
    }
    let accounts = ["a101", "b202", "c303", "d400", "e500"];
    let reply = run_fan_out(
        platform,
        FAN_OUT_FETCHER,
        serde_json::json!({"person_id": 100, "items": accounts}),
    )
    .await;
    assert_eq!(accounts.to_vec(), str_list(&body_map(&reply), "results"));
}

async fn a_failing_element_fails_a_fetcher_fan_out(platform: &Platform) {
    // account 'zzz' does not exist: the endpoint answers 400 for it
    let middle = serde_json::json!({"person_id": 100, "items": ["a101", "zzz", "b202"]});
    let first = serde_json::json!({"person_id": 100, "items": ["zzz", "a101", "b202", "c303"]});
    for request in [&middle, &first] {
        let reply = run_fan_out(platform, FAN_OUT_FETCHER, request.clone()).await;
        assert_eq!(400, reply.status(), "{request}: {:?}", reply.body());
        let body = body_map(&reply);
        assert_eq!("Account zzz not found", text_of(&body, "message"));
        assert_eq!(
            Some(Value::from("account-details")),
            body.get_element("target")
        );
        assert_eq!(
            None,
            body.get_element("results"),
            "the output mappings are skipped"
        );
    }
    for request in [&middle, &first] {
        let reply = run_fan_out(platform, FAN_OUT_FETCHER_HANDLED, request.clone()).await;
        let body = body_map(&reply);
        assert_eq!(
            Some(Value::from(400)),
            body.get_element("code"),
            "{:?}",
            reply.body()
        );
        assert!(text_of(&body, "message").contains("Account zzz not found"));
        assert_eq!(
            None,
            body.get_element("results"),
            "the output mappings are skipped"
        );
        // in list order, the failed element maps nothing, and account c303 of the second batch never started
        assert_eq!(
            vec!["a101", "b202"],
            str_list(&body, "partial.account_id"),
            "{request}"
        );
    }
}

async fn the_first_failing_dictionary_item_fails_the_fetcher(platform: &Platform) {
    // no for_each: two dictionary items served by two providers, called one after the other
    let request = serde_json::json!({"person_id": 100, "account_id": "zzz"});
    // the failing item is the first of the two, then the last
    for graph in ["unit-test-foreach-10", "unit-test-foreach-12"] {
        let reply = run_fan_out(platform, graph, request.clone()).await;
        assert_eq!(400, reply.status(), "{graph}: {:?}", reply.body());
        let body = body_map(&reply);
        assert_eq!(
            "Account zzz not found",
            text_of(&body, "message"),
            "{graph}"
        );
        assert_eq!(
            Some(Value::from("account-details")),
            body.get_element("target"),
            "{graph}: the target is the item that failed"
        );
        assert_eq!(
            None,
            body.get_element("name"),
            "{graph}: the output mappings are skipped"
        );
    }
    let reply = run_fan_out(platform, "unit-test-foreach-11", request).await;
    let caught = body_map(&reply);
    assert_eq!(Some(Value::from("handled")), caught.get_element("stage"));
    assert_eq!(
        Some(Value::from(400)),
        caught.get_element("code"),
        "{:?}",
        reply.body()
    );
    assert!(text_of(&caught, "message").contains("Account zzz not found"));
    assert_eq!(
        None,
        caught.get_element("name"),
        "the output mappings are skipped"
    );
    assert_eq!(
        None,
        caught.get_element("partial.person_name"),
        "no item is called after the one that failed"
    );
    // nothing fails: both items answer and the mappings run
    let reply = run_fan_out(
        platform,
        "unit-test-foreach-10",
        serde_json::json!({"person_id": 100, "account_id": "a101"}),
    )
    .await;
    let found = body_map(&reply);
    assert_eq!(Some(Value::from("a101")), found.get_element("account_id"));
    assert_eq!(Some(Value::from("Peter")), found.get_element("name"));
    assert_eq!(Some(Value::from("continued")), found.get_element("stage"));
}

/// The dry-run twin of the generic exception context (Java
/// `CompanionSyncTest.dryRunStagesErrorContextAndInspectErrorShowsIt`): the
/// traveler stages error.source/code/message when a failed node routes to its
/// exception= handler, and 'inspect error' shows the staged context - the
/// 'error' namespace is a first-class state-machine citizen like 'model', so
/// the inspect command needs no special case.
async fn companion_sync_inspect_error_shows_context(platform: &Platform) {
    let po = PostOffice::new(platform);
    let sid = "ws-770013-1";
    let in_route = "ws.770013.1.in";

    open_session(&po, in_route).await;
    for _ in 0..50 {
        if knowledge_graph::commands::has_session(sid) {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(knowledge_graph::commands::has_session(sid), "session open");

    async fn sync_cmd(platform: &Platform, sid: &str, command: &str) -> serde_json::Value {
        let event = EventEnvelope::new().set_raw_body(rmpv::Value::Map(vec![
            (
                rmpv::Value::from("parameters"),
                rmpv::Value::Map(vec![(
                    rmpv::Value::from("path"),
                    rmpv::Value::Map(vec![(rmpv::Value::from("id"), rmpv::Value::from(sid))]),
                )]),
            ),
            (rmpv::Value::from("body"), rmpv::Value::from(command)),
            (rmpv::Value::from("method"), rmpv::Value::from("POST")),
        ]));
        let resp = knowledge_graph::rest::post_companion_command_sync(platform, event)
            .await
            .expect("sync endpoint returns Ok");
        let json = event_script::conversions::to_json_string(resp.body());
        serde_json::from_str(&json).expect("response body is JSON")
    }

    // the model must come from the deployed classpath copy, not a stale export
    let temp = std::path::Path::new("/tmp/graph/unit-test-error-context.json");
    if temp.exists() {
        std::fs::remove_file(temp).expect("stale temp copy removed");
    }
    let imported = sync_cmd(platform, sid, "import graph from unit-test-error-context").await;
    assert_eq!(
        imported["ok"],
        serde_json::json!(true),
        "import must succeed: {imported}"
    );
    let instantiated = sync_cmd(
        platform,
        sid,
        "instantiate graph\ntext(task) -> input.body.mode\ntext(dry-err-1) -> model.cid",
    )
    .await;
    assert_eq!(
        instantiated["ok"],
        serde_json::json!(true),
        "instantiate -> ok:true: {instantiated}"
    );
    let ran = sync_cmd(platform, sid, "run").await;
    assert_eq!(ran["ok"], serde_json::json!(true), "dry-run: {ran}");
    let result = &ran["result"][0];
    assert_eq!(
        "handled",
        result["output"]["body"]["stage"].as_str().unwrap_or(""),
        "dry-run output: {ran}"
    );
    assert_eq!(
        "fail-task",
        result["output"]["body"]["source"].as_str().unwrap_or(""),
        "dry-run output: {ran}"
    );
    // 'inspect error' returns the staged context - same mechanics as 'inspect model'
    let inspected = sync_cmd(platform, sid, "inspect error").await;
    assert_eq!(
        inspected["ok"],
        serde_json::json!(true),
        "inspect error: {inspected}"
    );
    let context = &inspected["result"][0];
    assert_eq!("error", context["inspect"].as_str().unwrap_or(""));
    assert_eq!(
        "fail-task",
        context["outcome"]["source"].as_str().unwrap_or(""),
        "context: {inspected}"
    );
    assert_eq!(
        400,
        context["outcome"]["code"].as_i64().unwrap_or(0),
        "context: {inspected}"
    );
    assert_eq!(
        "just a test",
        context["outcome"]["message"].as_str().unwrap_or(""),
        "context: {inspected}"
    );
}

/// Java `DynamicStatementTargetTest`: every statement command resolves
/// {dynamic variables} - RESET:/NEXT: are pinned end-to-end by tutorial-12's
/// generic error handler (RESET:/NEXT: {error.source}); this pins the
/// remaining positions - a THEN: jump target and a DELAY: value from the model.
async fn statement_commands_resolve_dynamic_variables(platform: &Platform) {
    // the gate jumps to 'THEN: {model.hop}' with 'DELAY: {model.backoff}'
    let reply = run_graph(
        platform,
        "unit-test-dynamic-jump",
        serde_json::json!({"hop": "stage-b"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "dynamic: {:?}", reply.body());
    let body = body_map(&reply);
    assert_eq!(
        Some(Value::from("dynamic")),
        body.get_element("route_taken")
    );
    assert_eq!(
        Some(Value::from(15)),
        body.get_element("applied_delay"),
        "DELAY: {{model.backoff}} must resolve to the staged value"
    );
    // an unmatched condition takes the literal alternative
    let reply = run_graph(
        platform,
        "unit-test-dynamic-jump",
        serde_json::json!({"hop": "nowhere"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "static: {:?}", reply.body());
    assert_eq!(
        Some(Value::from("static")),
        body_map(&reply).get_element("route_taken")
    );
}

/// Java `GraphTaskTest.mappingSourceResolvesDynamicVariablesVerbatim`
/// (unit-test-mapping-1): a {namespace.key} reference inside a mapping source
/// resolves before the source is read - a key segment of a keyed table, a list
/// index, text in a constant and a plugin argument - and the value goes in
/// verbatim. A '!', '>', '&&' or '==' in a text constant does not make the
/// source a boolean expression, so nothing is quoted; a JSONPath filter is the
/// one place a text value is quoted, so that it reads as a string literal in
/// the query.
async fn mapping_source_resolves_dynamic_variables_verbatim(platform: &Platform) {
    let people = serde_json::json!([
        {"name": "Peter", "team": "blue"},
        {"name": "Paul", "team": "red"},
        {"name": "Mary", "team": "blue"}
    ]);
    let reply = run_graph(
        platform,
        "unit-test-mapping-1",
        serde_json::json!({"state": "CA", "name": "Peter", "rival": "Paul",
            "index": 2, "items": ["a", "b", "c"], "people": people, "team": "blue"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "mapping: {:?}", reply.body());
    let mm = body_map(&reply);
    for (key, expected) in [
        ("population", "39538223"),
        ("item", "c"),
        ("label", "population=39538223"),
        ("greeting", "Hello Peter!"),
        ("versus", "Peter > Paul"),
        ("pair", "Peter && Paul == friends"),
        // the same rendering in a graph.math MAPPING statement
        ("statement", "Hi Peter!"),
        // an unresolved reference renders the text null: in a constant it reads
        // as null, and a composed key misses, so the null-source rule leaves
        // the output target untouched
        ("miss", "miss=null"),
        ("kept", "kept"),
    ] {
        assert_eq!(Some(Value::from(expected)), mm.get_element(key), "{key}");
    }
    // a CONDITION beside the MAPPING statement keeps its own quoting rules
    assert_eq!(Some(Value::from(true)), mm.get_element("in_range"));
    assert_eq!(str_list(&mm, "team"), ["Peter", "Mary"]);
    // a composed key is a plain key path, so it is case-sensitive (f:lookup
    // compares case-insensitively)
    let reply = run_graph(
        platform,
        "unit-test-mapping-1",
        serde_json::json!({"state": "ca", "name": "Peter", "rival": "Paul",
            "index": 0, "items": ["a"], "people": people, "team": "blue"}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "mapping: {:?}", reply.body());
    let mm = body_map(&reply);
    assert_eq!(None, mm.get_element("population"));
    assert_eq!(Some(Value::from("a")), mm.get_element("item"));
}

/// Java `GraphTaskTest.jsonPathSourceTakesTheMercuryShape` (unit-test-jsonpath-1):
/// a `$.` mapping source is shaped by the kind of path, Mercury's rule on both
/// engines. A definite path yields the value, or null when it is absent;
/// an indefinite path always yields a list - one match is a one-element list and
/// none an empty list - unless a member name before its first indefinite step is
/// missing, which yields null (so the null-source rule leaves an output target
/// untouched).
/// Java `GraphTaskTest.aValueSubstitutedIntoJsonPathIsCheckedWhereItLands`
/// (unit-test-jsonpath-2): a reference in a JSONPath source is substituted
/// before the query is parsed, each value checked where it lands (RFC-0010) -
/// a quote and a trailing backslash are escaped inside the author's literal and
/// in the literal a bare filter value becomes, so they stay text; the
/// graph.math CONDITION quotes the same value with its backslash escaped.
async fn a_value_substituted_into_json_path_is_checked_where_it_lands(platform: &Platform) {
    for team in ["it's", "back\\"] {
        let reply = run_graph(
            platform,
            "unit-test-jsonpath-2",
            serde_json::json!({"data": {"item": "found"}, "key": "item", "team": team,
                "people": [{"name": "Ann", "team": team}, {"name": "Bob", "team": "blue"}]}),
            serde_json::json!({}),
        )
        .await;
        assert_eq!(200, reply.status(), "{team}: {:?}", reply.body());
        let mm = body_map(&reply);
        assert_eq!(Some(Value::from("found")), mm.get_element("by_key"));
        assert_eq!(str_list(&mm, "in_literal"), ["Ann"], "{team}");
        assert_eq!(str_list(&mm, "in_filter"), ["Ann"], "{team}");
        assert_eq!(Some(Value::from(true)), mm.get_element("same"), "{team}");
    }
    // a value that would add a wildcard to the query fails the mapping by name
    let reply = run_graph(
        platform,
        "unit-test-jsonpath-2",
        serde_json::json!({"data": {"item": "found"}, "key": "*", "team": "blue", "people": []}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(400, reply.status());
    let message = body_map(&reply)
        .get_element("message")
        .map(|v| event_script::conversions::display(&v));
    assert!(
        message.as_deref().unwrap_or_default().contains(
            "Cannot substitute {input.body.key} into '$.input.body.data.{input.body.key}' - '*' is not a key path"
        ),
        "{message:?}"
    );
}

async fn json_path_source_takes_the_mercury_shape(platform: &Platform) {
    let reply = run_graph(
        platform,
        "unit-test-jsonpath-1",
        serde_json::json!({"people": [
            {"name": "Peter", "team": "blue"},
            {"name": "Paul", "team": "red"},
            {"name": "Mary", "team": "blue"}
        ]}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(200, reply.status(), "jsonpath: {:?}", reply.body());
    let mm = body_map(&reply);
    assert_eq!(Some(Value::from("Paul")), mm.get_element("definite"));
    assert_eq!(str_list(&mm, "one_match"), ["Paul"]);
    assert!(str_list(&mm, "no_match").is_empty());
    assert_eq!(str_list(&mm, "wildcard"), ["Peter", "Paul", "Mary"]);
    assert_eq!(str_list(&mm, "slice"), ["Peter"]);
    assert_eq!(str_list(&mm, "deep_scan"), ["blue", "red", "blue"]);
    assert!(str_list(&mm, "missing_leaf").is_empty());
    assert!(str_list(&mm, "missing_index").is_empty());
    assert_eq!(Some(Value::from("kept")), mm.get_element("missing_name"));
    assert_eq!(
        Some(Value::from("kept")),
        mm.get_element("definite_missing")
    );
}

/// Java `GraphErrorContextTest.successfulRetryResolvesTheErrorContext`: the
/// generic one-shot handler disarms the simulated exception and retries via
/// RESET:/NEXT: {error.source}; when the retried source succeeds, the walker
/// resolves the virtual 'error' node - code=200, source kept, details gone.
async fn successful_retry_resolves_the_error_context(platform: &Platform) {
    let cid = "wf-error-recovery-013";
    let reply = run_graph_cid(
        platform,
        "unit-test-error-recovery",
        cid,
        serde_json::json!({"start": true}),
    )
    .await;
    assert_eq!(200, reply.status(), "recovery: {:?}", reply.body());
    let body = body_map(&reply);
    assert_eq!(
        Some(Value::from("Peter")),
        body.get_element("name"),
        "the retry must deliver the real result"
    );
    assert_eq!(Some(Value::from(200)), body.get_element("recovered_code"));
    assert_eq!(
        Some(Value::from("work")),
        body.get_element("recovered_source")
    );
    assert_eq!(
        None,
        body.get_element("stale_message"),
        "the failure message must be removed on recovery"
    );
}

/// Java `CompanionSyncTest.successfulRetryResolvesErrorContextInDryRun`:
/// tutorial-12's generic handler recovers the fetcher in the dry-run lane and
/// 'inspect error' reports the RECOVERY, not the stale failure.
async fn companion_sync_inspect_error_reports_recovery(platform: &Platform) {
    let po = PostOffice::new(platform);
    let sid = "ws-770014-1";
    let in_route = "ws.770014.1.in";

    open_session(&po, in_route).await;
    for _ in 0..50 {
        if knowledge_graph::commands::has_session(sid) {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(knowledge_graph::commands::has_session(sid), "session open");

    async fn sync_cmd(platform: &Platform, sid: &str, command: &str) -> serde_json::Value {
        let event = EventEnvelope::new().set_raw_body(rmpv::Value::Map(vec![
            (
                rmpv::Value::from("parameters"),
                rmpv::Value::Map(vec![(
                    rmpv::Value::from("path"),
                    rmpv::Value::Map(vec![(rmpv::Value::from("id"), rmpv::Value::from(sid))]),
                )]),
            ),
            (rmpv::Value::from("body"), rmpv::Value::from(command)),
            (rmpv::Value::from("method"), rmpv::Value::from("POST")),
        ]));
        let resp = knowledge_graph::rest::post_companion_command_sync(platform, event)
            .await
            .expect("sync endpoint returns Ok");
        let json = event_script::conversions::to_json_string(resp.body());
        serde_json::from_str(&json).expect("response body is JSON")
    }

    let temp = std::path::Path::new("/tmp/graph/tutorial-12.json");
    if temp.exists() {
        std::fs::remove_file(temp).expect("stale temp copy removed");
    }
    let imported = sync_cmd(platform, sid, "import graph from tutorial-12").await;
    assert_eq!(
        imported["ok"],
        serde_json::json!(true),
        "import: {imported}"
    );
    let instantiated = sync_cmd(
        platform,
        sid,
        "instantiate graph\nint(100) -> input.body.person_id\nboolean(true) -> input.body.exception",
    )
    .await;
    assert_eq!(
        instantiated["ok"],
        serde_json::json!(true),
        "instantiate: {instantiated}"
    );
    let ran = sync_cmd(platform, sid, "run").await;
    assert_eq!(ran["ok"], serde_json::json!(true), "dry-run: {ran}");
    assert_eq!(
        "Peter",
        ran["result"][0]["output"]["body"]["name"]
            .as_str()
            .unwrap_or(""),
        "the retried fetcher must deliver the profile: {ran}"
    );
    // the virtual 'error' node reports the RECOVERY, not the stale failure
    let inspected = sync_cmd(platform, sid, "inspect error").await;
    assert_eq!(
        inspected["ok"],
        serde_json::json!(true),
        "inspect error: {inspected}"
    );
    let outcome = &inspected["result"][0]["outcome"];
    assert_eq!(200, outcome["code"].as_i64().unwrap_or(0), "{inspected}");
    assert_eq!(
        "fetcher",
        outcome["source"].as_str().unwrap_or(""),
        "{inspected}"
    );
    assert!(
        outcome["message"].is_null(),
        "the failure message must be removed on recovery: {inspected}"
    );
}

/// Java `CompanionSyncTest.dryRunResumesAcrossInstantiations` - the dry-run
/// twin of the field regression that surfaced on tutorial-14: the store
/// contract scopes records by graph + cid, so the dry-run instance must
/// present the model's stable identity (root name); an ephemeral
/// per-instantiation handle writes the suspension under a key no later
/// instantiation can ever read, and every resume silently restarts fresh.
async fn companion_dry_run_resumes_across_instantiations(platform: &Platform) {
    let po = PostOffice::new(platform);
    let sid = "ws-770015-1";
    let in_route = "ws.770015.1.in";

    open_session(&po, in_route).await;
    for _ in 0..50 {
        if knowledge_graph::commands::has_session(sid) {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(knowledge_graph::commands::has_session(sid), "session open");

    async fn sync_cmd(platform: &Platform, sid: &str, command: &str) -> serde_json::Value {
        let event = EventEnvelope::new().set_raw_body(rmpv::Value::Map(vec![
            (
                rmpv::Value::from("parameters"),
                rmpv::Value::Map(vec![(
                    rmpv::Value::from("path"),
                    rmpv::Value::Map(vec![(rmpv::Value::from("id"), rmpv::Value::from(sid))]),
                )]),
            ),
            (rmpv::Value::from("body"), rmpv::Value::from(command)),
            (rmpv::Value::from("method"), rmpv::Value::from("POST")),
        ]));
        let resp = knowledge_graph::rest::post_companion_command_sync(platform, event)
            .await
            .expect("sync endpoint returns Ok");
        let json = event_script::conversions::to_json_string(resp.body());
        serde_json::from_str(&json).expect("response body is JSON")
    }

    // the model must import from the deployed classpath copy, and a leftover
    // store record would fake a resume (consume-on-retrieve)
    let temp = std::path::Path::new("/tmp/graph/unit-test-suspend-1.json");
    if temp.exists() {
        std::fs::remove_file(temp).expect("stale temp copy removed");
    }
    let cid = "dry-run-scope-1";
    let record = store_file("unit-test-suspend-1", cid);
    if record.exists() {
        std::fs::remove_file(&record).expect("stale store record removed");
    }
    let imported = sync_cmd(platform, sid, "import graph from unit-test-suspend-1").await;
    assert_eq!(
        imported["ok"],
        serde_json::json!(true),
        "import: {imported}"
    );

    // run 1: fresh transaction suspends at the checkpoint, persisted under graph + cid
    let instantiated = sync_cmd(
        platform,
        sid,
        &format!("instantiate graph\ntext({cid}) -> model.cid"),
    )
    .await;
    assert_eq!(
        instantiated["ok"],
        serde_json::json!(true),
        "instantiate: {instantiated}"
    );
    let first = sync_cmd(platform, sid, "run").await;
    assert_eq!(first["ok"], serde_json::json!(true), "run 1: {first}");
    assert_eq!(
        1,
        step_count("one", cid),
        "step-1 executes on the fresh run"
    );
    assert_eq!(
        0,
        step_count("two", cid),
        "the suspension stops before step-2"
    );
    // the KEY pin: the record must be scoped by the model's stable name, so a
    // later instantiation (or the production executor) can find it
    assert!(
        record.exists(),
        "the suspension must persist under the model's stable identity, \
         not an ephemeral per-instantiation handle"
    );

    // run 2: a NEW instantiation with the same business cid resumes past the checkpoint
    let again = sync_cmd(
        platform,
        sid,
        &format!("instantiate graph\ntext({cid}) -> model.cid"),
    )
    .await;
    assert_eq!(
        again["ok"],
        serde_json::json!(true),
        "re-instantiate: {again}"
    );
    let second = sync_cmd(platform, sid, "run").await;
    assert_eq!(second["ok"], serde_json::json!(true), "run 2: {second}");
    assert_eq!(
        1,
        step_count("one", cid),
        "the checkpoint must not re-execute"
    );
    assert_eq!(
        1,
        step_count("two", cid),
        "the continuation must run on resume"
    );
    assert!(
        !record.exists(),
        "the record is consumed on resume (at-most-once)"
    );
}

/// Java `CompanionSyncTest.unnamedDraftResumesAcrossInstantiations`: the nameless
/// twin - a draft sketched in the playground has no root `name` yet and must still
/// suspend and resume, scoped under the stable constant `untitled`. This is the
/// branch the regression lived in: the identity only has to be STABLE across
/// instantiations, so anything per-instantiation writes a suspension no later run
/// can read and silently restarts fresh instead of resuming.
async fn companion_unnamed_draft_resumes_across_instantiations(platform: &Platform) {
    let po = PostOffice::new(platform);
    let sid = "ws-770016-1";
    let in_route = "ws.770016.1.in";

    open_session(&po, in_route).await;
    for _ in 0..50 {
        if knowledge_graph::commands::has_session(sid) {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(knowledge_graph::commands::has_session(sid), "session open");

    async fn sync_cmd(platform: &Platform, sid: &str, command: &str) -> serde_json::Value {
        let event = EventEnvelope::new().set_raw_body(rmpv::Value::Map(vec![
            (
                rmpv::Value::from("parameters"),
                rmpv::Value::Map(vec![(
                    rmpv::Value::from("path"),
                    rmpv::Value::Map(vec![(rmpv::Value::from("id"), rmpv::Value::from(sid))]),
                )]),
            ),
            (rmpv::Value::from("body"), rmpv::Value::from(command)),
            (rmpv::Value::from("method"), rmpv::Value::from("POST")),
        ]));
        let resp = knowledge_graph::rest::post_companion_command_sync(platform, event)
            .await
            .expect("sync endpoint returns Ok");
        let json = event_script::conversions::to_json_string(resp.body());
        serde_json::from_str(&json).expect("response body is JSON")
    }

    let cid = "dry-run-untitled-1";
    // consume-on-retrieve makes a leftover record indistinguishable from this test's own
    let record = store_file("untitled", cid);
    if record.exists() {
        std::fs::remove_file(&record).expect("stale store record removed");
    }
    // sketch a suspend/resume draft with NO name on the root - the edge-mode shape:
    // a drawn edge into the suspend node, plus the mandatory continuation edge
    for command in [
        "create node root\nwith type Root",
        "create node end\nwith type End",
        "create node resume\nwith type Resume\nwith properties\nskill=graph.resume\n\
         task=v1.file.state.store",
        "create node step-1\nwith type Suspensible\nwith properties\nskill=graph.task\n\
         task=v1.counting.step\ninput[]=text(u-one) -> step\ninput[]=model.cid -> cid\n\
         output[]=result.count -> model.step1_count",
        "create node suspend\nwith type Suspend\nwith properties\nskill=graph.suspend\n\
         task=v1.file.state.store\nttl=30s",
        "create node step-2\nwith type Task\nwith properties\nskill=graph.task\n\
         task=v1.counting.step\ninput[]=text(u-two) -> step\ninput[]=model.cid -> cid\n\
         input[]=model.step1_count -> prior\noutput[]=result -> output.body",
        "connect root to resume with test",
        "connect resume to step-1 with test",
        "connect step-1 to suspend with checkpoint",
        "connect step-1 to step-2 with approved",
        "connect suspend to end with test",
        "connect step-2 to end with test",
    ] {
        sync_cmd(platform, sid, command).await;
    }

    // run 1: the nameless draft suspends at the checkpoint
    let instantiated = sync_cmd(
        platform,
        sid,
        &format!("instantiate graph\ntext({cid}) -> model.cid"),
    )
    .await;
    assert_eq!(
        instantiated["ok"],
        serde_json::json!(true),
        "a nameless draft must instantiate: {instantiated}"
    );
    let first = sync_cmd(platform, sid, "run").await;
    assert_eq!(first["ok"], serde_json::json!(true), "run 1: {first}");
    assert_eq!(
        1,
        step_count("u-one", cid),
        "step-1 executes on the fresh run"
    );
    assert_eq!(
        0,
        step_count("u-two", cid),
        "the suspension stops before step-2"
    );
    assert!(
        record.exists(),
        "a nameless draft must persist under the stable 'untitled' scope, not a \
         per-instantiation handle"
    );

    // run 2: a NEW instantiation with the same business cid resumes past the checkpoint
    let again = sync_cmd(
        platform,
        sid,
        &format!("instantiate graph\ntext({cid}) -> model.cid"),
    )
    .await;
    assert_eq!(
        again["ok"],
        serde_json::json!(true),
        "re-instantiate: {again}"
    );
    let second = sync_cmd(platform, sid, "run").await;
    assert_eq!(second["ok"], serde_json::json!(true), "run 2: {second}");
    assert_eq!(
        1,
        step_count("u-one", cid),
        "the checkpoint must not re-execute"
    );
    assert_eq!(
        1,
        step_count("u-two", cid),
        "the continuation must run on resume"
    );
    assert!(
        !record.exists(),
        "the record is consumed on resume (at-most-once)"
    );
}

/// Find a mutable reference to a nested map's entry list by literal keys.
fn get_map_mut<'a>(value: &'a mut Value, path: &[&str]) -> Option<&'a mut Vec<(Value, Value)>> {
    let mut current = value;
    for key in path {
        let Value::Map(entries) = current else {
            return None;
        };
        current = &mut entries
            .iter_mut()
            .find(|(k, _)| k.as_str() == Some(*key))?
            .1;
    }
    match current {
        Value::Map(entries) => Some(entries),
        _ => None,
    }
}

/// Java parity (`GraphSuspendResumeTest.rejectedDeployedGraphIsNotExecutable`):
/// every suspend-err graph failed the CompileGraph quality gate, so a request
/// answers 404 as if the model does not exist - deployed execution is served
/// exclusively from the compiled registry (CompileFlows parity). Notably err6
/// (suspend node without an outgoing connection) would otherwise persist the
/// record and stall the run until the HTTP timeout; the runtime guards remain
/// the enforcement floor for the playground dry-run surface only.
async fn rejected_deployed_graph_is_not_executable(platform: &Platform) {
    for id in [
        "unit-test-suspend-err1",
        "unit-test-suspend-err2",
        "unit-test-suspend-err3",
        "unit-test-suspend-err4",
        "unit-test-suspend-err5",
        "unit-test-suspend-err6",
        "unit-test-suspend-err7",
        "unit-test-no-end",
    ] {
        let cid = uuid::Uuid::new_v4().simple().to_string();
        let response = run_graph_cid(platform, id, &cid, serde_json::json!({})).await;
        assert_eq!(
            404,
            response.status(),
            "{id} must be rejected as not found: {:?}",
            response.body()
        );
        let text = event_script::conversions::display(response.body());
        assert!(
            text.contains("not found"),
            "unexpected error response for {id}: {text}"
        );
    }
}

/// Java parity (`CompanionSyncTest.preRunCheckRejectsBrokenSuspendContract`):
/// the playground's `run` command reuses the deployment gate's whole-graph
/// rules just before dispatching the traveler: draft authoring allows partial
/// models, but a runnable graph must honor the suspend/resume contract - here
/// a suspend node without a ttl is rejected pre-run with the same message
/// CompileGraph would log at deployment time, and the uniform terminal line
/// keeps the sync drain deterministic.
async fn companion_sync_pre_run_check_rejects_broken_suspend_contract(platform: &Platform) {
    let po = PostOffice::new(platform);
    let sid = "ws-770011-3";
    let in_route = "ws.770011.3.in";

    open_session(&po, in_route).await;
    for _ in 0..50 {
        if knowledge_graph::commands::has_session(sid) {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(knowledge_graph::commands::has_session(sid), "session open");

    async fn sync_cmd(platform: &Platform, sid: &str, command: &str) -> serde_json::Value {
        let event = EventEnvelope::new().set_raw_body(rmpv::Value::Map(vec![
            (
                rmpv::Value::from("parameters"),
                rmpv::Value::Map(vec![(
                    rmpv::Value::from("path"),
                    rmpv::Value::Map(vec![(rmpv::Value::from("id"), rmpv::Value::from(sid))]),
                )]),
            ),
            (rmpv::Value::from("body"), rmpv::Value::from(command)),
            (rmpv::Value::from("method"), rmpv::Value::from("POST")),
        ]));
        let resp = knowledge_graph::rest::post_companion_command_sync(platform, event)
            .await
            .expect("sync endpoint returns Ok");
        let json = event_script::conversions::to_json_string(resp.body());
        serde_json::from_str(&json).expect("response body is JSON")
    }

    // the root carries a name so the STABLE-IDENTITY instantiate guard passes and the
    // run reaches the pre-run check this test pins
    sync_cmd(
        platform,
        sid,
        "create node root\nwith type Root\nwith properties\nname=unit-test-prerun-check",
    )
    .await;
    sync_cmd(platform, sid, "create node end\nwith type End").await;
    sync_cmd(
        platform,
        sid,
        "create node suspend\nwith type Suspend\nwith properties\nskill=graph.suspend\ntask=v1.file.state.store",
    )
    .await;
    sync_cmd(platform, sid, "connect root to suspend with then").await;
    sync_cmd(platform, sid, "connect suspend to end with then").await;
    let instantiated = sync_cmd(platform, sid, "instantiate graph").await;
    assert_eq!(
        serde_json::json!(true),
        instantiated["ok"],
        "instantiate must succeed: {instantiated}"
    );
    let run = sync_cmd(platform, sid, "run").await;
    assert_eq!(
        serde_json::json!(false),
        run["ok"],
        "run must be rejected pre-run: {run}"
    );
    let output: Vec<String> = run["output"]
        .as_array()
        .expect("output list")
        .iter()
        .map(|v| v.as_str().unwrap_or_default().to_string())
        .collect();
    assert!(
        output
            .iter()
            .any(|l| l.contains("Unable to run - node suspend does not have a 'ttl'")),
        "the gate's rule message must reach the author: {output:?}"
    );
    assert!(
        output
            .iter()
            .any(|l| l.starts_with("Graph traversal aborted: Unable to run - ")),
        "pre-run rejection must still emit the uniform terminal, carrying the reason: {output:?}"
    );
}

/// Java parity (`GraphSuspendResumeTest` drives every scenario through the
/// real HTTP stack): the `model.run -> output.header.x-run` mapping must be
/// visible on the HTTP RESPONSE headers, not just the flow-reply envelope —
/// the engine-twin above deliberately drives `FlowExecutor` directly (the
/// file's convention), so this scenario crosses the HTTP boundary once.
async fn suspend_resume_x_run_over_the_real_http_stack(platform: &Platform) {
    let po = PostOffice::new(platform);
    let port = platform_core::automation::server_address()
        .expect("rest server started by lifecycle")
        .port();
    let target = format!("http://127.0.0.1:{port}");
    let cid = "wf-suspend-http-007";
    async fn http_run(po: &PostOffice, target: &str, cid: &str) -> EventEnvelope {
        let request = platform_core::automation::AsyncHttpRequest::new()
            .set_method("POST")
            .set_target_host(target)
            .set_url("/api/graph/unit-test-suspend-1")
            .set_header("content-type", "application/json")
            .set_header("accept", "application/json")
            .set_header("x-correlation-id", cid)
            .set_body(Value::Map(vec![]));
        po.request(
            EventEnvelope::new()
                .set_to("async.http.request")
                .set_raw_body(request.to_value()),
            Duration::from_secs(8),
        )
        .await
        .expect("http graph run reply")
    }
    let first = http_run(&po, &target, cid).await;
    assert_eq!(200, first.status(), "http run 1: {:?}", first.body());
    let second = http_run(&po, &target, cid).await;
    assert_eq!(200, second.status(), "http run 2: {:?}", second.body());
    assert_eq!(
        Some("resume"),
        second.header("x-run"),
        "the x-run header must reach the HTTP response (Java parity)"
    );
}

/// Java parity (`GraphOpenApiEndpointTest#draftFileNameFollowsTheGraphIdRule`): a draft's name is
/// free text that any member of a session may type, and it becomes the file name of the download.
/// The header offers it by the rule for a graph id, so a name cannot end the quoted file name
/// early, choose the file's extension or carry a path. The document's title keeps the name as it
/// was typed.
async fn openapi_draft_file_name_follows_the_graph_id_rule(platform: &Platform) {
    let po = PostOffice::new(platform);
    let port = platform_core::automation::server_address()
        .expect("rest server started by lifecycle")
        .port();
    let target = format!("http://127.0.0.1:{port}");
    let (sid, in_route, out_route) = ("ws-770097-1", "ws.770097.1.in", "ws.770097.1.out");
    let tap = Arc::new(Mutex::new(Vec::<String>::new()));
    platform
        .register(out_route, Arc::new(OutTap { seen: tap.clone() }), 1)
        .expect("register out tap");
    open_session(&po, in_route).await;
    for _ in 0..50 {
        if knowledge_graph::commands::has_session(sid) {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(knowledge_graph::commands::has_session(sid), "session open");
    async fn ws(po: &PostOffice, in_route: &str, out_route: &str, command: &str) {
        po.send(
            EventEnvelope::new()
                .set_to("graph.command.singleton")
                .set_raw_body(rmpv::Value::Map(vec![
                    (rmpv::Value::from("type"), rmpv::Value::from("command")),
                    (rmpv::Value::from("in"), rmpv::Value::from(in_route)),
                    (rmpv::Value::from("out"), rmpv::Value::from(out_route)),
                    (rmpv::Value::from("message"), rmpv::Value::from(command)),
                ])),
        )
        .await
        .expect("command dispatched");
    }
    async fn get(
        po: &PostOffice,
        target: &str,
        url: &str,
        query: Option<(&str, &str)>,
    ) -> EventEnvelope {
        let mut request = platform_core::automation::AsyncHttpRequest::new()
            .set_method("GET")
            .set_target_host(target)
            .set_url(url)
            .set_header("accept", "*/*");
        if let Some((key, value)) = query {
            request = request.set_query_parameter(key, value);
        }
        po.request(
            EventEnvelope::new()
                .set_to("async.http.request")
                .set_raw_body(request.to_value()),
            Duration::from_secs(8),
        )
        .await
        .expect("http reply")
    }
    /// True once the draft's document carries the name that was typed as its title.
    async fn titled(po: &PostOffice, target: &str, url: &str, typed: &str) -> bool {
        for _ in 0..150 {
            let json = get(po, target, url, Some(("format", "json"))).await;
            if json.status() == 200 {
                if let Some(document) = event_script::conversions::to_json(json.body()) {
                    if document["info"]["title"] == typed {
                        return true;
                    }
                }
            }
            tokio::time::sleep(Duration::from_millis(20)).await;
        }
        false
    }
    let url = format!("/api/openapi/session/{sid}");
    let typed = "../my notes.html\";x";
    ws(
        &po,
        in_route,
        out_route,
        &format!(
            "create node root\nwith type Root\nwith properties\nname={typed}\npurpose=A draft"
        ),
    )
    .await;
    ws(
        &po,
        in_route,
        out_route,
        "create node end\nwith type End\nwith properties\nskill=graph.data.mapper\nmapping[]=int(input.body.n) -> output.body.n",
    )
    .await;
    ws(
        &po,
        in_route,
        out_route,
        "connect root to end with contains",
    )
    .await;
    // the precondition, and what stays: the document's title is the name as it was typed
    assert!(
        titled(&po, &target, &url, typed).await,
        "the draft holds the name as it was typed"
    );
    let yaml = get(&po, &target, &url, None).await;
    assert_eq!(200, yaml.status(), "yaml: {:?}", yaml.body());
    assert_eq!(
        Some("attachment; filename=\"my-notes-html-x.yaml\""),
        yaml.header("content-disposition")
    );
    // a name that holds nothing the rule keeps falls back to the name of a draft without one
    let nothing_kept = "\";/.";
    ws(
        &po,
        in_route,
        out_route,
        &format!("update node root\nwith type Root\nwith properties\nname={nothing_kept}\npurpose=A draft"),
    )
    .await;
    assert!(
        titled(&po, &target, &url, nothing_kept).await,
        "the draft holds the second name as it was typed"
    );
    assert_eq!(
        Some("attachment; filename=\"draft.yaml\""),
        get(&po, &target, &url, None)
            .await
            .header("content-disposition")
    );
}

/// Java parity (`GraphOpenApiEndpointTest`): the OpenAPI document on demand (RFC-0007, WP1).
/// `GET /api/openapi/{graph_id}` answers a YAML attachment named after the graph,
/// `?format=json` the document inline, `?view=contract` the derived contract; an unknown
/// graph answers 404 and an unknown format 400.
async fn openapi_document_on_demand(platform: &Platform) {
    let po = PostOffice::new(platform);
    let port = platform_core::automation::server_address()
        .expect("rest server started by lifecycle")
        .port();
    let target = format!("http://127.0.0.1:{port}");
    async fn get(
        po: &PostOffice,
        target: &str,
        url: &str,
        query: Option<(&str, &str)>,
    ) -> EventEnvelope {
        let mut request = platform_core::automation::AsyncHttpRequest::new()
            .set_method("GET")
            .set_target_host(target)
            .set_url(url)
            .set_header("accept", "*/*");
        if let Some((key, value)) = query {
            request = request.set_query_parameter(key, value);
        }
        po.request(
            EventEnvelope::new()
                .set_to("async.http.request")
                .set_raw_body(request.to_value()),
            Duration::from_secs(8),
        )
        .await
        .expect("http reply")
    }
    // the YAML attachment
    let yaml = get(&po, &target, "/api/openapi/tutorial-4", None).await;
    assert_eq!(200, yaml.status(), "yaml: {:?}", yaml.body());
    assert!(
        yaml.header("content-type")
            .map(|t| t.starts_with("application/yaml"))
            .unwrap_or(false),
        "content-type: {:?}",
        yaml.header("content-type")
    );
    assert_eq!(
        Some("attachment; filename=\"tutorial-4.yaml\""),
        yaml.header("content-disposition")
    );
    let text = match yaml.body() {
        rmpv::Value::String(s) => s.as_str().unwrap_or("").to_string(),
        rmpv::Value::Binary(b) => String::from_utf8_lossy(b).to_string(),
        other => other.to_string(),
    };
    assert!(text.starts_with("openapi: "), "yaml body: {text}");
    assert!(text.contains("/api/graph/tutorial-4"), "yaml body: {text}");
    // JSON inline
    let json = get(
        &po,
        &target,
        "/api/openapi/tutorial-4",
        Some(("format", "json")),
    )
    .await;
    assert_eq!(200, json.status(), "json: {:?}", json.body());
    let document = event_script::conversions::to_json(json.body()).expect("json document");
    assert_eq!(document["openapi"], "3.0.3");
    assert_eq!(document["info"]["title"], "tutorial-4");
    assert_eq!(document["servers"][0]["url"], target);
    let request_schema = &document["paths"]["/api/graph/tutorial-4"]["post"]["requestBody"]
        ["content"]["application/json"]["schema"];
    assert_eq!(
        request_schema["properties"]["a"]["type"], "number",
        "a is an arithmetic operand: {request_schema}"
    );
    // the contract view
    let contract = get(
        &po,
        &target,
        "/api/openapi/tutorial-4",
        Some(("view", "contract")),
    )
    .await;
    assert_eq!(200, contract.status(), "contract: {:?}", contract.body());
    let view = event_script::conversions::to_json(contract.body()).expect("contract view");
    assert_eq!(view["graph"], "tutorial-4");
    assert_eq!(view["input"]["body"]["declared"], false);
    assert!(
        view["input"]["body"]["paths"]
            .as_array()
            .map(|paths| paths
                .iter()
                .any(|p| p["path"] == "input.body.a" && p["type"] == "number"))
            .unwrap_or(false),
        "paths: {}",
        view["input"]["body"]["paths"]
    );
    // the unknowns
    assert_eq!(
        404,
        get(&po, &target, "/api/openapi/no-such-graph", None)
            .await
            .status()
    );
    assert_eq!(
        400,
        get(
            &po,
            &target,
            "/api/openapi/tutorial-4",
            Some(("format", "xml"))
        )
        .await
        .status()
    );
    assert_eq!(
        400,
        get(
            &po,
            &target,
            "/api/openapi/tutorial-4",
            Some(("view", "nonsense"))
        )
        .await
        .status()
    );
}

/// Java parity (`GraphSchemaValidationTest`): input validation at the root of a deployed graph
/// (RFC-0007, WP2) - a root `schema` turns the assumed validation step on, a bad request is refused
/// with every violation in one message before anything runs, the root's `exception=` handler takes
/// over a failed validation when declared, the gate refuses a schema outside the vocabulary (so the
/// graph answers 404), and the validator function's own contract holds for a direct caller.
async fn input_validation_at_the_root(platform: &Platform) {
    let tenant = serde_json::json!({"X-Tenant": "acme-west-1"});
    let ok = run_graph(
        platform,
        "unit-test-schema-1",
        serde_json::json!({"amount": 12.5, "currency": "USD"}),
        tenant.clone(),
    )
    .await;
    assert_eq!(200, ok.status(), "{:?}", ok.body());
    let body = body_map(&ok);
    assert_eq!(Some(Value::F64(12.5)), body.get_element("charged"));
    assert_eq!(Some(Value::from("USD")), body.get_element("currency"));
    assert_eq!(Some(Value::from("ok")), body.get_element("status"));
    // every violation in one message, before anything runs
    let bad = run_graph(
        platform,
        "unit-test-schema-1",
        serde_json::json!({"amount": "12.5", "currency": "GBP", "note": "x".repeat(41)}),
        serde_json::json!({}),
    )
    .await;
    assert_eq!(400, bad.status(), "{:?}", bad.body());
    let body = body_map(&bad);
    assert_eq!(Some(Value::from("error")), body.get_element("type"));
    assert_eq!(
        Some(Value::from(
            "Input validation failed - input.body.amount: expected number, got string; \
             input.body.currency: must be one of USD, EUR; input.body.note: must be at most 40 \
             characters; input.header.X-Tenant: required"
        )),
        body.get_element("message")
    );
    // a header is text: the parsed value is validated, and the name matches case-insensitively
    let header = run_graph(
        platform,
        "unit-test-schema-1",
        serde_json::json!({"amount": 1, "currency": "EUR"}),
        serde_json::json!({"x-tenant": "acme-west-1", "X-RETRY": "many"}),
    )
    .await;
    assert_eq!(400, header.status(), "{:?}", header.body());
    assert_eq!(
        Some(Value::from(
            "Input validation failed - input.header.X-Retry: expected integer"
        )),
        body_map(&header).get_element("message")
    );
    // the root's exception handler takes over a failed validation
    let handled = run_graph(
        platform,
        "unit-test-schema-2",
        serde_json::json!({"amount": -1, "currency": "USD"}),
        tenant.clone(),
    )
    .await;
    assert_eq!(422, handled.status(), "{:?}", handled.body());
    let body = body_map(&handled);
    assert_eq!(
        Some(Value::from(
            "Input validation failed - input.body.amount: must be more than 0"
        )),
        body.get_element("reason")
    );
    assert_eq!(Some(Value::from("root")), body.get_element("source"));
    assert_eq!(Some(Value::from(400)), body.get_element("code"));
    let passed = run_graph(
        platform,
        "unit-test-schema-2",
        serde_json::json!({"amount": 5, "currency": "USD"}),
        tenant,
    )
    .await;
    assert_eq!(200, passed.status(), "{:?}", passed.body());
    assert_eq!(
        Some(Value::from("ok")),
        body_map(&passed).get_element("status")
    );
    // the gate refused the graphs outside the vocabulary: they answer 404
    for id in ["unit-test-schema-err1", "unit-test-schema-err2"] {
        let cid = uuid::Uuid::new_v4().simple().to_string();
        let response = run_graph_cid(platform, id, &cid, serde_json::json!({"amount": 1})).await;
        assert_eq!(404, response.status(), "{id}: {:?}", response.body());
    }
    // the validator function's contract for a direct caller
    let po = PostOffice::new(platform);
    async fn call(po: &PostOffice, payload: serde_json::Value) -> (i32, String) {
        match po
            .request(
                EventEnvelope::new()
                    .set_to("graph.schema.validator")
                    .set_raw_body(event_script::conversions::from_json(&payload)),
                Duration::from_secs(5),
            )
            .await
        {
            // an error reply carries its message as text; a success reply its JSON body
            Ok(reply) => (
                reply.status(),
                match reply.body() {
                    Value::String(text) => text.as_str().unwrap_or_default().to_string(),
                    other => event_script::conversions::to_json_string(other),
                },
            ),
            Err(e) => (e.status(), e.message().to_string()),
        }
    }
    let schema = serde_json::json!({"body": {"type": "object", "required": ["a"],
        "properties": {"a": {"type": "integer"}}}});
    assert_eq!(
        (200, r#"{"valid":true}"#.to_string()),
        call(
            &po,
            serde_json::json!({"schema": schema, "body": {"a": 1}, "header": {}})
        )
        .await
    );
    assert_eq!(
        (
            400,
            "Input validation failed - input.body.a: expected integer, got string".to_string()
        ),
        call(
            &po,
            serde_json::json!({"schema": schema, "body": {"a": "1"}})
        )
        .await
    );
    let (status, message) = call(
        &po,
        serde_json::json!({"schema": {"body": {"type": "object", "min": 1}}, "body": {}}),
    )
    .await;
    assert_eq!(400, status);
    assert!(
        message.starts_with("Invalid schema - schema.body: unknown keyword 'min' - "),
        "{message}"
    );
    assert_eq!(
        (
            400,
            "Invalid schema - schema: must be an object with body and/or header".to_string()
        ),
        call(&po, serde_json::json!({"body": {}})).await
    );
}

/// Java parity (`SessionManagementTest.dryRunValidatesTheInputAtTheRootTest`): input validation in a
/// dry run - a root `schema` turns the assumed step on, the traveler validates whatever the instance
/// holds as input.body and input.header before anything runs, names every violation on the console,
/// reports the step when the input passes, and the pre-run gate refuses a schema outside the
/// vocabulary before the traveler starts.
async fn dry_run_validates_the_input_at_the_root(platform: &Platform) {
    let po = PostOffice::new(platform);
    let (sid, in_route, out_route) = ("ws-770094-1", "ws.770094.1.in", "ws.770094.1.out");
    let tap = Arc::new(Mutex::new(Vec::<String>::new()));
    platform
        .register(out_route, Arc::new(OutTap { seen: tap.clone() }), 1)
        .expect("register out tap");
    open_session(&po, in_route).await;
    for _ in 0..50 {
        if knowledge_graph::commands::has_session(sid) {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(
        knowledge_graph::commands::has_session(sid),
        "session {sid} open"
    );
    async fn ws(po: &PostOffice, in_route: &str, out_route: &str, command: &str) {
        po.send(
            EventEnvelope::new()
                .set_to("graph.command.singleton")
                .set_raw_body(rmpv::Value::Map(vec![
                    (rmpv::Value::from("type"), rmpv::Value::from("command")),
                    (rmpv::Value::from("in"), rmpv::Value::from(in_route)),
                    (rmpv::Value::from("out"), rmpv::Value::from(out_route)),
                    (rmpv::Value::from("message"), rmpv::Value::from(command)),
                ])),
        )
        .await
        .expect("command dispatched");
    }
    async fn wait_for(tap: &Arc<Mutex<Vec<String>>>, needle: &str) -> bool {
        for _ in 0..150 {
            if tap.lock().expect("tap").iter().any(|l| l.contains(needle)) {
                return true;
            }
            tokio::time::sleep(Duration::from_millis(20)).await;
        }
        false
    }
    fn seen(tap: &Arc<Mutex<Vec<String>>>) -> Vec<String> {
        tap.lock().expect("tap").clone()
    }
    const ROOT: &str = "create node root\n\
with type Root\n\
with properties\n\
name=schema-draft\n\
purpose=A root schema in a dry run\n\
schema.body.type=object\n\
schema.body.required[]=amount\n\
schema.body.properties.amount.type=number\n\
schema.body.properties.amount.minimum=0\n\
schema.header.required[]=X-Tenant\n\
schema.header.properties.X-Tenant.type=string";
    for (command, echo) in [
        (ROOT, "node root created"),
        ("create node end", "node end created"),
        (
            "connect root to end with next",
            "node root connected to end",
        ),
        ("instantiate graph", "Graph instance created"),
    ] {
        ws(&po, in_route, out_route, command).await;
        assert!(wait_for(&tap, echo).await, "{echo}: {:?}", seen(&tap));
    }
    // without mock data the request is empty (an instance starts with an empty input.body and no
    // headers): the run is refused at the root with every violation
    tap.lock().expect("tap").clear();
    ws(&po, in_route, out_route, "run").await;
    assert!(
        wait_for(
            &tap,
            "Graph traversal aborted: Input validation failed - input.body.amount: required; \
             input.header.X-Tenant: required (node root)"
        )
        .await,
        "refused at the root: {:?}",
        seen(&tap)
    );
    // mock body and headers satisfy the contract: the step reports itself and the run completes
    let body = rmpv::Value::Map(vec![(rmpv::Value::from("amount"), rmpv::Value::from(5))]);
    assert!(knowledge_graph::commands::upload_content(platform, sid, body, "body").await);
    assert!(wait_for(&tap, "Mock data loaded into 'input.body' namespace").await);
    let headers = rmpv::Value::Map(vec![(
        rmpv::Value::from("x-tenant"),
        rmpv::Value::from("k"),
    )]);
    assert!(knowledge_graph::commands::upload_content(platform, sid, headers, "header").await);
    assert!(wait_for(&tap, "Mock data loaded into 'input.header' namespace").await);
    // (the console drops a command identical to the previous one as a double-submit, so each
    // run is preceded by a look at the input)
    ws(&po, in_route, out_route, "inspect input.body").await;
    assert!(
        wait_for(&tap, "> inspect input.body").await,
        "{:?}",
        seen(&tap)
    );
    tap.lock().expect("tap").clear();
    ws(&po, in_route, out_route, "run").await;
    assert!(
        wait_for(&tap, "Input validated by graph.schema.validator in ").await,
        "the step reports itself: {:?}",
        seen(&tap)
    );
    assert!(
        wait_for(&tap, "Graph traversal completed in ").await,
        "the run completes: {:?}",
        seen(&tap)
    );
    // a bad value is refused with the reason
    let body = rmpv::Value::Map(vec![(rmpv::Value::from("amount"), rmpv::Value::from(-1))]);
    assert!(knowledge_graph::commands::upload_content(platform, sid, body, "body").await);
    assert!(wait_for(&tap, "Mock data loaded into 'input.body' namespace").await);
    ws(&po, in_route, out_route, "inspect input.header").await;
    assert!(
        wait_for(&tap, "> inspect input.header").await,
        "{:?}",
        seen(&tap)
    );
    tap.lock().expect("tap").clear();
    ws(&po, in_route, out_route, "run").await;
    assert!(
        wait_for(
            &tap,
            "Graph traversal aborted: Input validation failed - input.body.amount: must be at least 0 \
             (node root)"
        )
        .await,
        "the reason on the console: {:?}",
        seen(&tap)
    );
    // the pre-run gate refuses a schema outside the vocabulary before the traveler starts
    const BAD: &str = "update node root\n\
with type Root\n\
with properties\n\
name=schema-draft\n\
purpose=A root schema in a dry run\n\
schema.body.type=object\n\
schema.body.properties.amount.min=0";
    ws(&po, in_route, out_route, BAD).await;
    assert!(
        wait_for(&tap, "node root updated").await,
        "{:?}",
        seen(&tap)
    );
    ws(&po, in_route, out_route, "instantiate graph").await;
    assert!(wait_for(&tap, "Graph instance created").await);
    tap.lock().expect("tap").clear();
    ws(&po, in_route, out_route, "run").await;
    assert!(
        wait_for(
            &tap,
            "Graph traversal aborted: Unable to run - node root - schema.body.properties.amount: \
             unknown keyword 'min'"
        )
        .await,
        "the pre-run gate: {:?}",
        seen(&tap)
    );
}

/// Java parity (`GraphSpanPropagationTest.suspendResumeStoreCallsChainToTheirSkillSpans`):
/// the pluggable store function's span chains onto the suspend/resume SKILL
/// span (the observable topology the ratified task-scoped-trace asymmetry is
/// conditioned on), and a completed resumed run has NO graph.suspend span
/// (no-re-execution is visible in trace topology).
async fn suspend_resume_store_calls_chain_to_their_skill_spans(platform: &Platform) {
    #[derive(Clone)]
    struct SpanCapture {
        records: Arc<Mutex<Vec<serde_json::Value>>>,
    }
    #[async_trait]
    impl ComposableFunction for SpanCapture {
        async fn handle_event(
            &self,
            _headers: HashMap<String, String>,
            input: EventEnvelope,
            _instance: usize,
        ) -> Result<EventEnvelope, AppError> {
            let record: serde_json::Value = input.body_as()?;
            self.records.lock().expect("spans").push(record);
            EventEnvelope::new().set_body("ok")
        }
    }
    let records = Arc::new(Mutex::new(Vec::<serde_json::Value>::new()));
    platform
        .register(
            "distributed.trace.forwarder",
            Arc::new(SpanCapture {
                records: records.clone(),
            }),
            1,
        )
        .expect("register span capture");

    #[derive(Debug, Clone)]
    struct Span {
        service: String,
        span_id: String,
        parent: String,
        from: String,
    }
    async fn run_and_collect(
        platform: &Platform,
        records: &Arc<Mutex<Vec<serde_json::Value>>>,
        cid: &str,
    ) -> Vec<Span> {
        let trace_id = trace::new_trace_id();
        let dataset = serde_json::json!({
            "body": {},
            "header": {},
            "path_parameter": {"graph_id": "unit-test-suspend-1"},
            "method": "POST",
        });
        let reply = FlowExecutor::request(
            platform,
            "graph-executor",
            event_script::conversions::from_json(&dataset),
            cid,
            Duration::from_secs(8),
            Some((&trace_id, "TEST /graph/span")),
        )
        .await
        .expect("span run reply");
        assert_eq!(200, reply.status(), "span run: {:?}", reply.body());
        // telemetry is emitted asynchronously after the reply — poll until
        // this trace's store span arrived (bounded)
        for _ in 0..50 {
            let spans: Vec<Span> = records
                .lock()
                .expect("spans")
                .iter()
                .filter_map(|r| {
                    let t = r.get("trace")?;
                    if t.get("id")?.as_str()? != trace_id {
                        return None;
                    }
                    Some(Span {
                        service: t.get("service")?.as_str()?.to_string(),
                        span_id: t.get("span_id")?.as_str().unwrap_or_default().to_string(),
                        parent: t
                            .get("parent_span_id")
                            .and_then(|p| p.as_str())
                            .unwrap_or_default()
                            .to_string(),
                        from: t
                            .get("from")
                            .and_then(|f| f.as_str())
                            .unwrap_or_default()
                            .to_string(),
                    })
                })
                .collect();
            if spans.iter().any(|s| s.service == "v1.file.state.store")
                && spans.iter().any(|s| s.service == "task.executor")
            {
                return spans;
            }
            tokio::time::sleep(Duration::from_millis(50)).await;
        }
        panic!("span records for trace {trace_id} did not arrive");
    }
    fn find<'a>(spans: &'a [Span], service: &str, from: &str) -> &'a Span {
        spans
            .iter()
            .find(|s| s.service == service && s.from == from)
            .unwrap_or_else(|| panic!("span {service} from {from} not found: {spans:?}"))
    }

    let cid = "wf-suspend-span-008";
    // run 1: fresh transaction - retrieve (miss), then suspend + persist
    let run1 = run_and_collect(platform, &records, cid).await;
    let resume1 = find(&run1, "graph.resume", "graph.executor");
    let suspend = find(&run1, "graph.suspend", "graph.executor");
    let retrieve1 = find(&run1, "v1.file.state.store", "graph.resume");
    let persist = find(&run1, "v1.file.state.store", "graph.suspend");
    assert_eq!(
        resume1.span_id, retrieve1.parent,
        "the retrieve call must chain to graph.resume"
    );
    assert_eq!(
        suspend.span_id, persist.parent,
        "the persist call must chain to graph.suspend"
    );
    // run 2: restore and continue - the retrieve chains to the new resume
    // span and the suspension point is not re-executed, so no suspend span
    let run2 = run_and_collect(platform, &records, cid).await;
    let resume2 = find(&run2, "graph.resume", "graph.executor");
    let retrieve2 = find(&run2, "v1.file.state.store", "graph.resume");
    assert_eq!(
        resume2.span_id, retrieve2.parent,
        "the restore call must chain to graph.resume"
    );
    assert!(
        run2.iter().all(|s| s.service != "graph.suspend"),
        "a resumed run that completes must not suspend again: {run2:?}"
    );
}

/// Java parity (`CompanionSyncTest`, commit f2107126): the `instantiate
/// graph` command is the dry-run's edge — like the REST edge, it guarantees
/// a business correlation ID, auto-created with a reminder when the initial
/// data mapping did not supply one, and honored silently when it did.
/// A graph model imported from a file (REST `POST /api/graph/import/{id}`) travels like
/// a command: a subscriber's import reaches the primary and comes back as every member's
/// draft, each console confirming; the validator refuses a foreign section, a non-list
/// `nodes` and a node without alias; connections are optional; an unknown session is
/// refused at the REST edge.
async fn graph_import_loads_every_member_draft(platform: &Platform) {
    let po = PostOffice::new(platform);
    let (sid_a, in_a, out_a) = ("ws-770092-1", "ws.770092.1.in", "ws.770092.1.out");
    let (sid_b, in_b, out_b) = ("ws-770093-1", "ws.770093.1.in", "ws.770093.1.out");
    let tap_a = Arc::new(Mutex::new(Vec::<String>::new()));
    let tap_b = Arc::new(Mutex::new(Vec::<String>::new()));
    platform
        .register(
            out_a,
            Arc::new(OutTap {
                seen: tap_a.clone(),
            }),
            1,
        )
        .expect("register out tap A");
    platform
        .register(
            out_b,
            Arc::new(OutTap {
                seen: tap_b.clone(),
            }),
            1,
        )
        .expect("register out tap B");
    for in_route in [in_a, in_b] {
        open_session(&po, in_route).await;
    }
    for sid in [sid_a, sid_b] {
        for _ in 0..50 {
            if knowledge_graph::commands::has_session(sid) {
                break;
            }
            tokio::time::sleep(Duration::from_millis(20)).await;
        }
        assert!(
            knowledge_graph::commands::has_session(sid),
            "session {sid} open"
        );
    }
    async fn wait_for(tap: &Arc<Mutex<Vec<String>>>, needle: &str) -> bool {
        for _ in 0..150 {
            if tap.lock().expect("tap").iter().any(|l| l.contains(needle)) {
                return true;
            }
            tokio::time::sleep(Duration::from_millis(20)).await;
        }
        false
    }
    fn seen(tap: &Arc<Mutex<Vec<String>>>) -> Vec<String> {
        tap.lock().expect("tap").clone()
    }
    fn aliases(graph: &rmpv::Value) -> Vec<String> {
        let rmpv::Value::Map(entries) = graph else {
            return vec![];
        };
        let nodes = entries
            .iter()
            .find(|(k, _)| k.as_str() == Some("nodes"))
            .map(|(_, v)| v);
        let Some(rmpv::Value::Array(nodes)) = nodes else {
            return vec![];
        };
        nodes
            .iter()
            .filter_map(|n| match n {
                rmpv::Value::Map(fields) => fields
                    .iter()
                    .find(|(k, _)| k.as_str() == Some("alias"))
                    .and_then(|(_, v)| v.as_str())
                    .map(str::to_string),
                _ => None,
            })
            .collect()
    }
    const IMPORTED: &str = "Graph model imported as draft";

    // B subscribes to A, so the two sessions share one draft
    po.send(
        EventEnvelope::new()
            .set_to("graph.command.singleton")
            .set_raw_body(rmpv::Value::Map(vec![
                (rmpv::Value::from("type"), rmpv::Value::from("command")),
                (rmpv::Value::from("in"), rmpv::Value::from(in_b)),
                (rmpv::Value::from("out"), rmpv::Value::from(out_b)),
                (
                    rmpv::Value::from("message"),
                    rmpv::Value::from(format!("session subscribe {sid_a}")),
                ),
            ])),
    )
    .await
    .expect("subscribe dispatched");
    assert!(
        wait_for(&tap_b, &format!("Subscribed to {sid_a}")).await,
        "B subscribed to A: {:?}",
        seen(&tap_b)
    );

    // the subscriber imports: forwarded to the primary, imported there and replayed into
    // every subscriber's draft, each member's console confirming it
    let model = event_script::conversions::from_json(&serde_json::json!({
        "nodes": [
            {"alias": "root", "types": ["Root"], "properties": {"name": "imported-graph"}},
            {"alias": "end", "types": ["End"], "properties": {}}
        ],
        "connections": [
            {"source": "root", "target": "end",
             "relations": [{"type": "finish", "properties": {}}]}
        ]
    }));
    assert!(knowledge_graph::commands::validate_graph_model(&model).is_ok());
    assert!(knowledge_graph::commands::import_content(platform, sid_b, model.clone()).await);
    assert!(
        wait_for(&tap_a, IMPORTED).await,
        "A imported: {:?}",
        seen(&tap_a)
    );
    assert!(
        wait_for(&tap_b, IMPORTED).await,
        "B imported: {:?}",
        seen(&tap_b)
    );
    for sid in [sid_a, sid_b] {
        let graph = knowledge_graph::commands::download_graph(sid).expect("live graph");
        assert_eq!(
            aliases(&graph),
            vec!["end", "root"],
            "{sid} holds the imported draft"
        );
    }

    // the validator: a foreign section, a non-list nodes and a node without alias
    let extra = event_script::conversions::from_json(
        &serde_json::json!({"nodes": [], "metadata": {"author": "x"}}),
    );
    let err = knowledge_graph::commands::validate_graph_model(&extra)
        .expect_err("a foreign section is refused");
    assert!(err.contains("metadata"), "{err}");
    let not_list = event_script::conversions::from_json(&serde_json::json!({"nodes": "root"}));
    assert!(knowledge_graph::commands::validate_graph_model(&not_list).is_err());
    let no_alias =
        event_script::conversions::from_json(&serde_json::json!({"nodes": [{"types": ["Root"]}]}));
    let err = knowledge_graph::commands::validate_graph_model(&no_alias)
        .expect_err("a node needs its alias");
    assert!(err.contains("missing alias"), "{err}");

    // connections are optional: a work in progress imports, and reaches the subscriber too
    let wip = event_script::conversions::from_json(&serde_json::json!({
        "nodes": [{"alias": "root", "types": ["Root"], "properties": {}}]
    }));
    assert!(knowledge_graph::commands::validate_graph_model(&wip).is_ok());
    tap_b.lock().expect("tap").clear();
    assert!(knowledge_graph::commands::import_content(platform, sid_a, wip).await);
    assert!(
        wait_for(&tap_b, IMPORTED).await,
        "B follows the primary's import: {:?}",
        seen(&tap_b)
    );
    let graph_b = knowledge_graph::commands::download_graph(sid_b).expect("live graph");
    assert_eq!(aliases(&graph_b), vec!["root"]);

    // an unknown session is refused at the REST edge
    assert!(!knowledge_graph::commands::import_content(platform, "ws-000000-0", model).await);
}

async fn companion_sync_instantiate_creates_model_cid(platform: &Platform) {
    let po = PostOffice::new(platform);
    let sid = "ws-770012-4";
    let in_route = "ws.770012.4.in";
    open_session(&po, in_route).await;
    for _ in 0..50 {
        if knowledge_graph::commands::has_session(sid) {
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    assert!(knowledge_graph::commands::has_session(sid), "session open");

    async fn sync_cmd(platform: &Platform, sid: &str, command: &str) -> serde_json::Value {
        let event = EventEnvelope::new().set_raw_body(rmpv::Value::Map(vec![
            (
                rmpv::Value::from("parameters"),
                rmpv::Value::Map(vec![(
                    rmpv::Value::from("path"),
                    rmpv::Value::Map(vec![(rmpv::Value::from("id"), rmpv::Value::from(sid))]),
                )]),
            ),
            (rmpv::Value::from("body"), rmpv::Value::from(command)),
            (rmpv::Value::from("method"), rmpv::Value::from("POST")),
        ]));
        let resp = knowledge_graph::rest::post_companion_command_sync(platform, event)
            .await
            .expect("sync endpoint returns Ok");
        let json = event_script::conversions::to_json_string(resp.body());
        serde_json::from_str(&json).expect("response body is JSON")
    }
    fn output_lines(reply: &serde_json::Value) -> Vec<String> {
        reply["output"]
            .as_array()
            .map(|a| {
                a.iter()
                    .map(|v| v.as_str().unwrap_or_default().to_string())
                    .collect()
            })
            .unwrap_or_default()
    }

    sync_cmd(platform, sid, "create node root\nwith type Root").await;
    sync_cmd(platform, sid, "create node end\nwith type End").await;
    sync_cmd(
        platform,
        sid,
        "create node mapper\nwith type mapper\nwith properties\nskill=graph.data.mapper\nmapping[]=input.body.id -> output.body",
    )
    .await;
    sync_cmd(platform, sid, "connect root to mapper with first").await;
    sync_cmd(platform, sid, "connect mapper to end with second").await;
    // no model.cid mapping: the edge auto-creates one with a reminder
    let instantiated = sync_cmd(
        platform,
        sid,
        "instantiate graph\ntext(hello world) -> input.body.id",
    )
    .await;
    assert_eq!(
        serde_json::json!(true),
        instantiated["ok"],
        "instantiate -> ok:true: {instantiated}"
    );
    let init_output = output_lines(&instantiated);
    assert!(
        init_output.iter().any(|l| l
            .starts_with("No business correlation ID given - this dry-run created model.cid = ")),
        "the dry-run edge must auto-create model.cid with a reminder: {init_output:?}"
    );
    // an explicitly mapped model.cid is honored without the reminder
    let with_cid = sync_cmd(
        platform,
        sid,
        "instantiate graph\ntext(hello world) -> input.body.id\ntext(dry-run-77) -> model.cid",
    )
    .await;
    assert_eq!(
        serde_json::json!(true),
        with_cid["ok"],
        "instantiate with cid -> ok:true: {with_cid}"
    );
    let with_cid_output = output_lines(&with_cid);
    assert!(
        with_cid_output
            .iter()
            .all(|l| !l.contains("created model.cid")),
        "a supplied model.cid must be honored without the reminder: {with_cid_output:?}"
    );
}
