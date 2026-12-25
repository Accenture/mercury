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

//! Rust port of the Java `InboxComment` (`org.platformlambda.simpleinbox.InboxComment`): the
//! comments of a question's file (RFC-0022 sections 9.7 and 13). A comment travels: what a person
//! or an agent writes into a file is published as a message of the type `comment`, and the comment
//! of another gateway becomes a line of the file.
//!
//! A person or an agent writes a comment as a line of its own below the file's last comments
//! heading: `- YYYY-MM-DD HH:MM name: text`. The time is the folder's local time, the name is who
//! writes, and an agent signs as `name (ai)`. A text that begins with `@` and a name asks that one
//! to follow up: `@ai` and `@human` hand the question over.
//!
//! The id of such a comment is computed from the question and the line's parts. The file is
//! therefore all that the gateway needs: the same line is the same comment whenever it is read,
//! and a consumer that has seen the id changes nothing.
//!
//! The comment of another gateway is written as `- YYYY-MM-DD HH:MM [gateway] name (kind): text`.
//! A line whose name begins with a bracket is never published, so a comment does not go round.

use ask_person::{COMMENT, SPEC};
use rmpv::Value;

use crate::message::{CORRELATION_ID, GRAPH_ID, ID, KIND, QUESTION_ID, TIME, VIA as VIA_FIELD};
use crate::page::{self, VIA};
use crate::text::{self, get, Zone};

/// The heading below which a file's comments stand: the last one of the file counts.
pub(crate) const HEADING: &str = "## Comments";
pub(crate) const BY: &str = "by";
pub(crate) const REFER_TO: &str = "refer_to";
pub(crate) const TEXT: &str = "text";
const HUMAN: &str = "human";
const KINDS: [&str; 2] = ["ai", HUMAN];
const AFTER_A_NAME: [char; 6] = [':', ',', ';', '.', '!', '?'];
const IDENTITY_LEAD: &str = "- Question `";
const OF_GRAPH: &str = "` of graph `";
const CASE: &str = "`, case `";
const ID_LENGTH: usize = 32;
const STAMP_FROM: usize = 2;
const STAMP_TO: usize = 18;

/// The parts of a line that a person or an agent wrote.
struct Written<'a> {
    stamp: &'a str,
    time: i64,
    name: &'a str,
    kind: &'static str,
    text: &'a str,
    refer_to: Option<&'a str>,
}

/// The comments that a question's file holds below its last comments heading, as the messages
/// that this gateway publishes, in the order of their lines; none for a file whose third line a
/// person changed. `zone` is the folder's local time.
pub(crate) fn of(text: &str, zone: Zone) -> Vec<Value> {
    let lines: Vec<&str> = text.split('\n').collect();
    let Some(header) = page::header_of(text).filter(|header| header.kind == page::QUESTION) else {
        return Vec::new();
    };
    let (Some(at), Some((graph, correlation))) = (
        lines.iter().rposition(|line| *line == HEADING),
        identity_of(lines[2]),
    ) else {
        return Vec::new();
    };
    let mut found: Vec<(String, Value)> = Vec::new();
    for line in &lines[at + 1..] {
        let Some(written) = written(line, zone) else {
            continue;
        };
        let id = id_of(&header.id, &written);
        if !found.iter().any(|(seen, _)| *seen == id) {
            let message = message(&id, &header.id, graph, correlation, &written);
            found.push((id, message));
        }
    }
    found.into_iter().map(|(_, message)| message).collect()
}

/// The line of a comment that another gateway published: its time to the minute, the gateway in
/// brackets, who wrote it, and the text on one line, which begins with whom it asks to follow up.
/// `message` is a comment that the reader accepted.
pub(crate) fn line(message: &Value, zone: Zone) -> String {
    let by = get(message, BY).unwrap_or(&Value::Nil);
    let mut said = text::heading(text::text_at(message, TEXT));
    let refer = text::text(get(message, REFER_TO))
        .map(text::one_line)
        .unwrap_or_default();
    if !refer.is_empty() && !said.starts_with(&format!("@{refer}")) {
        said = format!("@{refer} {said}");
    }
    format!(
        "- {} [{}] {} ({}): {said}",
        text::minute(
            text::instant_of(get(message, TIME)).unwrap_or_default(),
            zone
        ),
        text::word(get(by, VIA_FIELD)),
        text::word(get(by, ID)),
        text::word(get(by, KIND))
    )
}

/// A file's text with a line at its end: below the last comment, or after one blank line.
pub(crate) fn with(text: &str, line: &str) -> String {
    let mut page = text.to_string();
    if !page.ends_with('\n') {
        page.push('\n');
    }
    let last = page
        .split('\n')
        .rev()
        .find(|each| !each.is_empty())
        .unwrap_or_default();
    if !last.starts_with("- ") && !page.ends_with("\n\n") {
        page.push('\n');
    }
    page.push_str(line);
    page.push('\n');
    page
}

/// The graph and the case of a question's third line, or `None` when a person changed that line.
fn identity_of(line: &str) -> Option<(&str, &str)> {
    let rest = line
        .get(IDENTITY_LEAD.len() + ID_LENGTH..)?
        .strip_prefix(OF_GRAPH)?;
    let at = rest.find(CASE)?;
    if !rest.ends_with('`') || rest.len() < at + CASE.len() + 1 {
        return None;
    }
    let graph = &rest[..at];
    let correlation = &rest[at + CASE.len()..rest.len() - 1];
    (text::said_text(graph) && text::said_text(correlation)).then_some((graph, correlation))
}

/// A line as a comment, or `None` for a line that is not in the form of one.
fn written(line: &str, zone: Zone) -> Option<Written<'_>> {
    let stamp = line.get(STAMP_FROM..STAMP_TO)?;
    let in_form = line.starts_with("- ")
        && line.as_bytes().get(STAMP_TO) == Some(&b' ')
        && stamp.bytes().enumerate().all(|(at, byte)| match at {
            4 | 7 => byte == b'-',
            10 => byte == b' ',
            13 => byte == b':',
            _ => byte.is_ascii_digit(),
        });
    if !in_form {
        return None;
    }
    let rest = &line[STAMP_TO + 1..];
    let at = rest.find(": ")?;
    if rest.starts_with('[') {
        return None;
    }
    let (mut name, mut kind) = (&rest[..at], HUMAN);
    for each in KINDS {
        if let Some(signed) = name.strip_suffix(&format!(" ({each})")) {
            (name, kind) = (signed, each);
            break;
        }
    }
    let name = text::trimmed(name);
    let said = text::trimmed(&rest[at + 2..]);
    if name.is_empty() || said.is_empty() {
        return None;
    }
    let number = |from: usize, to: usize| stamp[from..to].parse::<i64>().ok();
    let time = text::minute_instant(
        number(0, 4)?,
        number(5, 7)?,
        number(8, 10)?,
        number(11, 13)?,
        number(14, 16)?,
        zone,
    )?;
    Some(Written {
        stamp,
        time,
        name,
        kind,
        text: said,
        refer_to: refer_of(said),
    })
}

/// Who a text asks to follow up: the name after an at sign that begins the text, or `None`.
fn refer_of(said: &str) -> Option<&str> {
    let rest = said.strip_prefix('@')?;
    let end = rest.find(text::space).unwrap_or(rest.len());
    let name = rest[..end].trim_end_matches(AFTER_A_NAME);
    (!name.is_empty()).then_some(name)
}

/// The id of a comment: the same line of the same question is the same comment.
fn id_of(question_id: &str, written: &Written<'_>) -> String {
    let parts = [
        question_id,
        written.stamp,
        written.name,
        written.kind,
        written.text,
    ]
    .join("\n");
    let digest = ring::digest::digest(&ring::digest::SHA256, parts.as_bytes());
    let mut id: String = digest
        .as_ref()
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect();
    id.truncate(ID_LENGTH);
    id
}

fn message(
    id: &str,
    question_id: &str,
    graph: &str,
    correlation: &str,
    written: &Written<'_>,
) -> Value {
    let pair = |key: &str, value: &str| (Value::from(key), Value::from(value));
    let by = Value::Map(vec![
        pair(KIND, written.kind),
        pair(ID, written.name),
        pair(VIA_FIELD, VIA),
    ]);
    let mut entries = vec![
        pair("spec", SPEC),
        pair("type", COMMENT),
        pair(ID, id),
        pair(TIME, &text::iso(written.time)),
        pair(GRAPH_ID, graph),
        pair(CORRELATION_ID, correlation),
        pair(QUESTION_ID, question_id),
        pair(TEXT, written.text),
        (Value::from(BY), by),
    ];
    if let Some(name) = written.refer_to {
        entries.push(pair(REFER_TO, name));
    }
    Value::Map(entries)
}
