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

//! Rust port of the Java `PostOffice` (`org.platformlambda.core.system.PostOffice`)
//! — the inter-function messaging client.
//!
//! Two core patterns: [`send`](PostOffice::send) (fire-and-forget) and
//! [`request`](PostOffice::request) (RPC). RPC works exactly like Java's
//! `TemporaryInbox` design (see [`crate::inbox`]): the request carries
//! `reply_to = temporary.inbox` — the ONE reserved reply-listener route —
//! plus a unique correlation id keyed into a pending-request registry; the
//! reply routes to that service like any other event and completes the
//! caller's oneshot; the caller awaits with a timeout (→ status **408** on
//! expiry). No per-request route or prefix is claimed, so the `inbox.*`
//! namespace belongs to applications.

use std::collections::HashMap;
use std::time::Duration;

use crate::automation::event_api;
use crate::envelope::EventEnvelope;
use crate::function::AppError;
use crate::platform::Platform;
use crate::trace;

/// Engine-managed envelope tag carrying the business correlation-id across
/// touch points and Event-over-HTTP hops (Java `EventEmitter.BUSINESS_CID_TAG`).
/// Metadata is never transported as envelope headers — the worker injects the
/// `my_correlation_id` key into the function's input header copy from this
/// tag at delivery.
pub const BUSINESS_CID_TAG: &str = "my_cid";

/// Engine-managed envelope tag marking an RPC request (Java
/// `EventEmitter.RPC`): the worker suppresses its own telemetry record for a
/// delivered RPC-served execution — the caller's `round_trip` record is THE
/// record for the span. The reply address is just routing.
pub(crate) const RPC_TAG: &str = "rpc";

/// Stamp the current trace context onto an outbound event — the mirror of
/// Java `PostOffice.touch()`: trace id and path are filled **only when the
/// event has none of its own** (an explicitly supplied trace identity always
/// wins — F8 parity fix, 2026-07-21); the span id is stamped unconditionally
/// so the receiver knows its parent span — except inside a zero-traced hop,
/// which owns no span (Java: no live TraceInfo there); `from` and the
/// business correlation-id follow the request when absent.
/// No-op outside a trace bracket. Crate-visible so the programmatic
/// Event-over-HTTP client stamps the wire envelope the same way (Java's
/// trace-aware `po.request(..., endpoint, rpc)` touches the event first).
pub(crate) fn apply_current_trace(mut event: EventEnvelope) -> EventEnvelope {
    let snapshot = trace::with_current(|state| {
        (
            state.route.clone(),
            state.trace_id.clone(),
            state.trace_path.clone(),
            state.span_id.clone(),
            state.cid.clone(),
            state.zero_traced,
        )
    });
    if let Some((route, trace_id, trace_path, span_id, cid, zero_traced)) = snapshot {
        // Java touch(): each trace field fills independently, if-absent
        let effective_id = event.trace_id().unwrap_or(&trace_id).to_string();
        let effective_path = event.trace_path().unwrap_or(&trace_path).to_string();
        event = event.set_trace(&effective_id, &effective_path);
        if !zero_traced {
            event = event.set_span_id(&span_id);
        }
        if event.from().is_none() {
            event = event.set_from(&route);
        }
        // the business correlation-id rides an engine-managed envelope tag —
        // never an envelope header or the cid slot (which stays free for
        // internal correlation); the receiving worker injects it into the
        // function's input header copy at delivery (Java touch() parity)
        if event.tag(BUSINESS_CID_TAG).is_none() {
            if let Some(cid) = cid {
                event = event.add_tag(BUSINESS_CID_TAG, &cid);
            }
        }
    }
    event
}

/// Pending scheduled deliveries (Java `EventEmitter` future events): timer id
/// → abort handle. Entries remove themselves on firing.
fn scheduled_events(
) -> &'static std::sync::Mutex<std::collections::HashMap<String, tokio::task::AbortHandle>> {
    static TIMERS: std::sync::OnceLock<
        std::sync::Mutex<std::collections::HashMap<String, tokio::task::AbortHandle>>,
    > = std::sync::OnceLock::new();
    TIMERS.get_or_init(|| std::sync::Mutex::new(std::collections::HashMap::new()))
}

/// The messaging client. Cheap to clone; holds a handle to the [`Platform`].
#[derive(Clone)]
pub struct PostOffice {
    platform: Platform,
}

impl PostOffice {
    pub fn new(platform: &Platform) -> Self {
        PostOffice {
            platform: platform.clone(),
        }
    }

    /// Fire-and-forget delivery to `event.to` (Java `po.send`).
    /// Errors: 400 when `to` is missing, 404 when the route is not registered.
    /// Awaits when the route's bounded manager mailbox is full — reactive
    /// back-pressure, not drops.
    ///
    /// When called from inside a traced function, the platform propagates the
    /// trace automatically: the outbound event carries the current trace
    /// id/path, this function's span id (the receiver's parent span), the
    /// sender route, and the business correlation-id when the event has none.
    ///
    /// A route declared in `yaml.event.over.http` forwards transparently to
    /// the peer's `/api/event` instead of the local bus (Java
    /// `EventEmitter.send` declarative hook) — user code cannot tell a remote
    /// route from a local one. The `x-event-api` envelope header marks an
    /// event that already crossed the wire, so it is never re-forwarded.
    pub async fn send(&self, event: EventEnvelope) -> Result<(), AppError> {
        self.dispatch(apply_current_trace(event)).await
    }

    /// Send WITHOUT stamping the current trace, for a high-volume message that
    /// must not open a span per message: a stream's data segments (a stream is
    /// traced at its head and its tail, never per token) and progress events
    /// (a graph run's events to its caller, and the agent loop's `llm.run`
    /// events to its caller's return route). One
    /// span per message would flood a tracing backend. Same routing as
    /// [`send`](Self::send) — a mapped route still forwards over Event-over-HTTP.
    pub async fn send_untraced(&self, event: EventEnvelope) -> Result<(), AppError> {
        self.dispatch(event).await
    }

    async fn dispatch(&self, event: EventEnvelope) -> Result<(), AppError> {
        let Some(route) = event.to().map(str::to_string) else {
            return Err(AppError::new(400, "Missing routing path ('to')"));
        };
        if event.header(event_api::X_EVENT_API).is_none() {
            if let Some(entry) = event_api::get_event_http_target(&route) {
                return event_api::send_with_event_http(&self.platform, event, &route, entry);
            }
        }
        self.platform.deliver(&route, event).await
    }

    /// Schedule a future one-time delivery (Java `po.sendLater(event, time)`):
    /// the event is sent after `delay`; the returned timer id cancels it via
    /// [`cancel_future_event`](Self::cancel_future_event). The timer rides an
    /// abortable tokio task (map-don't-mirror; increment E-3 — built for the
    /// event-script flow TTL watcher).
    pub fn send_later(&self, event: EventEnvelope, delay: std::time::Duration) -> String {
        // capture the sender/trace/correlation context NOW (Java sendLater
        // wraps the event in touch() before the timer) — the spawned timer
        // task does not inherit the task-local trace bracket (F7 parity fix)
        let event = apply_current_trace(event);
        let timer_id = uuid::Uuid::new_v4().simple().to_string();
        let platform = self.platform.clone();
        let id_for_task = timer_id.clone();
        let handle = tokio::spawn(async move {
            tokio::time::sleep(delay).await;
            scheduled_events()
                .lock()
                .expect("timer registry")
                .remove(&id_for_task);
            if let Some(route) = event.to().map(str::to_string) {
                // deliver through send() so a scheduled event honors the
                // declarative Event-over-HTTP hook exactly like a direct one
                // (the timer task has no trace bracket, so the trace context
                // captured above at schedule time is untouched)
                if let Err(e) = PostOffice::new(&platform).send(event).await {
                    log::warn!(
                        "Unable to deliver scheduled event to {route} - {}",
                        e.message()
                    );
                }
            }
        });
        scheduled_events()
            .lock()
            .expect("timer registry")
            .insert(timer_id.clone(), handle.abort_handle());
        timer_id
    }

    /// Cancel a scheduled delivery (Java `po.cancelFutureEvent(id)`).
    /// Returns whether the timer was still pending.
    pub fn cancel_future_event(&self, timer_id: &str) -> bool {
        match scheduled_events()
            .lock()
            .expect("timer registry")
            .remove(timer_id)
        {
            Some(handle) => {
                handle.abort();
                true
            }
            None => false,
        }
    }

    // ---- trace-aware conveniences (Java PostOffice business APIs) ----

    /// The business correlation-id of the current traced request
    /// (Java `getMyCorrelationId`). `None` outside a trace or when the
    /// incoming event carried none.
    pub fn my_correlation_id(&self) -> Option<String> {
        trace::with_current(|state| state.cid.clone()).flatten()
    }

    /// The current trace id (Java `getTraceId` on the trace-aware PostOffice).
    pub fn my_trace_id(&self) -> Option<String> {
        trace::with_current(|state| state.trace_id.clone())
    }

    /// The current trace path.
    pub fn my_trace_path(&self) -> Option<String> {
        trace::with_current(|state| state.trace_path.clone())
    }

    /// The current hop's own span id (Java `getTrace().spanId`) — what a
    /// function stamps as the parent of the NEXT hop when it carries the
    /// trace context across a non-event boundary (e.g. a Kafka record's
    /// W3C `traceparent` header). `None` outside a trace or in a
    /// zero-traced hop, which owns no span.
    pub fn my_span_id(&self) -> Option<String> {
        trace::with_current(|state| {
            // a zero-traced hop mints no span into the chain (same guard as
            // the send path's unconditional span stamp)
            (!state.zero_traced).then(|| state.span_id.clone())
        })
        .flatten()
    }

    /// Attach business context to the **distributed-trace dataset** that flows
    /// to the telemetry sink (Java `annotateTrace`). Silent no-op outside a
    /// trace.
    pub fn annotate_trace(&self, key: &str, value: impl serde::Serialize) -> &Self {
        if let Ok(value) = serde_json::to_value(value) {
            trace::with_current_mut(|state| {
                state.annotations.insert(key.to_string(), value);
            });
        }
        self
    }

    /// Hand this function's answer to its worker as a future, and return. The
    /// worker takes its next event, and the caller is answered when the future
    /// ends - with its envelope, or with its error - as it would have been had
    /// the function returned that result itself: the answer carries the
    /// correlation id, this execution's span and annotations, and the time
    /// until the future ended. The record of a call that is no
    /// request-response is written at that moment too. The future runs inside
    /// this execution's trace, so what it sends and logs belongs to it.
    ///
    /// It is for a function that waits for something outside the engine, such
    /// as a broker's acknowledgement: `simple.kafka.notification` hands its
    /// record to the Kafka client and answers this way when the delivery is
    /// known. What is pending is then bounded by the function and no longer by
    /// its workers.
    ///
    /// The value that the function returns after this call is not sent. A
    /// function that returns an error is answered with that error at once, as
    /// any function is, and the future is dropped without being polled.
    ///
    /// The future comes back as the `Err` value when no worker can take it:
    /// outside a function's call - a direct call in a test, a task that the
    /// function spawned - and for a second future in one call. The caller then
    /// awaits it itself.
    pub fn answer_later<F>(&self, answer: F) -> Result<(), F>
    where
        F: std::future::Future<Output = Result<EventEnvelope, AppError>> + Send + 'static,
    {
        crate::answer_later::hand_over(answer)
    }

    /// Attach business context to the **application log** stream only (Java
    /// `updateContext`) — appears in the `context` block of every subsequent
    /// structured log line of this request. A `null` value removes the key.
    /// The reserved keys — the trace-context names in both spellings (`cid`,
    /// `traceId` / `trace_id`, `tracePath` / `trace_path`, `spanId` / `span_id`,
    /// `parentSpanId` / `parent_span_id`, `service`, `utc`, `timestamp`) — are
    /// rejected with a 400; outside a trace the call is a silent no-op. A key
    /// the template also emits never shadows the template: the template wins.
    pub fn update_context(&self, key: &str, value: impl serde::Serialize) -> Result<(), AppError> {
        if crate::trace::RESERVED_OUTPUT_KEYS.contains(&key) {
            return Err(AppError::new(
                400,
                format!("'{key}' is a reserved log context key"),
            ));
        }
        let value = serde_json::to_value(value)
            .map_err(|e| AppError::new(400, format!("unable to serialize context value: {e}")))?;
        trace::with_current_mut(|state| {
            if value.is_null() {
                state.custom_log_keys.remove(key);
            } else {
                state.custom_log_keys.insert(key.to_string(), value);
            }
        });
        Ok(())
    }

    /// RPC (Java `po.request(event, timeout)`): deliver the event and await the
    /// reply through a temporary inbox. Timeout → status **408**.
    ///
    /// A route declared in `yaml.event.over.http` forwards transparently as an
    /// Event-over-HTTP RPC and returns the peer's reply (Java
    /// `EventEmitter.asyncRequest`/`eRequest` declarative hook); the
    /// `x-event-api` recursion guard applies as in [`send`](Self::send).
    pub async fn request(
        &self,
        event: EventEnvelope,
        timeout: Duration,
    ) -> Result<EventEnvelope, AppError> {
        // propagate the trace context first, so a business correlation-id
        // riding the current trace wins over a minted one
        let event = apply_current_trace(event);
        if event.header(event_api::X_EVENT_API).is_none() {
            if let Some(entry) = event.to().and_then(event_api::get_event_http_target) {
                let forward = event.set_header(event_api::X_EVENT_API, "request");
                return event_api::event_over_http_with_headers(
                    self,
                    &entry.target,
                    forward,
                    timeout,
                    true,
                    &entry.headers,
                )
                .await;
            }
        }
        self.request_direct(event, timeout).await
    }

    /// The local inbox-based RPC without the declarative Event-over-HTTP hook
    /// — used by the framework's own internal calls (notably the HTTP client
    /// leg of an Event-over-HTTP forward, which must never consult the
    /// declarative registry itself).
    pub(crate) async fn request_direct(
        &self,
        event: EventEnvelope,
        timeout: Duration,
    ) -> Result<EventEnvelope, AppError> {
        // one pending entry in the correlation-id-keyed registry (Java
        // TemporaryInbox + InboxBase.getHolder): the reply routes to the
        // reserved temporary.inbox service like any other event — no
        // per-request route is created, so the inbox.* namespace stays free
        // for applications
        let (inbox_cid, rx) = crate::inbox::open();
        // the caller's original correlation id is restored on the reply
        // (Java AsyncInbox.originalCid)
        let original_cid = event.correlation_id().map(str::to_string);
        // the port's cid-slot convention: a direct caller's explicit
        // correlation id is business context — carry it on the engine tag so
        // the callee's injected my_correlation_id still matches, now that the
        // slot itself carries the inbox resolution id (an already-stamped tag
        // wins, e.g. from a traced bracket or the REST/flow engines)
        let mut event = event;
        if event.tag(BUSINESS_CID_TAG).is_none() {
            if let Some(cid) = &original_cid {
                event = event.add_tag(BUSINESS_CID_TAG, cid);
            }
        }
        // capture the RPC trace identity before the send consumes the event
        // (Java AsyncInbox constructor: to, from, traceId, tracePath, and the
        // caller's span riding the outbound request — the callee's parent)
        let rpc_trace = RpcTraceCapture::of(&event);
        let begin = std::time::Instant::now();
        let event = event
            .set_reply_to(crate::inbox::TEMPORARY_INBOX)
            .set_correlation_id(&inbox_cid)
            // the RPC marker (Java event.addTag(RPC, timeout)) — the worker
            // reads it to suppress its own record for a delivered RPC
            .add_tag(RPC_TAG, &timeout.as_millis().to_string());
        if let Err(e) = self.send(event).await {
            crate::inbox::close(&inbox_cid);
            return Err(e);
        }
        let outcome = tokio::time::timeout(timeout, rx).await;
        match outcome {
            Ok(Ok(response)) => {
                // the requester measures the full request/response cycle
                // (Java AsyncInbox.saveResponse: reply.setRoundTrip(diff)),
                // standardized to 3 decimal points like exec_time
                let diff = begin.elapsed().as_secs_f32() * 1000.0;
                let diff = (diff.max(0.0) * 1000.0).round() / 1000.0;
                let mut response = response.set_round_trip(diff);
                // restore the caller's correlation id (Java parity: the
                // inbox id was only the resolution key)
                if original_cid.is_some() {
                    response.set_cid_internal(original_cid);
                }
                // the reply's annotations belong to the trace record, never
                // to the caller (Java saveResponse: fold + clearAnnotations)
                let annotations = response.annotations().clone();
                let response = response.clear_annotations();
                self.record_rpc_trace(&rpc_trace, &response, annotations);
                Ok(response)
            }
            Ok(Err(_)) => Err(AppError::new(500, "Reply channel closed unexpectedly")),
            Err(_) => {
                crate::inbox::close(&inbox_cid);
                Err(AppError::new(
                    408,
                    // the Java engine's words (`FutureInbox`, `AsyncInbox`): a handler that
                    // reads the message meets one text on both engines
                    format!("Timeout for {} ms", timeout.as_millis()),
                ))
            }
        }
    }

    /// Emit the caller-side RPC trace record — the dataset carrying
    /// `round_trip` — to the `distributed.tracing` sink (Java
    /// `InboxBase.recordTrace`, invoked from `AsyncInbox.saveResponse`).
    /// For an RPC-served execution this is **the single record for the span**:
    /// the worker suppresses its own record when the reply reaches the caller
    /// (Java `WorkerHandler.sendTracingInfo` gate), so exec_time, round_trip,
    /// span lineage and the callee's annotations all report here, once.
    ///
    /// Emitted only for a **traced** RPC (the outbound event carried a trace
    /// id and path) whose target service is not in `skip.rpc.tracing`.
    /// Span lineage mirrors the Java fixes (commits `04e5618f` + `140640d8`):
    /// `parent_span_id` = the caller's span captured from the outbound
    /// request, unconditionally; `span_id` = the callee's own span carried on
    /// the reply, adopted **only from a direct responder** (the reply's `from`
    /// equals the requested route — Java `InboxBase.spanIdFromResponder`). A
    /// RELAYED reply (e.g. a flow answering on behalf of the manager route)
    /// carries the span of a different function that reports its own record —
    /// adopting it would misattribute and duplicate that span.
    fn record_rpc_trace(
        &self,
        rpc: &RpcTraceCapture,
        reply: &EventEnvelope,
        annotations: HashMap<String, rmpv::Value>,
    ) {
        let (Some(to), Some(trace_id), Some(trace_path)) =
            (&rpc.to, &rpc.trace_id, &rpc.trace_path)
        else {
            return; // not a traced RPC
        };
        let service = trim_origin(to).to_string();
        if crate::platform::in_skip_rpc_tracing_list(&service) {
            return;
        }
        if !self
            .platform
            .has_route(crate::telemetry::DISTRIBUTED_TRACING)
        {
            return; // no telemetry sink on this platform
        }
        let mut metrics = serde_json::Map::new();
        let mut put = |k: &str, v: serde_json::Value| {
            metrics.insert(k.to_string(), v);
        };
        put(
            "origin",
            serde_json::Value::String(Platform::origin().to_string()),
        );
        put("id", serde_json::Value::String(trace_id.clone()));
        put("service", serde_json::Value::String(service));
        if let Some(from) = &rpc.from {
            put(
                "from",
                serde_json::Value::String(trim_origin(from).to_string()),
            );
        }
        // span lineage of the RPC (omitted when unavailable, Java parity):
        // the reply's span id counts only when it comes from the DIRECT
        // responder (Java spanIdFromResponder); the parent is unconditional
        if let Some(span_id) = span_id_from_responder(to, reply) {
            put("span_id", serde_json::Value::String(span_id.to_string()));
        }
        if let Some(parent) = &rpc.parent_span {
            put("parent_span_id", serde_json::Value::String(parent.clone()));
        }
        if let Some(exec_time) = reply.exec_time() {
            put(
                "exec_time",
                serde_json::Value::from(((exec_time as f64) * 1000.0).round() / 1000.0),
            );
        }
        if let Some(round_trip) = reply.round_trip() {
            put(
                "round_trip",
                serde_json::Value::from(((round_trip as f64) * 1000.0).round() / 1000.0),
            );
        }
        put("start", serde_json::Value::String(rpc.start.clone()));
        put("path", serde_json::Value::String(trace_path.clone()));
        let status = reply.status();
        put("status", serde_json::Value::from(status));
        if status >= 400 {
            put("success", serde_json::Value::Bool(false));
            // data privacy (Java parity): only a recognized plain error
            // message is shown; any structured error body is masked
            let message = match reply.body() {
                rmpv::Value::String(s) => s.as_str().unwrap_or("***").to_string(),
                _ => "***".to_string(),
            };
            put("exception", serde_json::Value::String(message));
        } else {
            put("success", serde_json::Value::Bool(true));
        }
        let mut dataset = serde_json::Map::new();
        dataset.insert("trace".to_string(), serde_json::Value::Object(metrics));
        // the callee's annotations, carried on the reply, report with THIS
        // record — the callee's own record was suppressed (Java recordTrace)
        if !annotations.is_empty() {
            let folded: serde_json::Map<String, serde_json::Value> = annotations
                .into_iter()
                .filter_map(|(k, v)| serde_json::to_value(&v).ok().map(|value| (k, value)))
                .collect();
            if !folded.is_empty() {
                dataset.insert("annotations".to_string(), serde_json::Value::Object(folded));
            }
        }
        // fire-and-forget like Java's EventEmitter.send — never delays the
        // caller's RPC completion; delivery failures are logged only
        let platform = self.platform.clone();
        tokio::spawn(async move {
            match EventEnvelope::new()
                .set_to(crate::telemetry::DISTRIBUTED_TRACING)
                .set_body(serde_json::Value::Object(dataset))
            {
                Ok(event) => {
                    if let Err(e) = platform
                        .deliver(crate::telemetry::DISTRIBUTED_TRACING, event)
                        .await
                    {
                        log::error!("Unable to send to distributed.tracing - {}", e.message());
                    }
                }
                Err(e) => log::error!("Unable to send to distributed.tracing - {}", e.message()),
            }
        });
    }
}

/// The RPC trace identity captured when the request is sent (Java
/// `AsyncInbox`'s constructor fields + `InboxMetadata`).
struct RpcTraceCapture {
    to: Option<String>,
    from: Option<String>,
    trace_id: Option<String>,
    trace_path: Option<String>,
    /// The caller's span riding the outbound request — the callee's parent.
    parent_span: Option<String>,
    /// ISO-8601 UTC time the RPC began.
    start: String,
}

impl RpcTraceCapture {
    fn of(event: &EventEnvelope) -> Self {
        RpcTraceCapture {
            to: event.to().map(str::to_string),
            from: event.from().map(str::to_string),
            trace_id: event.trace_id().map(str::to_string),
            trace_path: event.trace_path().map(str::to_string),
            parent_span: event.span_id().map(str::to_string),
            start: trace::iso8601_utc_now(),
        }
    }
}

/// Trim an `@origin` suffix from a route (Java `InboxBase.trimOrigin`).
fn trim_origin(route: &str) -> &str {
    match route.find('@') {
        Some(at) => &route[..at],
        None => route,
    }
}

/// The reply's span id, adopted only when the reply comes from the DIRECT
/// responder — its `from` equals the requested route (Java
/// `InboxBase.spanIdFromResponder`, commit `140640d8`). A relayed reply
/// (another function answering on behalf of the requested route) carries a
/// span that its own record already reports.
fn span_id_from_responder<'a>(to: &str, reply: &'a EventEnvelope) -> Option<&'a str> {
    match reply.from() {
        Some(from) if trim_origin(to) == from => reply.span_id(),
        _ => None,
    }
}
