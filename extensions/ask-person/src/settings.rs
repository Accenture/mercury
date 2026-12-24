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

//! Rust port of the Java `AskSettings` (`org.platformlambda.askperson.AskSettings`): the
//! extension's configuration (RFC-0022 section 8). Each key holds a value and none lies under
//! another that holds one.

use platform_core::AppConfigReader;

use crate::value::java_is_blank;

/// `ask.token.key`: the signing text.
pub const TOKEN_KEY: &str = "ask.token.key";
/// `ask.token.previous-key`: accepted for verification during a rotation.
pub const PREVIOUS_KEY: &str = "ask.token.previous-key";
/// `ask.resume.url`: the graph endpoint as a gateway reaches it, with `{graph_id}`.
pub const RESUME_URL: &str = "ask.resume.url";
/// `ask.topic.question`: the topic of a node that names none.
pub const QUESTION_TOPIC: &str = "ask.topic.question";
/// `ask.topic.notify`: the notify topic of a node that names none.
pub const NOTIFY_TOPIC: &str = "ask.topic.notify";
/// `ask.publish.route`: the function that publishes.
pub const PUBLISH_ROUTE: &str = "ask.publish.route";
/// The placeholder of the graph's id in `ask.resume.url`.
pub const GRAPH_ID: &str = "{graph_id}";
const CORRELATION_HEADER: &str = "http.correlation.id.header";

/// The extension's settings.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct AskSettings {
    /// The signing text, or blank when it is not set.
    pub token_key: String,
    /// The signing text of before a rotation, or blank.
    pub previous_key: String,
    /// The graph endpoint as a gateway reaches it.
    pub resume_url: String,
    pub question_topic: String,
    pub notify_topic: String,
    pub publish_route: String,
    /// The header a reply carries the correlation id in.
    pub correlation_header: String,
}

impl AskSettings {
    /// The settings as the application's configuration gives them now.
    pub fn from_config() -> AskSettings {
        let config = AppConfigReader::get_instance();
        AskSettings::from(|key| config.get_property(key))
    }

    /// The settings as a configuration gives them, with the default of each key it does not set
    /// (Java `AskSettings.from(ConfigBase)`; the lookup is a key's value as text).
    pub fn from(config: impl Fn(&str) -> Option<String>) -> AskSettings {
        let or = |key: &str, default: &str| config(key).unwrap_or_else(|| default.to_string());
        let port = or("rest.server.port", &or("server.port", "8085"));
        AskSettings {
            token_key: or(TOKEN_KEY, ""),
            previous_key: or(PREVIOUS_KEY, ""),
            resume_url: or(
                RESUME_URL,
                &format!("http://127.0.0.1:{port}/api/graph/{GRAPH_ID}"),
            ),
            question_topic: or(QUESTION_TOPIC, "ask-person"),
            notify_topic: or(NOTIFY_TOPIC, "notify-person"),
            publish_route: or(PUBLISH_ROUTE, "simple.kafka.notification"),
            correlation_header: or(CORRELATION_HEADER, "X-Correlation-Id"),
        }
    }

    /// The signing keys that are set, the current one first.
    pub fn signing_keys(&self) -> Vec<Vec<u8>> {
        [&self.token_key, &self.previous_key]
            .into_iter()
            .filter(|text| !java_is_blank(text))
            .map(|text| text.as_bytes().to_vec())
            .collect()
    }
}
