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

//! Parity port of the Java `CompileGraphTest`, against the canonical
//! fixtures copied verbatim: the 13 tutorial graphs travel with the engine
//! crate (`resources/graph/`), the test-only graphs and the `graphs.yaml`
//! manifest mirror the Java `src/test/resources` (`tests/resources/`).

use std::sync::Once;

use event_script::mlm::MultiLevelMap;
use knowledge_graph::{compiler, graphs, model_validator};
use platform_core::graph::MiniGraph;
use platform_core::resources;
use platform_core::{ConfigReader, ConfigValue};
use rmpv::Value;

fn compile_once() {
    static INIT: Once = Once::new();
    INIT.call_once(|| {
        // test resources shadow the engine's own resources (Java classpath
        // order); the engine root is the default `resources` under this crate
        resources::prepend_resource_root("tests/resources");
        compiler::compile_graphs();
    });
}

#[test]
fn manifest_listed_graphs_are_compiled() {
    compile_once();
    assert!(graphs::graph_exists("hellojs"));
    assert!(graphs::graph_exists("tutorial-1"));
    // a graph id that is not listed in graphs.yaml is not compiled and
    // therefore not executable - the graph executor answers 404 for it
    assert!(!graphs::graph_exists("tutorial-99"));
    // the discovery contract is enforced at compile: a manifest graph whose
    // root node has no 'purpose' is rejected (rust-no-purpose fixture)
    assert!(!graphs::graph_exists("rust-no-purpose"));
    // 13 tutorials + 21 original fixtures + the 7 valid suspend fixtures
    // (incl. the jump-mode and retired-property compat shapes) + the 3 valid
    // ttl fixtures (node-ttl ok + the 2 x-ttl wire echoes) + the generic
    // exception-context fixture + the orchestrator pair + the dynamic-jump
    // fixture (THEN:/DELAY: dynamic variables) + the error-recovery fixture +
    // the foreign-route fixture (task-7, a declarative event-over-http target) +
    // the for_each orchestrator fixture (rust-orchestrator-foreach: N iterations
    // of one suspending subgraph under iteration-scoped records) + the static
    // decision table fixtures (task-9: a skill-less DecisionTable node mapped
    // whole into a generic function; lookup-1: the same table resolved by the
    // 'lookup' simple plugin in a data mapper decision node; range-lookup-1: a
    // money band table and a time window table resolved by the 'rangeLookup'
    // simple plugin, min..max with the upper bound excluded) + the math-1
    // fixture (a COMPUTE over an unresolved model variable names the variable)
    // + the math-2 fixture (CONDITION, a boolean rejected wherever a number is
    // needed, an unknown function, overflow and division by zero, each by name)
    // + the decimal fixture (the DECIMAL statement: exact decimal arithmetic, RFC-0001)
    // + the decimal-loop fixture (the documented money loop: an exact running sum over for_each)
    // + the mapping-1 fixture (a {namespace.key} reference in a mapping source, inserted verbatim)
    // + the jsonpath-1 fixture (a $. mapping source in Jayway's result shape)
    // + the jsonpath-ok fixture (every JSONPath form the gate accepts - RFC-0010)
    // + the jsonpath-2 fixture (values substituted into JSONPath sources, each checked where it lands)
    // + the 2 graph-contract fixtures (schema-1: a root schema validated as the
    // assumed first step; schema-2: a failed validation routed to the root's
    // exception handler - RFC-0007)
    // + the 2 manifest-precedence fixtures compiled through the SECOND manifest
    // (graphs-extra.yaml: manifest-extra, and manifest-dup whose later copy wins;
    // manifest-reject's later copy is rejected and the id stays out);
    // + the range-bounds-1 fixture (a band's bounds through a dynamic key, typed
    // by the notation; a graph.math IF skips the distance when the end is open)
    // + the date-arithmetic-1 fixture (f:addDays and f:daysBetween in a data mapper:
    // a due date from payment terms, the days apart in either order)
    // + the date-arithmetic-2 fixture (f:addMonths, f:monthsBetween, f:addYears and
    // f:yearsBetween in a data mapper: the end of a term and its notice date, the whole
    // months and years used in either order)
    // + the 4 progress fixtures (progress-1..4: node.start for a node with 'progress', a
    // function's own events through the node's relay, a failing run, a synchronous subgraph
    // reporting through its parent - RFC-0011 section 8.4)
    // + the decimal-precision fixture (the decimal places of a DECIMAL result: the
    // application default and a node's precision as text, as a number and as zero - ADR-0034)
    // the 18 deliberately-invalid fixtures
    // (suspend err1-7, no-end, ttl err1-4, task-6, error-alias, schema-err1 with
    // an unknown schema keyword, schema-err2 with an inapplicable one, jsonpath-err1
    // with a JSONPath outside RFC 9535, decimal-precision-bad with precision=two) are rejected
    // by the mandatory quality gate. Every graph a runtime test executes MUST
    // be listed here - deployed execution is compiled-or-404 (no lazy load)
    // + the three server.url fixtures (task-10/11/12: the provider named on the node, RFC-0017 D16)
    // + the thirteen fan-out failure fixtures (foreach-sub and foreach-1 to -12: one failing element
    // fails a for_each node, Java #682)
    // + the five text-value fixtures (text-value-decimal, -compute, -condition, -ternary and -quoted:
    // a text value in a graph.math expression is one value, never more expression, Java #683)
    // + the three compute-ternary fixtures (compute-ternary, -quoted and -boolean: a COMPUTE with a
    // ternary computes its branch's value, as a DECIMAL does, Java #686)
    // + the two extension-deadline fixtures (ttl-sub and ttl-extension: a synchronous graph.extension
    // target runs under the node's deadline plus a margin, Java #705)
    // + the four graph-context fixtures (context-1 to -4: x-iteration-index on a task request that
    // is one iteration of a for_each, and on no other, RFC-0022 section 4.1, Java #764)
    let mut all = graphs::get_all_graphs();
    all.sort();
    assert_eq!(
        111,
        all.len(),
        "expected all valid manifest graphs to compile: {all:?}"
    );
}

#[test]
fn valid_suspend_resume_graphs_are_compiled() {
    compile_once();
    assert!(graphs::graph_exists("unit-test-suspend-1"));
    assert!(graphs::graph_exists("unit-test-suspend-2"));
    assert!(graphs::graph_exists("unit-test-suspend-3"));
    assert!(graphs::graph_exists("unit-test-suspend-4"));
    assert!(graphs::graph_exists("unit-test-suspend-5"));
    // a graph.task node may declare a child-call deadline (ttl in the
    // suspend grammar) - the gate accepts it
    assert!(graphs::graph_exists("unit-test-ttl-ok"));
    // the generic exception-context fixture and the orchestrator pair pass
    // the gate (the subgraph is a complete resumable workflow on its own)
    assert!(graphs::graph_exists("unit-test-error-context"));
    assert!(graphs::graph_exists("unit-test-orchestrator"));
    assert!(graphs::graph_exists("unit-test-sub-suspend"));
}

#[test]
fn invalid_manifest_graphs_are_not_compiled() {
    compile_once();
    // every deliberately invalid manifest graph must fail the gate; deployed
    // execution is served exclusively from the compiled registry, so a rejected
    // graph answers 404 as if it does not exist (CompileFlows parity) -
    // err1-err7 break the suspend/resume contract, unit-test-no-end has no
    // 'end' node (a run could never complete)
    for id in [
        "unit-test-suspend-err1",
        "unit-test-suspend-err2",
        "unit-test-suspend-err3",
        "unit-test-suspend-err4",
        "unit-test-suspend-err5",
        "unit-test-suspend-err6",
        "unit-test-suspend-err7",
        "unit-test-no-end",
        // ttl placement/grammar + model-metadata immutability (Java parity):
        // err1 ttl on a skill without deadline semantics (graph.math);
        // err2 malformed duration on a deadline skill; err3 a data mapping
        // writing to reserved model metadata (model.ttl); err4 the same
        // write embedded as a MAPPING: line in a graph.math statement
        "unit-test-ttl-err1",
        "unit-test-ttl-err2",
        "unit-test-ttl-err3",
        "unit-test-ttl-err4",
        // a graph.task input[] entry writing to reserved model metadata
        // (model.ttl) - the model-staging RHS is gate-checked like every
        // other model-writing path
        "unit-test-task-6",
        // a node aliased 'error' shadows the exception-context namespace
        // (error.source/code/message/stack) - the graph model itself rejects
        // reserved aliases at node creation, so the gate rejection is inherited
        "unit-test-error-alias",
        // a Jayway-only filter operator in a data mapping's JSONPath (RFC-0010)
        "unit-test-jsonpath-err1",
        // 'async' on graph.task, a value other than true or false, and an output
        // mapping on an asynchronous graph.extension (RFC-0011 section 8.1)
        "unit-test-async-err1",
        "unit-test-async-err2",
        "unit-test-async-err3",
        // a blank 'progress', and an input mapping to header.x-return-path (RFC-0011
        // section 8.4)
        "unit-test-progress-err1",
        "unit-test-progress-err2",
        // server.url on graph.data.mapper, and an unresolved ${...} that leaves no host (RFC-0017 D16)
        "unit-test-task-server-err1",
        "unit-test-task-server-err2",
    ] {
        assert!(
            !graphs::graph_exists(id),
            "{id} must be rejected by the quality gate"
        );
    }
}

/// Java parity (CompileGraphTest.aJsonPathOutsideRfc9535FailsTheGate): a data
/// mapping's `$` source, a simple plugin's `$` argument and a data dictionary's
/// `$` default value follow RFC 9535, and a `{reference}` never holds a
/// JSONPath query (RFC-0010). err1 a Jayway-only filter operator, err2 a
/// Jayway-only path function in a plugin argument, err3 a `{$...}` reference
/// in a graph.math expression, err4 one in a mapping source, err5 a
/// dictionary default. Each message is checked, so a fixture rejected for
/// another reason cannot pass.
#[test]
fn a_json_path_outside_rfc_9535_fails_the_gate() {
    compile_once();
    assert!(graphs::graph_exists("unit-test-jsonpath-ok"));
    assert!(!graphs::graph_exists("unit-test-jsonpath-err1"));
    let import = |id: &str| {
        let reader =
            ConfigReader::load(&format!("classpath:/graph/{id}.json")).expect("fixture loads");
        let json = ConfigValue::Map(reader.get_map().clone().into_map()).to_json();
        let model = event_script::conversions::from_json(&json);
        let graph = MiniGraph::new();
        graph.import_graph(&model).expect("fixture is importable");
        graph
    };
    assert!(model_validator::validate(&import("unit-test-jsonpath-ok")).is_ok());
    for (id, expected) in [
        (
            "unit-test-jsonpath-err1",
            "node worker - mapping '$.input.body.items[?(@.code in ['a', 'b'])] -> output.body.codes' \
             has a JSONPath not compliant with RFC 9535 - ",
        ),
        (
            "unit-test-jsonpath-err2",
            "node worker - mapping 'f:length($.input.body.items.length()) -> output.body.count' \
             has a JSONPath not compliant with RFC 9535 - ",
        ),
        (
            "unit-test-jsonpath-err3",
            "node worker - statement 'COMPUTE: total -> {$.input.body.amount} + 1' \
             - JSONPath is not supported in a reference - {$.input.body.amount}",
        ),
        (
            "unit-test-jsonpath-err4",
            "node worker - mapping '$.input.body.{$.input.body.key} -> output.body.value' \
             - JSONPath is not supported in a reference",
        ),
        (
            "unit-test-jsonpath-err5",
            "node person-name - input 'country:$.input.body.countries.first()' \
             has a JSONPath not compliant with RFC 9535 - ",
        ),
    ] {
        let error = model_validator::validate(&import(id)).unwrap_err();
        assert!(error.starts_with(expected), "{id}: {error}");
    }
}

/// Java parity (CompileGraphTest.nodeTtlPlacementAndMetadataImmutabilityAreValidated):
/// direct coverage of the composite validate() rules, independent of the manifest.
#[test]
fn node_ttl_placement_and_metadata_immutability_are_validated() {
    compile_once();
    let import = |id: &str| {
        let reader =
            ConfigReader::load(&format!("classpath:/graph/{id}.json")).expect("fixture loads");
        let json = ConfigValue::Map(reader.get_map().clone().into_map()).to_json();
        let model = event_script::conversions::from_json(&json);
        let graph = MiniGraph::new();
        graph.import_graph(&model).expect("fixture is importable");
        graph
    };
    // valid: a graph.task node may declare a child-call deadline
    assert!(model_validator::validate(&import("unit-test-ttl-ok")).is_ok());
    for id in [
        "unit-test-ttl-err1",
        "unit-test-ttl-err2",
        "unit-test-ttl-err3",
        "unit-test-ttl-err4",
        // graph.task input[] staging into reserved model metadata (model.ttl)
        "unit-test-task-6",
    ] {
        assert!(
            model_validator::validate(&import(id)).is_err(),
            "{id} must fail the static validator"
        );
    }
    // the three-skill rejection message is this engine's deliberate divergence
    // from Java's four (no graph.js in the Rust port)
    let err = model_validator::validate(&import("unit-test-ttl-err1")).unwrap_err();
    assert!(
        err.contains("graph.extension, graph.api.fetcher or graph.task"),
        "unexpected message: {err}"
    );
    // a graph.math node's precision is a whole number from 0 to 1000 (ADR-0034): the fixture that runs
    // end to end passes as written (precision as text, as a number and as zero), and 'two' is rejected by
    // name at deploy with Java's message
    assert!(model_validator::validate(&import("unit-test-decimal-precision")).is_ok());
    assert!(!graphs::graph_exists("unit-test-decimal-precision-bad"));
    let err = model_validator::validate(&import("unit-test-decimal-precision-bad")).unwrap_err();
    assert_eq!(
        "node price - precision must be a whole number from 0 to 1000, got 'two'",
        err
    );
}

#[test]
fn manifest_location_defaults_to_classpath_graph() {
    compile_once();
    // the engine's first test manifest declares no 'location' - the CompileFlows-style
    // default applies (the playground example app's manifest sets it explicitly), and the
    // primary location is the first manifest's
    assert_eq!("classpath:/graph", graphs::deployed_location());
    // graph.model.automation names two manifests (comma-separated): both locations are
    // registered, in manifest order - and the hot deployment folder joins them last, read after
    // the manifests (RFC-0017; the test configuration turns hot deployment on)
    assert_eq!(
        vec![
            "classpath:/graph".to_string(),
            "classpath:/graph-extra".to_string(),
            "file:/tmp/hot-deploy-unit-test-rust".to_string()
        ],
        graphs::deployed_locations()
    );
}

#[test]
fn a_second_manifest_compiles_from_its_own_location() {
    compile_once();
    // graphs-extra.yaml is the second manifest in graph.model.automation and carries its
    // own 'location' - the rapid-prototyping lane: an external manifest beside the bundled one
    assert!(graphs::graph_exists("unit-test-manifest-extra"));
    assert_eq!(
        Some("classpath:/graph-extra".to_string()),
        graphs::graph_location("unit-test-manifest-extra")
    );
    // the first manifest's graphs are untouched by the second one
    assert_eq!(
        Some("classpath:/graph".to_string()),
        graphs::graph_location("tutorial-1")
    );
}

#[test]
fn later_manifest_wins_for_a_duplicate_graph_id() {
    compile_once();
    // both manifests list unit-test-manifest-dup and the copies differ in the root 'version'
    // property. The later manifest owns the id: an operator iterating on a deployed graph
    // exports the updated copy to the external folder and tests it before bundling it
    assert!(graphs::graph_exists("unit-test-manifest-dup"));
    assert_eq!(
        Some("classpath:/graph-extra".to_string()),
        graphs::graph_location("unit-test-manifest-dup")
    );
    let model = graphs::get_graph("unit-test-manifest-dup").expect("compiled");
    assert_eq!(Some("2".to_string()), root_property(&model, "version"));
}

#[test]
fn a_rejected_later_copy_leaves_the_id_not_executable() {
    compile_once();
    // both manifests list unit-test-manifest-reject: the first copy is valid, the later copy
    // has no 'end' node and fails the gate. The later manifest owns the id, so the graph is
    // NOT executable (404) - it does not fall back to the copy the operator meant to replace,
    // which would let a curl test pass against the old behaviour
    assert!(!graphs::graph_exists("unit-test-manifest-reject"));
    assert_eq!(None, graphs::graph_location("unit-test-manifest-reject"));
}

fn root_property(model: &Value, key: &str) -> Option<String> {
    let mm = MultiLevelMap::from_value(model.clone());
    let Some(Value::Array(nodes)) = mm.get_element("nodes") else {
        return None;
    };
    for i in 0..nodes.len() {
        if mm.get_element(&format!("nodes[{i}].alias")) == Some(Value::from("root")) {
            return match mm.get_element(&format!("nodes[{i}].properties.{key}")) {
                Some(Value::String(text)) => text.as_str().map(|s| s.to_string()),
                _ => None,
            };
        }
    }
    None
}

#[test]
fn static_validator_rejects_every_invalid_suspend_resume_shape() {
    compile_once();
    // direct coverage of every static rule, independent of the manifest:
    // err1 graph.suspend node not named 'suspend'; err2 graph.math with a drawn
    // edge to 'suspend' (the retired suspend=true also present - a WARN only);
    // err3 exception=suspend (the suspend node cannot be an exception handler);
    // err4 suspend node without ttl; err5 graph.math with a drawn edge to
    // 'suspend' and no retired property; err6 suspend node without an outgoing
    // connection; err7 suspension point without a continuation edge (a resumed
    // run could not continue)
    for id in [
        "unit-test-suspend-err1",
        "unit-test-suspend-err2",
        "unit-test-suspend-err3",
        "unit-test-suspend-err4",
        "unit-test-suspend-err5",
        "unit-test-suspend-err6",
        "unit-test-suspend-err7",
    ] {
        let reader =
            ConfigReader::load(&format!("classpath:/graph/{id}.json")).expect("fixture loads");
        let json = ConfigValue::Map(reader.get_map().clone().into_map()).to_json();
        let model = event_script::conversions::from_json(&json);
        let graph = MiniGraph::new();
        graph.import_graph(&model).expect("fixture is importable");
        assert!(
            model_validator::validate_suspend_resume(&graph).is_err(),
            "{id} must fail the static validator"
        );
    }
}

#[test]
fn deprecated_type_matching_syntax_is_converted_at_compile_time() {
    compile_once();
    let model = graphs::get_graph("hellojs").expect("hellojs should be compiled");
    let mm = MultiLevelMap::from_value((*model).clone());
    let Some(Value::Array(nodes)) = mm.get_element("nodes") else {
        panic!("hellojs model must have a node list");
    };
    let mut found = false;
    for i in 0..nodes.len() {
        if let Some(Value::Array(entries)) =
            mm.get_element(&format!("nodes[{i}].properties.mapping"))
        {
            for entry in entries {
                let line = event_script::conversions::display(&entry);
                // the deprecated colon syntax must be gone
                assert!(
                    !line.contains("model.number:int"),
                    "colon syntax should be converted: {line}"
                );
                if line == "f:int(model.number) -> hello.xyz" {
                    found = true;
                }
            }
        }
    }
    assert!(found, "expected converted mapping entry not found");
}

#[test]
fn config_references_are_resolved_at_compile_time() {
    compile_once();
    // hellojs carries "int(${rest.server.port}) -> hello.port"; the loader
    // resolves the reference against the app config (Java ConfigReader parity)
    let model = graphs::get_graph("hellojs").expect("hellojs should be compiled");
    let text = event_script::conversions::to_json_string(&model);
    assert!(
        text.contains("int(8090) -> hello.port"),
        "expected resolved port in model"
    );
    assert!(
        !text.contains("${rest.server.port}"),
        "unresolved reference"
    );
}

/// Java parity (`GraphSuspendResumeTest.helpFilesFollowNamingConvention`):
/// the hyphenated help pages for the two new skills must exist — the
/// Playground's `describe skill {route}` / `help graph-suspend` topics
/// resolve route names to these filenames at runtime, so a rename or
/// packaging regression would silently break the help topic.
#[test]
fn help_files_follow_naming_convention() {
    for file in ["help/help graph-suspend.md", "help/help graph-resume.md"] {
        assert!(
            platform_core::resources::resolve_classpath(file).is_some(),
            "{file} must ship with the engine resources"
        );
    }
}

/// The task↔skill gate (Java 4.12.12 `unit-test-task-skill-err1..3`, byte-identical
/// fixtures): a task with no skill, a task under a skill that never calls one, and a
/// `graph.task` node with no task are each rejected by name at deploy — hard errors,
/// never a traversed node that silently does nothing.
#[test]
fn static_validator_rejects_a_task_without_its_skill_in_both_directions() {
    compile_once();
    let expectations = [
        (
            "unit-test-task-skill-err1",
            "has task 'v1.hello.world' but no 'skill'",
        ),
        (
            "unit-test-task-skill-err2",
            "has task 'v1.hello.world' but skill 'graph.math' does not call a task",
        ),
        (
            "unit-test-task-skill-err3",
            "uses skill 'graph.task' but has no 'task'",
        ),
    ];
    for (id, expected) in expectations {
        let reader =
            ConfigReader::load(&format!("classpath:/graph/{id}.json")).expect("fixture loads");
        let json = ConfigValue::Map(reader.get_map().clone().into_map()).to_json();
        let model = event_script::conversions::from_json(&json);
        let graph = MiniGraph::new();
        graph.import_graph(&model).expect("fixture is importable");
        let error = model_validator::validate(&graph).expect_err("the gate rejects the node");
        assert!(
            error.contains(expected) && error.contains("node worker"),
            "{id}: {error}"
        );
    }
}

/// Java parity (CompileGraphTest.anAsynchronousExtensionIsValidated, RFC-0011 section 8.1):
/// 'async' starts a graph.extension target and returns at once - err1 puts 'async' on
/// graph.task, err2 gives it a value that is neither true nor false, err3 maps an output on an
/// asynchronous node, which would read a result that never arrives.
#[test]
fn an_asynchronous_extension_is_validated() {
    compile_once();
    for id in [
        "unit-test-async-sub",
        "unit-test-async-1",
        "unit-test-async-2",
        "unit-test-async-5",
    ] {
        assert!(graphs::graph_exists(id), "{id} must compile");
    }
    let import = |id: &str| {
        let reader =
            ConfigReader::load(&format!("classpath:/graph/{id}.json")).expect("fixture loads");
        let json = ConfigValue::Map(reader.get_map().clone().into_map()).to_json();
        let model = event_script::conversions::from_json(&json);
        let graph = MiniGraph::new();
        graph.import_graph(&model).expect("fixture is importable");
        graph
    };
    for (id, expected) in [
        (
            "unit-test-async-err1",
            "node start - 'async' is only applicable to a node with skill graph.extension",
        ),
        (
            "unit-test-async-err2",
            "node start - 'async' must be true or false",
        ),
        (
            "unit-test-async-err3",
            "node start - an asynchronous graph.extension returns nothing, so it takes no 'output'",
        ),
    ] {
        assert!(!graphs::graph_exists(id), "{id} must fail the gate");
        let error = model_validator::validate(&import(id)).expect_err(id);
        assert_eq!(expected, error, "{id}");
    }
}

/// Java parity (CompileGraphTest.theProgressPropertyAndTheReturnPathAreValidated, RFC-0011
/// section 8.4): 'progress' is the text of a node's progress event, and only the engine passes a
/// function its x-return-path - err1 a blank 'progress', err2 an input mapping to
/// header.x-return-path.
#[test]
fn the_progress_property_and_the_return_path_are_validated() {
    compile_once();
    for id in [
        "unit-test-progress-1",
        "unit-test-progress-2",
        "unit-test-progress-3",
    ] {
        assert!(graphs::graph_exists(id), "{id} must compile");
    }
    let import = |id: &str| {
        let reader =
            ConfigReader::load(&format!("classpath:/graph/{id}.json")).expect("fixture loads");
        let json = ConfigValue::Map(reader.get_map().clone().into_map()).to_json();
        let model = event_script::conversions::from_json(&json);
        let graph = MiniGraph::new();
        graph.import_graph(&model).expect("fixture is importable");
        graph
    };
    for (id, expected) in [
        (
            "unit-test-progress-err1",
            "node work - 'progress' is the text of the node's progress event, so it cannot be blank",
        ),
        (
            "unit-test-progress-err2",
            "node work - input 'input.header.x-return-path -> header.X-Return-Path' sets \
             x-return-path, which only the engine passes",
        ),
    ] {
        assert!(!graphs::graph_exists(id), "{id} must fail the gate");
        let error = model_validator::validate(&import(id)).expect_err(id);
        assert_eq!(expected, error, "{id}");
    }
}
