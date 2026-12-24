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

//! A stand-in for the publisher of the ask-a-person protocol (RFC-0022) - the twin of the Java
//! example's `MockAskPublisher`. The test binds it to `ask.publish.route`, where an application
//! binds `simple.kafka.notification`. It takes what the three functions of the `ask-person`
//! extension publish - the topic in a header, the type, the spec and the graph as headers, the
//! message as the body - records it and answers as a broker that acknowledged the record.
//! [`fail`] makes it fail for a message type, as a broker that is down would, so the graphs'
//! handlers are exercised: a question that cannot be published stops the run, an answer that
//! cannot be published is refused and the question stays open, and a notification that cannot be
//! published never stops a run.
use std::collections::{HashMap, HashSet};
use std::sync::{Arc, Mutex, OnceLock};

use async_trait::async_trait;
use platform_core::{AppError, ComposableFunction, EventEnvelope, Platform};
use rmpv::Value;

/// The route the test binds to `ask.publish.route`.
pub const ROUTE: &str = "mock.ask.publisher";
pub const QUESTION_TOPIC: &str = "ask-person";
pub const NOTIFY_TOPIC: &str = "notify-person";
pub const TOKEN_HEADER: &str = "X-Resume-Token";
const TYPE: &str = "type";

/// One record taken: the topic, the three headers and the message.
#[derive(Clone, Debug)]
pub struct Record {
    pub topic: String,
    pub kind: String,
    pub spec: String,
    pub graph_id: String,
    pub message: Value,
}

fn published() -> &'static Mutex<Vec<Record>> {
    static PUBLISHED: OnceLock<Mutex<Vec<Record>>> = OnceLock::new();
    PUBLISHED.get_or_init(|| Mutex::new(Vec::new()))
}

fn failing() -> &'static Mutex<HashSet<String>> {
    static FAILING: OnceLock<Mutex<HashSet<String>>> = OnceLock::new();
    FAILING.get_or_init(|| Mutex::new(HashSet::new()))
}

fn field<'a>(map: &'a Value, key: &str) -> Option<&'a Value> {
    match map {
        Value::Map(entries) => entries
            .iter()
            .find(|(name, _)| name.as_str() == Some(key))
            .map(|(_, value)| value),
        _ => None,
    }
}

/// The publisher fails for this message type from now on: question, answer or notification.
pub fn fail(kind: &str) {
    failing().lock().expect("failing").insert(kind.to_string());
}

/// The broker is back for every message type.
pub fn all_up() {
    failing().lock().expect("failing").clear();
}

/// The records of one transaction, in the order they were taken.
pub fn records_for(correlation_id: &str) -> Vec<Record> {
    published()
        .lock()
        .expect("published")
        .iter()
        .filter(|record| {
            field(&record.message, "correlation_id").and_then(Value::as_str) == Some(correlation_id)
        })
        .cloned()
        .collect()
}

/// The types of one transaction's records, in the order they were taken.
pub fn kinds_for(correlation_id: &str) -> Vec<String> {
    records_for(correlation_id)
        .into_iter()
        .map(|record| record.kind)
        .collect()
}

/// The messages of one type of one transaction, in the order they were taken.
pub fn messages_for(correlation_id: &str, kind: &str) -> Vec<Value> {
    records_for(correlation_id)
        .into_iter()
        .filter(|record| record.kind == kind)
        .map(|record| record.message)
        .collect()
}

/// The token of a question's resume link, which only a reader of the question topic holds.
pub fn token_of(question: &Value) -> String {
    field(question, "resume")
        .and_then(|resume| field(resume, "headers"))
        .and_then(|headers| field(headers, TOKEN_HEADER))
        .and_then(Value::as_str)
        .expect("the question's resume link carries the token")
        .to_string()
}

/// The stand-in function.
pub struct AskPublisherDouble;

#[async_trait]
impl ComposableFunction for AskPublisherDouble {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let kind = headers.get(TYPE).cloned();
        if kind
            .as_ref()
            .is_some_and(|kind| failing().lock().expect("failing").contains(kind))
        {
            return Err(AppError::new(503, "the broker is down"));
        }
        let (Some(topic), Some(kind), true) = (headers.get("topic"), kind, input.body().is_map())
        else {
            return Err(AppError::new(
                400,
                "a record needs a topic header, a type header and a message",
            ));
        };
        published().lock().expect("published").push(Record {
            topic: topic.clone(),
            kind,
            spec: headers.get("spec").cloned().unwrap_or_default(),
            graph_id: headers.get("graph_id").cloned().unwrap_or_default(),
            message: input.body().clone(),
        });
        EventEnvelope::new().set_body(true)
    }
}

/// Register the stand-in under [`ROUTE`] - a private function, as an installation's own publisher
/// would be.
pub fn register(platform: &Platform) {
    platform
        .register_private(ROUTE, Arc::new(AskPublisherDouble), 10)
        .expect(ROUTE);
}
