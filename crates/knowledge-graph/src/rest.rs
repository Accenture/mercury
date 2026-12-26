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

//! The engine's REST endpoints (Java `rest` package). The web application's
//! entry page and what the application tells it are registered in every
//! environment. The Playground's are dev-gated: the AI-companion command hop,
//! uploads into live sessions, draft-graph description, live-graph download and
//! state-machine inspection. Registered declaratively in [`crate`] via
//! `#[preload]` + `#[optional_service("app.env=dev")]` (the Java
//! `@RestEndpoint`/`@PreLoad` + `@OptionalService` analog), so they register
//! only when `app.env=dev`.

use std::collections::{BTreeMap, HashMap};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use async_trait::async_trait;
use event_script::conversions::{display, from_json, to_json, to_json_string};
use platform_core::automation::{get_event_http_target, AsyncHttpRequest};
use platform_core::{
    AppConfigReader, AppError, ComposableFunction, EventEnvelope, EventStreamWriter, Platform,
    PostOffice,
};
use rmpv::Value;

use crate::contract::GraphContract;
use crate::{commands, graph_set, openapi};

/// The header that tells a function the route it was called by (Java `my_route`).
const MY_ROUTE: &str = "my_route";

fn invalid(message: impl Into<String>) -> AppError {
    AppError::new(400, message)
}

fn request_view(event: &EventEnvelope) -> (HashMap<String, String>, Value, String) {
    let mut path_parameters: HashMap<String, String> = HashMap::new();
    let mut body = Value::Nil;
    let mut method = String::new();
    if let Value::Map(entries) = event.body() {
        for (key, value) in entries {
            match key.as_str() {
                Some("parameters") => {
                    if let Value::Map(parameters) = value {
                        for (k, v) in parameters {
                            if k.as_str() == Some("path") {
                                if let Value::Map(path) = v {
                                    for (pk, pv) in path {
                                        if let Some(name) = pk.as_str() {
                                            path_parameters.insert(name.to_string(), display(pv));
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                Some("body") => body = value.clone(),
                Some("method") => method = display(value),
                _ => {}
            }
        }
    }
    (path_parameters, body, method)
}

/// The web application's entry page: one page in every environment (Java `GetIndexHtml.ENTRY_PAGE`).
/// It lies OUTSIDE the static `resources/public` folder, under a name of its own, so it is
/// reachable only through `get_index_html`: in the Java engine three jars carry a
/// `public/index.html`, and the first one on the classpath is served. The bundle is deployed
/// to both engines in one layout.
pub const ENTRY_PAGE: &str = "/template/webapp.html";
/// The application property that renames the Minigraph panel (Java `GetUiConfig.PANEL_NAME`).
pub const PANEL_NAME: &str = "playground.panel.name";
/// The module that holds the MiniGraph playground and the JSON-Path playground
/// (Java `GetUiConfig.PLAYGROUND_MODULE`).
pub const PLAYGROUND_MODULE: &str = "playground";
/// The module that holds the Inbox page, which the engine offers when it relays the page's
/// calls (Java `GetUiConfig.INBOX_MODULE`).
pub const INBOX_MODULE: &str = "inbox";
/// The switch for the relay of the Inbox page, which also names the inbox among the
/// application's modules (Java `InboxRelay.ENABLED`).
pub const INBOX_UI_ENABLED: &str = "inbox.ui.enabled";
/// A relay's route is the route of the dashboard's function behind this prefix
/// (Java `InboxRelay.PREFIX`).
pub const RELAY_PREFIX: &str = "relay.";
/// One route for each call of the Inbox Dashboard API that answers once
/// (Java `InboxRelay.ROUTES`).
pub const INBOX_RELAY_ROUTES: [&str; 7] = [
    "relay.inbox.config",
    "relay.inbox.messages",
    "relay.inbox.message",
    "relay.inbox.answer",
    "relay.inbox.comment",
    "relay.inbox.transcripts",
    "relay.inbox.transcript",
];
/// The stream relay's route: the dashboard's stream function behind the relay's prefix
/// (Java `InboxStreamRelay.ROUTE`).
pub const INBOX_STREAM_RELAY_ROUTE: &str = "relay.inbox.events";

/// Java `GetIndexHtml` (`get.index.html`): the web application's entry page, the same page in
/// every environment. The page is the shell of the web application: it asks the engine what
/// the application is (`GET /api/ui/config`, [`get_ui_config`]) and shows the modules on
/// offer - the Playground in development mode, and the home view with the service endpoints
/// where no module is offered. So this function no longer chooses between two pages, and it
/// writes nothing into the page. An application binds it in `rest.yaml` to `/index.html`,
/// which `/` reaches too, and to the route of every view of the web application, so that a
/// reload on a view returns the page and the web application opens the view again.
pub async fn get_index_html(_event: EventEnvelope) -> Result<EventEnvelope, AppError> {
    let resolved = platform_core::resources::resolve_classpath(ENTRY_PAGE)
        .ok_or_else(|| AppError::new(404, format!("{ENTRY_PAGE} not found")))?;
    let page = std::fs::read_to_string(resolved).map_err(|e| invalid(e.to_string()))?;
    Ok(EventEnvelope::new()
        .set_header("Content-Type", "text/html; charset=utf-8")
        .set_raw_body(Value::from(page.as_str())))
}

/// What the application is, for the web application's shell (Java `GetUiConfig.describe`):
/// development mode is `app.env=dev` and nothing else, the Playground is on offer in
/// development mode alone, and the panel name belongs to the Playground. The inbox is on offer
/// in every mode when its switch is `true`, as the condition that registers its relay reads
/// it. Every key is present.
pub fn ui_config(
    env: Option<&str>,
    name: Option<&str>,
    panel_name: Option<&str>,
    inbox: Option<&str>,
) -> Value {
    let dev = env == Some("dev");
    let panel_name = if dev {
        panel_name.map(crate::common::java_trim).unwrap_or_default()
    } else {
        ""
    };
    let mut modules = Vec::new();
    if dev {
        modules.push(Value::from(PLAYGROUND_MODULE));
    }
    if inbox.is_some_and(|value| value.eq_ignore_ascii_case("true")) {
        modules.push(Value::from(INBOX_MODULE));
    }
    Value::Map(vec![
        (Value::from("dev"), Value::Boolean(dev)),
        (
            Value::from("name"),
            Value::from(name.map(crate::common::java_trim).unwrap_or_default()),
        ),
        (Value::from("panel_name"), Value::from(panel_name)),
        (Value::from("modules"), Value::Array(modules)),
    ])
}

/// Java `GetUiConfig` (`get.ui.config`): `GET /api/ui/config`. The page asks once when it
/// starts and registers its modules from the answer. The function exists in every
/// environment. Its answer is a courtesy to the page and not a gate: every Playground service
/// is absent outside development, and the relay of the Inbox page is absent without its
/// switch (`inbox.ui.enabled`, [`inbox_relay`]), whatever a page shows.
pub async fn get_ui_config(_event: EventEnvelope) -> Result<EventEnvelope, AppError> {
    let config = AppConfigReader::get_instance();
    let name = Platform::name();
    Ok(EventEnvelope::new()
        .set_header("Content-Type", "application/json")
        .set_raw_body(ui_config(
            config.get_property("app.env").as_deref(),
            Some(name.as_str()),
            config.get_property(PANEL_NAME).as_deref(),
            config.get_property(INBOX_UI_ENABLED).as_deref(),
        )))
}

/// The dashboard's function that a relay's route stands for (Java `InboxRelay.targetOf`): the
/// route without the relay's prefix, or nothing when it is not a relay's route.
pub fn relay_target(route: Option<&str>) -> Option<&str> {
    route
        .and_then(|route| route.strip_prefix(RELAY_PREFIX))
        .filter(|target| !target.is_empty())
}

/// A target can be reached when the Event-over-HTTP map names it or this application holds
/// the route (Java `InboxRelay.reachable`).
pub fn relay_reachable(platform: &Platform, target: &str) -> bool {
    get_event_http_target(target).is_some() || platform.has_route(target)
}

/// The refusal for a target that has nowhere to go (Java `InboxRelay.notConfigured`): it names
/// the route to configure and no address.
pub fn relay_not_configured(target: &str) -> AppError {
    AppError::new(
        503,
        format!(
            "The inbox dashboard is not configured - map the route {target} in yaml.event.over.http"
        ),
    )
}

/// The dashboard's routes that the two relays stand for (Java `InboxRelay.targets`): the calls
/// that answer once, then the stream, whose target needs the map as the others do.
pub fn relay_targets() -> Vec<&'static str> {
    INBOX_RELAY_ROUTES
        .iter()
        .copied()
        .chain(std::iter::once(INBOX_STREAM_RELAY_ROUTE))
        .filter_map(|route| relay_target(Some(route)))
        .collect()
}

/// The dashboard's routes that the Event-over-HTTP map does not name (Java
/// `InboxRelay.unmapped`): what the relay's report at start-up lists.
pub fn relay_unmapped() -> Vec<&'static str> {
    relay_targets()
        .into_iter()
        .filter(|target| get_event_http_target(target).is_none())
        .collect()
}

/// The relay's report at start-up (Java `InboxRelay`'s constructor): one line that says the
/// relay is on, or a warning that lists the dashboard's routes without a target in the map.
pub fn report_inbox_relay() {
    let unmapped = relay_unmapped();
    if unmapped.is_empty() {
        log::info!("Inbox relay on - the dashboard's routes are in the Event-over-HTTP map");
    } else {
        log::warn!(
            "Inbox relay on, and yaml.event.over.http names no target for {unmapped:?} - \
             a call for one answers 503 unless the route is local"
        );
    }
}

/// How long a relayed call may take: the timeout of its entry in `rest.yaml`
/// (Java `InboxRelay.timeoutOf`).
pub fn relay_timeout(request: &Value) -> Duration {
    Duration::from_secs(
        AsyncHttpRequest::from_value(request)
            .timeout_seconds()
            .max(1),
    )
}

/// Java `InboxRelay` (`relay.inbox.config` and the six other routes of [`INBOX_RELAY_ROUTES`]):
/// a call of the Inbox page under `/api/inbox/` is forwarded to the function of the Inbox
/// dashboard that serves it, and the dashboard's reply is returned as it came.
///
/// The Inbox dashboard runs in a language pack. An entry of `rest.yaml` cannot name a function
/// of another process, so each call of the dashboard's API is bound to this function under a
/// route of its own: the dashboard's function behind `relay.` - `relay.inbox.messages`
/// forwards to `inbox.messages`. The request travels as REST automation built it, so the
/// dashboard's function receives what its own `rest.yaml` would give it, and the route reaches
/// the dashboard through the Event-over-HTTP map (`yaml.event.over.http`) as any function of a
/// language pack does.
///
/// The engine relays and does not decide. It holds no inbox data, reads no header and knows
/// nobody: the dashboard resolves who is at the page from the request, on this path as on its
/// own. The switch `inbox.ui.enabled`, off by default, registers the relay and makes
/// [`get_ui_config`] name the inbox among the application's modules; with it off the entries
/// of `rest.yaml` are skipped and answer 404.
pub async fn inbox_relay(
    headers: &HashMap<String, String>,
    event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    let target = relay_target(headers.get(MY_ROUTE).map(String::as_str))
        .ok_or_else(|| AppError::new(404, "Resource not found"))?;
    let platform = Platform::get_instance();
    if !relay_reachable(&platform, target) {
        return Err(relay_not_configured(target));
    }
    // the request goes as it came, and a reply that does not arrive in time is a 408
    let forward = EventEnvelope::new()
        .set_to(target)
        .set_raw_body(event.body().clone());
    let reply = PostOffice::new(&platform)
        .request(forward, relay_timeout(event.body()))
        .await?;
    // status, headers and body as the dashboard set them: REST automation renders them as
    // the dashboard's own would
    let mut answer = EventEnvelope::new()
        .set_status(reply.status())
        .set_raw_body(reply.body().clone());
    for (name, value) in reply.headers() {
        answer = answer.set_header(name, value);
    }
    Ok(answer)
}

/// Java `InboxStreamRelay` (`relay.inbox.events`): `GET /api/inbox/events`, a `stream: true`
/// entry of `rest.yaml`, is forwarded to the dashboard's `inbox.events` with the caller's
/// reply lane, so the dashboard's events reach the browser as Server-Sent Events.
///
/// The function sends one event and returns. The dashboard's function writes its stream to
/// the reply lane of the request - through the Event-over-HTTP call that carried the request
/// to it - and this application's HTTP edge renders each event as it arrives. A reply that is
/// no stream - a refusal before the stream opens - completes the request as any reply does.
/// The idle allowance until the stream's head arrives is the timeout of the entry; the
/// dashboard's head then sets its own for the stream. It is registered by the same switch as
/// [`inbox_relay`].
pub async fn inbox_stream_relay(
    headers: &HashMap<String, String>,
    event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    let platform = Platform::get_instance();
    let target = match relay_target(headers.get(MY_ROUTE).map(String::as_str)) {
        Some(target) if relay_reachable(&platform, target) => target,
        other => {
            let refusal = match other {
                Some(target) => relay_not_configured(target),
                None => AppError::new(404, "Resource not found"),
            };
            EventStreamWriter::from_request(&platform, &event)?
                .fail(&refusal)
                .await?;
            return Ok(EventEnvelope::new());
        }
    };
    // the request goes as it came; the caller's reply lane becomes the dashboard's reply route
    let forward = EventEnvelope::new()
        .set_to(target)
        .set_raw_body(event.body().clone())
        .set_reply_to(event.reply_to().unwrap_or_default())
        .set_correlation_id(event.correlation_id().unwrap_or_default())
        // the opt-in for a stream over Event-over-HTTP
        .set_header("accept", "text/event-stream")
        // the idle allowance on both hops until the dashboard's head sets the stream's own
        .set_header(
            "x-ttl",
            &relay_timeout(event.body()).as_millis().to_string(),
        );
    PostOffice::new(&platform).send(forward).await?;
    Ok(EventEnvelope::new())
}

/// Sentinel appended after a synchronous command so the capture route knows the
/// command's (FIFO) output is fully drained. Not part of the returned output.
const SYNC_SENTINEL: &str = "__companion_sync_done__";

/// Session-topology subcommands (`session subscribe|unsubscribe|reset`) are a
/// WebSocket-session privilege on **both** companion endpoints (maintainer
/// decision, 2026-07-18): a companion is an **assistant to** the session named
/// in the URL, not a WebSocket session of its own. On the sync path they would
/// also bind the per-request capture route — an ephemeral, released-on-return
/// route — as a durable subscriber (observed live as
/// `subscribed by ["companion.sync.<uuid>"]`). Only the read-only `session`
/// status query is allowed.
fn session_topology_subcommand(command: &str) -> Option<&'static str> {
    let mut words = command.split_whitespace();
    if !words.next()?.eq_ignore_ascii_case("session") {
        return None;
    }
    match words.next()? {
        w if w.eq_ignore_ascii_case("subscribe") => Some("subscribe"),
        w if w.eq_ignore_ascii_case("unsubscribe") => Some("unsubscribe"),
        w if w.eq_ignore_ascii_case("reset") => Some("reset"),
        _ => None,
    }
}

/// Refuse a session-topology command on a companion endpoint: echo the refusal
/// to the session's live console (the watching human sees what the AI caller
/// sees) and return the error text for the endpoint's own reply shape.
async fn refuse_session_topology(
    platform: &Platform,
    out_route: &str,
    command: &str,
    sub: &str,
) -> String {
    let error = format!(
        "session {sub} is not available on the companion endpoint - a companion is an \
         assistant to this session, not a WebSocket session; use the read-only 'session' \
         command here, and manage subscriptions from a WebSocket-connected session"
    );
    let po = PostOffice::new(platform);
    let echo = format!("> {command}");
    // the refusal carries an error status, as the command service's refusals do
    for (line, status) in [(echo.as_str(), 200), (error.as_str(), 400)] {
        let _ = po
            .send(
                EventEnvelope::new()
                    .set_to(out_route)
                    .set_status(status)
                    .set_raw_body(Value::from(line)),
            )
            .await;
    }
    error
}

/// A private, per-call **capture route** used by [`post_companion_command_sync`]:
/// the command pipeline's `say()` output is directed here and buffered so the
/// outcome can be returned in the HTTP response. It **also tees** each line to the
/// session's real WebSocket `.out` route (fire-and-forget) so a watching human —
/// and, via the command service's subscriber fan-out, any subscribed sessions —
/// see the same output live. This is what makes the synchronous endpoint a
/// **real-time human+AI collaboration** surface rather than an AI-only side
/// channel. The internal sentinel is never teed.
///
/// It also remembers the first line the engine flagged as a **refusal**: the line
/// that says why a command did nothing or failed carries an error status (the
/// command service's `refuse`, the traveler's abort), so the outcome is a failure
/// when the engine says so, never inferred from the wording of a line (Java
/// `PostCompanionCommandSync.Capture`).
struct CaptureSink {
    buffer: Arc<Mutex<Vec<Value>>>,
    refusal: Arc<Mutex<Option<String>>>,
    tee_to: String,
}

#[async_trait]
impl ComposableFunction for CaptureSink {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let body = input.body().clone();
        if input.has_error() {
            let text = match &body {
                Value::String(text) => text.as_str().unwrap_or_default().to_string(),
                other => to_json_string(other),
            };
            self.refusal
                .lock()
                .expect("capture refusal poisoned")
                .get_or_insert(text);
        }
        if !self.tee_to.is_empty() && body.as_str() != Some(SYNC_SENTINEL) {
            let po = PostOffice::new(&Platform::get_instance());
            let _ = po
                .send(
                    EventEnvelope::new()
                        .set_to(self.tee_to.as_str())
                        .set_status(input.status())
                        .set_raw_body(body.clone()),
                )
                .await;
        }
        self.buffer
            .lock()
            .expect("capture buffer poisoned")
            .push(body);
        EventEnvelope::new().set_body("ok")
    }
}

/// The Playground's only **asynchronous** command: `run` launches the traveler,
/// which streams its output *after* the command handler has already replied — so
/// the sentinel drain (correct for synchronous commands) races the traversal
/// tail. A traversal is drained on its terminal line instead (see
/// [`is_traversal_terminal`]).
fn is_traversal_command(command: &str) -> bool {
    command.eq_ignore_ascii_case("run")
}

/// The traveler's end-of-transmission lines. One of these is **always** emitted
/// last (success or failure), so the synchronous endpoint drains a traversal
/// deterministically — no timer, no truncated capture.
fn is_traversal_terminal(line: &str) -> bool {
    line.starts_with("Graph traversal completed in") || line.starts_with("Graph traversal aborted")
}

/// **Synchronous** AI-companion command (design: `draft-design-specs/ai-companion-sync.md`)
/// — THE companion endpoint (its fire-and-forget sibling was retired 2026-09-02, both
/// engines): dispatches the command and
/// returns the command's **outcome in-band** — `ok`, the console `output` lines,
/// the first `error` (if any), and any structured `result` (e.g. a run's
/// `output.body`) — instead of a fire-and-forget `{status:"accepted"}`. The output
/// is **also teed to the session's WebSocket console** (via [`CaptureSink`]) so a
/// watching human — and any subscribed sessions — see it live: real-time human+AI
/// collaboration on one graph. The legacy fire-and-forget endpoint is unchanged.
pub async fn post_companion_command_sync(
    platform: &Platform,
    event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    let (path_parameters, body, _) = request_view(&event);
    let Some(id) = path_parameters.get("id") else {
        return Err(invalid("Missing path parameter: id"));
    };
    let command = match &body {
        Value::String(text) => text.as_str().unwrap_or_default().trim().to_string(),
        _ => String::new(),
    };
    if command.is_empty() {
        return Err(invalid("Body must be a non-empty text/plain command"));
    }
    if !commands::has_session(id) {
        return Err(AppError::new(404, format!("No active session for id {id}")));
    }

    let route = id.replace('-', ".");
    let in_route = format!("{route}.in");
    let out_route = format!("{route}.out");

    // Reject session-topology commands before dispatch (see
    // `session_topology_subcommand`); the refusal is returned in-band and echoed
    // to the session's console so a watching human sees what the AI caller does.
    if let Some(sub) = session_topology_subcommand(&command) {
        let error = refuse_session_topology(platform, &out_route, &command, sub).await;
        return Ok(EventEnvelope::new()
            .set_header("Content-Type", "application/json")
            .set_raw_body(Value::Map(vec![
                (Value::from("ok"), Value::Boolean(false)),
                (Value::from("id"), Value::from(id.as_str())),
                (Value::from("command"), Value::from(command.as_str())),
                (
                    Value::from("output"),
                    Value::Array(vec![
                        Value::from(format!("> {command}").as_str()),
                        Value::from(error.as_str()),
                    ]),
                ),
                (Value::from("error"), Value::from(error.as_str())),
                (Value::from("result"), Value::Nil),
            ])));
    }

    let capture_route = format!("companion.sync.{}", uuid::Uuid::new_v4().simple());
    let buffer = Arc::new(Mutex::new(Vec::<Value>::new()));
    let refusal = Arc::new(Mutex::new(None::<String>));
    platform.register(
        &capture_route,
        Arc::new(CaptureSink {
            buffer: buffer.clone(),
            refusal: refusal.clone(),
            // tee to the session's real WebSocket console so humans watch live
            tee_to: out_route,
        }),
        1,
    )?;

    let po = PostOffice::new(platform);
    // RPC the command handler with the capture route as `out`; `handle()` awaits
    // all `say()` calls before replying, so this resolves once the command is done.
    let dispatched = po
        .request(
            EventEnvelope::new()
                .set_to(commands::SINGLETON_COMMAND_HANDLER)
                .set_raw_body(Value::Map(vec![
                    (Value::from("type"), Value::from("command")),
                    (Value::from("in"), Value::from(in_route.as_str())),
                    (Value::from("out"), Value::from(capture_route.as_str())),
                    (Value::from("message"), Value::from(command.as_str())),
                    // an RPC caller is not a flaky WS client: bypass the
                    // 1-second identical-command dedup guard (finding #62) so
                    // a deliberate repeat is never silently swallowed
                    (Value::from("direct"), Value::Boolean(true)),
                ])),
            Duration::from_secs(30),
        )
        .await;
    // the command service prints what it catches as a refusal; anything else fails
    // the RPC, which the console never shows
    let failure = match &dispatched {
        Err(e) => Some(format!("ERROR: {}", e.message())),
        Ok(reply) if reply.has_error() => Some(format!("ERROR: {}", display(reply.body()))),
        Ok(_) => None,
    };

    // Wait until the command's output is fully buffered, keyed to how the command
    // signals end-of-transmission:
    //
    //  * A traversal (`run`) replies *before* its output exists — the traveler
    //    streams `Walk to…` / `Executed…` / the `output` map / a terminal line to
    //    the capture route after the handler has returned. Its deterministic end
    //    marker is the traveler's own terminal line (`Graph traversal completed in
    //    N ms` | `Graph traversal aborted`), always emitted LAST — so once seen,
    //    every prior line is already buffered (single FIFO capture route). A
    //    sentinel would race (and usually beat) that tail, truncating the capture.
    //  * Every other (synchronous) command emits all output before the handler
    //    replies; the FIFO sentinel enqueued after marks the buffer fully drained.
    //
    // The bounded poll is only a safety net (matched to the 30s command timeout);
    // correctness comes from the signal, not from any arbitrary sleep.
    let is_traversal = is_traversal_command(&command);
    if !is_traversal {
        let _ = po
            .send(
                EventEnvelope::new()
                    .set_to(capture_route.as_str())
                    .set_raw_body(Value::from(SYNC_SENTINEL)),
            )
            .await;
    }
    // A traversal's window is sized past the dry-run watcher deadline (the
    // instantiated model.ttl + a 5s grace) so the watcher's terminal - not
    // this safety net - ends the drain even in the default config; capped
    // under the endpoint's own rest.yaml timeout. A larger seeded model.ttl
    // outlives this endpoint's budget and is honestly reported as truncated -
    // use the WebSocket console for long dry-runs.
    let max_polls: i64 = if is_traversal {
        // the 5s watcher grace applies only when a real deadline was read -
        // a session with no instantiated graph keeps the plain 30s net
        // (Java traversalDrainWindow parity)
        let window = crate::model::get_instance(&in_route)
            .map(|instance| {
                let mut state = instance.state.lock().expect("graph state machine");
                crate::common::get_model_ttl(&mut state) + 5_000
            })
            .unwrap_or(30_000);
        window.clamp(5_000, 35_000) / 20
    } else {
        250
    };
    let mut signalled = false;
    for _ in 0..max_polls {
        let done = {
            let g = buffer.lock().expect("capture buffer poisoned");
            if is_traversal {
                g.iter()
                    .filter_map(|v| v.as_str())
                    .any(is_traversal_terminal)
            } else {
                g.iter().any(|v| v.as_str() == Some(SYNC_SENTINEL))
            }
        };
        if done {
            signalled = true;
            break;
        }
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    platform.release(&capture_route);

    // Build the structured outcome. The error is the first line the engine
    // flagged as a refusal, else the dispatch's own failure, else a truncated
    // capture.
    let items = buffer.lock().expect("capture buffer poisoned").clone();
    let mut lines: Vec<String> = Vec::new();
    let mut result: Vec<Value> = Vec::new();
    for v in items {
        match &v {
            Value::String(s) => {
                let line = s.as_str().unwrap_or_default().to_string();
                if line != SYNC_SENTINEL {
                    lines.push(line);
                }
            }
            _ => result.push(v),
        }
    }
    let mut error = refusal
        .lock()
        .expect("capture refusal poisoned")
        .clone()
        .or(failure);
    // when the safety net caught - the signal never arrived - the caller
    // must know: the capture is truncated and the command is still running,
    // so the outcome is a failure, never a silent success
    if error.is_none() && !signalled {
        error = Some(
            "Output truncated - the command did not finish within the drain window".to_string(),
        );
    }
    let output: Vec<Value> = lines.iter().map(|l| Value::from(l.as_str())).collect();
    let ok = error.is_none();

    Ok(EventEnvelope::new()
        .set_header("Content-Type", "application/json")
        .set_raw_body(Value::Map(vec![
            (Value::from("ok"), Value::Boolean(ok)),
            (Value::from("id"), Value::from(id.as_str())),
            (Value::from("command"), Value::from(command.as_str())),
            (Value::from("output"), Value::Array(output)),
            (
                Value::from("error"),
                error.as_deref().map(Value::from).unwrap_or(Value::Nil),
            ),
            (
                Value::from("result"),
                if result.is_empty() {
                    Value::Nil
                } else {
                    Value::Array(result)
                },
            ),
        ])))
}

/// Java `DeployGraphSet`: `POST /api/graph-set/deploy` (RFC-0017). The body is the package as
/// `application/octet-stream`; an optional `X-Graph-Set-SHA256` header is the digest the caller
/// expects. The answer is the deployment and an advisory, never a refusal: the task routes the
/// set names (known here, unknown, or remote through `server.url`) and the `graph.extension`
/// targets outside the set (known, unknown, or another set's private subgraph).
pub async fn deploy_graph_set(event: EventEnvelope) -> Result<EventEnvelope, AppError> {
    let (_, body, _) = request_view(&event);
    let Value::Binary(bytes) = &body else {
        return Err(invalid(
            "The request body is the graph set (.pack) to deploy, sent as application/octet-stream",
        ));
    };
    let expected = request_header(&event, "x-graph-set-sha256");
    let package = bytes.clone();
    let deployment =
        blocking(move || crate::hot_deployment::deploy(&package, expected.as_deref())).await?;
    let platform = Platform::get_instance();
    let mut answer = vec![
        (Value::from("set"), Value::from(deployment.set.as_str())),
        (
            Value::from("version"),
            Value::from(deployment.version.as_str()),
        ),
        (
            Value::from("sha256"),
            Value::from(deployment.sha256.as_str()),
        ),
        (Value::from("graphs"), string_list(&deployment.graphs)),
        (
            Value::from("deployed_at"),
            Value::from(deployment.deployed_at.as_str()),
        ),
        (Value::from("changed"), Value::from(deployment.changed)),
    ];
    if let Some((version, sha256)) = &deployment.replaced {
        answer.push((
            Value::from("replaced"),
            Value::Map(vec![
                (Value::from("version"), Value::from(version.as_str())),
                (Value::from("sha256"), Value::from(sha256.as_str())),
            ]),
        ));
    }
    answer.push((
        Value::from("advisory"),
        advisory(&platform, &deployment.graphs),
    ));
    Ok(EventEnvelope::new()
        .set_header("Content-Type", "application/json")
        .set_raw_body(Value::Map(answer)))
}

fn string_list(values: &[String]) -> Value {
    Value::Array(values.iter().map(|v| Value::from(v.as_str())).collect())
}

fn row(pairs: Vec<(&str, String)>) -> Value {
    Value::Map(
        pairs
            .into_iter()
            .map(|(k, v)| (Value::from(k), Value::from(v)))
            .collect(),
    )
}

/// What the set reaches for, as this instance sees it today - a report, never a gate.
fn advisory(platform: &Platform, graphs: &[String]) -> Value {
    const TASK_SKILLS: [&str; 3] = ["graph.task", "graph.suspend", "graph.resume"];
    let mut routes = Vec::new();
    let mut extensions = Vec::new();
    for graph_id in graphs {
        let Some(model) = crate::graphs::get_graph(graph_id) else {
            continue;
        };
        let Some(Value::Array(nodes)) = field_of(&model, "nodes") else {
            continue;
        };
        for node in nodes {
            let Some(properties) = field_of(node, "properties") else {
                continue;
            };
            let skill = field_of(properties, "skill")
                .map(display)
                .unwrap_or_default();
            if TASK_SKILLS.contains(&skill.as_str()) {
                if let Some(route) = field_of(properties, "task").map(display) {
                    let route = route.trim().to_string();
                    if !route.is_empty() {
                        let mut pairs = vec![("graph", graph_id.clone()), ("route", route.clone())];
                        match crate::task_server::url_of_properties(properties) {
                            Some(server) => {
                                pairs.push(("status", "remote".to_string()));
                                pairs.push(("server", display(&server)));
                            }
                            None => {
                                let known = platform.has_route(&route)
                                    || platform_core::automation::event_api::get_event_http_target(
                                        &route,
                                    )
                                    .is_some();
                                pairs.push((
                                    "status",
                                    if known { "known" } else { "unknown" }.to_string(),
                                ));
                            }
                        }
                        routes.push(row(pairs));
                    }
                }
            }
            if skill == "graph.extension" {
                if let Some(target) = field_of(properties, "extension").map(display) {
                    let target = target.trim().to_string();
                    if !target.is_empty() && !graphs.contains(&target) {
                        extensions.push(row(vec![
                            ("graph", graph_id.clone()),
                            ("target", target.clone()),
                            ("status", extension_status(&target).to_string()),
                        ]));
                    }
                }
            }
        }
    }
    Value::Map(vec![
        (Value::from("routes"), Value::Array(routes)),
        (Value::from("extensions"), Value::Array(extensions)),
    ])
}

fn field_of<'a>(value: &'a Value, key: &str) -> Option<&'a Value> {
    match value {
        Value::Map(entries) => entries
            .iter()
            .find(|(k, _)| k.as_str() == Some(key))
            .map(|(_, v)| v),
        _ => None,
    }
}

fn extension_status(target: &str) -> &'static str {
    if let Some(flow_id) = target.strip_prefix("flow://") {
        return if event_script::flows::get_flow(flow_id).is_some() {
            "known"
        } else {
            "unknown"
        };
    }
    if crate::graphs::graph_location(target).is_none() {
        "unknown"
    } else if crate::hot_deployment::is_private_subgraph(target) {
        "private"
    } else {
        "known"
    }
}

/// Java `UndeployGraphSet`: `POST /api/graph-set/undeploy/{graph_id}` (RFC-0017) - the set named
/// by its main graph leaves the registry in one swap, its record deleted first and then its files.
pub async fn undeploy_graph_set(event: EventEnvelope) -> Result<EventEnvelope, AppError> {
    let (path_parameters, _, _) = request_view(&event);
    let Some(graph_id) = path_parameters
        .get("graph_id")
        .filter(|id| !id.trim().is_empty())
    else {
        return Err(invalid("Missing path parameter: graph_id"));
    };
    let set_name = graph_id.trim().to_string();
    let removed = blocking(move || crate::hot_deployment::undeploy(&set_name)).await?;
    Ok(EventEnvelope::new()
        .set_header("Content-Type", "application/json")
        .set_raw_body(Value::Map(vec![
            (Value::from("set"), Value::from(removed.set.as_str())),
            (
                Value::from("version"),
                Value::from(removed.version.as_str()),
            ),
            (Value::from("sha256"), Value::from(removed.sha256.as_str())),
            (Value::from("graphs"), string_list(&removed.graphs)),
            (Value::from("undeployed"), Value::from(true)),
        ])))
}

/// Java `ListDeployedGraphSets`: `GET /api/graph-set/deployed` (RFC-0017) - the folder's records
/// with a status per set, each reconciled first. With a deployment store (RFC-0021) the rows are
/// the store's records and the answer names the store; 503 with the reason when hot deployment is
/// off for this run or the store cannot be reached.
pub async fn list_deployed_graph_sets() -> Result<EventEnvelope, AppError> {
    let sets: Vec<Value> = blocking(crate::hot_deployment::list)
        .await?
        .into_iter()
        .map(|status| {
            Value::Map(vec![
                (Value::from("set"), Value::from(status.set.as_str())),
                (Value::from("version"), Value::from(status.version.as_str())),
                (Value::from("sha256"), Value::from(status.sha256.as_str())),
                (
                    Value::from("deployed_at"),
                    Value::from(status.deployed_at.as_str()),
                ),
                (Value::from("graphs"), string_list(&status.graphs)),
                (Value::from("status"), Value::from(status.status.as_str())),
            ])
        })
        .collect();
    let mut answer = vec![(
        Value::from("location"),
        Value::from(crate::hot_deployment::location().as_str()),
    )];
    if let Some(store) = crate::hot_deployment::store_description() {
        // the durable copy is a store, and the folder above is this instance's working copy
        answer.push((Value::from("store"), Value::from(store.as_str())));
    }
    answer.push((Value::from("sets"), Value::Array(sets)));
    Ok(EventEnvelope::new()
        .set_header("Content-Type", "application/json")
        .set_raw_body(Value::Map(answer)))
}

/// Java `SyncGraphSets`: `POST /api/graph-set/sync` (RFC-0021) - the administrator's command for
/// an engine whose hot-deployed sets are held in a deployment store. A request through a gateway
/// reaches one instance, so this instance announces `sync` through the store and every instance of
/// the application, this one included, makes itself equal to the store: it loads every set it
/// lacks or runs at another digest, and it removes every hot-deployed set the store holds no
/// record of. The list entry shows what a sync enforces, so read it first. The answer is this
/// instance's own result.
pub async fn sync_graph_sets() -> Result<EventEnvelope, AppError> {
    let pass = blocking(crate::hot_deployment::sync).await?;
    let refused: Vec<(Value, Value)> = pass
        .refused
        .iter()
        .map(|(set, reason)| (Value::from(set.as_str()), Value::from(reason.as_str())))
        .collect();
    let store = crate::hot_deployment::store_description().unwrap_or_default();
    Ok(EventEnvelope::new()
        .set_header("Content-Type", "application/json")
        .set_raw_body(Value::Map(vec![
            (Value::from("store"), Value::from(store.as_str())),
            (Value::from("loaded"), string_list(&pass.loaded)),
            (Value::from("replaced"), string_list(&pass.replaced)),
            (Value::from("removed"), string_list(&pass.removed)),
            (Value::from("refused"), Value::Map(refused)),
        ])))
}

/// Hot deployment reads and writes files, and with a deployment store it calls the store: the work
/// runs on the runtime's blocking pool, so a worker of the runtime never waits for it (*Rust
/// port*: the Java functions block a virtual thread).
async fn blocking<T, F>(work: F) -> Result<T, AppError>
where
    T: Send + 'static,
    F: FnOnce() -> Result<T, AppError> + Send + 'static,
{
    tokio::task::spawn_blocking(work).await.unwrap_or_else(|e| {
        Err(AppError::new(
            500,
            format!("hot deployment did not complete - {e}"),
        ))
    })
}

/// A request header of the REST request (`headers`), by case-insensitive name.
fn request_header(event: &EventEnvelope, name: &str) -> Option<String> {
    let Value::Map(entries) = event.body() else {
        return None;
    };
    let headers = entries
        .iter()
        .find(|(k, _)| k.as_str() == Some("headers"))
        .map(|(_, v)| v)?;
    let Value::Map(headers) = headers else {
        return None;
    };
    headers
        .iter()
        .find(|(k, _)| {
            k.as_str()
                .map(|s| s.eq_ignore_ascii_case(name))
                .unwrap_or(false)
        })
        .map(|(_, v)| display(v))
}

/// True when the REST request arrived over HTTPS (`https`).
fn request_https(event: &EventEnvelope) -> bool {
    let Value::Map(entries) = event.body() else {
        return false;
    };
    entries
        .iter()
        .find(|(k, _)| k.as_str() == Some("https"))
        .map(|(_, v)| matches!(v, Value::Boolean(true)))
        .unwrap_or(false)
}

/// A query parameter of the REST request (`parameters.query`), the first value
/// when the parameter repeats.
fn query_parameter(event: &EventEnvelope, name: &str) -> Option<String> {
    let Value::Map(entries) = event.body() else {
        return None;
    };
    let parameters = entries
        .iter()
        .find(|(k, _)| k.as_str() == Some("parameters"))
        .map(|(_, v)| v)?;
    let Value::Map(parameters) = parameters else {
        return None;
    };
    let query = parameters
        .iter()
        .find(|(k, _)| k.as_str() == Some("query"))
        .map(|(_, v)| v)?;
    let Value::Map(query) = query else {
        return None;
    };
    let value = query
        .iter()
        .find(|(k, _)| k.as_str() == Some(name))
        .map(|(_, v)| v)?;
    match value {
        Value::Array(items) => items.first().map(display),
        other => Some(display(other)),
    }
}

/// Java `UploadMockContent` (`upload.mock.content`): mock data into a live
/// graph instance. The `namespace` query parameter selects the target: `body`
/// (the default) takes a JSON map or list as `input.body`; `header` takes a JSON
/// object of text values as `input.header`, processed as a real request's headers
/// are (see `commands::load_mock_headers`), so a dry run can supply the headers a
/// graph reads; `model` takes a JSON object whose keys name model variables, for
/// the state a request's edge would have set. Each namespace travels like a
/// command to every member of a collaborative session.
pub async fn upload_mock_content(
    platform: &Platform,
    event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    let (path_parameters, body, _) = request_view(&event);
    let Some(id) = path_parameters.get("id") else {
        return Err(invalid("Missing path parameter: id"));
    };
    let namespace = query_parameter(&event, "namespace")
        .filter(|v| !v.trim().is_empty())
        .unwrap_or_else(|| "body".to_string());
    match namespace.as_str() {
        "header" => check_mock_headers(&body)?,
        "model" => check_mock_model_variables(&body)?,
        "body" => {
            if !matches!(body, Value::Map(_) | Value::Array(_)) {
                return Err(invalid(
                    "Input is not a valid JSON payload that represents a Map or List",
                ));
            }
        }
        other => {
            return Err(invalid(format!(
                "Unknown mock namespace '{other}' - use body, header or model"
            )));
        }
    }
    if commands::upload_content(platform, id, body, &namespace).await {
        Ok(mock_upload_ok(&namespace))
    } else {
        Err(invalid(format!("Session {id} is expired or invalid")))
    }
}

/// Mock headers are a JSON object of text values whose names are distinct without
/// case, because a request's header names are case-insensitive and the engine
/// stores them in lower case (Java `UploadMockContent.checkHeaders`).
fn check_mock_headers(body: &Value) -> Result<(), AppError> {
    let entries = match body {
        Value::Map(entries) if entries.iter().all(|(_, v)| matches!(v, Value::String(_))) => {
            entries
        }
        _ => {
            return Err(invalid(
                "Mock headers must be a JSON object with text values",
            ))
        }
    };
    let mut names = std::collections::HashSet::new();
    for (name, _) in entries {
        let lower = display(name).to_lowercase();
        if !names.insert(lower.clone()) {
            return Err(invalid(format!(
                "Duplicate mock header '{lower}' - header names are case-insensitive"
            )));
        }
    }
    Ok(())
}

/// Mock model variables are a JSON object: each key is a model path without the
/// `model.` prefix, in the dot-bracket syntax of the state machine, and each value
/// is not null (Java `UploadMockContent.checkModelVariables`). An empty segment is
/// named here because a name of dots alone must never address the whole model.
fn check_mock_model_variables(body: &Value) -> Result<(), AppError> {
    let Value::Map(entries) = body else {
        return Err(invalid("Mock model variables must be a JSON object"));
    };
    let mut syntax = event_script::mlm::MultiLevelMap::new();
    for (key, value) in entries {
        let name = display(key);
        if name.trim().is_empty()
            || name.starts_with('.')
            || name.ends_with('.')
            || name.contains("..")
        {
            return Err(invalid(format!(
                "Invalid mock model variable '{name}' - empty path segment"
            )));
        }
        if value.is_nil() {
            return Err(invalid(format!(
                "Mock model variable '{name}' has no value"
            )));
        }
        syntax
            .set_element(&format!("model.{name}"), Value::Nil)
            .map_err(|e| invalid(format!("Invalid mock model variable '{name}' - {e}")))?;
    }
    Ok(())
}

/// Java `ImportGraphContent` (`import.graph.content`): a graph model from a file
/// (the Playground's "Import Graph" button or a file dropped on the graph view)
/// becomes the session's draft. Nodes mandatory, connections optional, no other
/// section; the model travels like a command to every member of the session.
pub async fn import_graph_content(
    platform: &Platform,
    event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    let (path_parameters, body, _) = request_view(&event);
    let Some(id) = path_parameters.get("id") else {
        return Err(invalid("Missing path parameter: id"));
    };
    commands::validate_graph_model(&body).map_err(invalid)?;
    if commands::import_content(platform, id, body).await {
        Ok(EventEnvelope::new()
            .set_header("Content-Type", "application/json")
            .set_raw_body(Value::Map(vec![
                (
                    Value::from("message"),
                    Value::from("Graph model imported as draft"),
                ),
                (Value::from("type"), Value::from("import")),
            ])))
    } else {
        Err(AppError::new(404, format!("No active session for id {id}")))
    }
}

/// Java `UploadJsonContent` (`upload.json.content`): JSON text into a
/// JSON-Path playground session.
pub async fn upload_json_content(
    platform: &Platform,
    event: EventEnvelope,
) -> Result<EventEnvelope, AppError> {
    let (path_parameters, body, _) = request_view(&event);
    let Some(id) = path_parameters.get("id") else {
        return Err(invalid("Missing path parameter: id"));
    };
    if !matches!(body, Value::Map(_) | Value::Array(_)) {
        return Err(invalid(
            "Input is not a valid JSON/XML text that represents a Map or List",
        ));
    }
    let text = to_json_string(&body);
    if crate::ws_ui::upload_content(platform, id, &text).await {
        Ok(upload_ok())
    } else {
        Err(invalid(format!("Session {id} is expired or invalid")))
    }
}

fn upload_ok() -> EventEnvelope {
    EventEnvelope::new()
        .set_header("Content-Type", "application/json")
        .set_raw_body(Value::Map(vec![
            (Value::from("message"), Value::from("Content uploaded")),
            (Value::from("type"), Value::from("upload")),
        ]))
}

/// The mock upload's reply names the namespace it loaded (Java `UploadMockContent`).
fn mock_upload_ok(namespace: &str) -> EventEnvelope {
    EventEnvelope::new()
        .set_header("Content-Type", "application/json")
        .set_raw_body(Value::Map(vec![
            (Value::from("message"), Value::from("Content uploaded")),
            (Value::from("type"), Value::from("upload")),
            (Value::from("namespace"), Value::from(namespace)),
        ]))
}

/// Java `GetGraphOpenApi` (`get.graph.openapi`): the OpenAPI 3.0 document of a graph on
/// demand (RFC-0007, WP1), dev-mode like the other Playground services:
/// `GET /api/openapi/{graph_id}` for a deployed graph and
/// `GET /api/openapi/session/{sessionId}` for a session's draft. A YAML attachment by
/// default; `?format=json` answers JSON inline; `?view=contract` answers the derived
/// contract - the merged schemas with their evidence - as JSON. Derived from the model each
/// time and never stored.
pub async fn get_graph_openapi(event: EventEnvelope) -> Result<EventEnvelope, AppError> {
    let (path_parameters, _, _) = request_view(&event);
    let (id, model, version) = if let Some(graph_id) = path_parameters.get("graph_id") {
        let model = crate::graphs::get_graph(graph_id)
            .filter(|_| !crate::hot_deployment::is_private_subgraph(graph_id));
        let Some(model) = model else {
            // 404, or 503 while this instance has not yet read its deployment store (RFC-0021)
            return Err(crate::graphs::not_found(format!(
                "Graph model '{graph_id}' not found"
            )));
        };
        let json = to_json(&model).ok_or_else(|| invalid("Graph model is not JSON"))?;
        let version = crate::graphs::graph_set(graph_id)
            .filter(|set| !set.version.is_empty())
            .map(|set| set.version)
            .unwrap_or_else(app_version);
        (graph_id.clone(), json, version)
    } else if let Some(session_id) = path_parameters.get("sessionId") {
        let Some(draft) = commands::download_graph(session_id) else {
            return Err(AppError::new(
                404,
                format!("Session '{session_id}' does not exist"),
            ));
        };
        let json = to_json(&draft).ok_or_else(|| invalid("Draft graph is not JSON"))?;
        (draft_name(&json), json, app_version())
    } else {
        return Err(invalid("Missing path parameter: graph_id or sessionId"));
    };
    let contract = GraphContract::derive(&id, &model, &|other| {
        crate::graphs::get_graph(other).and_then(|m| to_json(&m))
    });
    let view = query_parameter(&event, "view")
        .filter(|v| !v.trim().is_empty())
        .map(|v| v.trim().to_lowercase())
        .unwrap_or_else(|| "document".to_string());
    if view == "contract" {
        return Ok(json_reply(contract.to_view()));
    }
    if view != "document" {
        return Err(invalid(format!(
            "Unknown view '{view}' - use document or contract"
        )));
    }
    let server = server_url(&event);
    let document = openapi::document(&contract, &version, server.as_deref());
    let format = query_parameter(&event, "format")
        .filter(|v| !v.trim().is_empty())
        .map(|v| v.trim().to_lowercase())
        .unwrap_or_else(|| "yaml".to_string());
    if format == "json" {
        return Ok(json_reply(document));
    }
    if format != "yaml" {
        return Err(invalid(format!(
            "Unknown format '{format}' - use yaml or json"
        )));
    }
    let yaml = openapi::to_yaml(&document).map_err(invalid)?;
    Ok(EventEnvelope::new()
        .set_header("Content-Type", "application/yaml; charset=utf-8")
        .set_header(
            "Content-Disposition",
            &format!("attachment; filename=\"{}.yaml\"", file_name_of(&id)),
        )
        .set_raw_body(Value::from(yaml.as_str())))
}

fn json_reply(value: Value) -> EventEnvelope {
    EventEnvelope::new()
        .set_header("Content-Type", "application/json")
        .set_raw_body(value)
}

fn app_version() -> String {
    AppConfigReader::get_instance()
        .get_property("info.app.version")
        .filter(|v| !v.trim().is_empty())
        .unwrap_or_else(|| "1.0.0".to_string())
}

/// The server that answers, so a downloaded document points back at the engine that generated it.
fn server_url(event: &EventEnvelope) -> Option<String> {
    let host = request_header(event, "host")?;
    if host.trim().is_empty() {
        return None;
    }
    let scheme = if request_https(event) {
        "https"
    } else {
        "http"
    };
    Some(format!("{scheme}://{}", host.trim()))
}

/// The file name that a document is offered under: the graph's name by the rule for a graph id.
/// Letters, digits, `_` and `-` are kept and every other run of characters becomes one hyphen. A
/// deployed graph's id is unchanged. A draft's name is free text that a member of the session
/// typed, so it cannot end the header's quoted file name early, choose the file's extension or
/// carry a path. Java parity: `GetGraphOpenApi.fileNameOf`.
fn file_name_of(name: &str) -> String {
    let mut kept = String::with_capacity(name.len());
    let mut in_run = false;
    for c in name.trim().chars() {
        if c.is_ascii_alphanumeric() || c == '_' || c == '-' {
            kept.push(c);
            in_run = false;
        } else if !in_run {
            kept.push('-');
            in_run = true;
        }
    }
    let trimmed = kept.trim_matches('-');
    if trimmed.is_empty() {
        DRAFT.to_string()
    } else {
        trimmed.to_string()
    }
}

/// The name of a draft without one, and of a draft whose name holds nothing the rule keeps.
const DRAFT: &str = "draft";

/// A draft is named after its root node's name, as the download and the export are; else "draft".
fn draft_name(model: &serde_json::Value) -> String {
    model
        .get("nodes")
        .and_then(|n| n.as_array())
        .and_then(|nodes| {
            nodes
                .iter()
                .find(|n| n.get("alias").and_then(|a| a.as_str()) == Some("root"))
        })
        .and_then(|root| root.get("properties"))
        .and_then(|p| p.get("name"))
        .and_then(|n| n.as_str())
        .map(str::trim)
        .filter(|n| !n.is_empty())
        .map(str::to_string)
        .unwrap_or_else(|| DRAFT.to_string())
}

/// Java `DescribeGraph` (`show.graph.model`): read a draft graph from the
/// Playground temp folder. The `{sequence}` path parameter is deliberately
/// NOT part of the resource identity: it is an artificial counter minted per
/// describe/export reply to defeat browser caching of this URL — the draft
/// file alone decides.
pub async fn show_graph_model(event: EventEnvelope) -> Result<EventEnvelope, AppError> {
    let (path_parameters, _, _) = request_view(&event);
    let Some(filename) = path_parameters.get("graph_id") else {
        return Err(invalid("Missing path parameter 'graph_id'"));
    };
    let file = commands::temp_dir().join(format!("{filename}.json"));
    if !file.exists() {
        // a nonexistent (or expired) draft answers 404 as if it does not
        // exist - the deployed-graph "compiled or 404" precedent (Java parity)
        return Err(AppError::new(
            404,
            format!("Draft graph '{filename}' does not exist"),
        ));
    }
    let text = std::fs::read_to_string(&file).map_err(|e| invalid(e.to_string()))?;
    let parsed: serde_json::Value =
        serde_json::from_str(&text).map_err(|e| invalid(e.to_string()))?;
    Ok(EventEnvelope::new()
        .set_header("Content-Type", "application/json")
        .set_raw_body(from_json(&parsed)))
}

/// Java `GetLiveGraph` (`get.live.graph`): export a live session's draft.
pub async fn get_live_graph(event: EventEnvelope) -> Result<EventEnvelope, AppError> {
    let (path_parameters, _, _) = request_view(&event);
    let Some(id) = path_parameters.get("id") else {
        return Err(invalid("Missing path parameter: id"));
    };
    match commands::download_graph(id) {
        Some(graph) => Ok(EventEnvelope::new()
            .set_header("Content-Type", "application/json")
            .set_raw_body(graph)),
        None => Err(AppError::new(404, format!("No active session for id {id}"))),
    }
}

/// Java `InspectStateMachine` (`inspect.state.machine`): read a key from a
/// live instance's state machine.
pub async fn inspect_state_machine(event: EventEnvelope) -> Result<EventEnvelope, AppError> {
    let (path_parameters, _, _) = request_view(&event);
    let (Some(id), Some(key)) = (path_parameters.get("id"), path_parameters.get("key")) else {
        return Err(invalid("Missing path parameter: id or key"));
    };
    // Wrap the resolved value in `{inspect, outcome}` — the same envelope the
    // `inspect {key}` console command emits (Java/Rust `GraphCommandService`).
    // Because it is always a Map, a scalar / primitive / Map / List all
    // serialize as clean JSON (no bare-scalar content-type ambiguity), and the
    // shape matches the command exactly. The composite key resolves through the
    // MultiLevelMap in `download_content`; 404 only when it resolves to nothing.
    match commands::download_content(id, key) {
        Some(outcome) => Ok(EventEnvelope::new()
            .set_header("Content-Type", "application/json")
            .set_raw_body(Value::Map(vec![
                (Value::from("inspect"), Value::from(key.as_str())),
                (Value::from("outcome"), outcome),
            ]))),
        None => Err(AppError::new(404, "Not found")),
    }
}

/// Java `PackGraphSet` (`pack.graph.set`): `POST /api/graph-set/pack` packs graph
/// models into a graph set on the engine (ADR-0027), so the Playground's
/// "Graph set packaging" panel never carries a packager of its own. The body is a
/// JSON object, `{"manifest": {"set": "<name>", ...}, "graphs": {"<graph-id>":
/// <model>, ...}}`: the manifest field `set` names the set and its file, every
/// other manifest field is caller text (`format` and `format_version` are
/// written by the packager), and each graph is a model as a file holds it.
/// Every model passes the import validation and then the deployment gate's
/// checks, as the graph packager's pack command does, and the set is refused
/// with every reason when any rule fails. The answer is the package as a
/// download named `<set>.pack` - the same bytes for the same graphs and
/// fields, wherever they are packed.
pub async fn pack_graph_set(event: EventEnvelope) -> Result<EventEnvelope, AppError> {
    const NOT_PACKED: &str = "Set not packed - ";
    let (_, body, _) = request_view(&event);
    let Value::Map(entries) = &body else {
        return Err(invalid(format!(
            "{NOT_PACKED}the request body is a JSON object with 'manifest' and 'graphs'"
        )));
    };
    let section = |key: &str| {
        entries
            .iter()
            .find(|(k, _)| k.as_str() == Some(key))
            .map(|(_, v)| v)
    };
    let mut fields = manifest_fields(section("manifest"))
        .map_err(|reason| invalid(format!("{NOT_PACKED}{reason}")))?;
    let set_name = match fields.iter().position(|(k, _)| k == graph_set::SET) {
        Some(i) => fields.remove(i).1,
        None => String::new(),
    };
    if set_name.trim().is_empty() {
        return Err(invalid(format!(
            "{NOT_PACKED}manifest field 'set' is required - it names the set and its file"
        )));
    }
    let graphs = graph_models(section("graphs"))
        .map_err(|reason| invalid(format!("{NOT_PACKED}{reason}")))?;
    let bytes = graph_set::pack(&set_name, &fields, &graphs)
        .map_err(|e| invalid(format!("{NOT_PACKED}{e}")))?;
    Ok(EventEnvelope::new()
        .set_header("Content-Type", "application/octet-stream")
        .set_header(
            "Content-Disposition",
            &format!(
                "attachment; filename=\"{set_name}{}\"",
                graph_set::EXTENSION
            ),
        )
        .set_raw_body(Value::Binary(bytes)))
}

/// The caller's manifest fields as text, in the order given (Java `PackGraphSet.manifestFields`).
fn manifest_fields(manifest: Option<&Value>) -> Result<Vec<(String, String)>, String> {
    let mut fields = Vec::new();
    match manifest {
        None | Some(Value::Nil) => {}
        Some(Value::Map(entries)) => {
            for (key, value) in entries {
                let key = display(key);
                match value {
                    Value::Nil | Value::Map(_) | Value::Array(_) => {
                        return Err(format!("manifest field '{key}' - a value is text"));
                    }
                    other => fields.push((key, display(other))),
                }
            }
        }
        Some(_) => return Err("'manifest' is a JSON object of text fields".to_string()),
    }
    Ok(fields)
}

/// The graph models keyed by id, each past the import validation, every
/// failure reported (Java `PackGraphSet.graphModels`).
fn graph_models(graphs: Option<&Value>) -> Result<BTreeMap<String, Value>, String> {
    let Some(Value::Map(entries)) = graphs else {
        return Err(
            "'graphs' is a JSON object keyed by graph id, each value a graph model".to_string(),
        );
    };
    let mut reasons = Vec::new();
    let mut models = BTreeMap::new();
    for (key, model) in entries {
        let id = display(key);
        match commands::validate_graph_model(model) {
            Ok(()) => {
                models.insert(id, crate::model_gate::without_null_properties(model));
            }
            Err(problem) => reasons.push(format!("{id}: {problem}")),
        }
    }
    if reasons.is_empty() {
        Ok(models)
    } else {
        Err(reasons.join("; "))
    }
}

/// Java `UnpackGraphSet` (`unpack.graph.set`): `POST /api/graph-set/unpack` reads
/// a graph set (ADR-0027): the body is the package, a .pack file sent as
/// application/octet-stream, and the answer is `{"manifest": {...}, "graphs":
/// {"<graph-id>": <model>, ...}}` - the manifest as the package holds it, the
/// packager's `format` and `format_version` included, and each graph as a
/// file holds it. The Playground's "Graph set packaging" panel inspects a dropped
/// package with it and imports one of its graphs as the draft through
/// `POST /api/graph/import/{id}`. Bytes that are not a canonical package, and
/// a set that breaks a rule - an entry not named `<graph-id>.json`, a root
/// name that differs from its graph id, a `graph_id` that names no graph -
/// are refused with the reason.
pub async fn unpack_graph_set(event: EventEnvelope) -> Result<EventEnvelope, AppError> {
    let (_, body, _) = request_view(&event);
    let Value::Binary(bytes) = &body else {
        return Err(invalid(
            "The request body is the graph set (.pack) to read, sent as application/octet-stream",
        ));
    };
    let contents = graph_set::read(bytes).map_err(|e| invalid(format!("Not a graph set - {e}")))?;
    let manifest: Vec<(Value, Value)> = contents
        .manifest
        .iter()
        .map(|(k, v)| (Value::from(k.as_str()), Value::from(v.as_str())))
        .collect();
    let graphs: Vec<(Value, Value)> = contents
        .graphs
        .into_iter()
        .map(|(id, model)| (Value::from(id), model))
        .collect();
    Ok(EventEnvelope::new()
        .set_header("Content-Type", "application/json")
        .set_raw_body(Value::Map(vec![
            (Value::from("manifest"), Value::Map(manifest)),
            (Value::from("graphs"), Value::Map(graphs)),
        ])))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn text<'a>(config: &'a Value, key: &str) -> &'a str {
        field(config, key).as_str().expect("text")
    }

    fn field<'a>(config: &'a Value, key: &str) -> &'a Value {
        config
            .as_map()
            .expect("a map")
            .iter()
            .find(|(k, _)| k.as_str() == Some(key))
            .map(|(_, v)| v)
            .unwrap_or_else(|| panic!("no key {key}"))
    }

    fn modules(config: &Value) -> Vec<&str> {
        field(config, "modules")
            .as_array()
            .expect("an array")
            .iter()
            .map(|module| module.as_str().expect("text"))
            .collect()
    }

    #[test]
    fn development_mode_offers_the_playground() {
        let config = ui_config(Some("dev"), Some("my-app"), None, None);
        assert_eq!(field(&config, "dev"), &Value::Boolean(true));
        assert_eq!(text(&config, "name"), "my-app");
        assert_eq!(text(&config, "panel_name"), "");
        assert_eq!(modules(&config), vec!["playground"]);
        let keys: Vec<&str> = config
            .as_map()
            .unwrap()
            .iter()
            .map(|(k, _)| k.as_str().unwrap())
            .collect();
        assert_eq!(keys, vec!["dev", "name", "panel_name", "modules"]);
    }

    #[test]
    fn any_other_mode_or_none_offers_nothing() {
        for env in [
            None,
            Some(""),
            Some("prod"),
            Some("DEV"),
            Some("dev "),
            Some("development"),
            Some("test"),
        ] {
            let config = ui_config(env, Some("my-app"), Some("My Awesome Dev Dashboard"), None);
            assert_eq!(field(&config, "dev"), &Value::Boolean(false), "{env:?}");
            assert_eq!(text(&config, "name"), "my-app");
            assert_eq!(text(&config, "panel_name"), "", "{env:?}");
            assert!(modules(&config).is_empty(), "{env:?}");
        }
    }

    #[test]
    fn the_panel_name_is_reported_trimmed_in_development_mode_alone() {
        let named = ui_config(
            Some("dev"),
            Some("my-app"),
            Some("  Tom & Jerry's \"<Dev>\" Board \t"),
            None,
        );
        assert_eq!(text(&named, "panel_name"), "Tom & Jerry's \"<Dev>\" Board");
        let blank = ui_config(Some("dev"), Some("my-app"), Some(" \t "), None);
        assert_eq!(text(&blank, "panel_name"), "");
        let production = ui_config(Some("prod"), Some("my-app"), Some("Ops Board"), None);
        assert_eq!(text(&production, "panel_name"), "");
    }

    #[test]
    fn the_inbox_is_on_offer_in_every_mode_when_its_switch_is_on() {
        let on = |env| ui_config(env, Some("my-app"), None, Some("true"));
        assert_eq!(modules(&on(Some("dev"))), vec!["playground", "inbox"]);
        assert_eq!(modules(&on(Some("prod"))), vec!["inbox"]);
        assert_eq!(
            modules(&ui_config(None, Some("my-app"), None, Some("TRUE"))),
            vec!["inbox"]
        );
        // the switch is read as the condition that registers the relay reads it: true and
        // nothing else
        for value in [
            None,
            Some(""),
            Some("false"),
            Some("yes"),
            Some("1"),
            Some("on"),
            Some(" true"),
        ] {
            let production = ui_config(Some("prod"), Some("my-app"), None, value);
            assert!(
                modules(&production).is_empty(),
                "inbox.ui.enabled={value:?}"
            );
            let development = ui_config(Some("dev"), Some("my-app"), None, value);
            assert_eq!(
                modules(&development),
                vec!["playground"],
                "inbox.ui.enabled={value:?}"
            );
        }
        // the inbox changes nothing else of the answer
        let config = ui_config(
            Some("prod"),
            Some("my-app"),
            Some("Ops Board"),
            Some("true"),
        );
        assert_eq!(field(&config, "dev"), &Value::Boolean(false));
        assert_eq!(text(&config, "name"), "my-app");
        assert_eq!(text(&config, "panel_name"), "");
    }

    #[test]
    fn an_application_without_a_name_reports_an_empty_one() {
        assert_eq!(text(&ui_config(Some("dev"), None, None, None), "name"), "");
        assert_eq!(
            text(
                &ui_config(Some("dev"), Some("  my-app "), None, None),
                "name"
            ),
            "my-app"
        );
    }
}
