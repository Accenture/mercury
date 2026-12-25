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

//! Rust port of the Java `InboxPage` (`org.platformlambda.simpleinbox.InboxPage`): the Markdown file
//! of a question and of a notification (RFC-0022 section 13), and what its first lines say when
//! the file is read back.
//!
//! A question's file holds the summary, the facts of the question and, for each way to answer it,
//! one `curl` command that sends the reply to the resume link: yes and no, each option, a text to
//! fill in. A question of several items holds one command with a placeholder for each item, since
//! one reply answers them all. The command carries the resume token, so whoever can read the folder
//! can answer: the folder belongs to the person and the agent who screen it.
//!
//! The fourth line of a question's file carries its state. An answer and an expiry change that
//! line and nothing below it, so what a person or an agent added to the file stays.

use rmpv::Value;

use crate::comment;
use crate::message::{
    self, ANSWERED_BY, CHOICE, CONTEXT, CORRELATION_ID, DESCRIPTION, DETAILS, EXPIRES_AT, GRAPH_ID,
    HEADERS, ID, ITEMS, KIND, LABEL, METHOD, OPTIONS, PROMPT, QUESTION_ID, RESUME, SCREENING,
    SUMMARY, TIME, URL, VALUE, VIA as VIA_FIELD, YES_NO,
};
use crate::text::{self, entries, get, list, text_at, Zone};

/// The gateway's name in `answered_by.via`.
pub const VIA: &str = "simple-inbox";
pub(crate) const OPEN: &str = "open";
pub(crate) const ANSWERED: &str = "answered";
pub(crate) const EXPIRED: &str = "expired";
pub(crate) const QUESTION: &str = "Question";
pub(crate) const NOTIFICATION: &str = "Notification";
const STATE: &str = " - State: ";
const EXPIRES: &str = " - Expires: ";
const SCREENING_LEAD: &str = "- Screening: ";
const OF_GRAPH: &str = "` of graph ";
const FENCE: &str = "```";
const ITEM_FACTS: &str = "Facts of this item:";
const YOUR_TEXT: &str = "YOUR-TEXT";
const COMMENT_HINT: &str = "Add a comment as a line of its own: `- YYYY-MM-DD HH:MM name: text`; \
                            an agent signs as `name (ai)`. Begin the text with `@ai` or `@human` \
                            to hand the question over. The inbox sends a comment to the other \
                            gateways.";
const ID_LENGTH: usize = 32;
const HEADER_LINES: usize = 4;
const GRAPH_MOST: usize = 80;

/// What the first lines of a file say.
#[derive(Debug, Clone, PartialEq, Eq)]
pub(crate) struct Header {
    /// [`QUESTION`] or [`NOTIFICATION`].
    pub(crate) kind: &'static str,
    /// The message's id.
    pub(crate) id: String,
    /// A question's state; `None` for a notification and for a state line that a person changed.
    pub(crate) state: Option<String>,
    /// A question's expiry as the page shows it.
    pub(crate) expiry: Option<i64>,
    /// Where the state begins in the fourth line.
    state_at: usize,
}

/// What the first lines of a file's text say, or `None` for a file that this gateway did not
/// write.
pub(crate) fn header_of(text: &str) -> Option<Header> {
    let lines: Vec<&str> = text.split('\n').collect();
    if lines.len() < HEADER_LINES {
        return None;
    }
    for kind in [QUESTION, NOTIFICATION] {
        if let Some(id) = id_after(lines[2], &format!("- {kind} `")) {
            return Some(if kind == NOTIFICATION {
                Header {
                    kind,
                    id,
                    state: None,
                    expiry: None,
                    state_at: 0,
                }
            } else {
                question_header(id, lines[3])
            });
        }
    }
    None
}

fn id_after(line: &str, lead: &str) -> Option<String> {
    let rest = line.strip_prefix(lead)?;
    let id = rest.get(..ID_LENGTH)?;
    (message::is_id(id) && rest[ID_LENGTH..].starts_with(OF_GRAPH)).then(|| id.to_string())
}

fn question_header(id: String, line: &str) -> Header {
    let at = line.rfind(STATE);
    let state = at.map_or("", |at| &line[at + STATE.len()..]);
    let (Some(at), true, true) = (
        at,
        line.starts_with(SCREENING_LEAD),
        [OPEN, ANSWERED, EXPIRED].contains(&state),
    ) else {
        return Header {
            kind: QUESTION,
            id,
            state: None,
            expiry: None,
            state_at: 0,
        };
    };
    let before = &line[..at];
    let expiry = before
        .rfind(EXPIRES)
        .and_then(|begins| text::local_instant_of(&before[begins + EXPIRES.len()..]));
    Header {
        kind: QUESTION,
        id,
        state: Some(state.to_string()),
        expiry,
        state_at: at,
    }
}

/// A question's file with its state line changed, a line added below it when one is given, and
/// everything else as it was. `header` is what the file's first lines say, with a state.
pub(crate) fn with_state(text: &str, header: &Header, state: &str, line: Option<&str>) -> String {
    let mut lines: Vec<String> = text.split('\n').map(str::to_string).collect();
    lines[3] = format!("{}{STATE}{state}", &lines[3][..header.state_at]);
    if let Some(line) = line {
        lines.insert(HEADER_LINES, line.to_string());
    }
    lines.join("\n")
}

/// The line that says who answered a question, and when.
pub(crate) fn answered_line(answer: &Value, zone: Zone) -> String {
    let by = get(answer, ANSWERED_BY).unwrap_or(&Value::Nil);
    format!(
        "- Answered by `{}` ({}) through `{}` at {}",
        text::word(get(by, ID)),
        text::word(get(by, KIND)),
        text::word(get(by, VIA_FIELD)),
        local_at(answer, TIME, zone)
    )
}

/// The file's text of a question that the reader accepted: `state` is its state as it is written,
/// `answer` the answer that arrived before it, `zone` the folder's local time.
pub(crate) fn question(message: &Value, state: &str, answer: Option<&Value>, zone: Zone) -> String {
    let mut lines = vec![
        format!("# {}", text::heading(text_at(message, SUMMARY))),
        String::new(),
        identity(QUESTION, message),
        format!(
            "{SCREENING_LEAD}`{}`{EXPIRES}{}{STATE}{state}",
            text::code(text_at(message, SCREENING)),
            local_at(message, EXPIRES_AT, zone)
        ),
    ];
    if let Some(answer) = answer {
        lines.push(answered_line(answer, zone));
    }
    lines.push(String::new());
    lines.push(text::paragraph(text_at(message, DESCRIPTION)));
    lines.push(String::new());
    if text::shown(get(message, DETAILS)) {
        lines.push(text::paragraph(text_at(message, DETAILS)));
        lines.push(String::new());
    }
    facts(&mut lines, "## Facts", get(message, CONTEXT));
    let resume = get(message, RESUME).unwrap_or(&Value::Nil);
    let items = list(get(message, ITEMS)).unwrap_or_default();
    if let [item] = items {
        one_item(&mut lines, item, resume);
    } else {
        several_items(&mut lines, items, resume);
    }
    lines.push(comment::HEADING.to_string());
    lines.push(String::new());
    lines.push(COMMENT_HINT.to_string());
    lines.join("\n") + "\n"
}

/// The file's text of a notification that the reader accepted.
pub(crate) fn notification(message: &Value, zone: Zone) -> String {
    let mut sent = format!("- Sent: {}", local_at(message, TIME, zone));
    if let Some(follows) = text::text(get(message, QUESTION_ID)) {
        sent.push_str(&format!(" - Follows question `{follows}`"));
    }
    let mut lines = vec![
        format!("# {}", text::heading(text_at(message, SUMMARY))),
        String::new(),
        identity(NOTIFICATION, message),
        sent,
    ];
    if text::shown(get(message, DETAILS)) {
        lines.push(String::new());
        lines.push(text::paragraph(text_at(message, DETAILS)));
    }
    lines.join("\n") + "\n"
}

/// The name of a message's file without its extension: the local time of the message to the
/// millisecond and the graph, of which only letters, digits, the hyphen and the underscore are
/// kept, so that a graph id never names another folder.
pub(crate) fn file_base(message: &Value, zone: Zone, suffix: &str) -> String {
    let graph: String = text_at(message, GRAPH_ID)
        .chars()
        .map(|c| {
            if c.is_ascii_alphanumeric() || c == '_' || c == '-' {
                c
            } else {
                '-'
            }
        })
        .take(GRAPH_MOST)
        .collect();
    let sent = text::instant_of(get(message, TIME)).unwrap_or_default();
    format!("{}-{graph}{suffix}", text::stamp(sent, zone))
}

/// The time at `key` of a message that the reader accepted, as a page shows it.
fn local_at(message: &Value, key: &str, zone: Zone) -> String {
    text::local(
        text::instant_of(get(message, key)).unwrap_or_default(),
        zone,
    )
}

fn identity(kind: &str, message: &Value) -> String {
    format!(
        "- {kind} `{}{OF_GRAPH}`{}`, case `{}`",
        text_at(message, ID),
        text::code(text_at(message, GRAPH_ID)),
        text::code(text_at(message, CORRELATION_ID))
    )
}

/// An item's id and its value as JSON text: a literal, or a placeholder that a person replaces.
struct Answer {
    id: String,
    value: String,
}

fn answer_of(item: &Value, value: String) -> Answer {
    Answer {
        id: text_at(item, ID).to_string(),
        value,
    }
}

fn one_item(lines: &mut Vec<String>, item: &Value, resume: &Value) {
    item_head(lines, item);
    match text_at(item, KIND) {
        YES_NO => {
            lines.push("Yes:".to_string());
            lines.push(String::new());
            command(lines, resume, &[answer_of(item, "true".to_string())]);
            lines.push("No:".to_string());
            lines.push(String::new());
            command(lines, resume, &[answer_of(item, "false".to_string())]);
        }
        CHOICE => {
            for option in list(get(item, OPTIONS)).unwrap_or_default() {
                lines.push(format!("{}:", text::heading(text_at(option, LABEL))));
                lines.push(String::new());
                let value = text::json(text_at(option, VALUE));
                command(lines, resume, &[answer_of(item, value)]);
            }
        }
        _ => {
            lines.push(format!("Replace `{YOUR_TEXT}` with the answer:"));
            lines.push(String::new());
            command(lines, resume, &[answer_of(item, text::json(YOUR_TEXT))]);
        }
    }
}

fn several_items(lines: &mut Vec<String>, items: &[Value], resume: &Value) {
    let mut answers = Vec::with_capacity(items.len());
    for item in items {
        item_head(lines, item);
        let lead = format!("Item `{}`: answer ", text::code(text_at(item, ID)));
        match text_at(item, KIND) {
            YES_NO => {
                lines.push(format!("{lead}`true` or `false`."));
                answers.push(answer_of(item, "TRUE-OR-FALSE".to_string()));
            }
            CHOICE => {
                lines.push(format!("{lead}with the value of one option."));
                lines.push(String::new());
                for option in list(get(item, OPTIONS)).unwrap_or_default() {
                    lines.push(format!(
                        "- `{}` - {}",
                        text::code(text_at(option, VALUE)),
                        text::heading(text_at(option, LABEL))
                    ));
                }
                answers.push(answer_of(item, text::json("OPTION-VALUE")));
            }
            _ => {
                lines.push(format!("{lead}with a text."));
                answers.push(answer_of(item, text::json(YOUR_TEXT)));
            }
        }
        lines.push(String::new());
    }
    lines.push("## Reply".to_string());
    lines.push(String::new());
    lines.push(
        "One reply answers every item. Replace each placeholder, then run the command:".to_string(),
    );
    lines.push(String::new());
    command(lines, resume, &answers);
}

fn item_head(lines: &mut Vec<String>, item: &Value) {
    lines.push(format!("## {}", text::heading(text_at(item, PROMPT))));
    lines.push(String::new());
    facts(lines, ITEM_FACTS, get(item, CONTEXT));
}

fn facts(lines: &mut Vec<String>, lead: &str, context: Option<&Value>) {
    if let Some(context @ Value::Map(entries)) = context {
        if !entries.is_empty() {
            lines.push(lead.to_string());
            lines.push(String::new());
            lines.push(format!("{FENCE}json"));
            lines.extend(text::pretty(context).split('\n').map(str::to_string));
            lines.push(FENCE.to_string());
            lines.push(String::new());
        }
    }
}

/// The reply as one command: the resume link's method, URL and headers as the message gives them,
/// the content type, and the body with one answer for each item and who answers. Every word is
/// quoted for the shell, and the headers are in the order of their names.
fn command(lines: &mut Vec<String>, resume: &Value, answers: &[Answer]) {
    let mut body = String::from("{\"answers\":[");
    for (index, answer) in answers.iter().enumerate() {
        if index > 0 {
            body.push(',');
        }
        body.push_str(&format!(
            "{{\"id\":{},\"value\":{}}}",
            text::json(&answer.id),
            answer.value
        ));
    }
    body.push_str(&format!(
        "],\"answered_by\":{{\"kind\":\"human\",\"id\":\"YOUR-ID\",\"via\":{}}}}}",
        text::json(VIA)
    ));
    lines.push(format!("{FENCE}bash"));
    lines.push(format!(
        "curl -s -X {} {} -H 'content-type: application/json' \\",
        text_at(resume, METHOD).to_uppercase(),
        text::quoted(text_at(resume, URL))
    ));
    // a Java TreeMap: sorted by name, and of two entries with one name the later one stays
    let mut headers: Vec<(String, &str)> = Vec::new();
    for (name, value) in entries(get(resume, HEADERS).unwrap_or(&Value::Nil)) {
        let name = text::key_text(name);
        let value = value.as_str().unwrap_or_default();
        match headers.iter_mut().find(|(known, _)| *known == name) {
            Some(header) => header.1 = value,
            None => headers.push((name, value)),
        }
    }
    headers.sort_by(|a, b| text::java_cmp(&a.0, &b.0));
    for (name, value) in headers {
        lines.push(format!(
            "  -H {} \\",
            text::quoted(&format!("{name}: {value}"))
        ));
    }
    lines.push(format!("  -d {}", text::quoted(&body)));
    lines.push(FENCE.to_string());
    lines.push(String::new());
}

#[cfg(test)]
mod tests {
    use super::*;

    const ID_TEXT: &str = "7f3a9c2e5b1d4f60a8c3e7d2b9f41a06";

    fn page(fourth: &str) -> String {
        format!("# A summary\n\n- Question `{ID_TEXT}` of graph `g`, case `c`\n{fourth}\n\nText\n")
    }

    #[test]
    fn the_first_lines_of_a_file_are_read_back() {
        let open = page("- Screening: `both` - Expires: 2026-12-24 08:30:20 +01:00 - State: open");
        let header = header_of(&open).expect("a question's file");
        assert_eq!((QUESTION, ID_TEXT), (header.kind, header.id.as_str()));
        assert_eq!(Some(OPEN), header.state.as_deref());
        assert_eq!(
            text::local_instant_of("2026-12-24 08:30:20 +01:00"),
            header.expiry
        );
        let marked = with_state(&open, &header, ANSWERED, Some("- Answered by `x`"));
        assert_eq!(
            page("- Screening: `both` - Expires: 2026-12-24 08:30:20 +01:00 - State: answered\n- Answered by `x`"),
            marked
        );
        assert_eq!(
            Some(ANSWERED),
            header_of(&marked).and_then(|h| h.state).as_deref()
        );
    }

    #[test]
    fn a_state_line_that_a_person_changed_has_no_state() {
        for fourth in [
            "- Screening: `both` - Expires: 2026-12-24 08:30:20 +01:00 - State: with legal",
            "- Screening: `both` - Expires: 2026-12-24 08:30:20 +01:00",
            "Screening: `both` - State: open",
        ] {
            let header = header_of(&page(fourth)).expect("still a question's file");
            assert_eq!((None, None), (header.state, header.expiry), "{fourth}");
        }
        // the state is read, and an expiry that is no time is none
        let header =
            header_of(&page("- Screening: `both` - Expires: - State: open")).expect("file");
        assert_eq!(
            (Some(OPEN.to_string()), None),
            (header.state, header.expiry)
        );
    }

    #[test]
    fn a_file_that_the_gateway_did_not_write_has_no_header() {
        assert_eq!(None, header_of("# Short\n"));
        assert_eq!(
            None,
            header_of("# My notes\n\n- Question of the day\n- State: open\n")
        );
        assert_eq!(
            None,
            header_of("# x\n\n- Question `7F3A9C2E5B1D4F60A8C3E7D2B9F41A06` of graph `g`\n\n")
        );
        assert_eq!(
            None,
            header_of("# x\n\n- Question `é3a9c2e5b1d4f60a8c3e7d2b9f41a06` of graph `g`\n\n")
        );
        let notice =
            format!("# x\n\n- Notification `{ID_TEXT}` of graph `g`, case `c`\n- Sent: now\n");
        let header = header_of(&notice).expect("a notification's file");
        assert_eq!((NOTIFICATION, None), (header.kind, header.state));
    }
}
