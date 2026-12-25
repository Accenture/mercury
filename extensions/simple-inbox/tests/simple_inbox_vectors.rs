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

//! The Rust twin of the Java `SimpleInboxVectorsTest`: runs the shared vector file
//! `simple-inbox-vectors.json`, byte-identical with the Java repository, which holds its
//! generator. Each case is a run of messages, sweeps, restarts and a person's own changes in an
//! empty folder, and the folder must then hold the case's files byte for byte. A sweep also states
//! the comments that it hands to its publisher, which publishes them unless the step says that it
//! fails. No broker runs and nothing waits on real time.
//!
//! Every case runs, and every failing case is reported by name.

use std::collections::BTreeMap;
use std::fs;
use std::path::Path;
use std::sync::OnceLock;

use rmpv::Value;
use simple_inbox::text::instant_of;
use simple_inbox::{InboxError, SimpleInbox, Zone, KEPT_MOST, VIA};

const VECTOR_FILE: &str = include_str!("resources/vectors/simple-inbox-vectors.json");
const CASES: usize = 55;

fn vectors() -> &'static Value {
    static VECTORS: OnceLock<Value> = OnceLock::new();
    VECTORS.get_or_init(|| serde_json::from_str(VECTOR_FILE).expect("simple-inbox-vectors.json"))
}

/// The value at `key`, also when it is null.
fn raw<'a>(map: &'a Value, key: &str) -> Option<&'a Value> {
    match map {
        Value::Map(entries) => entries
            .iter()
            .find(|(name, _)| name.as_str() == Some(key))
            .map(|(_, value)| value),
        _ => None,
    }
}

fn field<'a>(map: &'a Value, key: &str) -> Option<&'a Value> {
    raw(map, key).filter(|value| !value.is_nil())
}

fn text<'a>(map: &'a Value, key: &str) -> Option<&'a str> {
    field(map, key).and_then(Value::as_str)
}

fn list<'a>(map: &'a Value, key: &str) -> &'a [Value] {
    match field(map, key) {
        Some(Value::Array(items)) => items,
        _ => &[],
    }
}

fn entries<'a>(map: &'a Value, key: &str) -> &'a [(Value, Value)] {
    match field(map, key) {
        Some(Value::Map(entries)) => entries,
        _ => &[],
    }
}

fn check(holds: bool, what: impl FnOnce() -> String) -> Result<(), String> {
    if holds {
        Ok(())
    } else {
        Err(what())
    }
}

#[test]
fn the_file_names_the_constants_of_this_gateway() {
    assert_eq!(Some(VIA), text(vectors(), "via"));
    assert_eq!(
        Some(KEPT_MOST as u64),
        field(vectors(), "kept_most").and_then(Value::as_u64)
    );
    assert_eq!(
        CASES,
        list(vectors(), "cases").len(),
        "the vector file holds its cases"
    );
}

#[test]
fn every_case() {
    let cases = list(vectors(), "cases");
    let mut failures = Vec::new();
    for (index, case) in cases.iter().enumerate() {
        let folder = test_support::temp_path(&format!("simple-inbox-vectors/case-{index}/inbox"));
        if let Err(reason) = run(case, &folder) {
            failures.push(format!(
                "{}: {reason}",
                text(case, "name").unwrap_or("a case without a name")
            ));
        }
    }
    assert!(
        failures.is_empty(),
        "{} of {} cases failed:\n{}",
        failures.len(),
        cases.len(),
        failures.join("\n")
    );
}

fn run(case: &Value, folder: &Path) -> Result<(), String> {
    let zone = text(case, "zone")
        .and_then(Zone::fixed)
        .ok_or("the case names no zone")?;
    let mut inbox = SimpleInbox::new(folder, zone);
    for (index, step) in list(case, "steps").iter().enumerate() {
        let place = format!("step {}", index + 1);
        if let Some(message) = raw(step, "message") {
            a_message(&inbox, step, message, &place)?;
        } else if raw(step, "sweep").is_some() {
            a_sweep(&inbox, step, &place)?;
        } else if raw(step, "restart").is_some() {
            inbox = SimpleInbox::new(folder, zone);
        } else {
            by_hand(folder, step).map_err(|error| format!("{place}: {error}"))?;
        }
    }
    the_files(case, folder)
}

/// A sweep marks what has expired and hands over the comments; its publisher takes them, or
/// fails.
fn a_sweep(inbox: &SimpleInbox, step: &Value, place: &str) -> Result<(), String> {
    let expected: Vec<&str> = list(step, "expired")
        .iter()
        .filter_map(Value::as_str)
        .collect();
    let swept = inbox
        .sweep(at(step)?)
        .map_err(|error| format!("{place}: {error}"))?;
    check(swept.expired == expected, || {
        format!("{place}: expected {expected:?} but was {:?}", swept.expired)
    })?;
    let comments: Vec<Value> = swept.comments.iter().map(sorted).collect();
    let stated: Vec<Value> = list(step, "comments").iter().map(sorted).collect();
    check(comments == stated, || {
        format!("{place}: expected the comments {stated:?} but was {comments:?}")
    })?;
    match text(step, "publisher") {
        None => swept
            .comments
            .iter()
            .for_each(|comment| inbox.published(comment)),
        Some("fails") => {}
        Some(other) => return Err(format!("{place}: a publisher that {other}")),
    }
    Ok(())
}

/// A value with the keys of its maps in one order, so that two messages are compared by what
/// they hold.
fn sorted(value: &Value) -> Value {
    match value {
        Value::Map(entries) => {
            let mut entries: Vec<(Value, Value)> = entries
                .iter()
                .map(|(key, value)| (key.clone(), sorted(value)))
                .collect();
            entries.sort_by(|a, b| a.0.as_str().cmp(&b.0.as_str()));
            Value::Map(entries)
        }
        Value::Array(items) => Value::Array(items.iter().map(sorted).collect()),
        other => other.clone(),
    }
}

fn at(step: &Value) -> Result<i64, String> {
    instant_of(field(step, "at")).ok_or_else(|| "a step without its time".to_string())
}

fn a_message(
    inbox: &SimpleInbox,
    step: &Value,
    message: &Value,
    place: &str,
) -> Result<(), String> {
    let taken = inbox.intake(message, at(step)?);
    if let Some(status) = field(step, "status").and_then(Value::as_i64) {
        let Err(InboxError::Refused(refusal)) = taken else {
            return Err(format!("{place}: expected a refusal but was {taken:?}"));
        };
        check(i64::from(refusal.status()) == status, || {
            format!(
                "{place}: expected status {status} but was {}",
                refusal.status()
            )
        })?;
        return check(Some(refusal.message()) == text(step, "reason"), || {
            format!(
                "{place}: expected <{}> but was <{}>",
                text(step, "reason").unwrap_or_default(),
                refusal.message()
            )
        });
    }
    let outcome = taken.map_err(|error| format!("{place}: {error:?}"))?;
    check(Some(outcome.outcome) == text(step, "outcome"), || {
        format!(
            "{place}: expected <{}> but was <{}>",
            text(step, "outcome").unwrap_or_default(),
            outcome.outcome
        )
    })?;
    check(outcome.file.as_deref() == text(step, "file"), || {
        format!(
            "{place}: expected the file {:?} but was {:?}",
            text(step, "file"),
            outcome.file
        )
    })
}

/// What a person does to a file: append to it, replace a text in it, write one, delete one.
fn by_hand(folder: &Path, step: &Value) -> Result<(), String> {
    let failed = |error: std::io::Error| error.to_string();
    if let Some(name) = text(step, "delete") {
        return fs::remove_file(folder.join(name)).map_err(failed);
    }
    fs::create_dir_all(folder).map_err(failed)?;
    let (kind, change) = match step {
        Value::Map(entries) => entries
            .first()
            .and_then(|(kind, change)| Some((kind.as_str()?, change))),
        _ => None,
    }
    .ok_or("a step that is nothing")?;
    let path = folder.join(text(change, "file").ok_or("a change without its file")?);
    let given = |key: &str| text(change, key).ok_or(format!("a change without its {key}"));
    match kind {
        "append" => {
            let text = fs::read_to_string(&path).map_err(failed)?;
            fs::write(&path, text + given("text")?).map_err(failed)
        }
        "replace" => {
            let text = fs::read_to_string(&path).map_err(failed)?;
            check(text.contains(given("old")?), || {
                "the file does not hold what the step replaces".to_string()
            })?;
            fs::write(&path, text.replace(given("old")?, given("new")?)).map_err(failed)
        }
        "write" => fs::write(&path, given("text")?).map_err(failed),
        other => Err(format!("a step of a kind this test does not know: {other}")),
    }
}

/// The folder holds the case's files and no other, each byte for byte.
fn the_files(case: &Value, folder: &Path) -> Result<(), String> {
    let mut held = BTreeMap::new();
    if folder.is_dir() {
        for entry in fs::read_dir(folder).map_err(|error| error.to_string())? {
            let path = entry.map_err(|error| error.to_string())?.path();
            let name = path
                .file_name()
                .and_then(|name| name.to_str())
                .unwrap_or_default()
                .to_string();
            held.insert(name, fs::read(&path).map_err(|error| error.to_string())?);
        }
    }
    let expected: BTreeMap<&str, &str> = entries(case, "files")
        .iter()
        .filter_map(|(name, text)| Some((name.as_str()?, text.as_str()?)))
        .collect();
    let names: Vec<&str> = held.keys().map(String::as_str).collect();
    let expected_names: Vec<&str> = expected.keys().copied().collect();
    check(names == expected_names, || {
        format!("the files of the folder: expected {expected_names:?} but was {names:?}")
    })?;
    for (name, text) in expected {
        let written = String::from_utf8_lossy(&held[name]);
        check(written == text, || {
            let line = written
                .split('\n')
                .zip(text.split('\n'))
                .position(|(was, expected)| was != expected)
                .map_or_else(|| "the last".to_string(), |at| (at + 1).to_string());
            format!("{name} differs at line {line}: expected\n{text}\nbut was\n{written}")
        })?;
    }
    Ok(())
}
