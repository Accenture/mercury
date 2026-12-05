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

//! The API fetcher's two header logs read `fetcher.mask.extra.headers` with
//! the application configuration: the names of that list are masked beside the
//! four standard ones, through the features as the engine loads them (the twin
//! of the Java engine's `HeaderMaskTest#theConfiguredRuleReadsTheParameter`).
//!
//! One test function: the parameter is set before the configuration is read.

use event_script::mlm::MultiLevelMap;
use knowledge_graph::features::{self, HeaderMask, HttpResponseView};
use platform_core::automation::AsyncHttpRequest;
use platform_core::overrides;
use rmpv::Value;

const NODE: &str = "fetcher";
// the test's values are no credentials
const VALUE: &str = "demo-value";

#[test]
fn the_configured_rule_reads_the_parameter() {
    // each name trimmed, any case, an empty item ignored
    overrides::set(features::EXTRA_HEADERS, "X-Unit-Api-Key, , x-unit-session");
    features::load_declared_features();

    let rule = HeaderMask::configured();
    assert!(rule.masks("x-unit-api-key"));
    assert!(rule.masks("X-Unit-Session"));
    assert!(rule.masks("authorization"));
    assert!(!rule.masks("x-unit-other"));

    // the request-header log
    let before = features::get_feature("log-request-headers").expect("built-in feature");
    let mut request = AsyncHttpRequest::new()
        .set_header("accept", "application/json")
        .set_header("X-Unit-Api-Key", VALUE)
        .set_header("x-unit-other", VALUE);
    let mut state = MultiLevelMap::new();
    before.execute(Some(&mut request), None, &mut state, NODE);
    assert_eq!(
        Some(Value::from("***")),
        state.get_element("fetcher.header.request.X-Unit-Api-Key")
    );
    assert_eq!(
        Some(Value::from(VALUE)),
        state.get_element("fetcher.header.request.x-unit-other")
    );
    // the request is sent as it was built
    assert_eq!(Some(VALUE), request.header("X-Unit-Api-Key"));

    // the response-header log
    let after = features::get_feature("log-response-headers").expect("built-in feature");
    let response = HttpResponseView {
        status: 200,
        headers: vec![
            ("X-UNIT-SESSION".to_string(), VALUE.to_string()),
            ("Set-Cookie".to_string(), VALUE.to_string()),
            ("etag".to_string(), VALUE.to_string()),
        ],
        body: Value::Nil,
    };
    let mut state = MultiLevelMap::new();
    after.execute(None, Some(&response), &mut state, NODE);
    assert_eq!(
        Some(Value::from("***")),
        state.get_element("fetcher.header.response.X-UNIT-SESSION")
    );
    assert_eq!(
        Some(Value::from("***")),
        state.get_element("fetcher.header.response.Set-Cookie")
    );
    assert_eq!(
        Some(Value::from(VALUE)),
        state.get_element("fetcher.header.response.etag")
    );
}
