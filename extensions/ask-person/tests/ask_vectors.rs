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

//! The Rust twin of the Java `AskVectorsTest`: runs the shared vector file
//! `ask-person-vectors.json` - the contract of RFC-0022 as cases, byte-identical with the Java
//! repository - against the protocol, with a recorder in the publisher's place, the clock of each
//! case and the ids each case gives. No broker runs and nothing waits on real time. The Java
//! engine and, for the messages, the language packs run the same file.
//!
//! Every case runs, and every failing case is reported by name.

use std::collections::{HashMap, VecDeque};
use std::sync::{Arc, Mutex, OnceLock};

use ask_person::json::canonical;
use ask_person::token::{self, Payload};
use ask_person::{AskProtocol, AskSettings, MessageCheck, Publisher, RESUME_TOKEN_HEADER, SPEC};
use async_trait::async_trait;
use platform_core::AppError;
use rmpv::Value;

const VECTOR_FILE: &str = include_str!("resources/vectors/ask-person-vectors.json");
const ISSUE_CASES: usize = 2;
const VERIFY_CASES: usize = 17;
const ASK_CASES: usize = 34;
const ANSWER_CASES: usize = 33;
const NOTIFY_CASES: usize = 5;
const CONSUME_CASES: usize = 14;

fn vectors() -> &'static Value {
    static VECTORS: OnceLock<Value> = OnceLock::new();
    // parsed into the platform's value type, so every map keeps the order the file writes
    VECTORS.get_or_init(|| serde_json::from_str(VECTOR_FILE).expect("ask-person-vectors.json"))
}

fn field<'a>(map: &'a Value, key: &str) -> Option<&'a Value> {
    match map {
        Value::Map(entries) => entries
            .iter()
            .find(|(name, _)| name.as_str() == Some(key))
            .map(|(_, value)| value)
            .filter(|value| !value.is_nil()),
        _ => None,
    }
}

fn list<'a>(map: &'a Value, key: &str) -> &'a [Value] {
    match field(map, key) {
        Some(Value::Array(items)) => items,
        _ => &[],
    }
}

fn cases(section: &str, key: &str) -> &'static [Value] {
    list(field(vectors(), section).unwrap_or(&Value::Nil), key)
}

/// Java `String.valueOf(map.get(key))` for the texts and the numbers of a case.
fn text(map: &Value, key: &str) -> String {
    match field(map, key) {
        None => "null".to_string(),
        Some(value) => match value.as_str() {
            Some(text) => text.to_string(),
            None => canonical(value),
        },
    }
}

fn name_of(case: &Value) -> String {
    text(case, "name")
}

fn strings(values: &[Value]) -> Vec<String> {
    values
        .iter()
        .map(|value| {
            value
                .as_str()
                .map_or_else(|| canonical(value), str::to_string)
        })
        .collect()
}

/// The publisher of a case: it records what it is handed, or acknowledges nothing.
struct Recorder {
    fails: bool,
    published: Arc<Mutex<Vec<Value>>>,
}

#[async_trait]
impl Publisher for Recorder {
    async fn publish(&self, topic: &str, headers: &[(String, String)], message: &Value) -> bool {
        if self.fails {
            return false;
        }
        let headers = headers
            .iter()
            .map(|(name, value)| (Value::from(name.as_str()), Value::from(value.as_str())))
            .collect();
        self.published
            .lock()
            .expect("published")
            .push(Value::Map(vec![
                (Value::from("topic"), Value::from(topic)),
                (Value::from("headers"), Value::Map(headers)),
                (Value::from("message"), message.clone()),
            ]));
        true
    }
}

/// The file's settings, with the keys a case replaces.
fn settings(replaced: Option<&Value>) -> AskSettings {
    let base = field(vectors(), "settings").unwrap_or(&Value::Nil);
    let of = |key: &str| match replaced.and_then(|given| field(given, key)) {
        Some(_) => text(replaced.unwrap_or(&Value::Nil), key),
        None => text(base, key),
    };
    AskSettings {
        token_key: of("token_key"),
        previous_key: of("previous_key"),
        resume_url: of("resume_url"),
        question_topic: of("question_topic"),
        notify_topic: of("notify_topic"),
        publish_route: "test.publisher".to_string(),
        correlation_header: of("correlation_header"),
    }
}

/// The epoch milliseconds of `yyyy-MM-ddTHH:mm:ss[.SSS]Z` (Java `Instant.parse`).
fn epoch_ms(instant: &str) -> i64 {
    let number = |range: std::ops::Range<usize>| -> i64 {
        instant[range]
            .parse()
            .expect("a time as the file writes it")
    };
    let (year, month, day) = (number(0..4), number(5..7), number(8..10));
    let (hour, minute, second) = (number(11..13), number(14..16), number(17..19));
    let millis = match instant.as_bytes().get(19) {
        Some(b'.') => number(20..23),
        _ => 0,
    };
    // days from the civil date (Howard Hinnant's algorithm)
    let y = if month <= 2 { year - 1 } else { year };
    let era = y.div_euclid(400);
    let yoe = y.rem_euclid(400);
    let doy = (153 * (if month > 2 { month - 3 } else { month + 9 }) + 2) / 5 + day - 1;
    let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    let days = era * 146_097 + doe - 719_468;
    (((days * 24 + hour) * 60 + minute) * 60 + second) * 1000 + millis
}

fn protocol(case: &Value, recorder: Recorder) -> AskProtocol {
    let ids = Mutex::new(VecDeque::from(strings(list(case, "ids"))));
    let now = epoch_ms(&text(case, "now"));
    AskProtocol::new(
        settings(field(case, "settings")),
        Box::new(recorder),
        Box::new(move || now),
        Box::new(move || {
            ids.lock()
                .expect("ids")
                .pop_front()
                .unwrap_or_else(|| "the case gives no further id".to_string())
        }),
    )
}

fn headers_of(case: &Value) -> HashMap<String, String> {
    match field(case, "headers") {
        Some(Value::Map(entries)) => entries
            .iter()
            .map(|(name, value)| {
                (
                    name.as_str().unwrap_or_default().to_string(),
                    value.as_str().unwrap_or_default().to_string(),
                )
            })
            .collect(),
        _ => HashMap::new(),
    }
}

#[derive(Clone, Copy)]
enum Call {
    Ask,
    Answer,
    Notify,
}

async fn run(case: &Value, call: Call) -> Result<(), String> {
    let published = Arc::new(Mutex::new(Vec::new()));
    let recorder = Recorder {
        fails: field(case, "publisher").and_then(Value::as_str) == Some("fails"),
        published: published.clone(),
    };
    let protocol = protocol(case, recorder);
    let headers = headers_of(case);
    let empty = Value::Map(Vec::new());
    let input = field(case, "input").unwrap_or(&empty);
    let expect = field(case, "expect").unwrap_or(&empty);
    let outcome: Result<Value, AppError> = match call {
        Call::Ask => protocol.ask(&headers, input).await,
        Call::Answer => protocol.answer(&headers, input).await,
        Call::Notify => protocol.notify_person(&headers, input).await,
    };
    let published = Value::Array(published.lock().expect("published").clone());
    let Some(status) = field(expect, "status").and_then(Value::as_i64) else {
        let result =
            outcome.map_err(|e| format!("refused with {}: {}", e.status(), e.message()))?;
        same("result", field(expect, "result"), &result)?;
        return same("published", field(expect, "published"), &published);
    };
    let Err(refused) = outcome else {
        return Err(format!("expected a refusal with status {status}"));
    };
    if i64::from(refused.status()) != status {
        return Err(format!(
            "status {} for {status}: {}",
            refused.status(),
            refused.message()
        ));
    }
    if refused.message() != text(expect, "reason") {
        return Err(format!(
            "reason '{}' for '{}'",
            refused.message(),
            text(expect, "reason")
        ));
    }
    if published != Value::Array(Vec::new()) {
        return Err("a refusal publishes nothing".to_string());
    }
    match field(input, "token").and_then(Value::as_str) {
        Some(presented) if presented.len() > 8 && refused.message().contains(presented) => {
            Err("a refusal never holds the token".to_string())
        }
        _ => Ok(()),
    }
}

fn same(what: &str, expected: Option<&Value>, actual: &Value) -> Result<(), String> {
    let expected = canonical(expected.unwrap_or(&Value::Nil));
    let actual = canonical(actual);
    if expected == actual {
        Ok(())
    } else {
        Err(format!(
            "{what}\n  expected {expected}\n  actual   {actual}"
        ))
    }
}

async fn run_all(section: &str, call: Call) {
    let cases = cases(section, "cases");
    let mut failures = Vec::new();
    for case in cases {
        if let Err(message) = run(case, call).await {
            failures.push(format!("{}: {message}", name_of(case)));
        }
    }
    assert!(
        failures.is_empty(),
        "{} of {} {section} cases failed:\n{}",
        failures.len(),
        cases.len(),
        failures.join("\n")
    );
}

#[test]
fn the_file_names_its_spec_and_holds_every_case() {
    assert_eq!(text(vectors(), "spec"), SPEC);
    // a copy that lost cases would pass every case it still holds
    assert_eq!(cases("token", "issue").len(), ISSUE_CASES, "token issue");
    assert_eq!(cases("token", "verify").len(), VERIFY_CASES, "token verify");
    assert_eq!(cases("ask", "cases").len(), ASK_CASES, "ask");
    assert_eq!(cases("answer", "cases").len(), ANSWER_CASES, "answer");
    assert_eq!(cases("notify", "cases").len(), NOTIFY_CASES, "notify");
    assert_eq!(cases("consume", "cases").len(), CONSUME_CASES, "consume");
}

#[test]
fn a_token_is_issued() {
    for case in cases("token", "issue") {
        let payload = field(case, "payload").unwrap_or(&Value::Nil);
        let issued = token::issue(
            &Payload {
                graph: text(payload, "g"),
                correlation_id: text(payload, "c"),
                question_id: text(payload, "q"),
                expiry: field(payload, "e").and_then(Value::as_i64).expect("e"),
            },
            text(case, "signing_text").as_bytes(),
        );
        assert_eq!(issued, text(case, "token"), "{}", name_of(case));
    }
}

#[test]
fn a_token_is_verified() {
    for case in cases("token", "verify") {
        let name = name_of(case);
        let keys: Vec<Vec<u8>> = strings(list(case, "signing_texts"))
            .into_iter()
            .map(String::into_bytes)
            .collect();
        let outcome = token::verify(&text(case, "token"), &keys);
        match field(case, "status").and_then(Value::as_i64) {
            None => {
                let payload = outcome.unwrap_or_else(|e| panic!("{name}: {}", e.message()));
                assert_eq!(
                    canonical(field(case, "payload").unwrap_or(&Value::Nil)),
                    canonical(&payload.to_map()),
                    "{name}"
                );
            }
            Some(status) => {
                let refused = outcome.expect_err(&name);
                assert_eq!(i64::from(refused.status()), status, "{name}");
                assert_eq!(refused.message(), text(case, "reason"), "{name}");
            }
        }
    }
}

#[tokio::test]
async fn ask_person() {
    run_all("ask", Call::Ask).await;
}

#[tokio::test]
async fn ask_answer() {
    run_all("answer", Call::Answer).await;
}

#[tokio::test]
async fn notify_person() {
    run_all("notify", Call::Notify).await;
}

#[test]
fn a_consumer_reads_a_message() {
    for case in cases("consume", "cases") {
        let name = name_of(case);
        let result = MessageCheck::of(field(case, "message").unwrap_or(&Value::Nil));
        assert_eq!(result.verdict.name(), text(case, "expect"), "{name}");
        assert_eq!(
            result.reason.as_deref(),
            field(case, "reason").and_then(Value::as_str),
            "{name}"
        );
    }
}

#[tokio::test]
async fn what_ask_person_returns_holds_no_token() {
    let case = &cases("ask", "cases")[0];
    let published = Arc::new(Mutex::new(Vec::new()));
    let recorder = Recorder {
        fails: false,
        published: published.clone(),
    };
    let empty = Value::Map(Vec::new());
    let result = protocol(case, recorder)
        .ask(&headers_of(case), field(case, "input").unwrap_or(&empty))
        .await
        .expect("the first case asks");
    let published = published.lock().expect("published");
    let link = field(&published[0], "message")
        .and_then(|message| field(message, "resume"))
        .and_then(|resume| field(resume, "headers"))
        .expect("the question's resume link");
    let presented = text(link, RESUME_TOKEN_HEADER);
    assert!(presented.starts_with(&format!("{}.", token::VERSION)));
    // the graph keeps the result in its model, and the model is persisted by a suspension
    let kept = canonical(&result);
    assert!(
        !kept.contains(&presented),
        "the token is not kept in the model"
    );
    assert!(!kept.contains("resume"));
}

#[test]
fn a_key_that_is_not_set_has_its_default() {
    let settings = AskSettings::from(|key| (key == "rest.server.port").then(|| "8100".to_string()));
    assert_eq!(settings.question_topic, "ask-person");
    assert_eq!(settings.notify_topic, "notify-person");
    assert_eq!(settings.publish_route, "simple.kafka.notification");
    assert_eq!(settings.correlation_header, "X-Correlation-Id");
    assert_eq!(
        settings.resume_url,
        format!("http://127.0.0.1:8100/api/graph/{}", ask_person::GRAPH_ID)
    );
    // no signing text: ask.person issues no token, and says which key is missing
    assert!(settings.signing_keys().is_empty());
}
