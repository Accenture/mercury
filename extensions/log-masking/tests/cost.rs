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

//! What the filter costs: lines per second through a logger without the
//! masking logger and through one with the sample rules. The logger behind
//! both formats each message and writes nowhere, so the figures are the cost
//! of a record and of the rules, and not of a console. The page of the crate
//! states what a run of this test measured:
//!
//! ```text
//! cargo test --release -p mercury-log-masking --test cost -- --nocapture
//! ```

use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;
use std::time::Instant;

use log::Log;
use log_masking::{MaskingLogger, MaskingRules};
use serde_json::json;

const CUSTOMER: &str = "peter@customer.example.com";
const WARM_UP: usize = 60_000;
const LINES: usize = 300_000;
const FLOOR_PER_SECOND: u128 = 10_000;

/// Formats each message, as the engine's logger would, and keeps only the counts.
#[derive(Clone, Default)]
struct Sink {
    lines: Arc<AtomicUsize>,
    characters: Arc<AtomicUsize>,
}

impl Log for Sink {
    fn enabled(&self, _metadata: &log::Metadata) -> bool {
        true
    }

    fn log(&self, record: &log::Record) {
        self.lines.fetch_add(1, Ordering::Relaxed);
        self.characters
            .fetch_add(record.args().to_string().len(), Ordering::Relaxed);
    }

    fn flush(&self) {}
}

/// One line in three of each kind: nothing to mask, a text with an address, a
/// structured message. Returns lines per second.
fn write(logger: &dyn Log, lines: usize) -> u128 {
    let structured = json!({
        "trace": {
            "path": "GET /api/profile/100", "service": "hello.world",
            "id": "5f0e9c1c7a2f4c0b9d0c1b2a3f4e5d6c", "success": true, "status": 200, "exec_time": 0.25
        },
        "annotations": {"customer": CUSTOMER}
    })
    .to_string();
    let hand = |arguments: std::fmt::Arguments| {
        logger.log(
            &log::Record::builder()
                .args(arguments)
                .level(log::Level::Info)
                .target("cost")
                .build(),
        );
    };
    let start = Instant::now();
    for _ in 0..lines / 3 {
        hand(format_args!(
            "Reactive HTTP server running on port-{}",
            8085
        ));
        hand(format_args!(
            "customer {CUSTOMER} granted with premium class"
        ));
        hand(format_args!("{structured}"));
    }
    lines as u128 * 1_000_000_000 / start.elapsed().as_nanos().max(1)
}

#[test]
fn the_sample_rules_cost_is_measured() {
    let location = format!(
        "file:{}/sample/log-masking.yaml",
        env!("CARGO_MANIFEST_DIR")
    );
    let rules = MaskingRules::load(&location).expect("the shipped sample");
    let plain_sink = Sink::default();
    let masked_sink = Sink::default();
    let masked = MaskingLogger::new(Box::new(masked_sink.clone()), rules);

    write(&plain_sink, WARM_UP);
    write(&masked, WARM_UP);
    let plain_rate = write(&plain_sink, LINES);
    let masked_rate = write(&masked, LINES);

    assert_eq!(WARM_UP + LINES, plain_sink.lines.load(Ordering::Relaxed));
    assert_eq!(WARM_UP + LINES, masked_sink.lines.load(Ordering::Relaxed));
    // the rules were at work: the masked lines are shorter than the plain ones
    assert!(
        masked_sink.characters.load(Ordering::Relaxed)
            < plain_sink.characters.load(Ordering::Relaxed)
    );
    println!(
        "log-masking cost: {plain_rate} lines per second without the masking logger, \
         {masked_rate} with the sample rules"
    );
    assert!(
        masked_rate > FLOOR_PER_SECOND,
        "{masked_rate} lines per second with the sample rules"
    );
}
