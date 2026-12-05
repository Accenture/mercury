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

//! API-fetcher features (Java `FeatureRunner` + `@FetchFeature` + the
//! `PlaygroundLoader` scan): named pre/post-processing hooks a provider node
//! lists in its `feature` property. A before-feature updates the outbound
//! HTTP request (e.g. an `oauth-bearer` implementation acquiring a token); an
//! after-feature reads the HTTP response. Both may read/write the graph
//! instance's state machine.
//!
//! Rust has no runtime annotation scanning, so features register either
//! **declaratively** with the `#[fetch_feature("name")]` macro (the Java
//! annotation analog — used in field installations for cases like fetching/
//! refreshing an OAuth 2.0 access token and inserting the bearer token into
//! the outbound request) or explicitly through [`register`]. The two
//! built-in demonstration features — `log-request-headers` and
//! `log-response-headers` — are themselves `#[fetch_feature]` declarations:
//! the engine dogfoods its extension point, like Java's `@FetchFeature`
//! classes. A stacked `#[optional_service("condition")]` marker gates a
//! declared feature on application configuration (Java `@OptionalService`,
//! evaluated at boot).
//!
//! Credentials are handled by design. A credential in the state machine is
//! not the issue and a credential in the application log is: a feature never
//! logs a request, a header or a value that carries one. The two header logs
//! save `***` in place of a credential header's value ([`HeaderMask`]), a best
//! effort for the names it knows.

use std::collections::{HashMap, HashSet};
use std::sync::{Arc, OnceLock, RwLock};

use event_script::mlm::MultiLevelMap;
use knowledge_graph_macros::fetch_feature;
use platform_core::automation::AsyncHttpRequest;
use platform_core::AppConfigReader;
use rmpv::Value;

/// The observable parts of an HTTP response for after-features.
pub struct HttpResponseView {
    pub status: i32,
    pub headers: Vec<(String, String)>,
    pub body: Value,
}

/// Java `FeatureRunner`. `run_before() == true` receives the mutable request
/// (no response yet); after-features receive the response.
pub trait FeatureRunner: Send + Sync {
    fn run_before(&self) -> bool;
    fn execute(
        &self,
        request: Option<&mut AsyncHttpRequest>,
        response: Option<&HttpResponseView>,
        state: &mut MultiLevelMap,
        node_name: &str,
    );
}

/// A `#[fetch_feature]`-annotated feature (Java `@FetchFeature`) collected
/// from the link-time inventory. `optional_service` carries a stacked
/// `#[optional_service("condition")]` marker (Java `@OptionalService`),
/// evaluated at boot by [`load_declared_features`].
pub struct FetchFeatureEntry {
    pub name: &'static str,
    pub optional_service: Option<&'static str>,
    pub factory: fn() -> Arc<dyn FeatureRunner>,
}

platform_core::inventory::collect!(FetchFeatureEntry);

/// Load every `#[fetch_feature]` from the link-time inventory (the Java
/// `PlaygroundLoader` classpath-scan analog). Runs at startup, before any
/// graph executes. An `optional_service` condition that does not hold skips
/// the feature (Java `Feature.isRequired`); a duplicate name warns +
/// last-wins (the one conflict policy) — and a later explicit [`register`]
/// call still replaces any feature (explicit wins over declarative). Returns
/// how many feature names are registered.
pub fn load_declared_features() -> usize {
    let config = AppConfigReader::get_instance();
    for entry in platform_core::inventory::iter::<FetchFeatureEntry> {
        if !platform_core::util::feature::is_required(entry.optional_service, config) {
            log::info!("Skip optional FetchFeature - {}", entry.name);
            continue;
        }
        register(entry.name, (entry.factory)());
    }
    // the header rule reads its parameter here, with the application
    // configuration at startup, as the Java engine does when it loads its
    // features
    HeaderMask::configured();
    registry().read().expect("feature registry poisoned").len()
}

fn registry() -> &'static RwLock<HashMap<String, Arc<dyn FeatureRunner>>> {
    static FEATURES: OnceLock<RwLock<HashMap<String, Arc<dyn FeatureRunner>>>> = OnceLock::new();
    FEATURES.get_or_init(|| RwLock::new(HashMap::new()))
}

/// Register a feature by name (the Java `@FetchFeature` value). A duplicate
/// name warns + last-wins (the one conflict policy, D2 — Java
/// `PlaygroundLoader` wording); explicit registration wins over declarative
/// because it runs later and replaces.
pub fn register(name: &str, feature: Arc<dyn FeatureRunner>) {
    if registry()
        .write()
        .expect("feature registry poisoned")
        .insert(name.to_string(), feature)
        .is_some()
    {
        log::warn!("Reloading FetchFeature {name} - please check duplicated feature name");
    }
    log::info!("Feature {name} loaded as API fetcher feature");
}

pub fn get_feature(name: &str) -> Option<Arc<dyn FeatureRunner>> {
    registry()
        .read()
        .expect("feature registry poisoned")
        .get(name)
        .cloned()
}

/// The parameter that adds header names to the base of [`HeaderMask`].
pub const EXTRA_HEADERS: &str = "fetcher.mask.extra.headers";
/// What a header log saves in place of a masked value.
pub const MASKED: &str = "***";
/// The names that are always masked (a header name is case-insensitive).
const BASE: [&str; 4] = [
    "authorization",
    "proxy-authorization",
    "cookie",
    "set-cookie",
];

/// The header names whose values the two header logs never hold (Java
/// `HeaderMask`).
///
/// A header log saves a provider's request or response headers into a graph's
/// state, and any later node can read the state and map it to the response.
/// Four names are always masked: `Authorization`, `Proxy-Authorization`,
/// `Cookie` and `Set-Cookie`. The parameter `fetcher.mask.extra.headers` adds
/// names: a comma-separated list, each name trimmed, an empty item ignored. No
/// parameter takes a name of the base out. A name is compared as a whole name,
/// in any case. The entry keeps the header's name and holds `***` in place of
/// its value, so the log shows that the header was there.
///
/// This is a best effort for the names it knows: a credential in a header of
/// another name is logged as it is. A feature of your own may use the same
/// rule through [`HeaderMask::configured`].
pub struct HeaderMask {
    names: HashSet<String>,
}

impl HeaderMask {
    /// A rule with the base and the names of a comma-separated list.
    pub fn of(extra_headers: &str) -> Self {
        let mut names: HashSet<String> = BASE.iter().map(|name| name.to_string()).collect();
        names.extend(
            extra_headers
                .split(',')
                .map(|name| name.trim().to_ascii_lowercase())
                .filter(|name| !name.is_empty()),
        );
        Self { names }
    }

    /// The rule of this application: the base, and the names of
    /// `fetcher.mask.extra.headers`, read once with the application
    /// configuration.
    pub fn configured() -> &'static HeaderMask {
        static CONFIGURED: OnceLock<HeaderMask> = OnceLock::new();
        CONFIGURED.get_or_init(|| {
            HeaderMask::of(&AppConfigReader::get_instance().get_property_or(EXTRA_HEADERS, ""))
        })
    }

    /// True when a header log holds `***` in place of this header's value.
    pub fn masks(&self, name: &str) -> bool {
        self.names.contains(&name.to_ascii_lowercase())
    }

    /// The value that a header log holds for a header: `***` for a masked
    /// header, and the value for any other.
    pub fn logged<'a>(&self, name: &str, value: &'a str) -> &'a str {
        if self.masks(name) {
            MASKED
        } else {
            value
        }
    }
}

/// Java `LogRequestHeaders` (`log-request-headers`): saves outbound request
/// headers into the state machine under `{node}.header.request.*`. The value
/// of a credential header is a credential, and any later node can read the
/// state and map it to the response: the log shows that the header is there,
/// under the name it was sent with, and never what it holds ([`HeaderMask`]).
#[fetch_feature("log-request-headers")]
struct LogRequestHeaders;

impl FeatureRunner for LogRequestHeaders {
    fn run_before(&self) -> bool {
        true
    }

    fn execute(
        &self,
        request: Option<&mut AsyncHttpRequest>,
        _response: Option<&HttpResponseView>,
        state: &mut MultiLevelMap,
        node_name: &str,
    ) {
        if let Some(request) = request {
            let mask = HeaderMask::configured();
            for (key, value) in request.headers() {
                let _ = state.set_element(
                    &format!("{node_name}.header.request.{key}"),
                    Value::from(mask.logged(key, value)),
                );
            }
        }
    }
}

/// Java `LogResponseHeaders` (`log-response-headers`): saves response
/// headers under `{node}.header.response.*`. A cookie that a provider sets is
/// a session's credential: the log shows that a credential header was there,
/// under the name the provider gave it, and never what it holds
/// ([`HeaderMask`]).
#[fetch_feature("log-response-headers")]
struct LogResponseHeaders;

impl FeatureRunner for LogResponseHeaders {
    fn run_before(&self) -> bool {
        false
    }

    fn execute(
        &self,
        _request: Option<&mut AsyncHttpRequest>,
        response: Option<&HttpResponseView>,
        state: &mut MultiLevelMap,
        node_name: &str,
    ) {
        if let Some(response) = response {
            let mask = HeaderMask::configured();
            for (key, value) in &response.headers {
                let _ = state.set_element(
                    &format!("{node_name}.header.response.{key}"),
                    Value::from(mask.logged(key, value)),
                );
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const NODE: &str = "fetcher";
    const ACCEPT: &str = "fetcher.header.request.accept";
    const JSON: &str = "application/json";
    // the test's token is no credential
    const TOKEN: &str = "Bearer demo-token";

    /// What the request-header log writes for one request.
    fn logged(request: &mut AsyncHttpRequest) -> MultiLevelMap {
        let mut state = MultiLevelMap::new();
        LogRequestHeaders.execute(Some(request), None, &mut state, NODE);
        state
    }

    #[test]
    fn the_authorization_header_is_logged_by_name_with_its_value_masked() {
        assert!(LogRequestHeaders.run_before());
        // a header name is case-insensitive, and the request keeps the name as the auth
        // feature wrote it
        for name in ["Authorization", "authorization", "AUTHORIZATION"] {
            let mut request = AsyncHttpRequest::new()
                .set_header("accept", JSON)
                .set_header(name, TOKEN);
            let state = logged(&mut request);
            assert_eq!(
                Some(Value::from("***")),
                state.get_element(&format!("{NODE}.header.request.{name}")),
                "{name}"
            );
            assert_eq!(Some(Value::from(JSON)), state.get_element(ACCEPT));
            let all = format!("{:?}", state.to_value());
            assert!(!all.contains("demo-token"), "{name}: {all}");
            // the request is sent as the auth feature left it
            assert_eq!(Some(TOKEN), request.header(name), "{name}");
        }
    }

    const RESPONSE: &str = "fetcher.header.response";
    // the test's cookie is no credential
    const COOKIE: &str = "session=demo-session; Path=/";

    /// What the response-header log writes for one response.
    fn logged_response(headers: &[(&str, &str)]) -> MultiLevelMap {
        let view = HttpResponseView {
            status: 200,
            headers: headers
                .iter()
                .map(|(k, v)| (k.to_string(), v.to_string()))
                .collect(),
            body: Value::Nil,
        };
        let mut state = MultiLevelMap::new();
        LogResponseHeaders.execute(None, Some(&view), &mut state, NODE);
        state
    }

    #[test]
    fn every_credential_header_is_logged_by_name_with_its_value_masked() {
        for name in [
            "Proxy-Authorization",
            "proxy-authorization",
            "Cookie",
            "COOKIE",
            "Set-Cookie",
        ] {
            let mut request = AsyncHttpRequest::new()
                .set_header("accept", JSON)
                .set_header(name, TOKEN);
            let state = logged(&mut request);
            assert_eq!(
                Some(Value::from("***")),
                state.get_element(&format!("{NODE}.header.request.{name}")),
                "{name}"
            );
            // the request is sent as it was built
            assert_eq!(Some(TOKEN), request.header(name), "{name}");
        }
    }

    #[test]
    fn a_name_is_compared_as_a_whole_name() {
        for name in ["X-Authorization-Id", "cookies", "set-cookie2"] {
            let mut request = AsyncHttpRequest::new().set_header(name, TOKEN);
            let state = logged(&mut request);
            assert_eq!(
                Some(Value::from(TOKEN)),
                state.get_element(&format!("{NODE}.header.request.{name}")),
                "{name}"
            );
        }
    }

    #[test]
    fn a_credential_header_of_the_response_is_logged_by_name_with_its_value_masked() {
        assert!(!LogResponseHeaders.run_before());
        // a header name is case-insensitive, and the log keeps the name as the provider wrote it
        for name in [
            "Set-Cookie",
            "set-cookie",
            "SET-COOKIE",
            "Cookie",
            "Authorization",
            "Proxy-Authorization",
        ] {
            let state = logged_response(&[("content-type", JSON), (name, COOKIE)]);
            assert_eq!(
                Some(Value::from("***")),
                state.get_element(&format!("{RESPONSE}.{name}")),
                "{name}"
            );
            assert_eq!(
                Some(Value::from(JSON)),
                state.get_element(&format!("{RESPONSE}.content-type"))
            );
            let all = format!("{:?}", state.to_value());
            assert!(!all.contains("demo-session"), "{name}: {all}");
        }
    }

    #[test]
    fn any_other_response_header_is_logged_as_it_is() {
        for name in ["etag", "X-Set-Cookie-Count", "cookies"] {
            let state = logged_response(&[(name, COOKIE)]);
            assert_eq!(
                Some(Value::from(COOKIE)),
                state.get_element(&format!("{RESPONSE}.{name}")),
                "{name}"
            );
        }
        // nothing is logged without a response
        let mut state = MultiLevelMap::new();
        LogResponseHeaders.execute(None, None, &mut state, NODE);
        assert!(state.is_empty());
    }

    #[test]
    fn the_base_is_masked_in_any_case_without_a_parameter() {
        for rule in [HeaderMask::of(""), HeaderMask::of(" , ,")] {
            for name in [
                "Authorization",
                "Proxy-Authorization",
                "Cookie",
                "Set-Cookie",
            ] {
                assert!(rule.masks(name), "{name}");
                assert!(rule.masks(&name.to_lowercase()), "{name}");
                assert!(rule.masks(&name.to_uppercase()), "{name}");
                assert_eq!("***", rule.logged(name, "demo-value"), "{name}");
            }
            assert!(!rule.masks("accept"));
            assert_eq!("demo-value", rule.logged("accept", "demo-value"));
        }
    }

    #[test]
    fn the_parameter_adds_names_to_the_base() {
        // each name trimmed, any case, an empty item ignored
        let rule = HeaderMask::of(" X-Api-Key , ,x-session-token,");
        for name in ["x-api-key", "X-API-KEY", "X-Session-Token"] {
            assert!(rule.masks(name), "{name}");
        }
        // a list adds to the base and takes nothing out of it
        for name in [
            "authorization",
            "proxy-authorization",
            "cookie",
            "set-cookie",
        ] {
            assert!(rule.masks(name), "{name}");
        }
        // a name is compared as a whole name
        for name in ["x-api-key-id", "api-key", "x-authorization", "cookies", ""] {
            assert!(!rule.masks(name), "{name}");
        }
    }

    #[test]
    fn a_request_without_the_header_logs_no_entry_for_it() {
        let mut request = AsyncHttpRequest::new().set_header("accept", JSON);
        let state = logged(&mut request);
        assert_eq!(Some(Value::from(JSON)), state.get_element(ACCEPT));
        let Some(Value::Map(entries)) = state.get_element("fetcher.header.request") else {
            panic!(
                "the header.request section is a map: {:?}",
                state.to_value()
            );
        };
        assert_eq!(1, entries.len(), "{entries:?}");
    }

    #[test]
    fn nothing_is_logged_without_a_request() {
        let mut state = MultiLevelMap::new();
        LogRequestHeaders.execute(None, None, &mut state, NODE);
        assert!(state.is_empty());
    }
}
