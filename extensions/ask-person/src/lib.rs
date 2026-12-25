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

//! **Ask a person on a topic** - Rust port of the Java engine's `extensions/ask-person`
//! (`org.platformlambda.askperson`; design spec RFC-0022, `draft-design-specs/ask-a-person-protocol.md`
//! in the Java repo). The protocol is decided there as ADR-0043, which supersedes ADR-0039. It is
//! not released yet, and the current release ships ADR-0039's hold path.
//!
//! A graph that needs a person's answer calls `ask.person` and suspends. The function issues a
//! signed resume token and publishes one question, with the link a reply is sent to, to a topic. A
//! gateway that reads the topic shows the question to a person or to an agent and sends the reply
//! to the graph's own endpoint. The resumed run calls `ask.answer`, which verifies the reply and
//! publishes the answer to a second topic before the graph carries on. `notify.person` publishes a
//! notification, which asks for nothing.
//!
//! | Type | Java class | Role |
//! |---|---|---|
//! | [`AskProtocol`] | `AskProtocol` | the protocol: a question built and published, a reply verified, a notification |
//! | [`token`] | `ResumeToken` | the resume token, `v1.<payload>.<mac>` |
//! | [`json::canonical`] | `Json` | canonical JSON text, the form a token's payload is signed as |
//! | [`MessageCheck`] | `MessageCheck` | what a consumer of the two topics does with a message |
//! | [`AskSettings`] | `AskSettings` | the extension's six keys |
//! | [`Publisher`] | `Publisher` | where a message goes |
//! | [`PlatformPublisher`] | `PlatformPublisher` | the publisher through the route of `ask.publish.route` |
//! | [`AskPerson`], [`AskAnswer`], [`NotifyPerson`] | the classes of the same names | the `#[preload]` functions |
//!
//! The crate is opt-in: linking it registers the three routes (reference the crate from `main.rs`
//! so the linker keeps its registration inventory). It links no Kafka client: it publishes through
//! the route that `ask.publish.route` names, by default `simple.kafka.notification` of
//! `mercury-minimalist-kafka`.
//!
//! **Cross-engine contract.** The shared vector file `ask-person-vectors.json` (byte-identical
//! with the Java repository, which holds its generator) pins the token, the three functions'
//! results, messages and refusals, and what a consumer does with a message.

mod answer_check;
mod fields;
mod functions;
mod items;
pub mod json;
mod message_check;
mod platform_publisher;
mod protocol;
mod publisher;
mod settings;
pub mod token;
mod value;

pub use functions::{AskAnswer, AskPerson, NotifyPerson, ASK_ANSWER, ASK_PERSON, NOTIFY_PERSON};
pub use message_check::{
    MessageCheck, MessageResult, Verdict, ANSWER, COMMENT, NOTIFICATION, QUESTION, SPEC,
};
pub use platform_publisher::PlatformPublisher;
pub use protocol::{
    AskProtocol, Clock, Ids, ACCEPTED, ANSWERED_BY, EXPIRES_AT, ITEMS, KIND, QUESTION_ID,
    RESUME_TOKEN_HEADER, SCREENING, VIA, X_GRAPH_ID, X_ITERATION_INDEX, X_NODE,
};
pub use publisher::Publisher;
pub use settings::{
    AskSettings, GRAPH_ID, NOTIFY_TOPIC, PREVIOUS_KEY, PUBLISH_ROUTE, QUESTION_TOPIC, RESUME_URL,
    TOKEN_KEY,
};
