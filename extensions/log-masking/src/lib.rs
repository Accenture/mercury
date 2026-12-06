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

//! An elective filter for the application log (RFC-0019 of mercury-composable):
//! a logger that wraps the engine's and applies the rules of a
//! `log-masking.yaml` file to a line before the engine's logger writes it. The
//! Rust twin of the Java `extensions/log-masking`, with the same rule file.
//!
//! ```ignore
//! fn main() -> Result<(), platform_core::AppError> {
//!     platform_core::resources::prepend_resource_root(concat!(env!("CARGO_MANIFEST_DIR"), "/resources"));
//!     // before the engine starts: the `log` crate takes one logger for a process
//!     log_masking::install()?;
//!     platform_core::AutoStart::run()
//! }
//! ```
//!
//! **What it reads:** a line's message - a text, or each text value of a
//! structured message, which in this runtime is a message that is a JSON
//! object, such as the trace record; its keys are not touched.
//!
//! **What it does not reach:** the `context` block that the engine's logger
//! adds to a JSON line, a line that is printed without the logger, and what
//! leaves the application by another way than the log.
//!
//! **A rule** replaces what its pattern matches or, when the pattern has a
//! capture group, its first group only, so that a rule can keep a name and
//! mask its value. A match in which that group took no part, and a span of no
//! characters, are left as they are. The replacement is a literal text. The
//! rules are applied in the file's order, each to the result of the one before.
//!
//! **A text of more than `max.length` characters** is cut at that length
//! before the rules read it, and a mark follows what is written: what the
//! rules did not read is not written as if they had.
//!
//! It is a best effort that an installation chooses, extends or replaces. It
//! masks what its rules match and nothing else, and it costs time on every
//! line. Nothing is masked until an application calls [`install`].

use std::borrow::Cow;
use std::fmt;

use platform_core::logging::PlatformLogger;
use regex::{Regex, RegexBuilder};
use serde_json::Value;

/// Where the rule file is read from when an application names no other place.
pub const DEFAULT_LOCATION: &str = "classpath:/log-masking.yaml";
/// The bound on the text a pattern runs against when the rule file gives none.
pub const DEFAULT_MAX_LENGTH: usize = 8192;

const DEFAULT_REPLACEMENT: &str = "***";
const PREFIX: &str = "log-masking: ";
const CLASSPATH: &str = "classpath:";
const FILEPATH: &str = "file:";
const MASKING: &str = "masking";
const MAX_LENGTH: &str = "max.length";
const RULES: &str = "rules";
const NAME: &str = "name";
const PATTERN: &str = "pattern";
const REPLACEMENT: &str = "replacement";
const IGNORE_CASE: &str = "ignore.case";
const SECTION_KEYS: [&str; 2] = [MAX_LENGTH, RULES];
const RULE_KEYS: [&str; 4] = [NAME, PATTERN, REPLACEMENT, IGNORE_CASE];

/// Why a rule file cannot be used. The text names the file and the key at
/// fault and, for a rule that has a name, the name.
#[derive(Debug, Clone)]
pub struct MaskingError {
    message: String,
}

impl MaskingError {
    fn new(message: String) -> MaskingError {
        MaskingError { message }
    }
}

impl fmt::Display for MaskingError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.message)
    }
}

impl std::error::Error for MaskingError {}

/// So that `log_masking::install()?` stops an application's `main`, whose
/// error type is the engine's.
impl From<MaskingError> for platform_core::AppError {
    fn from(error: MaskingError) -> Self {
        platform_core::AppError::new(500, error.message)
    }
}

struct Rule {
    name: String,
    pattern: Regex,
    ignore_case: bool,
    replacement: String,
    /// the pattern has a capture group, so the first group is what is replaced
    group: bool,
}

impl Rule {
    /// The text as this rule leaves it: borrowed when the rule changed nothing.
    fn apply<'a>(&self, text: &'a str) -> Cow<'a, str> {
        let mut written: Option<String> = None;
        let mut last = 0;
        let mut replace = |start: usize, end: usize| {
            // the group took no part in this match, or the span holds no characters
            if start < last || start == end {
                return;
            }
            let out = written
                .get_or_insert_with(|| String::with_capacity(text.len() + self.replacement.len()));
            out.push_str(&text[last..start]);
            out.push_str(&self.replacement);
            last = end;
        };
        if self.group {
            for captures in self.pattern.captures_iter(text) {
                if let Some(first) = captures.get(1) {
                    replace(first.start(), first.end());
                }
            }
        } else {
            for found in self.pattern.find_iter(text) {
                replace(found.start(), found.end());
            }
        }
        match written {
            None => Cow::Borrowed(text),
            Some(mut out) => {
                out.push_str(&text[last..]);
                Cow::Owned(out)
            }
        }
    }
}

/// The rules of a `log-masking.yaml` file, and what they do to a text and to
/// a structured message.
pub struct MaskingRules {
    rules: Vec<Rule>,
    max_length: usize,
    cut_mark: String,
}

impl MaskingRules {
    /// Read a rule file. `location` has the prefix `classpath:`, which is
    /// looked up in the application's resource roots, or `file:`.
    ///
    /// The error names the file when it is not there or is not a YAML
    /// document, and the key at fault when a rule cannot be used.
    pub fn load(location: &str) -> Result<MaskingRules, MaskingError> {
        let place = if location.trim().is_empty() {
            DEFAULT_LOCATION
        } else {
            location.trim()
        };
        let origin = format!("{PREFIX}{place}: ");
        let path = match place.strip_prefix(FILEPATH) {
            Some(file) => Some(std::path::PathBuf::from(file)),
            None => platform_core::resources::resolve_classpath(
                place.strip_prefix(CLASSPATH).unwrap_or(place),
            ),
        };
        let text = match path {
            Some(path) if path.is_file() => std::fs::read_to_string(&path).map_err(|e| {
                MaskingError::new(format!("{origin}the rule file cannot be read - {e}"))
            })?,
            _ => {
                return Err(MaskingError::new(format!(
                    "{origin}the rule file was not found"
                )))
            }
        };
        let document: Value = serde_yaml::from_str(&text).map_err(|e| {
            MaskingError::new(format!(
                "{origin}the rule file is not a YAML document - {e}"
            ))
        })?;
        Self::parse(&document, &origin)
    }

    /// Take the rules from the content of a rule file: the document that
    /// holds the `masking` section.
    pub fn from_document(document: &Value) -> Result<MaskingRules, MaskingError> {
        Self::parse(document, PREFIX)
    }

    fn parse(document: &Value, origin: &str) -> Result<MaskingRules, MaskingError> {
        let refuse = |text: String| Err(MaskingError::new(format!("{origin}{text}")));
        let Some(section) = document.get(MASKING).and_then(Value::as_object) else {
            return refuse(format!(
                "'{MASKING}' is missing: the section that holds the rules"
            ));
        };
        if let Some(other) = section
            .keys()
            .find(|key| !SECTION_KEYS.contains(&key.as_str()))
        {
            return refuse(format!(
                "'{MASKING}.{other}' is not a key of this file - the keys here are {}",
                SECTION_KEYS.join(", ")
            ));
        }
        let max_length = match section.get(MAX_LENGTH) {
            None | Some(Value::Null) => DEFAULT_MAX_LENGTH,
            Some(value) => match whole_number(value) {
                Some(length) if length >= 1 => length,
                _ => {
                    return refuse(format!(
                        "'{MASKING}.{MAX_LENGTH}' must be a whole number of 1 or more"
                    ))
                }
            },
        };
        let entries = match section.get(RULES).and_then(Value::as_array) {
            Some(entries) if !entries.is_empty() => entries,
            _ => return refuse(format!("'{MASKING}.{RULES}' must hold at least one rule")),
        };
        let mut rules = Vec::with_capacity(entries.len());
        for (index, entry) in entries.iter().enumerate() {
            match rule_of(entry, &format!("{MASKING}.{RULES}[{index}]")) {
                Ok(rule) => rules.push(rule),
                Err(text) => return refuse(text),
            }
        }
        Ok(MaskingRules {
            rules,
            max_length,
            cut_mark: format!(" [log-masking: cut at {max_length} characters]"),
        })
    }

    /// Apply the rules to a text: a line's message or a text value of a
    /// structured message. Borrowed when no rule changed it.
    pub fn mask<'a>(&self, text: &'a str) -> Cow<'a, str> {
        // a text has at most as many characters as it has bytes, so a short one is not counted
        let cut_at = if text.len() > self.max_length {
            text.char_indices().nth(self.max_length).map(|(at, _)| at)
        } else {
            None
        };
        let mut current = Cow::Borrowed(match cut_at {
            Some(at) => &text[..at],
            None => text,
        });
        for rule in &self.rules {
            if let Cow::Owned(written) = rule.apply(&current) {
                current = Cow::Owned(written);
            }
        }
        if cut_at.is_some() {
            let mut written = current.into_owned();
            written.push_str(&self.cut_mark);
            return Cow::Owned(written);
        }
        current
    }

    /// Apply the rules to the text values of a structured message, at any
    /// depth. The keys, and the values that are no text, are left as they are.
    ///
    /// `None` when no rule changed a value; otherwise the message as the
    /// rules leave it. The message that was given is not changed.
    pub fn mask_values(&self, message: &Value) -> Option<Value> {
        match message {
            Value::String(text) => match self.mask(text) {
                Cow::Owned(written) => Some(Value::String(written)),
                Cow::Borrowed(_) => None,
            },
            Value::Array(items) => {
                let mut written: Option<Vec<Value>> = None;
                for (index, item) in items.iter().enumerate() {
                    if let Some(masked) = self.mask_values(item) {
                        written.get_or_insert_with(|| items.clone())[index] = masked;
                    }
                }
                written.map(Value::Array)
            }
            Value::Object(entries) => {
                let mut written: Option<serde_json::Map<String, Value>> = None;
                for (key, value) in entries {
                    if let Some(masked) = self.mask_values(value) {
                        written
                            .get_or_insert_with(|| entries.clone())
                            .insert(key.clone(), masked);
                    }
                }
                written.map(Value::Object)
            }
            _ => None,
        }
    }

    /// Apply the rules to a line's message as the engine's logger takes it:
    /// a message that is a JSON object is a structured message, whose text
    /// values are read one by one and whose shape is kept; any other message
    /// is a text. Borrowed when no rule changed it.
    pub fn mask_message<'a>(&self, message: &'a str) -> Cow<'a, str> {
        if message.starts_with('{') {
            if let Ok(structured @ Value::Object(_)) = serde_json::from_str::<Value>(message) {
                return match self.mask_values(&structured) {
                    Some(written) => Cow::Owned(written.to_string()),
                    None => Cow::Borrowed(message),
                };
            }
        }
        self.mask(message)
    }

    /// The number of rules.
    pub fn len(&self) -> usize {
        self.rules.len()
    }

    /// A rule file holds at least one rule, so this is false for rules that were read.
    pub fn is_empty(&self) -> bool {
        self.rules.is_empty()
    }

    /// The longest text, in characters, that a pattern runs against.
    pub fn max_length(&self) -> usize {
        self.max_length
    }
}

/// The rules as they were read, on one line: two sets of rules are the same
/// when this is.
impl fmt::Display for MaskingRules {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{MAX_LENGTH}={}; {RULES}=[", self.max_length)?;
        for (index, rule) in self.rules.iter().enumerate() {
            if index > 0 {
                f.write_str(", ")?;
            }
            write!(
                f,
                "{}|{}|{IGNORE_CASE}={}|{}",
                rule.name,
                rule.pattern.as_str(),
                rule.ignore_case,
                rule.replacement
            )?;
        }
        f.write_str("]")
    }
}

/// A whole number, also when the file writes it with a fraction of zero.
fn whole_number(value: &Value) -> Option<usize> {
    if let Some(whole) = value.as_u64() {
        return usize::try_from(whole).ok();
    }
    match value.as_f64() {
        Some(number) if number.fract() == 0.0 && number >= 0.0 && number <= u32::MAX as f64 => {
            Some(number as usize)
        }
        _ => None,
    }
}

/// One rule of the file, or the text that refuses it. `key` is the rule's
/// key in the file, such as `masking.rules[1]`.
fn rule_of(entry: &Value, key: &str) -> Result<Rule, String> {
    let Some(rule) = entry.as_object() else {
        return Err(format!(
            "'{key}' is not a rule - a rule has a name and a pattern"
        ));
    };
    // a rule option with a slip in its name would do nothing, so it is refused
    if let Some(other) = rule.keys().find(|name| !RULE_KEYS.contains(&name.as_str())) {
        return Err(format!(
            "'{key}.{other}' is not a key of this file - the keys here are {}",
            RULE_KEYS.join(", ")
        ));
    }
    let name = match rule.get(NAME).and_then(Value::as_str) {
        Some(name) if !name.trim().is_empty() => name,
        _ => return Err(format!("'{key}' has no name")),
    };
    let pattern = match rule.get(PATTERN).and_then(Value::as_str) {
        Some(pattern) if !pattern.is_empty() => pattern,
        _ => return Err(format!("'{key}' ({name}) has no pattern")),
    };
    let replacement = match rule.get(REPLACEMENT) {
        None | Some(Value::Null) => DEFAULT_REPLACEMENT,
        Some(Value::String(text)) => text,
        Some(_) => return Err(format!("'{key}.{REPLACEMENT}' ({name}) must be a text")),
    };
    let ignore_case = match rule.get(IGNORE_CASE) {
        None | Some(Value::Null) => false,
        Some(Value::Bool(ignore)) => *ignore,
        Some(_) => {
            return Err(format!(
                "'{key}.{IGNORE_CASE}' ({name}) must be true or false"
            ))
        }
    };
    let compiled = RegexBuilder::new(pattern)
        .case_insensitive(ignore_case)
        .build()
        .map_err(|e| {
            // the last line of the engine's text says what is wrong; the lines before it draw the pattern
            let text = e.to_string();
            let reason = text.lines().last().unwrap_or_default();
            format!(
                "'{key}' ({name}) has a pattern that does not compile - {}",
                reason.strip_prefix("error: ").unwrap_or(reason)
            )
        })?;
    Ok(Rule {
        name: name.to_string(),
        group: compiled.captures_len() > 1,
        pattern: compiled,
        ignore_case,
        replacement: replacement.to_string(),
    })
}

/// A logger that applies the rules to a record's message and hands the
/// record on to the logger inside it, which decides by its level and writes.
///
/// [`install`] puts one in place around the engine's logger. An application
/// that has a logger of its own wraps that one the same way.
pub struct MaskingLogger {
    inner: Box<dyn log::Log>,
    rules: MaskingRules,
}

impl MaskingLogger {
    /// `inner` is the logger that writes; `rules` are applied to each record it would write.
    pub fn new(inner: Box<dyn log::Log>, rules: MaskingRules) -> MaskingLogger {
        MaskingLogger { inner, rules }
    }
}

impl log::Log for MaskingLogger {
    /// The logger inside decides: for the engine's logger that is the level,
    /// except for a trace record, which it writes at any level.
    fn enabled(&self, metadata: &log::Metadata) -> bool {
        self.inner.enabled(metadata)
    }

    fn log(&self, record: &log::Record) {
        // a record that will not be written costs no rule
        if !self.inner.enabled(record.metadata()) {
            return;
        }
        let message = record.args().to_string();
        let written = self.rules.mask_message(&message);
        self.inner.log(
            &log::Record::builder()
                .args(format_args!("{written}"))
                .level(record.level())
                .target(record.target())
                .module_path(record.module_path())
                .file(record.file())
                .line(record.line())
                .build(),
        );
    }

    fn flush(&self) {
        self.inner.flush();
    }
}

/// Install the masking logger around the engine's logger, with the rules of
/// `classpath:/log-masking.yaml`. See [`install_from`].
pub fn install() -> Result<(), MaskingError> {
    install_from(DEFAULT_LOCATION)
}

/// Install the masking logger around the engine's logger, with the rules of
/// the file at `location` (`classpath:` or `file:`).
///
/// Call it before the engine starts, after the application's resource roots
/// are set: the `log` crate takes one logger for a process, and the engine's
/// `logging::init()` leaves a logger that is in place where it is. The
/// engine's logger is built as `init()` builds it, from `log.format` and
/// `log.level`, and the process's maximum level is set from it.
///
/// A rule file that is not there, or that holds a rule which cannot be used,
/// is an error and installs nothing: return it from `main`, so that the
/// application does not start. A filter that quietly filters nothing is worse
/// than none.
pub fn install_from(location: &str) -> Result<(), MaskingError> {
    let rules = MaskingRules::load(location)?;
    let (count, max_length) = (rules.len(), rules.max_length());
    let inner = PlatformLogger::from_config();
    let level = inner.max_level();
    log::set_boxed_logger(Box::new(MaskingLogger::new(Box::new(inner), rules))).map_err(|_| {
        MaskingError::new(format!(
            "{PREFIX}a logger is already installed - call install() before the engine starts"
        ))
    })?;
    log::set_max_level(level);
    log::info!("Log masking is in force: {count} rule(s) of {location}, max.length {max_length}");
    Ok(())
}
