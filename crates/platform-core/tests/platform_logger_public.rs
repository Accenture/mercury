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

//! The engine's logger is public, for an application to wrap (RFC-0019 of
//! mercury-composable): an application that installs a logger of its own
//! first, with the engine's inside, has it for the whole process, and
//! `logging::init()` leaves it in place.
//!
//! This is a test binary of its own: the logger and the maximum level belong
//! to the process.

use std::sync::atomic::{AtomicUsize, Ordering};

use platform_core::logging::{self, PlatformLogger, TRACE_RECORD_TARGET};
use platform_core::{overrides, resources};

static HANDED_ON: AtomicUsize = AtomicUsize::new(0);

/// A logger of an application's own with the engine's inside: it counts what
/// it hands on, and the engine's logger decides and writes.
struct Wrapper {
    inner: PlatformLogger,
}

impl log::Log for Wrapper {
    fn enabled(&self, metadata: &log::Metadata) -> bool {
        self.inner.enabled(metadata)
    }

    fn log(&self, record: &log::Record) {
        if self.inner.enabled(record.metadata()) {
            HANDED_ON.fetch_add(1, Ordering::SeqCst);
            self.inner.log(record);
        }
    }

    fn flush(&self) {
        self.inner.flush();
    }
}

fn metadata(level: log::Level, target: &'static str) -> log::Metadata<'static> {
    log::Metadata::builder().level(level).target(target).build()
}

#[test]
fn an_application_wraps_the_engine_logger_and_keeps_it_for_the_process() {
    resources::prepend_resource_root("tests/resources");
    // the level comes from the configuration, as it does for `logging::init()`
    std::env::remove_var("RUST_LOG");
    overrides::set("log.level", "warn");
    overrides::set("log.format", "compact");

    let inner = PlatformLogger::from_config();
    assert_eq!(log::LevelFilter::Warn, inner.max_level());
    // the level decides, except for a trace record
    assert!(log::Log::enabled(
        &inner,
        &metadata(log::Level::Warn, "app")
    ));
    assert!(!log::Log::enabled(
        &inner,
        &metadata(log::Level::Info, "app")
    ));
    assert!(log::Log::enabled(
        &inner,
        &metadata(log::Level::Info, TRACE_RECORD_TARGET)
    ));

    // the application installs its own logger first, and sets the maximum
    // level from the engine's, which `init()` no longer does once it yields
    let level = inner.max_level();
    log::set_boxed_logger(Box::new(Wrapper { inner })).expect("the one logger of this test binary");
    log::set_max_level(level);

    // the engine's start finds a logger in place and leaves it there
    logging::init();
    assert_eq!(log::LevelFilter::Warn, log::max_level());

    log::warn!("a line at warn");
    log::info!("a line at info, which the level drops");
    assert_eq!(1, HANDED_ON.load(Ordering::SeqCst));
    overrides::clear_all();
}
