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

//! Rust port of the Java `QuestionItems` (`org.platformlambda.askperson.QuestionItems`): what a
//! question asks (RFC-0022 sections 9.2 and 9.5) - the items a node maps itself, or the items
//! derived from the agent loop's approval block, one for each call that waits. An ask row gives its
//! question as the prompt and is a choice when it carries options and a text when it does not; a
//! marked write is a yes or no whose context holds the call, since a person cannot approve what
//! they cannot see.

use std::collections::HashSet;

use platform_core::AppError;
use rmpv::Value;

use crate::fields::bad;
use crate::value::{get, is_true, list, map_of, said, text, value_of};

pub(crate) const ID: &str = "id";
pub(crate) const KIND: &str = "kind";
pub(crate) const PROMPT: &str = "prompt";
pub(crate) const OPTIONS: &str = "options";
pub(crate) const CONTEXT: &str = "context";
pub(crate) const VALUE: &str = "value";
pub(crate) const LABEL: &str = "label";
pub(crate) const YES_NO: &str = "yes_no";
pub(crate) const CHOICE: &str = "choice";
pub(crate) const TEXT: &str = "text";
pub(crate) const ASK: &str = "ask";
const ITEMS: &str = "items";
const CALLS: &str = "calls";
const NAME: &str = "name";
const ROUTE: &str = "route";
const INPUT: &str = "input";
const WAIT: &str = "wait";
const QUESTION: &str = "question";
const KINDS: [&str; 3] = [YES_NO, CHOICE, TEXT];

/// The items of a question and, when they came from the loop, the calls behind them.
pub(crate) struct Derived {
    /// What must be answered, in the standard shape.
    pub items: Vec<Value>,
    /// The calls that wait, each with its id and whether it is an ask row; empty for a node's own
    /// items.
    pub waiting: Vec<Value>,
    /// The calls of the same turn that do not wait, shown with the question.
    pub others: Vec<Value>,
    /// True when the items were derived from the loop's calls.
    pub from_calls: bool,
}

pub(crate) fn of(input: &Value) -> Result<Derived, AppError> {
    match (get(input, ITEMS), get(input, CALLS)) {
        (Some(_), Some(_)) => Err(bad("give items or calls, not both")),
        (None, None) => Err(bad("items or calls is required")),
        (Some(items), None) => Ok(Derived {
            items: checked(items)?,
            waiting: Vec::new(),
            others: Vec::new(),
            from_calls: false,
        }),
        (None, Some(calls)) => from_calls(calls),
    }
}

fn from_calls(calls: &Value) -> Result<Derived, AppError> {
    let entries = match calls {
        Value::Array(entries) if !entries.is_empty() => entries,
        _ => return Err(bad("calls must be a non-empty list of the loop's calls")),
    };
    let mut items = Vec::new();
    let mut waiting = Vec::new();
    let mut others = Vec::new();
    for call in entries {
        if !call.is_map() || !said(get(call, ID)) || !said(get(call, NAME)) {
            return Err(bad("each call needs an id and a name"));
        }
        if !is_true(get(call, WAIT)) {
            others.push(shown(call, &[ID, NAME, ROUTE, INPUT]));
            continue;
        }
        let ask = is_true(get(call, ASK));
        items.push(if ask {
            ask_row(call)?
        } else {
            marked_write(call)
        });
        waiting.push(map_of(vec![
            (ID, copy(call, ID)),
            (ASK, Value::Boolean(ask)),
        ]));
    }
    if items.is_empty() {
        return Err(bad("no call waits for a person"));
    }
    Ok(Derived {
        items: checked(&Value::Array(items))?,
        waiting,
        others,
        from_calls: true,
    })
}

fn copy(map: &Value, key: &str) -> Value {
    get(map, key).cloned().unwrap_or(Value::Nil)
}

/// A call as a person sees it: of the names given, each that the call has.
fn shown(call: &Value, names: &[&'static str]) -> Value {
    map_of(
        names
            .iter()
            .filter_map(|name| get(call, name).map(|value| (*name, value.clone())))
            .collect(),
    )
}

fn marked_write(call: &Value) -> Value {
    map_of(vec![
        (ID, copy(call, ID)),
        (KIND, Value::from(YES_NO)),
        (PROMPT, copy(call, NAME)),
        (CONTEXT, shown(call, &[NAME, ROUTE, INPUT])),
    ])
}

fn ask_row(call: &Value) -> Result<Value, AppError> {
    let empty = Value::Map(Vec::new());
    let input = get(call, INPUT)
        .filter(|value| value.is_map())
        .unwrap_or(&empty);
    if !said(get(input, QUESTION)) {
        return Err(bad(format!(
            "the ask row '{}' needs a question",
            value_of(get(call, ID))
        )));
    }
    let options = list(get(input, OPTIONS)).map(options_of);
    let kind = match get(input, KIND) {
        Some(kind) => kind.clone(),
        None => Value::from(if options.is_some() { CHOICE } else { TEXT }),
    };
    let mut item = vec![
        (ID, copy(call, ID)),
        (KIND, kind),
        (PROMPT, copy(input, QUESTION)),
    ];
    if let Some(options) = options {
        item.push((OPTIONS, Value::Array(options)));
    }
    Ok(map_of(item))
}

/// A model may give an option as text: it is then both the value and the label.
fn options_of(options: &[Value]) -> Vec<Value> {
    options
        .iter()
        .map(|option| match option.as_str() {
            Some(text) => map_of(vec![(VALUE, Value::from(text)), (LABEL, Value::from(text))]),
            None => option.clone(),
        })
        .collect()
}

fn checked(items: &Value) -> Result<Vec<Value>, AppError> {
    let entries = match items {
        Value::Array(entries) if !entries.is_empty() => entries,
        _ => return Err(bad("items must be a non-empty list")),
    };
    let mut result = Vec::with_capacity(entries.len());
    let mut seen = HashSet::new();
    for item in entries {
        if !item.is_map()
            || !said(get(item, ID))
            || !said(get(item, PROMPT))
            || text(get(item, KIND)).is_none()
        {
            return Err(bad("each item needs an id, a kind and a prompt"));
        }
        let id = text(get(item, ID)).unwrap_or_default();
        if !seen.insert(id) {
            return Err(bad(format!("item '{id}' is given twice")));
        }
        result.push(checked_item(id, item)?);
    }
    Ok(result)
}

fn checked_item(id: &str, item: &Value) -> Result<Value, AppError> {
    let kind = text(get(item, KIND)).unwrap_or_default();
    if !KINDS.contains(&kind) {
        return Err(bad(format!(
            "item '{id}' has kind '{kind}' - a kind is yes_no, choice or text"
        )));
    }
    let mut checked = vec![
        (ID, Value::from(id)),
        (KIND, Value::from(kind)),
        (PROMPT, copy(item, PROMPT)),
    ];
    if kind == CHOICE {
        checked.push((
            OPTIONS,
            Value::Array(checked_options(id, get(item, OPTIONS))?),
        ));
    } else if get(item, OPTIONS).is_some() {
        return Err(bad(format!(
            "item '{id}' takes no options - only a choice has them"
        )));
    }
    match get(item, CONTEXT) {
        Some(context) if context.is_map() => checked.push((CONTEXT, context.clone())),
        Some(_) => return Err(bad(format!("the context of item '{id}' must be an object"))),
        None => {}
    }
    Ok(map_of(checked))
}

fn checked_options(id: &str, options: Option<&Value>) -> Result<Vec<Value>, AppError> {
    let needs = || {
        bad(format!(
            "item '{id}' is a choice and needs options, each with a value and a label"
        ))
    };
    let entries = match options {
        Some(Value::Array(entries)) if !entries.is_empty() => entries,
        _ => return Err(needs()),
    };
    let mut result = Vec::with_capacity(entries.len());
    let mut seen = HashSet::new();
    for option in entries {
        if !option.is_map() || !said(get(option, VALUE)) || !said(get(option, LABEL)) {
            return Err(needs());
        }
        let value = text(get(option, VALUE)).unwrap_or_default();
        if !seen.insert(value) {
            return Err(bad(format!(
                "option '{value}' of item '{id}' is given twice"
            )));
        }
        result.push(map_of(vec![
            (VALUE, Value::from(value)),
            (LABEL, copy(option, LABEL)),
        ]));
    }
    Ok(result)
}
