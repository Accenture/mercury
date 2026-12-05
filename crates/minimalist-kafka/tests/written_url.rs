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

//! The line the schema codec writes when it is ready, in its own process (it installs a
//! capturing logger): the registry URL passes through the rule for a URL the engine writes
//! (RFC-0019) - a user id and password as `***`, the query string left out. The registry
//! client takes its basic credentials from the URL by default, so a supported
//! configuration puts a password there; the client is given the URL as configured.

use std::sync::{Mutex, OnceLock};

use minimalist_kafka::SchemaCodec;
use platform_core::{resources, AppConfigReader};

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

/// The first captured line that starts with the text, or an empty text.
fn line_starting(text: &str) -> String {
    captured()
        .lock()
        .expect("capture log")
        .iter()
        .find(|line| line.starts_with(text))
        .cloned()
        .unwrap_or_default()
}

#[test]
fn the_schema_codec_line_masks_the_registry_url() {
    log::set_boxed_logger(Box::new(CaptureLogger)).expect("the capturing logger is the first");
    log::set_max_level(log::LevelFilter::Info);
    resources::prepend_resource_root("tests/resources");
    let config = AppConfigReader::get_instance();
    // no call is made against this URL: only the line the codec writes is under test
    let codec = SchemaCodec::for_registry(
        config,
        Some("http://someone:placeholder@127.0.0.1:1/registry?view=full"),
        "schema.registry",
    )
    .expect("the codec is built");
    assert!(codec.is_some());
    let line = line_starting("Schema codec ready (");
    assert!(
        line.starts_with(
            "Schema codec ready (registry=http://***@127.0.0.1:1/registry, prefix=schema.registry, "
        ),
        "{line}"
    );
}
