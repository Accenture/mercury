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

//! The relay of the Inbox page (RFC-0024 in the Java repository's register), through the real HTTP
//! edge, in lock-step with the Java `InboxRelayTest`: a call under `/api/inbox/` reaches the
//! dashboard's function as REST automation built it, the reply comes back as the dashboard set it,
//! and the stream reaches the caller as Server-Sent Events.
//!
//! The dashboard is a set of stand-ins under the dashboard's own routes. They answer as the language
//! packs' functions do: a JSON text under its content type, a status of their own, or a refusal. The
//! list and the stream are reached over Event-over-HTTP, through this application's own event
//! endpoint; the others are local.
//!
//! Its own test binary: it turns the relay's switch on and binds a port of its own, which the
//! Event-over-HTTP map names.

use std::collections::HashMap;
use std::sync::{Arc, Mutex, OnceLock};
use std::time::Duration;

use async_trait::async_trait;
use knowledge_graph::rest::{
    inbox_stream_relay, relay_not_configured, relay_reachable, relay_target, relay_targets,
    relay_timeout, relay_unmapped, INBOX_RELAY_ROUTES, INBOX_STREAM_RELAY_ROUTE,
};
use platform_core::automation::AsyncHttpRequest;
use platform_core::{
    main_application, overrides, preload, AppError, AutoStart, ComposableFunction, EntryPoint,
    EventEnvelope, EventStreamWriter, FunctionOptions, Platform,
};
use rmpv::Value;
use serde_json::{json, Value as Json};
use tokio::io::{AsyncReadExt, AsyncWriteExt};

const PORT: u16 = 8393;
const JSON_TYPE: &str = "application/json";
const USER_HEADER: &str = "X-Inbox-User";
const CONFIG_REPLY: &str = r#"{"auth":"none","title":"Inbox","oauth2":null}"#;
const LIST_REPLY: &str = r#"{"messages":[],"next":null,"more":false}"#;
const COLLECTOR: &str = "test.inbox.collector";
const NOT_CONFIGURED: &str =
    "The inbox dashboard is not configured - map the route inbox.nowhere in yaml.event.over.http";

#[main_application]
struct InboxRelayTestApp;

#[async_trait]
impl EntryPoint for InboxRelayTestApp {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        log::info!("inbox relay test app started");
        Ok(())
    }
}

/// The request that each stand-in was given, by its route.
fn seen() -> &'static Mutex<HashMap<String, Value>> {
    static SEEN: OnceLock<Mutex<HashMap<String, Value>>> = OnceLock::new();
    SEEN.get_or_init(|| Mutex::new(HashMap::new()))
}

fn seen_by(route: &str) -> AsyncHttpRequest {
    let request = seen()
        .lock()
        .expect("seen")
        .get(route)
        .cloned()
        .unwrap_or_else(|| panic!("{route} was not called"));
    AsyncHttpRequest::from_value(&request)
}

/// What a relay that is called directly sent to its caller.
fn collected() -> &'static Mutex<Vec<EventEnvelope>> {
    static COLLECTED: OnceLock<Mutex<Vec<EventEnvelope>>> = OnceLock::new();
    COLLECTED.get_or_init(|| Mutex::new(Vec::new()))
}

fn json_reply(status: i32, text: &str) -> EventEnvelope {
    EventEnvelope::new()
        .set_status(status)
        .set_header("content-type", JSON_TYPE)
        .set_raw_body(Value::from(text))
}

/// A function of the dashboard: it keeps the request it is given and answers as its route does.
struct Dashboard {
    route: &'static str,
}

#[async_trait]
impl ComposableFunction for Dashboard {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        seen()
            .lock()
            .expect("seen")
            .insert(self.route.to_string(), input.body().clone());
        let request = AsyncHttpRequest::from_value(input.body());
        match self.route {
            "inbox.config" => Ok(json_reply(200, CONFIG_REPLY)),
            "inbox.messages" => Ok(json_reply(200, LIST_REPLY)),
            "inbox.message" => match request.path_parameter("id") {
                Some("missing") => Err(AppError::new(404, "message missing is not in the inbox")),
                id => Ok(json_reply(
                    200,
                    &format!(
                        r#"{{"message":{{"id":"{}"}},"answer":null}}"#,
                        id.unwrap_or_default()
                    ),
                )),
            },
            "inbox.comment" => {
                let body: Json = serde_json::to_value(request.body()).unwrap_or_default();
                if body["text"] == "broker down" {
                    return Err(AppError::new(503, "the comment could not be published"));
                }
                Ok(json_reply(201, r#"{"comment":{"seq":3},"message":null}"#))
            }
            route => Ok(json_reply(200, &format!(r#"{{"route":"{route}"}}"#))),
        }
    }
}

/// The dashboard's stream: it refuses a caller it does not know, or opens the stream and tells two
/// events.
struct DashboardStream;

#[async_trait]
impl ComposableFunction for DashboardStream {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        seen()
            .lock()
            .expect("seen")
            .insert("inbox.events".to_string(), input.body().clone());
        let request = AsyncHttpRequest::from_value(input.body());
        let platform = Platform::get_instance();
        let mut out = EventStreamWriter::from_request(&platform, &input)?;
        if request.header(USER_HEADER) == Some("nobody") {
            out.fail(&AppError::new(
                401,
                "sign-in required - a bearer access token",
            ))
            .await?;
            return Ok(EventEnvelope::new());
        }
        out.first_with_ttl(200, "text/event-stream", 86400);
        out.write_named("ready", r#"{"seq":7}"#).await?;
        out.write_named("message", r#"{"seq":8,"id":"q-1"}"#)
            .await?;
        out.close().await?;
        Ok(EventEnvelope::new())
    }
}

/// The control: a function that an entry of rest.yaml names directly, which keeps the request as
/// REST automation built it.
#[preload(route = "test.inbox.direct", instances = 5)]
struct InboxDirect;

#[async_trait]
impl ComposableFunction for InboxDirect {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        seen()
            .lock()
            .expect("seen")
            .insert("test.inbox.direct".to_string(), input.body().clone());
        Ok(json_reply(200, r#"{"direct":true}"#))
    }
}

/// Where a relay that is called directly sends its reply.
struct Collector;

#[async_trait]
impl ComposableFunction for Collector {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        collected().lock().expect("collected").push(input);
        Ok(EventEnvelope::new())
    }
}

async fn boot() -> Platform {
    platform_core::resources::prepend_resource_root("tests/resources");
    overrides::set("yaml.rest.automation", "classpath:/inbox-rest.yaml");
    overrides::set(
        "yaml.event.over.http",
        "classpath:/inbox-event-over-http.yaml",
    );
    overrides::set("graph.model.automation", "classpath:/progress-graphs.yaml");
    // the relay's switch, off by default
    overrides::set("inbox.ui.enabled", "true");
    // a port of this binary's own, which the Event-over-HTTP map names
    overrides::set("rest.server.port", &PORT.to_string());
    AutoStart::main(vec![]).await.expect("lifecycle");
    let platform = Platform::get_instance();
    // inbox.transcripts is left out: nothing holds it until its own step registers it
    for route in [
        "inbox.config",
        "inbox.messages",
        "inbox.message",
        "inbox.answer",
        "inbox.comment",
        "inbox.transcript",
    ] {
        platform
            .register(route, Arc::new(Dashboard { route }), 5)
            .expect("a dashboard function");
    }
    platform
        .register_with_options(
            "inbox.events",
            Arc::new(DashboardStream),
            5,
            FunctionOptions {
                interceptor: true,
                ..FunctionOptions::default()
            },
        )
        .expect("the dashboard's stream");
    platform
        .register_with_options(
            COLLECTOR,
            Arc::new(Collector),
            1,
            FunctionOptions {
                interceptor: true,
                private: true,
                ..FunctionOptions::default()
            },
        )
        .expect("the collector");
    platform
}

/// Decode an HTTP/1.1 chunked body.
fn decode_chunked(raw: &[u8]) -> Vec<u8> {
    let mut out = Vec::new();
    let mut i = 0;
    while let Some(nl) = raw[i..].windows(2).position(|w| w == b"\r\n") {
        let size_text = String::from_utf8_lossy(&raw[i..i + nl]);
        let size_text = size_text.split(';').next().unwrap_or("").trim().to_string();
        let Ok(size) = usize::from_str_radix(&size_text, 16) else {
            break;
        };
        if size == 0 {
            break;
        }
        let start = i + nl + 2;
        if raw.len() < start + size + 2 {
            break;
        }
        out.extend_from_slice(&raw[start..start + size]);
        i = start + size + 2;
    }
    out
}

/// One request (`Connection: close`): the status, the lowercased head and the decoded body.
async fn call(
    method: &str,
    path: &str,
    headers: &[(&str, &str)],
    body: Option<&str>,
) -> (u16, String, String) {
    let mut stream = tokio::net::TcpStream::connect(("127.0.0.1", PORT))
        .await
        .expect("connect");
    let mut request =
        format!("{method} {path} HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n");
    for (name, value) in headers {
        request.push_str(&format!("{name}: {value}\r\n"));
    }
    if let Some(payload) = body {
        request.push_str(&format!(
            "Content-Type: application/json\r\nContent-Length: {}\r\n",
            payload.len()
        ));
    }
    request.push_str("\r\n");
    request.push_str(body.unwrap_or_default());
    stream.write_all(request.as_bytes()).await.expect("write");
    let mut raw = Vec::new();
    tokio::time::timeout(Duration::from_secs(20), stream.read_to_end(&mut raw))
        .await
        .expect("response within the timeout")
        .expect("read");
    let pos = raw
        .windows(4)
        .position(|w| w == b"\r\n\r\n")
        .expect("a response head");
    let head = String::from_utf8_lossy(&raw[..pos]).to_lowercase();
    let body_raw = &raw[pos + 4..];
    let decoded = if head.contains("transfer-encoding: chunked") {
        decode_chunked(body_raw)
    } else {
        body_raw.to_vec()
    };
    let status = head
        .lines()
        .next()
        .and_then(|line| line.split_whitespace().nth(1))
        .and_then(|code| code.parse().ok())
        .unwrap_or(0);
    (status, head, String::from_utf8_lossy(&decoded).to_string())
}

const JANE: (&str, &str) = (USER_HEADER, "jane.doe");

async fn get(path: &str) -> (u16, String, String) {
    call("GET", path, &[JANE], None).await
}

async fn post(path: &str, body: &str) -> (u16, String, String) {
    call("POST", path, &[JANE], Some(body)).await
}

fn header_value(head: &str, name: &str) -> String {
    head.lines()
        .find_map(|line| line.strip_prefix(&format!("{name}: ")))
        .unwrap_or_default()
        .trim()
        .to_string()
}

fn assert_refusal(status: u16, message: &str, response: &(u16, String, String)) {
    assert_eq!(status, response.0);
    let body: Json = serde_json::from_str(&response.2).expect("an error object");
    assert_eq!("error", body["type"]);
    assert_eq!(status, body["status"]);
    assert_eq!(message, body["message"]);
}

/// The request without the one field that names its entry.
fn without_url(request: &Value) -> Json {
    let mut view: Json = serde_json::to_value(request).expect("json");
    view.as_object_mut().expect("a request map").remove("url");
    view
}

fn a_relays_route_stands_for_the_dashboards_function() {
    assert_eq!(
        Some("inbox.messages"),
        relay_target(Some("relay.inbox.messages"))
    );
    assert_eq!(
        Some("inbox.events"),
        relay_target(Some(INBOX_STREAM_RELAY_ROUTE))
    );
    assert_eq!(None, relay_target(Some("inbox.messages")));
    assert_eq!(None, relay_target(Some("relay.")));
    assert_eq!(None, relay_target(Some("")));
    assert_eq!(None, relay_target(None));
}

fn the_switch_registers_one_route_for_each_call_of_the_api(platform: &Platform) {
    assert_eq!(
        [
            "relay.inbox.config",
            "relay.inbox.messages",
            "relay.inbox.message",
            "relay.inbox.answer",
            "relay.inbox.comment",
            "relay.inbox.transcripts",
            "relay.inbox.transcript",
        ],
        INBOX_RELAY_ROUTES
    );
    for route in INBOX_RELAY_ROUTES {
        assert!(platform.has_route(route), "{route}");
    }
    assert!(platform.has_route(INBOX_STREAM_RELAY_ROUTE));
}

fn a_timeout_is_the_one_of_the_entry() {
    let with = |ttl: &str| {
        event_script::conversions::from_json(&json!({"method": "GET", "headers": {"x-ttl": ttl}}))
    };
    assert_eq!(Duration::from_secs(60), relay_timeout(&with("60000")));
    assert_eq!(Duration::from_secs(30), relay_timeout(&Value::Nil));
}

fn a_route_is_reachable_through_the_map_or_in_this_application(platform: &Platform) {
    // mapped in this binary's Event-over-HTTP map
    assert!(relay_reachable(platform, "inbox.events"));
    // a local stand-in
    assert!(relay_reachable(platform, "inbox.config"));
    assert!(!relay_reachable(platform, "inbox.nowhere"));
    let refusal = relay_not_configured("inbox.nowhere");
    assert_eq!(503, refusal.status());
    assert_eq!(NOT_CONFIGURED, refusal.message());
    // what the two relays stand for: the calls that answer once, and the stream
    assert_eq!(
        vec![
            "inbox.config",
            "inbox.messages",
            "inbox.message",
            "inbox.answer",
            "inbox.comment",
            "inbox.transcripts",
            "inbox.transcript",
            "inbox.events"
        ],
        relay_targets()
    );
    // the report at start-up lists what the map does not name: this binary's map names the
    // list and the stream
    assert_eq!(
        vec![
            "inbox.config",
            "inbox.message",
            "inbox.answer",
            "inbox.comment",
            "inbox.transcripts",
            "inbox.transcript"
        ],
        relay_unmapped()
    );
}

async fn the_engine_names_the_inbox_and_binds_its_views() {
    let (status, _, body) = get("/api/ui/config").await;
    assert_eq!(200, status);
    let config: Json = serde_json::from_str(&body).expect("ui config");
    // app.env=dev in the test configuration, and the relay's switch is on
    assert_eq!(json!(["playground", "inbox"]), config["modules"]);
    let (_, _, page) = get("/index.html").await;
    assert!(page.contains("<div id=\"root\"></div>"));
    for path in [
        "/inbox",
        "/inbox/history",
        "/inbox/messages/q-1",
        "/inbox/transcripts/c-1",
    ] {
        let (status, _, served) = get(path).await;
        assert_eq!(200, status, "{path}");
        assert_eq!(page, served, "{path}");
    }
}

async fn a_reply_comes_back_as_the_dashboard_set_it() {
    let (status, head, body) = get("/api/inbox/config").await;
    assert_eq!(200, status);
    assert_eq!(JSON_TYPE, header_value(&head, "content-type"));
    // the text is the dashboard's, byte for byte: its null stays a null
    assert_eq!(CONFIG_REPLY, body);
    // the entry's own headers apply, and the API is not opened to another origin
    assert_eq!("no-cache, no-store", header_value(&head, "cache-control"));
    assert!(!head.contains("access-control-allow-origin"));
}

async fn the_dashboard_receives_the_request_as_rest_automation_built_it() {
    let query = "/q-1?mark=a&mark=b&since=5";
    // the caller names its correlation id, so that REST automation gives neither request one of its own
    let headers = [
        JANE,
        ("Authorization", "Bearer placeholder"),
        ("X-Correlation-Id", "c-100"),
    ];
    let relayed = call(
        "GET",
        &format!("/api/inbox/messages{query}"),
        &headers,
        None,
    )
    .await;
    assert_eq!(200, relayed.0);
    assert_eq!(r#"{"message":{"id":"q-1"},"answer":null}"#, relayed.2);
    let direct = call(
        "GET",
        &format!("/api/direct/messages{query}"),
        &headers,
        None,
    )
    .await;
    assert_eq!(200, direct.0);
    let (behind_the_relay, bound_directly) = {
        let seen = seen().lock().expect("seen");
        (
            seen.get("inbox.message").cloned().expect("relayed"),
            seen.get("test.inbox.direct").cloned().expect("direct"),
        )
    };
    // everything but the url is equal: the method, the headers, the parameters, the address, the timeout
    assert_eq!(without_url(&bound_directly), without_url(&behind_the_relay));
    let request = AsyncHttpRequest::from_value(&behind_the_relay);
    assert_eq!("/api/inbox/messages/q-1", request.url());
    assert_eq!("GET", request.method());
    assert_eq!(Some("q-1"), request.path_parameter("id"));
    assert_eq!(vec!["a", "b"], request.query_parameters("mark"));
    assert_eq!(Some("5".to_string()), request.query_parameter("since"));
    assert_eq!(Some("jane.doe"), request.header(USER_HEADER));
    assert_eq!(Some("Bearer placeholder"), request.header("authorization"));
    assert_eq!(30, request.timeout_seconds());
}

async fn a_call_over_the_wire_arrives_and_answers_the_same() {
    // inbox.messages is in the Event-over-HTTP map, so this call leaves through the event endpoint
    let (status, head, body) = get("/api/inbox/messages?state=open&limit=2").await;
    assert_eq!(200, status);
    assert_eq!(JSON_TYPE, header_value(&head, "content-type"));
    assert_eq!(LIST_REPLY, body);
    let request = seen_by("inbox.messages");
    assert_eq!("/api/inbox/messages", request.url());
    assert_eq!(Some("open".to_string()), request.query_parameter("state"));
    assert_eq!(Some("2".to_string()), request.query_parameter("limit"));
    assert_eq!(Some("jane.doe"), request.header(USER_HEADER));
}

async fn a_refusal_is_an_error_of_the_api() {
    assert_refusal(
        404,
        "message missing is not in the inbox",
        &get("/api/inbox/messages/missing").await,
    );
    assert_refusal(
        503,
        "the comment could not be published",
        &post(
            "/api/inbox/messages/q-1/comments",
            r#"{"text":"broker down"}"#,
        )
        .await,
    );
}

async fn a_post_carries_its_body_and_the_reply_its_status() {
    let comment = post(
        "/api/inbox/messages/q-1/comments",
        r#"{"text":"please look","refer_to":"sam.lee"}"#,
    )
    .await;
    assert_eq!(201, comment.0);
    assert_eq!(r#"{"comment":{"seq":3},"message":null}"#, comment.2);
    let commented = seen_by("inbox.comment");
    assert_eq!("POST", commented.method());
    assert_eq!(Some("q-1"), commented.path_parameter("id"));
    assert_eq!(
        json!({"text": "please look", "refer_to": "sam.lee"}),
        serde_json::to_value(commented.body()).expect("json")
    );

    let answer = post(
        "/api/inbox/messages/q-2/answer",
        r#"{"answers":[{"id":"approve","value":true}]}"#,
    )
    .await;
    assert_eq!(200, answer.0);
    let answered = seen_by("inbox.answer");
    assert_eq!(Some("q-2"), answered.path_parameter("id"));
    assert_eq!(
        json!({"answers": [{"id": "approve", "value": true}]}),
        serde_json::to_value(answered.body()).expect("json")
    );
    assert_eq!(60, answered.timeout_seconds());
}

async fn a_route_with_nowhere_to_go_answers_503_and_names_the_route(platform: &Platform) {
    assert_refusal(
        503,
        "The inbox dashboard is not configured - map the route inbox.transcripts in yaml.event.over.http",
        &get("/api/inbox/transcripts").await,
    );
    // the answer follows the configuration at the time of the call
    platform
        .register(
            "inbox.transcripts",
            Arc::new(Dashboard {
                route: "inbox.transcripts",
            }),
            5,
        )
        .expect("the transcripts function");
    let (status, _, body) = get("/api/inbox/transcripts").await;
    assert_eq!(200, status);
    assert_eq!(r#"{"route":"inbox.transcripts"}"#, body);
}

async fn the_stream_reaches_the_caller_as_server_sent_events() {
    let (status, head, body) = call(
        "GET",
        "/api/inbox/events?since=5",
        &[
            JANE,
            ("Accept", "text/event-stream"),
            ("Last-Event-ID", "7"),
        ],
        None,
    )
    .await;
    assert_eq!(200, status);
    assert_eq!("text/event-stream", header_value(&head, "content-type"));
    assert_eq!("no", header_value(&head, "x-accel-buffering"));
    // the entry's Cache-Control takes the place of the stream's default: the header is sent once
    let cache_control: Vec<&str> = head
        .lines()
        .filter_map(|line| line.strip_prefix("cache-control: "))
        .map(str::trim)
        .collect();
    assert_eq!(vec!["no-cache, no-store"], cache_control);
    let lines: Vec<&str> = body
        .lines()
        .filter(|line| !line.trim().is_empty() && !line.starts_with(':'))
        .collect();
    assert_eq!(
        [
            "event: ready",
            r#"data: {"seq":7}"#,
            "event: message",
            r#"data: {"seq":8,"id":"q-1"}"#,
        ],
        lines[..4]
    );
    assert_eq!("event: done", lines[4]);
    // the dashboard's function saw the device's own cursor and who is at the page
    let request = seen_by("inbox.events");
    assert_eq!("/api/inbox/events", request.url());
    assert_eq!(Some("5".to_string()), request.query_parameter("since"));
    assert_eq!(Some("7"), request.header("last-event-id"));
    assert_eq!(Some("jane.doe"), request.header(USER_HEADER));
}

async fn a_refusal_before_the_stream_opens_is_an_ordinary_error() {
    let response = call(
        "GET",
        "/api/inbox/events",
        &[(USER_HEADER, "nobody"), ("Accept", "text/event-stream")],
        None,
    )
    .await;
    assert_refusal(401, "sign-in required - a bearer access token", &response);
}

async fn next_collected() -> EventEnvelope {
    for _ in 0..100 {
        if let Some(event) = collected().lock().expect("collected").pop() {
            return event;
        }
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
    panic!("the relay sent nothing to its caller");
}

async fn a_stream_relay_with_nowhere_to_go_fails_its_caller() {
    collected().lock().expect("collected").clear();
    let request = || {
        EventEnvelope::new()
            .set_raw_body(event_script::conversions::from_json(
                &json!({"method": "GET"}),
            ))
            .set_reply_to(COLLECTOR)
            .set_correlation_id("c-1")
    };
    let called_by = |route: &str| HashMap::from([("my_route".to_string(), route.to_string())]);
    inbox_stream_relay(&called_by("relay.inbox.nowhere"), request())
        .await
        .expect("the relay returns");
    let failed = next_collected().await;
    assert_eq!(503, failed.status());
    assert_eq!(Some("c-1"), failed.correlation_id());
    let body: Json = serde_json::to_value(failed.body()).expect("json");
    assert_eq!(NOT_CONFIGURED, body["message"]);
    // a route that is no relay's has no dashboard function to stand for
    inbox_stream_relay(&called_by("inbox.events"), request())
        .await
        .expect("the relay returns");
    assert_eq!(404, next_collected().await.status());
}

/// One runtime for every step: the application's lifecycle belongs to the runtime that started it.
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn the_inbox_relay_through_the_http_edge() {
    let platform = boot().await;
    a_relays_route_stands_for_the_dashboards_function();
    the_switch_registers_one_route_for_each_call_of_the_api(&platform);
    a_timeout_is_the_one_of_the_entry();
    a_route_is_reachable_through_the_map_or_in_this_application(&platform);
    the_engine_names_the_inbox_and_binds_its_views().await;
    a_reply_comes_back_as_the_dashboard_set_it().await;
    the_dashboard_receives_the_request_as_rest_automation_built_it().await;
    a_call_over_the_wire_arrives_and_answers_the_same().await;
    a_refusal_is_an_error_of_the_api().await;
    a_post_carries_its_body_and_the_reply_its_status().await;
    a_route_with_nowhere_to_go_answers_503_and_names_the_route(&platform).await;
    the_stream_reaches_the_caller_as_server_sent_events().await;
    a_refusal_before_the_stream_opens_is_an_ordinary_error().await;
    a_stream_relay_with_nowhere_to_go_fails_its_caller().await;
}
