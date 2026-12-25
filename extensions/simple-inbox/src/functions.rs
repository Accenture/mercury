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

use ask_person::{PlatformPublisher, Publisher, COMMENT, SPEC};
use async_trait::async_trait;
use platform_core::{
    preload, AppConfigReader, AppError, ComposableFunction, EventEnvelope, Platform,
};
use rmpv::Value;

use crate::inbox::{InboxError, SimpleInbox};
use crate::message::{GRAPH_ID, QUESTION_ID};
use crate::text;

/// The route of [`InboxIntake`], the target of both topics.
pub const INTAKE_ROUTE: &str = "simple.inbox.intake";
/// The route of [`InboxSweep`], which the application's timer sends an event to.
pub const SWEEP_ROUTE: &str = "simple.inbox.sweep";
/// The key of the topic that a comment goes to, and the topic of an application that sets none:
/// the notify topic of the protocol.
pub const TOPIC_KEY: &str = "simple.inbox.comment.topic";
pub const DEFAULT_TOPIC: &str = "notify-person";
const PUBLISH_ROUTE: &str = "simple.kafka.notification";
const UNAVAILABLE: i32 = 503;

/// The topic of the comments: the notify topic of the protocol when the configuration names none
/// (Java `InboxSweep.topicOf`).
pub fn topic_of(configured: Option<&str>) -> String {
    let named = configured
        .unwrap_or_default()
        .trim_matches(|c: char| c <= ' ');
    if named.is_empty() {
        DEFAULT_TOPIC.to_string()
    } else {
        named.to_string()
    }
}

/// The topic that this application's comments go to: `simple.inbox.comment.topic`.
pub fn comment_topic() -> String {
    topic_of(Some(
        &AppConfigReader::get_instance().get_property_or(TOPIC_KEY, DEFAULT_TOPIC),
    ))
}

/// The inbox a function works on: the one it was given, or the application's.
fn inbox_of(given: &Option<Arc<SimpleInbox>>) -> Arc<SimpleInbox> {
    given.clone().unwrap_or_else(SimpleInbox::shared)
}

fn stopped(error: tokio::task::JoinError) -> AppError {
    AppError::new(500, format!("the inbox's file work did not end - {error}"))
}

/// The target of both topics in `kafka-flow-adapter.yaml`: a message of the question topic or of
/// the notify topic is handed to the [`SimpleInbox`], which writes it into the folder. A comment of
/// another gateway becomes a line of its question's file; a comment that this gateway published
/// comes back here, as every message of the notify topic does, and changes nothing.
///
/// A `task://` target is invoked directly by the flow adapter with the decoded record as the
/// body. A message that the inbox refuses - another version of the format, a question that has no
/// command - and a folder that cannot be written fail the invocation, so the adapter retries and
/// then writes the record to the binding's dead-letter topic.
///
/// The log line names the type, the outcome and the file. It never holds the message: a question
/// carries its resume token, and its text, an answer's and a comment's may be personal data
/// (ADR-0040).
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

/// Marks the open questions whose expiry has passed, and publishes the comments that a person or an
/// agent wrote into the files of the questions that wait (RFC-0022 sections 9.6 and 9.7). Nobody
/// announces an expiry, and a comment is a line in a file, so the application sends this function
/// an event on a timer.
///
/// A comment goes to the topic of `simple.inbox.comment.topic`, the notify topic, through
/// `simple.kafka.notification`, so that the other gateways show it. One that the broker did not
/// take stays unpublished and goes to the next sweep, and the comments behind it wait with it.
///
/// The log line names the question and the topic. It never holds a comment's text, which may be
/// personal data (ADR-0040).
#[preload(route = "simple.inbox.sweep")]
#[derive(Default)]
pub struct InboxSweep {
    inbox: Option<Arc<SimpleInbox>>,
    topic: Option<String>,
    publisher: Option<Arc<dyn Publisher>>,
}

impl InboxSweep {
    /// The function over an inbox of the caller's, in place of the application's.
    pub fn over(inbox: Arc<SimpleInbox>) -> InboxSweep {
        InboxSweep {
            inbox: Some(inbox),
            ..InboxSweep::default()
        }
    }

    /// The function over an inbox of the caller's that publishes its comments to `topic` through
    /// `publisher`, in place of the platform's `simple.kafka.notification`.
    pub fn publishing(
        inbox: Arc<SimpleInbox>,
        topic: &str,
        publisher: Arc<dyn Publisher>,
    ) -> InboxSweep {
        InboxSweep {
            inbox: Some(inbox),
            topic: Some(topic.to_string()),
            publisher: Some(publisher),
        }
    }

    /// Publishes the comments in their order and stops at the first that the publisher did not
    /// take; answers with how many were published.
    async fn publish(&self, inbox: &SimpleInbox, comments: &[Value]) -> usize {
        let topic = self.topic.clone().unwrap_or_else(comment_topic);
        let publisher: Arc<dyn Publisher> = match &self.publisher {
            Some(publisher) => publisher.clone(),
            None => Arc::new(PlatformPublisher::new(
                &Platform::get_instance(),
                PUBLISH_ROUTE,
            )),
        };
        let mut done = 0;
        for comment in comments {
            let question = text::text_at(comment, QUESTION_ID);
            let headers = [
                ("type".to_string(), COMMENT.to_string()),
                ("spec".to_string(), SPEC.to_string()),
                (
                    GRAPH_ID.to_string(),
                    text::text_at(comment, GRAPH_ID).to_string(),
                ),
            ];
            if !publisher.publish(&topic, &headers, comment).await {
                log::warn!(
                    "A comment on question {question} was not published to topic {topic} - \
                     the next sweep tries again"
                );
                break;
            }
            inbox.published(comment);
            done += 1;
            log::info!("A comment on question {question} is published to topic {topic}");
        }
        done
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
        let sweeping = inbox.clone();
        let swept = tokio::task::spawn_blocking(move || sweeping.sweep(text::now()))
            .await
            .map_err(stopped)?
            .map_err(|error| {
                log::error!(
                    "The inbox folder could not be read - {:?}: {error}",
                    error.kind()
                );
                AppError::new(UNAVAILABLE, "the inbox folder could not be read")
            })?;
        for file in &swept.expired {
            log::info!("A question has expired: {file}");
        }
        let published = if swept.comments.is_empty() {
            0
        } else {
            self.publish(&inbox, &swept.comments).await
        };
        EventEnvelope::new()
            .set_body(serde_json::json!({ "expired": swept.expired, "comments": published }))
    }
}
