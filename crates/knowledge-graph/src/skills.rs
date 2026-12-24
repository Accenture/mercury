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

//! The core graph skills (Java `skills` package): `graph.data.mapper`,
//! `graph.math`, `graph.task`, `graph.join` and `graph.island`. Each skill
//! is invoked by the executor with headers `{type: execute, in: <flow
//! instance id>, node: <alias>}` and replies with the routing decision —
//! `next`, a node alias to jump to, or `.sink` to stop the branch.

use std::collections::HashMap;
use std::sync::Arc;
use std::time::Duration;

use event_script::conversions::display;
use event_script::mapping::get_lhs_or_constant;
use event_script::mlm::MultiLevelMap;
use event_script::util::{split, str2int, str2long};
use platform_core::graph::SimpleNode;
use platform_core::{AppError, EventEnvelope, Platform, PostOffice};
use rmpv::Value;

use crate::common::{
    apply_null_source, assert_mutable_model_target, assert_variables_resolved, combine,
    count_execute_statements_for, decimal_precision_default, get_effective_ttl, get_else_statement,
    get_entries, get_first_word, get_for_each_mapping, get_graph_instance, get_if_statement,
    get_model_array_size, get_next_model_param_set, get_next_node, get_next_tag_resolved, get_node,
    get_then_statement, handle_data_mapping_entry, invalid, name_offending_selectors,
    perform_fetcher_output_mapping, reset_nodes, split_blocks, stage_fan_out_responses,
    substitute_mapping_source, substitute_var_if_any, COMPUTE_TAG, CONDITION_TAG, DECIMAL_TAG,
    DELAY_TAG, ERROR, EXCEPTION, EXECUTE, HEADER, IF_TAG, IN, MAPPING_TAG, MAP_TO, MODEL_NAMESPACE,
    NEXT, NODE, NODE_NAME, PRECISION, RESET_TAG, RESULT, SINK, SKILL, STATUS, TARGET, TYPE,
};
use crate::math::expression_source::{self, Kind};
use crate::math::{DecimalEvaluator, ExpressionEngine};
use crate::model::GraphInstance;

pub const DATA_MAPPER_ROUTE: &str = "graph.data.mapper";
pub const MATH_ROUTE: &str = "graph.math";
pub const TASK_ROUTE: &str = "graph.task";
pub const JOIN_ROUTE: &str = "graph.join";
pub const ISLAND_ROUTE: &str = "graph.island";

fn require_execute(headers: &HashMap<String, String>) -> Result<(), AppError> {
    if headers.get(TYPE).map(String::as_str) != Some(EXECUTE) {
        return Err(invalid("Type must be EXECUTE"));
    }
    Ok(())
}

fn skill_context<'a>(
    platform: &Platform,
    headers: &'a HashMap<String, String>,
    route: &str,
) -> Result<(Arc<GraphInstance>, Arc<SimpleNode>, &'a str), AppError> {
    let po = PostOffice::new(platform);
    let node_name = headers.get(NODE).map(String::as_str).unwrap_or("none");
    po.annotate_trace(NODE, node_name);
    let in_id = headers.get(IN).map(String::as_str).unwrap_or("none");
    let instance = get_graph_instance(in_id)?;
    let node = get_node(node_name, &instance.graph)?;
    let skill = node.get_property(SKILL).map(|v| display(&v));
    if skill.as_deref() != Some(route) {
        return Err(invalid(format!(
            "{NODE_NAME}{node_name} does not have skill - {route}"
        )));
    }
    Ok((instance, node, node_name))
}

// ---- graph.data.mapper (Java GraphDataMapper) ----

pub async fn data_mapper(
    platform: &Platform,
    headers: HashMap<String, String>,
    _event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    require_execute(&headers)?;
    let (instance, node, node_name) = skill_context(platform, &headers, DATA_MAPPER_ROUTE)?;
    let mapping = get_entries(node.get_property("mapping"));
    if mapping.is_empty() {
        return Err(invalid(format!(
            "{NODE_NAME}{node_name} does not have 'mapping' entries"
        )));
    }
    {
        let mut state = instance.state.lock().expect("graph state machine");
        for entry in &mapping {
            handle_data_mapping_entry(node_name, entry, &mut state, &instance.graph)?;
        }
    }
    EventEnvelope::new().set_body(NEXT)
}

// ---- graph.math (Java GraphMath) ----

fn engine() -> &'static ExpressionEngine {
    static ENGINE: std::sync::OnceLock<ExpressionEngine> = std::sync::OnceLock::new();
    ENGINE.get_or_init(ExpressionEngine::new)
}

pub async fn math(
    platform: &Platform,
    headers: HashMap<String, String>,
    _event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    require_execute(&headers)?;
    let (instance, node, node_name) = skill_context(platform, &headers, MATH_ROUTE)?;
    let for_each = get_entries(node.get_property("for_each"));
    let statements = get_entries(node.get_property("statement"));
    if statements.is_empty() {
        return Err(invalid(format!(
            "{NODE_NAME}{node_name} does not have 'statement' entries"
        )));
    }
    let precision = decimal_precision(node_name, &node)?;
    let (result, delay_ms) = {
        let mut state = instance.state.lock().expect("graph state machine");
        let result = execute_math_node(
            node_name,
            &instance,
            &mut state,
            &for_each,
            &statements,
            precision,
        )?;
        state
            .set_element(
                &format!("{node_name}.decision"),
                Value::from(result.as_str()),
            )
            .map_err(invalid)?;
        let delay = match state.get_element(&format!("{node_name}.delay")) {
            Some(Value::Integer(n)) => n.as_i64(),
            _ => None,
        };
        (result, delay)
    };
    if let Some(ms) = delay_ms {
        tokio::time::sleep(Duration::from_millis(ms.max(0) as u64)).await;
    }
    EventEnvelope::new().set_body(result)
}

/// The decimal places a DECIMAL result of this node may carry (ADR-0034; Java `GraphMath.decimalPrecision`):
/// the node's 'precision' property when it has one, else the application's `big.decimal.precision`. An
/// EXECUTE'd module takes the calling node's limit, as its results land on the caller.
fn decimal_precision(node_name: &str, node: &Arc<SimpleNode>) -> Result<i64, AppError> {
    match node.get_property(PRECISION) {
        None => decimal_precision_default(),
        Some(value) => DecimalEvaluator::precision(&display(&value))
            .map_err(|e| invalid(format!("{NODE_NAME}{node_name} - {PRECISION} {e}"))),
    }
}

fn execute_math_node(
    node_name: &str,
    instance: &GraphInstance,
    state: &mut MultiLevelMap,
    for_each: &[String],
    statements: &[String],
    precision: i64,
) -> Result<String, AppError> {
    let execute = count_execute_statements_for(node_name, statements, true)?;
    let merged = if execute > 0 {
        combine(MATH_ROUTE, node_name, &instance.graph, statements)?
    } else {
        statements.to_vec()
    };
    if for_each.is_empty() {
        return execute_statements(node_name, &merged, instance, state, precision);
    }
    let blocks = split_blocks(&merged);
    let result1 = execute_statements(node_name, &blocks[0], instance, state, precision)?;
    if result1 != NEXT {
        return Ok(result1);
    }
    let result2 = execute_for_each(node_name, for_each, &blocks[1], instance, state, precision)?;
    if result2 != NEXT {
        return Ok(result2);
    }
    execute_statements(node_name, &blocks[2], instance, state, precision)
}

fn execute_for_each(
    node_name: &str,
    for_each: &[String],
    statements: &[String],
    instance: &GraphInstance,
    state: &mut MultiLevelMap,
    precision: i64,
) -> Result<String, AppError> {
    if statements.is_empty() {
        return Ok(NEXT.to_string());
    }
    let mappings = get_for_each_mapping(node_name, for_each, state)?;
    if mappings.is_empty() {
        return Err(invalid(format!(
            "{NODE_NAME}{node_name} - No data mapping resolved from 'for_each' entries. \
             LHS must be a list."
        )));
    }
    let size = get_model_array_size(&mappings);
    for i in 0..size {
        for (key, value) in get_next_model_param_set(&mappings, i) {
            state.set_element(&key, value).map_err(invalid)?;
        }
        let result = execute_statements(node_name, statements, instance, state, precision)?;
        if result != NEXT {
            return Ok(result);
        }
    }
    Ok(NEXT.to_string())
}

fn execute_statements(
    node_name: &str,
    entries: &[String],
    instance: &GraphInstance,
    state: &mut MultiLevelMap,
    precision: i64,
) -> Result<String, AppError> {
    let mut jump: Option<String> = None;
    for entry in entries {
        let block = entry.trim();
        let colon = block.find(':').map(|c| c + 1).unwrap_or(0);
        let tag = block[..colon].to_lowercase();
        let command = block[colon..].trim();
        if tag == IF_TAG {
            // evaluate decisions from an if-then-else multiline statement
            let lines = split(block, "\n");
            if let Some(decision) = evaluate(instance, node_name, &lines, state)? {
                return Ok(decision);
            }
        }
        process_commands(&tag, command, node_name, instance, state, precision)?;
        if let Some(next) = get_next_tag_resolved(&tag, command, state)? {
            jump = Some(next);
        }
    }
    Ok(jump.unwrap_or_else(|| NEXT.to_string()))
}

fn process_commands(
    tag: &str,
    command: &str,
    node_name: &str,
    instance: &GraphInstance,
    state: &mut MultiLevelMap,
    precision: i64,
) -> Result<(), AppError> {
    // guarantee a single line for all commands except IF-THEN-ELSE
    let command = command.replace('\n', " ");
    if tag == COMPUTE_TAG {
        compute(&command, node_name, state)?;
    }
    if tag == CONDITION_TAG {
        condition(&command, node_name, state)?;
    }
    if tag == DECIMAL_TAG {
        decimal(&command, node_name, state, precision)?;
    }
    if tag == MAPPING_TAG {
        handle_data_mapping_entry(node_name, &command, state, &instance.graph)?;
    }
    if tag == RESET_TAG {
        // dynamic variables resolve in every statement command - a generic error
        // handler resets the failing node via 'RESET: {error.source}, error-handler'
        let resolved = substitute_var_if_any(&command, state)?;
        reset_nodes(&resolved, instance, state);
    }
    if tag == DELAY_TAG {
        // e.g. a computed backoff: 'DELAY: {model.backoff}'
        let delay = str2long(&substitute_var_if_any(&command, state)?);
        if delay >= 0 {
            state
                .set_element(&format!("{node_name}.delay"), Value::from(delay))
                .map_err(invalid)?;
        }
    }
    Ok(())
}

fn compute(command: &str, node_name: &str, state: &mut MultiLevelMap) -> Result<(), AppError> {
    let Some(sep) = command.rfind(MAP_TO) else {
        return Err(invalid(format!(
            "{NODE_NAME}{node_name} does not have '->' in '{command}'"
        )));
    };
    // lhs is the result key, rhs is the math expression
    let lhs = command[..sep].trim();
    let rhs = command[sep + MAP_TO.len()..].trim();
    if lhs.is_empty() || rhs.is_empty() {
        return Err(invalid(format!(
            "{NODE_NAME}{node_name} has invalid statement '{command}'"
        )));
    }
    assert_variables_resolved(rhs, state)?;
    // a statement with a ternary computes a number, the branch's value, as a DECIMAL does; without one
    // the statement as written decides whether it computes a boolean, never a value rendered into it
    let logical = has_boolean_operator(rhs) && !expression_source::has_ternary(rhs);
    let kind = if logical { Kind::Boolean } else { Kind::Number };
    let text = render(rhs, kind, state)?;
    let result = if logical {
        Value::from(
            engine()
                .eval_boolean(&text)
                .map_err(|e| name_offending_selectors(math_error(e), rhs, state))?,
        )
    } else {
        Value::from(
            engine()
                .eval_number(&text)
                .map_err(|e| name_offending_selectors(math_error(e), rhs, state))?,
        )
    };
    state
        .set_element(&format!("{node_name}.result.{lhs}"), result)
        .map_err(invalid)
}

/// DECIMAL: var -> expression - the high-precision COMPUTE (RFC-0001; Java `GraphMath.decimal`). The expression
/// is evaluated with exact decimal arithmetic and the result is stored at `{node}.result.{var}` as a canonical
/// decimal string, which is what survives `graph.suspend`, `graph.resume` and every event hop. COMPUTE keeps its
/// meaning, so a graph that never says DECIMAL is unchanged.
///
/// The statement computes a number, so a text value renders as the one number it spells and any other text
/// fails by name ([`expression_source`]): a value from the data is never read as part of the expression. A float
/// value is accepted through the shortest decimal text it prints as, at its minimal scale: once a value is text
/// its type is gone, so the conversion happens as the value is rendered (`5.0E-4` renders
/// `0.0005`, not the `0.00050` its own text would parse as). That is exact over the text received and only as
/// exact as the computation that produced the float - the guide declares it, so sending a number instead of a
/// string is a conscious decision.
///
/// The result's decimal places are limited by `precision` - the node's own, else the application's
/// `big.decimal.precision` (default 6; ADR-0034): a result with more is rounded HALF_UP to the limit, one
/// with fewer keeps its computed scale. The limit applies to each statement's result, never to the
/// arithmetic inside the expression.
fn decimal(
    command: &str,
    node_name: &str,
    state: &mut MultiLevelMap,
    precision: i64,
) -> Result<(), AppError> {
    let Some(sep) = command.rfind(MAP_TO) else {
        return Err(invalid(format!(
            "{NODE_NAME}{node_name} does not have '->' in '{command}'"
        )));
    };
    let lhs = command[..sep].trim();
    let rhs = command[sep + MAP_TO.len()..].trim();
    if lhs.is_empty() || rhs.is_empty() {
        return Err(invalid(format!(
            "{NODE_NAME}{node_name} has invalid statement '{command}'"
        )));
    }
    assert_variables_resolved(rhs, state)?;
    let text = render(rhs, Kind::Decimal, state)?;
    let result = DecimalEvaluator::evaluate_with_limit(&text, precision)
        .map_err(|e| name_offending_selectors(math_error(e), rhs, state))?;
    state
        .set_element(&format!("{node_name}.result.{lhs}"), Value::from(result))
        .map_err(invalid)
}

/// Render an expression's `{selectors}`, each value checked where it lands (Java `GraphMath.render`).
fn render(expression: &str, kind: Kind, state: &MultiLevelMap) -> Result<String, AppError> {
    expression_source::render(expression, kind, &|key| get_lhs_or_constant(key, state))
        .map_err(invalid)
}

/// CONDITION: var -> expression - the explicit boolean statement (Java `GraphMath.condition`).
/// The expression is evaluated as a boolean whatever operators it carries (a bare
/// `{model.flag}` included) and the result is stored as a boolean at `{node}.result.{var}`,
/// so a decision value is declared as one instead of being inferred from the operators of a
/// COMPUTE.
fn condition(command: &str, node_name: &str, state: &mut MultiLevelMap) -> Result<(), AppError> {
    let Some(sep) = command.rfind(MAP_TO) else {
        return Err(invalid(format!(
            "{NODE_NAME}{node_name} does not have '->' in '{command}'"
        )));
    };
    let lhs = command[..sep].trim();
    let rhs = command[sep + MAP_TO.len()..].trim();
    if lhs.is_empty() || rhs.is_empty() {
        return Err(invalid(format!(
            "{NODE_NAME}{node_name} has invalid statement '{command}'"
        )));
    }
    assert_variables_resolved(rhs, state)?;
    let text = render(rhs, Kind::Boolean, state)?;
    let result = engine()
        .eval_boolean(&text)
        .map_err(|e| name_offending_selectors(math_error(e), rhs, state))?;
    state
        .set_element(&format!("{node_name}.result.{lhs}"), Value::from(result))
        .map_err(invalid)
}

fn math_error(e: crate::math::MathError) -> AppError {
    invalid(e.message().to_string())
}

fn has_boolean_operator(text: &str) -> bool {
    text.contains("&&")
        || text.contains("||")
        || text.contains('!')
        || text.contains('>')
        || text.contains('<')
        || text.contains(">=")
        || text.contains("<=")
        || text.contains("==")
}

fn evaluate(
    instance: &GraphInstance,
    node_name: &str,
    lines: &[String],
    state: &mut MultiLevelMap,
) -> Result<Option<String>, AppError> {
    let if_statement = get_if_statement(lines);
    // jump targets resolve dynamic variables like every other statement position,
    // e.g. 'THEN: {error.source}' jumps back to the failing node
    let then_full = substitute_var_if_any(get_then_statement(lines).trim(), state)?;
    let else_full = substitute_var_if_any(get_else_statement(lines).trim(), state)?;
    let then_statement = get_first_word(then_full.trim());
    let else_statement = get_first_word(else_full.trim());
    if if_statement.is_empty() || then_statement.is_empty() || else_statement.is_empty() {
        return Err(invalid(format!(
            "{NODE_NAME}{node_name} does not have if:, then: or else:"
        )));
    }
    assert_variables_resolved(&if_statement, state)?;
    let kind = if has_boolean_operator(&if_statement) {
        Kind::Boolean
    } else {
        Kind::Number
    };
    let text = render(&if_statement, kind, state)?;
    let branch = if engine()
        .eval_boolean(&text)
        .map_err(|e| name_offending_selectors(math_error(e), &if_statement, state))?
    {
        then_statement
    } else {
        else_statement
    };
    get_next_node(&instance.graph, branch)
}

// ---- graph.task (Java GraphTask) ----

const WHOLE_BODY: &str = "*";

pub async fn task(
    platform: &Platform,
    headers: HashMap<String, String>,
    _event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    require_execute(&headers)?;
    let po = PostOffice::new(platform);
    let (instance, node, node_name) = skill_context(platform, &headers, TASK_ROUTE)?;
    let node_name = node_name.to_string();
    let route = match node.get_property("task") {
        Some(v) => {
            let value = display(&v);
            if value.trim().is_empty() {
                None
            } else {
                Some(value.trim().to_string())
            }
        }
        None => None,
    };
    let Some(route) = route else {
        return Err(invalid(format!(
            "{NODE_NAME}{node_name} does not have a 'task' route"
        )));
    };
    // a task route is reachable when registered locally, or when declared as a
    // declarative Event-over-HTTP target - the way python/node.js polyglot
    // functions and remote engine instances join a graph
    // a node that names its function's provider (server.url) calls it there, whatever this
    // instance knows (RFC-0017 D16)
    let server = crate::task_server::TaskServer::of(&node).map_err(invalid)?;
    if server.is_none()
        && !platform.has_route(&route)
        && platform_core::automation::event_api::get_event_http_target(&route).is_none()
    {
        return Err(invalid(format!(
            "{NODE_NAME}{node_name} - task '{route}' does not exist"
        )));
    }
    if let Some(server) = &server {
        po.annotate_trace(crate::task_server::URL, server.written_endpoint());
    }
    let mapping = get_entries(node.get_property("input"));
    let for_each = get_entries(node.get_property("for_each"));
    // reset results so execution is idempotent, then resolve ttl
    let ttl = {
        let mut state = instance.state.lock().expect("graph state machine");
        for suffix in [RESULT, HEADER, STATUS, ERROR] {
            state.remove_element(&format!("{node_name}.{suffix}"));
        }
        get_effective_ttl(&mut state, &node)?
    };
    if for_each.is_empty() {
        let request = {
            let mut state = instance.state.lock().expect("graph state machine");
            state
                .set_element(
                    &format!("{node_name}.{TARGET}"),
                    Value::from(route.as_str()),
                )
                .map_err(invalid)?;
            build_task_request(&node_name, &route, &mapping, &mut state)?
        };
        let request = with_graph_context(request, &instance, &node).await;
        log::info!("Call task {route}, ttl={ttl}");
        po.annotate_trace("task", &route);
        let response = call_task(&po, request, ttl, server.as_ref()).await;
        let next = {
            let mut state = instance.state.lock().expect("graph state machine");
            store_single_response(&node_name, &node, &mut state, &response)?
        };
        return EventEnvelope::new().set_body(next);
    }
    // iterative task requests with an array of parameters (fork-join)
    let (requests, concurrency) = {
        let mut state = instance.state.lock().expect("graph state machine");
        let mappings = get_for_each_mapping(&node_name, &for_each, &mut state)?;
        if mappings.is_empty() {
            return Err(invalid(format!(
                "{NODE_NAME}{node_name} - No data mapping resolved from 'for_each' entries. \
                 LHS must be a list."
            )));
        }
        let given = str2int(&display(
            &node.get_property("concurrency").unwrap_or(Value::Nil),
        ));
        let concurrency = if given < 0 { 3 } else { given }.clamp(1, 30) as usize;
        let size = get_model_array_size(&mappings);
        let mut requests = Vec::with_capacity(size);
        for i in 0..size {
            for (key, value) in get_next_model_param_set(&mappings, i) {
                state.set_element(&key, value).map_err(invalid)?;
            }
            requests.push(build_task_request(
                &node_name, &route, &mapping, &mut state,
            )?);
        }
        log::info!(
            "Call task {route}, for each {:?}, parallel={concurrency}, ttl={ttl}",
            mappings.iter().map(|(k, _)| k.as_str()).collect::<Vec<_>>()
        );
        po.annotate_trace("task", &route);
        state
            .set_element(
                &format!("{node_name}.{TARGET}"),
                Value::from(route.as_str()),
            )
            .map_err(invalid)?;
        (requests, concurrency)
    };
    // every request of the fan-out reports through the node's one relay
    let mut with_relay = Vec::with_capacity(requests.len());
    for (i, request) in requests.into_iter().enumerate() {
        // the node's own element: its position wins over the index of a graph that is itself an
        // iteration
        with_relay.push(
            with_graph_context(request, &instance, &node)
                .await
                .set_header(crate::common::ITERATION_INDEX_HEADER, &i.to_string()),
        );
    }
    let requests = with_relay;
    // the elements run in list order, `concurrency` of them at a time
    let total = requests.len();
    let mut completed = true;
    for (batch_index, batch) in requests.chunks(concurrency).enumerate() {
        let responses = run_batch(batch.to_vec(), ttl, server.as_ref()).await;
        let mut state = instance.state.lock().expect("graph state machine");
        if let Some(failed) = stage_fan_out_responses(&mut state, &node_name, &responses)? {
            set_error(&node_name, &node, &mut state, &responses[failed])?;
            // one failing element fails the node: no further batch starts and nothing is mapped onward
            let element = batch_index * concurrency + failed;
            let not_started = total - (batch_index * concurrency + batch.len());
            log::warn!(
                "Task {route} failed at for_each element {element} - \
                 {not_started} of {total} elements not started"
            );
            completed = false;
            break;
        }
    }
    let next = {
        let mut state = instance.state.lock().expect("graph state machine");
        if completed {
            let output_mapping = get_entries(node.get_property("output"));
            perform_fetcher_output_mapping(&node_name, &mut state, &output_mapping)?;
        }
        next_path(&node_name, &node, &state)
    };
    EventEnvelope::new().set_body(next)
}

/// The graph context the engine sets on every request a task node sends (RFC-0012 section 8).
pub const X_GRAPH_ID: &str = "x-graph-id";
pub const X_NODE: &str = "x-node";

/// The graph context on every request - the graph's id as `x-graph-id` and the node's
/// alias as `x-node`, set after the input mapping so they always carry the engine's
/// values: a function that records what it did for a transaction (the language packs'
/// LLM helper writes them into its transcript audit store, RFC-0012 section 8) gets both
/// without the author mapping anything - and the node's relay as `x-return-path` for a
/// node that carries `progress` in a watched run (RFC-0011 section 8.4; Java
/// `GraphTask.withGraphContext`).
///
/// A request that is one iteration of a `for_each` also carries `x-iteration-index`, so that a
/// function can tell (RFC-0022 section 4.1): here the index of the graph itself, when it runs as
/// one iteration of a parent's fan-out, and in the node's own fan-out the position of the
/// element, which `graph_task` sets after this call. The header is absent for any other request:
/// the engine alone states an iteration, so `build_task_request` leaves out a value that the
/// node's input mapping gave the header.
async fn with_graph_context(
    request: EventEnvelope,
    instance: &GraphInstance,
    node: &SimpleNode,
) -> EventEnvelope {
    let request = request
        .set_header(X_GRAPH_ID, &instance.graph_id)
        .set_header(X_NODE, node.get_alias());
    let iteration = {
        let state = instance.state.lock().expect("graph state machine");
        crate::suspend::get_iteration_index(&state)
    };
    let request = match iteration {
        Some(index) => request.set_header(crate::common::ITERATION_INDEX_HEADER, &index),
        None => request,
    };
    match crate::common::return_path_for(instance, node).await {
        Some(return_path) => request.set_header(crate::progress::X_RETURN_PATH, &return_path),
        None => request,
    }
}

/// One fork-join batch: requests run concurrently ON THE CALLING TASK and the
/// responses come back in request order (Java `po.request(batch, timeout)`),
/// so every task call carries this worker's trace and business
/// correlation-id (see `common::join_batch` for why this must not spawn).
async fn run_batch(
    requests: Vec<EventEnvelope>,
    ttl: i64,
    server: Option<&crate::task_server::TaskServer>,
) -> Vec<TaskResponse> {
    let platform = Platform::get_instance();
    let po = PostOffice::new(&platform);
    crate::common::join_batch(
        requests
            .into_iter()
            .map(|request| call_task(&po, request, ttl, server))
            .collect(),
    )
    .await
}

/// The normalized task response: status, headers, body, error flag.
struct TaskResponse {
    status: i32,
    headers: HashMap<String, String>,
    body: Value,
}

impl TaskResponse {
    fn has_error(&self) -> bool {
        self.status >= 400
    }
}

impl crate::common::FanOutResponse for TaskResponse {
    fn status(&self) -> i32 {
        self.status
    }

    fn headers_value(&self) -> Option<Value> {
        (!self.headers.is_empty()).then(|| headers_to_value(&self.headers))
    }

    fn body(&self) -> &Value {
        &self.body
    }
}

/// The call to the task route - at the provider the node names, or wherever this instance reaches
/// the route; the batch request has no endpoint form, so a provider is called once per element.
async fn call_task(
    po: &PostOffice,
    request: EventEnvelope,
    ttl: i64,
    server: Option<&crate::task_server::TaskServer>,
) -> TaskResponse {
    let timeout = Duration::from_millis(ttl.max(0) as u64);
    let outcome = match server {
        Some(server) => server.request(po, request, timeout).await,
        None => po.request(request, timeout).await,
    };
    match outcome {
        Ok(response) => TaskResponse {
            status: response.status(),
            headers: response.headers().clone(),
            body: response.body().clone(),
        },
        Err(e) => TaskResponse {
            status: e.status(),
            headers: HashMap::new(),
            body: Value::from(e.message()),
        },
    }
}

fn build_task_request(
    node_name: &str,
    route: &str,
    mapping: &[String],
    state: &mut MultiLevelMap,
) -> Result<EventEnvelope, AppError> {
    let mut request = EventEnvelope::new()
        .set_to(route)
        .set_correlation_id(&uuid_simple());
    let mut body = Value::Map(vec![]);
    let mut request_headers: Vec<(String, String)> = Vec::new();
    for entry in mapping {
        let Some(sep) = entry.rfind(MAP_TO) else {
            return Err(invalid(format!(
                "{NODE_NAME}{node_name} does not have '->' in '{entry}'"
            )));
        };
        let lhs = substitute_mapping_source(entry[..sep].trim(), state)?;
        let rhs = entry[sep + MAP_TO.len()..].trim();
        let value = get_lhs_or_constant(&lhs, state).map_err(invalid)?;
        if rhs.starts_with(MODEL_NAMESPACE) {
            // Event Script parity: an input entry may stage a model variable that later
            // entries reference as a dynamic variable, e.g. text(Bearer {model.token})
            stage_model_variable(node_name, &lhs, rhs, value, state)?;
        } else {
            body = stage_task_parameter(node_name, &mut request_headers, rhs, value, body)?;
        }
    }
    for (key, value) in request_headers {
        // the engine alone states an iteration (RFC-0022 section 4.1): see with_graph_context
        if key != crate::common::ITERATION_INDEX_HEADER {
            request = request.set_header(&key, &value);
        }
    }
    Ok(request.set_raw_body(body))
}

fn stage_model_variable(
    node_name: &str,
    lhs: &str,
    rhs: &str,
    value: Option<Value>,
    state: &mut MultiLevelMap,
) -> Result<(), AppError> {
    assert_mutable_model_target(node_name, rhs)?;
    match value {
        Some(v) => state.set_element(rhs, v).map_err(invalid)?,
        None => apply_null_source(state, lhs, rhs)?,
    }
    Ok(())
}

fn stage_task_parameter(
    node_name: &str,
    request_headers: &mut Vec<(String, String)>,
    rhs: &str,
    value: Option<Value>,
    body: Value,
) -> Result<Value, AppError> {
    if rhs == WHOLE_BODY {
        // the whole-body target maps the LHS value as the entire request
        // body; a clone is a deep copy, so later entries merge into it
        // without touching the graph's state machine
        return Ok(value.unwrap_or(Value::Nil));
    }
    if let Some(key) = rhs.strip_prefix("header.") {
        let key = key.trim();
        if let (Some(v), false) = (&value, key.is_empty()) {
            request_headers.push((key.to_string(), display(v)));
        }
        return Ok(body);
    }
    if matches!(body, Value::Map(_)) {
        let mut map = MultiLevelMap::from_value(body);
        match value {
            Some(v) => map.set_element(rhs, v).map_err(invalid)?,
            None => map.remove_element(rhs),
        }
        return Ok(map.to_value());
    }
    Err(invalid(format!(
        "{NODE_NAME}{node_name} - cannot map '{rhs}' because '*' was mapped with a non-map value"
    )))
}

fn store_single_response(
    node_name: &str,
    node: &Arc<SimpleNode>,
    state: &mut MultiLevelMap,
    response: &TaskResponse,
) -> Result<String, AppError> {
    state
        .set_element(
            &format!("{node_name}.{STATUS}"),
            Value::from(response.status),
        )
        .map_err(invalid)?;
    if !response.headers.is_empty() {
        state
            .set_element(
                &format!("{node_name}.{HEADER}"),
                headers_to_value(&response.headers),
            )
            .map_err(invalid)?;
    }
    if response.has_error() {
        return set_error(node_name, node, state, response);
    }
    state
        .set_element(&format!("{node_name}.{RESULT}"), response.body.clone())
        .map_err(invalid)?;
    let output_mapping = get_entries(node.get_property("output"));
    perform_fetcher_output_mapping(node_name, state, &output_mapping)?;
    Ok(NEXT.to_string())
}

fn set_error(
    node_name: &str,
    node: &Arc<SimpleNode>,
    state: &mut MultiLevelMap,
    response: &TaskResponse,
) -> Result<String, AppError> {
    state
        .set_element(&format!("{node_name}.{ERROR}"), response.body.clone())
        .map_err(invalid)?;
    match node.get_property(EXCEPTION) {
        None => {
            state
                .set_element("output.body", response.body.clone())
                .map_err(invalid)?;
            state
                .set_element("output.header", headers_to_value(&response.headers))
                .map_err(invalid)?;
            state
                .set_element("output.status", Value::from(response.status))
                .map_err(invalid)?;
            Ok(NEXT.to_string())
        }
        Some(handler) => Ok(display(&handler)),
    }
}

fn next_path(node_name: &str, node: &Arc<SimpleNode>, state: &MultiLevelMap) -> String {
    let process_status = state.get_element(&format!("{node_name}.{STATUS}"));
    let result_error = state.get_element(&format!("{node_name}.{ERROR}"));
    let error_handler = node.get_property(EXCEPTION);
    if let (Some(Value::Integer(_)), Some(_), Some(handler)) =
        (&process_status, &result_error, &error_handler)
    {
        display(handler)
    } else {
        NEXT.to_string()
    }
}

fn headers_to_value(headers: &HashMap<String, String>) -> Value {
    let mut entries: Vec<(String, String)> = headers
        .iter()
        .map(|(k, v)| (k.clone(), v.clone()))
        .collect();
    entries.sort_by(|a, b| a.0.cmp(&b.0));
    Value::Map(
        entries
            .into_iter()
            .map(|(k, v)| (Value::from(k.as_str()), Value::from(v.as_str())))
            .collect(),
    )
}

fn uuid_simple() -> String {
    uuid::Uuid::new_v4().simple().to_string()
}

// ---- graph.join (Java GraphJoin) ----

pub async fn join(
    platform: &Platform,
    headers: HashMap<String, String>,
    _event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    let (instance, node, node_name) = skill_context(platform, &headers, JOIN_ROUTE)?;
    let connected = instance.graph.get_backward_links(node.get_alias())?;
    let mut count = 0;
    for from in &connected {
        if node_completed(from, &instance) {
            count += 1;
        }
    }
    // a successful join means all upstream nodes have been seen
    let joined = count == connected.len();
    instance
        .node_seen
        .lock()
        .expect("node seen")
        .insert(node_name.to_string(), joined);
    EventEnvelope::new().set_body(if joined { NEXT } else { SINK })
}

fn node_completed(predecessor: &Arc<SimpleNode>, instance: &GraphInstance) -> bool {
    let name = predecessor.get_alias();
    let skill = predecessor.get_property(SKILL).map(|v| display(&v));
    match skill.as_deref() {
        // a chained upstream JOIN is complete only when it actually FIRED:
        // its skill runs (and is marked in skill_run) on every arriving
        // branch, including evaluations that sink — the outcome it records
        // in node_seen is the truth (Java GraphJoin parity)
        Some(JOIN_ROUTE) => instance.node_seen.lock().expect("node seen").get(name) == Some(&true),
        Some(_) => instance
            .skill_run
            .lock()
            .expect("skill run")
            .contains_key(name),
        None => instance
            .node_seen
            .lock()
            .expect("node seen")
            .contains_key(name),
    }
}

// ---- graph.island (Java GraphIsland) ----

pub async fn island(
    platform: &Platform,
    headers: HashMap<String, String>,
    _event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    let po = PostOffice::new(platform);
    let node_name = headers.get(NODE).map(String::as_str).unwrap_or("none");
    po.annotate_trace(NODE, node_name);
    EventEnvelope::new().set_body(SINK)
}
