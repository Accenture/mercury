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

//! Rust port of the Java `Publisher` (`org.platformlambda.askperson.Publisher`): where a message
//! goes. The protocol hands one message, its topic and the headers of its record to a publisher
//! and learns whether the message was accepted; what publishes - Kafka through a route, a recorder
//! in a test - is not its concern.

use async_trait::async_trait;
use rmpv::Value;

/// Where a message goes.
#[async_trait]
pub trait Publisher: Send + Sync {
    /// Publish `message`, a JSON object, to `topic` with the headers of its record - the
    /// message's type, its spec and its graph. True when the publisher acknowledged the message.
    async fn publish(&self, topic: &str, headers: &[(String, String)], message: &Value) -> bool;
}
