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

//! `install()` puts the masking logger in place before the engine starts: a
//! rule file that cannot be used stops it and installs nothing, and the
//! engine's own `logging::init()` then leaves the logger where it is.
//!
//! This is a test binary of its own: the logger and the maximum level belong
//! to the process.

use platform_core::resources;

#[test]
fn install_refuses_rules_that_cannot_be_used_and_then_installs_once() {
    resources::prepend_resource_root("tests/resources");
    std::env::remove_var("RUST_LOG");

    // a rule file that is not there installs nothing
    let missing = log_masking::install_from("classpath:/no-such-rules.yaml")
        .expect_err("a rule file that is not there");
    assert!(
        missing
            .to_string()
            .contains("classpath:/no-such-rules.yaml"),
        "{missing}"
    );
    // a pattern that does not compile names its rule and installs nothing
    let broken = log_masking::install_from("classpath:/refused-rules.yaml")
        .expect_err("a pattern that does not compile");
    assert!(
        broken
            .to_string()
            .contains("'masking.rules[1]' (open group)"),
        "{broken}"
    );
    // the error stops an application's main, whose error type is the engine's
    let stops: platform_core::AppError = broken.into();
    assert!(stops.to_string().contains("log-masking: "), "{stops}");

    // the rules of classpath:/log-masking.yaml, and the level of the configuration
    log_masking::install().expect("the sample rules");
    assert_eq!(log::LevelFilter::Warn, log::max_level());

    // the engine's start finds a logger in place and leaves it there
    platform_core::logging::init();
    assert_eq!(log::LevelFilter::Warn, log::max_level());

    // one logger for a process
    let again = log_masking::install().expect_err("a logger is installed");
    assert!(again.to_string().contains("already installed"), "{again}");
}
