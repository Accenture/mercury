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

//! Rust port of the Java `PlatformPublisher` (`org.platformlambda.askperson.PlatformPublisher`):
//! publishes through a route, by default `simple.kafka.notification` of `minimalist-kafka` - a
//! `topic` header, the other headers as the record's headers, the message as the body, and an
//! answer when the broker has acknowledged the record. The extension therefore links no Kafka
//! client, and an installation without Kafka binds another function with the same contract to
//! `ask.publish.route`.
//!
//! The request is issued from the calling function's own task, inside its trace, so the publish
//! carries that function's span as its parent.

use std::time::Duration;

use async_trait::async_trait;
use platform_core::{EventEnvelope, Platform, PostOffice};
use rmpv::Value;

use crate::publisher::Publisher;

const TOPIC: &str = "topic";
const TIMEOUT: Duration = Duration::from_millis(10_000);

/// The publisher through a route of the platform.
pub struct PlatformPublisher {
    po: PostOffice,
    route: String,
}

impl PlatformPublisher {
    /// A publisher through `route`, the function that publishes.
    pub fn new(platform: &Platform, route: &str) -> PlatformPublisher {
        PlatformPublisher {
            po: PostOffice::new(platform),
            route: route.to_string(),
        }
    }
}

#[async_trait]
impl Publisher for PlatformPublisher {
    async fn publish(&self, topic: &str, headers: &[(String, String)], message: &Value) -> bool {
        let mut event = EventEnvelope::new()
            .set_to(&self.route)
            .set_raw_body(message.clone());
        for (name, value) in headers {
            event = event.set_header(name, value);
        }
        let event = event.set_header(TOPIC, topic);
        // the status alone: the publisher's own text may name a broker
        let status = match self.po.request(event, TIMEOUT).await {
            Ok(response) if !response.has_error() => return true,
            Ok(response) => response.status(),
            Err(e) => e.status(),
        };
        log::warn!(
            "{} did not publish to topic {topic} - status {status}",
            self.route
        );
        false
    }
}
