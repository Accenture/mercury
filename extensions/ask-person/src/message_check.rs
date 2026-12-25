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

//! Rust port of the Java `MessageCheck` (`org.platformlambda.askperson.MessageCheck`): what a
//! consumer of the two topics does with a message (RFC-0022 section 9.1). It accepts a message of a
//! type it knows, ignores a field it does not know and a message whose type it does not know, and
//! refuses another major version. A gateway written in Rust - the Simple inbox is one - calls it
//! before it reads a message.
//!
//! The engine publishes a question, an answer and a notification. A comment is a gateway's message
//! (section 9.7): the engine neither publishes nor reads one, and a gateway finds here what a
//! comment needs.

use rmpv::Value;

use crate::value::{get, java_is_blank, text};

/// The message format every message names.
pub const SPEC: &str = "ask-person/1";
/// The three message types of the engine, and the gateways' fourth.
pub const QUESTION: &str = "question";
pub const ANSWER: &str = "answer";
pub const NOTIFICATION: &str = "notification";
pub const COMMENT: &str = "comment";
const SPEC_FIELD: &str = "spec";
const TYPE_FIELD: &str = "type";
const COMMON: [&str; 4] = ["id", "time", "graph_id", "correlation_id"];

/// What to do with a message.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Verdict {
    Accept,
    Ignore,
    Refuse,
}

impl Verdict {
    /// The verdict in lower case, as the shared vector file names it.
    pub fn name(&self) -> &'static str {
        match self {
            Verdict::Accept => "accept",
            Verdict::Ignore => "ignore",
            Verdict::Refuse => "refuse",
        }
    }
}

/// A verdict and, for a refusal, why.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct MessageResult {
    pub verdict: Verdict,
    pub reason: Option<String>,
}

/// The check a consumer runs on a message as it was read from a topic.
pub struct MessageCheck;

impl MessageCheck {
    /// Whether to accept the message, ignore it or refuse it.
    pub fn of(message: &Value) -> MessageResult {
        let Some(spec) = text(get(message, SPEC_FIELD)).filter(|spec| !java_is_blank(spec)) else {
            return refuse("the message names no spec".to_string());
        };
        if spec != SPEC {
            return refuse(format!("{spec} is not a version this consumer reads"));
        }
        let Some((kind, needs)) = text(get(message, TYPE_FIELD)).and_then(needs_of) else {
            return MessageResult {
                verdict: Verdict::Ignore,
                reason: None,
            };
        };
        for field in COMMON.iter().chain(needs) {
            if get(message, field).is_none() {
                let article = if kind == ANSWER { "an" } else { "a" };
                return refuse(format!("{article} {kind} needs {field}"));
            }
        }
        MessageResult {
            verdict: Verdict::Accept,
            reason: None,
        }
    }
}

/// The type as this consumer knows it and the fields a message of the type needs.
fn needs_of(kind: &str) -> Option<(&'static str, &'static [&'static str])> {
    match kind {
        QUESTION => Some((
            QUESTION,
            &[
                "description",
                "summary",
                "items",
                "screening",
                "expires_at",
                "resume",
            ],
        )),
        ANSWER => Some((ANSWER, &["question_id", "answers", "answered_by"])),
        NOTIFICATION => Some((NOTIFICATION, &["summary"])),
        COMMENT => Some((COMMENT, &["question_id", "text", "by"])),
        _ => None,
    }
}

fn refuse(reason: String) -> MessageResult {
    MessageResult {
        verdict: Verdict::Refuse,
        reason: Some(reason),
    }
}
