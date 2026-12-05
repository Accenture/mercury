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

//! The trace record of a call to the HTTP client holds what the client's own
//! execution wrote: its `destination` annotation and its span.
//!
//! The client is an event interceptor: it answers its caller itself, so no
//! worker stamps that answer with the trace context, as a worker does for a
//! function that returns its answer. The record of a request-response call is
//! built from the answer, so the answer carries the client's annotations and
//! its span (the twin of the Java engine's `HttpClientTraceRecordTest`).
//!
//! The `exec_time` of the client's record is the time the client took, from
//! the request it received to the answer it had: the HTTP exchange. The slow
//! peer of these tests answers after `PEER_DELAY`.
//!
//! The record of a request-response call exists only where the client is taken
//! off `skip.rpc.tracing`, whose default lists it; this test binary sets the
//! parameter to a route that does not exist.

use std::collections::HashMap;
use std::sync::{Arc, Mutex, Once};
use std::time::Duration;

use async_trait::async_trait;
use platform_core::automation::http_client::AsyncHttpClientService;
use platform_core::platform::FunctionOptions;
use platform_core::{
    automation, overrides, resources, trace, AppConfigReader, AppError, ComposableFunction,
    EventEnvelope, Platform, PostOffice,
};
use tokio::io::{AsyncReadExt, AsyncWriteExt};

const CLIENT: &str = automation::ASYNC_HTTP_REQUEST;
const PEER_DELAY: Duration = Duration::from_millis(300);

fn setup_config() {
    static INIT: Once = Once::new();
    INIT.call_once(|| {
        resources::prepend_resource_root("tests/resources");
        let holding = test_support::temp_path("mercury-client-trace-test");
        overrides::set("transient.data.store", &holding.display().to_string());
        // the default lists the client, and a request-response call to a
        // listed route gets no record
        overrides::set("skip.rpc.tracing", "no.such.route");
        let _ = AppConfigReader::get_instance();
    });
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

/// The function that receives the client's answer in the callback test.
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

/// A platform with the HTTP client, registered as the application starter
/// registers it, and a capture at `distributed.tracing`.
fn client_platform() -> (Platform, Arc<Mutex<Vec<serde_json::Value>>>) {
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
        .register_with_options(
            CLIENT,
            Arc::new(AsyncHttpClientService::new(&platform)),
            10,
            FunctionOptions {
                zero_traced: false,
                interceptor: true,
                private: true,
            },
        )
        .unwrap();
    (platform, datasets)
}

/// A peer that answers every request with one small JSON document.
async fn start_peer() -> u16 {
    start_peer_after(Duration::ZERO).await
}

/// A peer that answers every request after a delay.
async fn start_peer_after(delay: Duration) -> u16 {
    let listener = tokio::net::TcpListener::bind(("127.0.0.1", 0))
        .await
        .expect("peer bind");
    let port = listener.local_addr().expect("peer address").port();
    tokio::spawn(async move {
        loop {
            let Ok((mut socket, _)) = listener.accept().await else {
                break;
            };
            tokio::spawn(async move {
                let mut buf = vec![0u8; 8192];
                let mut head = Vec::new();
                loop {
                    let Ok(n) = socket.read(&mut buf).await else {
                        return;
                    };
                    if n == 0 {
                        return;
                    }
                    head.extend_from_slice(&buf[..n]);
                    if head.windows(4).any(|w| w == b"\r\n\r\n") {
                        break;
                    }
                }
                tokio::time::sleep(delay).await;
                let body = r#"{"hello":"world"}"#;
                let answer = format!(
                    "HTTP/1.1 200 OK\r\ncontent-type: application/json\r\n\
                     content-length: {}\r\nconnection: close\r\n\r\n{body}",
                    body.len()
                );
                let _ = socket.write_all(answer.as_bytes()).await;
            });
        }
    });
    port
}

/// A port on which nothing listens: bound once, then released.
async fn closed_port() -> u16 {
    let listener = tokio::net::TcpListener::bind(("127.0.0.1", 0))
        .await
        .expect("bind");
    listener.local_addr().expect("address").port()
}

fn get(port: u16) -> rmpv::Value {
    automation::AsyncHttpRequest::new()
        .set_method("GET")
        .set_url("/api/trace/path/100")
        .set_target_host(&format!("http://127.0.0.1:{port}"))
        .to_value()
}

/// Wait for the record of one service in one trace.
async fn record_of(
    datasets: &Arc<Mutex<Vec<serde_json::Value>>>,
    trace_id: &str,
    service: &str,
) -> serde_json::Value {
    let deadline = tokio::time::Instant::now() + Duration::from_secs(8);
    loop {
        let now = datasets.lock().expect("capture mutex").clone();
        let found = now
            .iter()
            .find(|d| d["trace"]["id"] == trace_id && d["trace"]["service"] == service);
        if let Some(dataset) = found {
            return dataset.clone();
        }
        assert!(
            tokio::time::Instant::now() < deadline,
            "no record of {service}, have {now:?}"
        );
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
}

fn is_span(value: &serde_json::Value) -> bool {
    value.as_str().is_some_and(|span| {
        span.len() == 16
            && span
                .chars()
                .all(|c| c.is_ascii_digit() || ('a'..='f').contains(&c))
    })
}

/// Call the client as a request-response under a trace of its own, and take
/// the client's record.
async fn call(port: u16) -> (EventEnvelope, serde_json::Value) {
    let (platform, datasets) = client_platform();
    let po = PostOffice::new(&platform);
    let trace_id = trace::new_trace_id();
    let response = po
        .request(
            EventEnvelope::new()
                .set_to(CLIENT)
                .set_trace(&trace_id, "TEST /client/answer")
                .set_raw_body(get(port)),
            Duration::from_secs(8),
        )
        .await
        .expect("the client answers, also when the call fails");
    let record = record_of(&datasets, &trace_id, CLIENT).await;
    (response, record)
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_request_response_call_records_the_clients_annotation_and_span() {
    let port = start_peer().await;
    let (response, record) = call(port).await;
    assert_eq!(response.status(), 200);
    assert_eq!(
        record["annotations"]["destination"],
        serde_json::json!(format!("http://127.0.0.1:{port}/api/trace/path/100")),
        "{record}"
    );
    assert!(is_span(&record["trace"]["span_id"]), "{record}");
    // the annotation belongs to the record: the answer that the caller reads holds none
    assert!(response.annotations().is_empty());
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_failed_call_records_the_clients_annotation_and_span_too() {
    let port = closed_port().await;
    let (response, record) = call(port).await;
    assert_ne!(response.status(), 200);
    assert_eq!(
        record["annotations"]["destination"],
        serde_json::json!(format!("http://127.0.0.1:{port}/api/trace/path/100")),
        "{record}"
    );
    assert!(is_span(&record["trace"]["span_id"]), "{record}");
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_callbacks_span_is_the_child_of_the_clients_span() {
    // called with a reply route, the client's worker writes the client's record
    // itself; the answer carries the client's span, so the function that
    // receives it is its child in the trace
    let port = start_peer().await;
    let (platform, datasets) = client_platform();
    let callback = "http.client.answer.callback";
    platform.register(callback, Arc::new(Callback), 1).unwrap();
    let po = PostOffice::new(&platform);
    let trace_id = trace::new_trace_id();
    po.send(
        EventEnvelope::new()
            .set_to(CLIENT)
            .set_reply_to(callback)
            .set_trace(&trace_id, "TEST /client/callback")
            .set_raw_body(get(port)),
    )
    .await
    .expect("the request is sent");
    let client = record_of(&datasets, &trace_id, CLIENT).await;
    let received = record_of(&datasets, &trace_id, callback).await;
    assert!(is_span(&client["trace"]["span_id"]), "{client}");
    assert_eq!(
        received["trace"]["parent_span_id"], client["trace"]["span_id"],
        "{received}"
    );
}

fn millis(value: &serde_json::Value) -> f64 {
    value.as_f64().unwrap_or(-1.0)
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_request_response_call_records_the_time_of_the_exchange() {
    let port = start_peer_after(PEER_DELAY).await;
    let (response, record) = call(port).await;
    let delay = PEER_DELAY.as_millis() as f64;
    // the answer that the caller reads says how long the client took
    assert!(
        response
            .exec_time()
            .is_some_and(|ms| f64::from(ms) >= delay),
        "answer: {:?}",
        response.exec_time()
    );
    let exec_time = millis(&record["trace"]["exec_time"]);
    assert!(exec_time >= delay, "{record}");
    assert!(
        exec_time <= millis(&record["trace"]["round_trip"]),
        "{record}"
    );
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn a_call_with_a_reply_route_records_the_time_of_the_exchange() {
    // the client's worker awaits the exchange, so the record it writes holds
    // the exchange's time; the Java client had to learn this
    let port = start_peer_after(PEER_DELAY).await;
    let (platform, datasets) = client_platform();
    let callback = "http.client.exec.time.callback";
    platform.register(callback, Arc::new(Callback), 1).unwrap();
    let po = PostOffice::new(&platform);
    let trace_id = trace::new_trace_id();
    po.send(
        EventEnvelope::new()
            .set_to(CLIENT)
            .set_reply_to(callback)
            .set_trace(&trace_id, "TEST /client/exec/callback")
            .set_raw_body(get(port)),
    )
    .await
    .expect("the request is sent");
    let client = record_of(&datasets, &trace_id, CLIENT).await;
    assert!(
        millis(&client["trace"]["exec_time"]) >= PEER_DELAY.as_millis() as f64,
        "{client}"
    );
}
