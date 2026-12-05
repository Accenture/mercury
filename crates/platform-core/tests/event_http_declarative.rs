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

//! Declarative Event over HTTP (increment 62) — the Rust twin of the Java
//! `EventHttpTest.configTest` + `declarativeEventOverHttpTest`: routes listed
//! in `yaml.event.over.http` forward transparently over `/api/event`, so user
//! code with ZERO http-awareness reaches a remote function and gets its reply.
//!
//! Everything runs in ONE test function: the config registry is a
//! process-wide one-shot load whose `${server.port}` reference must resolve
//! AFTER the ephemeral test server's port is known — a single function makes
//! that sequencing deterministic (parallel test functions each boot their own
//! runtime-bound server, which a shared static registry cannot follow).

use std::collections::HashMap;
use std::sync::{Arc, Mutex, OnceLock};
use std::time::Duration;

use async_trait::async_trait;
use platform_core::automation::http_client::AsyncHttpClientService;
use platform_core::automation::{self, get_event_http_target, EventApiService};
use platform_core::{
    overrides, resources, AppConfigReader, AppError, ComposableFunction, EventEnvelope,
    FunctionOptions, Platform, PostOffice,
};
use rmpv::Value;

/// The remote store (Java EventHttpTest's `event.save.get` fixture): header
/// `type=save` stores the body and replies "saved"; `type=get` replies with
/// the stored value. Registered PUBLIC — it is the Event-over-HTTP target.
struct SaveGet {
    store: Mutex<Option<Value>>,
}

#[async_trait]
impl ComposableFunction for SaveGet {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        match headers.get("type").map(String::as_str) {
            Some("save") => {
                *self.store.lock().expect("store") = Some(input.body().clone());
                EventEnvelope::new().set_body("saved")
            }
            Some("get") => {
                let stored = self
                    .store
                    .lock()
                    .expect("store")
                    .clone()
                    .unwrap_or(Value::Nil);
                Ok(EventEnvelope::new().set_raw_body(stored))
            }
            _ => Err(AppError::new(400, "unknown type")),
        }
    }
}

/// The local callback target (Java's `blocking.event.wait`): captures the
/// body of the event delivered to it.
struct CaptureCallback {
    tx: tokio::sync::mpsc::UnboundedSender<Value>,
}

#[async_trait]
impl ComposableFunction for CaptureCallback {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let _ = self.tx.send(input.body().clone());
        Ok(EventEnvelope::new())
    }
}

/// Keeps every line this test binary writes: the lines about a target that holds a user
/// id, a password and a query string are read from here.
struct CaptureLogger;

fn captured() -> &'static Mutex<Vec<String>> {
    static LOGS: OnceLock<Mutex<Vec<String>>> = OnceLock::new();
    LOGS.get_or_init(|| Mutex::new(Vec::new()))
}

impl log::Log for CaptureLogger {
    fn enabled(&self, _metadata: &log::Metadata) -> bool {
        true
    }

    fn log(&self, record: &log::Record) {
        captured()
            .lock()
            .expect("capture log")
            .push(format!("{}", record.args()));
    }

    fn flush(&self) {}
}

/// The first captured line that holds the text, waiting for it up to five seconds.
async fn line_with(text: &str) -> String {
    let deadline = tokio::time::Instant::now() + Duration::from_secs(5);
    loop {
        let found = captured()
            .lock()
            .expect("capture log")
            .iter()
            .find(|line| line.contains(text))
            .cloned();
        match found {
            Some(line) => return line,
            None if tokio::time::Instant::now() >= deadline => return String::new(),
            None => tokio::time::sleep(Duration::from_millis(50)).await,
        }
    }
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn declarative_event_over_http() {
    log::set_boxed_logger(Box::new(CaptureLogger)).expect("the capturing logger is the first");
    log::set_max_level(log::LevelFilter::Info);
    resources::prepend_resource_root("tests/resources");
    let holding = test_support::temp_path("mercury-eoh-decl");
    overrides::set("transient.data.store", &holding.display().to_string());
    overrides::set("rest.server.port", "0");
    // a minimal rest.yaml; /api/event arrives via the default-endpoint merge
    overrides::set("yaml.rest.automation", "classpath:/event-rest.yaml");
    overrides::set("yaml.event.over.http", "classpath:/event-over-http.yaml");
    let _ = AppConfigReader::get_instance();
    let platform = Platform::new();
    platform
        .register_with_options(
            automation::EVENT_API_SERVICE,
            Arc::new(EventApiService::new(&platform)),
            10,
            // an event interceptor since the streaming relay (Phase 2): it
            // replies manually, matching the app_starter registration
            FunctionOptions {
                zero_traced: false,
                interceptor: true,
                private: true,
            },
        )
        .unwrap();
    // the PUBLIC remote target of the declarative routes
    platform
        .register(
            "event.save.get",
            Arc::new(SaveGet {
                store: Mutex::new(None),
            }),
            2,
        )
        .unwrap();
    platform
        .register_with_options(
            automation::ASYNC_HTTP_REQUEST,
            Arc::new(AsyncHttpClientService::new(&platform)),
            10,
            FunctionOptions {
                interceptor: true,
                private: true,
                ..FunctionOptions::default()
            },
        )
        .unwrap();
    let addr = automation::start_http_server(&platform).await.unwrap();
    // the fixture's ${server.port} resolves when the registry first loads —
    // set the port BEFORE the first declarative lookup below
    overrides::set("server.port", &addr.port().to_string());

    // ---- config load (Java EventHttpTest.configTest) ----
    let entry = get_event_http_target("event.http.test").expect("configured route");
    assert_eq!(
        entry.target,
        format!("http://127.0.0.1:{}/api/event", addr.port())
    );
    assert_eq!(
        entry.headers.get("authorization").map(String::as_str),
        Some("demo")
    );
    // an @instance suffix strips for the lookup (Java getEventHttpTarget)
    assert!(get_event_http_target("event.save.get@2").is_some());
    assert!(get_event_http_target("no.such.route").is_none());

    // ---- declarative round trip (Java declarativeEventOverHttpTest):
    // user code below is pure PostOffice — zero http-awareness ----
    let po = PostOffice::new(&platform);
    let (tx, mut rx) = tokio::sync::mpsc::unbounded_channel();
    platform
        .register_private("blocking.event.wait", Arc::new(CaptureCallback { tx }), 1)
        .unwrap();
    // send with a reply_to = the callback dance: forwarded over HTTP as RPC,
    // the peer's response delivered locally to blocking.event.wait
    po.send(
        EventEnvelope::new()
            .set_to("event.save.get")
            .set_header("type", "save")
            .set_reply_to("blocking.event.wait")
            .set_body("hello")
            .unwrap(),
    )
    .await
    .expect("declarative send");
    let callback_body = tokio::time::timeout(Duration::from_secs(5), rx.recv())
        .await
        .expect("callback within 5s")
        .expect("callback value");
    assert_eq!(callback_body.as_str(), Some("saved"));

    // request() to the configured route returns the peer's reply directly
    let response = po
        .request(
            EventEnvelope::new()
                .set_to("event.save.get")
                .set_header("type", "get"),
            Duration::from_secs(10),
        )
        .await
        .expect("declarative request");
    assert_eq!(response.body().as_str(), Some("hello"));

    // ---- a target with a user id, a password and a query string (RFC-0019): the line at
    // start-up writes it through the rule for a URL, and an event to it is refused ----
    let written = format!("http://***@127.0.0.1:{}/api/event", addr.port());
    assert_eq!(
        line_with("Event-over-HTTP mock.masked.target -> ").await,
        format!("Event-over-HTTP mock.masked.target -> {written} with 0 headers")
    );
    // the target itself is kept as configured: only the written text changes
    let configured = get_event_http_target("mock.masked.target").expect("configured route");
    assert_eq!(
        configured.target,
        format!(
            "http://someone:placeholder@127.0.0.1:{}/api/event?view=full",
            addr.port()
        )
    );
    // An Event-over-HTTP target holds no user id and no password: a peer that needs
    // authentication takes an access token or an API key in a request header. The request
    // is refused before the call, by a text that names the fault and never the target.
    let no_credential = "Event-over-HTTP target must not contain a user id or a password - \
                         send an access token or an API key in a request header";
    let sent = po
        .send(
            EventEnvelope::new()
                .set_to("mock.masked.target")
                .set_body("hello")
                .unwrap(),
        )
        .await
        .expect_err("a send to a target with a user id and a password is refused");
    assert_eq!(sent.status(), 400);
    assert_eq!(sent.message(), no_credential);
    let requested = po
        .request(
            EventEnvelope::new()
                .set_to("mock.masked.target")
                .set_body("hello")
                .unwrap(),
            Duration::from_secs(10),
        )
        .await
        .expect_err("a request to a target with a user id and a password is refused");
    assert_eq!(requested.status(), 400);
    assert_eq!(requested.message(), no_credential);
    // an endpoint that a function names in its call is refused the same way
    let endpoint = format!(
        "http://someone:placeholder@127.0.0.1:{}/api/event",
        addr.port()
    );
    let direct = platform_core::automation::event_api::event_over_http(
        &po,
        &endpoint,
        EventEnvelope::new()
            .set_to("event.save.get")
            .set_header("type", "get"),
        Duration::from_secs(10),
        true,
    )
    .await
    .expect_err("an endpoint with a user id and a password is refused");
    assert_eq!(direct.message(), no_credential);

    // ---- a target with a query string: the line on a failure leaves it out. The peer does
    // not serve the route, so the event is not delivered ----
    po.send(
        EventEnvelope::new()
            .set_to("mock.query.target")
            .set_body("hello")
            .unwrap(),
    )
    .await
    .expect("declarative send");
    let failure = line_with(" mock.query.target to ").await;
    assert!(
        failure.contains(&format!(
            " mock.query.target to http://127.0.0.1:{}/api/event - ",
            addr.port()
        )),
        "{failure}"
    );
}
