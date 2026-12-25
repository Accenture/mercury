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

//! **The Simple inbox** - a sample gateway of the ask-a-person protocol (ADR-0043 in the Java
//! repository), the Rust twin of the Java `extensions/simple-inbox`
//! (`org.platformlambda.simpleinbox`). It writes each question as a Markdown file of `curl`
//! commands, marks the file when its answer arrives or its expiry passes, and writes each
//! notification as a file of its own. It is the inbox that an auto-pilot AI agent and a person
//! screen together, the sample from which a field writes a gateway of its own, and it shows how a
//! reply resumes a graph.
//!
//! | Module | Java class | Role |
//! |---|---|---|
//! | [`text`] | `InboxText` | the texts of a page, and how a time is read and written |
//! | [`message`] | `InboxMessage` | a message as this gateway reads it, and what it refuses |
//! | [`page`] | `InboxPage` | the Markdown file, and what its first lines say when read back |
//! | [`SimpleInbox`] | `SimpleInbox` | the folder, and what the gateway remembers beside it |
//! | [`InboxIntake`], [`InboxSweep`] | the classes of the same names | the `#[preload]` functions |
//!
//! The functions live in this library target, so that the tests link the same annotation
//! inventory the binary does.
//!
//! **Cross-engine contract.** The shared vector file `simple-inbox-vectors.json` (byte-identical
//! with the Java repository, which holds its generator) pins the pages, the file names and what
//! the folder holds after a run of messages.

mod functions;
mod inbox;
pub mod message;
pub mod page;
pub mod text;

pub use functions::{InboxIntake, InboxSweep, INTAKE_ROUTE, SWEEP_ROUTE};
pub use inbox::{
    InboxError, Outcome, SimpleInbox, DEFAULT_FOLDER, FOLDER_KEY, IGNORED, KEPT, KEPT_MOST, MARKED,
    UNCHANGED, WRITTEN,
};
pub use page::VIA;
pub use text::Zone;

/// The health route of `mercury-minimalist-kafka`, whose flow adapter binds the two topics to
/// [`INTAKE_ROUTE`]; naming it here keeps that library's annotation inventory linked.
pub const KAFKA_HEALTH_ROUTE: &str = minimalist_kafka::KAFKA_HEALTH_ROUTE;
