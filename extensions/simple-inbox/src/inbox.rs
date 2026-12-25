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
//! A comment travels (section 9.7). A sweep reads the comments that a person or an agent wrote into
//! the files of the questions that wait, and hands the ones it has not published to its caller,
//! which publishes them and says so. The comment of another gateway becomes a line of its
//! question's file.
//!
//! The folder is the record. What the gateway remembers beside it lasts until it stops: where each
//! message's file is, read from the folder at the first message, the answers and the comments that
//! arrived before their questions, and which comments it has published. A person may add comments
//! to a file, archive it or delete it; the first four lines are the gateway's.
//!
//! Messages have no order and may repeat (section 9.6): a message whose file exists changes
//! nothing, an answer or a comment without a file is kept until its question arrives, and the
//! first answer to arrive stands.
//!
//! The type knows no platform: it is given its folder, its time zone and, with each call, the
//! time, so the shared vector file drives it without a broker.

use std::collections::{HashMap, HashSet, VecDeque};
use std::fs;
use std::io;
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex, OnceLock};

use ask_person::{ANSWER, COMMENT, NOTIFICATION};
use platform_core::{AppConfigReader, AppError};
use rmpv::Value;

use crate::comment;
use crate::message::{self, EXPIRES_AT, ID, QUESTION_ID, TIME};
use crate::page::{self, Header};
use crate::text::{self, get, text_at, Zone};

/// The key of the folder, and the folder of an application that sets none.
pub const FOLDER_KEY: &str = "simple.inbox.folder";
pub const DEFAULT_FOLDER: &str = "/tmp/questions/inbox";
/// The answers that are kept for a question that has not arrived, and as many comments; the
/// oldest goes when another comes.
pub const KEPT_MOST: usize = 1000;
/// What a message did.
pub const WRITTEN: &str = "written";
pub const MARKED: &str = "marked";
pub const KEPT: &str = "kept";
pub const ADDED: &str = "added";
pub const UNCHANGED: &str = "unchanged";
pub const IGNORED: &str = "ignored";
const MARKDOWN: &str = ".md";

/// What a message did - written, marked, added, kept, unchanged or ignored - and the file it
/// concerns.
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

/// What a sweep did: the files that it marked expired, in the order of their names, and the
/// comments of the files that the inbox has not published, as messages. The caller publishes each
/// and tells [`SimpleInbox::published`].
#[derive(Debug, Clone, Default, PartialEq)]
pub struct Swept {
    pub expired: Vec<String>,
    pub comments: Vec<Value>,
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
    /// The open questions: the ones that a sweep looks at, for their expiry and their comments.
    watched: HashSet<String>,
    /// The answers that arrived before their questions, the oldest first.
    kept: VecDeque<(String, Value)>,
    /// The comments that arrived before their questions, by their own ids, the oldest first.
    kept_comments: VecDeque<(String, Value)>,
    /// The questions that this inbox marked answered or expired and has not read to their end.
    closed: HashSet<String>,
    /// The comments of each question that a sweep handed over and the publisher took.
    published: HashMap<String, HashSet<String>>,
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
        } else if kind == COMMENT {
            self.comment(&mut memory, body)?
        } else {
            self.write(&mut memory, kind, body, now)?
        })
    }

    /// Marks every open question whose expiry has passed, and reads the comments of every question
    /// that is open, or that this inbox closed and has not read to its end. Nobody announces an
    /// expiry (section 9.6), and a comment is a line that a person or an agent wrote into a file,
    /// so the application calls this on a timer.
    pub fn sweep(&self, now: i64) -> io::Result<Swept> {
        let mut memory = self.memory.lock().unwrap_or_else(|e| e.into_inner());
        self.load(&mut memory)?;
        let ids: Vec<String> = memory.watched.union(&memory.closed).cloned().collect();
        let mut found = Vec::new();
        for id in ids {
            if let Some(name) = self.find(&mut memory, &id) {
                found.push((name, id));
            }
        }
        found.sort_by(|a, b| text::java_cmp(&a.0, &b.0));
        let mut swept = Swept::default();
        for (name, id) in found {
            self.look(&mut memory, &id, &name, now, &mut swept)?;
        }
        Ok(swept)
    }

    /// A comment that a sweep handed over is published: no later sweep hands it over again. One
    /// that the publisher did not take is not told here, and goes to the next sweep.
    pub fn published(&self, comment: &Value) {
        let mut memory = self.memory.lock().unwrap_or_else(|e| e.into_inner());
        let id = text_at(comment, QUESTION_ID);
        if memory.watched.contains(id) || memory.closed.contains(id) {
            memory
                .published
                .entry(id.to_string())
                .or_default()
                .insert(text_at(comment, ID).to_string());
        }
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
            let mut text = page::question(message, state, answer.as_ref(), self.zone);
            for kept in kept_for(memory, &id) {
                text = comment::with(&text, &comment::line(&kept, self.zone));
            }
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
        memory.watched.remove(&id);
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
        memory.closed.insert(id);
        Ok(Outcome::of(MARKED, Some(name)))
    }

    /// A comment of another gateway becomes a line of its question's file, once. A comment that
    /// this inbox published is in the file already, and one without a file is kept until the
    /// question arrives.
    fn comment(&self, memory: &mut Memory, message: &Value) -> io::Result<Outcome> {
        let question_id = text_at(message, QUESTION_ID).to_string();
        let id = text_at(message, ID).to_string();
        let Some(name) = self.find(memory, &question_id) else {
            if !memory.kept_comments.iter().any(|(kept, _)| *kept == id) {
                if memory.kept_comments.len() >= KEPT_MOST {
                    memory.kept_comments.pop_front();
                }
                memory.kept_comments.push_back((id, message.clone()));
            }
            return Ok(Outcome::of(KEPT, None));
        };
        let text = self.read(&name)?;
        let header = text
            .as_deref()
            .and_then(page::header_of)
            .filter(|header| header.kind == page::QUESTION && header.id == question_id);
        let (Some(text), Some(_)) = (text, header) else {
            return Ok(Outcome::of(UNCHANGED, Some(name)));
        };
        let line = comment::line(message, self.zone);
        let held = text.split('\n').any(|each| each == line)
            || comment::of(&text, self.zone)
                .iter()
                .any(|own| text_at(own, ID) == id);
        if held {
            return Ok(Outcome::of(UNCHANGED, Some(name)));
        }
        self.save(&name, &comment::with(&text, &line))?;
        Ok(Outcome::of(ADDED, Some(name)))
    }

    /// One question of a sweep. What the file says now decides, not what is remembered: an open
    /// question whose expiry has passed is marked, and the comments of a question that is open, or
    /// that this inbox closed, are read. A closed question is read until a sweep finds no comment
    /// there that it has not handed over.
    fn look(
        &self,
        memory: &mut Memory,
        id: &str,
        name: &str,
        now: i64,
        swept: &mut Swept,
    ) -> io::Result<()> {
        let text = self.read(name)?;
        let header = text
            .as_deref()
            .and_then(page::header_of)
            .filter(|header| header.kind == page::QUESTION && header.id == id);
        let (Some(mut text), Some(header)) = (text, header) else {
            forget(memory, id);
            return Ok(());
        };
        let open = header.state.as_deref() == Some(page::OPEN);
        let reads = open || memory.closed.contains(id);
        remember(memory, id, Some(&header));
        if open && header.expiry.is_some_and(|at| at < now) {
            text = page::with_state(&text, &header, page::EXPIRED, None);
            self.save(name, &text)?;
            memory.watched.remove(id);
            memory.closed.insert(id.to_string());
            swept.expired.push(name.to_string());
        }
        if !reads {
            forget(memory, id);
            return Ok(());
        }
        let told = memory.published.get(id);
        let fresh: Vec<Value> = comment::of(&text, self.zone)
            .into_iter()
            .filter(|comment| !told.is_some_and(|told| told.contains(text_at(comment, ID))))
            .collect();
        if fresh.is_empty() && memory.closed.remove(id) {
            memory.published.remove(id);
        }
        swept.comments.extend(fresh);
        Ok(())
    }

    /// Where a message's file is, or `None`: a file that a person moved or deleted is not there.
    fn find(&self, memory: &mut Memory, id: &str) -> Option<String> {
        let name = memory.known.get(id)?.clone();
        if self.folder.join(&name).is_file() {
            return Some(name);
        }
        memory.known.remove(id);
        forget(memory, id);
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

/// An open question is one that a sweep looks at again, for its expiry and for its comments.
fn remember(memory: &mut Memory, id: &str, header: Option<&Header>) {
    if header.is_some_and(|header| header.state.as_deref() == Some(page::OPEN)) {
        memory.watched.insert(id.to_string());
    } else {
        memory.watched.remove(id);
    }
}

/// A question that a sweep no longer looks at.
fn forget(memory: &mut Memory, id: &str) {
    memory.watched.remove(id);
    memory.closed.remove(id);
    memory.published.remove(id);
}

/// The comments that were kept for a question, in the order of their times, and no longer kept.
fn kept_for(memory: &mut Memory, question_id: &str) -> Vec<Value> {
    let mut waiting = Vec::new();
    memory.kept_comments.retain(|(_, comment)| {
        let mine = text_at(comment, QUESTION_ID) == question_id;
        if mine {
            waiting.push(comment.clone());
        }
        !mine
    });
    waiting.sort_by(|a, b| {
        text::instant_of(get(a, TIME))
            .cmp(&text::instant_of(get(b, TIME)))
            .then_with(|| text::java_cmp(text_at(a, ID), text_at(b, ID)))
    });
    waiting
}
