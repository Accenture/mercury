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

//! **The Simple inbox** - a sample gateway of the ask-a-person protocol (RFC-0022 section 13), the
//! Rust twin of the Java `extensions/simple-inbox`. It writes each question as a Markdown file of
//! `curl` commands. It is the inbox that an auto-pilot AI agent and a person screen together, and
//! it shows how a reply resumes a graph.
//!
//! There is little to start here. Linking `mercury-minimalist-kafka` runs its auto-start, which
//! reads `resources/kafka-flow-adapter.yaml` and binds the question topic and the notify topic to
//! `simple.inbox.intake` under this application's own consumer group, so it gets every message
//! whichever other gateway reads it too. This application starts the timer of the sweep, which
//! marks expired questions and publishes the comments that a person or an agent wrote into a file.
//!
//! ```bash
//! cargo run -p simple-inbox
//! ```

use std::time::Duration;

use async_trait::async_trait;
use platform_core::{main_application, AppError, EntryPoint, EventEnvelope, Platform, PostOffice};
use simple_inbox::SimpleInbox;

/// How often the open questions are looked at, for an expiry that has passed and for a comment.
const SWEEP_INTERVAL: Duration = Duration::from_secs(30);

/// Entry point. Referencing the library target keeps its annotation inventory (the two functions)
/// linked, and through it the flow adapter's.
#[main_application]
struct SimpleInboxApp;

#[async_trait]
impl EntryPoint for SimpleInboxApp {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        let platform = Platform::get_instance();
        tokio::spawn(async move {
            let po = PostOffice::new(&platform);
            loop {
                tokio::time::sleep(SWEEP_INTERVAL).await;
                let tick = EventEnvelope::new().set_to(simple_inbox::SWEEP_ROUTE);
                if let Err(error) = po.send(tick).await {
                    log::warn!("The sweep of the open questions was not started - {error}");
                }
            }
        });
        log::info!(
            "The Simple inbox writes into {} and publishes comments to topic {} ({} and {}; the \
             adapter's health is {})",
            SimpleInbox::shared().folder().display(),
            simple_inbox::comment_topic(),
            simple_inbox::INTAKE_ROUTE,
            simple_inbox::SWEEP_ROUTE,
            simple_inbox::KAFKA_HEALTH_ROUTE
        );
        Ok(())
    }
}

platform_core::auto_start_main!();
