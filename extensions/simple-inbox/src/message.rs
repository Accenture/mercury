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

//! Rust port of the Java `InboxMessage` (`org.platformlambda.simpleinbox.InboxMessage`): a message of
//! the two topics as this gateway reads it (RFC-0022 sections 9 and 10). The engine's
//! [`MessageCheck`] says whether a consumer accepts, ignores or refuses a message; this module
//! then checks what a page needs - an id that can be found again, times that can be read, items
//! that have a command, and a resume link whose parts fit on the lines of a command. A refusal is
//! status 400 with a reason that names the field and never its value, except an item's id and
//! kind, which the engine's own refusals name too.

use ask_person::{MessageCheck, Verdict, ANSWER, COMMENT, NOTIFICATION, QUESTION};
use platform_core::AppError;
use rmpv::Value;

use crate::comment::{BY, REFER_TO, TEXT as COMMENT_TEXT};
use crate::text::{self, entries, get, list};

pub(crate) const ID: &str = "id";
pub(crate) const TIME: &str = "time";
pub(crate) const GRAPH_ID: &str = "graph_id";
pub(crate) const CORRELATION_ID: &str = "correlation_id";
pub(crate) const SUMMARY: &str = "summary";
pub(crate) const DESCRIPTION: &str = "description";
pub(crate) const DETAILS: &str = "details";
pub(crate) const CONTEXT: &str = "context";
pub(crate) const ITEMS: &str = "items";
pub(crate) const SCREENING: &str = "screening";
pub(crate) const EXPIRES_AT: &str = "expires_at";
pub(crate) const RESUME: &str = "resume";
pub(crate) const METHOD: &str = "method";
pub(crate) const URL: &str = "url";
pub(crate) const HEADERS: &str = "headers";
pub(crate) const QUESTION_ID: &str = "question_id";
pub(crate) const ANSWERED_BY: &str = "answered_by";
pub(crate) const KIND: &str = "kind";
pub(crate) const VIA: &str = "via";
pub(crate) const PROMPT: &str = "prompt";
pub(crate) const OPTIONS: &str = "options";
pub(crate) const VALUE: &str = "value";
pub(crate) const LABEL: &str = "label";
pub(crate) const YES_NO: &str = "yes_no";
pub(crate) const CHOICE: &str = "choice";
const TEXT: &str = "text";
const TYPE: &str = "type";
const ANSWERS: &str = "answers";
const KINDS: [&str; 3] = [YES_NO, CHOICE, TEXT];
const METHODS: [&str; 3] = ["POST", "PUT", "PATCH"];
const ID_LENGTH: usize = 32;
const BAD_REQUEST: i32 = 400;

/// The message's type - a question, an answer, a notification or a comment - or `None` for a
/// message to ignore; status 400 for a message that this gateway cannot write. `body` is what the flow
/// adapter hands over: a map for a JSON object, anything else otherwise.
pub fn read(body: &Value) -> Result<Option<&'static str>, AppError> {
    if !matches!(body, Value::Map(_)) {
        return Err(bad("the message is not a JSON object"));
    }
    let check = MessageCheck::of(body);
    match check.verdict {
        Verdict::Refuse => return Err(bad(check.reason.unwrap_or_default())),
        Verdict::Ignore => return Ok(None),
        Verdict::Accept => {}
    }
    hex32(body, ID)?;
    if text::instant_of(get(body, TIME)).is_none() {
        return Err(bad(format!("{TIME} must be an ISO-8601 time")));
    }
    said(body, GRAPH_ID)?;
    said(body, CORRELATION_ID)?;
    match text::text(get(body, TYPE)) {
        Some(QUESTION) => question(body).map(|()| Some(QUESTION)),
        Some(ANSWER) => answer(body).map(|()| Some(ANSWER)),
        Some(COMMENT) => comment(body).map(|()| Some(COMMENT)),
        _ => notification(body).map(|()| Some(NOTIFICATION)),
    }
}

fn question(message: &Value) -> Result<(), AppError> {
    said(message, DESCRIPTION)?;
    said(message, SUMMARY)?;
    said(message, SCREENING)?;
    let Some(items) = list(get(message, ITEMS)).filter(|items| !items.is_empty()) else {
        return Err(bad("items must be a list with at least one item"));
    };
    for entry in items {
        item(entry)?;
    }
    if text::instant_of(get(message, EXPIRES_AT)).is_none() {
        return Err(bad(format!("{EXPIRES_AT} must be an ISO-8601 time")));
    }
    resume(get(message, RESUME))
}

fn item(entry: &Value) -> Result<(), AppError> {
    let kind = text::text(get(entry, KIND));
    let (true, true, true, Some(kind)) = (
        matches!(entry, Value::Map(_)),
        text::said(get(entry, ID)),
        text::said(get(entry, PROMPT)),
        kind,
    ) else {
        return Err(bad("each item needs an id, a kind and a prompt"));
    };
    let id = text::text_at(entry, ID);
    if !KINDS.contains(&kind) {
        return Err(bad(format!(
            "item '{id}' has kind '{kind}' - a kind is yes_no, choice or text"
        )));
    }
    if kind == CHOICE && !options(get(entry, OPTIONS)) {
        return Err(bad(format!(
            "item '{id}' is a choice and needs options, each with a value and a label"
        )));
    }
    Ok(())
}

fn options(options: Option<&Value>) -> bool {
    list(options).is_some_and(|options| {
        !options.is_empty()
            && options.iter().all(|option| {
                matches!(option, Value::Map(_))
                    && text::said(get(option, VALUE))
                    && text::said(get(option, LABEL))
            })
    })
}

/// The resume link as a command can hold it: nothing in it may end a line or leave its quotes.
fn resume(value: Option<&Value>) -> Result<(), AppError> {
    let Some(resume @ Value::Map(_)) = value else {
        return Err(bad("resume must be a map with a method, a url and headers"));
    };
    if !text::text(get(resume, METHOD))
        .is_some_and(|method| METHODS.contains(&method.to_uppercase().as_str()))
    {
        return Err(bad("resume.method must be POST, PUT or PATCH"));
    }
    if !text::text(get(resume, URL)).is_some_and(|url| {
        (url.starts_with("http://") || url.starts_with("https://"))
            && !url.contains(' ')
            && text::fits_one_line(url)
    }) {
        return Err(bad("resume.url must be an http or https URL"));
    }
    let Some(headers @ Value::Map(_)) = get(resume, HEADERS) else {
        return Err(bad("resume.headers must be a map of text"));
    };
    if !entries(headers).iter().all(|(_, value)| value.is_str()) {
        return Err(bad("resume.headers must be a map of text"));
    }
    for (name, value) in entries(headers) {
        let name = text::key_text(name);
        if !text::said_text(&name)
            || !text::fits_one_line(&name)
            || !text::fits_one_line(value.as_str().unwrap_or_default())
        {
            return Err(bad("resume.headers must be a map of one-line text"));
        }
    }
    Ok(())
}

fn answer(message: &Value) -> Result<(), AppError> {
    hex32(message, QUESTION_ID)?;
    if !matches!(get(message, ANSWERS), Some(Value::Array(_))) {
        return Err(bad("answers must be a list"));
    }
    if !matches!(get(message, ANSWERED_BY), Some(Value::Map(_))) {
        return Err(bad("answered_by must be a map"));
    }
    Ok(())
}

/// A comment names its question and says something; who wrote it is read as an answer's statement
/// is.
fn comment(message: &Value) -> Result<(), AppError> {
    hex32(message, QUESTION_ID)?;
    said(message, COMMENT_TEXT)?;
    if !matches!(get(message, BY), Some(Value::Map(_))) {
        return Err(bad("by must be a map"));
    }
    if get(message, REFER_TO).is_some() {
        said(message, REFER_TO)?;
    }
    Ok(())
}

fn notification(message: &Value) -> Result<(), AppError> {
    said(message, SUMMARY)?;
    if get(message, QUESTION_ID).is_some() {
        hex32(message, QUESTION_ID)?;
    }
    Ok(())
}

fn said(message: &Value, name: &str) -> Result<(), AppError> {
    if text::said(get(message, name)) {
        Ok(())
    } else {
        Err(bad(format!("{name} must be a text that is not blank")))
    }
}

fn hex32(message: &Value, name: &str) -> Result<(), AppError> {
    if text::text(get(message, name)).is_some_and(is_id) {
        Ok(())
    } else {
        Err(bad(format!("{name} must be 32 hexadecimal characters")))
    }
}

/// True for an id as a message carries one: 32 hexadecimal characters in lower case.
pub(crate) fn is_id(text: &str) -> bool {
    text.len() == ID_LENGTH
        && text
            .bytes()
            .all(|byte| byte.is_ascii_digit() || (b'a'..=b'f').contains(&byte))
}

fn bad(reason: impl Into<String>) -> AppError {
    AppError::new(BAD_REQUEST, reason)
}
