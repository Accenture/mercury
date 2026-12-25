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

//! Rust ports of the Java `InboxIntake` and `InboxSweep` (`org.platformlambda.simpleinbox`): the two
//! functions of the Simple inbox, a sample gateway of the ask-a-person protocol.
//!
//! The folder's file work is blocking, so each function hands it to the runtime's blocking pool
//! and never holds an event worker with it (the Java functions run on virtual threads).

use std::collections::HashMap;
use std::sync::Arc;

use async_trait::async_trait;
use platform_core::{preload, AppError, ComposableFunction, EventEnvelope};
use rmpv::Value;

use crate::inbox::{InboxError, SimpleInbox};
use crate::text;

/// The route of [`InboxIntake`], the target of both topics.
pub const INTAKE_ROUTE: &str = "simple.inbox.intake";
/// The route of [`InboxSweep`], which the application's timer sends an event to.
pub const SWEEP_ROUTE: &str = "simple.inbox.sweep";
const UNAVAILABLE: i32 = 503;

/// The inbox a function works on: the one it was given, or the application's.
fn inbox_of(given: &Option<Arc<SimpleInbox>>) -> Arc<SimpleInbox> {
    given.clone().unwrap_or_else(SimpleInbox::shared)
}

fn stopped(error: tokio::task::JoinError) -> AppError {
    AppError::new(500, format!("the inbox's file work did not end - {error}"))
}

/// The target of both topics in `kafka-flow-adapter.yaml`: a message of the question topic or of
/// the notify topic is handed to the [`SimpleInbox`], which writes it into the folder.
///
/// A `task://` target is invoked directly by the flow adapter with the decoded record as the
/// body. A message that the inbox refuses - another version of the format, a question that has no
/// command - and a folder that cannot be written fail the invocation, so the adapter retries and
/// then writes the record to the binding's dead-letter topic.
///
/// The log line names the type, the outcome and the file. It never holds the message: a question
/// carries its resume token, and its text and an answer's may be personal data (ADR-0040).
#[preload(route = "simple.inbox.intake", instances = 10)]
#[derive(Default)]
pub struct InboxIntake {
    inbox: Option<Arc<SimpleInbox>>,
}

impl InboxIntake {
    /// The function over an inbox of the caller's, in place of the application's.
    pub fn over(inbox: Arc<SimpleInbox>) -> InboxIntake {
        InboxIntake { inbox: Some(inbox) }
    }
}

#[async_trait]
impl ComposableFunction for InboxIntake {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let inbox = inbox_of(&self.inbox);
        let body = input.body().clone();
        // Java String.valueOf(message.get("type")) for a map, "message" for anything else
        let kind = match &body {
            Value::Map(_) => match text::get(&body, "type") {
                None => "null".to_string(),
                Some(kind) => text::key_text(kind),
            },
            _ => "message".to_string(),
        };
        let outcome = tokio::task::spawn_blocking(move || inbox.intake(&body, text::now()))
            .await
            .map_err(stopped)?
            .map_err(|error| match error {
                InboxError::Refused(refusal) => refusal,
                InboxError::Folder(error) => {
                    log::error!(
                        "The inbox folder could not be written - {:?}: {error}",
                        error.kind()
                    );
                    AppError::new(UNAVAILABLE, "the inbox folder could not be written")
                }
            })?;
        let mut result = serde_json::Map::new();
        result.insert("outcome".to_string(), outcome.outcome.into());
        match outcome.file {
            None => log::info!("A message of type {kind} is {}", outcome.outcome),
            Some(file) => {
                log::info!("A message of type {kind} is {}: {file}", outcome.outcome);
                result.insert("file".to_string(), file.into());
            }
        }
        EventEnvelope::new().set_body(serde_json::Value::Object(result))
    }
}

/// Marks the open questions whose expiry has passed. Nobody announces an expiry (RFC-0022 section
/// 9.6), so the application sends this function an event on a timer.
#[preload(route = "simple.inbox.sweep")]
#[derive(Default)]
pub struct InboxSweep {
    inbox: Option<Arc<SimpleInbox>>,
}

impl InboxSweep {
    /// The function over an inbox of the caller's, in place of the application's.
    pub fn over(inbox: Arc<SimpleInbox>) -> InboxSweep {
        InboxSweep { inbox: Some(inbox) }
    }
}

#[async_trait]
impl ComposableFunction for InboxSweep {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        _input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let inbox = inbox_of(&self.inbox);
        let expired = tokio::task::spawn_blocking(move || inbox.sweep(text::now()))
            .await
            .map_err(stopped)?
            .map_err(|error| {
                log::error!(
                    "The inbox folder could not be read - {:?}: {error}",
                    error.kind()
                );
                AppError::new(UNAVAILABLE, "the inbox folder could not be read")
            })?;
        for file in &expired {
            log::info!("A question has expired: {file}");
        }
        EventEnvelope::new().set_body(serde_json::json!({ "expired": expired }))
    }
}
