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

//! Rust port of the Java `AskProtocol` (`org.platformlambda.askperson.AskProtocol`): the engine
//! side of the ask-a-person protocol (RFC-0022). A question is built, given a signed resume token
//! and published; a reply is verified and its answer published before it is handed to the graph; a
//! notification is published. The three functions `ask.person`, `ask.answer` and `notify.person`
//! each call one method here.
//!
//! The type knows no platform: it is given its settings, a [`Publisher`], a clock and a source of
//! ids, so the shared vector file drives it without a broker and without real time.
//!
//! A refusal is an `AppError` with the status and the reason of the specification. It names the
//! rule and never the token, a question's text or an answer (ADR-0040).

use std::collections::HashMap;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use platform_core::{trace, AppError, Platform};
use rmpv::Value;

use crate::answer_check::{self, NOTE};
use crate::fields::{bad, optional, required};
use crate::items::{self, ASK, VALUE};
use crate::json::canonical;
use crate::message_check;
use crate::platform_publisher::PlatformPublisher;
use crate::publisher::Publisher;
use crate::settings::{self, AskSettings};
use crate::token::{self, Payload};
use crate::value::{
    entries, get, is_true, java_is_blank, java_trim, key_text, list, map_of, put, said, text,
    value_of,
};

/// The message format.
pub const SPEC: &str = message_check::SPEC;
/// The graph context that the engine's task node sets on every request.
pub const X_GRAPH_ID: &str = "x-graph-id";
pub const X_NODE: &str = "x-node";
/// Present when the request is one iteration of a `for_each` (RFC-0022 section 4.1).
pub const X_ITERATION_INDEX: &str = "x-iteration-index";
/// The header of a reply that carries the token.
pub const RESUME_TOKEN_HEADER: &str = "X-Resume-Token";
pub const ACCEPTED: &str = "accepted";
pub const QUESTION_ID: &str = "question_id";
pub const EXPIRES_AT: &str = "expires_at";
pub const SCREENING: &str = "screening";
pub const ANSWERED_BY: &str = "answered_by";
pub const KIND: &str = "kind";
pub const VIA: &str = "via";
pub const ITEMS: &str = "items";
const TYPE: &str = "type";
const ID: &str = "id";
const TIME: &str = "time";
const GRAPH_ID: &str = "graph_id";
const CORRELATION_ID: &str = "correlation_id";
const NODE: &str = "node";
const TURN: &str = "turn";
const DESCRIPTION: &str = "description";
const SUMMARY: &str = "summary";
const DETAILS: &str = "details";
const CONTEXT: &str = "context";
const CONVERSATION: &str = "conversation";
const TTL: &str = "ttl";
const TOPIC: &str = "topic";
const NOTIFY_TOPIC: &str = "notify_topic";
const RESUME: &str = "resume";
const QUESTION: &str = "question";
const CALLS: &str = "calls";
const TOKEN: &str = "token";
const ANSWERS: &str = "answers";
const ANSWERED_AT: &str = "answered_at";
const DECISIONS: &str = "decisions";
const HUMAN: &str = "human";
const AI: &str = "ai";
const BOTH: &str = "both";
const UNAUTHORIZED: i32 = 401;
const FORBIDDEN: i32 = 403;
const CONFLICT: i32 = 409;
const GONE: i32 = 410;
const NOT_CONFIGURED: i32 = 500;
const UNAVAILABLE: i32 = 503;

/// The time in milliseconds since the epoch.
pub type Clock = Box<dyn Fn() -> i64 + Send + Sync>;
/// A new id of 32 hexadecimal characters for each message.
pub type Ids = Box<dyn Fn() -> String + Send + Sync>;

/// The engine side of the protocol.
pub struct AskProtocol {
    settings: AskSettings,
    publisher: Box<dyn Publisher>,
    clock: Clock,
    ids: Ids,
}

impl AskProtocol {
    /// The protocol over the extension's configuration, where a message goes, the time in
    /// milliseconds and a source of ids.
    pub fn new(
        settings: AskSettings,
        publisher: Box<dyn Publisher>,
        clock: Clock,
        ids: Ids,
    ) -> AskProtocol {
        AskProtocol {
            settings,
            publisher,
            clock,
            ids,
        }
    }

    /// The protocol as a function of the platform runs it: the application's configuration, the
    /// publish route, the system clock and random ids.
    pub fn on_platform(platform: &Platform) -> AskProtocol {
        let settings = AskSettings::from_config();
        let publisher = PlatformPublisher::new(platform, &settings.publish_route);
        AskProtocol::new(
            settings,
            Box::new(publisher),
            Box::new(now_ms),
            Box::new(|| uuid::Uuid::new_v4().simple().to_string()),
        )
    }

    /// `ask.person`: build the question, issue its token and its resume link, and publish it.
    ///
    /// The headers carry the graph context and `input` is the node's input (RFC-0022 section 4.1).
    /// The result is the question's id, its expiry, the question without its resume link, the
    /// notify topic, and the calls that wait when the items came from the agent loop. A refusal is
    /// a 400 for a request that cannot be asked, a 500 for an installation that cannot issue a
    /// token and a 503 when the question could not be published.
    pub async fn ask(
        &self,
        headers: &HashMap<String, String>,
        input: &Value,
    ) -> Result<Value, AppError> {
        if headers.contains_key(X_ITERATION_INDEX) {
            return Err(bad(format!(
                "ask.person does not run in a for_each iteration (node '{}') - one question for each \
                 suspension: put what must be answered into the items of one question",
                node_of(headers)
            )));
        }
        let graph = graph_of(headers, "ask.person")?;
        let cid = required(input, CORRELATION_ID)?;
        let description = required(input, DESCRIPTION)?;
        let summary = required(input, SUMMARY)?;
        let details = optional(input, DETAILS)?;
        let derived = items::of(input)?;
        let screening = screening_of(get(input, SCREENING))?;
        let ttl = ttl_seconds(get(input, TTL))?;
        let turn = turn_of(get(input, TURN))?;
        let context = context_of(get(input, CONTEXT), &derived.others)?;
        let conversation = optional(input, CONVERSATION)?;
        let topic = topic_of(input, TOPIC, &self.settings.question_topic)?;
        let notify_topic = topic_of(input, NOTIFY_TOPIC, &self.settings.notify_topic)?;
        let Some(key) = self
            .settings
            .signing_keys()
            .into_iter()
            .next()
            .filter(|_| !java_is_blank(&self.settings.token_key))
        else {
            return Err(not_set());
        };
        let url = self.resume_url(&graph)?;
        let now = (self.clock)();
        let expiry = now / 1000 + ttl;
        let mut message = self.common(message_check::QUESTION, now, &graph, headers, &cid, turn);
        let id = value_of(find(&message, ID));
        put(&mut message, DESCRIPTION, Value::from(description));
        put(&mut message, SUMMARY, Value::from(summary));
        put_if_set(&mut message, DETAILS, details.map(Value::from));
        put(&mut message, ITEMS, Value::Array(derived.items));
        if !context.is_empty() {
            put(&mut message, CONTEXT, Value::Map(context));
        }
        put(&mut message, SCREENING, Value::from(screening));
        let expires_at = seconds_text(expiry);
        put(&mut message, EXPIRES_AT, Value::from(expires_at.as_str()));
        put_if_set(&mut message, CONVERSATION, conversation.map(Value::from));
        let shown = Value::Map(message.clone());
        let payload = Payload {
            graph,
            correlation_id: cid.clone(),
            question_id: id.clone(),
            expiry,
        };
        let token = token::issue(&payload, &key);
        put(&mut message, RESUME, self.resume_link(&url, &cid, &token));
        self.publish(&topic, &Value::Map(message)).await?;
        let mut result = vec![
            (QUESTION_ID, Value::from(id)),
            (EXPIRES_AT, Value::from(expires_at)),
            (QUESTION, shown),
            (NOTIFY_TOPIC, Value::from(notify_topic)),
        ];
        if derived.from_calls {
            result.push((CALLS, Value::Array(derived.waiting)));
        }
        Ok(map_of(result))
    }

    /// `ask.answer`: verify a reply and publish its answer before it is returned.
    ///
    /// The headers carry the graph context and `input` is the node's input (RFC-0022 section 4.2).
    /// The result is `{accepted: false}` for a request without a token, which is not a reply;
    /// otherwise the accepted answer, and the decisions in the shape `llm.run` takes when the input
    /// names the calls. A refusal is the one of section 4.2, with its status.
    pub async fn answer(
        &self,
        headers: &HashMap<String, String>,
        input: &Value,
    ) -> Result<Value, AppError> {
        if !said(get(input, TOKEN)) {
            return Ok(map_of(vec![(ACCEPTED, Value::Boolean(false))]));
        }
        let graph = graph_of(headers, "ask.answer")?;
        let cid = required(input, CORRELATION_ID)?;
        let keys = self.settings.signing_keys();
        if keys.is_empty() {
            return Err(not_set());
        }
        let presented = java_trim(text(get(input, TOKEN)).unwrap_or_default());
        let payload = token::verify(presented, &keys)?;
        if graph != payload.graph || cid != payload.correlation_id {
            return Err(AppError::new(
                UNAUTHORIZED,
                "the token is for another graph or transaction",
            ));
        }
        let now = (self.clock)();
        // Java's long arithmetic, so that an expiry no long holds a thousand times of is judged alike
        if payload.expiry.wrapping_mul(1000) < now {
            return Err(AppError::new(GONE, "the token has expired"));
        }
        let question = question_of(get(input, QUESTION), &payload.question_id)?;
        let by = answered_by(get(input, ANSWERED_BY))?;
        if text(get(&by, KIND)) == Some(AI) && text(get(question, SCREENING)) == Some(HUMAN) {
            return Err(AppError::new(
                FORBIDDEN,
                "an answer of kind ai is refused for a question screened human",
            ));
        }
        let asked: Vec<Value> = list(get(question, ITEMS))
            .unwrap_or_default()
            .iter()
            .filter(|item| item.is_map())
            .cloned()
            .collect();
        let answers = answer_check::of(&asked, get(input, ANSWERS))?;
        let mut message = self.common(message_check::ANSWER, now, &graph, headers, &cid, None);
        put_if_set(&mut message, TURN, get(question, TURN).cloned());
        put(
            &mut message,
            QUESTION_ID,
            Value::from(payload.question_id.as_str()),
        );
        put(&mut message, ANSWERS, Value::Array(answers.clone()));
        put(&mut message, ANSWERED_BY, by.clone());
        let time = value_of(find(&message, TIME));
        let topic = topic_of(input, NOTIFY_TOPIC, &self.settings.notify_topic)?;
        self.publish(&topic, &Value::Map(message)).await?;
        let who_and_when = format!("[{} at {time}]", value_of(get(&by, ID)));
        let decisions =
            list(get(input, CALLS)).map(|calls| decisions_for(calls, &answers, &who_and_when));
        let mut result = vec![
            (ACCEPTED, Value::Boolean(true)),
            (QUESTION_ID, Value::from(payload.question_id)),
            (ANSWERS, Value::Array(answers)),
            (ANSWERED_BY, by),
            (ANSWERED_AT, Value::from(time)),
        ];
        if let Some(decisions) = decisions {
            result.push((DECISIONS, Value::Array(decisions)));
        }
        Ok(map_of(result))
    }

    /// `notify.person`: publish a notification, which asks for nothing.
    ///
    /// The headers carry the graph context and `input` is the node's input (RFC-0022 section 4.3).
    /// The result is the notification's id and its time. A refusal is a 400 for a request that
    /// cannot be published and a 503 when it could not be published.
    pub async fn notify_person(
        &self,
        headers: &HashMap<String, String>,
        input: &Value,
    ) -> Result<Value, AppError> {
        let graph = graph_of(headers, "notify.person")?;
        let cid = required(input, CORRELATION_ID)?;
        let summary = required(input, SUMMARY)?;
        let details = optional(input, DETAILS)?;
        let turn = turn_of(get(input, TURN))?;
        let question_id = optional(input, QUESTION_ID)?;
        let topic = topic_of(input, TOPIC, &self.settings.notify_topic)?;
        let now = (self.clock)();
        let mut message = self.common(
            message_check::NOTIFICATION,
            now,
            &graph,
            headers,
            &cid,
            turn,
        );
        put(&mut message, SUMMARY, Value::from(summary));
        put_if_set(&mut message, DETAILS, details.map(Value::from));
        put_if_set(&mut message, QUESTION_ID, question_id.map(Value::from));
        let result = map_of(vec![
            (ID, find(&message, ID).cloned().unwrap_or(Value::Nil)),
            (TIME, find(&message, TIME).cloned().unwrap_or(Value::Nil)),
        ]);
        self.publish(&topic, &Value::Map(message)).await?;
        Ok(result)
    }

    /// The fields every message has (RFC-0022 section 9.1).
    fn common(
        &self,
        kind: &str,
        now: i64,
        graph: &str,
        headers: &HashMap<String, String>,
        cid: &str,
        turn: Option<i64>,
    ) -> Vec<(Value, Value)> {
        let mut message = Vec::new();
        put(&mut message, "spec", Value::from(SPEC));
        put(&mut message, TYPE, Value::from(kind));
        put(&mut message, ID, Value::from((self.ids)()));
        put(&mut message, TIME, Value::from(millis_text(now)));
        put(&mut message, GRAPH_ID, Value::from(graph));
        put(&mut message, CORRELATION_ID, Value::from(cid));
        if let Some(node) = headers.get(X_NODE).filter(|node| !java_is_blank(node)) {
            put(&mut message, NODE, Value::from(java_trim(node)));
        }
        put_if_set(&mut message, TURN, turn.map(Value::from));
        message
    }

    async fn publish(&self, topic: &str, message: &Value) -> Result<(), AppError> {
        let kind = value_of(get(message, TYPE));
        let headers = [
            (TYPE.to_string(), kind.clone()),
            ("spec".to_string(), SPEC.to_string()),
            (GRAPH_ID.to_string(), value_of(get(message, GRAPH_ID))),
        ];
        if self.publisher.publish(topic, &headers, message).await {
            Ok(())
        } else {
            Err(AppError::new(
                UNAVAILABLE,
                format!("the {kind} could not be published to topic '{topic}'"),
            ))
        }
    }

    fn resume_link(&self, url: &str, cid: &str, token: &str) -> Value {
        map_of(vec![
            ("method", Value::from("POST")),
            ("url", Value::from(url)),
            (
                "headers",
                map_of(vec![
                    (self.settings.correlation_header.as_str(), Value::from(cid)),
                    (RESUME_TOKEN_HEADER, Value::from(token)),
                ]),
            ),
        ])
    }

    /// The graph's endpoint as a gateway reaches it. A URL with a user id and a password is refused
    /// (ADR-0040).
    ///
    /// *Rust port:* Java parses the text with `java.net.URI`. The port reads it as the engine reads
    /// an Event-over-HTTP target: the authority is what follows the first `://`, up to the first
    /// `/`, `?` or `#`, and it holds a user id when it holds an `@`. A text is no URL when it holds
    /// a character that a URI cannot hold as it is - a space, a control character, one of
    /// `"<>\^{|}` or a backtick - or a `%` that two hexadecimal digits do not follow.
    fn resume_url(&self, graph: &str) -> Result<String, AppError> {
        let url = self.settings.resume_url.replace(settings::GRAPH_ID, graph);
        if !is_uri(&url) {
            return Err(AppError::new(
                NOT_CONFIGURED,
                format!("{} is not a URL", settings::RESUME_URL),
            ));
        }
        let authority = url
            .find("://")
            .map(|scheme| &url[scheme + 3..])
            .map(|rest| rest.split(['/', '?', '#']).next().unwrap_or_default())
            .unwrap_or_default();
        if authority.contains('@') {
            return Err(AppError::new(
                NOT_CONFIGURED,
                format!(
                    "{} must not hold a user id and a password",
                    settings::RESUME_URL
                ),
            ));
        }
        Ok(url)
    }
}

/// The wall clock in milliseconds since the epoch (Java `System::currentTimeMillis`).
fn now_ms() -> i64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|elapsed| elapsed.as_millis() as i64)
        .unwrap_or(0)
}

/// `yyyy-MM-dd'T'HH:mm:ss.SSS'Z'` in UTC.
fn millis_text(ms: i64) -> String {
    trace::iso8601_utc(UNIX_EPOCH + Duration::from_millis(u64::try_from(ms).unwrap_or(0)))
}

/// `yyyy-MM-dd'T'HH:mm:ss'Z'` in UTC.
fn seconds_text(seconds: i64) -> String {
    let text =
        trace::iso8601_utc(UNIX_EPOCH + Duration::from_secs(u64::try_from(seconds).unwrap_or(0)));
    // the millisecond text without its fraction
    match text.split_once('.') {
        Some((whole, _)) => format!("{whole}Z"),
        None => text,
    }
}

fn not_set() -> AppError {
    AppError::new(
        NOT_CONFIGURED,
        format!("{} is not set", settings::TOKEN_KEY),
    )
}

fn find<'a>(message: &'a [(Value, Value)], key: &str) -> Option<&'a Value> {
    message
        .iter()
        .rev()
        .find(|(name, _)| name.as_str() == Some(key))
        .map(|(_, value)| value)
}

fn put_if_set(message: &mut Vec<(Value, Value)>, key: &str, value: Option<Value>) {
    if let Some(value) = value {
        put(message, key, value);
    }
}

fn is_uri(url: &str) -> bool {
    let bytes = url.as_bytes();
    let escaped = |at: usize| {
        bytes.get(at + 1).is_some_and(u8::is_ascii_hexdigit)
            && bytes.get(at + 2).is_some_and(u8::is_ascii_hexdigit)
    };
    url.char_indices().all(|(at, c)| match c {
        '"' | '<' | '>' | '\\' | '^' | '`' | '{' | '|' | '}' => false,
        '%' => escaped(at),
        c => !c.is_whitespace() && !c.is_control(),
    })
}

fn graph_of(headers: &HashMap<String, String>, function: &str) -> Result<String, AppError> {
    match headers
        .get(X_GRAPH_ID)
        .filter(|graph| !java_is_blank(graph))
    {
        Some(graph) => Ok(java_trim(graph).to_string()),
        None => Err(bad(format!(
            "{function} is reached with graph.task - the {X_GRAPH_ID} header is missing"
        ))),
    }
}

fn node_of(headers: &HashMap<String, String>) -> &str {
    match headers.get(X_NODE).filter(|node| !java_is_blank(node)) {
        Some(node) => java_trim(node),
        None => "unknown",
    }
}

fn topic_of(input: &Value, name: &str, by_default: &str) -> Result<String, AppError> {
    Ok(match optional(input, name)? {
        Some(topic) if !java_is_blank(&topic) => java_trim(&topic).to_string(),
        _ => by_default.to_string(),
    })
}

fn screening_of(screening: Option<&Value>) -> Result<&str, AppError> {
    match screening {
        None => Ok(HUMAN),
        Some(given) => match given.as_str() {
            Some(HUMAN) => Ok(HUMAN),
            Some(AI) => Ok(AI),
            Some(BOTH) => Ok(BOTH),
            _ => Err(bad("screening is human, ai or both")),
        },
    }
}

/// A time to live as a suspend node takes it: seconds, or a number with s, m, h or d.
///
/// *Rust port:* a value that is neither text nor a number is quoted in the refusal as its JSON,
/// where Java quotes its `toString`.
fn ttl_seconds(ttl: Option<&Value>) -> Result<i64, AppError> {
    let given = match ttl {
        None => return Err(bad(format!("{TTL} is required"))),
        Some(Value::String(text)) => {
            let text = text.as_str().unwrap_or_default();
            if java_is_blank(text) {
                return Err(bad(format!("{TTL} is required")));
            }
            java_trim(text).to_string()
        }
        Some(Value::Integer(_) | Value::F32(_) | Value::F64(_)) => {
            canonical(ttl.unwrap_or(&Value::Nil))
        }
        Some(other) => value_of(Some(other)),
    };
    let multiplier = match given.chars().last() {
        Some('s') => 1,
        Some('m') => 60,
        Some('h') => 3600,
        Some('d') => 86400,
        _ => 0,
    };
    let digits = if multiplier == 0 {
        given.as_str()
    } else {
        java_trim(&given[..given.len() - 1])
    };
    let seconds = whole_number(digits) * multiplier.max(1);
    if seconds < 1 || seconds > i64::from(i32::MAX) {
        return Err(bad(format!(
            "ttl '{given}' is not a time to live - use seconds or a number with s, m, h or d"
        )));
    }
    Ok(seconds)
}

/// The value of up to ten ASCII digits, or -1 for anything else.
fn whole_number(digits: &str) -> i64 {
    if digits.is_empty() || digits.len() > 10 || !digits.bytes().all(|b| b.is_ascii_digit()) {
        return -1;
    }
    digits
        .bytes()
        .fold(0, |value, digit| value * 10 + i64::from(digit - b'0'))
}

fn turn_of(turn: Option<&Value>) -> Result<Option<i64>, AppError> {
    match turn {
        None => Ok(None),
        Some(number @ (Value::Integer(_) | Value::F32(_) | Value::F64(_))) => {
            match whole_number(&canonical(number)) {
                value if value >= 0 => Ok(Some(value)),
                _ => Err(bad("turn must be a whole number from 0")),
            }
        }
        Some(_) => Err(bad("turn must be a whole number from 0")),
    }
}

/// The author's facts, with the calls of the same turn that do not wait; empty when there is
/// neither.
fn context_of(context: Option<&Value>, others: &[Value]) -> Result<Vec<(Value, Value)>, AppError> {
    if context.is_some_and(|given| !given.is_map()) {
        return Err(bad("context must be an object"));
    }
    let mut merged = Vec::new();
    for (key, value) in context.map(entries).unwrap_or_default() {
        put(&mut merged, &key_text(key), value.clone());
    }
    // Java putIfAbsent: a key that is missing or holds null takes the value
    let has_calls = find(&merged, CALLS).is_some_and(|calls| !calls.is_nil());
    if !others.is_empty() && !has_calls {
        put(&mut merged, CALLS, Value::Array(others.to_vec()));
    }
    Ok(merged)
}

fn question_of<'a>(question: Option<&'a Value>, question_id: &str) -> Result<&'a Value, AppError> {
    match question {
        Some(given) if given.is_map() && text(get(given, ID)) == Some(question_id) => Ok(given),
        _ => Err(AppError::new(
            CONFLICT,
            "the token is for another question of this transaction",
        )),
    }
}

/// The gateway's statement of who answered: a kind, an id and the gateway.
fn answered_by(by: Option<&Value>) -> Result<Value, AppError> {
    match by {
        Some(given)
            if given.is_map()
                && matches!(text(get(given, KIND)), Some(HUMAN | AI))
                && said(get(given, ID))
                && said(get(given, VIA)) =>
        {
            Ok(map_of(
                [KIND, ID, VIA]
                    .into_iter()
                    .map(|name| (name, get(given, name).cloned().unwrap_or(Value::Nil)))
                    .collect(),
            ))
        }
        _ => Err(bad(
            "answered_by needs a kind (human or ai), an id and a via",
        )),
    }
}

/// The answers as decisions for `llm.run`, in the order of the calls: an ask row's answer as it is,
/// and a marked write's yes or no with who decided and when before its note, as ADR-0039 wrote it,
/// so that the transcript carries it without a new field.
fn decisions_for(calls: &[Value], answers: &[Value], who_and_when: &str) -> Vec<Value> {
    calls
        .iter()
        .filter(|call| call.is_map())
        .filter_map(|call| {
            let id = text(get(call, ID))?;
            let answer = answers
                .iter()
                .find(|answer| text(get(answer, ID)) == Some(id))?;
            Some(decision_of(call, id, answer, who_and_when))
        })
        .collect()
}

fn decision_of(call: &Value, id: &str, answer: &Value, who_and_when: &str) -> Value {
    let value = get(answer, VALUE).cloned().unwrap_or(Value::Nil);
    if is_true(get(call, ASK)) {
        return map_of(vec![(ID, Value::from(id)), ("answer", value)]);
    }
    let note = match text(get(answer, NOTE)) {
        Some(note) if !note.is_empty() => format!("{who_and_when} {note}"),
        _ => who_and_when.to_string(),
    };
    map_of(vec![
        (ID, Value::from(id)),
        ("approved", value),
        (NOTE, Value::from(note)),
    ])
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_time_to_live_is_seconds_or_a_number_with_a_unit() {
        let ttl = |given: Value| ttl_seconds(Some(&given));
        assert_eq!(ttl(Value::from("90")).unwrap(), 90);
        assert_eq!(ttl(Value::from(" 5m ")).unwrap(), 300);
        assert_eq!(ttl(Value::from("2 h")).unwrap(), 7200);
        assert_eq!(ttl(Value::from("2d")).unwrap(), 172_800);
        assert_eq!(ttl(Value::from(45)).unwrap(), 45);
        assert_eq!(ttl(Value::F64(30.0)).unwrap(), 30);
        for refused in [
            Value::from("0s"),
            Value::from("soon"),
            Value::from("-5"),
            Value::from("1.5m"),
            Value::F64(1.5),
            Value::from("99999999999"),
            Value::from("40000000d"),
            Value::Boolean(true),
            Value::from("\u{1}"),
        ] {
            let error = ttl(refused.clone()).unwrap_err();
            assert_eq!(error.status(), 400, "{refused}");
            assert!(
                error.message().contains("is not a time to live"),
                "{refused}"
            );
        }
        assert_eq!(ttl_seconds(None).unwrap_err().message(), "ttl is required");
        assert_eq!(
            ttl(Value::from(" ")).unwrap_err().message(),
            "ttl is required"
        );
    }

    #[test]
    fn a_turn_is_a_whole_number_from_zero() {
        assert_eq!(turn_of(None).unwrap(), None);
        assert_eq!(turn_of(Some(&Value::from(0))).unwrap(), Some(0));
        assert_eq!(turn_of(Some(&Value::F64(3.0))).unwrap(), Some(3));
        for refused in [Value::from(-1), Value::F64(1.5), Value::from("1")] {
            assert_eq!(turn_of(Some(&refused)).unwrap_err().status(), 400);
        }
    }

    #[test]
    fn the_times_are_written_in_utc() {
        assert_eq!(millis_text(1_798_020_000_123), "2026-12-23T10:00:00.123Z");
        assert_eq!(seconds_text(1_798_020_000), "2026-12-23T10:00:00Z");
    }

    #[test]
    fn a_text_that_a_uri_cannot_hold_is_no_url() {
        assert!(is_uri("https://graphs.example.com/api/graph/a-b_1?x=%20"));
        assert!(is_uri("graphs.example.com/api"));
        for text in [
            "https://graphs.example.com/api/{graph}",
            "https://graphs.example.com/a b",
            "https://graphs.example.com/a%2",
            "https://graphs.example.com/a%zz",
            "https://graphs.example.com/\u{7}",
        ] {
            assert!(!is_uri(text), "{text}");
        }
    }

    #[test]
    fn the_calls_that_do_not_wait_join_the_authors_context() {
        let others = [map_of(vec![("id", Value::from("c1"))])];
        let authored = map_of(vec![("order", Value::from("ORD-1"))]);
        let merged = Value::Map(context_of(Some(&authored), &others).unwrap());
        assert_eq!(
            canonical(&merged),
            "{\"calls\":[{\"id\":\"c1\"}],\"order\":\"ORD-1\"}"
        );
        // the author's own calls stay
        let own = map_of(vec![("calls", Value::from("mine"))]);
        let merged = Value::Map(context_of(Some(&own), &others).unwrap());
        assert_eq!(canonical(&merged), "{\"calls\":\"mine\"}");
        assert!(context_of(None, &[]).unwrap().is_empty());
        assert_eq!(
            context_of(Some(&Value::from("text")), &[])
                .unwrap_err()
                .message(),
            "context must be an object"
        );
    }
}
