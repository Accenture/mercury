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

//! The masking logger at work, with the sample rules and a logger behind it
//! that keeps what it is handed: a text line, a structured message, a trace
//! record, and what a record keeps beside its text.
//!
//! This is a test binary of its own: the logger and the maximum level belong
//! to the process.

use std::sync::Mutex;

use log_masking::{MaskingLogger, MaskingRules};
use platform_core::logging::{PlatformLogger, TRACE_RECORD_TARGET};
use platform_core::{overrides, resources};
use serde_json::{json, Value};

/// What the logger behind the masking logger was handed for one record.
#[derive(Clone)]
struct Line {
    level: log::Level,
    target: String,
    module_path: Option<String>,
    file: Option<String>,
    line: Option<u32>,
    text: String,
}

static LINES: Mutex<Vec<Line>> = Mutex::new(Vec::new());

/// The engine's logger decides what is written, and this one keeps it in
/// place of printing it.
struct Capture {
    gate: PlatformLogger,
}

impl log::Log for Capture {
    fn enabled(&self, metadata: &log::Metadata) -> bool {
        self.gate.enabled(metadata)
    }

    fn log(&self, record: &log::Record) {
        LINES.lock().expect("capture").push(Line {
            level: record.level(),
            target: record.target().to_string(),
            module_path: record.module_path().map(str::to_string),
            file: record.file().map(str::to_string),
            line: record.line(),
            text: record.args().to_string(),
        });
    }

    fn flush(&self) {}
}

fn line_with(part: &str) -> Line {
    let lines = LINES.lock().expect("capture");
    lines
        .iter()
        .find(|line| line.text.contains(part))
        .cloned()
        .unwrap_or_else(|| {
            panic!(
                "no line with '{part}' in {:?}",
                lines.iter().map(|line| &line.text).collect::<Vec<_>>()
            )
        })
}

fn any_line_holds(part: &str) -> bool {
    LINES
        .lock()
        .expect("capture")
        .iter()
        .any(|line| line.text.contains(part))
}

#[test]
fn a_line_passes_through_the_rules_before_the_engine_logger_writes_it() {
    resources::prepend_resource_root("tests/resources");
    std::env::remove_var("RUST_LOG");
    overrides::set("log.level", "info");
    let rules = MaskingRules::load("classpath:/log-masking.yaml").expect("the sample rules");
    let gate = PlatformLogger::from_config();
    let level = gate.max_level();
    log::set_boxed_logger(Box::new(MaskingLogger::new(
        Box::new(Capture { gate }),
        rules,
    )))
    .expect("the one logger of this test binary");
    log::set_max_level(level);

    // a text message with a parameter
    let customer_email = "peter@customer.example.com";
    log::info!("customer {} granted with premium class", customer_email);
    let expected_line = line!() - 1;
    let written = line_with("granted with premium class");
    assert_eq!("customer <e-mail> granted with premium class", written.text);
    // the record is the one it was beside its text
    assert_eq!(log::Level::Info, written.level);
    assert_eq!(Some(module_path!()), written.module_path.as_deref());
    assert_eq!(module_path!(), written.target);
    assert!(written
        .file
        .as_deref()
        .is_some_and(|file| file.ends_with("masking_logger.rs")));
    assert_eq!(Some(expected_line), written.line);

    // an object message: the engine's logger takes a JSON object for a structured message
    let key_values = json!({"customer": customer_email, "class": "premium"});
    log::info!("{}", key_values);
    let written = line_with("premium\"");
    let message: Value = serde_json::from_str(&written.text).expect("still a JSON object");
    assert_eq!(json!({"customer": "<e-mail>", "class": "premium"}), message);
    // the value that the application logged is the one it was
    assert_eq!(customer_email, key_values["customer"]);

    // a name keeps its value masked, and the level of the line stays
    log::warn!("login failed for password={} at the gateway", "sample-word");
    let written = line_with("at the gateway");
    assert_eq!("login failed for password=*** at the gateway", written.text);
    assert_eq!(log::Level::Warn, written.level);

    // a structured message with nothing to mask is the text it was
    let plain = "{\"type\": \"info\",  \"count\": 3}";
    log::info!("{}", plain);
    assert_eq!(plain, line_with("\"count\"").text);

    // a text that begins like an object and is none is read as a text
    log::info!("{{not json}} from {}", customer_email);
    assert_eq!("{not json} from <e-mail>", line_with("not json").text);

    // a line that the level drops is not handed on
    log::debug!("a line at debug for {}", customer_email);
    assert!(!any_line_holds("a line at debug"));

    // the trace record is handed to the installed logger past the facade's
    // maximum level, and the engine's logger writes it at any level
    log::set_max_level(log::LevelFilter::Off);
    let dataset = json!({
        "trace": {"path": "GET /api/profile/100", "service": "hello.world", "status": 200},
        "annotations": {"customer": customer_email}
    });
    log::logger().log(
        &log::Record::builder()
            .args(format_args!("{dataset}"))
            .level(log::Level::Info)
            .target(TRACE_RECORD_TARGET)
            .module_path_static(Some("platform_core::telemetry"))
            .build(),
    );
    let written = line_with("hello.world");
    assert_eq!(TRACE_RECORD_TARGET, written.target);
    assert_eq!(
        Some("platform_core::telemetry"),
        written.module_path.as_deref()
    );
    let record: Value = serde_json::from_str(&written.text).expect("the record keeps its shape");
    assert_eq!("<e-mail>", record["annotations"]["customer"]);
    assert_eq!("GET /api/profile/100", record["trace"]["path"]);
    assert_eq!(200, record["trace"]["status"]);

    // no line holds the address
    assert!(!any_line_holds(customer_email));
    overrides::clear_all();
}
