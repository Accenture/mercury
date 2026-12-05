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

//! Support services (Java `services` package): the housekeeper that clears a
//! graph instance when its wrapping flow ends, the flow-level exception
//! handler the `graph-executor` flow wires, and the template health check.

use std::collections::HashMap;
use std::sync::OnceLock;

use event_script::conversions::display;
use platform_core::{AppConfigReader, AppError, EventEnvelope};
use rmpv::Value;

use crate::common::invalid;
use crate::model;

/// Java `GraphHousekeeper` (`graph.housekeeper`, zero-tracing): registered
/// as an end-flow listener; clears the traversal state for the flow, and ends
/// the return channel of a watched run that ended without a terminal event
/// (RFC-0011 section 8.4).
pub async fn housekeeper(
    headers: HashMap<String, String>,
    event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    if headers.get("type").map(String::as_str) == Some("end") {
        if let Some(instance_id) = headers.get("instance_id") {
            if let Some(instance) = model::get_instance(instance_id) {
                // a run that ended without a terminal event (a flow timeout, for example) still
                // ends its channel
                if let Some(channel) = instance.get_return_channel() {
                    channel.abandon(event.body()).await;
                    channel.close().await;
                }
            }
            if let Some(instance) = model::remove_instance(instance_id) {
                log::info!(
                    "Graph instance {instance_id} for model '{}' cleared",
                    instance.graph_id
                );
            }
        }
    }
    EventEnvelope::new().set_body("done")
}

fn is_dev_env() -> bool {
    static DEV: OnceLock<bool> = OnceLock::new();
    *DEV.get_or_init(|| AppConfigReader::get_instance().get_property_or("app.env", "dev") == "dev")
}

/// Java `GraphExceptionHandler` (`graph.exception.handler`): normalizes a
/// flow error `{status, message, stack?}` into the standard error map; a
/// map-shaped message passes through minus the stack trace.
pub async fn exception_handler(
    _headers: HashMap<String, String>,
    event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    let Value::Map(input) = event.body() else {
        return Ok(EventEnvelope::new().set_raw_body(Value::Map(vec![])));
    };
    let get = |key: &str| -> Option<Value> {
        input
            .iter()
            .find(|(k, _)| k.as_str() == Some(key))
            .map(|(_, v)| v.clone())
    };
    let (Some(status), Some(message)) = (get("status"), get("message")) else {
        return Ok(EventEnvelope::new().set_raw_body(Value::Map(vec![])));
    };
    // log the error only in the dev environment
    if is_dev_env() {
        log::error!(
            "{}",
            handler_line(
                get("task").as_ref(),
                &status,
                &message,
                get("stack").as_ref()
            )
        );
    }
    let result = match message {
        Value::Map(map) => {
            // remove stack, keep original content, add the status code
            let mut entries: Vec<(Value, Value)> = map
                .into_iter()
                .filter(|(k, _)| k.as_str() != Some("stack"))
                .collect();
            entries.push((Value::from("status"), status));
            Value::Map(entries)
        }
        other => Value::Map(vec![
            (Value::from("status"), status),
            (Value::from("message"), other),
            (Value::from("type"), Value::from("error")),
        ]),
    };
    Ok(EventEnvelope::new().set_raw_body(result))
}

/// The line that the graph's exception handler writes (Java `GraphExceptionHandler.printError`):
/// the task, the status and the failure, with the stack when there is one.
fn handler_line(
    task: Option<&Value>,
    status: &Value,
    error: &Value,
    stack: Option<&Value>,
) -> String {
    let task = match task {
        Some(Value::String(name)) => name.as_str().unwrap_or_default().to_string(),
        _ => "previous task".to_string(),
    };
    let line = format!(
        "User defined exception handler received from {task}, rc={}, {}",
        display(status),
        handler_summary(error)
    );
    match stack {
        Some(Value::String(stack)) => {
            format!("{line}, stack={}", stack.as_str().unwrap_or_default())
        }
        _ => line,
    }
}

/// What the line writes about a failure (RFC-0019): an error text, and the node's target
/// when the engine named one. A structured error body that is not the engine's own is a
/// payload - a provider's error body, for one - so it is named by its kind and its size and
/// is not written.
fn handler_summary(error: &Value) -> String {
    if let Value::Map(entries) = error {
        let get = |key: &str| {
            entries
                .iter()
                .find(|(k, _)| k.as_str() == Some(key))
                .map(|(_, v)| v)
        };
        let own = get("type").and_then(Value::as_str) == Some("error");
        if let (true, Some(text)) = (own, get("message").filter(|v| is_text(v))) {
            return match get("target") {
                Some(Value::String(target)) => format!(
                    "error={}, target={}",
                    display(text),
                    target.as_str().unwrap_or_default()
                ),
                _ => format!("error={}", display(text)),
            };
        }
    }
    crate::executor::error_summary(error)
}

fn is_text(value: &Value) -> bool {
    matches!(
        value,
        Value::String(_) | Value::Integer(_) | Value::F32(_) | Value::F64(_) | Value::Boolean(_)
    )
}

/// Java `GraphHealth` (`graph.health`): the template health-check service
/// (`mandatory.health.dependencies=graph.health`).
pub async fn health(
    headers: HashMap<String, String>,
    _event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    match headers.get("type").map(String::as_str) {
        Some("info") => Ok(EventEnvelope::new().set_raw_body(Value::Map(vec![
            (Value::from("service"), Value::from("mini-graph service")),
            (Value::from("href"), Value::from("http://127.0.0.1")),
        ]))),
        Some("health") => Ok(EventEnvelope::new().set_raw_body(Value::Map(vec![(
            Value::from("mini-graph"),
            Value::from("I am doing fine"),
        )]))),
        _ => Err(invalid("type must be info or health")),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn map(entries: &[(&str, Value)]) -> Value {
        Value::Map(
            entries
                .iter()
                .map(|(key, value)| (Value::from(*key), value.clone()))
                .collect(),
        )
    }

    /// The line of the graph's exception handler names a structured error body by its kind
    /// and its size (RFC-0019): a provider's error body is a payload. The engine's own error
    /// keeps its text and its target. The values are placeholder words.
    #[test]
    fn the_exception_handler_names_a_structured_error_body_by_its_kind_and_size() {
        let from = "User defined exception handler received from";
        // a task's error body with the node's target, as the executor hands it over
        let body = map(&[
            ("target", Value::from("v1.failing.task")),
            ("account", Value::from("placeholder-account")),
            ("reason", Value::from("declined")),
        ]);
        assert_eq!(
            handler_line(None, &Value::from(422), &body, None),
            format!("{from} previous task, rc=422, error body not written (a map of 3 keys)")
        );
        // the engine's own error
        let own = map(&[
            ("target", Value::from("v1.failing.task")),
            ("type", Value::from("error")),
            ("message", Value::from("the order is closed")),
        ]);
        assert_eq!(
            handler_line(None, &Value::from(409), &own, None),
            format!(
                "{from} previous task, rc=409, error=the order is closed, target=v1.failing.task"
            )
        );
        // an error text, with the task and the stack
        assert_eq!(
            handler_line(
                Some(&Value::from("unit.task")),
                &Value::from(500),
                &Value::from("the provider is away"),
                Some(&Value::from("at unit.Test"))
            ),
            format!("{from} unit.task, rc=500, error=the provider is away, stack=at unit.Test")
        );
        let list = Value::Array(vec![
            Value::from("placeholder-one"),
            Value::from("placeholder-two"),
        ]);
        assert_eq!(
            handler_line(None, &Value::from(502), &list, None),
            format!("{from} previous task, rc=502, error body not written (a list of 2 items)")
        );
        // a map that is not the engine's own error is a payload, whatever its keys
        let other = map(&[
            ("type", Value::from("placeholder-type")),
            ("message", Value::from("placeholder-text")),
        ]);
        assert_eq!(
            handler_line(None, &Value::from(400), &other, None),
            format!("{from} previous task, rc=400, error body not written (a map of 2 keys)")
        );
    }
}
