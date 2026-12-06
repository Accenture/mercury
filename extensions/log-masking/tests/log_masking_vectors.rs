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

//! The rules of the log-masking crate, held by the vector file that the Java
//! engine and the language packs share (RFC-0019 of mercury-composable): what
//! a rule replaces, the order of the rules, the bound on a text, a structured
//! message, and the rule files that are refused.

use log_masking::MaskingRules;
use serde_json::Value;

const VECTORS: &str = include_str!("resources/log-masking-vectors.json");
const SHIPPED_SAMPLE: &str = include_str!("../sample/log-masking.yaml");
const TEST_COPY: &str = include_str!("resources/log-masking.yaml");

fn vectors() -> Value {
    serde_json::from_str(VECTORS).expect("the vector file is JSON")
}

fn list<'a>(holder: &'a Value, key: &str) -> &'a Vec<Value> {
    holder[key]
        .as_array()
        .unwrap_or_else(|| panic!("{key} is a list"))
}

fn text<'a>(holder: &'a Value, key: &str) -> &'a str {
    holder[key]
        .as_str()
        .unwrap_or_else(|| panic!("{key} is a text"))
}

#[test]
fn every_text_is_written_as_its_vector_says() {
    let vectors = vectors();
    let mut problems = Vec::new();
    let mut count = 0;
    for set in list(&vectors, "sets") {
        let rules = MaskingRules::from_document(&set["file"]).expect("the rules of a set");
        for vector in list(set, "texts") {
            count += 1;
            let written = rules.mask(text(vector, "text"));
            if written != text(vector, "written") {
                problems.push(format!(
                    "{}/{} wrote '{written}'",
                    text(set, "id"),
                    text(vector, "id")
                ));
            }
        }
    }
    assert_eq!(Vec::<String>::new(), problems);
    assert_eq!(27, count, "the number of text vectors read");
}

#[test]
fn every_structured_message_is_written_as_its_vector_says() {
    let vectors = vectors();
    let mut problems = Vec::new();
    let mut count = 0;
    for set in list(&vectors, "sets") {
        let rules = MaskingRules::from_document(&set["file"]).expect("the rules of a set");
        for vector in list(set, "messages") {
            count += 1;
            let message = &vector["message"];
            let written = rules
                .mask_values(message)
                .unwrap_or_else(|| message.clone());
            if written != vector["written"] {
                problems.push(format!(
                    "{}/{} wrote {written}",
                    text(set, "id"),
                    text(vector, "id")
                ));
            }
            // and as the text that the engine's logger takes for a structured message
            let as_text = rules.mask_message(&message.to_string()).into_owned();
            let read_back: Value = serde_json::from_str(&as_text).expect("still a JSON object");
            if read_back != vector["written"] {
                problems.push(format!(
                    "{}/{} as a text wrote {as_text}",
                    text(set, "id"),
                    text(vector, "id")
                ));
            }
        }
    }
    assert_eq!(Vec::<String>::new(), problems);
    assert_eq!(6, count, "the number of message vectors read");
}

#[test]
fn every_refused_rule_file_is_refused_with_the_key_at_fault() {
    let vectors = vectors();
    let refused = list(&vectors, "refused");
    let mut problems = Vec::new();
    for vector in refused {
        let names = text(vector, "names");
        match MaskingRules::from_document(&vector["file"]) {
            Ok(_) => problems.push(format!("{} was not refused", text(vector, "id"))),
            Err(e) if !e.to_string().contains(names) => {
                problems.push(format!("{} does not name {names}: {e}", text(vector, "id")))
            }
            Err(_) => {}
        }
    }
    assert_eq!(Vec::<String>::new(), problems);
    assert_eq!(15, refused.len(), "the number of refused rule files read");
}

#[test]
fn the_sample_set_holds_the_rules_of_the_shipped_sample_file() {
    let vectors = vectors();
    let sample = list(&vectors, "sets")
        .iter()
        .find(|set| set["id"] == "sample")
        .expect("the sample set");
    let from_vectors =
        MaskingRules::from_document(&sample["file"]).expect("the sample set's rules");
    let location = format!(
        "file:{}/sample/log-masking.yaml",
        env!("CARGO_MANIFEST_DIR")
    );
    let shipped = MaskingRules::load(&location).expect("the shipped sample");
    assert_eq!(4, shipped.len());
    assert_eq!(8192, shipped.max_length());
    assert_eq!(from_vectors.to_string(), shipped.to_string());
}

#[test]
fn the_rule_file_of_the_tests_is_the_shipped_sample() {
    assert_eq!(SHIPPED_SAMPLE, TEST_COPY);
}

#[test]
fn a_rule_file_that_is_not_there_or_not_yaml_is_refused_by_its_location() {
    for location in [
        "classpath:/no-such-rules.yaml",
        "file:/no/such/folder/log-masking.yaml",
    ] {
        let refused = MaskingRules::load(location).err().map(|e| e.to_string());
        assert!(
            refused
                .as_deref()
                .is_some_and(|text| text.contains(location)),
            "{location}: {refused:?}"
        );
    }
    let not_yaml = format!("file:{}/Cargo.toml", env!("CARGO_MANIFEST_DIR"));
    let refused = MaskingRules::load(&not_yaml).err().map(|e| e.to_string());
    assert!(
        refused
            .as_deref()
            .is_some_and(|text| text.contains(&not_yaml)),
        "{refused:?}"
    );
}

#[test]
fn the_sample_rules_read_a_provoking_text_of_the_longest_length_in_time() {
    let location = format!(
        "file:{}/sample/log-masking.yaml",
        env!("CARGO_MANIFEST_DIR")
    );
    let rules = MaskingRules::load(&location).expect("the shipped sample");
    let length = rules.max_length();
    assert_eq!(8192, length);
    let provoking = [
        ("letters and no @", "a".repeat(length)),
        ("an @ after every letter", "a@".repeat(length / 2)),
        (
            "a domain without an end",
            format!("a@{}", "a.".repeat(length / 2 - 1)),
        ),
        (
            "Bearer and spaces",
            format!("Bearer{}", " ".repeat(length - 6)),
        ),
        (
            "a name and spaces",
            format!("password{}", " ".repeat(length - 8)),
        ),
        ("a name again and again", "password=".repeat(length / 9)),
        ("quotes", "token\"'".repeat(length / 7)),
        ("groups of four digits", "0000 ".repeat(length / 5)),
        ("digits", "0".repeat(length)),
    ];
    let mut slow = Vec::new();
    for (name, text) in &provoking {
        let start = std::time::Instant::now();
        let _ = rules.mask(text);
        let elapsed = start.elapsed();
        if elapsed > std::time::Duration::from_secs(2) {
            slow.push(format!("{name} took {elapsed:?}"));
        }
    }
    assert_eq!(Vec::<String>::new(), slow);
}

#[test]
fn ignore_case_folds_letters_outside_ascii_and_a_dot_stops_only_at_a_line_feed() {
    // what the page says the Java and the Rust engine have in common
    let file = serde_json::json!({"masking": {"rules": [
        {"name": "a name in either case", "pattern": "zo\u{eb}", "ignore.case": true},
        {"name": "to the end of the line", "pattern": "rest=(.*)"}
    ]}});
    let rules = MaskingRules::from_document(&file).expect("two rules");
    assert_eq!("*** and ***", rules.mask("ZO\u{cb} and zo\u{eb}"));
    assert_eq!(
        "rest=***\nnext line",
        rules.mask("rest=one\rtwo\u{2028}three\nnext line")
    );
}

#[test]
fn a_pattern_with_look_around_or_a_back_reference_is_refused_by_its_rule() {
    // the page: this engine has neither, so a pattern with one stops the start
    for pattern in ["(?=token)\\w+", "(?<!x)secret", "(\\w+)=\\1"] {
        let file = serde_json::json!({"masking": {"rules": [
            {"name": "not in this engine", "pattern": pattern}
        ]}});
        let refused = MaskingRules::from_document(&file)
            .err()
            .map(|e| e.to_string());
        assert!(
            refused
                .as_deref()
                .is_some_and(|text| text.contains("'masking.rules[0]' (not in this engine)")),
            "{pattern}: {refused:?}"
        );
    }
}
