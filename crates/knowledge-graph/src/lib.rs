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

//! The Active Knowledge Graph engine (layer 3) — Rust port of the Java
//! `minigraph-playground-engine`. A property graph whose nodes carry
//! executable skills: traversing the graph IS running the application.
//!
//! Builds on [`platform_core::graph::MiniGraph`](../platform_core/graph)
//! (layer 1) and exposes deployed graphs through event-script flows
//! (layer 2). This crate starts with the self-contained [`math`] expression
//! engine (increment K-2); the compiler, runtime and skills follow.
//!
//! Deliberately absent: `graph.js` — the Java engine embeds a GraalVM
//! JavaScript interpreter for lack of an alternative; an interpreter running
//! arbitrary user-supplied code is an attack surface this port retires
//! (maintainer decision, 2026-07-17). `graph.math` (typed, bounded) and
//! `graph.task` (reviewed, compiled functions) cover the use cases.

pub mod commands;
pub mod common;
pub mod compiler;
pub mod contract;
pub mod deployment_store;
pub mod executor;
pub mod extension;
pub mod features;
pub mod fetcher;
pub mod graph_set;
pub mod graph_set_loader;
pub mod graphs;
pub mod hot_deployment;
pub mod math;
pub mod mock;
pub mod model;
pub mod model_gate;
pub mod model_validator;
pub mod openapi;
pub mod progress;
pub mod rest;
pub mod schema;
pub mod services;
pub mod session;
pub mod skills;
pub mod suspend;
pub mod task_server;
pub mod traveler;
pub mod ws_graph_run;
pub mod ws_ui;

// The #[fetch_feature] macro expands to `::knowledge_graph::...` paths; the
// engine's own built-in features are declared with the same macro (the
// engine dogfoods its extension point), so the crate must resolve its public
// name from within.
extern crate self as knowledge_graph;

// the annotation layer (Java @FetchFeature analog)
pub use knowledge_graph_macros::fetch_feature;
// re-exported so the macro's generated `submit!` resolves without the user
// adding `inventory` as a direct dependency
pub use platform_core::inventory;

use std::collections::HashMap;

use async_trait::async_trait;
use platform_core::{
    before_application, preload, AppError, ComposableFunction, EntryPoint, EventEnvelope, Platform,
};

/// The engine's bundled resources (graphs, flows, help, mock data, the
/// webapp bundle) — the Rust analog of a jar's classpath resources. Appended
/// (not prepended), so the application's own `resources/` always wins.
/// Runs early (sequence 1) so both the flow compiler (5) and the graph
/// compiler (6) can see `classpath:` resources that travel with this crate.
#[before_application(sequence = 1)]
pub struct GraphResources;

#[async_trait]
impl EntryPoint for GraphResources {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        platform_core::resources::append_resource_root(concat!(
            env!("CARGO_MANIFEST_DIR"),
            "/resources"
        ));
        // declarative #[fetch_feature] entries (the PlaygroundLoader scan
        // analog) — the two built-in demonstration features are themselves
        // #[fetch_feature] declarations, so the count doubles as the
        // linker-elision guard: discovery must fail loudly when a registry
        // that should be populated is empty (registration-metadata contract)
        let features = features::load_declared_features();
        if features < 2 {
            return Err(AppError::new(
                500,
                format!(
                    "FetchFeature registry incomplete: {features} feature(s) collected,                      expected at least the 2 built-ins - check that the knowledge-graph                      inventory was not elided at link time"
                ),
            ));
        }
        Ok(())
    }
}

/// Java `GraphApiFetcher` (`graph.api.fetcher`) — dictionary/provider HTTP
/// fetch through the platform-core async HTTP client.
#[preload(route = "graph.api.fetcher", instances = 300)]
pub struct GraphApiFetcher;

#[async_trait]
impl ComposableFunction for GraphApiFetcher {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        fetcher::handle(&Platform::get_instance(), headers, input).await
    }
}

/// Java `GraphExtension` (`graph.extension`) — delegate to a sub-graph or a
/// `flow://` event-script flow.
#[preload(route = "graph.extension", instances = 300)]
pub struct GraphExtension;

#[async_trait]
impl ComposableFunction for GraphExtension {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        extension::handle(&Platform::get_instance(), headers, input).await
    }
}

/// The graph-model quality gate (Java `CompileGraph`,
/// `@BeforeApplication(sequence=6)`).
#[before_application(sequence = 6)]
pub struct CompileGraph;

#[async_trait]
impl EntryPoint for CompileGraph {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        compiler::compile_graphs();
        Ok(())
    }
}

/// The graph runtime (Java `GraphExecutor` — `@ZeroTracing @EventInterceptor
/// @PreLoad(route = "graph.executor", instances = 300)`).
#[preload(route = "graph.executor", instances = 300)]
#[zero_tracing]
#[event_interceptor]
pub struct GraphExecutorService;

#[async_trait]
impl ComposableFunction for GraphExecutorService {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        executor::handle(&Platform::get_instance(), headers, input).await
    }
}

/// Java `GraphDataMapper` (`graph.data.mapper`).
#[preload(route = "graph.data.mapper", instances = 300)]
pub struct GraphDataMapper;

#[async_trait]
impl ComposableFunction for GraphDataMapper {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        skills::data_mapper(&Platform::get_instance(), headers, input).await
    }
}

/// Java `GraphMath` (`graph.math`) — the retired `graph.js`'s sanctioned
/// replacement for inline compute/branching.
#[preload(route = "graph.math", instances = 300)]
pub struct GraphMath;

#[async_trait]
impl ComposableFunction for GraphMath {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        skills::math(&Platform::get_instance(), headers, input).await
    }
}

/// Java `GraphTask` (`graph.task`) — invoke a composable function by route.
#[preload(route = "graph.task", instances = 300)]
pub struct GraphTask;

#[async_trait]
impl ComposableFunction for GraphTask {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        skills::task(&Platform::get_instance(), headers, input).await
    }
}

/// Java `GraphSchemaValidator` (`graph.schema.validator`) — the built-in input
/// validator of a graph with a contract (RFC-0007): the engine assumes this step
/// at the root of every run whose root carries a `schema` property and invokes
/// it with `{body, header, schema}` the way a task node invokes a function; the
/// application property `graph.schema.validator` names a substitute.
#[preload(route = "graph.schema.validator", instances = 100)]
pub struct GraphSchemaValidator;

#[async_trait]
impl ComposableFunction for GraphSchemaValidator {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        schema::validate_request(headers, input).await
    }
}

/// Java `GraphSuspend` (`graph.suspend`) — persist workflow state at a human
/// checkpoint and complete the run (workflow suspension).
#[preload(route = "graph.suspend", instances = 300)]
pub struct GraphSuspend;

#[async_trait]
impl ComposableFunction for GraphSuspend {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        suspend::suspend(&Platform::get_instance(), headers, input).await
    }
}

/// Java `GraphResume` (`graph.resume`) — restore persisted workflow state and
/// continue past the recorded checkpoint without re-execution.
#[preload(route = "graph.resume", instances = 300)]
pub struct GraphResume;

#[async_trait]
impl ComposableFunction for GraphResume {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        suspend::resume(&Platform::get_instance(), headers, input).await
    }
}

/// Java `GraphJoin` (`graph.join`) — the fork-join barrier node.
#[preload(route = "graph.join", instances = 300)]
pub struct GraphJoin;

#[async_trait]
impl ComposableFunction for GraphJoin {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        skills::join(&Platform::get_instance(), headers, input).await
    }
}

/// Java `GraphIsland` (`graph.island`) — a terminal no-op branch.
#[preload(route = "graph.island", instances = 200)]
pub struct GraphIsland;

#[async_trait]
impl ComposableFunction for GraphIsland {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        skills::island(&Platform::get_instance(), headers, input).await
    }
}

/// Java `GraphHousekeeper` (`graph.housekeeper`, zero-tracing).
#[preload(route = "graph.housekeeper", instances = 20)]
#[zero_tracing]
pub struct GraphHousekeeper;

#[async_trait]
impl ComposableFunction for GraphHousekeeper {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        services::housekeeper(headers, input).await
    }
}

/// Java `GraphExceptionHandler` (`graph.exception.handler`).
#[preload(route = "graph.exception.handler")]
pub struct GraphExceptionHandler;

#[async_trait]
impl ComposableFunction for GraphExceptionHandler {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        services::exception_handler(headers, input).await
    }
}

// --- The MiniGraph Playground (the Java `@OptionalService("app.env=dev")`
// services + the `@WebSocketService` handlers in `ws_ui`). Each Playground
// service registers only when `app.env=dev` (via `#[optional_service]`); in any
// other environment none of it exists — production graphs run only through
// `POST /api/graph/{graph-id}`. The web application's entry page (`get.index.html`)
// and what the application tells it (`get.ui.config`) are registered regardless,
// matching Java's non-optional `GetIndexHtml` and `GetUiConfig`: the page is the
// same in every environment and shows the Playground only when the engine reports
// development mode.

/// Dev-only: start the Playground's temp-graph housekeeping sweep. A
/// `#[before_application]` gated by `#[optional_service]`. This hook plus the
/// dev-gated services below (each `#[optional_service("app.env=dev")]`)
/// declaratively replace the former programmatic Playground registration —
/// mirroring how Java registers these via `@PreLoad`/`@WebSocketService` +
/// `@OptionalService` rather than through a loader.
#[before_application(sequence = 8)]
#[optional_service("app.env=dev")]
struct PlaygroundHousekeeping;

#[async_trait]
impl EntryPoint for PlaygroundHousekeeping {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        commands::start_housekeeping();
        log::info!("Playground loaded (app.env=dev)");
        Ok(())
    }
}

/// Java `GetIndexHtml` (`get.index.html`) — the web application's entry page; registered in
/// **all** environments, and the same page in each.
#[preload(route = "get.index.html", instances = 10)]
pub struct GetIndexHtml;

#[async_trait]
impl ComposableFunction for GetIndexHtml {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::get_index_html(input).await
    }
}

/// Java `GetUiConfig` (`get.ui.config`) — what the application is, for the web application's
/// shell: the mode, the names and the modules on offer; registered in **all** environments.
#[preload(route = "get.ui.config", instances = 10)]
pub struct GetUiConfig;

#[async_trait]
impl ComposableFunction for GetUiConfig {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::get_ui_config(input).await
    }
}

// --- The relay of the Inbox page (RFC-0024 in the Java repository's register): production
// entries behind one switch, off by default. Java `InboxRelay` and `InboxStreamRelay`, each
// `@OptionalService` on `inbox.ui.enabled`.

/// The relay's report at start-up (Java `InboxRelay`'s constructor): the relay is on, and a
/// warning lists the dashboard's routes that the Event-over-HTTP map does not name.
#[before_application(sequence = 9)]
#[optional_service("inbox.ui.enabled=true")]
struct InboxRelayReport;

#[async_trait]
impl EntryPoint for InboxRelayReport {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        rest::report_inbox_relay();
        Ok(())
    }
}

/// Java `InboxRelay` (`relay.inbox.config` and six more, one for each call of the Inbox
/// Dashboard API that answers once): a call under `/api/inbox/` is forwarded to the dashboard's
/// function of the same route without `relay.`, and its reply is returned as it came.
#[preload(
    route = "relay.inbox.config, relay.inbox.messages, relay.inbox.message, relay.inbox.answer, \
             relay.inbox.comment, relay.inbox.transcripts, relay.inbox.transcript",
    instances = 50
)]
#[optional_service("inbox.ui.enabled=true")]
pub struct InboxRelay;

#[async_trait]
impl ComposableFunction for InboxRelay {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::inbox_relay(&headers, input).await
    }
}

/// Java `InboxStreamRelay` (`relay.inbox.events`, `GET /api/inbox/events` on a `stream: true`
/// entry): the request is forwarded to the dashboard's `inbox.events` with the caller's reply
/// lane, so the dashboard's events reach the browser as Server-Sent Events.
#[preload(route = "relay.inbox.events", instances = 50, interceptor)]
#[optional_service("inbox.ui.enabled=true")]
pub struct InboxStreamRelay;

#[async_trait]
impl ComposableFunction for InboxStreamRelay {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::inbox_stream_relay(&headers, input).await
    }
}

/// Java `GraphCommandService` (`graph.command.service`) — the Playground command grammar.
#[preload(route = "graph.command.service", instances = 50)]
#[optional_service("app.env=dev")]
pub struct GraphCommandServiceFn;

#[async_trait]
impl ComposableFunction for GraphCommandServiceFn {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        commands::handle(&Platform::get_instance(), HashMap::new(), input).await
    }
}

/// The singleton command handler (orderly AI-companion requests).
#[preload(route = "graph.command.singleton", instances = 1)]
#[optional_service("app.env=dev")]
pub struct GraphCommandSingleton;

#[async_trait]
impl ComposableFunction for GraphCommandSingleton {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        commands::handle(&Platform::get_instance(), HashMap::new(), input).await
    }
}

/// Java `GraphTraveler` (`graph.traveler`) — the dev-only graph walker
/// (zero-tracing event interceptor).
#[preload(route = "graph.traveler", instances = 300)]
#[zero_tracing]
#[event_interceptor]
#[optional_service("app.env=dev")]
pub struct GraphTravelerService;

#[async_trait]
impl ComposableFunction for GraphTravelerService {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        traveler::handle(&Platform::get_instance(), headers, input).await
    }
}

/// Synchronous AI-companion command (`post.companion.command.sync`) — THE companion
/// endpoint; returns the command outcome in-band (design:
/// `draft-design-specs/ai-companion-sync.md`). Its fire-and-forget sibling
/// (`post.companion.command`, which returned only `{status:"accepted"}`) was RETIRED
/// 2026-09-02 in lock-step with the Java engine — it hid errors from the caller.
#[preload(route = "post.companion.command.sync", instances = 10)]
#[optional_service("app.env=dev")]
pub struct PostCompanionCommandSync;

#[async_trait]
impl ComposableFunction for PostCompanionCommandSync {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::post_companion_command_sync(&Platform::get_instance(), input).await
    }
}

/// Java `UploadJsonContent` (`upload.json.content`).
#[preload(route = "upload.json.content", instances = 10)]
#[optional_service("app.env=dev")]
pub struct UploadJsonContent;

#[async_trait]
impl ComposableFunction for UploadJsonContent {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::upload_json_content(&Platform::get_instance(), input).await
    }
}

/// Java `UploadMockContent` (`upload.mock.content`).
#[preload(route = "upload.mock.content", instances = 10)]
#[optional_service("app.env=dev")]
pub struct UploadMockContent;

#[async_trait]
impl ComposableFunction for UploadMockContent {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::upload_mock_content(&Platform::get_instance(), input).await
    }
}

/// Java `ImportGraphContent` (`import.graph.content`).
#[preload(route = "import.graph.content", instances = 10)]
#[optional_service("app.env=dev")]
pub struct ImportGraphContent;

#[async_trait]
impl ComposableFunction for ImportGraphContent {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::import_graph_content(&Platform::get_instance(), input).await
    }
}

/// Java `PackGraphSet` (`pack.graph.set`).
#[preload(route = "pack.graph.set", instances = 10)]
#[optional_service("app.env=dev")]
pub struct PackGraphSet;

#[async_trait]
impl ComposableFunction for PackGraphSet {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::pack_graph_set(input).await
    }
}

/// Java `UnpackGraphSet` (`unpack.graph.set`).
#[preload(route = "unpack.graph.set", instances = 10)]
#[optional_service("app.env=dev")]
pub struct UnpackGraphSet;

#[async_trait]
impl ComposableFunction for UnpackGraphSet {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::unpack_graph_set(input).await
    }
}

// --- Hot deployment of graph sets (RFC-0017): production entries behind the one switch, not dev
// mode. Java `DeployGraphSet`, `UndeployGraphSet` and `ListDeployedGraphSets`, each
// `@OptionalService` on `graph.hot.deploy`; `SyncGraphSets` on `graph.hot.store=redis` (RFC-0021).

/// Java `DeployGraphSet` (`deploy.graph.set`, `POST /api/graph-set/deploy`).
#[preload(route = "deploy.graph.set", instances = 10)]
#[optional_service("graph.hot.deploy=true")]
pub struct DeployGraphSet;

#[async_trait]
impl ComposableFunction for DeployGraphSet {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::deploy_graph_set(input).await
    }
}

/// Java `UndeployGraphSet` (`undeploy.graph.set`, `POST /api/graph-set/undeploy/{graph_id}`).
#[preload(route = "undeploy.graph.set", instances = 10)]
#[optional_service("graph.hot.deploy=true")]
pub struct UndeployGraphSet;

#[async_trait]
impl ComposableFunction for UndeployGraphSet {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::undeploy_graph_set(input).await
    }
}

/// Java `ListDeployedGraphSets` (`list.deployed.sets`, `GET /api/graph-set/deployed`).
#[preload(route = "list.deployed.sets", instances = 10)]
#[optional_service("graph.hot.deploy=true")]
pub struct ListDeployedGraphSets;

#[async_trait]
impl ComposableFunction for ListDeployedGraphSets {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        _input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::list_deployed_graph_sets().await
    }
}

/// Java `SyncGraphSets` (`sync.graph.sets`, `POST /api/graph-set/sync`). The entry is served when
/// `graph.hot.store` names a store; with the folder as the durable copy there is nothing to be
/// made equal to, and the URL answers 404.
#[preload(route = "sync.graph.sets", instances = 10)]
#[optional_service("graph.hot.store=redis")]
pub struct SyncGraphSets;

#[async_trait]
impl ComposableFunction for SyncGraphSets {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        _input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::sync_graph_sets().await
    }
}

/// Java `DescribeGraph` (`show.graph.model`).
#[preload(route = "show.graph.model", instances = 20)]
#[optional_service("app.env=dev")]
pub struct ShowGraphModel;

#[async_trait]
impl ComposableFunction for ShowGraphModel {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::show_graph_model(input).await
    }
}

/// Java `GetGraphOpenApi` (`get.graph.openapi`): the OpenAPI 3.0 document of a deployed
/// graph or of a session's draft (RFC-0007).
#[preload(route = "get.graph.openapi", instances = 10)]
#[optional_service("app.env=dev")]
pub struct GetGraphOpenApi;

#[async_trait]
impl ComposableFunction for GetGraphOpenApi {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::get_graph_openapi(input).await
    }
}

/// Java `GetLiveGraph` (`get.live.graph`).
#[preload(route = "get.live.graph", instances = 10)]
#[optional_service("app.env=dev")]
pub struct GetLiveGraph;

#[async_trait]
impl ComposableFunction for GetLiveGraph {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::get_live_graph(input).await
    }
}

/// Java `InspectStateMachine` (`inspect.state.machine`).
#[preload(route = "inspect.state.machine", instances = 10)]
#[optional_service("app.env=dev")]
pub struct InspectStateMachine;

#[async_trait]
impl ComposableFunction for InspectStateMachine {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        rest::inspect_state_machine(input).await
    }
}

/// Java `GraphHealth` (`graph.health`) — the template health service.
#[preload(route = "graph.health", instances = 10)]
pub struct GraphHealth;

#[async_trait]
impl ComposableFunction for GraphHealth {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        services::health(headers, input).await
    }
}
