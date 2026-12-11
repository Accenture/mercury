/*

   Copyright 2018-2026 Accenture Technology

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.

*/

//! A function hands its answer to its worker as a future
//! (`PostOffice::answer_later`): the worker takes its next event, and the
//! caller is answered when the future ends, with what a worker's answer
//! carries - the correlation id, the span, the annotations and the time the
//! call took. The record of a call that is no request-response is written at
//! that moment too.

use std::collections::HashMap;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::{Arc, Mutex, Once};
use std::time::Duration;

use async_trait::async_trait;
use platform_core::{
    overrides, resources, trace, AppConfigReader, AppError, ComposableFunction, EventEnvelope,
    Platform, PostOffice,
};
use tokio::sync::Semaphore;

const ROUTE: &str = "answer.later.function";
const CALLBACK: &str = "answer.later.callback";
const WAIT: Duration = Duration::from_secs(8);
const DELAY: Duration = Duration::from_millis(300);

fn setup_config() {
    static INIT: Once = Once::new();
    INIT.call_once(|| {
        resources::prepend_resource_root("tests/resources");
        let holding = test_support::temp_path("mercury-answer-later-test");
        overrides::set("transient.data.store", &holding.display().to_string());
        let _ = AppConfigReader::get_instance();
    });
}

async fn wait_until(condition: impl Fn() -> bool, limit: Duration) -> bool {
    let deadline = tokio::time::Instant::now() + limit;
    while !condition() {
        if tokio::time::Instant::now() >= deadline {
            return false;
        }
        tokio::time::sleep(Duration::from_millis(10)).await;
    }
    true
}

fn text(value: &str) -> EventEnvelope {
    EventEnvelope::new()
        .set_to(ROUTE)
        .set_raw_body(rmpv::Value::from(value))
}

/// Answers when the test lets it: each call hands over a future that waits
/// for a permit and then answers with the request's own text.
struct Gated {
    platform: Platform,
    entered: Arc<AtomicUsize>,
    gate: Arc<Semaphore>,
}

#[async_trait]
impl ComposableFunction for Gated {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        self.entered.fetch_add(1, Ordering::SeqCst);
        let gate = self.gate.clone();
        let request = input.body_as::<String>().unwrap_or_default();
        let answer = async move {
            let permit = gate
                .acquire()
                .await
                .map_err(|_| AppError::new(500, "the gate is closed"))?;
            permit.forget();
            EventEnvelope::new().set_body(format!("late {request}"))
        };
        match PostOffice::new(&self.platform).answer_later(answer) {
            Ok(()) => Ok(EventEnvelope::new()),
            Err(_) => Err(AppError::new(500, "no worker took the answer")),
        }
    }
}

/// One worker and two requests: both functions have run while neither answer
/// exists, so the worker did not wait for the first. Each caller then gets its
/// own answer.
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn the_worker_takes_its_next_event_while_an_answer_is_pending() {
    setup_config();
    let platform = Platform::new();
    let entered = Arc::new(AtomicUsize::new(0));
    let gate = Arc::new(Semaphore::new(0));
    platform
        .register_private(
            ROUTE,
            Arc::new(Gated {
                platform: platform.clone(),
                entered: entered.clone(),
                gate: gate.clone(),
            }),
            1,
        )
        .unwrap();
    let po = PostOffice::new(&platform);
    let first = tokio::spawn({
        let po = po.clone();
        async move { po.request(text("one"), WAIT).await }
    });
    let second = tokio::spawn({
        let po = po.clone();
        async move { po.request(text("two"), WAIT).await }
    });
    assert!(
        wait_until(
            || entered.load(Ordering::SeqCst) == 2,
            Duration::from_secs(2)
        )
        .await,
        "the one worker was held by the first answer: {} function(s) ran",
        entered.load(Ordering::SeqCst)
    );
    assert!(
        !first.is_finished() && !second.is_finished(),
        "a caller was answered before its answer existed"
    );
    gate.add_permits(2);
    let first = first.await.expect("join").expect("first answer");
    let second = second.await.expect("join").expect("second answer");
    assert_eq!(200, first.status());
    assert_eq!("late one", first.body_as::<String>().unwrap());
    assert_eq!("late two", second.body_as::<String>().unwrap());
    assert_eq!(Some(ROUTE), first.from());
}

/// What a function does in its call and what its answer does later.
struct Scripted {
    platform: Platform,
    /// the answer fails with this status
    fail_later: Option<i32>,
    /// the function itself fails after it has handed its answer over
    fail_now: bool,
    polled: Arc<AtomicBool>,
    second_handed_back: Arc<AtomicBool>,
}

impl Scripted {
    fn new(platform: &Platform) -> Self {
        Scripted {
            platform: platform.clone(),
            fail_later: None,
            fail_now: false,
            polled: Arc::new(AtomicBool::new(false)),
            second_handed_back: Arc::new(AtomicBool::new(false)),
        }
    }
}

#[async_trait]
impl ComposableFunction for Scripted {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        _input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let po = PostOffice::new(&self.platform);
        po.annotate_trace("before", "hand-over");
        let fail_later = self.fail_later;
        let polled = self.polled.clone();
        let later = po.clone();
        let answer = async move {
            polled.store(true, Ordering::SeqCst);
            tokio::time::sleep(DELAY).await;
            // the trace of the execution is this future's too
            later.annotate_trace("after", "answer");
            match fail_later {
                Some(status) => Err(AppError::new(status, "later failure")),
                None => EventEnvelope::new().set_body("done"),
            }
        };
        if po.answer_later(answer).is_err() {
            return Err(AppError::new(500, "no worker took the answer"));
        }
        // one answer for one call: a second future comes back
        let second = po.answer_later(async { EventEnvelope::new().set_body("second") });
        self.second_handed_back
            .store(second.is_err(), Ordering::SeqCst);
        if self.fail_now {
            return Err(AppError::new(400, "refused"));
        }
        Ok(EventEnvelope::new())
    }
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn the_answer_says_how_long_the_call_took() {
    setup_config();
    let platform = Platform::new();
    let function = Scripted::new(&platform);
    let second_handed_back = function.second_handed_back.clone();
    platform
        .register_private(ROUTE, Arc::new(function), 1)
        .unwrap();
    let response = PostOffice::new(&platform)
        .request(text("x"), WAIT)
        .await
        .expect("the function answers");
    assert_eq!(200, response.status());
    assert_eq!("done", response.body_as::<String>().unwrap());
    assert!(
        response
            .exec_time()
            .is_some_and(|ms| f64::from(ms) >= DELAY.as_millis() as f64),
        "answer: {:?}",
        response.exec_time()
    );
    assert!(second_handed_back.load(Ordering::SeqCst));
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_failed_answer_is_the_callers_error() {
    setup_config();
    let platform = Platform::new();
    let mut function = Scripted::new(&platform);
    function.fail_later = Some(503);
    platform
        .register_private(ROUTE, Arc::new(function), 1)
        .unwrap();
    let response = PostOffice::new(&platform)
        .request(text("x"), WAIT)
        .await
        .expect("the function answers, also when its answer is a failure");
    assert_eq!(503, response.status());
    assert_eq!("later failure", response.body_as::<String>().unwrap());
}

/// A function that fails is answered by its worker at once, as any function
/// is, and the future it handed over is dropped without being polled.
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_function_that_fails_is_answered_at_once() {
    setup_config();
    let platform = Platform::new();
    let mut function = Scripted::new(&platform);
    function.fail_now = true;
    let polled = function.polled.clone();
    platform
        .register_private(ROUTE, Arc::new(function), 1)
        .unwrap();
    let started = tokio::time::Instant::now();
    let response = PostOffice::new(&platform)
        .request(text("x"), WAIT)
        .await
        .expect("the worker answers");
    assert_eq!(400, response.status());
    assert_eq!("refused", response.body_as::<String>().unwrap());
    assert!(
        started.elapsed() < DELAY,
        "the worker waited for the future"
    );
    tokio::time::sleep(DELAY).await;
    assert!(!polled.load(Ordering::SeqCst), "the future was polled");
}

/// Outside a function there is no worker to take the answer, so the future
/// comes back and the caller waits for it itself.
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn outside_a_function_the_future_is_handed_back() {
    setup_config();
    let platform = Platform::new();
    let handed_back =
        PostOffice::new(&platform).answer_later(async { EventEnvelope::new().set_body("direct") });
    let Err(answer) = handed_back else {
        panic!("a future was taken where no function runs");
    };
    let answer = answer.await.expect("the future is still good");
    assert_eq!("direct", answer.body_as::<String>().unwrap());
}

/// Keeps every dataset delivered to `distributed.tracing`.
struct TelemetryCapture {
    datasets: Arc<Mutex<Vec<serde_json::Value>>>,
}

#[async_trait]
impl ComposableFunction for TelemetryCapture {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        if let Ok(dataset) = input.body_as::<serde_json::Value>() {
            self.datasets.lock().expect("capture mutex").push(dataset);
        }
        Ok(EventEnvelope::new())
    }
}

/// The function that receives the answer through a reply route.
struct Callback;

#[async_trait]
impl ComposableFunction for Callback {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        _input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        Ok(EventEnvelope::new())
    }
}

fn records_of(
    datasets: &Arc<Mutex<Vec<serde_json::Value>>>,
    trace_id: &str,
    service: &str,
) -> Vec<serde_json::Value> {
    datasets
        .lock()
        .expect("capture mutex")
        .iter()
        .filter(|d| d["trace"]["id"] == trace_id && d["trace"]["service"] == service)
        .cloned()
        .collect()
}

fn traced_platform() -> (Platform, Arc<Mutex<Vec<serde_json::Value>>>) {
    setup_config();
    let platform = Platform::new();
    let datasets = Arc::new(Mutex::new(Vec::new()));
    platform
        .register(
            "distributed.tracing",
            Arc::new(TelemetryCapture {
                datasets: datasets.clone(),
            }),
            1,
        )
        .unwrap();
    platform
        .register_private(ROUTE, Arc::new(Scripted::new(&platform)), 1)
        .unwrap();
    platform.register(CALLBACK, Arc::new(Callback), 1).unwrap();
    (platform, datasets)
}

/// A call with a reply route, as a flow's task is: the function's record is
/// written once, when the answer is known and with the time until then. It
/// holds the annotations of the call and of the future, and the function that
/// receives the answer is the child of the function's span.
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn the_record_of_a_call_with_a_reply_route_is_written_when_the_answer_is_known() {
    let (platform, datasets) = traced_platform();
    let trace_id = trace::new_trace_id();
    PostOffice::new(&platform)
        .send(
            text("x")
                .set_reply_to(CALLBACK)
                .set_trace(&trace_id, "TEST /answer/later"),
        )
        .await
        .expect("the request is sent");
    tokio::time::sleep(DELAY / 3).await;
    assert!(
        records_of(&datasets, &trace_id, ROUTE).is_empty(),
        "the record was written before the answer was known"
    );
    assert!(
        wait_until(
            || !records_of(&datasets, &trace_id, ROUTE).is_empty()
                && !records_of(&datasets, &trace_id, CALLBACK).is_empty(),
            WAIT
        )
        .await,
        "no record of the function and of its caller"
    );
    tokio::time::sleep(Duration::from_millis(200)).await;
    let records = records_of(&datasets, &trace_id, ROUTE);
    assert_eq!(1, records.len(), "{records:?}");
    let record = &records[0];
    assert!(
        record["trace"]["exec_time"].as_f64().unwrap_or(-1.0) >= DELAY.as_millis() as f64,
        "{record}"
    );
    assert_eq!(
        serde_json::json!("hand-over"),
        record["annotations"]["before"]
    );
    assert_eq!(serde_json::json!("answer"), record["annotations"]["after"]);
    let received = &records_of(&datasets, &trace_id, CALLBACK)[0];
    assert_eq!(
        received["trace"]["parent_span_id"], record["trace"]["span_id"],
        "{received}"
    );
}

/// A request-response call: the caller writes the record from the answer, so
/// the answer carries the annotations and the time until it was known.
#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn the_record_of_a_request_response_call_is_written_from_the_answer() {
    let (platform, datasets) = traced_platform();
    let trace_id = trace::new_trace_id();
    let response = PostOffice::new(&platform)
        .request(text("x").set_trace(&trace_id, "TEST /answer/later"), WAIT)
        .await
        .expect("the function answers");
    assert_eq!(200, response.status());
    assert!(
        wait_until(|| !records_of(&datasets, &trace_id, ROUTE).is_empty(), WAIT).await,
        "no record of the function"
    );
    tokio::time::sleep(Duration::from_millis(200)).await;
    let records = records_of(&datasets, &trace_id, ROUTE);
    assert_eq!(1, records.len(), "{records:?}");
    let record = &records[0];
    let exec_time = record["trace"]["exec_time"].as_f64().unwrap_or(-1.0);
    assert!(exec_time >= DELAY.as_millis() as f64, "{record}");
    assert!(
        exec_time <= record["trace"]["round_trip"].as_f64().unwrap_or(-1.0),
        "{record}"
    );
    assert_eq!(
        serde_json::json!("hand-over"),
        record["annotations"]["before"]
    );
    assert_eq!(serde_json::json!("answer"), record["annotations"]["after"]);
}
