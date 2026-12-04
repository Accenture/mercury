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

//! The shared vectors of the rule for a URL that a runtime writes to a log line or a trace annotation
//! (`tests/resources/mask-url-vectors.json`, byte-identical with the Java engine's
//! `system/platform-core/src/test/resources/` copy; Java twin `MaskUrlVectorsTest`): a user id and password are written
//! as `***`, and the query string and a fragment are left out. The vectors whose id begins with `limit-` hold the
//! declared limits, so that what the rule does not recognise is written the same way in every runtime.

use platform_core::util::mask_url;
use serde_json::Value as Json;

const VECTORS: &str = include_str!("resources/mask-url-vectors.json");

fn vectors() -> Vec<Json> {
    let doc: Json = serde_json::from_str(VECTORS).expect("the vector file is JSON");
    assert_eq!(doc["format"], "mercury-mask-url-vectors");
    assert_eq!(doc["version"], "1");
    doc["vectors"].as_array().expect("vectors").clone()
}

fn text_of<'a>(vector: &'a Json, key: &str) -> &'a str {
    vector[key].as_str().expect("a text value")
}

#[test]
fn every_vector_is_written_as_the_file_says() {
    let vectors = vectors();
    let differences: Vec<String> = vectors
        .iter()
        .filter_map(|v| {
            let written = mask_url(text_of(v, "text"));
            (written != text_of(v, "written")).then(|| format!("{}: {written}", text_of(v, "id")))
        })
        .collect();
    assert_eq!(differences, Vec::<String>::new());
    assert_eq!(vectors.len(), 35);
}

#[test]
fn the_file_holds_both_kinds_of_vector_and_the_declared_limits() {
    // the controls: a function that returns its input, and one that masks everything, both fail the file
    let vectors = vectors();
    let unchanged = vectors
        .iter()
        .filter(|v| text_of(v, "text") == text_of(v, "written"))
        .count();
    let limits = vectors
        .iter()
        .filter(|v| text_of(v, "id").starts_with("limit-"))
        .count();
    assert_eq!(vectors.len() - unchanged, 24);
    assert_eq!(unchanged, 11);
    assert_eq!(limits, 7);
}

#[test]
fn a_masked_text_is_not_changed_by_a_second_pass() {
    for v in vectors() {
        let written = text_of(&v, "written");
        assert_eq!(mask_url(written), written);
    }
}

#[test]
fn empty_text_is_returned_as_it_is() {
    assert_eq!(mask_url(""), "");
}
