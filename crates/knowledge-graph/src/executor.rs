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

//! The graph runtime — Rust port of `GraphExecutor` (`graph.executor`, a
//! zero-tracing event interceptor). Invoked through the `graph-executor`
//! event-script flow: a plain correlation id starts a traversal from the
//! root node; a composite `{flowInstanceId}@{nodeName}` correlation id is a
//! skill callback that decides the next hop (`next`, a node name to jump to,
//! or `.sink` to stop a branch). Loop protection aborts a node that executes
//! too frequently within `graph.max.loop.interval`.
//!
//! `graph.js` is RETIRED (maintainer decision, 2026-07-17): an embedded
//! interpreter running arbitrary user-supplied code is an attack surface the
//! Rust engine does not reproduce. A graph carrying `skill: graph.js` fails
//! with an explicit message pointing at `graph.math` / `graph.task`.

use std::collections::HashMap;
use std::future::Future;
use std::pin::Pin;
use std::sync::Arc;
use std::sync::OnceLock;

use event_script::conversions::display;
use event_script::mlm::MultiLevelMap;
use platform_core::graph::SimpleNode;
use platform_core::{AppConfigReader, AppError, EventEnvelope, Platform, PostOffice};
use rmpv::Value;

use crate::common::{
    self, get_error_map, initialize_with_node_properties, invalid, EXCEPTION, EXECUTE, IN, NODE,
    OUTPUT_BODY_NAMESPACE, OUTPUT_HEADER_NAMESPACE, SINK, SKILL, TYPE,
};
use crate::graphs;
use crate::model::{self, GraphInstance};
use crate::progress::{ReturnChannel, ReturnPaths, RETURN_PATH_ROUTES, X_RETURN_PATH};

pub const ROUTE: &str = "graph.executor";
pub const HOUSEKEEPER_ROUTE: &str = "graph.housekeeper";
const INSTANCE: &str = "instance";
const GRAPH: &str = "graph";
const NEXT: &str = "next";
pub(crate) const RETIRED_JS_MESSAGE: &str =
    "Skill graph.js is retired for security reasons - use graph.math or graph.task instead";

fn is_dev_env() -> bool {
    static DEV: OnceLock<bool> = OnceLock::new();
    *DEV.get_or_init(|| AppConfigReader::get_instance().get_property_or("app.env", "dev") == "dev")
}

/// Stepwise traversal logging (field request 2026-09-09): the same trail the
/// dry-run GraphTraveler narrates to the Playground console, as INFO
/// structured records so OTel dashboards can join app logs with exported
/// spans. On by default; DevOps can override the runtime parameter
/// (`graph.traversal.log=false`) to reduce log noise. Java parity:
/// `GraphExecutor.traversalLog`.
fn traversal_log() -> bool {
    static TRAVERSAL_LOG: OnceLock<bool> = OnceLock::new();
    *TRAVERSAL_LOG.get_or_init(|| {
        AppConfigReader::get_instance().get_property_or("graph.traversal.log", "true") == "true"
    })
}

/// A traversal log record, logged as a JSON object (the telemetry-stream
/// precedent) so the json and compact formats embed it as a nested structure
/// that log-analytics dashboards (Dynatrace, Splunk, ...) index as
/// key-values; the text format prints the compact JSON string. Keys: `id` =
/// the correlation label (the run's trace id, falling back to the flow
/// instance id), `text` = the traveler-style message, `graph` = the graph id.
/// The executor runs zero-traced (the trace is captured once from the
/// initiating event, not re-spanned per node), so the app-log-context block
/// never accompanies these lines — the record's `id` key is the correlation
/// surface. Java parity: `GraphExecutor.traversalRecord`.
fn traversal_record(text: String, graph_id: &str, correlation_label: String) -> serde_json::Value {
    serde_json::json!({
        "id": correlation_label,
        "text": text,
        "graph": graph_id,
    })
}

/// The interceptor body (Java `handleEvent`).
pub async fn handle(
    platform: &Platform,
    headers: HashMap<String, String>,
    event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    let po = PostOffice::new(platform);
    if let Some(cid) = event.correlation_id() {
        if cid.contains('@') {
            handle_skill_response(platform, &po, &event).await;
        } else if event.reply_to().is_some() {
            execute_graph(platform, &po, &headers, &event).await;
        }
    }
    EventEnvelope::new().set_body("ignored")
}

async fn execute_graph(
    platform: &Platform,
    po: &PostOffice,
    headers: &HashMap<String, String>,
    event: &EventEnvelope,
) {
    // the span that triggered this graph is the parent span for the graph's
    // first node, establishing telemetry lineage into the graph
    let parent_span = event.span_id().map(str::to_string);
    // the traversal log labels each line with the run's trace id (fallback:
    // flow instance id when tracing is off) - capture it once at the start
    let trace_id = event.trace_id().map(str::to_string);
    let reply_to = event.reply_to().unwrap_or_default().to_string();
    let cid = event.correlation_id().unwrap_or_default().to_string();
    let channel = open_channel(headers);
    let outcome = start_traversal(
        platform,
        po,
        headers,
        &reply_to,
        &cid,
        &trace_id,
        &parent_span,
        &channel,
    )
    .await;
    if let Err(e) = outcome {
        let mut error = EventEnvelope::new()
            .set_to(&reply_to)
            .set_status(e.status())
            .set_raw_body(Value::from(e.message()))
            .set_correlation_id(&cid);
        if let Some(span) = &parent_span {
            error = error.set_span_id(span);
        }
        if let Some(channel) = &channel {
            channel.finish(&error).await;
            channel.close().await;
        }
        let _ = po.send(error).await;
    }
}

/// The way back to a caller that watches the run (RFC-0011 section 8.4; Java
/// `GraphExecutor.openChannel`), decided by the entry: a WebSocket session
/// names itself; a REST request with `stream: true` replies through its own
/// lane; a plain REST request takes the final result alone, so an inbound HTTP
/// `x-return-path` has no effect; any other entry may name a return route in
/// its `x-return-path` header, which the application must declare in
/// `return.path.routes` (or which is the relay of a parent run, for a
/// synchronous subgraph). None when nobody watches the run.
fn open_channel(headers: &HashMap<String, String>) -> Option<Arc<ReturnChannel>> {
    let flow_instance = event_script::flows::get_flow_instance(headers.get(INSTANCE)?)?;
    let graph_id = headers.get(GRAPH)?;
    let input = flow_instance
        .dataset
        .lock()
        .expect("flow dataset")
        .get_element("input");
    let channel = channel_for(&flow_instance, graph_id, input.as_ref())?;
    channel.set_cid(&flow_instance.business_correlation_id);
    Some(channel)
}

fn channel_for(
    flow_instance: &event_script::instance::FlowInstance,
    graph_id: &str,
    input: Option<&Value>,
) -> Option<Arc<ReturnChannel>> {
    if let Some(socket) = ReturnChannel::take_socket(&flow_instance.internal_correlation_id) {
        return Some(ReturnChannel::socket(&socket, &flow_instance.id, graph_id));
    }
    if let Some(reply_to) = &flow_instance.reply_to {
        let route = match reply_to.find('@') {
            Some(at) if at > 0 => &reply_to[..at],
            _ => reply_to.as_str(),
        };
        let lane_prefix = format!(
            "{}.",
            platform_core::automation::ASYNC_HTTP_RESPONSE_STREAM_POOL
        );
        if route.starts_with(&lane_prefix) {
            return Some(ReturnChannel::stream(
                reply_to,
                &flow_instance.internal_correlation_id,
                &flow_instance.id,
                graph_id,
                flow_instance.ttl_ms(),
            ));
        }
        if route == platform_core::automation::ASYNC_HTTP_RESPONSE {
            return None;
        }
    }
    let return_path = return_path_header(input)?;
    if ReturnChannel::is_live_relay(&return_path)
        || ReturnPaths::get_instance().is_declared(&return_path)
    {
        return Some(ReturnChannel::event(
            &return_path,
            &flow_instance.id,
            graph_id,
        ));
    }
    log::warn!(
        "Graph {graph_id} ignores x-return-path '{return_path}' - it is not declared in \
         {RETURN_PATH_ROUTES}, so the run sends no progress"
    );
    None
}

/// The run's `x-return-path` header, matched without regard to case (Java
/// `GraphExecutor.returnPathHeader`).
fn return_path_header(input: Option<&Value>) -> Option<String> {
    let Some(Value::Map(entries)) = input else {
        return None;
    };
    let (_, header) = entries
        .iter()
        .find(|(k, _)| k.as_str() == Some(common::HEADER))?;
    let Value::Map(header) = header else {
        return None;
    };
    header.iter().find_map(|(key, value)| {
        if !display(key).eq_ignore_ascii_case(X_RETURN_PATH) || value.is_nil() {
            return None;
        }
        let text = display(value);
        if text.trim().is_empty() {
            None
        } else {
            Some(common::java_trim(&text).to_string())
        }
    })
}

/// Answer the run's caller: the terminal event to a watching caller first,
/// then the response (Java `GraphExecutor.reply`).
async fn reply(po: &PostOffice, instance: &Arc<GraphInstance>, response: EventEnvelope) {
    if let Some(channel) = instance.get_return_channel() {
        channel.finish(&response).await;
    }
    let _ = po.send(response).await;
    instance.set_complete();
}

/// The engine's progress event for a node that carries a `progress` property:
/// `node.start`, with the property's text as its message (Java
/// `GraphExecutor.announce`).
async fn announce(instance: &Arc<GraphInstance>, node: &SimpleNode) {
    if let Some(channel) = instance.get_return_channel() {
        if let Some(text) = common::progress_text(node) {
            channel.node_start(node.get_alias(), &text).await;
        }
    }
}

#[allow(clippy::too_many_arguments)]
async fn start_traversal(
    platform: &Platform,
    po: &PostOffice,
    headers: &HashMap<String, String>,
    reply_to: &str,
    cid: &str,
    trace_id: &Option<String>,
    parent_span: &Option<String>,
    channel: &Option<Arc<ReturnChannel>>,
) -> Result<(), AppError> {
    let instance = create_instance(headers, reply_to, cid)?;
    instance.set_return_channel(channel.clone());
    if let Some(trace) = trace_id {
        instance.set_trace_id(trace);
    }
    begin_traversal(platform, po, &instance, parent_span).await
}

fn create_instance(
    headers: &HashMap<String, String>,
    reply_to: &str,
    cid: &str,
) -> Result<Arc<GraphInstance>, AppError> {
    let flow_instance_id = headers
        .get(INSTANCE)
        .ok_or_else(|| invalid("Missing instance ID in header"))?;
    let graph_id = headers
        .get(GRAPH)
        .ok_or_else(|| invalid("Missing graph ID in header"))?;
    let flow_instance = event_script::flows::get_flow_instance(flow_instance_id)
        .ok_or_else(|| invalid(format!("Invalid flow instance {flow_instance_id}")))?;
    // the housekeeper clears this graph instance when the flow ends
    flow_instance.set_end_flow_listeners(&[HOUSEKEEPER_ROUTE]);
    // a registry hit is a validated, non-empty model - the gate guarantees it
    let model = get_graph_model(graph_id)?;
    // a private subgraph of a hot-deployed set runs only from a graph of its own set (RFC-0017 D15)
    if crate::hot_deployment::is_private_subgraph(graph_id) {
        let parent = {
            let flow_dataset = flow_instance.dataset.lock().expect("flow dataset");
            flow_dataset
                .get_element(&format!("input.{}", crate::extension::PARENT_GRAPH))
                .map(|v| display(&v))
        };
        if !same_set(parent.as_deref(), graph_id) {
            return Err(AppError::new(404, format!("{graph_id} not found")));
        }
    }
    let instance = Arc::new(GraphInstance::new(graph_id));
    instance.set_flow_instance_id(flow_instance_id);
    instance.set_correlation_id(cid);
    instance.set_reply_to(reply_to);
    instance
        .graph
        .import_graph(&model)
        .map_err(|e| invalid(e.message()))?;
    model::add_instance(flow_instance_id, instance.clone());
    // seed the graph state machine with copies of the flow's input and model
    {
        let flow_dataset = flow_instance.dataset.lock().expect("flow dataset");
        let input_copy = flow_dataset.get_element("input").unwrap_or(Value::Nil);
        let model_copy = flow_dataset.get_element("model").unwrap_or(Value::Nil);
        drop(flow_dataset);
        let mut state = instance.state.lock().expect("graph state machine");
        state.set_element("input", input_copy).map_err(invalid)?;
        state.set_element("model", model_copy).map_err(invalid)?;
        lift_iteration_index(&mut state)?;
    }
    initialize_with_node_properties(&instance)?;
    Ok(instance)
}

/// Promote a `for_each` iteration index from the invocation headers into the
/// reserved `model.iteration_index` (Java `GraphExecutor.liftIterationIndex`).
///
/// It arrives in the header map because that is the only channel a parent
/// graph controls that reaches here without touching the application-owned
/// `graph-executor` flow file - adding a mapping there would silently do
/// nothing for every already-deployed application. Promoting it to the model
/// gives the suspend/resume skills one place to read, alongside `model.cid`.
///
/// Absent for an ordinary invocation, which is exactly what keeps a single
/// delegation's store key unchanged and pre-upgrade records reachable.
fn lift_iteration_index(state: &mut MultiLevelMap) -> Result<(), AppError> {
    let header_path = format!(
        "input.{}.{}",
        common::HEADER,
        common::ITERATION_INDEX_HEADER
    );
    if let Some(value) = state.get_element(&header_path) {
        let text = display(&value);
        // trimmed like the cid (Java-exact): the index is a store-key segment
        let index = common::java_trim(&text);
        if !index.is_empty() {
            state
                .set_element(
                    &format!("{}{}", common::MODEL_NAMESPACE, common::ITERATION_INDEX),
                    Value::from(index),
                )
                .map_err(invalid)?;
        }
    }
    Ok(())
}

async fn begin_traversal(
    platform: &Platform,
    po: &PostOffice,
    instance: &Arc<GraphInstance>,
    parent_span: &Option<String>,
) -> Result<(), AppError> {
    // a compiled model is guaranteed to have root and end nodes (the CompileGraph
    // quality gate is the only door to deployed execution) - no per-request
    // structural re-validation; the dry-run walker keeps its own checks because
    // playground drafts never pass the gate
    let root = instance
        .graph
        .get_root_node()
        .ok_or_else(|| invalid("Root node does not exist"))?;
    // a root with a 'schema' property turns input validation on as the first step at the root
    common::arm_input_validation(instance, &root);
    walk(platform, po, instance, root, None, parent_span.clone()).await
}

/// Run the assumed validation step at the root and apply its outcome the way
/// a failing task node's is applied: no handler, the run aborts with the
/// validator's status and its error map; a root `exception=` handler, the
/// generic exception context is staged and the handler takes over (the root's
/// own skill is skipped). The traveler keeps identical semantics. (Java
/// `GraphExecutor.inputValidated`.)
///
/// Returns true when the input passed and the walk may continue.
async fn input_validated(
    platform: &Platform,
    po: &PostOffice,
    instance: &Arc<GraphInstance>,
    root: &Arc<SimpleNode>,
    parent_span: &Option<String>,
) -> bool {
    let started = std::time::Instant::now();
    let Some(status) = common::validate_input(platform, po, instance, root, parent_span).await
    else {
        if traversal_log() {
            log::info!(
                "{}",
                traversal_record(
                    format!(
                        "Input validated by {} in {} ms",
                        common::schema_validator_route(),
                        started.elapsed().as_millis()
                    ),
                    &instance.graph_id,
                    instance.correlation_label()
                )
            );
        }
        return true;
    };
    let node_name = root.get_alias();
    match root.get_property(EXCEPTION) {
        None => {
            let error_map = {
                let state = instance.state.lock().expect("graph state machine");
                get_error_map(
                    state.get_element(&format!("{node_name}.{}", common::ERROR)),
                    state.get_element(&format!("{node_name}.{}", common::TARGET)),
                )
            };
            let message = match &error_map {
                Value::Map(entries) => entries
                    .iter()
                    .find(|(k, _)| display(k) == "message")
                    .map(|(_, v)| display(v))
                    .unwrap_or_default(),
                other => display(other),
            };
            let mut event = EventEnvelope::new()
                .set_to(&instance.get_reply_to())
                .set_correlation_id(&instance.get_correlation_id())
                .set_raw_body(error_map)
                .set_status(status);
            if let Some(span) = parent_span {
                event = event.set_span_id(span);
            }
            reply(po, instance, event).await;
            log_aborted(
                instance,
                &abort_reason(status, &Value::from(message.as_str())),
            );
        }
        Some(handler) => {
            {
                let mut state = instance.state.lock().expect("graph state machine");
                common::stage_error_context(&mut state, node_name);
            }
            next_or_jump(
                platform,
                po,
                instance,
                root.clone(),
                &display(&handler),
                parent_span,
            )
            .await;
        }
    }
    false
}

async fn handle_skill_response(platform: &Platform, po: &PostOffice, response: &EventEnvelope) {
    let composite_id = response.correlation_id().unwrap_or_default();
    let Some(at) = composite_id.find('@') else {
        return;
    };
    let flow_instance_id = &composite_id[..at];
    let node_name = &composite_id[at + 1..];
    let Some(instance) = model::get_instance(flow_instance_id) else {
        return;
    };
    if event_script::flows::get_flow_instance(flow_instance_id).is_none() {
        return;
    }
    // the completed node's own span (stamped on its reply by the worker) is
    // the parent span for whatever this callback dispatches next
    let parent_span = response.span_id().map(str::to_string);
    let target = {
        let state = instance.state.lock().expect("graph state machine");
        state.get_element(&format!("{node_name}.{}", common::TARGET))
    };
    // unrecoverable error from the node itself
    if response.has_error() {
        if target.is_some() {
            let mut state = instance.state.lock().expect("graph state machine");
            let error_map = get_error_map(state.get_element(OUTPUT_BODY_NAMESPACE), target);
            let _ = state.set_element(OUTPUT_BODY_NAMESPACE, error_map);
        }
        handle_error_response(po, &instance, response, &parent_span).await;
        return;
    }
    let node = match instance.graph.find_node_by_alias(node_name) {
        Ok(Some(node)) => node,
        _ => {
            send_error(
                po,
                &instance,
                &format!("{}{node_name}{}", common::NODE_NAME, common::NOT_FOUND),
                &parent_span,
            )
            .await;
            return;
        }
    };
    check_frequency(po, &instance, node_name, &parent_span).await;
    if traversal_log() {
        // {:?} — Java Float.toString always keeps the decimal point
        // ("3.0 ms"), the repo's float-parity rule
        let spent = response.exec_time().unwrap_or(0.0);
        let skill_name = node
            .get_property(SKILL)
            .map(|v| display(&v))
            .unwrap_or_else(|| "null".to_string());
        log::info!(
            "{}",
            traversal_record(
                format!("Executed {node_name} with skill {skill_name} in {spent:?} ms"),
                &instance.graph_id,
                instance.correlation_label()
            )
        );
    }
    // a skill can set status and error in its node properties instead of
    // failing (e.g. an HTTP status >= 400 from the API fetcher)
    let (process_status, result_error) = {
        let state = instance.state.lock().expect("graph state machine");
        (
            state.get_element(&format!("{node_name}.{}", common::STATUS)),
            state.get_element(&format!("{node_name}.{}", common::ERROR)),
        )
    };
    let error_handler = node.get_property(EXCEPTION);
    // mark the skill complete only when it did NOT fail (status + error set,
    // e.g. an exception-routed fetcher): a join barrier counts skill_run, so
    // a failed branch must not satisfy the barrier while it retries.
    // GraphTraveler (dry-run) keeps identical semantics.
    if !matches!(
        (&process_status, &result_error),
        (Some(Value::Integer(_)), Some(_))
    ) {
        instance
            .skill_run
            .lock()
            .expect("skill run")
            .insert(node_name.to_string(), true);
        if error_handler.is_some() {
            // a retried error.source succeeded - mark the exception context resolved
            let mut state = instance.state.lock().expect("graph state machine");
            common::resolve_error_context(&mut state, node_name);
        }
    }
    if let (Some(Value::Integer(rc)), Some(error), None) =
        (&process_status, &result_error, &error_handler)
    {
        let error_map = get_error_map(Some(error.clone()), target);
        let mut event = EventEnvelope::new()
            .set_to(&instance.get_reply_to())
            .set_correlation_id(&instance.get_correlation_id())
            .set_raw_body(error_map)
            .set_status(rc.as_i64().unwrap_or(500) as i32);
        if let Some(span) = &parent_span {
            event = event.set_span_id(span);
        }
        reply(po, &instance, event).await;
    } else if !instance.is_complete() {
        if matches!(
            (&process_status, &result_error),
            (Some(Value::Integer(_)), Some(_))
        ) {
            // the node failed and routed to its exception= handler ('next' is the
            // handler's alias): stage the generic exception context so one handler
            // can serve any node. GraphTraveler keeps identical semantics.
            let mut state = instance.state.lock().expect("graph state machine");
            common::stage_error_context(&mut state, node_name);
        }
        let next = display(response.body());
        decide_next(platform, po, &instance, node, &next, &parent_span).await;
    }
}

async fn check_frequency(
    po: &PostOffice,
    instance: &Arc<GraphInstance>,
    node_name: &str,
    parent_span: &Option<String>,
) {
    let now = jiff::Timestamp::now().as_millisecond();
    let (total, last) = {
        let mut hits = instance.hits.lock().expect("visit counters");
        let entry = hits.entry(node_name.to_string()).or_default();
        if now - entry.last_visit > common::loop_interval() {
            entry.last_visit = now;
            entry.hits = 0;
        }
        entry.hits += 1;
        (entry.hits, entry.last_visit)
    };
    if total > common::high_frequency() {
        log::error!(
            "Looping detected - {} hits in {} ms for {} in {}",
            total,
            now - last,
            node_name,
            instance.graph_id
        );
        let response = EventEnvelope::new()
            .set_raw_body(Value::from(format!(
                "Node {node_name} executed too frequently"
            )))
            .set_status(400);
        handle_error_response(po, instance, &response, parent_span).await;
    }
}

async fn decide_next(
    platform: &Platform,
    po: &PostOffice,
    instance: &Arc<GraphInstance>,
    node: Arc<SimpleNode>,
    next: &str,
    parent_span: &Option<String>,
) {
    let is_end = instance
        .graph
        .get_end_node()
        .map(|end| end.get_id() == node.get_id())
        .unwrap_or(false);
    if is_end {
        execution_complete(po, instance, parent_span).await;
    } else {
        next_or_jump(platform, po, instance, node, next, parent_span).await;
    }
}

/// Traverse to a node once (join nodes are exempt from the seen check).
/// Boxed for async recursion.
fn walk<'a>(
    platform: &'a Platform,
    po: &'a PostOffice,
    instance: &'a Arc<GraphInstance>,
    node: Arc<SimpleNode>,
    from: Option<String>,
    parent_span: Option<String>,
) -> Pin<Box<dyn Future<Output = Result<(), AppError>> + Send + 'a>> {
    Box::pin(async move {
        if instance.is_complete() {
            return Ok(());
        }
        let node_name = node.get_alias().to_string();
        let skill = node.get_property(SKILL).map(|v| display(&v));
        // atomic mark-and-test under ONE lock acquisition: concurrent
        // branches converging on the same non-join node must not dispatch it
        // twice (a join always evaluates — its barrier logic owns the dedup)
        let is_join = skill.as_deref() == Some(crate::skills::JOIN_ROUTE);
        // Java putIfAbsent parity: never OVERWRITE an existing value — a
        // join's barrier writes `false` here (its truth), and an overwriting
        // insert would transiently flip it to `true`, which a concurrently
        // evaluating chained downstream join reads as "upstream join FIRED"
        let seen = {
            let mut marks = instance.node_seen.lock().expect("node seen");
            let seen = marks.contains_key(&node_name);
            if !seen {
                marks.insert(node_name, true);
            }
            seen
        };
        if is_join || !seen {
            if traversal_log() {
                log::info!(
                    "{}",
                    traversal_record(
                        format!("Walk to {}", node.get_alias()),
                        &instance.graph_id,
                        instance.correlation_label()
                    )
                );
            }
            announce(instance, &node).await;
            walk_to(platform, po, skill, instance, node, from, parent_span).await?;
        }
        Ok(())
    })
}

async fn walk_to(
    platform: &Platform,
    po: &PostOffice,
    skill: Option<String>,
    instance: &Arc<GraphInstance>,
    node: Arc<SimpleNode>,
    from: Option<String>,
    parent_span: Option<String>,
) -> Result<(), AppError> {
    // the assumed step of a graph with a contract (RFC-0007): validate the input at the
    // root before the root's own skill, or anything else, runs - a failed validation ends here
    if instance.take_pending_input_validation()
        && !input_validated(platform, po, instance, &node, &parent_span).await
    {
        return Ok(());
    }
    let is_end = instance
        .graph
        .get_end_node()
        .map(|end| end.get_id() == node.get_id())
        .unwrap_or(false);
    match skill {
        Some(skill) => {
            execute_skill(platform, po, &skill, instance, &node, &from, &parent_span).await
        }
        None if is_end => {
            execution_complete(po, instance, &parent_span).await;
            Ok(())
        }
        None if has_suspend_edge(instance, &node) => {
            walk_to_suspend_node(platform, po, instance, &node, &parent_span).await;
            Ok(())
        }
        None => walk_next(platform, po, instance, &node, &parent_span, false).await,
    }
}

/// A working node with a drawn edge to the reserved `suspend` node redirects there
/// when its skill completes (edge mode, only on the NEXT directive) - the drawn edge
/// is the declaration; the retired `suspend=true` property is ignored.
fn has_suspend_edge(instance: &Arc<GraphInstance>, node: &Arc<SimpleNode>) -> bool {
    instance
        .graph
        .get_forward_links(node.get_alias())
        .map(|links| {
            links
                .iter()
                .any(|n| n.get_alias() == crate::suspend::SUSPEND_ALIAS)
        })
        .unwrap_or(false)
}

/// A suspension point with no drawn edge to the suspend node jumped there from a
/// decision's IF-THEN-ELSE (jump mode): a resumed run RE-EXECUTES it against the
/// new request input instead of continuing past it.
fn is_jump_mode_checkpoint(instance: &Arc<GraphInstance>, alias: &str) -> bool {
    match instance.graph.find_node_by_alias(alias) {
        Ok(Some(node)) => !has_suspend_edge(instance, &node),
        _ => false,
    }
}

/// The quality gate already rejected suspension on routing skills, a missing
/// 'suspend' node and a mis-skilled one — a compiled model needs no re-check
/// (GraphTraveler keeps these guards: playground drafts never pass the gate).
async fn walk_to_suspend_node(
    platform: &Platform,
    po: &PostOffice,
    instance: &Arc<GraphInstance>,
    node: &Arc<SimpleNode>,
    parent_span: &Option<String>,
) {
    match instance
        .graph
        .find_node_by_alias(crate::suspend::SUSPEND_ALIAS)
    {
        Ok(Some(suspend_node)) => {
            let _ = walk(
                platform,
                po,
                instance,
                suspend_node,
                Some(node.get_alias().to_string()),
                parent_span.clone(),
            )
            .await;
        }
        _ => {
            send_error(
                po,
                instance,
                &format!(
                    "Node '{}' is suspensible but the graph has no '{}' node",
                    node.get_alias(),
                    crate::suspend::SUSPEND_ALIAS
                ),
                parent_span,
            )
            .await;
        }
    }
}

/// A successful resume marks the suspension point as already run — it
/// executed before suspension — and continues along its forward path.
async fn resume_traversal(
    platform: &Platform,
    po: &PostOffice,
    instance: &Arc<GraphInstance>,
    alias: &str,
    parent_span: &Option<String>,
) {
    match instance.graph.find_node_by_alias(alias) {
        Ok(Some(resumed)) => {
            if is_jump_mode_checkpoint(instance, alias) {
                // the decision jumped to the checkpoint: re-execute it against the
                // new request input - its forward links are outcome alternatives,
                // not branches (clear the marks restored from the suspension record
                // so the walk dispatches)
                instance.node_seen.lock().expect("node seen").remove(alias);
                instance.skill_run.lock().expect("skill run").remove(alias);
                let _ = walk(platform, po, instance, resumed, None, parent_span.clone()).await;
            } else {
                // the suspension point (drawn checkpoint edge) already ran before
                // suspension - do not re-execute it; continue along its other
                // forward links
                instance
                    .node_seen
                    .lock()
                    .expect("node seen")
                    .insert(alias.to_string(), true);
                instance
                    .skill_run
                    .lock()
                    .expect("skill run")
                    .insert(alias.to_string(), true);
                let _ = walk_next(platform, po, instance, &resumed, parent_span, true).await;
            }
        }
        _ => {
            send_error(
                po,
                instance,
                &format!("Resumed node '{alias}' does not exist"),
                parent_span,
            )
            .await;
        }
    }
}

async fn execution_complete(
    po: &PostOffice,
    instance: &Arc<GraphInstance>,
    parent_span: &Option<String>,
) {
    let (body, headers) = {
        let state = instance.state.lock().expect("graph state machine");
        (
            state
                .get_element(OUTPUT_BODY_NAMESPACE)
                .unwrap_or(Value::Nil),
            state.get_element(OUTPUT_HEADER_NAMESPACE),
        )
    };
    let mut response = EventEnvelope::new()
        .set_to(&instance.get_reply_to())
        .set_correlation_id(&instance.get_correlation_id());
    if let Some(span) = parent_span {
        response = response.set_span_id(span);
    }
    // a graph may stage its own HTTP status declaratively, e.g.
    // 'int(404) -> output.status' in a rejection node - the surrounding
    // flow's 'status -> output.status' mapping then carries it to the caller
    let status = {
        let state = instance.state.lock().expect("graph state machine");
        state.get_element(&format!("output.{}", common::STATUS))
    };
    if let Some(value) = status {
        let text = display(&value);
        if !text.is_empty() && text.chars().all(|c| c.is_ascii_digit()) {
            response = response.set_status(text.parse().unwrap_or(200));
        }
    }
    if let Some(Value::Map(entries)) = headers {
        for (k, v) in &entries {
            response = response.set_header(k.as_str().unwrap_or_default(), &display(v));
        }
    }
    reply(po, instance, response.set_raw_body(body)).await;
    if traversal_log() {
        let elapsed = crate::session::now_ms() - instance.start_time_ms();
        log::info!(
            "{}",
            traversal_record(
                format!("Graph traversal completed in {elapsed} ms"),
                &instance.graph_id,
                instance.correlation_label()
            )
        );
    }
}

async fn execute_skill(
    platform: &Platform,
    po: &PostOffice,
    skill: &str,
    instance: &Arc<GraphInstance>,
    node: &Arc<SimpleNode>,
    from: &Option<String>,
    parent_span: &Option<String>,
) -> Result<(), AppError> {
    // the graph.js retirement (design K5): explicit failure, never registered
    if skill == "graph.js" {
        send_error(po, instance, RETIRED_JS_MESSAGE, parent_span).await;
        return Ok(());
    }
    if platform.has_route(skill) {
        let flow_instance_id = instance.get_flow_instance_id();
        let node_name = node.get_alias();
        let composite_id = format!("{flow_instance_id}@{node_name}");
        let mut event = EventEnvelope::new()
            .set_to(skill)
            .set_header(IN, &flow_instance_id)
            .set_header(TYPE, EXECUTE)
            .set_header(NODE, node_name)
            .set_reply_to(ROUTE)
            .set_correlation_id(&composite_id);
        if let Some(from) = from {
            event = event.set_header("from", from);
        }
        // The walker is an event interceptor, so the business correlation-id
        // is not auto-propagated by PostOffice. Stamp it from the graph's own
        // model.cid so every skill (and its downstream calls) sees the
        // business id in its my_correlation_id and application log context.
        let business_cid = {
            let state = instance.state.lock().expect("graph state machine");
            state.get_element("model.cid")
        };
        if let Some(Value::String(text)) = business_cid {
            // tag the TRIMMED value (Java-exact <= U+0020 trim): the business
            // cid is the store key, so both engines normalize identically —
            // my_correlation_id / log-context stay one value fleet-wide
            let cid = crate::common::java_trim(text.as_str().unwrap_or_default());
            if !cid.trim().is_empty() {
                event = event.add_tag(platform_core::post_office::BUSINESS_CID_TAG, cid);
            }
        }
        if let Some(span) = parent_span {
            event = event.set_span_id(span);
        }
        po.send(event).await
    } else {
        send_error(
            po,
            instance,
            &format!("Skill {skill} does not exist"),
            parent_span,
        )
        .await;
        Ok(())
    }
}

async fn next_or_jump(
    platform: &Platform,
    po: &PostOffice,
    instance: &Arc<GraphInstance>,
    node: Arc<SimpleNode>,
    next: &str,
    parent_span: &Option<String>,
) {
    if next == SINK {
        return;
    }
    if let Some(alias) = next.strip_prefix(crate::suspend::RESUME_PREFIX) {
        resume_traversal(platform, po, instance, alias, parent_span).await;
    } else if next == NEXT {
        if has_suspend_edge(instance, &node) {
            walk_to_suspend_node(platform, po, instance, &node, parent_span).await;
        } else {
            let _ = walk_next(platform, po, instance, &node, parent_span, false).await;
        }
    } else {
        match instance.graph.find_node_by_alias(next) {
            Ok(Some(next_node)) => {
                let _ = walk(
                    platform,
                    po,
                    instance,
                    next_node,
                    Some(node.get_alias().to_string()),
                    parent_span.clone(),
                )
                .await;
            }
            _ => {
                send_error(
                    po,
                    instance,
                    &format!("Next node '{next}' does not exist"),
                    parent_span,
                )
                .await;
            }
        }
    }
}

async fn walk_next(
    platform: &Platform,
    po: &PostOffice,
    instance: &Arc<GraphInstance>,
    node: &Arc<SimpleNode>,
    parent_span: &Option<String>,
    after_resume: bool,
) -> Result<(), AppError> {
    if instance.is_complete() {
        return Ok(());
    }
    let nodes = instance.graph.get_forward_links(node.get_alias())?;
    let mut dead_end = true;
    for next in nodes {
        // a resumed traversal continues along the normal path, never back
        // into suspension
        if after_resume && next.get_alias() == crate::suspend::SUSPEND_ALIAS {
            continue;
        }
        dead_end = false;
        walk(
            platform,
            po,
            instance,
            next,
            Some(node.get_alias().to_string()),
            parent_span.clone(),
        )
        .await?;
    }
    if after_resume && dead_end {
        // the record is external input: a forged record could name a leaf
        // node - this guard stays in BOTH walkers
        send_error(
            po,
            instance,
            &format!(
                "Resumed node '{}' has no forward path to continue",
                node.get_alias()
            ),
            parent_span,
        )
        .await;
    }
    Ok(())
}

/// Whether the calling graph and the target belong to the same hot-deployed set.
fn same_set(parent_graph: Option<&str>, graph_id: &str) -> bool {
    let Some(parent) = parent_graph.map(str::trim).filter(|p| !p.is_empty()) else {
        return false;
    };
    match (graphs::graph_set(parent), graphs::graph_set(graph_id)) {
        (Some(a), Some(b)) => {
            a.name == b.name && graphs::graph_location(parent) == graphs::graph_location(graph_id)
        }
        _ => false,
    }
}

fn get_graph_model(graph_id: &str) -> Result<Value, AppError> {
    if graph_id.starts_with("tutorial") && !is_dev_env() {
        return Err(invalid("tutorial graph models not allowed"));
    }
    // deployed graph execution is served exclusively from the compiled registry:
    // a model is executable only when it is listed in the graph manifest and
    // passed the CompileGraph quality gate (the CompileFlows precedent) - a
    // failed or unlisted graph answers 404 as if it does not exist
    match graphs::get_graph(graph_id) {
        Some(compiled) => Ok((*compiled).clone()),
        // 404, or 503 while this instance has not yet read its deployment store (RFC-0021)
        None => Err(graphs::not_found(format!("{graph_id} not found"))),
    }
}

async fn handle_error_response(
    po: &PostOffice,
    instance: &Arc<GraphInstance>,
    response: &EventEnvelope,
    parent_span: &Option<String>,
) {
    let mut error = EventEnvelope::new()
        .set_to(&instance.get_reply_to())
        .set_correlation_id(&instance.get_correlation_id())
        .set_raw_body(response.body().clone())
        .set_status(response.status());
    if let Some(span) = parent_span {
        error = error.set_span_id(span);
    }
    reply(po, instance, error).await;
    log_aborted(instance, &abort_reason(response.status(), response.body()));
}

async fn send_error(
    po: &PostOffice,
    instance: &Arc<GraphInstance>,
    message: &str,
    parent_span: &Option<String>,
) {
    let mut error = EventEnvelope::new()
        .set_to(&instance.get_reply_to())
        .set_correlation_id(&instance.get_correlation_id())
        .set_raw_body(Value::from(message))
        .set_status(400);
    if let Some(span) = parent_span {
        error = error.set_span_id(span);
    }
    reply(po, instance, error).await;
    log_aborted(instance, &abort_reason(400, &Value::from(message)));
}

/// Why a traversal was aborted, as its line writes it: the status and the error text (Java
/// `GraphExecutor.abortReason`). A structured error body is a payload - a provider's error
/// body, for one - so it is named by its kind and its size and is not written. The caller
/// receives it as before.
fn abort_reason(status: i32, error: &Value) -> String {
    format!("status={status}, {}", error_summary(error))
}

/// What a line writes about the body of a failing response (Java `ErrorSummary.of`): an error
/// text is written; a structured error body is named by its kind and its size and is not
/// written.
pub(crate) fn error_summary(error: &Value) -> String {
    match error {
        Value::Nil => "no error text".to_string(),
        Value::Map(entries) => format!("error body not written (a map of {} keys)", entries.len()),
        Value::Array(items) => format!("error body not written (a list of {} items)", items.len()),
        Value::Binary(bytes) => format!("error body not written ({} bytes)", bytes.len()),
        other => format!("error={}", display(other)),
    }
}

/// Java parity: `GraphExecutor.logAborted`.
fn log_aborted(instance: &Arc<GraphInstance>, reason: &str) {
    if traversal_log() {
        log::info!(
            "{}",
            traversal_record(
                format!("Graph traversal aborted: {reason}"),
                &instance.graph_id,
                instance.correlation_label()
            )
        );
    }
}

#[cfg(test)]
mod tests {
    use super::traversal_record;

    /// Pins the structured traversal record's contract: keys `id` (correlation
    /// label), `text` (traveler-style message), and `graph` (graph id) — the
    /// shape the Java engine logs via `log.info("{}", map)` and this engine
    /// embeds as a nested structure in the json/compact formats.
    #[test]
    fn traversal_record_carries_id_text_graph() {
        let record = traversal_record("Walk to root".to_string(), "hello", "trace-1".to_string());
        assert_eq!(record["id"], "trace-1");
        assert_eq!(record["text"], "Walk to root");
        assert_eq!(record["graph"], "hello");
        assert_eq!(record.as_object().map(|o| o.len()), Some(3));
    }

    /// The line of an aborted traversal holds the status and the error text (RFC-0019). A
    /// structured error body is a payload - a provider's error body, for one - so it is named
    /// by its kind and its size and is not written. The values are placeholder words.
    #[test]
    fn an_aborted_traversal_writes_the_status_and_the_error_text() {
        use super::{abort_reason, Value};
        assert_eq!(
            abort_reason(409, &Value::from("the order is closed")),
            "status=409, error=the order is closed"
        );
        let map = Value::Map(vec![
            (Value::from("account"), Value::from("placeholder-account")),
            (Value::from("reason"), Value::from("declined")),
        ]);
        assert_eq!(
            abort_reason(422, &map),
            "status=422, error body not written (a map of 2 keys)"
        );
        let list = Value::Array(vec![
            Value::from("placeholder-one"),
            Value::from("placeholder-two"),
            Value::from("placeholder-three"),
        ]);
        assert_eq!(
            abort_reason(502, &list),
            "status=502, error body not written (a list of 3 items)"
        );
        assert_eq!(
            abort_reason(500, &Value::Binary(vec![1, 2, 3, 4])),
            "status=500, error body not written (4 bytes)"
        );
        assert_eq!(abort_reason(503, &Value::Nil), "status=503, no error text");
        assert_eq!(abort_reason(400, &Value::from(42)), "status=400, error=42");
    }
}
