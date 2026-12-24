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

//! The three demo graphs on the hold path of RFC-0022, end to end and token-free - the Rust twin
//! of the Java example's `ContractReviewTest`, `OrderAssistantNextTest` and
//! `PlanAssistantNextTest`. The three functions of the `ask-person` extension, the engine's
//! suspend and resume, the agent loop, the tool routes and the graphs' decisions are the real
//! ones; the model turns are scripted (`tests/common/agent_doubles.rs`), the Redis of the suspended
//! runs is the RESP2 double of `tests/common/redis_double.rs`, and `tests/common/ask_publisher.rs`
//! stands in for the broker. The test plays the gateway: it reads the question from the question
//! topic and sends the reply to the resume link.
//!
//! - `contract-review`: a deterministic graph that asks - a clause goes to its owner as a choice
//!   and a text; a poll holds, a reply with a label for a choice and a reply with a token that
//!   this installation did not sign are refused and the question stays open, the owner's reply is
//!   applied and reported, the same reply again is a 409; a question that cannot be published
//!   stops the run, an answer that cannot be published is refused, and a notification that cannot
//!   be published never stops a run;
//! - `order-assistant-next`: the refund, a marked write, is one yes-or-no item screened `human`,
//!   so the auto-pilot agent's answer is refused; an approval runs the call the question showed, a
//!   refusal reaches the model with who decided and when; a loop that fails after the answer ends
//!   the run and reports it, and does not ask again;
//! - `plan-assistant-next`: the model's question for the owner is one choice item screened `both`,
//!   its options as values and labels; the answer is the ask call's result.
//!
//! One test function on purpose (the repo convention): the app boots ONCE per process, so the
//! scenarios run sequentially against the same server.
use std::time::Duration;

use ask_person::json::canonical;
use async_trait::async_trait;
use platform_core::automation::AsyncHttpRequest;
use platform_core::{
    automation, main_application, overrides, AppError, AutoStart, EntryPoint, EventEnvelope,
    Platform, PostOffice,
};
use rmpv::Value;
use serde_json::json;

// the stand-ins serve six graphs and the hold path of ADR-0039; this test runs the two loops
#[allow(dead_code)]
#[path = "common/agent_doubles.rs"]
mod agent_doubles;
#[path = "common/ask_publisher.rs"]
mod ask_publisher;
#[path = "common/redis_double.rs"]
mod redis_double;

use agent_doubles::{at, text_of};
use ask_publisher::{kinds_for, messages_for, records_for, token_of};

const TIMEOUT: Duration = Duration::from_secs(15);
const CONTRACT_REVIEW: &str = "contract-review";
const ORDER_ASSISTANT: &str = "order-assistant-next";
const PLAN_ASSISTANT: &str = "plan-assistant-next";
const QUESTION: &str = "question";
const ANSWER: &str = "answer";
const NOTIFICATION: &str = "notification";
const ASKED_ANSWERED_REPORTED: [&str; 3] = [QUESTION, ANSWER, NOTIFICATION];
/// The demo's order book is one for the process and refunds an order once. One scenario refunds a
/// lost order, which no other refunds; every other scenario ends without a refund.
const REFUNDED: &str = "ORD-1004";
const NOT_REFUNDED: &str = "ORD-1002";
const SUPPLIER_WORDING: &str = "The supplier's liability is limited to the contract value.";

/// The test's own entry point; naming the library's and the extensions' routes keeps their
/// annotation inventories (the demo tools, the agent loop, the Redis state store, the ask-person
/// extension and the Kafka library behind its default publisher) linked into this test binary.
#[main_application]
struct TestApp;

#[async_trait]
impl EntryPoint for TestApp {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        log::info!(
            "under test: {:?} published through {} here, {} in an application; {} with {}; \
             state store {} / {}",
            minigraph_playground::ASK_PERSON_ROUTES,
            ask_publisher::ROUTE,
            minigraph_playground::ASK_PUBLISH_ROUTE,
            minigraph_playground::AGENT_LOOP_ROUTE,
            minigraph_playground::order_book::REFUND_ISSUE_ROUTE,
            minigraph_state_redis::PERSIST_ROUTE,
            minigraph_state_redis::RETRIEVE_ROUTE
        );
        Ok(())
    }
}

struct Harness {
    po: PostOffice,
    target: String,
}

impl Harness {
    /// A request on a graph's endpoint: a new run or a poll without a token, a reply with one.
    async fn post(
        &self,
        graph: &str,
        cid: &str,
        body: serde_json::Value,
        token: Option<&str>,
    ) -> EventEnvelope {
        let mut request = AsyncHttpRequest::new()
            .set_method("POST")
            .set_target_host(&self.target)
            .set_url(&format!("/api/graph/{graph}"))
            .set_header("content-type", "application/json")
            .set_header("accept", "application/json")
            .set_header("x-correlation-id", cid)
            .set_body(v(body));
        if let Some(token) = token {
            request = request.set_header(ask_publisher::TOKEN_HEADER, token);
        }
        self.po
            .request(
                EventEnvelope::new()
                    .set_to("async.http.request")
                    .set_raw_body(request.to_value()),
                TIMEOUT,
            )
            .await
            .expect("graph run reply")
    }
}

// ---- helpers ----

fn v(value: serde_json::Value) -> Value {
    serde_json::from_value(value).expect("a value")
}

fn cid() -> String {
    uuid::Uuid::new_v4().simple().to_string()
}

fn s(value: &Value) -> String {
    text_of(Some(value))
}

fn body_of(response: &EventEnvelope) -> Value {
    assert!(
        matches!(response.body(), Value::Map(_)),
        "a map body: {:?}",
        response.body()
    );
    response.body().clone()
}

/// Two values that are the same JSON.
fn same(expected: serde_json::Value, actual: &Value, what: &str) {
    assert_eq!(canonical(&v(expected)), canonical(actual), "{what}");
}

fn jane() -> serde_json::Value {
    json!({"kind": "human", "id": "jane.doe", "via": "unit-test"})
}

fn pilot() -> serde_json::Value {
    json!({"kind": "ai", "id": "autopilot", "via": "unit-test"})
}

/// The body of a reply: one answer for each item, and the gateway's statement of who answered.
fn reply(answers: serde_json::Value, by: serde_json::Value) -> serde_json::Value {
    json!({"answers": answers, "answered_by": by})
}

fn items(question: &Value) -> &[Value] {
    match at(question, &["items"]) {
        Value::Array(items) => items,
        _ => &[],
    }
}

/// The one question of a transaction that the question topic holds, with the headers it was
/// published with.
fn the_question(cid: &str, graph: &str) -> Value {
    let records: Vec<_> = records_for(cid)
        .into_iter()
        .filter(|record| record.kind == QUESTION)
        .collect();
    assert_eq!(
        1,
        records.len(),
        "a question is published once: {records:?}"
    );
    let record = &records[0];
    assert_eq!(ask_publisher::QUESTION_TOPIC, record.topic);
    assert_eq!("ask-person/1", record.spec);
    assert_eq!(graph, record.graph_id);
    record.message.clone()
}

/// What a caller is told while a question waits: its id and its expiry, and never the token.
fn assert_waiting(response: &EventEnvelope, question: &Value, token: &str) {
    assert_eq!(200, response.status(), "{:?}", response.body());
    let body = body_of(response);
    assert_eq!("waiting", s(at(&body, &["type"])), "{body:?}");
    assert_eq!(at(question, &["id"]), at(&body, &["question_id"]));
    assert_eq!(at(question, &["expires_at"]), at(&body, &["expires_at"]));
    assert!(
        !canonical(&body).contains(token),
        "the staged reply never holds the token"
    );
}

/// A refused reply: the refusal's status and reason, the question as it was, and nothing
/// published.
fn assert_refused(response: &EventEnvelope, status: i32, reason: &str, question: &Value) {
    assert_eq!(status, response.status(), "{:?}", response.body());
    let body = body_of(response);
    assert_eq!(reason, s(at(&body, &["message"])), "{body:?}");
    assert_eq!(
        "waiting",
        s(at(&body, &["type"])),
        "the question still waits"
    );
    assert_eq!(at(question, &["id"]), at(&body, &["question_id"]));
}

// ---- contract-review ----

fn clause() -> serde_json::Value {
    json!({"contract": "C-2041", "clause": 14, "supplier_wording": SUPPLIER_WORDING})
}

fn decision() -> serde_json::Value {
    json!([
        {"id": "wording", "value": "supplier"},
        {"id": "note", "value": "Accepted as drafted"}
    ])
}

async fn a_clause_is_required(h: &Harness) {
    let cid = cid();
    let response = h
        .post(CONTRACT_REVIEW, &cid, json!({"contract": "C-2041"}), None)
        .await;
    assert_eq!(400, response.status());
    assert_eq!("rejected", s(at(&body_of(&response), &["type"])));
    assert!(records_for(&cid).is_empty(), "nobody is asked");
}

async fn a_clause_is_decided_by_its_owner(h: &Harness) {
    let cid = cid();
    // run 1: the graph asks and suspends; the question is on the topic, with the resume link and
    // its token
    let asked = h.post(CONTRACT_REVIEW, &cid, clause(), None).await;
    let question = the_question(&cid, CONTRACT_REVIEW);
    let token = token_of(&question);
    assert_waiting(&asked, &question, &token);
    assert_eq!("fresh", s(at(&body_of(&asked), &["run"])));
    assert_the_clause_is_asked(&question, &cid);
    // run 2: the caller polls without a token - the same wait, and nothing is published
    let poll = h
        .post(
            CONTRACT_REVIEW,
            &cid,
            json!({"note": "just checking"}),
            None,
        )
        .await;
    assert_waiting(&poll, &question, &token);
    // run 3: a reply whose choice is a label, not an option's value - refused, and the question
    // stays open
    let label = json!([
        {"id": "wording", "value": "Keep the template"},
        {"id": "note", "value": "ok"}
    ]);
    let refused = h
        .post(CONTRACT_REVIEW, &cid, reply(label, jane()), Some(&token))
        .await;
    assert_refused(
        &refused,
        400,
        "item 'wording' takes the value of one of its options",
        &question,
    );
    // run 4: a reply with a token that this installation did not sign
    let unsigned = format!("{}AAAA", &token[..token.len() - 4]);
    let refused = h
        .post(
            CONTRACT_REVIEW,
            &cid,
            reply(decision(), jane()),
            Some(&unsigned),
        )
        .await;
    assert_refused(&refused, 401, "the token's signature is invalid", &question);
    assert_eq!(
        1,
        records_for(&cid).len(),
        "a poll and a refusal publish nothing"
    );
    // run 5: the owner's reply - accepted, published, applied
    let decided = h
        .post(
            CONTRACT_REVIEW,
            &cid,
            reply(decision(), jane()),
            Some(&token),
        )
        .await;
    assert_eq!(200, decided.status(), "{:?}", decided.body());
    let result = body_of(&decided);
    assert_eq!("decided", s(at(&result, &["type"])), "{result:?}");
    assert_eq!("supplier", s(at(&result, &["wording"])));
    assert_eq!("Accepted as drafted", s(at(&result, &["note"])));
    assert_eq!("jane.doe", s(at(&result, &["answered_by", "id"])));
    assert_eq!("resume", s(at(&result, &["run"])));
    assert_the_clause_is_answered_and_reported(&cid, &question);
    // run 6: the same reply again finds nothing waiting, and starts nothing
    let late = h
        .post(
            CONTRACT_REVIEW,
            &cid,
            reply(decision(), jane()),
            Some(&token),
        )
        .await;
    assert_eq!(409, late.status(), "{:?}", late.body());
    assert_eq!("already-answered", s(at(&body_of(&late), &["type"])));
    assert_eq!(3, records_for(&cid).len(), "a late reply publishes nothing");
}

/// The question as the topic holds it: the author's texts, the items of the dataset node, the
/// resume link.
fn assert_the_clause_is_asked(question: &Value, cid: &str) {
    assert_eq!(cid, s(at(question, &["correlation_id"])));
    assert_eq!("ask", s(at(question, &["node"])));
    assert_eq!(
        "Contract review: a clause needs the owner's decision",
        s(at(question, &["description"]))
    );
    assert_eq!(
        "Clause 14 of contract C-2041 differs from the template",
        s(at(question, &["summary"]))
    );
    assert_eq!(SUPPLIER_WORDING, s(at(question, &["details"])));
    assert_eq!("both", s(at(question, &["screening"])));
    same(
        json!({"contract": "C-2041", "clause": 14}),
        at(question, &["context"]),
        "the question's context",
    );
    let ids: Vec<String> = items(question)
        .iter()
        .map(|item| s(at(item, &["id"])))
        .collect();
    assert_eq!(vec!["wording", "note"], ids);
    assert_eq!("POST", s(at(question, &["resume", "method"])));
    assert_eq!(
        format!("https://graphs.example.com/api/graph/{CONTRACT_REVIEW}"),
        s(at(question, &["resume", "url"]))
    );
    assert_eq!(
        cid,
        s(at(question, &["resume", "headers", "X-Correlation-Id"]))
    );
}

/// After the accepted reply: the answer and then the notification, both on the notify topic.
fn assert_the_clause_is_answered_and_reported(cid: &str, question: &Value) {
    let records = records_for(cid);
    assert_eq!(ASKED_ANSWERED_REPORTED.to_vec(), kinds_for(cid));
    for record in &records[1..] {
        assert_eq!(ask_publisher::NOTIFY_TOPIC, record.topic);
    }
    let answered = &messages_for(cid, ANSWER)[0];
    assert_eq!(at(question, &["id"]), at(answered, &["question_id"]));
    assert_eq!("answer", s(at(answered, &["node"])));
    same(jane(), at(answered, &["answered_by"]), "who answered");
    same(decision(), at(answered, &["answers"]), "the answers");
    let notified = &messages_for(cid, NOTIFICATION)[0];
    assert_eq!(at(question, &["id"]), at(notified, &["question_id"]));
    assert_eq!("report", s(at(notified, &["node"])));
    assert_eq!(
        "Clause 14 of contract C-2041 is decided",
        s(at(notified, &["summary"]))
    );
    assert_eq!("Accepted as drafted", s(at(notified, &["details"])));
    assert!(at(notified, &["id"]).is_str());
}

async fn a_clause_that_cannot_be_asked_stops_the_run(h: &Harness) {
    let cid = cid();
    ask_publisher::fail(QUESTION);
    let failed = h.post(CONTRACT_REVIEW, &cid, clause(), None).await;
    assert_eq!(503, failed.status(), "{:?}", failed.body());
    let body = body_of(&failed);
    assert_eq!("error", s(at(&body, &["type"])));
    assert_eq!(
        "the question could not be published to topic 'ask-person'",
        s(at(&body, &["message"]))
    );
    assert_eq!("ask", s(at(&body, &["source"])));
    // nothing was suspended: the same transaction without a clause is a fresh run, and it is
    // rejected
    ask_publisher::all_up();
    let again = h
        .post(CONTRACT_REVIEW, &cid, json!({"contract": "C-2041"}), None)
        .await;
    assert_eq!(400, again.status(), "{:?}", again.body());
    assert_eq!("rejected", s(at(&body_of(&again), &["type"])));
}

async fn an_answer_that_cannot_be_published_is_refused_and_the_question_stays_open(h: &Harness) {
    let cid = cid();
    h.post(CONTRACT_REVIEW, &cid, clause(), None).await;
    let question = the_question(&cid, CONTRACT_REVIEW);
    let token = token_of(&question);
    ask_publisher::fail(ANSWER);
    let refused = h
        .post(
            CONTRACT_REVIEW,
            &cid,
            reply(decision(), jane()),
            Some(&token),
        )
        .await;
    assert_refused(
        &refused,
        503,
        "the answer could not be published to topic 'notify-person'",
        &question,
    );
    // the broker is back: the same reply is accepted
    ask_publisher::all_up();
    let decided = h
        .post(
            CONTRACT_REVIEW,
            &cid,
            reply(decision(), jane()),
            Some(&token),
        )
        .await;
    assert_eq!(200, decided.status(), "{:?}", decided.body());
    assert_eq!("decided", s(at(&body_of(&decided), &["type"])));
}

async fn a_notification_that_cannot_be_published_never_stops_the_run(h: &Harness) {
    let cid = cid();
    h.post(CONTRACT_REVIEW, &cid, clause(), None).await;
    let question = the_question(&cid, CONTRACT_REVIEW);
    ask_publisher::fail(NOTIFICATION);
    let decided = h
        .post(
            CONTRACT_REVIEW,
            &cid,
            reply(decision(), jane()),
            Some(&token_of(&question)),
        )
        .await;
    ask_publisher::all_up();
    assert_eq!(200, decided.status(), "{:?}", decided.body());
    assert_eq!("decided", s(at(&body_of(&decided), &["type"])));
    assert_eq!(1, messages_for(&cid, ANSWER).len());
    assert!(messages_for(&cid, NOTIFICATION).is_empty());
}

// ---- order-assistant-next ----

fn refund_decision(id: &str, approved: bool, note: &str) -> serde_json::Value {
    json!([{"id": id, "value": approved, "note": note}])
}

async fn a_delivered_order_is_answered_and_nobody_is_told(h: &Harness) {
    let cid = cid();
    let response = h
        .post(
            ORDER_ASSISTANT,
            &cid,
            json!({"question": "Where is my order ORD-1001?"}),
            None,
        )
        .await;
    assert_eq!(200, response.status(), "{:?}", response.body());
    let answer = body_of(&response);
    assert_eq!(ANSWER, s(at(&answer, &["type"])));
    assert!(s(at(&answer, &["message"])).contains("delivered"));
    let context = agent_doubles::last_graph_context();
    assert_eq!(
        Some(ORDER_ASSISTANT),
        context.get("x-graph-id").map(String::as_str)
    );
    assert_eq!(Some("assist"), context.get("x-node").map(String::as_str));
    assert!(
        records_for(&cid).is_empty(),
        "a run that asked nobody tells nobody"
    );
}

async fn a_lost_shipment_waits_for_the_supervisor_on_the_topic(h: &Harness) {
    let cid = cid();
    // run 1: the model checks the order and the shipment, then asks for the refund - the marked
    // write waits
    let asked = h
        .post(
            ORDER_ASSISTANT,
            &cid,
            json!({"question": format!("My order {REFUNDED} never arrived. Can you help?")}),
            None,
        )
        .await;
    let question = the_question(&cid, ORDER_ASSISTANT);
    let token = token_of(&question);
    assert_waiting(&asked, &question, &token);
    let waiting = body_of(&asked);
    assert_eq!(
        Some(2),
        at(&waiting, &["turn"]).as_i64(),
        "the refund is asked for on the second model turn"
    );
    let call_id = assert_the_refund_is_asked(&question, &cid);
    assert_eq!(
        canonical(at(&question, &["items"])),
        canonical(at(&waiting, &["items"])),
        "the caller sees what waits"
    );
    // run 2: the caller polls - the same wait, and nothing is published
    let poll = h
        .post(
            ORDER_ASSISTANT,
            &cid,
            json!({"note": "just checking"}),
            None,
        )
        .await;
    assert_waiting(&poll, &question, &token);
    // run 3: the auto-pilot agent answers a question that the graph screens for a person
    let refused = h
        .post(
            ORDER_ASSISTANT,
            &cid,
            reply(refund_decision(&call_id, true, "Looks fine"), pilot()),
            Some(&token),
        )
        .await;
    assert_refused(
        &refused,
        403,
        "an answer of kind ai is refused for a question screened human",
        &question,
    );
    assert_eq!(
        1,
        records_for(&cid).len(),
        "a poll and a refusal publish nothing"
    );
    // run 4: the supervisor approves - the loop runs the call it showed and the model answers
    let decided = h
        .post(
            ORDER_ASSISTANT,
            &cid,
            reply(
                refund_decision(&call_id, true, "Checked with the carrier"),
                jane(),
            ),
            Some(&token),
        )
        .await;
    assert_eq!(200, decided.status(), "{:?}", decided.body());
    assert_the_refund_is_issued(&body_of(&decided));
    assert_the_refund_is_answered_and_reported(&cid, &question);
    // run 5: the same reply again finds nothing waiting, and starts no conversation
    let late = h
        .post(
            ORDER_ASSISTANT,
            &cid,
            reply(refund_decision(&call_id, true, "again"), jane()),
            Some(&token),
        )
        .await;
    assert_eq!(409, late.status(), "{:?}", late.body());
    assert_eq!("already-answered", s(at(&body_of(&late), &["type"])));
    assert_eq!(3, records_for(&cid).len(), "a late reply publishes nothing");
}

/// The question as the topic holds it: one yes-or-no item for the marked write, with the call as
/// its context. Returns the item's id, which is the call's.
fn assert_the_refund_is_asked(question: &Value, cid: &str) -> String {
    assert_eq!(cid, s(at(question, &["correlation_id"])));
    assert_eq!("ask", s(at(question, &["node"])));
    assert_eq!(Some(2), at(question, &["turn"]).as_i64());
    assert_eq!(
        "human",
        s(at(question, &["screening"])),
        "a refund is a supervisor's decision"
    );
    assert_eq!(
        "Customer-support assistant: a refund waits for a supervisor",
        s(at(question, &["description"]))
    );
    assert!(
        at(question, &["conversation"]).is_str(),
        "the transcript's conversation id"
    );
    let items = items(question);
    assert_eq!(1, items.len(), "{items:?}");
    let refund = &items[0];
    assert_eq!("yes_no", s(at(refund, &["kind"])));
    assert_eq!("issue_refund", s(at(refund, &["prompt"])));
    assert_eq!("issue_refund", s(at(refund, &["context", "name"])));
    assert_eq!("demo.refund.issue", s(at(refund, &["context", "route"])));
    assert_eq!(REFUNDED, s(at(refund, &["context", "input", "order_id"])));
    assert_eq!(
        Some(240.0),
        at(refund, &["context", "input", "amount"]).as_f64()
    );
    s(at(refund, &["id"]))
}

fn calls(body: &Value) -> &[Value] {
    match at(body, &["calls"]) {
        Value::Array(calls) => calls,
        _ => &[],
    }
}

fn assert_the_refund_is_issued(answer: &Value) {
    assert_eq!(ANSWER, s(at(answer, &["type"])), "{answer:?}");
    assert_eq!("resume", s(at(answer, &["run"])));
    assert_eq!(Some(3), at(answer, &["turn"]).as_i64());
    let text = s(at(answer, &["message"]));
    assert!(
        text.contains("refund RF-") && text.contains("240.0 USD"),
        "{text}"
    );
    let calls = calls(answer);
    let names: Vec<String> = calls.iter().map(|call| s(at(call, &["name"]))).collect();
    assert_eq!(vec!["issue_refund"], names);
    assert_eq!("ok", s(at(&calls[0], &["status"])), "{calls:?}");
}

/// After the accepted reply: the answer and then the outcome, both on the notify topic.
fn assert_the_refund_is_answered_and_reported(cid: &str, question: &Value) {
    assert_eq!(ASKED_ANSWERED_REPORTED.to_vec(), kinds_for(cid));
    let answered = &messages_for(cid, ANSWER)[0];
    assert_eq!(at(question, &["id"]), at(answered, &["question_id"]));
    same(jane(), at(answered, &["answered_by"]), "who answered");
    assert_eq!(
        Some(2),
        at(answered, &["turn"]).as_i64(),
        "the answer carries the turn of its question"
    );
    let notified = &messages_for(cid, NOTIFICATION)[0];
    assert_eq!("report", s(at(notified, &["node"])));
    assert_eq!(
        "The order assistant answered the customer",
        s(at(notified, &["summary"]))
    );
    assert!(
        s(at(notified, &["details"])).contains("refund RF-"),
        "{notified:?}"
    );
    assert_eq!(at(question, &["id"]), at(notified, &["question_id"]));
}

async fn a_declined_refund_goes_back_to_the_model_with_who_decided(h: &Harness) {
    let cid = cid();
    h.post(
        ORDER_ASSISTANT,
        &cid,
        json!({"question": format!("Order {NOT_REFUNDED} is lost, I want my money back.")}),
        None,
    )
    .await;
    let question = the_question(&cid, ORDER_ASSISTANT);
    let call_id = s(at(&items(&question)[0], &["id"]));
    let decided = body_of(
        &h.post(
            ORDER_ASSISTANT,
            &cid,
            reply(
                refund_decision(&call_id, false, "The customer prefers a replacement"),
                jane(),
            ),
            Some(&token_of(&question)),
        )
        .await,
    );
    assert_eq!(ANSWER, s(at(&decided, &["type"])), "{decided:?}");
    let text = s(at(&decided, &["message"]));
    // the note reaches the model with who decided and when in front of it, as ADR-0039 wrote it
    assert!(
        text.contains("could not issue")
            && text.contains("[jane.doe at ")
            && text.contains("] The customer prefers a replacement"),
        "{text}"
    );
    let calls = calls(&decided);
    assert_eq!(
        "refused",
        s(at(calls.last().expect("the refused call"), &["status"])),
        "{calls:?}"
    );
}

async fn a_refund_that_cannot_be_asked_stops_the_run(h: &Harness) {
    let cid = cid();
    ask_publisher::fail(QUESTION);
    let failed = h
        .post(
            ORDER_ASSISTANT,
            &cid,
            json!({"question": format!("My order {NOT_REFUNDED} never arrived.")}),
            None,
        )
        .await;
    ask_publisher::all_up();
    assert_eq!(503, failed.status(), "{:?}", failed.body());
    let body = body_of(&failed);
    assert_eq!(
        "the question could not be published to topic 'ask-person'",
        s(at(&body, &["message"]))
    );
    assert_eq!("ask", s(at(&body, &["source"])));
    assert!(records_for(&cid).is_empty());
}

async fn a_loop_that_fails_after_the_answer_ends_the_run_and_reports_it(h: &Harness) {
    let cid = cid();
    h.post(
        ORDER_ASSISTANT,
        &cid,
        json!({"question": format!("My order {NOT_REFUNDED} never arrived. Can you help?")}),
        None,
    )
    .await;
    let question = the_question(&cid, ORDER_ASSISTANT);
    let call_id = s(at(&items(&question)[0], &["id"]));
    // the answer is accepted and published; then the model cannot be reached. The supervisor
    // declines here, so that this scenario issues no refund: the order book is one for the process
    agent_doubles::set_model_down(true);
    let failed = h
        .post(
            ORDER_ASSISTANT,
            &cid,
            reply(refund_decision(&call_id, false, "Not now"), jane()),
            Some(&token_of(&question)),
        )
        .await;
    agent_doubles::set_model_down(false);
    assert_eq!(503, failed.status(), "{:?}", failed.body());
    assert_eq!("error", s(at(&body_of(&failed), &["type"])));
    // the graph does not ask again - the approved call may have run - and the person is told
    assert_eq!(ASKED_ANSWERED_REPORTED.to_vec(), kinds_for(&cid));
    let notified = &messages_for(&cid, NOTIFICATION)[0];
    assert_eq!(
        "The order assistant failed, and the run ended",
        s(at(notified, &["summary"]))
    );
    assert_eq!(at(&question, &["id"]), at(notified, &["question_id"]));
}

// ---- plan-assistant-next ----

fn options(item: &Value) -> &[Value] {
    match at(item, &["options"]) {
        Value::Array(options) => options,
        _ => &[],
    }
}

async fn the_owner_picks_a_plan_on_the_topic_and_the_assistant_writes_it(h: &Harness) {
    let cid = cid();
    // run 1: the model drafts the plans and asks - the ask row waits, as one choice on the
    // question topic
    let asked = h
        .post(
            PLAN_ASSISTANT,
            &cid,
            json!({"task": "Plan the payment-service migration"}),
            None,
        )
        .await;
    let question = the_question(&cid, PLAN_ASSISTANT);
    let token = token_of(&question);
    assert_waiting(&asked, &question, &token);
    let item = &items(&question)[0];
    assert_eq!("choice", s(at(item, &["kind"])), "options make a choice");
    assert!(s(at(item, &["prompt"])).contains("payment-service migration"));
    let options = options(item);
    assert_eq!(3, options.len(), "{options:?}");
    for option in options {
        assert_eq!(
            at(option, &["value"]),
            at(option, &["label"]),
            "a model's option is its own label"
        );
    }
    assert_eq!("both", s(at(&question, &["screening"])));
    assert_eq!(
        Some(1),
        at(&question, &["turn"]).as_i64(),
        "the question is asked on the first model turn"
    );
    // run 2: an answer that is not one of the options is refused, and the question stays open
    let call_id = s(at(item, &["id"]));
    let refused = h
        .post(
            PLAN_ASSISTANT,
            &cid,
            reply(
                json!([{"id": call_id, "value": "Something else entirely"}]),
                jane(),
            ),
            Some(&token),
        )
        .await;
    assert_refused(
        &refused,
        400,
        &format!("item '{call_id}' takes the value of one of its options"),
        &question,
    );
    // run 3: the owner picks - the answer is the ask call's result and the model writes the plan
    let chosen = s(at(&options[1], &["value"]));
    let decided = h
        .post(
            PLAN_ASSISTANT,
            &cid,
            reply(json!([{"id": call_id, "value": chosen}]), jane()),
            Some(&token),
        )
        .await;
    assert_eq!(200, decided.status(), "{:?}", decided.body());
    let plan = body_of(&decided);
    assert_eq!(ANSWER, s(at(&plan, &["type"])), "{plan:?}");
    assert_eq!("resume", s(at(&plan, &["run"])));
    let text = s(at(&plan, &["message"]));
    assert!(
        text.contains(&format!("the owner chose {chosen}")) && text.contains("Steps:"),
        "{text}"
    );
    assert_eq!(ASKED_ANSWERED_REPORTED.to_vec(), kinds_for(&cid));
    let notified = &messages_for(&cid, NOTIFICATION)[0];
    assert_eq!(
        "The planning assistant wrote the plan",
        s(at(notified, &["summary"]))
    );
    assert!(
        s(at(notified, &["details"])).contains(&chosen),
        "{notified:?}"
    );
}

async fn the_auto_pilot_agent_may_answer_a_question_screened_both(h: &Harness) {
    let cid = cid();
    h.post(
        PLAN_ASSISTANT,
        &cid,
        json!({"task": "Rotate the signing keys"}),
        None,
    )
    .await;
    let question = the_question(&cid, PLAN_ASSISTANT);
    let item = &items(&question)[0];
    let chosen = s(at(&options(item)[0], &["value"]));
    let decided = h
        .post(
            PLAN_ASSISTANT,
            &cid,
            reply(
                json!([{"id": s(at(item, &["id"])), "value": chosen}]),
                pilot(),
            ),
            Some(&token_of(&question)),
        )
        .await;
    assert_eq!(200, decided.status(), "{:?}", decided.body());
    assert_eq!(ANSWER, s(at(&body_of(&decided), &["type"])));
    same(
        pilot(),
        at(&messages_for(&cid, ANSWER)[0], &["answered_by"]),
        "who answered",
    );
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn the_graphs_on_the_hold_path_of_rfc_0022() {
    test_support::run_at_exit(platform_core::util::elastic_queue::shutdown_cleanup);
    let redis_port = redis_double::start_resp_double().await;
    // the state-store connection is lazy and reads configuration at first use
    overrides::set("redis.host", "127.0.0.1");
    overrides::set("redis.port", &redis_port.to_string());
    overrides::set("rest.server.port", "0");
    // every route the graphs name is served locally here by the stand-ins: no peer map
    overrides::set("yaml.event.over.http", "classpath:/no-such-peer-map.yaml");
    let holding = test_support::temp_path("ask-protocol-graphs");
    overrides::set("transient.data.store", &holding.display().to_string());
    let store = test_support::temp_path("ask-protocol-diagrams");
    overrides::set("diagram.store.folder", &store.display().to_string());
    // the protocol of this run: the recorder in the broker's place, the resume link as a gateway
    // would reach the graphs, and a signing text of this run's own - an override is read whenever
    // the key is, so no signing text is written in a file
    overrides::set("ask.publish.route", ask_publisher::ROUTE);
    overrides::set(
        "ask.resume.url",
        "https://graphs.example.com/api/graph/{graph_id}",
    );
    overrides::set("ask.token.key", &format!("test-{}", cid()));
    AutoStart::main(vec![]).await.expect("app lifecycle");
    let platform = Platform::get_instance();
    agent_doubles::register_doubles(&platform);
    ask_publisher::register(&platform);
    for route in minigraph_playground::ASK_PERSON_ROUTES {
        assert!(
            platform.has_route(route),
            "{route} registers itself from the preload inventory"
        );
    }
    let graphs = knowledge_graph::graphs::get_all_graphs();
    for graph in [CONTRACT_REVIEW, ORDER_ASSISTANT, PLAN_ASSISTANT] {
        assert!(
            graphs.iter().any(|g| g == graph),
            "{graph} compiles at boot - graphs: {graphs:?}"
        );
    }
    let port = automation::server_address().expect("server started").port();
    let h = Harness {
        po: PostOffice::new(&platform),
        target: format!("http://127.0.0.1:{port}"),
    };
    a_clause_is_required(&h).await;
    a_clause_is_decided_by_its_owner(&h).await;
    a_clause_that_cannot_be_asked_stops_the_run(&h).await;
    an_answer_that_cannot_be_published_is_refused_and_the_question_stays_open(&h).await;
    a_notification_that_cannot_be_published_never_stops_the_run(&h).await;
    a_delivered_order_is_answered_and_nobody_is_told(&h).await;
    a_lost_shipment_waits_for_the_supervisor_on_the_topic(&h).await;
    a_declined_refund_goes_back_to_the_model_with_who_decided(&h).await;
    a_refund_that_cannot_be_asked_stops_the_run(&h).await;
    a_loop_that_fails_after_the_answer_ends_the_run_and_reports_it(&h).await;
    the_owner_picks_a_plan_on_the_topic_and_the_assistant_writes_it(&h).await;
    the_auto_pilot_agent_may_answer_a_question_screened_both(&h).await;
    log::info!("the three graphs on the hold path of RFC-0022 ran end to end, token-free");
}
