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

//! The Rust twin of the Java `InboxFunctionsTest`: the two functions as the flow adapter and the
//! timer reach them, and what the vector file does not hold - a folder that cannot be written,
//! and the most answers that are kept.

use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;
use std::sync::Arc;

use platform_core::{ComposableFunction, EventEnvelope};
use rmpv::Value;
use serde_json::json;
use simple_inbox::text::instant_of;
use simple_inbox::{InboxIntake, InboxSweep, SimpleInbox, Zone, KEPT, KEPT_MOST};

const QUESTION_ID: &str = "7f3a9c2e5b1d4f60a8c3e7d2b9f41a06";
const FILE: &str = "20261222-083020-001-contract-review.md";
const FAR: &str = "2099-01-01T00:00:00Z";

fn zone() -> Zone {
    Zone::fixed("+01:00").expect("an offset")
}

fn now() -> i64 {
    instant_of(Some(&Value::from("2026-12-22T07:30:21Z"))).expect("a time")
}

/// A folder of this test process, removed when the process exits.
fn folder(test: &str) -> PathBuf {
    test_support::temp_path(&format!("simple-inbox-functions/{test}/inbox"))
}

fn value(json: serde_json::Value) -> Value {
    rmpv::ext::to_value(json).expect("a value")
}

fn question(id: &str, expires_at: &str) -> Value {
    value(json!({
        "spec": "ask-person/1",
        "type": "question",
        "id": id,
        "time": "2026-12-22T07:30:20.001Z",
        "graph_id": "contract-review",
        "correlation_id": "contract101",
        "description": "Contract review: a clause needs the owner's decision",
        "summary": "Clause 14 differs from the template",
        "items": [{"id": "go", "kind": "yes_no", "prompt": "May the contract be sent?"}],
        "screening": "human",
        "expires_at": expires_at,
        "resume": {
            "method": "POST",
            "url": "http://127.0.0.1:8085/api/graph/contract-review",
            "headers": {"X-Correlation-Id": "contract101", "X-Resume-Token": "v1.a-placeholder"}
        }
    }))
}

fn answer(id: &str, question_id: &str) -> Value {
    value(json!({
        "spec": "ask-person/1",
        "type": "answer",
        "id": id,
        "time": "2026-12-22T08:02:11.482Z",
        "graph_id": "contract-review",
        "correlation_id": "contract101",
        "question_id": question_id,
        "answers": [{"id": "go", "value": true}],
        "answered_by": {"kind": "human", "id": "jane.doe", "via": "inbox-dashboard"}
    }))
}

fn hex(number: usize) -> String {
    format!("{number:032x}")
}

async fn handed(function: &impl ComposableFunction, body: Value) -> serde_json::Value {
    function
        .handle_event(HashMap::new(), EventEnvelope::new().set_raw_body(body), 1)
        .await
        .expect("an answer")
        .body_as()
        .expect("a map")
}

#[tokio::test]
async fn the_intake_answers_with_the_outcome_and_the_file() {
    let folder = folder("intake");
    let intake = InboxIntake::over(Arc::new(SimpleInbox::new(&folder, zone())));
    let written = handed(&intake, question(QUESTION_ID, FAR)).await;
    assert_eq!(json!({"outcome": "written", "file": FILE}), written);
    let text = fs::read_to_string(folder.join(FILE)).expect("the file");
    assert!(
        text.contains("State: open"),
        "a question that has not expired is open"
    );
    assert!(
        text.contains("X-Resume-Token: v1.a-placeholder"),
        "the command carries the token"
    );
    let again = handed(&intake, question(QUESTION_ID, FAR)).await;
    assert_eq!(json!({"outcome": "unchanged", "file": FILE}), again);
    let ignored = handed(
        &intake,
        value(json!({"spec": "ask-person/1", "type": "comment"})),
    )
    .await;
    assert_eq!(json!({"outcome": "ignored"}), ignored);
}

#[tokio::test]
async fn a_record_that_is_no_json_object_is_refused() {
    let folder = folder("no-object");
    let intake = InboxIntake::over(Arc::new(SimpleInbox::new(&folder, zone())));
    let bytes = EventEnvelope::new().set_raw_body(Value::Binary(b"not json".to_vec()));
    let refusal = intake
        .handle_event(HashMap::new(), bytes, 1)
        .await
        .expect_err("a refusal");
    assert_eq!(400, refusal.status());
    assert_eq!("the message is not a JSON object", refusal.message());
    assert!(!folder.exists(), "a refused message creates nothing");
}

#[tokio::test]
async fn a_folder_that_cannot_be_written_fails_the_invocation() {
    let blocked = test_support::temp_path("simple-inbox-functions/a-file");
    fs::create_dir_all(blocked.parent().expect("a parent")).expect("the folder");
    fs::write(&blocked, "this is a file, so no folder can be made of it").expect("the file");
    let intake = InboxIntake::over(Arc::new(SimpleInbox::new(blocked.join("inbox"), zone())));
    let message = EventEnvelope::new().set_raw_body(question(QUESTION_ID, FAR));
    let failure = intake
        .handle_event(HashMap::new(), message, 1)
        .await
        .expect_err("a failure");
    assert_eq!(503, failure.status());
    assert_eq!("the inbox folder could not be written", failure.message());
}

#[tokio::test]
async fn the_sweep_function_marks_a_question_whose_expiry_has_passed() {
    let folder = folder("sweep");
    let inbox = Arc::new(SimpleInbox::new(&folder, zone()));
    inbox
        .intake(&question(QUESTION_ID, "2026-12-22T08:00:00Z"), now())
        .expect("written");
    let sweep = InboxSweep::over(inbox.clone());
    let swept = handed(&sweep, Value::Nil).await;
    assert_eq!(json!({"expired": [FILE]}), swept);
    let text = fs::read_to_string(folder.join(FILE)).expect("the file");
    assert!(text.contains("State: expired"));
    assert_eq!(json!({"expired": []}), handed(&sweep, Value::Nil).await);
}

#[test]
fn of_the_answers_that_are_kept_the_oldest_goes_when_another_comes() {
    let folder = folder("kept");
    let inbox = SimpleInbox::new(&folder, zone());
    for number in 0..=KEPT_MOST {
        let kept = inbox
            .intake(&answer(&hex(5000 + number), &hex(number)), now())
            .expect("kept");
        assert_eq!(KEPT, kept.outcome);
    }
    let first = inbox
        .intake(&question(&hex(0), FAR), now())
        .expect("written");
    let second = inbox
        .intake(&question(&hex(1), FAR), now())
        .expect("written");
    let text_of = |file: Option<String>| {
        fs::read_to_string(folder.join(file.expect("a file"))).expect("the file")
    };
    assert!(
        text_of(first.file).contains("State: open"),
        "the answer that was kept first is gone"
    );
    assert!(
        text_of(second.file).contains("State: answered"),
        "the next one is still kept"
    );
}
