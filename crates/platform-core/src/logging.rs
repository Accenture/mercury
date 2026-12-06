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

//! Structured logging with the **application log context** — Rust port of the
//! Java `LogContextConfig` + `JsonLogger`/`CompactAppender` design
//! (`org.platformlambda.core.logging`).
//!
//! Spans tell you the causal path; application logs tell you what happened
//! inside each step. The log-context feature is **on by default**: the crate
//! ships a built-in `default-log-context.yaml` (embedded at compile time)
//! carrying the standard trace context, so every structured (JSON) log line
//! emitted inside a traced function carries a `context` block — correlation
//! id, trace/span ids, service name, and any business key-values added via
//! `PostOffice::update_context` — with zero setup. An application replaces
//! the template with its own **`app-log-context.yaml`** on the resource path,
//! or opts out entirely with `app.log.context=false` (default `true`).
//!
//! The template maps an output key (your choice) to one of three forms:
//! a reserved **`$token`** (`$cid`, `$traceId`, `$tracePath`, `$spanId`,
//! `$parentSpanId`, `$service`, `$utc` — resolved live per log line), a
//! **`${ENV:default}`** substitution (resolved once at load, via the standard
//! `ConfigReader`), or a **literal**. A key that resolves to nothing is
//! omitted, never printed as null.
//!
//! [`init`] installs the process logger with three formats (the log4j2
//! appender-selection analog): the default **`text`** is a plain console line
//! and — like Java's plain `Console` appender — is unaffected by the log
//! context; **`json`** pretty-prints each record (Java `log4j2-json.xml`);
//! **`compact`** emits single-line jsonl records, no CR/LF (Java
//! `log4j2-compact.xml`). `-Dkey=value` runtime arguments (the JVM `-D`
//! analog) are honored, so `-Dlog.format=json` switches at launch without
//! editing configuration. Deliberate simplifications (doc'd): UTC timestamps,
//! no thread id.

use std::sync::OnceLock;

use crate::trace;
use crate::util::app_config_reader::AppConfigReader;
use crate::util::config_reader::{ConfigError, ConfigReader};

const CONFIG_FILE: &str = "classpath:/app-log-context.yaml";
/// The built-in default template (Java `default-log-context.yaml`), shipped
/// under a DISTINCT file name from the application override. Java keeps the
/// two names apart because same-named classpath resources shadow in
/// classloader order; this port embeds the default at compile time — the
/// same defensive design, enforced by the compiler.
const DEFAULT_TEMPLATE: &str = include_str!("../resources/default-log-context.yaml");
/// Feature switch (Java `app.log.context`), default `true`.
const FEATURE_FLAG: &str = "app.log.context";
const CONTEXT: &str = "context";

/// Parsed log-context template (Java `LogContextConfig`) — the application's
/// `app-log-context.yaml` when present, otherwise the built-in default.
pub struct LogContextConfig {
    enabled: bool,
    /// output key → reserved token name (without the `$`), resolved per line
    tokens: Vec<(String, String)>,
    /// output key → constant (env-resolved or literal), fixed at load
    constants: Vec<(String, String)>,
}

impl LogContextConfig {
    /// The lazily-loaded singleton; touching [`AppConfigReader`] first
    /// guarantees `${ENV:default}` substitution works regardless of timing
    /// (Java parity).
    pub fn instance() -> &'static LogContextConfig {
        static INSTANCE: OnceLock<LogContextConfig> = OnceLock::new();
        INSTANCE.get_or_init(Self::load_config_file)
    }

    /// Resolve the template with the Java `LogContextConfig.loadConfigFile`
    /// order: the `app.log.context` switch (default on) → the application's
    /// own `app-log-context.yaml` (replaces the template entirely) → the
    /// built-in default, so the feature is on out of the box.
    fn load_config_file() -> LogContextConfig {
        let config = AppConfigReader::get_instance();
        if config.get_property_or(FEATURE_FLAG, "true") == "false" {
            log::info!("Application log context disabled by {FEATURE_FLAG}=false");
            return LogContextConfig::disabled();
        }
        match ConfigReader::load(CONFIG_FILE) {
            Ok(reader) => LogContextConfig::from_reader(&reader),
            Err(ConfigError::NotFound(_)) => {
                // no application override — fall back to the built-in default
                match ConfigReader::from_yaml_text(DEFAULT_TEMPLATE) {
                    Ok(reader) => LogContextConfig::from_reader(&reader),
                    Err(e) => {
                        log::warn!("Built-in default-log-context.yaml invalid - {e}");
                        LogContextConfig::disabled()
                    }
                }
            }
            Err(e) => {
                log::error!("Unable to load {CONFIG_FILE} - {e}");
                LogContextConfig::disabled()
            }
        }
    }

    fn disabled() -> Self {
        LogContextConfig {
            enabled: false,
            tokens: Vec::new(),
            constants: Vec::new(),
        }
    }

    /// Build a config from a loaded reader. Public so tests and tooling can
    /// exercise the enabled/disabled paths deterministically (the Java
    /// package-private constructor's analog).
    pub fn from_reader(reader: &ConfigReader) -> Self {
        let mut tokens = Vec::new();
        let mut constants = Vec::new();
        let section: Vec<String> = match reader.get_map().get_element(CONTEXT) {
            Some(crate::ConfigValue::Map(m)) => m.keys().cloned().collect(),
            _ => {
                log::warn!("Log context config has no '{CONTEXT}' section - feature disabled");
                return LogContextConfig::disabled();
            }
        };
        for output_key in section {
            // ConfigReader resolves ${ENV:default} on the leaf value; an unset
            // ${VAR} with no default resolves to nothing and is dropped
            let Some(value) = reader.get_property(&format!("{CONTEXT}.{output_key}")) else {
                continue;
            };
            if let Some(token_name) = value.strip_prefix('$').filter(|_| !value.starts_with("${")) {
                if trace::RESERVED_KEYS.contains(&token_name) {
                    tokens.push((output_key, token_name.to_string()));
                } else {
                    // Java throws here; the Rust port stays advisory —
                    // report and skip (deliberate divergence)
                    log::error!(
                        "Invalid log context token '{value}' for key '{output_key}' - allowed: {:?}",
                        trace::RESERVED_KEYS
                    );
                }
            } else {
                constants.push((output_key, value));
            }
        }
        let enabled = !tokens.is_empty() || !constants.is_empty();
        if enabled {
            // Java 4.12.13: the context block always carries a machine-parseable
            // UTC time - the record's top-level `time` is what the operator's
            // zone renders, and log-to-trace correlation resolves on a time
            // window, so a line parsed in the wrong zone can be correctly
            // correlated and still invisible on its trace. When the template
            // maps `$utc` to no key, insert it as `timestamp` (falling back to
            // `utc` if `timestamp` is taken, and leaving the template alone with
            // a warning if both are)
            if !tokens.iter().any(|(_, token)| token == "utc") {
                let taken = |key: &str| {
                    tokens.iter().any(|(k, _)| k == key) || constants.iter().any(|(k, _)| k == key)
                };
                if !taken("timestamp") {
                    tokens.push(("timestamp".to_string(), "utc".to_string()));
                } else if !taken("utc") {
                    tokens.push(("utc".to_string(), "utc".to_string()));
                } else {
                    log::warn!(
                        "Log context template maps $utc to no key and both 'timestamp' and 'utc' \
                         are taken - no UTC timestamp is added to the context block"
                    );
                }
            }
            log::info!(
                "Application log context enabled with {} context key-value(s)",
                tokens.len() + constants.len()
            );
        }
        LogContextConfig {
            enabled,
            tokens,
            constants,
        }
    }

    pub fn is_enabled(&self) -> bool {
        self.enabled
    }

    /// Build the context block for one log line (Java `render`): reserved
    /// tokens resolved live, constants, then the developer's custom keys.
    /// Keys resolving to nothing are omitted.
    ///
    /// `state` is the current trace bracket — the context block exists ONLY
    /// for a log line emitted inside a traced function execution with a real
    /// request trace (Java parity: the log context is registered per worker
    /// execution in lockstep with the trace bracket; framework, system and
    /// telemetry lines carry no context at all, not even the constants).
    pub fn render(
        &self,
        state: &trace::TraceState,
        log_time: std::time::SystemTime,
    ) -> serde_json::Map<String, serde_json::Value> {
        let mut out = serde_json::Map::new();
        // developer keys render first, so a template key can never be shadowed
        // by `update_context` - the template wins (Java 4.12.13)
        for (key, value) in &state.custom_log_keys {
            if !value.is_null() {
                out.insert(key.clone(), value.clone());
            }
        }
        for (output_key, token_name) in &self.tokens {
            if let Some(value) = state.token(token_name, log_time) {
                out.insert(output_key.clone(), value);
            }
        }
        for (output_key, constant) in &self.constants {
            out.insert(
                output_key.clone(),
                serde_json::Value::String(constant.clone()),
            );
        }
        out
    }
}

/// The three output formats (the log4j2 appender-selection analog):
/// `text` = the default plain console line (context-free, like Java's plain
/// `Console` appender); `json` = pretty-print JSON (Java `log4j2-json.xml`);
/// `compact` = single-line jsonl, no CR/LF within a record (Java
/// `log4j2-compact.xml`). Both JSON forms carry the `context` block.
#[derive(Clone, Copy, PartialEq)]
enum LogFormat {
    Text,
    Json,
    Compact,
}

impl LogFormat {
    fn resolve(name: &str) -> LogFormat {
        match name.to_ascii_lowercase().as_str() {
            "json" => LogFormat::Json,
            "compact" => LogFormat::Compact,
            _ => LogFormat::Text,
        }
    }
}

/// The target that marks a trace record (RFC-0019 of mercury-composable): the
/// route name of the telemetry function, and the name of the trace logger in
/// the language packs.
///
/// A record with this target is written whatever the log level says. Whether
/// a request is traced is decided by the `tracing` flag of its REST entry and
/// not by a level, so the telemetry function hands its record straight to the
/// installed logger, past the facade's maximum level, and the logger of this
/// module writes it at any level. A logger of an application's own decides
/// for itself; this constant lets it tell the record apart.
pub const TRACE_RECORD_TARGET: &str = "distributed.tracing";

/// The process logger (the log4j2 appenders' analog).
///
/// It is public for an application to wrap (RFC-0019 of mercury-composable).
/// The `log` crate takes one logger for a process, and [`init`] does nothing
/// when one is installed. So an application that installs a logger of its
/// own before the engine starts, with this one inside, has it for the whole
/// process: its logger reads or rewrites a record and hands it on, and this
/// one decides by the level and writes the line in the configured format.
///
/// ```ignore
/// let inner = PlatformLogger::from_config();
/// let level = inner.max_level();
/// log::set_boxed_logger(Box::new(MyLogger { inner }))?;
/// // the maximum level of the process, which init() sets only for its own logger
/// log::set_max_level(level);
/// ```
///
/// The crate `mercury-log-masking` is a worked wrapper: it applies the rules
/// of a `log-masking.yaml` file to a line before this logger writes it.
pub struct PlatformLogger {
    format: LogFormat,
    level: log::LevelFilter,
}

impl PlatformLogger {
    /// The logger that [`init`] installs: it reads `log.format` (`text` |
    /// `json` | `compact`, default `text`) and `log.level` (default `info`;
    /// the `RUST_LOG` environment variable wins) from the application
    /// configuration, after the `-Dkey=value` runtime arguments.
    pub fn from_config() -> PlatformLogger {
        // runtime -D overrides win over configuration files (System.getProperty parity)
        crate::util::overrides::load_runtime_args();
        let config = AppConfigReader::get_instance();
        let format = LogFormat::resolve(&config.get_property_or("log.format", "text"));
        let level_text = std::env::var("RUST_LOG")
            .ok()
            .unwrap_or_else(|| config.get_property_or("log.level", "info"));
        let level = match level_text.to_ascii_lowercase().as_str() {
            "error" => log::LevelFilter::Error,
            "warn" => log::LevelFilter::Warn,
            "debug" => log::LevelFilter::Debug,
            "trace" => log::LevelFilter::Trace,
            "off" => log::LevelFilter::Off,
            _ => log::LevelFilter::Info,
        };
        // initialize the log-context template BEFORE the logger is installed:
        // the JSON logger consults it on every line, and letting the first log
        // line trigger the lazy init would re-enter the OnceLock from inside
        // its own initializer (the config logs while loading) — a deadlock
        LogContextConfig::instance();
        PlatformLogger { format, level }
    }

    /// The level this logger writes at, for the process's maximum level:
    /// `log::set_max_level(logger.max_level())`. A trace record is written at
    /// any level and does not pass the facade's maximum level, so this is the
    /// level of every other line.
    pub fn max_level(&self) -> log::LevelFilter {
        self.level
    }

    /// The text this logger prints for a record, in its format.
    fn line(&self, record: &log::Record, now: std::time::SystemTime) -> String {
        let time = trace::iso8601_utc(now);
        if self.format == LogFormat::Text {
            return format!(
                "{time} {:<5} [{}] {}",
                record.level(),
                record.module_path().unwrap_or("unknown"),
                record.args()
            );
        }
        let mut line = serde_json::Map::new();
        line.insert("time".into(), serde_json::Value::String(time));
        line.insert(
            "level".into(),
            serde_json::Value::String(record.level().to_string()),
        );
        line.insert(
            "source".into(),
            serde_json::Value::String(format!(
                "{}({}:{})",
                record.module_path().unwrap_or("unknown"),
                record.file().unwrap_or("?"),
                record.line().unwrap_or(0)
            )),
        );
        let message = record.args().to_string();
        // a message that is itself JSON embeds as a structured object
        // (Java JsonLogger's ObjectMessage handling — the telemetry
        // dataset renders structured, not as an escaped string)
        let message_value = if message.starts_with('{') {
            serde_json::from_str::<serde_json::Value>(&message)
                .unwrap_or(serde_json::Value::String(message))
        } else {
            serde_json::Value::String(message)
        };
        line.insert("message".into(), message_value);
        // the application log context: ONLY inside a traced worker with a
        // real request trace (Java parity — the context registers per worker
        // execution in lockstep with the trace bracket; a zero-traced route
        // registers none). Framework/system/telemetry lines carry no context
        // block at all — constants never leak onto context-less lines.
        let config = LogContextConfig::instance();
        if config.is_enabled() {
            let context = trace::with_current(|state| {
                if state.zero_traced {
                    None
                } else {
                    Some(config.render(state, now))
                }
            })
            .flatten();
            if let Some(context) = context {
                if !context.is_empty() {
                    line.insert("context".into(), serde_json::Value::Object(context));
                }
            }
        }
        let line = serde_json::Value::Object(line);
        match self.format {
            // pretty-print JSON, one record over multiple lines
            LogFormat::Json => {
                serde_json::to_string_pretty(&line).unwrap_or_else(|_| line.to_string())
            }
            // compact jsonl: one record per line, no CR/LF within a record
            _ => line.to_string(),
        }
    }
}

impl log::Log for PlatformLogger {
    /// The level decides, except for a trace record: a record with the target
    /// [`TRACE_RECORD_TARGET`] is written at any level.
    fn enabled(&self, metadata: &log::Metadata) -> bool {
        metadata.target() == TRACE_RECORD_TARGET || metadata.level() <= self.level
    }

    fn log(&self, record: &log::Record) {
        if self.enabled(record.metadata()) {
            println!("{}", self.line(record, std::time::SystemTime::now()));
        }
    }

    fn flush(&self) {}
}

/// Install the process logger, reading `log.format` (`text` | `json` |
/// `compact`, default `text`) and `log.level` (default `info`; `RUST_LOG` env
/// wins) from the application configuration. `-Dkey=value` runtime arguments
/// (the JVM `-D` analog) are loaded into the override registry first, so
/// `hello_world -- -Dlog.format=json` switches format at launch. Idempotent —
/// a second call is a no-op (the `log` crate accepts one logger per process),
/// and so is a call after an application has installed a logger of its own,
/// which then sets the maximum level itself (see [`PlatformLogger`]).
pub fn init() {
    let logger = PlatformLogger::from_config();
    let level = logger.max_level();
    let context = LogContextConfig::instance();
    if log::set_boxed_logger(Box::new(logger)).is_ok() {
        log::set_max_level(level);
        if context.is_enabled() {
            log::info!(
                "Application log context enabled with {} context key-value(s)",
                context.tokens.len() + context.constants.len()
            );
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn format_resolution() {
        assert!(matches!(LogFormat::resolve("json"), LogFormat::Json));
        assert!(matches!(LogFormat::resolve("JSON"), LogFormat::Json));
        assert!(matches!(LogFormat::resolve("compact"), LogFormat::Compact));
        assert!(matches!(LogFormat::resolve("text"), LogFormat::Text));
        assert!(matches!(LogFormat::resolve("unknown"), LogFormat::Text)); // safe default
    }

    /// One sequential test for the three `load_config_file` outcomes — the
    /// resolution reads process-global state (overrides, resource roots), so
    /// the cases must not run as parallel tests.
    #[test]
    fn log_context_is_on_by_default_overridable_and_can_opt_out() {
        // 1. DEFAULT-ON: no app-log-context.yaml on the resource path (this
        // crate's own resources/ has none) → the built-in default template
        // enables the feature with the standard trace-context keys
        let config = LogContextConfig::load_config_file();
        assert!(config.is_enabled(), "log context must be ON by default");
        let token_keys: Vec<&str> = config.tokens.iter().map(|(k, _)| k.as_str()).collect();
        for expected in [
            "cid",
            "trace_id",
            "trace_path",
            "span_id",
            "parent_span_id",
            "service",
            "timestamp",
        ] {
            assert!(
                token_keys.contains(&expected),
                "built-in template must carry '{expected}'"
            );
        }
        assert!(
            config.constants.is_empty(),
            "built-in default has no constants"
        );

        // 2. OPT-OUT: app.log.context=false disables the feature entirely
        crate::util::overrides::set(FEATURE_FLAG, "false");
        let config = LogContextConfig::load_config_file();
        crate::util::overrides::clear(FEATURE_FLAG);
        assert!(!config.is_enabled(), "app.log.context=false must opt out");

        // 3. APP FILE OVERRIDES: an app-log-context.yaml on the resource path
        // REPLACES the built-in template entirely (no merge)
        let dir = std::env::temp_dir().join(format!("pc-logctx-default-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        std::fs::write(
            dir.join("app-log-context.yaml"),
            "context:\n  onlyKey: $service\n",
        )
        .unwrap();
        crate::util::resources::prepend_resource_root(&dir);
        let config = LogContextConfig::load_config_file();
        assert!(config.is_enabled());
        assert_eq!(
            config.tokens,
            vec![
                ("onlyKey".to_string(), "service".to_string()),
                // the engine supplies the UTC timestamp when the template maps $utc to no key
                ("timestamp".to_string(), "utc".to_string()),
            ],
            "the application template must replace the built-in default entirely"
        );
        std::fs::remove_dir_all(&dir).ok();
    }

    /// The automatic UTC timestamp: inserted as `timestamp`, falling back to
    /// `utc` when `timestamp` is taken, and left out with a warning when both
    /// are; an explicit `$utc` mapping is kept as authored (no duplicate).
    #[test]
    fn utc_timestamp_is_supplied_when_the_template_omits_it() {
        let reader = |text: &str| ConfigReader::from_yaml_text(text).expect("yaml");
        let inserted = LogContextConfig::from_reader(&reader("context:\n  svc: $service\n"));
        assert!(inserted
            .tokens
            .contains(&("timestamp".to_string(), "utc".to_string())));
        let explicit =
            LogContextConfig::from_reader(&reader("context:\n  when: $utc\n  svc: $service\n"));
        assert_eq!(
            1,
            explicit.tokens.iter().filter(|(_, t)| t == "utc").count()
        );
        assert!(explicit
            .tokens
            .contains(&("when".to_string(), "utc".to_string())));
        let fallback = LogContextConfig::from_reader(&reader("context:\n  timestamp: $service\n"));
        assert!(fallback
            .tokens
            .contains(&("utc".to_string(), "utc".to_string())));
        let both_taken = LogContextConfig::from_reader(&reader(
            "context:\n  timestamp: $service\n  utc: hello\n",
        ));
        assert!(!both_taken.tokens.iter().any(|(_, t)| t == "utc"));
    }

    /// The level decides for every line but the trace record, which is
    /// written at any level, `off` included (RFC-0019).
    #[test]
    fn a_trace_record_is_written_whatever_the_level() {
        let info = |target: &'static str| {
            log::Metadata::builder()
                .level(log::Level::Info)
                .target(target)
                .build()
        };
        for level in [
            log::LevelFilter::Off,
            log::LevelFilter::Error,
            log::LevelFilter::Warn,
            log::LevelFilter::Info,
        ] {
            let logger = PlatformLogger {
                format: LogFormat::Text,
                level,
            };
            assert!(
                log::Log::enabled(&logger, &info(TRACE_RECORD_TARGET)),
                "a trace record at the level {level}"
            );
            // the control: any other line follows the level
            assert_eq!(
                level >= log::LevelFilter::Info,
                log::Log::enabled(&logger, &info("platform_core::telemetry")),
                "an info line at the level {level}"
            );
        }
    }

    /// The mark changes whether the record is written and nothing of what is
    /// written: the line is the one an unmarked record gives, in each format,
    /// and the JSON formats keep the record as a structured object.
    #[test]
    fn a_trace_record_is_the_line_it_was() {
        let now = std::time::SystemTime::now();
        let text = r#"{"trace":{"path":"GET /api/hello","service":"v1.hello"}}"#;
        let line = |format: LogFormat, target: &str| {
            let logger = PlatformLogger {
                format,
                level: log::LevelFilter::Warn,
            };
            logger.line(
                &log::Record::builder()
                    .args(format_args!("{text}"))
                    .level(log::Level::Info)
                    .target(target)
                    .module_path_static(Some("platform_core::telemetry"))
                    .file_static(Some("crates/platform-core/src/telemetry.rs"))
                    .line(Some(1))
                    .build(),
                now,
            )
        };
        for format in [LogFormat::Text, LogFormat::Json, LogFormat::Compact] {
            assert_eq!(
                line(format, "platform_core::telemetry"),
                line(format, TRACE_RECORD_TARGET)
            );
        }
        let written = line(LogFormat::Text, TRACE_RECORD_TARGET);
        assert!(
            written.ends_with(&format!(" INFO  [platform_core::telemetry] {text}")),
            "{written}"
        );
        let compact: serde_json::Value =
            serde_json::from_str(&line(LogFormat::Compact, TRACE_RECORD_TARGET)).expect("jsonl");
        assert_eq!("INFO", compact["level"]);
        assert_eq!(
            "platform_core::telemetry(crates/platform-core/src/telemetry.rs:1)",
            compact["source"]
        );
        assert_eq!("v1.hello", compact["message"]["trace"]["service"]);
    }

    /// Developer keys render first and the template wins, so a business key
    /// can never shadow a template key.
    #[test]
    fn template_keys_win_over_developer_keys() {
        let config = LogContextConfig::from_reader(
            &ConfigReader::from_yaml_text("context:\n  service: $service\n  env: dev\n")
                .expect("yaml"),
        );
        let mut state = trace::TraceState::new("greeting.demo", "t1", "GET /x", None, None);
        state
            .custom_log_keys
            .insert("service".to_string(), serde_json::json!("shadow"));
        state
            .custom_log_keys
            .insert("env".to_string(), serde_json::json!("shadow"));
        state
            .custom_log_keys
            .insert("user".to_string(), serde_json::json!("eric"));
        let out = config.render(&state, std::time::SystemTime::now());
        assert_eq!("greeting.demo", out["service"]);
        assert_eq!("dev", out["env"]);
        assert_eq!("eric", out["user"]);
        assert!(out.contains_key("timestamp"), "the automatic UTC timestamp");
    }
}
