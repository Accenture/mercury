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

//! The trace record of a traced function is written whatever the log level
//! says (RFC-0019 of mercury-composable): whether a request is traced is
//! decided by its REST entry, and not by a level.
//!
//! The `log` facade drops a line at the process's maximum level before the
//! installed logger sees it, so the telemetry function hands its record
//! straight to that logger, marked as the trace record.
//!
//! This is a test binary of its own: the logger and the maximum level belong
//! to the process.

use std::collections::HashMap;
use std::sync::Mutex;

use platform_core::logging::TRACE_RECORD_TARGET;
use platform_core::telemetry::Telemetry;
use platform_core::{resources, ComposableFunction, EventEnvelope, Platform};

/// What the installed logger was handed for one record.
struct Line {
    level: log::Level,
    target: String,
    module_path: Option<String>,
    file: Option<String>,
    text: String,
}

static LINES: Mutex<Vec<Line>> = Mutex::new(Vec::new());

const TRACE_PATH: &str = "TEST /trace/record/level";
const INFO_LINE: &str = "a line at info";

/// A logger that keeps every record it is handed, so the test sees what
/// reaches the installed logger and what the facade dropped before it.
struct Capture;

impl log::Log for Capture {
    fn enabled(&self, _metadata: &log::Metadata) -> bool {
        true
    }

    fn log(&self, record: &log::Record) {
        LINES.lock().expect("capture").push(Line {
            level: record.level(),
            target: record.target().to_string(),
            module_path: record.module_path().map(str::to_string),
            file: record.file().map(str::to_string),
            text: record.args().to_string(),
        });
    }

    fn flush(&self) {}
}

#[tokio::test]
async fn the_trace_record_reaches_the_logger_when_the_level_is_warn() {
    resources::prepend_resource_root("tests/resources");
    log::set_boxed_logger(Box::new(Capture)).expect("the one logger of this test binary");
    log::set_max_level(log::LevelFilter::Warn);
    // the control: a line that asks the level does not reach the logger
    log::info!("{INFO_LINE}");
    let dataset = serde_json::json!({
        "trace": {
            "id": "30100",
            "path": TRACE_PATH,
            "service": "v1.hello",
            "from": "unit.test",
            "status": 200,
            "success": true
        },
        "annotations": { "hello": "world" }
    });
    let event = EventEnvelope::new().set_body(&dataset).expect("body");
    Telemetry::new(&Platform::new())
        .handle_event(HashMap::new(), event, 0)
        .await
        .expect("the telemetry function");
    let lines = LINES.lock().expect("capture");
    assert!(
        !lines.iter().any(|line| line.text.contains(INFO_LINE)),
        "the level must drop an info line for this test"
    );
    let records: Vec<&Line> = lines
        .iter()
        .filter(|line| line.text.contains(TRACE_PATH))
        .collect();
    assert_eq!(
        1,
        records.len(),
        "the trace record must reach the logger at the level warn"
    );
    let record = records[0];
    // the record is the line it was: its level and where it comes from
    assert_eq!(log::Level::Info, record.level);
    assert_eq!(
        Some("platform_core::telemetry"),
        record.module_path.as_deref()
    );
    assert!(record
        .file
        .as_deref()
        .is_some_and(|file| file.ends_with("telemetry.rs")));
    // and it is marked, so that a logger can tell it from a line that follows the level
    assert_eq!(TRACE_RECORD_TARGET, record.target);
    assert_eq!("distributed.tracing", TRACE_RECORD_TARGET);
    let written: serde_json::Value = serde_json::from_str(&record.text).expect("a JSON record");
    assert_eq!(TRACE_PATH, written["trace"]["path"]);
    assert_eq!("v1.hello", written["trace"]["service"]);
    assert_eq!("world", written["annotations"]["hello"]);
}
