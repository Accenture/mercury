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

//! The Rust twin of the Java `AskPlatformTest`: the three functions through the platform. Each
//! registers itself from the preload inventory, reads the application's configuration and
//! publishes through the route that `ask.publish.route` names - here a recorder, as an
//! installation without Kafka binds a publisher of its own. The path `graph.task` uses is
//! exercised: the headers of the graph context, the request and response codec, and a refusal
//! that reaches the caller with its status.
//!
//! One `#[tokio::test]` on purpose: the global platform's workers live on this test's runtime, and
//! a second test would get its own runtime (the graph_runtime.rs pattern).

use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::time::Duration;

use ask_person::token::{self, Payload};
use ask_person::{
    AskSettings, PlatformPublisher, Publisher, ACCEPTED, ANSWERED_BY, ASK_ANSWER, ASK_PERSON,
    EXPIRES_AT, GRAPH_ID, NOTIFY_PERSON, QUESTION_ID, RESUME_TOKEN_HEADER, SPEC, X_GRAPH_ID,
    X_ITERATION_INDEX, X_NODE,
};
use async_trait::async_trait;
use platform_core::{
    main_application, overrides, trace, AppError, AutoStart, ComposableFunction, EntryPoint,
    EventEnvelope, Platform, PostOffice,
};
use rmpv::Value;
use serde_json::json;

const PUBLISHER: &str = "test.ask.publisher";
const OFFLINE: &str = "offline";
const GRAPH: &str = "contract-review";
const CID: &str = "contract101";
const TOPIC: &str = "topic";
const TYPE: &str = "type";
const QUESTION_TOPIC: &str = "questions-test";
const NOTIFY_TOPIC: &str = "answers-test";
const SIGNING_TEXT: &str = "ask.test.signing.text";
const PREVIOUS_TEXT: &str = "ask.test.previous.text";
const TIMEOUT: Duration = Duration::from_secs(15);

static PUBLISHED: Mutex<Vec<(HashMap<String, String>, Value)>> = Mutex::new(Vec::new());

#[main_application]
struct AskPersonTestApp;

#[async_trait]
impl EntryPoint for AskPersonTestApp {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        // the three functions register themselves through the preload inventory
        Ok(())
    }
}

/// The publisher an installation without Kafka binds: it records the record's headers and the
/// message, and fails for the topic `offline`.
struct RecordingPublisher;

#[async_trait]
impl ComposableFunction for RecordingPublisher {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        if headers.get(TOPIC).map(String::as_str) == Some(OFFLINE) {
            return Err(AppError::new(500, "broker offline"));
        }
        PUBLISHED
            .lock()
            .expect("published")
            .push((headers, input.body().clone()));
        EventEnvelope::new().set_body(true)
    }
}

fn v(value: serde_json::Value) -> Value {
    serde_json::from_value(value).expect("a value")
}

fn field<'a>(map: &'a Value, key: &str) -> &'a Value {
    const NIL: &Value = &Value::Nil;
    match map {
        Value::Map(entries) => entries
            .iter()
            .find(|(name, _)| name.as_str() == Some(key))
            .map_or(NIL, |(_, value)| value),
        _ => NIL,
    }
}

fn text<'a>(map: &'a Value, key: &str) -> &'a str {
    field(map, key).as_str().unwrap_or_default()
}

fn published(index: usize) -> (HashMap<String, String>, Value) {
    PUBLISHED.lock().expect("published")[index].clone()
}

fn published_count() -> usize {
    PUBLISHED.lock().expect("published").len()
}

fn reset() {
    PUBLISHED.lock().expect("published").clear();
}

fn error_of(response: &EventEnvelope) -> String {
    response.body().as_str().unwrap_or_default().to_string()
}

fn question() -> serde_json::Value {
    json!({
        "correlation_id": CID,
        "description": "Daily report",
        "summary": "The report is ready to send",
        "items": [{"id": "ok", "kind": "yes_no", "prompt": "Send the report?"}],
        "ttl": "5m"
    })
}

fn reply(asked: &Value, presented: &str, value: bool) -> serde_json::Value {
    let question: serde_json::Value =
        serde_json::to_value(field(asked, "question")).expect("the question");
    json!({
        "question": question,
        "correlation_id": CID,
        "token": presented,
        "answers": [{"id": "ok", "value": value}],
        "answered_by": {"kind": "human", "id": "jane.doe", "via": "unit-test"}
    })
}

async fn call(
    po: &PostOffice,
    route: &str,
    node: &str,
    iteration: Option<&str>,
    input: serde_json::Value,
) -> EventEnvelope {
    let mut event = EventEnvelope::new()
        .set_to(route)
        .set_raw_body(v(input))
        .set_header(X_GRAPH_ID, GRAPH)
        .set_header(X_NODE, node)
        .set_trace(&trace::new_trace_id(), "TEST /ask-person");
    if let Some(index) = iteration {
        event = event.set_header(X_ITERATION_INDEX, index);
    }
    po.request(event, TIMEOUT)
        .await
        .expect("the function replies")
}

async fn boot() -> Platform {
    // The values that the two references of the test's application.yml resolve to: a value of its
    // own for each run, so that no signing text is written in a file - as an application reads its
    // own from the environment. They are set before the configuration is first read.
    overrides::set(SIGNING_TEXT, &format!("current-{}", trace::new_trace_id()));
    overrides::set(
        PREVIOUS_TEXT,
        &format!("previous-{}", trace::new_trace_id()),
    );
    platform_core::resources::prepend_resource_root("tests/resources");
    AutoStart::main(vec![]).await.expect("lifecycle");
    let platform = Platform::get_instance();
    for route in [ASK_PERSON, ASK_ANSWER, NOTIFY_PERSON] {
        assert!(
            platform.has_route(route),
            "{route} must register itself from the preload inventory"
        );
    }
    platform
        .register_private(PUBLISHER, Arc::new(RecordingPublisher), 1)
        .expect("the publisher");
    platform
}

// ---- the scenarios ----

async fn a_question_is_asked_answered_and_followed_by_a_notification(po: &PostOffice) {
    reset();
    let asked = call(po, ASK_PERSON, "ask", None, question()).await;
    assert_eq!(asked.status(), 200, "{}", error_of(&asked));
    let result = asked.body();
    let (headers, message) = published(0);
    assert_eq!(headers.get(TOPIC).map(String::as_str), Some(QUESTION_TOPIC));
    assert_eq!(headers.get(TYPE).map(String::as_str), Some("question"));
    assert_eq!(headers.get("spec").map(String::as_str), Some(SPEC));
    assert_eq!(headers.get("graph_id").map(String::as_str), Some(GRAPH));
    assert_eq!(text(result, QUESTION_ID), text(&message, "id"));
    let resume = field(&message, "resume");
    assert_eq!(
        text(resume, "url"),
        format!("https://graphs.example.com/api/graph/{GRAPH}")
    );
    let link = field(resume, "headers");
    assert_eq!(text(link, "X-Correlation-Id"), CID);

    let answered = call(
        po,
        ASK_ANSWER,
        "answer",
        None,
        reply(result, text(link, RESUME_TOKEN_HEADER), true),
    )
    .await;
    assert_eq!(answered.status(), 200, "{}", error_of(&answered));
    assert_eq!(field(answered.body(), ACCEPTED), &Value::Boolean(true));
    assert_eq!(text(field(answered.body(), ANSWERED_BY), "kind"), "human");
    let (headers, answer) = published(1);
    assert_eq!(headers.get(TOPIC).map(String::as_str), Some(NOTIFY_TOPIC));
    assert_eq!(headers.get(TYPE).map(String::as_str), Some("answer"));
    assert_eq!(text(&answer, QUESTION_ID), text(&message, "id"));

    let notified = call(
        po,
        NOTIFY_PERSON,
        "report",
        None,
        json!({"correlation_id": CID, "summary": "The report was sent"}),
    )
    .await;
    assert_eq!(notified.status(), 200, "{}", error_of(&notified));
    let (headers, notification) = published(2);
    assert_eq!(headers.get(TYPE).map(String::as_str), Some("notification"));
    assert_eq!(text(notified.body(), "id"), text(&notification, "id"));
}

fn every_key_is_read_from_a_configuration_file() {
    // each key is set in the test's application.yml; a key under another that holds a value would
    // have turned that value into a map, and the function would have read its default or nothing
    let settings = AskSettings::from_config();
    assert_eq!(Some(settings.token_key), overrides::get(SIGNING_TEXT));
    assert_eq!(Some(settings.previous_key), overrides::get(PREVIOUS_TEXT));
    assert_eq!(
        settings.resume_url,
        format!("https://graphs.example.com/api/graph/{GRAPH_ID}")
    );
    assert_eq!(settings.question_topic, QUESTION_TOPIC);
    assert_eq!(settings.notify_topic, NOTIFY_TOPIC);
    assert_eq!(settings.publish_route, PUBLISHER);
}

/// The epoch seconds of `yyyy-MM-ddTHH:mm:ssZ`.
fn epoch_seconds(instant: &str) -> i64 {
    let number = |range: std::ops::Range<usize>| -> i64 { instant[range].parse().expect("a time") };
    let (year, month, day) = (number(0..4), number(5..7), number(8..10));
    let y = if month <= 2 { year - 1 } else { year };
    let (era, yoe) = (y.div_euclid(400), y.rem_euclid(400));
    let doy = (153 * (if month > 2 { month - 3 } else { month + 9 }) + 2) / 5 + day - 1;
    let days = era * 146_097 + yoe * 365 + yoe / 4 - yoe / 100 + doy - 719_468;
    ((days * 24 + number(11..13)) * 60 + number(14..16)) * 60 + number(17..19)
}

async fn a_token_signed_with_the_previous_text_is_accepted_during_a_rotation(po: &PostOffice) {
    reset();
    let asked = call(po, ASK_PERSON, "ask", None, question()).await;
    assert_eq!(asked.status(), 200, "{}", error_of(&asked));
    let payload = Payload {
        graph: GRAPH.to_string(),
        correlation_id: CID.to_string(),
        question_id: text(asked.body(), QUESTION_ID).to_string(),
        expiry: epoch_seconds(text(asked.body(), EXPIRES_AT)),
    };
    let previous = overrides::get(PREVIOUS_TEXT).expect("the previous text");
    let presented = token::issue(&payload, previous.as_bytes());
    let answered = call(
        po,
        ASK_ANSWER,
        "answer",
        None,
        reply(asked.body(), &presented, false),
    )
    .await;
    assert_eq!(answered.status(), 200, "{}", error_of(&answered));
    assert_eq!(field(answered.body(), ACCEPTED), &Value::Boolean(true));
    // and a text that is neither the current nor the previous one signs nothing
    let another = format!("another-{}", trace::new_trace_id());
    let presented = token::issue(&payload, another.as_bytes());
    let refused = call(
        po,
        ASK_ANSWER,
        "answer",
        None,
        reply(asked.body(), &presented, false),
    )
    .await;
    assert_eq!(refused.status(), 401);
    assert_eq!(error_of(&refused), "the token's signature is invalid");
}

async fn an_iteration_is_refused_before_anything_is_published(po: &PostOffice) {
    reset();
    let refused = call(po, ASK_PERSON, "ask", Some("0"), question()).await;
    assert_eq!(refused.status(), 400);
    assert!(
        error_of(&refused).starts_with("ask.person does not run in a for_each iteration"),
        "{}",
        error_of(&refused)
    );
    assert_eq!(published_count(), 0);
}

async fn a_question_that_cannot_be_published_fails_the_node(po: &PostOffice) {
    reset();
    let mut input = question();
    input[TOPIC] = json!(OFFLINE);
    let failed = call(po, ASK_PERSON, "ask", None, input).await;
    assert_eq!(failed.status(), 503);
    assert_eq!(
        error_of(&failed),
        format!("the question could not be published to topic '{OFFLINE}'")
    );
    assert_eq!(published_count(), 0);
}

async fn a_request_without_a_token_is_not_a_reply(po: &PostOffice) {
    reset();
    let held = call(
        po,
        ASK_ANSWER,
        "answer",
        None,
        json!({"correlation_id": CID}),
    )
    .await;
    assert_eq!(held.status(), 200, "{}", error_of(&held));
    assert_eq!(field(held.body(), ACCEPTED), &Value::Boolean(false));
    assert_eq!(published_count(), 0);
}

async fn a_publish_route_that_is_not_there_answers_no_publish(platform: &Platform) {
    let publisher = PlatformPublisher::new(platform, "no.such.publisher");
    let headers = [(TYPE.to_string(), "question".to_string())];
    assert!(
        !publisher
            .publish("ask-person", &headers, &v(json!({"id": "q1"})))
            .await
    );
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn ask_person_through_the_platform() {
    test_support::run_at_exit(platform_core::util::elastic_queue::shutdown_cleanup);
    let platform = boot().await;
    let po = PostOffice::new(&platform);
    a_question_is_asked_answered_and_followed_by_a_notification(&po).await;
    every_key_is_read_from_a_configuration_file();
    a_token_signed_with_the_previous_text_is_accepted_during_a_rotation(&po).await;
    an_iteration_is_refused_before_anything_is_published(&po).await;
    a_question_that_cannot_be_published_fails_the_node(&po).await;
    a_request_without_a_token_is_not_a_reply(&po).await;
    a_publish_route_that_is_not_there_answers_no_publish(&platform).await;
}
