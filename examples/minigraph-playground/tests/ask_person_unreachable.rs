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

//! The hold path of `order-assistant` and `plan-assistant` when the pack that serves `person.ask`
//! is not running, over the real transport: the route is in the Event-over-HTTP map and nothing
//! listens at its target. `tests/agent_graphs.rs` makes a local stand-in answer 503; here the
//! engine itself fails to reach the peer, which is what an installation sees when the ask-person
//! extension is down. A pack that is down never fails the hold and never stops a decided run:
//!
//! - `notify-failed`: the advice shows the waiting call without a link, and `notify_error` says why;
//! - `ack-failed`: the acknowledgement is not delivered, and the resumed run goes into the loop;
//! - `report-failed`: the outcome is not delivered, and the run ends with its staged answer.
//!
//! Token-free: the model turns are scripted (`tests/common/agent_doubles.rs`) and the Redis of the
//! suspended runs is the RESP2 double of `tests/common/redis_double.rs`. One test function on
//! purpose (the repo convention): the app boots ONCE per process.
use std::time::Duration;

use async_trait::async_trait;
use platform_core::automation::AsyncHttpRequest;
use platform_core::{
    automation, main_application, overrides, AppError, AutoStart, EntryPoint, EventEnvelope,
    Platform, PostOffice,
};
use rmpv::Value;

// the stand-ins serve six graphs; this test runs two of them
#[allow(dead_code)]
#[path = "common/agent_doubles.rs"]
mod agent_doubles;
#[path = "common/redis_double.rs"]
mod redis_double;

use agent_doubles::{at, map, text_of};

const TIMEOUT: Duration = Duration::from_secs(15);
const ORDER_ASSISTANT: &str = "order-assistant";
const PLAN_ASSISTANT: &str = "plan-assistant";
const ANSWER: &str = "answer";
const APPROVAL: &str = "approval";

/// The test's own entry point; naming the library's and the extensions' routes keeps their
/// annotation inventories (the demo tools, the agent loop, the Redis state store) linked into
/// this test binary.
#[main_application]
struct TestApp;

#[async_trait]
impl EntryPoint for TestApp {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        log::info!(
            "under test: {} with {}; state store {} / {}",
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
    /// `POST /api/graph/{graph}` through the HTTP edge, with the business correlation id.
    async fn run_graph(&self, graph: &str, cid: &str, body: Value) -> EventEnvelope {
        let request = AsyncHttpRequest::new()
            .set_method("POST")
            .set_target_host(&self.target)
            .set_url(&format!("/api/graph/{graph}"))
            .set_header("content-type", "application/json")
            .set_header("accept", "application/json")
            .set_header("x-correlation-id", cid)
            .set_body(body);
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

fn cid() -> String {
    uuid::Uuid::new_v4().simple().to_string()
}

fn s(value: &Value) -> String {
    text_of(Some(value))
}

/// One decision for the turn that waits.
fn decided(turn: i64, decision: Vec<(&str, Value)>) -> Value {
    map(vec![
        ("turn", Value::from(turn)),
        ("decisions", Value::Array(vec![map(decision)])),
    ])
}

/// The advice of a hold whose call to a person failed: the waiting call, no link, the reason.
fn assert_held_without_a_link(response: &EventEnvelope, tool: &str) -> String {
    assert_eq!(200, response.status(), "{:?}", response.body());
    let advice = response.body();
    assert_eq!(APPROVAL, s(at(advice, &["type"])), "{advice:?}");
    assert_eq!(tool, s(at(advice, &["calls", "0", "name"])), "{advice:?}");
    assert_eq!(Some(true), at(advice, &["calls", "0", "wait"]).as_bool());
    assert!(
        at(advice, &["link"]).is_nil() && at(advice, &["delivered"]).is_nil(),
        "no link and no delivery when the pack is down: {advice:?}"
    );
    assert!(
        !s(at(advice, &["notify_error"])).is_empty(),
        "the advice says why the person was not told: {advice:?}"
    );
    s(at(advice, &["calls", "0", "id"]))
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn a_pack_that_is_down_never_fails_the_hold() {
    test_support::run_at_exit(platform_core::util::elastic_queue::shutdown_cleanup);
    let redis_port = redis_double::start_resp_double().await;
    // the state-store connection is lazy and reads configuration at first use
    overrides::set("redis.host", "127.0.0.1");
    overrides::set("redis.port", &redis_port.to_string());
    overrides::set("rest.server.port", "0");
    // person.ask is mapped to a peer, and nothing listens there: a port that was free a moment ago
    let closed = {
        let listener = std::net::TcpListener::bind("127.0.0.1:0").expect("a free port");
        listener.local_addr().expect("its address").port()
    };
    let peers = test_support::temp_path("ask-person-unreachable.yaml");
    std::fs::write(
        &peers,
        format!(
            "event.http:\n  - route: 'person.ask'\n    target: 'http://127.0.0.1:{closed}/api/event'\n"
        ),
    )
    .expect("the peer map");
    overrides::set("yaml.event.over.http", &format!("file:{}", peers.display()));
    let holding = test_support::temp_path("ask-person-unreachable");
    overrides::set("transient.data.store", &holding.display().to_string());
    AutoStart::main(vec![]).await.expect("app lifecycle");
    let platform = Platform::get_instance();
    // the stand-ins serve llm.chat locally; person.ask is registered too, and the map wins
    agent_doubles::register_doubles(&platform);
    // naming the engine's registry also keeps its inventory linked into this test binary
    let graphs = knowledge_graph::graphs::get_all_graphs();
    for graph in [ORDER_ASSISTANT, PLAN_ASSISTANT] {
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

    // order-assistant: the refund waits, and the supervisor is not told
    let lost = cid();
    let response = h
        .run_graph(
            ORDER_ASSISTANT,
            &lost,
            map(vec![(
                "question",
                Value::from("My order ORD-1002 never arrived. Can you help?"),
            )]),
        )
        .await;
    let refund_id = assert_held_without_a_link(&response, "issue_refund");
    // the decision arrives all the same: no acknowledgement, the loop runs the call, no outcome
    // advice - and the caller gets the answer
    let response = h
        .run_graph(
            ORDER_ASSISTANT,
            &lost,
            decided(
                2,
                vec![
                    ("id", Value::from(refund_id.as_str())),
                    ("approved", Value::Boolean(true)),
                    ("note", Value::from("Checked with the carrier")),
                ],
            ),
        )
        .await;
    assert_eq!(200, response.status(), "{:?}", response.body());
    let answer = response.body();
    assert_eq!(ANSWER, s(at(answer, &["type"])), "{answer:?}");
    assert!(
        s(at(answer, &["message"])).contains("refund RF-"),
        "{answer:?}"
    );
    assert_eq!("ok", s(at(answer, &["calls", "0", "status"])), "{answer:?}");

    // plan-assistant: the question waits, and the owner is not told
    let asked = cid();
    let response = h
        .run_graph(
            PLAN_ASSISTANT,
            &asked,
            map(vec![("task", Value::from("Rotate the signing keys"))]),
        )
        .await;
    let question_id = assert_held_without_a_link(&response, "ask_owner");
    let response = h
        .run_graph(
            PLAN_ASSISTANT,
            &asked,
            decided(
                1,
                vec![
                    ("id", Value::from(question_id.as_str())),
                    ("answer", Value::from("B: two releases")),
                ],
            ),
        )
        .await;
    assert_eq!(200, response.status(), "{:?}", response.body());
    let answer = response.body();
    assert_eq!(ANSWER, s(at(answer, &["type"])), "{answer:?}");
    assert!(
        s(at(answer, &["message"])).contains("the owner chose B: two releases"),
        "{answer:?}"
    );

    // the map won over the local stand-in: nothing reached it
    for transaction in [&lost, &asked] {
        assert!(
            agent_doubles::messages_for(transaction).is_empty(),
            "person.ask went to the peer, never to the local function"
        );
    }
    log::info!("the hold stood and the decided runs ended without the ask-person pack");
}
