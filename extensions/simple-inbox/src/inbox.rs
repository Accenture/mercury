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

//! Rust port of the Java `SimpleInbox` (`org.platformlambda.simpleinbox.SimpleInbox`): the Simple
//! inbox of the ask-a-person protocol (RFC-0022 section 13), a sample gateway that keeps no store.
//! A question becomes a Markdown file in a folder, an answer marks that file, a notification
//! becomes a file of its own, and a question whose expiry has passed is marked expired. The
//! gateway never deletes a file.
//!
//! The folder is the record. What the gateway remembers beside it lasts until it stops: where each
//! message's file is, read from the folder at the first message, and the answers that arrived
//! before their questions. A person may add comments to a file, archive it or delete it; the first
//! four lines are the gateway's.
//!
//! Messages have no order and may repeat (section 9.6): a message whose file exists changes
//! nothing, an answer without a file is kept until its question arrives, and the first answer to
//! arrive stands.
//!
//! The type knows no platform: it is given its folder, its time zone and, with each call, the
//! time, so the shared vector file drives it without a broker.

use std::collections::{HashMap, VecDeque};
use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, OnceLock};

use ask_person::{ANSWER, NOTIFICATION};
use platform_core::{AppConfigReader, AppError};
use rmpv::Value;

use crate::message::{self, EXPIRES_AT, ID, QUESTION_ID};
use crate::page::{self, Header};
use crate::text::{self, get, text_at, Zone};

/// The key of the folder, and the folder of an application that sets none.
pub const FOLDER_KEY: &str = "simple.inbox.folder";
pub const DEFAULT_FOLDER: &str = "/tmp/questions/inbox";
/// The answers that are kept for a question that has not arrived; the oldest goes when another
/// comes.
pub const KEPT_MOST: usize = 1000;
/// What a message did.
pub const WRITTEN: &str = "written";
pub const MARKED: &str = "marked";
pub const KEPT: &str = "kept";
pub const UNCHANGED: &str = "unchanged";
pub const IGNORED: &str = "ignored";
const MARKDOWN: &str = ".md";

/// What a message did - written, marked, kept, unchanged or ignored - and the file it concerns.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Outcome {
    pub outcome: &'static str,
    pub file: Option<String>,
}

impl Outcome {
    fn of(outcome: &'static str, file: Option<String>) -> Outcome {
        Outcome { outcome, file }
    }
}

/// Why a message was not taken in.
#[derive(Debug)]
pub enum InboxError {
    /// Status 400: a message that the inbox cannot write.
    Refused(AppError),
    /// The folder could not be read or written.
    Folder(io::Error),
}

impl From<io::Error> for InboxError {
    fn from(error: io::Error) -> InboxError {
        InboxError::Folder(error)
    }
}

/// What the gateway remembers beside its folder, until it stops.
#[derive(Default)]
struct Memory {
    /// Where each message's file is, by the message's id.
    known: HashMap<String, String>,
    /// The expiry of each open question.
    open: HashMap<String, i64>,
    /// The answers that arrived before their questions, the oldest first.
    kept: VecDeque<(String, Value)>,
    loaded: bool,
}

/// The inbox over a folder.
pub struct SimpleInbox {
    folder: PathBuf,
    zone: Zone,
    memory: Mutex<Memory>,
}

impl SimpleInbox {
    /// An inbox over `folder`, which is created when it is not there; `zone` is the local time of
    /// the file names and of the times on a page.
    pub fn new(folder: impl Into<PathBuf>, zone: Zone) -> SimpleInbox {
        SimpleInbox {
            folder: folder.into(),
            zone,
            memory: Mutex::new(Memory::default()),
        }
    }

    /// The inbox of this application: the folder of `simple.inbox.folder` in the machine's time
    /// zone.
    pub fn shared() -> Arc<SimpleInbox> {
        static SHARED: OnceLock<Arc<SimpleInbox>> = OnceLock::new();
        SHARED
            .get_or_init(|| {
                let folder =
                    AppConfigReader::get_instance().get_property_or(FOLDER_KEY, DEFAULT_FOLDER);
                Arc::new(SimpleInbox::new(folder, Zone::System))
            })
            .clone()
    }

    pub fn folder(&self) -> &Path {
        &self.folder
    }

    /// What a message of the question topic or of the notify topic did. `body` is the message as
    /// the flow adapter hands it over, `now` the time in epoch milliseconds. A message that the
    /// inbox cannot write is refused with status 400.
    pub fn intake(&self, body: &Value, now: i64) -> Result<Outcome, InboxError> {
        let Some(kind) = message::read(body).map_err(InboxError::Refused)? else {
            return Ok(Outcome::of(IGNORED, None));
        };
        let mut memory = self.memory.lock().unwrap_or_else(|e| e.into_inner());
        self.load(&mut memory)?;
        Ok(if kind == ANSWER {
            self.answer(&mut memory, body)?
        } else {
            self.write(&mut memory, kind, body, now)?
        })
    }

    /// Marks every open question whose expiry has passed, and answers with the files that were
    /// marked, in the order of their names. Nobody announces an expiry (section 9.6), so the
    /// application calls this on a timer.
    pub fn sweep(&self, now: i64) -> io::Result<Vec<String>> {
        let mut memory = self.memory.lock().unwrap_or_else(|e| e.into_inner());
        self.load(&mut memory)?;
        let mut due: Vec<(String, Option<String>)> = memory
            .open
            .iter()
            .filter(|(_, expiry)| **expiry < now)
            .map(|(id, _)| (id.clone(), memory.known.get(id).cloned()))
            .collect();
        // by file name, a question without one last
        due.sort_by(|a, b| match (&a.1, &b.1) {
            (Some(a), Some(b)) => text::java_cmp(a, b),
            (a, b) => b.is_some().cmp(&a.is_some()),
        });
        let mut marked = Vec::new();
        for (id, _) in due {
            if self.expire(&mut memory, &id, now)? {
                marked.extend(memory.known.get(&id).cloned());
            }
        }
        Ok(marked)
    }

    /// A question whose file exists changes nothing; otherwise the message becomes a file.
    fn write(
        &self,
        memory: &mut Memory,
        kind: &str,
        message: &Value,
        now: i64,
    ) -> io::Result<Outcome> {
        let id = text_at(message, ID).to_string();
        if let Some(existing) = self.find(memory, &id) {
            return Ok(Outcome::of(UNCHANGED, Some(existing)));
        }
        fs::create_dir_all(&self.folder)?;
        let name = if kind == NOTIFICATION {
            let name = self.free_name(&page::file_base(message, self.zone, "-notification"));
            self.save(&name, &page::notification(message, self.zone))?;
            name
        } else {
            let answer = memory
                .kept
                .iter()
                .position(|(question, _)| *question == id)
                .and_then(|at| memory.kept.remove(at))
                .map(|(_, answer)| answer);
            let expired = text::instant_of(get(message, EXPIRES_AT)).is_some_and(|at| at < now);
            let state = if answer.is_some() {
                page::ANSWERED
            } else if expired {
                page::EXPIRED
            } else {
                page::OPEN
            };
            let name = self.free_name(&page::file_base(message, self.zone, ""));
            let text = page::question(message, state, answer.as_ref(), self.zone);
            self.save(&name, &text)?;
            remember(memory, &id, page::header_of(&text).as_ref());
            name
        };
        memory.known.insert(id, name.clone());
        Ok(Outcome::of(WRITTEN, Some(name)))
    }

    /// An answer marks its question's file once, and is kept when the file is not there.
    fn answer(&self, memory: &mut Memory, message: &Value) -> io::Result<Outcome> {
        let id = text_at(message, QUESTION_ID).to_string();
        let Some(name) = self.find(memory, &id) else {
            if !memory.kept.iter().any(|(question, _)| *question == id) {
                if memory.kept.len() >= KEPT_MOST {
                    memory.kept.pop_front();
                }
                memory.kept.push_back((id, message.clone()));
            }
            return Ok(Outcome::of(KEPT, None));
        };
        let text = self.read(&name)?;
        let header = text.as_deref().and_then(page::header_of);
        memory.open.remove(&id);
        let (Some(text), Some(header)) = (text, header) else {
            return Ok(Outcome::of(UNCHANGED, Some(name)));
        };
        if header.id != id || !matches!(header.state.as_deref(), Some(page::OPEN | page::EXPIRED)) {
            return Ok(Outcome::of(UNCHANGED, Some(name)));
        }
        let line = page::answered_line(message, self.zone);
        self.save(
            &name,
            &page::with_state(&text, &header, page::ANSWERED, Some(&line)),
        )?;
        Ok(Outcome::of(MARKED, Some(name)))
    }

    /// True when the question's file was marked expired; what the file says now decides, not what
    /// is remembered.
    fn expire(&self, memory: &mut Memory, id: &str, now: i64) -> io::Result<bool> {
        let name = self.find(memory, id);
        let text = match &name {
            Some(name) => self.read(name)?,
            None => None,
        };
        let header = text
            .as_deref()
            .and_then(page::header_of)
            .filter(|header| header.id == id);
        let (Some(name), Some(text), Some(header)) = (name, text, header) else {
            memory.open.remove(id);
            return Ok(false);
        };
        remember(memory, id, Some(&header));
        if header.state.as_deref() != Some(page::OPEN) || !header.expiry.is_some_and(|at| at < now)
        {
            return Ok(false);
        }
        self.save(
            &name,
            &page::with_state(&text, &header, page::EXPIRED, None),
        )?;
        memory.open.remove(id);
        Ok(true)
    }

    /// Where a message's file is, or `None`: a file that a person moved or deleted is not there.
    fn find(&self, memory: &mut Memory, id: &str) -> Option<String> {
        let name = memory.known.get(id)?.clone();
        if self.folder.join(&name).is_file() {
            return Some(name);
        }
        memory.known.remove(id);
        memory.open.remove(id);
        None
    }

    /// Reads the folder once: which message each file holds, and which questions are open.
    fn load(&self, memory: &mut Memory) -> io::Result<()> {
        if memory.loaded {
            return Ok(());
        }
        if !self.folder.is_dir() {
            memory.loaded = true;
            return Ok(());
        }
        let mut names = Vec::new();
        for entry in fs::read_dir(&self.folder)? {
            let entry = entry?;
            // a name that is not text is not one this gateway wrote
            if let Some(name) = entry.file_name().to_str() {
                if name.ends_with(MARKDOWN) && entry.path().is_file() {
                    names.push(name.to_string());
                }
            }
        }
        names.sort_by(|a, b| text::java_cmp(a, b));
        for name in names {
            let Some(header) = self.read(&name)?.as_deref().and_then(page::header_of) else {
                continue;
            };
            if !memory.known.contains_key(&header.id) {
                memory.known.insert(header.id.clone(), name);
                if header.kind == page::QUESTION {
                    remember(memory, &header.id, Some(&header));
                }
            }
        }
        memory.loaded = true;
        Ok(())
    }

    /// A file's text, or `None` for one that is not text in UTF-8, which this gateway did not
    /// write.
    fn read(&self, name: &str) -> io::Result<Option<String>> {
        Ok(String::from_utf8(fs::read(self.folder.join(name))?).ok())
    }

    /// A name that no file of the folder has: the base, or the base with a counter from 2.
    fn free_name(&self, base: &str) -> String {
        let mut name = format!("{base}{MARKDOWN}");
        let mut counter = 2;
        while self.folder.join(&name).exists() {
            name = format!("{base}-{counter}{MARKDOWN}");
            counter += 1;
        }
        name
    }

    /// Writes a file whole: a reader sees the text before or the text after, never a part of it.
    fn save(&self, name: &str, text: &str) -> io::Result<()> {
        let draft = self.folder.join(format!(".{name}.tmp"));
        fs::write(&draft, text)?;
        fs::rename(&draft, self.folder.join(name))
    }
}

/// An open question with an expiry that can be read is one that a sweep looks at again.
fn remember(memory: &mut Memory, id: &str, header: Option<&Header>) {
    match header {
        Some(Header {
            state: Some(state),
            expiry: Some(expiry),
            ..
        }) if state == page::OPEN => {
            memory.open.insert(id.to_string(), *expiry);
        }
        _ => {
            memory.open.remove(id);
        }
    }
}
