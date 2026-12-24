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

//! Rust port of the Java `AnswerCheck` (`org.platformlambda.askperson.AnswerCheck`): a reply's
//! answers against the items of its question (RFC-0022 section 6). Every item is answered exactly
//! once, with a value that fits its kind - true or false for a yes or no, the value of an option
//! for a choice, text for a text - and an optional note.

use platform_core::AppError;
use rmpv::Value;

use crate::fields::bad;
use crate::items::{CHOICE, ID, KIND, OPTIONS, VALUE, YES_NO};
use crate::value::{get, list, map_of, said, text, value_of};

pub(crate) const NOTE: &str = "note";

/// The answers in the order of the items, each with its id, its value and its note when it has
/// one; a 400 names the first rule that an answer breaks.
pub(crate) fn of(items: &[Value], answers: Option<&Value>) -> Result<Vec<Value>, AppError> {
    let entries = match answers {
        Some(Value::Array(entries)) if !entries.is_empty() => entries,
        _ => return Err(bad("answers must be a list with one entry for each item")),
    };
    let by_id = by_id(items, entries)?;
    let mut result = Vec::with_capacity(items.len());
    for item in items {
        let id = value_of(get(item, ID));
        let Some((_, answer)) = by_id.iter().find(|(known, _)| *known == id) else {
            return Err(bad(format!("item '{id}' is not answered")));
        };
        let value = get(answer, VALUE);
        check_value(&id, item, value)?;
        let mut checked = vec![
            (ID, Value::from(id.as_str())),
            (VALUE, value.cloned().unwrap_or(Value::Nil)),
        ];
        match get(answer, NOTE) {
            Some(note) if note.is_str() => checked.push((NOTE, note.clone())),
            Some(_) => return Err(bad(format!("the note of item '{id}' must be text"))),
            None => {}
        }
        result.push(map_of(checked));
    }
    Ok(result)
}

fn by_id<'a>(items: &[Value], answers: &'a [Value]) -> Result<Vec<(String, &'a Value)>, AppError> {
    let known: Vec<String> = items.iter().map(|item| value_of(get(item, ID))).collect();
    let mut by_id: Vec<(String, &Value)> = Vec::with_capacity(answers.len());
    for answer in answers {
        if !answer.is_map() || !said(get(answer, ID)) {
            return Err(bad("each answer needs the id of its item"));
        }
        let id = text(get(answer, ID)).unwrap_or_default();
        if !known.iter().any(|item| item == id) {
            return Err(bad(format!("'{id}' is not an item of the question")));
        }
        if by_id.iter().any(|(given, _)| given == id) {
            return Err(bad(format!("item '{id}' is answered twice")));
        }
        by_id.push((id.to_string(), answer));
    }
    Ok(by_id)
}

fn check_value(id: &str, item: &Value, value: Option<&Value>) -> Result<(), AppError> {
    let kind = value_of(get(item, KIND));
    let (fits, takes) = if kind == YES_NO {
        (matches!(value, Some(Value::Boolean(_))), "true or false")
    } else if kind == CHOICE {
        (
            is_option(get(item, OPTIONS), value),
            "the value of one of its options",
        )
    } else {
        (text(value).is_some(), "text")
    };
    if fits {
        Ok(())
    } else {
        Err(bad(format!("item '{id}' takes {takes}")))
    }
}

fn is_option(options: Option<&Value>, value: Option<&Value>) -> bool {
    match (list(options), text(value)) {
        (Some(options), Some(value)) => options
            .iter()
            .any(|option| option.is_map() && text(get(option, VALUE)) == Some(value)),
        _ => false,
    }
}
