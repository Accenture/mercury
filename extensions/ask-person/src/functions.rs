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

//! Rust port of the Java `AskPerson`, `AskAnswer` and `NotifyPerson`
//! (`org.platformlambda.askperson`): the three functions of the ask-a-person protocol (RFC-0022),
//! each reached with `graph.task`.
//!
//! - **`ask.person`** (section 4.1): a graph node calls it before it suspends. The function builds
//!   the question, issues the resume token and publishes one question message to the question
//!   topic. It fails when the question could not be published, since a wait that nobody can answer
//!   must not begin. One question for each suspension: a request that is one iteration of a
//!   `for_each` is refused before anything is published.
//! - **`ask.answer`** (section 4.2): the node at which a resumed run continues calls it. A request
//!   without a token is not a reply and is answered `{accepted: false}`, so that the graph holds
//!   again. A request with a token is verified - the signature, the graph and the transaction, the
//!   expiry, the question, the screening, who answered, the answers - and its answer is published
//!   to the notify topic before it is returned, so "answered" on the topic and "resumed" in the
//!   engine never disagree. A refusal is an error with the status of the specification; the
//!   graph's handler stages it and holds again.
//! - **`notify.person`** (section 4.3): publishes one notification - a progress advisory, the
//!   outcome of a run - to the notify topic. A notification asks for nothing. A graph gives the
//!   node a handler of its own, so that a broker that is down never stops a run for a notification.
//!
//! Telemetry: the span of `ask.person` and of `ask.answer` is annotated with the question's id,
//! and the topic is in the publish function's span. A log line holds ids, the number of items, the
//! screening, the kind of who answered and the gateway; never the token, a text of the question,
//! an answer or a person's id.

use std::collections::HashMap;

use async_trait::async_trait;
use platform_core::{preload, AppError, ComposableFunction, EventEnvelope, Platform, PostOffice};
use rmpv::Value;

use crate::protocol::{
    AskProtocol, ACCEPTED, ANSWERED_BY, EXPIRES_AT, ITEMS, KIND, QUESTION_ID, SCREENING, VIA,
    X_GRAPH_ID,
};
use crate::value::{get, is_true, list, value_of};

/// The three routes.
pub const ASK_PERSON: &str = "ask.person";
pub const ASK_ANSWER: &str = "ask.answer";
pub const NOTIFY_PERSON: &str = "notify.person";

/// The graph of a request, as the log line names it.
fn graph_of(headers: &HashMap<String, String>) -> &str {
    headers.get(X_GRAPH_ID).map_or("null", String::as_str)
}

/// `ask.person` - registered by the preload inventory when the application links this crate;
/// `worker.instances.ask.person` sets how many run at once (default 50).
#[preload(
    route = "ask.person",
    instances = 50,
    env_instances = "worker.instances.ask.person"
)]
pub struct AskPerson;

#[async_trait]
impl ComposableFunction for AskPerson {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let platform = Platform::get_instance();
        let po = PostOffice::new(&platform);
        let result = AskProtocol::on_platform(&platform)
            .ask(&headers, input.body())
            .await?;
        let nothing = Value::Nil;
        let question = get(&result, "question").unwrap_or(&nothing);
        let id = value_of(get(&result, QUESTION_ID));
        let items = list(get(question, ITEMS)).map_or(0, <[Value]>::len);
        po.annotate_trace(QUESTION_ID, &id);
        log::info!(
            "ask.person question {id} of graph {} - {items} item(s), screening {}, expires {}",
            graph_of(&headers),
            value_of(get(question, SCREENING)),
            value_of(get(&result, EXPIRES_AT))
        );
        Ok(EventEnvelope::new().set_raw_body(result))
    }
}

/// `ask.answer` - registered by the preload inventory when the application links this crate;
/// `worker.instances.ask.answer` sets how many run at once (default 50).
#[preload(
    route = "ask.answer",
    instances = 50,
    env_instances = "worker.instances.ask.answer"
)]
pub struct AskAnswer;

#[async_trait]
impl ComposableFunction for AskAnswer {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let platform = Platform::get_instance();
        let po = PostOffice::new(&platform);
        let result = AskProtocol::on_platform(&platform)
            .answer(&headers, input.body())
            .await?;
        if is_true(get(&result, ACCEPTED)) {
            let nothing = Value::Nil;
            let by = get(&result, ANSWERED_BY).unwrap_or(&nothing);
            let id = value_of(get(&result, QUESTION_ID));
            po.annotate_trace(QUESTION_ID, &id);
            log::info!(
                "ask.answer question {id} of graph {} is answered - kind {}, via {}",
                graph_of(&headers),
                value_of(get(by, KIND)),
                value_of(get(by, VIA))
            );
        }
        Ok(EventEnvelope::new().set_raw_body(result))
    }
}

/// `notify.person` - registered by the preload inventory when the application links this crate;
/// `worker.instances.notify.person` sets how many run at once (default 50).
#[preload(
    route = "notify.person",
    instances = 50,
    env_instances = "worker.instances.notify.person"
)]
pub struct NotifyPerson;

#[async_trait]
impl ComposableFunction for NotifyPerson {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let platform = Platform::get_instance();
        let result = AskProtocol::on_platform(&platform)
            .notify_person(&headers, input.body())
            .await?;
        log::info!(
            "notify.person notification {} of graph {}",
            value_of(get(&result, "id")),
            graph_of(&headers)
        );
        Ok(EventEnvelope::new().set_raw_body(result))
    }
}
