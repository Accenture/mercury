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

//! Utility layer of platform-core — configuration management first
//! (`draft-design-specs/platform-core-port.md`, increment 1).

pub mod app_config_reader;
pub mod config_reader;
pub mod elastic_queue;
pub mod feature;
pub mod managed_cache;
pub mod multi_level_map;
pub mod overrides;
pub mod resources;
pub mod w3c_trace;

/// Human-readable elapsed time — an EXACT port of the Java
/// `Utility.elapsedTime(long)`, shared by the actuator (`/info` uptime) and
/// the ManagedCache create log (both are Java-parity log/presentation
/// surfaces). Java's quirks are kept verbatim: strict `>` at the day/hour/
/// minute boundaries (exactly 1 minute renders "60 seconds", exactly 1 day
/// renders "24 hours"), zero components are omitted, and a sub-second value
/// renders as "N ms".
pub(crate) fn elapsed_time(duration: std::time::Duration) -> String {
    const ONE_SECOND_MS: u128 = 1000;
    const ONE_MINUTE_MS: u128 = 60 * ONE_SECOND_MS;
    const ONE_HOUR_MS: u128 = 60 * ONE_MINUTE_MS;
    const ONE_DAY_MS: u128 = 24 * ONE_HOUR_MS;
    let mut time = duration.as_millis();
    let mut parts: Vec<String> = Vec::new();
    if time > ONE_DAY_MS {
        let days = time / ONE_DAY_MS;
        parts.push(format!("{days} day{}", if days == 1 { "" } else { "s" }));
        time -= days * ONE_DAY_MS;
    }
    if time > ONE_HOUR_MS {
        let hours = time / ONE_HOUR_MS;
        parts.push(format!("{hours} hour{}", if hours == 1 { "" } else { "s" }));
        time -= hours * ONE_HOUR_MS;
    }
    if time > ONE_MINUTE_MS {
        let minutes = time / ONE_MINUTE_MS;
        parts.push(format!(
            "{minutes} minute{}",
            if minutes == 1 { "" } else { "s" }
        ));
        time -= minutes * ONE_MINUTE_MS;
    }
    if time >= ONE_SECOND_MS {
        let seconds = time / ONE_SECOND_MS;
        parts.push(format!(
            "{seconds} second{}",
            if seconds == 1 { "" } else { "s" }
        ));
    }
    if parts.is_empty() {
        format!("{time} ms")
    } else {
        parts.join(" ")
    }
}

/// Prepare a URL for a log line or a trace annotation - the Java
/// `Utility.maskUrl`: a user id and password are written as `***`, and the
/// query string and a fragment are left out. Use it where a URL is formatted
/// for a line of your own, a connection URL for example; the URL that is used
/// for the call is never changed.
///
/// The rule works on the text and not through a URI parser, so a `redis://`,
/// `mongodb://` or `jdbc:` URL is read as an `https://` one is. When the text
/// holds `://`, its authority is what follows the first `://`, up to the
/// first `/`, `?` or `#`, or the end of the text; when the authority holds an
/// `@`, the part of the authority before its last `@` is written as `***`.
/// Then the text is cut at its first `?` or `#`.
///
/// This is a best effort for the shapes the rule can recognise, and not a
/// promise that the result holds no credential. A path is written as it is. A
/// password that holds an unencoded `/`, `?` or `#` ends the authority early,
/// as RFC 3986 reads it, and a text without `://` has no authority for this
/// rule. The rule reads one URL: split a text that holds a list of URLs, and
/// pass each one through. The shared vectors in
/// `tests/resources/mask-url-vectors.json`, byte-identical with the Java
/// engine's copy, hold those limits.
pub fn mask_url(url: &str) -> String {
    const SCHEME_END: &str = "://";
    const MASKED: &str = "***";
    // the query string and the fragment end the authority too, so cutting
    // first changes no result
    let text = url.find(['?', '#']).map_or(url, |cut| &url[..cut]);
    let Some(scheme) = text.find(SCHEME_END) else {
        return text.to_string();
    };
    let authority = scheme + SCHEME_END.len();
    let end = text[authority..]
        .find('/')
        .map_or(text.len(), |slash| authority + slash);
    match text[authority..end].rfind('@') {
        Some(at) => format!("{}{MASKED}{}", &text[..authority], &text[authority + at..]),
        None => text.to_string(),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::Duration;

    #[test]
    fn elapsed_time_matches_java_utility() {
        // sub-second renders as ms (Java: sb.isEmpty() -> "N ms")
        assert_eq!(elapsed_time(Duration::from_millis(0)), "0 ms");
        assert_eq!(elapsed_time(Duration::from_millis(500)), "500 ms");
        assert_eq!(elapsed_time(Duration::from_secs(1)), "1 second");
        assert_eq!(elapsed_time(Duration::from_secs(61)), "1 minute 1 second");
        // Java's strict `>` boundary quirks, kept verbatim
        assert_eq!(elapsed_time(Duration::from_secs(60)), "60 seconds");
        assert_eq!(elapsed_time(Duration::from_secs(3600)), "60 minutes");
        assert_eq!(elapsed_time(Duration::from_secs(86_400)), "24 hours");
        // zero components are omitted (Java: no seconds part when remainder 0)
        assert_eq!(elapsed_time(Duration::from_secs(120)), "2 minutes");
        assert_eq!(elapsed_time(Duration::from_secs(1800)), "30 minutes");
        assert_eq!(
            elapsed_time(Duration::from_secs(90_061)),
            "1 day 1 hour 1 minute 1 second"
        );
    }
}
