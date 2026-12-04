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

//! The line the forwarder writes when it starts, in its own process (it installs a
//! capturing logger): the OTLP endpoint passes through the rule for a URL the engine
//! writes (RFC-0019) - a user id and password as `***`, the query string left out. The
//! exporter is given the endpoint as configured.

use std::sync::{Mutex, OnceLock};

use opentelemetry_forwarder::{config, OtelForwarderBootstrap};
use platform_core::{overrides, resources, EntryPoint};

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

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn the_start_up_line_masks_the_endpoint() {
    log::set_boxed_logger(Box::new(CaptureLogger)).expect("the capturing logger is the first");
    log::set_max_level(log::LevelFilter::Info);
    resources::prepend_resource_root("tests/resources");
    overrides::set(
        config::ENDPOINT,
        "http://someone:placeholder@127.0.0.1:8299/api/v2/otlp/v1/traces?view=full",
    );
    OtelForwarderBootstrap
        .start(&[])
        .await
        .expect("the forwarder starts");
    let line = line_starting("OpenTelemetry trace forwarder ready - ");
    assert!(
        line.contains(
            ", OTLP endpoint=http://***@127.0.0.1:8299/api/v2/otlp/v1/traces, compression="
        ),
        "{line}"
    );
}
