# Migration Increments — Historical Record

> The chronological ledger of the mercury port: **mercury-composable (Java, canonical
> v4.8.6) → Rust**, delivered bottom-up in verified increments. Each increment traces to
> the Blueprint (`bp-platform-core` → `vision-mercury` in `memory/`); the *design
> rationale* lives in [`draft-design-specs/platform-core-port.md`](design/platform-core-port.md)
> (§4–§5i, D1–D10); the full working narrative lives in `memory/sessions/`.
>
> **Convention:** add one section here as each increment lands (part of the
> increment's definition of done). *(A summary table once fronted this ledger; it was
> removed 2026-08-30 — a duplicate index drifts out of sync with the sections it
> summarizes.)*

Every increment ships with `cargo build` + `cargo test` + `cargo clippy --all-targets` +
`cargo fmt --check` clean, and (from increment 4 on) a live run of the hello-world
example app (`cargo run -p hello-world`; before increment 10, a cargo example)
demonstrating the new capability end-to-end.

## Scope decisions (maintainer)

- **In scope:** the three layers — platform-core → event-script → active knowledge graph —
  ported bottom-up, foundation → UI. The Java repo is the canonical behavior spec
  (*map, don't mirror*).
- **Out of scope:** the Kafka service mesh (`minimalist-kafka`, `twin-kafka`,
  `connectors/`) — for simplicity; **Spring** (`rest-spring-3/-4`) — Java-only
  (platform-core's own REST automation is the HTTP boundary instead).
- **Wire format:** idiomatic serde MsgPack — *not* byte-compatible with Java (cross-JVM
  interop is out of scope with the mesh).
- **Config compatibility:** configuration files are data — `classpath:/`, `file:/`,
  `${ENV:default}`, dotted keys, and the Spring-named keys (`SPRING_PROFILES_ACTIVE`,
  `spring.application.name`) are kept **verbatim** so files port unchanged between the
  Java and Rust versions (side-by-side comparison during migration; a generic
  `app.profiles.active` alias may come once the foundation is robust).

## Increment 1 — Configuration management (2026-07-15)

*Maintainer-directed first step: "everything relies on configuration management — main
app, unit tests and integration tests."*

- `MultiLevelMap` + `ConfigValue` — composite dot-bracket keys (`a.b[0].c`), flat-map ↔
  tree normalization (the `Utility.getFlatMap` analog).
- `ConfigReader` — `.yml`/`.yaml` (interchangeable), `.json`, `.properties`;
  `classpath:`/`file:` resolution over the **resource-roots convention** (the classpath
  analog; tests shadow main resources); `${VAR:default}` substitution with the exact Java
  precedence (override registry → env var → base-config reference with loop detection →
  default); `../` traversal rejected; YAML-tab tolerance (ported quirk).
- `AppConfigReader` — the base-config singleton: `app-config-reader.yml` manifest
  (embedded default, app copy overrides), merge order `bootstrap.properties` →
  `bootstrap.yml` → `application.properties` → `application.yml`, active-profile overlays,
  resolve-once-after-merge.
- **Override registry** — the `System.getProperty` analog, checked first in every lookup.
- Notable: Java's file-alt-path bug (opens the primary when the secondary matched) was
  fixed rather than ported.

## Increment 2 — Event-bus foundation (2026-07-15)

The actor-model core: functions addressed **only by route name**, exchanging immutable
envelopes — no direct calls between functions (the defining invariant).

- `EventEnvelope` — metadata + headers + dynamic body; MsgPack wire format (idiomatic
  serde, D4); fluent builders; `status()` defaults 200, `has_error()` ≥ 400.
- `ComposableFunction` (untyped registry currency) + `TypedFunction<I,O>`/`TypedAdapter`
  (the `TypedLambdaFunction` authoring surface); `AppError` = `AppException`.
- `Platform` registry — route validation (`Utility.validServiceName` rules), N worker
  instances per route (1-based, Java parity).
- `PostOffice` — `send` (fire-and-forget) + `request` (RPC via temporary `inbox.<uuid>`
  route + oneshot + correlation id; timeout → 408).
- tokio = the virtual-thread analog; `instances = N` → N worker tasks per route.

## Increment 3 — FIFO reactive back-pressure (2026-07-15)

*Maintainer-directed: port the FIFO reactive back-pressure handler; ignore Berkeley DB.*

- `ElasticQueue` (the `FileElasticStore` semantics; with BDB ignored the `ElasticStore`
  strategy facade collapses into one type): per-route two-tier FIFO — first 20 events in
  memory, overflow to segmented append-only files, record format **byte-identical to
  Java** (`[4-byte BE length][payload]`); sealed + fully-consumed segments deleted
  immediately (O(1) reclamation — the reason the file store replaced Berkeley DB);
  drained → counters reset, generation++.
- **Manager-worker dispatch** (the `ServiceQueue` state machine): workers *pull* via ready
  signals (one in-flight event each); no free worker → buffering through the elastic
  queue; bounded manager mailbox → senders await (back-pressure, not drops).
- Verified live: a 60-event burst against a single slow worker spills to disk, preserves
  strict FIFO order, and reclaims every segment after drain.

## Increment 4 — Application lifecycle + example app (2026-07-15)

- `AppStarter`/`EntryPoint` — the `AutoStart`/`AppStarter` port with the exact Java phase
  order: essential services (seq 0, framework) → before-application hooks by sequence
  (failure aborts) → preload → HTTP server slot → main applications by sequence (missing
  main = error). Explicit builder (no classpath scanning — a `#[preload]` macro is the
  later ergonomic layer).
- Platform identity: `get_instance()` (process-wide), `name()`, `origin()`.
- Elastic-store housekeeping completed: RUNNING keep-alive, expired-store scan,
  `shutdown_cleanup()`.
- **`hello_world` example** — the mercury-composable README "greeting.demo" taste,
  bootable: config → lifecycle → route-name RPC.

## Increment 5 — OTel tracing, correlation-id, app-log-context (2026-07-16)

*Maintainer-directed: telemetry is foundation, before REST automation.*

- W3C/OpenTelemetry-compatible ids (32-hex trace, 16-hex span); the envelope carries the
  sender's `span_id` → the receiver's `parent_span_id` (causal span tree).
- The worker trace bracket as a **tokio `task_local!`** (the Java per-worker anchor —
  deliberately not ThreadLocal/MDC); automatic trace + business-cid propagation in
  `PostOffice`; `annotate_trace` (span sink) vs `update_context` (log sink) — two sinks,
  neither leaks into the other; `my_correlation_id()`.
- `Telemetry` service at `distributed.tracing` (essential phase): logs span datasets in
  real time; `distributed.trace.forwarder` (future OTLP exporter) + journal hooks.
- App-log-context (`app-log-context.yaml`, opt-in): `$token` | `${ENV:default}` | literal;
  the `context` block joins logs to spans (same trace/span ids).
- Logger: `text` | `json` (pretty) | `compact` (jsonl) + **`-Dkey=value` runtime
  overrides** (the JVM `-D` analog, feeding the increment-1 override registry).
- `W3cTrace` (traceparent format/parse) ported for the HTTP edge.
- Two real bugs found in verification: a OnceLock re-entrancy deadlock (log-context config
  logging inside its own initializer) and a registration TOCTOU race.

## Increment 6 — REST automation core (2026-07-16)

The HTTP protocol boundary, ported against the Java project's own agent-ready grammar
(`docs/guides/rest-automation/rest-grammar.md`).

- `rest.yaml` — function binding, methods (OPTIONS auto), `{param}` + trailing-`*` URLs
  (exact > param > wildcard, case-insensitive), timeout clamp 1 s–5 m, CORS blocks,
  header add/drop/keep transforms, simple-route authentication, per-entry trace/cid
  header impedance overrides. Grammar invariants enforced at load.
- **hyper** HTTP server (D10 — deliberately no web framework: rest.yaml *is* the router).
- The edge **always ensures a business correlation-id** (exposed via the reserved
  `my_correlation_id` header) and **starts traces** (`tracing: true`: valid W3C
  `traceparent` wins and its parent-id becomes our parent span → else trace-id header →
  else generated; legacy conflation yields one id).
- `AsyncHttpRequest`-shaped events (Java keys); envelope → HTTP response mapping; the Java
  error shape `{status, message, type: "error"}`.
- Verified live: an upstream `traceparent` flows through `greeting.api` → `greeting.demo`
  with correct parent-span lineage at every hop and the business cid end-to-end.
- Deferred: flow binding (needs event-script), HTTP(S) relay, A/B dual service, multipart
  upload, response streaming.

## Increment 7 — Actuator endpoints + static HTML content (2026-07-16)

*Maintainer-directed scope; `/info/lib` deferred by agreement (no runtime dependency
manifest in a Rust binary — a build.rs-embedded cargo metadata could provide it later).*

- `/info` (identity, runtime, origin, uptime), `/env` (**opt-in** lists only —
  `show.env.variables` / `show.application.properties`), `/health`
  (mandatory/optional dependency routes via the `type=info` → `type=health` protocol;
  DOWN = HTTP 400, Java parity), `/livenessprobe` (follows the last health outcome).
- **Default-endpoint merge** (the `default-rest.yaml` semantics): actuators appear only
  when `rest.yaml` doesn't claim the URL — user entries always win.
- **Static HTML content from `resources/public`**: `/` → `index.html`, directory paths,
  traversal-guarded, content type by extension; a rest.yaml `/` entry always wins.
- The example is now a complete miniature app: a static landing page linking a traced
  API endpoint and all four actuators.

## Increment 8 — Static-content protocol: etag/304, no-cache pages, request filter (2026-07-16)

*Maintainer-directed; reference: the Java platform-core `test/resources/rest.yaml`
`static-content` block.*

- **ETag / HTTP-304**: quoted SHA-256 content hash; comma-aware `If-None-Match` → 304
  with an empty body; stale tags re-serve.
- **No-cache pages** (default `["/", "/index.html"]`): `Cache-Control: no-cache,
  no-store` + `Pragma` + epoch `Expires` — entry pages always revalidate (the SSO case).
- **Request filter** (`static-content.filter`: path/exclusion/service; exact / `prefix*`
  / `*suffix` patterns): a composable function inspects matching static requests; its
  response headers are always copied; 200 continues serving, any other status (e.g.
  302 + `Location`) passes through — the SSO-redirection hook. The hello_world demo ships
  an `http.request.filter` interceptor logging url/ip/user-agent.
- Path resolution tightened to Java rules (extensionless → `.html`).
- Verified live: no-cache + `x-filter` headers on `/`, a real 304 revalidation cycle,
  and the interceptor's inspection log.

## Increment 9 — Lightweight RPC inbox + benchmark-reporter (2026-07-16) — **platform-core milestone closed**

*Maintainer-directed closure: benchmark the foundation the event-script and
knowledge-graph layers will ride on.*

- **Lightweight RPC inbox** (Java `AsyncInbox` parity): an RPC reply is now a one-shot
  correlation-map entry, not a throwaway route registration — pulled forward from the
  deferred list so the benchmark measures dispatch, not inbox overhead.
- **`benchmark/benchmark-reporter`**: the Java harness ported — same six scenarios, same
  stats, same self-contained HTML report; `-Dbench.*` runtime parameters.
- **The record** ([`analysis/rust-tokio.html`](../benchmark/benchmark-reporter/analysis/rust-tokio.html),
  defaults, Apple Silicon 12-core, vs the Java file-vthread record on the same machine
  class): baseline RPC **155K ops/s @ 6 µs mean (8.4× Java)**; balanced **411K ops/s
  (2.3×)**; overload ~1.4× and loss-free through the disk spill; the mixed latency probe
  **17 µs mean / 210 µs max vs 157 µs / 1.62 ms (~9×)** — no GC, no GC pause, tails stay
  near the median. 1,003,000 timed operations, **0 failures**. Analysis:
  [`analysis/README.md`](../benchmark/benchmark-reporter/analysis/README.md).

## Increment 10 — Annotation macros + `AutoStart` one-liner + `examples/` convention (2026-07-16)

*Maintainer-directed: two enhancements before event-script (layer 2).*

- **`crates/platform-macros`** — `#[preload(route, instances, env_instances, typed)]`,
  `#[before_application(sequence)]`, `#[main_application]`, and the stacked
  `#[zero_tracing]` marker: the Java `@PreLoad` / `@BeforeApplication` /
  `@MainApplication` / `@ZeroTracing` annotation analogs. Registration is **link-time**
  (the `inventory` crate) — the D6 answer to Java's classpath scanning, and it works
  across crates, so layer-2/3 library functions will register like app-local ones.
- **`AutoStart`** (Java `AutoStart.main(args)` parity): overrides → logging → collect
  annotations → lifecycle → serve until Ctrl-C → graceful shutdown (this also ships the
  deferred OS-signal wiring). A user application's whole `main()` is now the one line
  `platform_core::auto_start_main!();`.
- **`examples/hello-world/`** — the hello-world demo moved from a cargo example to a
  standalone workspace app crate (annotated functions + the one-liner; its `resources/`
  beside it). The convention for the coming event-script and knowledge-graph example
  apps: one `examples/<name>/` crate each.
- Verified: end-to-end annotation lifecycle test (hook ordering, `env_instances`
  config resolution, typed RPC in a trace bracket, `#[zero_tracing]` suppression) + live
  run of the relocated app (REST, etag/304, filter, actuators unchanged).

## Increment 11 — event-script E-1: flow model + compiler (2026-07-16)

*Layer 2 begins. Design `draft-design-specs/event-script-port.md` approved same day
(decisions E1–E9, defaults accepted).*

- **`crates/event-script`** (new workspace member, depends only on platform-core):
  compiled `Flow`/`Task` model, flow-template registry, and the full `CompileFlows`
  port — `yaml.flow.automation` discovery, the complete grammar validation
  (`flow-grammar.md` is the spec), and Java failure semantics (invalid flow skipped
  with ERROR; invalid data mapping drops the *task* while the flow loads).
- **Legacy-syntax converter** (`:type` qualifiers → `f:plugin(...)`) and the
  compile-time mapping validator (incl. the reserved `model.cid/instance/flow/ttl/
  trace/none` guard) ported; the simple-plugin **name** registry pulled forward from
  E-8 (42 built-in names) because input mappings validate `f:` names at compile time.
- **Fixture parity (E2):** all 90 Java flow fixtures copied verbatim; tests pin the
  exact loaded-flow set, every rejection, task-drop semantics, and the normalized
  mapping strings. Two legacy-named fixtures verified against the Java *code* as
  loading (not their comments): `invalid-condition-mode`, `ext.user` dot-form.
- Engine self-registers through the increment-10 annotation layer
  (`#[before_application(sequence = 5)]`).

## Increment 12 — event-script E-2: data-mapping engine (2026-07-16)

*Maintainer refinement at the gate: **MultiLevelMap (direct composite-key access) is the
primary data-mapping tool** — lightweight; **JSONPath (`$.…`) serves user-defined complex
queries**. The Java code is layered the same way, so parity and the refinement coincide.*

- **Runtime `MultiLevelMap`** over `rmpv::Value` — the bus currency, so state↔envelope
  moves need no conversion and byte arrays stay real binary (Java `byte[]` parity).
  Java semantics throughout: null vs missing, list padding, stable indices on removal,
  `key[]` append. `$.…` delegates to `serde_json_path` (RFC 9535) on an on-demand JSON
  view.
- **Mapping resolution** (`DataMappingHelper` port): constants (incl. `map(config.key)`
  and `file()`/`classpath()` content), `f:plugin(...)` invocation (top-level-comma
  argument split, nested-plugin null guard), legacy `:type` commands
  (error → pass-through + ERROR log), `{model.key}` runtime interpolation.
- **19 core plugin bodies** (the ones the legacy-syntax converter emits) now execute;
  remaining built-ins fail loudly until E-8. Type conversions match Java exactly
  (String.valueOf display parity, −1 numeric fallbacks with decimal-drop).
- **Parity capstone test**: the compiled greetings fixture's mappings evaluated against
  a simulated HTTP dataset produce the exact function-input body the Java engine feeds
  `greeting.test`.

## Increment 13 — event-script E-3: platform-core extensions (2026-07-16)

*The four extensions the flow engine rides on (design E5), landed in platform-core
with their own tests.*

- **Event-interceptor mode** (Java `@EventInterceptor`): `FunctionOptions` on
  registration; the worker ignores an interceptor's successful return (manual replies
  via `po.send`) while failures still route to `reply_to` — the exact Java
  `WorkerHandler` split. `#[preload]` gains `interceptor` / stacked
  `#[event_interceptor]`.
- **Scheduled events**: `send_later`/`cancel_future_event` (abortable tokio timer,
  self-removing) — the flow TTL watcher's substrate.
- **rest.yaml `flow:` binding**: injected as the `x-flow-id` header for
  `http.flow.adapter`; closes the increment-6 flow-binding deferral.
- **Deep-copy**: satisfied by design (`rmpv::Value::clone()` is a deep copy) — no API.

## Increment 14 — event-script E-4: core flow runtime (2026-07-16)

*Flows execute. The engine (compiler → manager → executor) self-registers through the
annotation inventory; every task execution is an event over the layer-1 bus.*

- **`FlowInstance`** (state machine `{input, model}` + TTL watcher on `send_later`),
  instance registry, **`EventScriptManager`** + **`TaskExecutor`** as event
  interceptors (one instance each — Java parity, callbacks serialize), and
  **`FlowExecutor::launch`/`request`**.
- Execution types `sequential`/`response`/`end`/`decision`/`sink` with exception
  routing, TTL abort (408), per-task metrics, the traced flow-summary span, deferred
  tasks, `@retry` decisions, `file()` output targets, and the `*` wildcard body.
  Later-increment constructs abort with explicit messages.
- Consolidated mapping view built **in the instance's dataset tree** (scratch keys
  stripped per callback) — `model.*` writes persist like Java's shared-reference map,
  zero model copies; dynamic RHS targets re-checked against the reserved-key guard.
- E2E over the canonical fixtures: greetings, decisions (bool/numeric/out-of-range),
  sequential + wildcard, response-before-end, exception → handler, TTL abort,
  dynamic reserved-key rejection, fire-and-forget launch.

## Increment 15 — direct execution for the reserved engine routes (2026-07-16)

*From a maintainer design review of Java's `EventEmitter.sendWithEventBus`: the two
Event Script routes run as part of the event core. Ported — and deliberately hidden
(no macro flag, no registration option), so application functions cannot opt out of
reactive back-pressure.*

- `Platform::deliver` + the worker reply path check a **private** reserved-route list
  (`event.script.manager`, `task.executor`) and run those functions directly on a
  fresh task — no queue, no trace bracket (Java parity: only the flow-summary span).
- Rust rationale: not serialization (our bus is zero-copy) but **concurrency** (no
  single-worker orchestration bottleneck) and **liveness** (the engine can't deadlock
  on its own bounded mailbox under saturation).
- Proof: reserved routes reach peak concurrency > 1 with one worker instance while a
  normal control route serializes (peak exactly 1); 20 simultaneous flows complete.

## Increment 16 — event-script E-5: parallel + fork/join (2026-07-16)

- **`parallel`** fan-out and **`fork`/`join`** with the pipe-map barrier
  (`JoinTaskInfo`); dynamic `source` iteration replicates a single branch per model-list
  element with `.ITEM`/`.INDEX` pseudo-keys; Java-exact exception cleanup of pipe
  queues.
- Rides increment 15's direct execution: forked callbacks are genuinely concurrent;
  the dataset and pipe-map mutexes carry the thread-safety (proven by concurrent
  `[]`-append assertions).
- Canonical parallel-test + fork-n-join-test fixtures run verbatim; a marked Rust-side
  supplement covers dynamic fork until its canonical fixture's E-7 dependencies land.

## Increment 17 — event-script E-6: pipelines + loops (2026-07-16)

- **`pipeline`** execution with `PipelineState` in the pipe map: ordered steps, pass
  completion, exit task; **`for`** (initializer/comparator/sequencer) and **`while`**
  loops; **`break`/`continue`** conditions evaluated after every step (continue clears
  its flag — Java parity).
- Canonical fixtures verbatim: pipeline-test, for-loop-test (incl. the `file()`
  append/read/delete round-trip), for-loop-break, while-loop (per-step `delay`),
  pipeline-exception (step handler + pipe cleanup). `decision.case` upgraded to the
  faithful Java `DecisionCase` port.

## Increment 18 — event-script E-7: sub-flows + shared state + ext (2026-07-16)

- **`flow://` sub-flows** launched through the manager; the child's response returns
  as the parent task's callback (mappings/exceptions/fork barriers apply unchanged);
  ttl + business cid + shared state inherited.
- **Shared parent state**: `Arc<Mutex<tree>>` per family (Java aliases by reference —
  Rust materializes at `model.parent` per mapping pass under the shared lock;
  `model.root.*` normalizes to `model.parent.*`).
- **`ext:` external state machine** (route + `flow://` forms; calls dispatched after
  lock release); `SimpleExceptionHandler` built-in ported.
- Activated fixtures: parent/daughter greetings (alias round-trip), missing-sub-flow,
  externalize put/get, fork-n-join-flows, and the **canonical dynamic-fork fixture** —
  five concurrent sub-flows, shared-state appends exactly-once.

## Increment 19 — event-script E-8: the plugin catalog + `#[simple_plugin]` (2026-07-17)

- All **42 built-in plugins** execute (arithmetic, generators, dates, comparisons,
  list-of-map operations, the full `validate` rule engine) with Java-exact semantics
  and error messages.
- **`#[simple_plugin]`** (new `event-script-macros` crate): user plugin functions
  register through the link-time inventory, collected by the `SimplePluginLoader`
  at sequence 3 — before flows compile, so `f:` names validate.
- Fixtures activated: arithmetic, type-conversion (real-bytes body asserted on the
  rmpv tree), string-util, parse-date(-time), input-validation; plus a user plugin
  proven end-to-end.

## Increment 20 — event-script E-9: adapter + resilience + mock (2026-07-17) — **EVENT-SCRIPT MILESTONE CLOSED**

- **`HttpToFlow`**: `flow:`-bound endpoints launch flows with the HTTP edge's reply
  routing preserved; the edge correlation header becomes `model.cid`.
- **`Resilience4Flow`**: retry / abort / alternative-path decisions, attempt counting,
  delayed retries, cumulative-failure backoff — the resilience-demo and
  simple-circuit-breaker fixtures run verbatim.
- **`EventScriptMock`**: task-route reassign/restore via a dispatch-time override
  registry (monitors not ported — documented).
- **`examples/hello-flow`**: a YAML flow served over HTTP with two annotated
  functions and a one-line main — live-verified in both languages with cid
  propagation.

**Layer 2 closed**: E-1…E-9 = the complete Event Script engine on the measured
layer-1 foundation. Next layer: **active knowledge graph (layer 3)**.

## Increment 21 — knowledge-graph K-1: MiniGraph in platform-core (2026-07-17)

- **`platform_core::graph`** — faithful port of the Java `MiniGraph` (827 lines) +
  its models (`SimpleNode`, `SimpleConnection`, `SimpleRelationship`,
  `GraphProperties`): reserved aliases, the `0-9 A-Z a-z _ -` name charset with
  Java-exact error messages, case-insensitive alias/type/property-key lookups,
  idempotent `connect` (the existing connection is returned), successor/predecessor
  adjacency, neighbors/forward/backward links, BFS level discovery (`find_paths`),
  deterministic sorted `export_graph`/`import_graph` (the graph JSON file format —
  the layer-3 tutorial fixtures' shape), `same_as` deep comparison, `reset`, and the
  750-node default cap.
- **Rust translation choices**: Java's shared mutable objects become `Arc`-shared
  nodes/connections/relations with interior mutability; property values are
  `rmpv::Value` (the envelope/state-machine currency), so graph JSON round-trips
  through the same conversions as layer 2; errors are `Result<_, AppError>` with
  status 400 (Java throws `IllegalArgumentException`). One deliberate divergence:
  `remove_node` removes the lowercased alias key (Java has a latent
  case-sensitivity slip there).
- **Parity suite**: `tests/graph.rs` — all 8 Java `GraphTest` methods ported (node,
  directional, import/export incl. a JSON round-trip, six exception suites) plus a
  max-nodes/import-failure test; 10 tests.

## Increment 22 — knowledge-graph K-2: the math expression engine (2026-07-17)

- **New crate `crates/knowledge-graph`** (created one increment ahead of the K-3 plan to
  host the engine's first module; the compiler/registry and resource-root hook still land
  at K-3). Its doc-comment records the `graph.js` retirement rationale.
- **`knowledge_graph::math`** — faithful port of the Java `com.accenture.minigraph.math`
  package (979 lines): character-addressed lexer, the non-recursive shunting-yard parser
  with postfix call/member chains and the strict JS rule (`-2 ** 2` is a parse error),
  and the recursive evaluator — short-circuit `&&`/`||`, ternaries, string concatenation
  (JS-like number rendering: `'answer=' + 3` → `answer=3`) vs display rendering
  (`as_string()` keeps Java's `3.0`), string/number relational comparison,
  same-type-only equality with `NaN != NaN`, and the `EvalContext` whose constants and
  functions mirror into the `Math.*` namespace.
- **Rust translation choices**: `MathError::Parse`/`Eval` split mirrors Java's
  `ParseException` vs `IllegalArgumentException`; functions are `Arc<dyn Fn(&[f64]) ->
  Result<f64>>` so a user function can fail (the short-circuit tests rely on it);
  `random()` draws OS entropy via `getrandom` (the `SecureRandom` analog); `round`
  reproduces Java `Math.round` (floor(x+0.5), NaN→0) rather than Rust's
  half-away-from-zero.
- **Parity suite**: all 14 `ExpressionEngineFullTest` methods + an added
  random/arity/coercion test; 15 tests, green first run.

## Increment 23 — knowledge-graph K-3: graph compiler + registry (2026-07-17)

- **`compiler::compile_graphs`** (Java `CompileGraph`, `@BeforeApplication(sequence=6)`)
  — the graph-model quality gate: reads the opt-in `graph.model.automation` manifest,
  loads each `{location.graph.deployed}/{id}.json` through `ConfigReader` (so `${...}`
  references resolve against the app config, Java parity), converts deprecated
  "simple type matching" mapping entries to plugin syntax via the shared event-script
  converter (layer 3 riding layer 2), validates structurally through
  `MiniGraph::import_graph`, and registers the model. An invalid graph is skipped with
  an error log; an unreadable manifest is a warning (Java failure semantics).
- **`graphs` registry** (Java `CompiledGraphs`): process-wide validated-model store the
  graph executor will consult before lazy per-request loading.
- **K8 resource-root hook**: `#[before_application(sequence = 1)]` appends the engine
  crate's `CARGO_MANIFEST_DIR/resources` — the jar-classpath analog; appended (never
  prepended) so the application's own `resources/` always wins. Runs before both the
  flow compiler (5) and the graph compiler (6).
- **Fixtures verbatim**: the 13 `tutorial-*.json` graphs travel with the engine crate
  (`resources/graph/`); the 13 Java test-only graphs + `graphs.yaml` manifest mirror
  `src/test/resources` (`tests/resources/`). All 26 manifest graphs compile.
- **Correction to the design sketch**: Java's `PlaygroundLoader` is the `FetchFeature`
  scanner (API-fetcher features), not a graph loader — it moves to K-5 with
  `graph.api.fetcher`.
- **Parity suite**: `CompileGraphTest` ported (manifest gating, deprecated-syntax
  conversion) + a `${...}`-resolution check; 3 tests.

## Increment 24 — knowledge-graph K-4: the graph runtime (2026-07-17)

- **`graph.executor`** (zero-tracing event interceptor, Java `GraphExecutor`): a plain
  correlation id starts a traversal from the root node; a composite
  `{flowInstanceId}@{nodeName}` id is a skill callback deciding the next hop (`next`,
  a node alias to jump to, `.sink` to stop a branch). Compiled models are reused;
  unlisted graphs load lazily; `tutorial-*` ids are dev-gated. Loop detection aborts a
  node exceeding `graph.node.high.frequency` hits within `graph.max.loop.interval`.
  Exposed through the verbatim `graph-executor.yml` flow (`POST /api/graph/{graph_id}`
  once REST automation binds it) — layer 3 riding layer 2.
- **Core skills**: `graph.data.mapper` (the event-script mapping mini-language over the
  graph state machine), `graph.math` (statements: COMPUTE/IF-THEN-ELSE/MAPPING/RESET/
  DELAY/NEXT, `EXECUTE:` merge, BEGIN/END for-each blocks — powered by the K-2
  expression engine), `graph.task` (whole-body `*` staging, request/response headers,
  `for_each` fork-join with clamped concurrency, per-node exception routing),
  `graph.join` (barrier over backward links) and `graph.island` (terminal `.sink`).
- **Support services**: `graph.housekeeper` wired as an end-flow listener (the
  event-script end-flow advice clears the traversal state), `graph.exception.handler`
  (the flow-level error normalizer), `graph.health` (the template actuator check).
- **`GraphLambdaFunction` base** ported as `common.rs` free functions: `{var}`
  substitution with logical-quoting rules, RHS validation with reserved properties,
  node-property seeding, `for_each` resolution, fetcher-style output mapping,
  statement-block splitting. `GraphInstance` state is a mutex-scoped rmpv
  `MultiLevelMap` (guards never cross awaits).
- **`graph.js` RETIRED in code**: the route is never registered and the executor fails
  a `skill: graph.js` node with an explicit message pointing at `graph.math` /
  `graph.task` (maintainer security decision — deliberate divergence from Java, which
  ships a GraalVM interpreter for lack of an alternative).
- **Deferred within layer 3**: `GraphTraveler` (dev-only Playground walker) moves to
  K-7 with sessions; fetcher/extension tutorials activate at K-5/K-6.
- **`AutoStart` idempotency restored** (maintainer review): Java guards `AutoStart.main`
  with an `AtomicBoolean` (repeated execution is a no-op); the Rust port was missing the
  guard — added in platform-core and asserted in the E2E suite.
- **E2E suite** (one flow-engine boot): tutorials 1/2/4/7/8/9/13 + `GraphTaskTest`
  unit-test-task-1..5 (Java-parity task functions ported) + Rust-supplement graphs for
  the join barrier, loop detection and the retirement message; graph.health checks.

## Increment 25 — knowledge-graph K-5: HTTP client + API fetcher (2026-07-17)

- **platform-core `async.http.request`** (Java `AsyncHttpClient`, closing the design §7
  deferral — a lockstep layer-1 extension): an event interceptor registered by the app
  starter (Java `EssentialServiceLoader` parity, 500 instances, untraced via the
  existing `skip.rpc.tracing` default). Per-request hyper http1 connections (Java
  creates a client per request too), the header ignore-list, `user-agent:
  async-http-client`, cookies/session, per-request `x-ttl` timeout (default 30s),
  connect timeout config, and content-type-driven response decoding (JSON object/
  array/text, `x-content-length` when the server omits content-length). **Outbound
  trace propagation** reads the ENVELOPE trace + the injected invocation headers —
  exactly Java's `PostOffice.trackable(headers)` model, since the route itself is
  untraced: `X-Trace-Id` (configurable) + W3C `traceparent` + the business
  correlation-id header. Documented deferrals: object streams/multipart (await the
  streams port), XML bodies pass through as text, `https` rejected with an explicit
  error until a TLS stack is adopted. Header values are trimmed at wire time (netty
  strips OWS; hyper strictly rejects it — e.g. a token file's trailing newline).
- **`AsyncHttpRequest`** map-backed builder/parser in platform-core (method, host,
  url + `{path}` substitution + query merge, headers, body, cookies, session).
- **E-9 http-client fixtures ACTIVATED** in event-script: an `echo.endpoint` +
  rest.yaml join the test resources; `http-client-by-config` runs E2E (bearer token
  from `classpath(text:...)`, query/path parameters on the wire) and the Java
  trace-propagation test runs in its full shape — outer request through the real HTTP
  edge with a W3C `traceparent`, adopted by the adapter, carried by the flow's
  declarative `async.http.request` task, observed by the downstream echo.
- **`graph.api.fetcher`** (Java `GraphApiFetcher`, 512 lines): dictionary/provider
  model with `key:default` input fallbacks, provider `input` mapping
  (`path_parameter.*`/`query.*`/`header.*`/`body.*`), per-instance provider cache,
  `response.*`→`result.*` dictionary output mapping (`[]`-appended per fork-join
  response), `for_each` fan-out with clamped concurrency, break-on-exception vs
  per-node exception routing. **Features** (Java `@FetchFeature` scan → explicit
  registry): `FeatureRunner` trait, `features::register`, built-ins
  `log-request-headers`/`log-response-headers`; unimplemented features get the
  throttled advisory.
- **E2E**: the mock services (`mock.mdm.profile`, `mock.account.details`) + 7 mock
  JSON fixtures verbatim + mock rest.yaml; the test boots the real REST server —
  tutorials 3 (+negative), 5, 6, 12, 114 and unit-test-1 all pass over real HTTP.
  hello/helloworld/helloworld2 wait for `graph.extension` (K-6); the graphs carrying
  `graph.js` are activated at K-6 by the maintainer-directed swap to `graph.math`.

## Increment 26 — knowledge-graph K-6: graph.extension (2026-07-17)

- **`graph.extension`** (Java `GraphExtension`, 266 lines): a node delegates to another
  deployed graph (launched as its own flow instance through the `graph-executor` flow
  with `path_parameter.graph_id`) or to an event-script flow (`flow://<id>`, validated
  against the flow registry). Input mapping stages the delegated body; `for_each` fans
  the delegation out with clamped concurrency; responses land in the node's `result`
  (`[]`-appended per fork-join call) for fetcher-style output mapping;
  break-on-exception vs per-node exception routing (Java parity).
- **`flow-11.yml`** joins the engine-shipped flows (verbatim; the flows.yaml manifest
  now matches the Java module).
- **Two more parity gaps found and fixed at the right layer**:
  (a) **`no.op` is a platform-core built-in in Java** (`NoOpFunction`, 500 instances,
  `worker.instances.no.op` override) — the port had it only in the event-script test
  binary; now registered by the app starter, echoing headers + body like Java.
  (b) **JSONPath member names with hyphens**: Java's Jayway engine tolerates
  `$.fetcher-ext.result` in dot notation; `serde_json_path` is RFC 9535-strict — the
  event-script `MultiLevelMap` now rewrites such segments to bracket notation when
  strict parsing fails (unit-tested).
- **Scope adjustment recorded**: the "remaining REST endpoints" sketched for K-6
  (describe/upload/inspect/live-graph) all hang off `GraphCommandService` and the
  Playground draft/temp dirs — they move to K-7 with the Playground.
- **E2E**: tutorial-10 (extension → the tutorial-3 sub-graph), tutorial-11
  (extension → `flow://flow-11` echo), and `helloworld2` (`GraphExecutionTest` MATH
  variant: fetcher → for-each extension over the `helloext` sub-graph → math → end,
  incl. the `$.result[*]` JSONPath output and the `x-hello` response header).
- **`graph.js` fixtures activated by skill swap** (maintainer direction): the graphs
  carrying the retired skill (`hello`, `helloworld`, `hellojs`, `tutorial-113`) now use
  `graph.math` — the statement grammar (IF/COMPUTE/EXECUTE/MAPPING/RESET/NEXT/DELAY)
  is identical, which is exactly why `graph.math` is the sanctioned replacement. One
  node (`helloworld` js-3) carried genuine JavaScript (`.filter()`, object literals,
  `.toFixed()`) and was adapted to math-grammar computes; the former JS variant now
  renders numbers as doubles (math semantics: 558.0 not 558). `rust-js-retired`
  remains the single `graph.js` case proving the retirement error. E2E: hello,
  helloworld, hellojs and the tutorial-113 retry pattern (error-handler +
  clear-exception + DELAY) all pass.

## Increment 27 — knowledge-graph K-7a: the WebSocket server (2026-07-17)

- **platform-core WebSocket server** (design K6a — the second lockstep layer-1
  extension): `automation/ws_server.rs` rides the REST automation server's HTTP
  upgrade path (hyper upgrade + tokio-tungstenite). Java `WsRequestHandler` protocol
  parity: a service listens at `/ws/{name}/{token}`; each connection becomes a private
  route pair `{session}.in` (the service function) / `{session}.out` (the
  transmitter), `session = ws.{random}.{seq}`; lifecycle events `open` (route,
  tx_path, ip, path, query, token) / `string` / `bytes` / `close` (code, reason;
  reply-to housekeeper releases the pair); transmitter semantics: string → text
  frame, bytes → binary frame, map/list → JSON text segmented above 62 KB,
  `type: close` with status/message closes the socket; idle sweep
  (`websocket.idle.timeout`, default 60s, min 10).
- **Declarative `#[websocket_service]` macro** (maintainer direction — full Java
  `@WebSocketService(value, namespace)` parity): the annotated struct registers
  through the link-time inventory like `#[preload]`; the AppStarter lifecycle loads
  the URL paths (with Java's `validServiceName` check — an invalid name logs an error
  and is skipped) before the HTTP server starts, and the server now starts when REST
  automation is enabled **or** any websocket service exists (Java
  `startHttpServerIfAny` semantics — the app also stays alive for WS-only services).
  Positional and named forms both work: `#[websocket_service("graph")]` /
  `#[websocket_service(name = "json", namespace = "ws")]`. The programmatic
  `register_ws_service(_with_namespace)` stays available for tests and dynamic cases.
- **E2E** (`tests/ws_server.rs`, a real tungstenite client through the real server):
  the 101 handshake, open greeting via the tx path, text/binary echoes, JSON-map
  framing, client- and server-initiated close (close event observed by the service),
  and the negative case (an unregistered `/ws/*` path does not upgrade). A second
  suite (`tests/ws_macro.rs`) proves the declarative path end-to-end: a
  `#[websocket_service]` struct served by an `AutoStart`-booted app with
  `rest.automation` disabled.
- **Declarative `#[fetch_feature]` macro** (maintainer direction — field
  installations use the declarative form for load-bearing cases such as fetching/
  refreshing an OAuth 2.0 access token and inserting the bearer token into the
  provider request): full Java `@FetchFeature(value)` parity via a new
  `knowledge-graph-macros` crate (the `#[simple_plugin]` pattern) — a link-time
  `FetchFeatureEntry` inventory loaded by the engine at startup (the
  `PlaygroundLoader` scan analog); explicit `features::register` remains for
  dynamic cases. E2E: the Java test feature `DemoAuth` declared with the macro, a
  provider carrying `feature: [demo-auth, ...]`, and the wire-echoed
  `Authorization: Bearer {node}` asserted through a real HTTP round trip.
- **Increment split recorded**: K-7 = K-7a (this, the layer-1 substrate) + K-7b (the
  Playground: `GraphUserInterface` sessions, the 1,494-line `GraphCommandService`
  grammar, `GraphTraveler`, companion API, the K-6-deferred REST endpoints,
  dev-gating K9) — next increment.

## Increment 28 — knowledge-graph K-7b: the Playground (2026-07-17)

- **The Playground command grammar** (`commands.rs` — the Rust port of the 1,494-line Java
  `GraphCommandService`): a per-session draft-graph workbench driven by a text grammar —
  `open`/`close`/`command`, word-alias normalization (`start`→instantiate, `clear`→delete),
  create/update/delete node, connect, list nodes/connections, describe graph/skill/node/
  connection (help served from the 39 ported `help/*.md` resources), edit, export/import
  graph/node, instantiate (mock-data grammar), execute a single node, run the traveler,
  inspect the state machine, `seen`, and session subscribe/unsubscribe/reset — with duplicate
  suppression, temp-dir housekeeping, and the `graph.command.singleton` handler for orderly
  AI-companion requests.
- **Sessions, traveler and websocket UI** (`session.rs`, `traveler.rs`, `ws_ui.rs`):
  `GraphSession` + registries, the `{route}.in`/`.out` ↔ public `ws-{id}` route↔id conversion,
  the dev-only `graph.traveler` walker (zero-tracing interceptor, idempotent per run), and the
  `GraphUserInterface` (`/ws/graph`) + `JsonPathHandler` (`/ws/json`) handlers (XML branch a
  documented deferral).
- **The AI-companion REST hop** (`rest.rs` — the field use case): `POST /api/companion/{id}`
  dispatches a text command to the session's singleton handler and the output streams to the
  session console; plus the K-6-deferred dev endpoints (home/workbench pages, mock/JSON
  uploads into a live session, draft-graph description, live-graph download, state-machine
  inspection).
- **Dev-gating (K9)** — `PlaygroundLoader` (`#[before_application(sequence = 8)]`) registers
  the command service, singleton, traveler, both websocket services and every dev REST
  endpoint **only when `app.env=dev`** (Java `@OptionalService("app.env=dev")` parity;
  `app.env` defaults to `dev`, matching the Java `application.properties`); the home page is
  registered regardless (it serves `/template` outside dev). Production graphs still run only
  through `POST /api/graph/{graph-id}`.
- **platform-core fix surfaced by integration (lockstep)**: booting the engine now registers
  websocket services, which made `AutoStart::main` block on `ctrl_c` (the serve-forever wait)
  — hanging every test that boots the engine and awaits `main`. Corrected the entry-point
  contract: the serve-until-Ctrl-C wait moved into `AutoStart::run` (the standalone `fn main()`
  path); `AutoStart::main` now **returns once the app is booted** (the accept loop runs as a
  background task), so an embedder gets control back. `start_http_server` gained a
  `server_address()` accessor (first-bind wins) so an ephemeral-port (`rest.server.port=0`)
  boot can recover its assigned port; it still binds a fresh listener per call (each
  `#[tokio::test]` keeps its own server). `graph_runtime` now reads `server_address()` instead
  of starting a second server.
- **E2E** (`tests/playground.rs`): a booted dev app drives the grammar end-to-end through the
  command service as the websocket UI would — help, describe skill, build (root/end/mapper +
  connections), list, instantiate + run, inspect — then the AI-companion REST hop
  (`POST /api/companion/{public_id}` → console) and the live-graph download
  (`GET /api/graph/session/{public_id}`), then close. Graph-executor fixtures reused: the
  mapper writes `input.body.id → output.body` (the graph's result namespace, what
  `execution_complete` returns); `list connections` renders Java's `source -[relation]-> target`.
- **Next**: K-8 — copy the React webapp verbatim, adjust `clean.js`/`deploy.js` to
  `../resources/public`, `npm run release`, live-verify in a browser, and close the layer-3
  milestone.

## Increment 29 — knowledge-graph K-8: React webapp + Playground app — LAYER 3 MILESTONE CLOSED (2026-07-18)

> **🎧 Active knowledge graph (layer 3) complete.** The MiniGraph Playground runs on the
> Rust engine: build a graph in the browser, traverse it (traversal *is* execution),
> inspect the state machine, drive it by AI-companion command. Three layers ported
> bottom-up — platform-core → event-script → active knowledge graph — foundation to UI.

- **The React webapp, copied verbatim** into `crates/knowledge-graph/webapp/` (React 19 +
  Vite + `@xyflow/react`, 573 modules). Per the maintainer's K7 decision only the deploy
  path changes: `scripts/clean.js` + `scripts/deploy.js` retarget
  `../src/main/resources/public` → **`../resources/public`**. A **third** path of the same
  class needed retargeting (maintainer-approved, not in the original K7 note): the in-app
  Help panel bundles the help markdown at build time via `import.meta.glob`, so
  `src/data/helpContent.ts` (+ the `vite.config.ts` dev-server comment) moved from the Java
  `../../../src/main/resources/help/*.md` to **`../../../resources/help/*.md`** — the engine
  crate's help dir — or the Help panel would render empty.
- **`npm run release`** (clean → `vite build` → deploy) lands the compiled bundle in the
  engine crate's `resources/public/`, served by REST automation as static content at `/`
  (the Rust analog of the Java jar's bundled resources; K8 resource-root hook). The served
  bundle (js/css/html, ~1 MB) is **committed** so a fresh clone serves the Playground with no
  npm step (Java parity); the 3+ MB of Vite **source maps are gitignored** as regenerable
  debug artifacts (`crates/knowledge-graph/resources/public/**/*.map` — map, don't mirror).
- **`examples/minigraph-playground`** — the runnable app (open question 4, default yes):
  a one-line `auto_start_main!` app that links the engine, with `resources/application.yml`
  (`app.env=dev`, `rest.automation`, port 8100) and `resources/rest.yaml` (the Playground/
  companion endpoints ported from the Java engine `rest.yaml`; the two demo-mock routes are
  omitted — those services are test fixtures). Mirrors the `hello-flow` example convention
  (the app ships its own rest.yaml/application.yml; the engine stays a clean library).
- **Live-verified against the running app** (`cargo run -p minigraph-playground`): the Chrome
  extension was unavailable, so verification exercised the exact protocol/paths the browser's
  React app uses — (1) static serving: `GET /` → `index.html` (title "Minigraph Playground")
  and `/assets/*.js` 200; (2) the websocket workbench: connect `ws://…/ws/graph/playground`
  → session greeting → `create node root` → `node root created` → `help connect` streamed the
  ported help content; (3) the AI-companion REST hop: `POST /api/companion/{id}` → 202
  accepted → the command output streamed to the session's WebSocket console.
- **Verification:** `cargo test --workspace` 181 green (K-8 adds no Rust tests — the webapp +
  runnable app are verified live), `cargo clippy --workspace --all-targets` 0 warnings,
  `cargo fmt --all --check` clean.

## Increment 30 — `#[optional_service]` macro + dev mock data providers (2026-07-18)

- **`#[optional_service("condition")]` — the Java `@OptionalService` annotation** (platform-core).
  A config-condition gate that registers a `#[preload]` route only when the condition holds at
  startup. Implemented as a stacked marker consumed by `#[preload]` (like `#[zero_tracing]` /
  `#[event_interceptor]`), plus an equivalent `optional_service = "…"` parameter; adds
  `PreloadEntry.optional_service`, and the AppStarter skips a gated route whose condition fails
  (logging `Skip optional {route}`). The condition evaluator is a faithful port of Java
  `Feature.isRequired` (`util/feature.rs`): comma-separated **OR**, `!key` negation,
  `key=value` / `key=` / `key` forms, all case-insensitive; **unset key never matches** (no
  implicit default). 7 unit tests over the condition forms.
- **Dev mock data providers** (`knowledge-graph/src/mock.rs`) — the Rust port of the Java
  `com.accenture.minigraph.mock` package: `MdmProfile` (`mock.mdm.profile`), `AccountDetails`
  (`mock.account.details`), `HelloTask` (`v1.hello.task`), each `#[preload]` +
  `#[optional_service("app.env=dev")]`, with the profile/account fixtures shipped in the engine
  crate's `resources/mock/`. The tutorials' data-dictionary / API-fetcher exercises call these
  over HTTP as stand-in enterprise services; the `minigraph-playground` example app
  (`app.env=dev`) wires their routes (`/api/mdm/profile`, `/api/account/details`).
- **Motivation:** the AI-companion validation of tutorial-3 surfaced that its fetcher needs the
  `mdm-profile` provider, which the Java engine ships (`@OptionalService` dev) but the Rust port
  only had as a test fixture. This closes that parity gap — a **Rust-only** increment (Java
  already has both the annotation and the mocks). `graph_runtime` is untouched: it runs with
  `app.env` unset, so the dev-gated engine mocks skip there and its own test mocks still register
  (no route collision).
- **Verification:** `cargo test --workspace` **188 green** (+7 feature unit tests),
  `cargo clippy --workspace --all-targets` 0 warnings, `cargo fmt --all --check` clean; the mock
  provider live-verified on a temp instance (`GET /api/mdm/profile/100` → Peter / 100 World Blvd;
  `/api/mdm/profile/10` → 400).

## Increment 31 — full declarative dev-gating for the Playground (2026-07-18)

- **`#[optional_service]` extended to the other three registration macros** (platform-core;
  commit `d582123`). Increment 30 only gated `#[preload]`; Java's `@OptionalService` also applies
  to `@WebSocketService`, `@BeforeApplication`, and `@MainApplication`. The marker (and the
  `optional_service = "…"` parameter) is now consumed by `#[websocket_service]`,
  `#[before_application]`, and `#[main_application]` too; `WsServiceEntry`/`BeforeAppEntry`/
  `MainAppEntry` each gained `optional_service`, and `AppStarter` skips a gated websocket
  service / entry-point whose condition fails (logging `Skip optional …`).
- **Playground registration is now declarative** (`knowledge-graph`; commit `448f125`). The former
  programmatic loader is retired: every Playground REST endpoint (`get.ws.html`,
  `post.companion.command`, `upload.json.content`, `upload.mock.content`, `show.graph.model`,
  `get.live.graph`, `inspect.state.machine`, `graph.command.service`/`.singleton`), the
  `graph.traveler` interceptor, and both websocket UIs (`GraphUserInterface` `/ws/graph`,
  `JsonPathHandler` `/ws/json`) now carry `#[preload]`/`#[websocket_service]` +
  `#[optional_service("app.env=dev")]`, plus a `#[before_application]` housekeeping hook. This
  mirrors Java, which registers these through `@PreLoad`/`@WebSocketService` + `@OptionalService`
  (the Java `PlaygroundLoader` is only the `@FetchFeature` loader, not the service registrar).
  `get.index.html` stays always-on (Java's non-optional `GetIndexHtml`).
- **`graph_runtime` now runs `app.env: dev`** and inherits the engine's dev-gated mocks; its local
  copies of `v1.hello.task` / `mock.mdm.profile` / `mock.account.details` are removed (they would
  otherwise collide with the now-registering engine mocks). This supersedes increment 30's
  "graph_runtime runs with app.env unset" arrangement.
- **`app.env` is env-overridable** in the example app: `${APP_ENV:dev}` (Java parity). Default is
  dev; `APP_ENV=prod` skips the entire Playground — closing loose-end #1 (conditional
  Playground load).
- **Verification:** `cargo test --workspace` **193 green**, `clippy --workspace --all-targets` 0,
  `fmt --all --check` clean. Live-verified both ways on a temp instance: **dev** loads all
  Playground routes + both websockets, "Playground loaded (app.env=dev)", `/api/mdm/profile/100`
  → Peter; **prod** (`APP_ENV=prod`) logs `Skip optional …` for every dev-gated service and both
  websockets, `/` static home + `http.flow.adapter` still serve, `/api/mdm/profile/100` → 404
  (also confirming loose-end #2: a rest.yaml entry cleanly 404s when its service isn't registered).

## Increment 32 — `inspect` docs: `{…}` is a placeholder, not literal (2026-07-18)

- **Documentation/UX fix, both repos** (Rust `0252c05`; Java canonical
  `Accenture/mercury-composable` `c04036f8`). Surfaced by the AI-companion validation of
  tutorial-3: the `inspect` grammar used `{…}` as a placeholder in the *syntax* line but repeated
  the braces in the *examples* (`inspect {output.body}`), so a literal-minded reader — or an AI
  agent — types the braces. Both engines then resolve `{output.body}` as the composite key
  `{output`→`body}` = empty `outcome`. **Not a code bug** — Java `handleInspectCommand` →
  `MultiLevelMap.getElement` splits on `.` without stripping braces, identical to Rust; the docs
  were the defect.
- **Fix (docs only):** examples unbraced (`inspect output.body`); braces kept only in syntax
  lines; a placeholder-convention note added to `command-reference.md`, `ai-agent-guide.md`
  (pre-send checklist), `help inspect.md`, and `minigraph-commands.json` (machine-readable
  `notes`).
- **Webapp autocomplete template — NOT changed (initial change reverted).** A first pass changed
  the `inspect` autocomplete `template` `inspect {variable_name}` → `inspect output.body`, but the
  maintainer correctly noted the webapp `template` field is a fill-in **template**, not an example
  — its `{…}` is the placeholder convention shared by every sibling (`execute node {name}`,
  `import node {node-name} from {graph-name}`, `instantiate graph … {constant} -> input.body.{key}`).
  So the template was reverted to `inspect {variable_name}` (Java `029a4912`, Rust revert commit).
  The bundle was still rebuilt — to carry the help-doc *example* fix embedded via
  `import.meta.glob('../../../resources/help/*.md')`.
- **Rust scope:** `crates/knowledge-graph/resources/help/help inspect.md` + rebuilt
  `resources/public` (help-example fix); `webapp/src/utils/commandSuggestions.ts` net-unchanged.
  `resources/help`/`resources/public` are served from disk (not compile-time embedded), so no Rust
  rebuild required; workspace unaffected.
- **Validation context:** tutorial-3 itself passed end-to-end — a fresh AI companion built the
  data-dictionary graph (7 nodes + 7 connections, exact structural match to canonical
  `tutorial-3.json`) from the canonical docs alone and the dry-run returned
  `output.body = {name:"Peter", address:"100 World Blvd"}`.

## Increment 33 — `serializer.null.transport` (Java null-omission parity) (2026-07-18)

- **platform-core serializer parity.** Java strips `null`s from **both** wire serializers by default,
  gated on one config `serializer.null.transport` (default `false`): Gson omits null object/map fields
  unless `serializeNulls()` (`SimpleMapper`), and `MsgPack.packMap` skips null map values
  (`if (supportNulls || value != null)`). The Rust port did the **opposite** — it always transported
  nulls via serde — so a successful `/api/companion/{id}/sync` response emitted `"error": null` where
  Java omits the field. Surfaced by a field test comparing the two engines' `/sync` output.
- **Rationale (maintainer).** A PoJo rarely initializes every field, so serializing it emits many
  `null` fields that are pure noise — omitting them keeps the payload clean (hence omission is the
  default). The `=true` case exists for applications that must distinguish "key present with a null
  value" from "key absent".
- **Invariants (must match Java exactly):** (1) affects **map key-values only**; (2) **array elements
  are always kept, including `Nil`** — dropping one would shift the rest and break array ordering
  (Gson / `packList` keep null slots too); (3) an **empty `[]` or `{}` is a real value, never a null**
  — only `Nil` is dropped.
- **Fix:** new `crates/platform-core/src/serializer.rs` — `null_transport()` (cached read, default
  false) + `strip_nulls`/`strip_nulls_always` (recursively drop `Nil` **map** entries; **array**
  elements preserved, matching Gson field-omission and Java `packList`). Applied at every wire
  boundary: the JSON HTTP response (`server.rs` `envelope_payload`), the WebSocket text frame
  (`ws_server.rs` — the companion tee), the outbound HTTP request body (`http_client.rs`), and the
  MsgPack envelope encoder (`envelope.rs::to_bytes`, guarded so a scalar body / transport-on path
  encodes with no extra clone).
- **Behavior:** default (`false`) now matches Java byte-for-byte on null handling — the `/sync`
  success response omits `error`; `serializer.null.transport: true` restores explicit null transport.
  Documented in `examples/minigraph-playground/resources/application.yml`.
- **Tests:** 5 unit tests in `serializer.rs` (map-drop, nested recursion, array-slot preservation,
  maps-in-arrays, scalar pass-through); `playground.rs` `/sync` HTTP round-trip now asserts `error` is
  omitted on success. Full workspace green (the only failure is the pre-existing two-`#[tokio::test]`-
  per-binary `graph_runtime` boot flake — reproduces on HEAD, unrelated). fmt + clippy clean.
- **Java side:** unchanged — it is the source of truth this mirrors.

## Increment 34 — `#[optional_service]` promoted to a first-class attribute (2026-07-19)

- **Maintainer direction:** `OptionalService` is a first-class citizen annotation — it makes a
  composable function, a websocket server function, a `#[before_application]` or a
  `#[main_application]` optional. It must not live only *inside* the `#[preload]` macro.
- **Before:** `#[optional_service("…")]` was an **inert marker** consumed by the four registration
  macros — it only compiled when written *below* them (attribute macros expand top-down), and
  `#[preload]` additionally accepted an `optional_service = "…"` parameter. The Java annotation
  order (`@OptionalService` on top) failed with *cannot find attribute*.
- **After:** `platform-macros` gains a real `#[proc_macro_attribute] optional_service`:
  written **above** a registration attribute it validates the condition, checks one of the four
  primaries is present (helpful compile error otherwise), and re-attaches the condition below,
  where the primary consumes it — so **both stacking orders work**. The redundant
  `optional_service = "…"` `#[preload]` parameter is **removed** (nothing used it; one canonical
  form, the Java way). Re-exported from `platform_core` alongside the other macros.
- **Tests:** `annotations.rs` — condition-above registers (`anno.gated.on`), condition-below still
  registers (`anno.gated.below`), unsatisfied condition skips (`anno.gated.off`), and a gated
  `#[before_application]` never runs (proven by the exact journal-sequence assertion). Workspace:
  **201 tests**, clippy 0, fmt clean.
- **Docs:** `docs/guides/event-driven/ai-agent-guide.md` — `optional_service` removed from the
  `#[preload]` parameter table; new first-class `#[optional_service]` subsection (all four kinds,
  either order, condition semantics). `platform-macros` crate docs updated the same way.

## Increment 35 — companion `/sync` ok-heuristic: whole-output classification (2026-07-19)

**Sweep finding #40; fixed in BOTH ports, `/sync` contract stays byte-identical.**

- **Before:** the per-line `is_error_line` heuristic classified import's benign
  "Graph model not found in /tmp/…" fallback line as a failure — `import graph from {deployed}`
  succeeded via the classpath fallback yet returned `ok:false`, misleading an AI caller into
  "fixing" a working command.
- **After:** classification runs over the whole captured output (`first_error_line` /
  `firstErrorLine`): the not-found line is forgiven **only** when the same output also carries
  the fallback's success marker ("Found deployed graph model"); a genuine miss prints the
  not-found line alone and stays `ok:false` (verified in both import handlers — a real miss
  emits nothing after it, so the rule can't mask real failures).
- **Tests:** Rust `companion_sync_import_fallback_reports_ok` (both directions) in
  `graph_runtime.rs`; Java `companionSyncImportFallbackReportsOk` in `CompanionSyncTest`
  (66-test module suite green). Both engines live-validated by the maintainer.
- **Upstream:** Java PR [#195](https://github.com/Accenture/mercury-composable/pull/195).
- **Docs:** `ai-agent-guide.md` caveat → fixed semantics; `minigraph-commands.json`
  sync_envelope note; rollup #40 → DONE in `docs/test-reports/AI-companion-test.md`.

## Increment 36 — HTTP-boundary content-type dispatch: exact Java parity (2026-07-19)

**Maintainer-directed after a manual `/sync` probe; design D10 dispatch section updated.**

- **Before:** the Rust boundary was laxer than Java's `HttpRouter.handlePayload` — it sniffed
  JSON-looking bodies under any content type, text-decoded unknown/missing content types, and
  mapped an empty `application/json` body to null.
- **After:** `parse_body` mirrors Java exactly: `application/json` → bracket-guarded parse with
  raw-text fallback (empty → `{}`); `application/xml` → raw text (XML parse deferred, as on the
  client's response side); `application/x-www-form-urlencoded` (exact) → fields into
  `parameters.query`, body null (new path); `text/html`/`text/plain` → raw text; anything else
  incl. **missing content type → MsgPack binary** (Java `byte[]`; empty → null). Content-type
  matched on the `;charset`-stripped value, case-sensitively like Java.
- **Wire-verified fact:** the Java client sends **no default content-type** (raw-socket capture
  of a fetcher-style Map POST: header-less + chunked) — POST providers work in both engines
  because the canonical fixtures map `text(application/json) -> header.content-type`; the AI
  grammar's POST example already teaches this (finding #19), so nothing grammar-conformant
  relied on the sniffing.
- **Tests:** rewritten `body_parsing` unit test + end-to-end
  `body_dispatch_mirrors_java_content_type_rules` (`BodyProbe` reports the body *kind* reaching
  a function: map / text / bytes / null / query-merge) in `tests/rest_automation.rs`.

## Increment 37 — profile selection renamed `APP_PROFILES_ACTIVE` (2026-07-19)

**Maintainer decision closing the oldest backlog item (2026-07-15): a rename, not an alias.**

- **Before:** `SPRING_PROFILES_ACTIVE` / `spring.profiles.active` kept verbatim for
  side-by-side comparison with the Java original during migration (design §8 Q1 left the
  rename open, gated on "once the foundation port is robust").
- **After:** the gate is met — renamed outright to **`APP_PROFILES_ACTIVE`** (environment
  variable) / **`app.profiles.active`** (override registry + consolidated config key), no
  Spring alias: Spring is irrelevant to the Rust port. Precedence and the overlay mechanism
  (`application-{profile}.yml` merged on top) are unchanged. Divergence noted in the module
  doc and `app-config-reader.yml` (behavior-parity convention).
- **Tests:** `config.rs` profile-overlay tests updated to the new name (18 pass); workspace
  **202 tests**, clippy 0, fmt clean.
- **Follow-up (same day, maintainer-directed):** the flagged `spring.application.name`
  fallback in `Platform::name()` is retired too — `application.name` is Java's own primary
  key, so the Rust port reads it alone; the default aligns to Java's `"application"`
  (was an unnoted `"untitled"` divergence). All repo configs already used
  `application.name`, so nothing else moved.

## Increment 38 — `graph.math` `for_each`/`BEGIN`/`END` engine-verified spec (2026-07-19)

**Closes sweep finding #29 — the last thinly-specified corner of the statement grammar.**

- **Verification first:** Java `GraphMath.executeNode`/`executeForEach`/`splitBlocks` read
  side-by-side with the Rust port (line-for-line parity), then a probe fixture
  (`tests/resources/graph/rust-foreach.json`) + permanent test
  `math_for_each_blocks_and_iteration` (`graph_runtime.rs`) pinned every behavior empirically:
  pre/each/post blocks around `BEGIN`/`END` (no `BEGIN` ⇒ the whole list loops — including any
  accumulator seeding), strictly sequential in-order iteration inside **one** node execution
  (no loop-guard interaction), lockstep parallel arrays (equal lengths enforced), scalar
  `for_each` entries bind once at resolution, an unresolvable LHS **removes** the model key, a
  taken `IF` jump breaks the loop and skips the post-block (and routes traversal), empty lists
  run zero iterations but keep pre/post.
- **New dialect truth surfaced by the probe:** `COMPUTE` yields doubles while `f:add`/… simple
  plugins are whole-number-only (Java parity; *"Cannot convert the object to a whole number"*)
  — numeric accumulators therefore stay inside `COMPUTE` (read the model key back into the
  expression); `f:add` remains right for integer counters. The documented worked example (line
  totals with a running sum, `total: 500.0`) is executed verbatim by the probe.
- **Docs:** new [for_each section](guides/knowledge-graph/command-reference.md#math-for-each)
  in the command grammar; a structured `for_each` object on the `graph.math` entry in
  `minigraph-commands.json`; skills-reference paragraph; `help graph-math.md` "Iterating
  lists" section (webapp bundle re-released — 124 webapp tests green).
- **Tests:** workspace **202** (the probe runs inside the orchestrating
  `graph_runtime_end_to_end` test), clippy 0, fmt clean. Rollup #29 → DONE in
  `docs/test-reports/AI-companion-test.md`.

## Increment 39 — numeric promotion for the simple-plugin arithmetic family (2026-07-19)

**Maintainer decision, prompted by increment 38's probe finding: the `f:` arithmetic plugins
were whole-number-only, so `f:add` could not consume a `COMPUTE` double (or any decimal API
value) — "it does not make sense to use a composable function to do simple calculation if a
simple-plugin can do the job."**

- **Rule (both ports, identical):** `promoteNumber`/`promote_number` now promotes whole numbers
  (and whole-number strings) to **long** and floating-point values (and decimal strings) to
  **double**. The result type is decided over **all** arguments before folding — order-independent:
  any floating argument promotes the whole computation to double; all-integral inputs keep exact
  64-bit arithmetic **including integer division**, so every previously-working call returns the
  identical result and only previously-erroring calls start working (strictly widening).
  Covers `add`/`subtract`/`multiply`/`div`/`mod` + `increment`/`decrement`; `gt`/`lt` compare
  exactly for whole pairs, as doubles otherwise. Divide-by-zero rejects `0` and `0.0`.
- **Rust:** `plugins_e8.rs` (`Number` enum + two-op `fold_numbers`); mixed-type cases added to
  `e8_plugins_match_java_semantics`; the `rust-foreach` probe gains the `f:add`-on-COMPUTE-doubles
  accumulator (`lsum: 500.0`) as the live regression — the exact composition that failed in
  increment 38. Workspace 202 tests / clippy 0 / fmt clean.
- **Java (upstream branch `feat/simple-plugin-number-promotion`):** `SimplePluginUtils`
  (`promoteNumber` → `Number`, new `reduceNumbers`), the seven arithmetic plugin classes,
  `GreaterThanOperator`/`LessThanOperator`; new `SimplePluginNumberPromotionTest`;
  event-script-engine 140 tests + playground engine 67 tests green.
- **Docs relaxed** (increment 38's "whole-number-only" caveats replaced by the promotion rule):
  `command-reference.md#math-for-each` (+ the `f:add` accumulator form now shown as equivalent),
  `minigraph-commands.json`, `skills-reference.md`, `help graph-math.md` (bundle re-released,
  124 webapp tests), event-script `syntax.md` plugin matrix + promotion note.
- **Documented boundary:** once a double enters, precision is IEEE-754 (integers exact to 2^53);
  the all-integral path stays exact 64-bit.
- **New `f:round(number[, decimal_places])` plugin (maintainer follow-up, same session):** the
  companion to the promotion — half-up rounding (ties away from zero) applied to the number's
  **shortest decimal representation** (Java `BigDecimal.valueOf`; the Rust port reproduces the
  same semantics on the shortest-repr string), so binary representation error never leaks into
  the rounding decision: `f:round(1.005, int(2))` → `1.01`, where a naive multiply-round-divide
  gives `1.0`. `decimal_places` optional (default 0, whole ≥ 0); whole-number inputs pass
  through unchanged. Registered in both engines (`RoundNumbers` + `plugin_round`), tested in
  both suites (Java 142, Rust mixed-type cases), documented in the syntax.md matrix, the KG
  grammar/catalog/help page.

## Increment 40 — join barrier counts only valid completions (2026-07-19)

**Backlog probe item #3 (Join + RESET interplay) — confirmed a LATENT BUG in both engines,
fixed identically in both ports.** The join barrier consults `skill_run` to decide whether an
upstream branch completed, but the mark meant "ran", not "completed": the traveler stamped it
even when the skill **failed** into its `exception=` route, and `RESET` cleared `node_seen` +
node state while leaving the stale completion mark. A fork whose failing branch retries could
fire the join prematurely off the stale mark — the assembled output **silently lost the
retrying branch's data** (empirically demonstrated: both engines' new probe test fails on the
old code with `expected: Peter, got: null`).

- **Fix (two complementary rules, identical in the traveler [dry-run] and the executor
  [deployed graphs] — the maintainer's parity requirement):**
  1. `skill_run` is marked **only when the skill did not fail** (no `{node}.status` +
     `{node}.error` pair) — closing the window between a failure and its handler's `RESET`;
  2. `reset_nodes` clears `skill_run` along with `node_seen` and node state — a deliberately
     reset branch stops satisfying the barrier until it re-executes successfully.
- **Probe:** `rust-join-retry.json` (Rust) / `unit-test-join-retry.json` (Java) — root forks
  into a paced branch B (100 ms) and a fetcher branch A that fails on the exception flag,
  pauses 300 ms, then recovers via `RESET` + retry; branch B reaches the join squarely inside
  the failed-but-not-reset window. Test `join_barrier_waits_for_a_retrying_branch`
  (`graph_runtime.rs`) / `joinBarrierWaitsForRetryingBranch` (`GraphTests`). Verified **red on
  old code, green on new** in both engines.
- **Java upstream:** branch `fix/join-barrier-retry-interplay` pushed (68-test module suite
  green); Rust workspace 202 tests / clippy 0 / fmt clean (manifest gate 28 graphs).
- **Docs:** `RESET` semantics (guard + completion mark + state) and the join's
  "success-only and current" completion rule across `command-reference.md`,
  `minigraph-commands.json`, `skills-reference.md`, `help graph-math.md`, `help graph-join.md`
  (webapp bundle re-released, 124 tests green).
- **Recorded observation → fixed same day as increment 41** (chained joins judged by
  recorded outcome).

## Increment 41 — chained join judges an upstream join by its recorded outcome (2026-07-19)

**The follow-on observation from increment 40, maintainer-directed — fixed in both ports.**
A join's own skill runs (and lands in `skill_run`) on every arriving branch, **including
evaluations that sink** — so a downstream join in a chained-join topology counted a sunk
upstream join as complete and fired prematurely, dropping the slow branch's data.

- **Fix:** `node_completed` / `nodeCompleted` judges a **join predecessor** by the outcome the
  join records in `node_seen` (`true` = fired) instead of the run mark. Regular skill nodes
  keep the success-only `skill_run` check (increment 40); skill-less nodes keep `node_seen`
  presence.
- **Probe:** `rust-join-chain.json` / `unit-test-join-chain.json` — `slow-pre` (200 ms) →
  `slow-x` and `fast-y` feed `j-one`; `j-one` chains into `j-two` alongside `pace-z` (100 ms).
  `fast-y` makes `j-one` evaluate-and-sink at ~1 ms; `pace-z` reaches `j-two` at ~100 ms.
  **Red on old code in both engines** (`expected: X, got: null`), green on new. The probe
  design itself surfaced a documentation-worthy subtlety: `DELAY:` pauses *inside* the math
  skill but its `MAPPING` writes state *before* the pause — so pacing a genuinely incomplete
  branch requires the delay and the write on separate nodes.
- **Gates:** Rust workspace 202 tests / clippy 0 / fmt clean (manifest gate 29 graphs); Java
  module suite **69 tests** green, branch **`fix/chained-join-outcome`** pushed (stacked on
  `fix/join-barrier-retry-interplay` — rebase onto main after PR #197 merges, per the #191
  auto-close lesson).
- **Docs:** the "multi-stage joins compose safely" clause added to `skills-reference.md`,
  `help graph-join.md`, and the JSON catalog's join entry (webapp bundle re-released).

## Increment 42 — discovery commands: `list graphs` / `list flows` (2026-07-20)

**Closes sweep finding #38 (tut-11) — the read-only discovery surface that makes
`extension=` delegation self-service, in both ports.**

- **Commands:** the `list` command grows two forms. `list graphs` enumerates the deployable
  graph models — the compiled registry **united** with the deployed location's `*.json` files
  (Rust: every resource root; Java: exploded classpath directories, with the compiled registry
  covering packaged-jar models) — each with its root node's `purpose`, so the listing reads as
  **living documentation of enterprise knowledge**. `list flows` enumerates the Event Script
  flows for `extension=flow://{flow-id}`. Both are read-only and available on the WS console
  and both companion endpoints.
- **Rust:** `list_graphs`/`list_flows`/`deployed_dirs`/`graph_purpose` in `commands.rs`;
  assertions in `tests/playground.rs`. Workspace 202 tests / clippy 0 / fmt clean.
- **Java:** mirrored in `GraphCommandService` (+ `CompiledGraphs`/`Flows` registries); tested
  via `/sync` in `CompanionSyncTest` (the agent-facing path); module suite **70 tests** green;
  branch **`feat/discovery-commands`** pushed for the upstream PR.
- **Docs:** grammar `#describe` section + discovery paragraph, JSON catalog entries, the AI
  agent guide's recipe step 1 (discover before delegating), `skills-reference.md#extension`
  pointer, `help list.md` (webapp bundle re-released, 124 tests green). Rollup #38 → DONE.
- **Browser-test refinements (maintainer, same session):** the `Flow` model now **retains the
  mandatory `flow.description`** (validated at compile, previously discarded) and `list flows`
  shows it; the graph compiler **enforces the discovery contract** — a manifest graph whose
  root node lacks a non-empty `purpose` is rejected (`rust-no-purpose` fixture proves it;
  `unit-test-1` gained a purpose in both repos); `help.md` overview + `help list.md` updated
  in both engines. Java suites: event-script **142**, playground **70**.

## Increment 43 — human docs site, phase 1 (2026-07-20)

**First increment of the human-documentation design (`draft-design-specs/human-docs.md` D-H1/D-H2;
realizes `ot-human-guides-backlog`).** The maintainer approved the toolchain by providing the
`uv` environment; remaining design questions ride on later phases.

- **Scaffold:** `mkdocs.yml` (Material, pinned via `docs-requirements.txt`) reusing the
  agent-memory recipe — tabs/sections/indexes navigation, def_list + admonitions + mermaid
  (superfences) + tabbed content + snippets, strict link validation; `docs/` is the docs tree
  with internal material excluded (`design/`, `INCREMENTS.md`, `AI-companion-test.md` — the test log moved to `docs/test-reports/` and joined the site nav on 2026-07-26) and the
  machine artifacts (`llms.txt`, the two JSON catalogs) kept out of nav; the engine-verified
  **AI docs surface under Reference as-is**; ADR ledger under Background.
- **Pages:** `docs/index.md` (the three layers with a mermaid overview, why-Rust, port-truth
  admonition convention) + `docs/getting-started.md` (build/test, all three example apps with
  **source-verified** endpoints and code — hello-world 8085 `/api/greeting/{user}` +
  `#[preload]` snippets from the real `main.rs`, hello-flow 8086, Playground 8100 with the
  new `list graphs`; configuration in one paragraph incl. the increment-37 renames).
- **CI:** `.github/workflows/docs.yml` — build-only `mkdocs build --strict` on docs changes
  (Pages deployment deferred until graduation); `site/` gitignored.
- Local build: `mkdocs build --strict` green on the venv (`uv venv /tmp/mkdocs-venv`).

## Increment 44 — human docs site, phase 2 (2026-07-20)

**Seven pages, all source-verified; the nav adopts the Java site's layer organization** —
each layer section carries its human pages AND its AI agent guide side by side (the
maintainer's "the repo is AI-enabled" navigation statement).

- **Foundations:** `guides/architecture.md` (actor lineage → three layers, one mermaid
  pipeline), `guides/methodology.md` (decoupling, zero-code default + escape hatches,
  human+AI co-authoring via `/sync`), `guides/observability.md` — the telemetry record and
  context-block log line are **verbatim from a live hello-world run** (matching
  trace/span ids prove the join-up).
- **Layer 1:** `guides/event-driven/{index, write-your-first-function, function-execution}.md`
  — typed/untyped authoring, `#[preload]` parameter reference as definition lists, worker
  pools/elastic queue/back-pressure, send/request/send_later/interceptors, per-call tracing.
- **Layer 2:** `guides/event-script/index.md` — orchestration-as-configuration + the real
  hello-flow walkthrough.
- **Divergence honesty (17 `!!! note "Rust port"` boxes):** no broadcast/multicast, no
  fork-n-join RPC, no execution strategies (one async model), no `round_trip` telemetry
  metric, task-local trace propagation (no per-request PostOffice rule), OTLP forwarder
  extension not ported, MsgPack only on the spill path, plus two engine truths the Java
  docs never state (`send_later` doesn't stamp the ambient trace; an interceptor failure
  still auto-routes to `reply_to`).
- Nav restructured: Foundations / Layer 1 / Layer 2 / Layer 3 (AI docs fill Layer 3 until
  phase 3). `mkdocs build --strict` green.

## Increment 45 — human docs site, phase 3 (2026-07-20)

**Twelve pages by three parallel writers, reviewed and integrated; the site now covers all
three layers plus a Reference tab.** `mkdocs build --strict` green across 19 nav pages.

- **Layer 3 human pages:** `knowledge-graph/{index, build-your-first-graph,
  playground-and-companion, composing-the-layers}.md` — the property-graph concepts folded
  into the overview; the Playground/companion page documents `/sync`, the read-only session
  rule, the live tee and discovery; **`composing-the-layers` closes sweep finding #9's
  dangling link** with the full delegation story (sub-graph, `flow://`, `graph.task`) and a
  mermaid composition diagram.
- **Layer 1/2 additions:** `rest-automation.md` (rest.yaml grammar entry-per-heading, the
  exact increment-36 content-type dispatch, deferral boxes derived from source) and
  `flow-schema-reference.md` (all 13 task fields the compiler actually parses).
- **The D-H2 showcase:** `configuration-reference.md` (31 keys **enumerated from source
  greps**, grouped by area, entry-per-heading — the direct fix for the Java site's
  overflowing table), `macros-reference.md` (8 macros + 2 stacked markers),
  `event-envelope-reference.md` (27 methods), `api-overview.md` (Platform 9 + PostOffice 10 +
  AppError), `reserved-names-and-headers.md` (routes/headers/node names, dev-gating noted).
- **Java-doc bugs found by source verification (upstream doc-fix candidates):** the Java
  flow-schema reference documents **`error.status`, but the engine key is `error.code`** in
  both implementations (a null mapping if followed); `error.stack` resolves null in this
  port; the Java timeout doc understates accepted units; the Java claim that missing
  content-length streams the body is not how either boundary path behaves here.
- Review fixes: the stale "Java upstream pending" discovery notes corrected to cite the
  merged [#199](https://github.com/Accenture/mercury-composable/pull/199).

## Increment 46 — human docs site, phase 4: COMPLETE (2026-07-20)

**The human-documentation backlog (`ot-human-guides-backlog`) is closed — the documentation
gate for the repo's graduation to `github.com/Accenture/mercury` is done.**

- **`background/port-scope.md`** — the public-facing scope statement: map-don't-mirror, fully
  ported / deliberately out (Kafka mesh, Spring, `graph.js`) / deferred-not-never, the
  upstream-contribution relationship (features that originated here and merged into the Java
  engine), the fidelity mechanisms, and the performance posture.
- **Polish:** Home's "Where to go next" now fans out to Architecture, the three layer
  overviews, port-scope; Getting Started's next steps point at the human walkthroughs first.
- **Final pass:** site-wide sweep clean (no TODOs, no stale repo URLs, no phantom paths);
  `mkdocs build --strict` green across **20 nav pages** (Home, Getting Started, 3
  Foundations, 5+5+7 layer pages, 6 references, 2 background).
- The site totals ~4,600 lines of new human documentation across phases 1–4, every code
  sample and configuration key verified against this repository's source, with ~40
  `!!! note "Rust port"` divergence boxes — no silent divergence anywhere.

## Increment 47 — `describe graph {graph-id}`: the deployed-model contract view (2026-07-20)

**Closes discovery-drive findings #53 and #54 — self-service delegation is now complete.**

- **#53:** the new read-only **`describe graph {graph-id}`** shows a deployed model's
  **contract view**: purpose, node/connection counts, and the `input.*` / `output.*` data
  surface derived by scanning the model's own node properties (mapping entries, plugin args,
  statement substitutions). An agent wires `extension=` delegation `input[]`/`output[]` from
  it — no out-of-band brief, no trial execution. Plain `describe graph` still describes the
  draft; the `list graphs` footer advertises the new form.
- **#54:** tutorial-3 and tutorial-5 carried identical purposes, defeating purpose-based
  discovery — now differentiated in BOTH repos (single fetch-by-id vs parallel fan-out
  composition); the tutorial-3 help transcript synced.
- **Rust:** `describe_deployed_graph`/`deployed_model_json`/`model_data_surface`/
  `collect_path_tokens` in `commands.rs`; `playground.rs` assertions (contract view +
  not-found). Workspace 202 tests / clippy 0 / fmt clean; webapp bundle re-released.
- **Java:** mirrored in `GraphCommandService` (+ `deployedModel` shared with `graphPurpose`);
  `/sync` coverage in `CompanionSyncTest`; module suite **70 tests** green; branch
  **`feat/describe-deployed-graph`** pushed for the upstream PR.
- **Docs:** grammar `#describe` + discovery paragraph, catalog entry, `help describe.md` +
  `help list.md`, the AI agent guide's recipe (discover → **contract** → delegate). Rollups
  #53/#54 → DONE.

## Increment 48 — outbound HTTPS for the async HTTP client (2026-07-20)

**Maintainer requirement: systems of record in the field require HTTPS** for outbound calls
by `async.http.request` — directly or via MiniGraph's API Fetcher (which rides the same
route and already passed `https://` Provider URLs through). Java has supported this from the
start (Reactor-Netty `secure()` + `InsecureTrustManagerFactory` escape hatch), so this is
**Rust-only parity work** that closes the module's documented `https` deferral.

- **TLS stack:** [rustls](https://github.com/rustls/rustls) via `tokio-rustls` (`ring`
  provider — no native cmake/asm toolchain) + `rustls-native-certs`. Strict mode verifies
  against the **OS certificate store** (the JDK-default-truststore analog — corporate CAs
  honored); client configs are built once per mode and cached.
- **`trust_all_cert` parity** on `AsyncHttpRequest`: parsed from the map, fluent
  `set_trust_all_cert`, emitted alongside `host` in `to_value` (Java `toMap` shape). The
  trust-all verifier skips chain validation only — handshake signatures still verify —
  mirroring Java's `InsecureTrustManagerFactory` semantics for self-signed endpoints.
- **`validate_url`** accepts `https` (default port 443); the host header omits the scheme's
  default port (80/443). TLS failures surface **in-band** (500 `TLS handshake failed …`),
  like every other client error.
- **Tests** (`tests/http_client_tls.rs`, no external network): a local rustls server with an
  `rcgen` self-signed cert proves both modes — `trust_all_cert` → 200 + decoded JSON body;
  strict → in-band certificate rejection; plus `to_value` round-trip and protocol-rejection
  cases. Workspace **206 tests** / clippy 0 / fmt clean.
- **Docs:** `actuators-and-http-client.md` target-host section rewritten (HTTPS + the
  trust-all caveat); module doc deferral note replaced. The REST-automation *server-side*
  HTTP(S) relay (`rest.yaml` URL services) remains deferred — unrelated to this client-side
  support.

## Increment 49 — `/sync` contract gaps: findings #62–#63 (2026-07-20, BOTH ports)

Both gaps were found by the HTTPS drive's **orchestrator pre-flight** (not the fresh agent —
LLM pacing masked them through the whole sweep); both are shared engine behavior, fixed with
the identical design in both ports (like #40).

- **#62 — silent identical-command dedup vs the `/sync` contract:** the 1-second dedup guard
  (a WS double-submit protection; `is_duplicate` / `cachedMessage`) silently swallowed a
  repeated identical command from the synchronous companion endpoint — `ok:true` with EMPTY
  output, violating the documented envelope (echo always present). Fix: `/sync` marks its
  singleton dispatch **`direct`** (an RPC caller is not a flaky WS client) and the guard
  does not apply; the WS path keeps the guard unchanged. Rust: `rest.rs` +
  `commands.rs`; Java: `PostCompanionCommandSync` + `GraphCommandService` (+ the shared
  `DIRECT` constant).
- **#63 — `Syntax:` usage hint classified `ok:true`:** a malformed command (e.g.
  `connect a to b with type x`) answers with a usage hint and does nothing — the mirror
  image of #40's false-negative. Fix: `Syntax:` classifies as the error line → `ok:false`
  with the hint in-band. Safe: no help page starts a line with `Syntax:` (verified), so no
  inverse false-positive.
- **Tests:** Rust `companion_sync_contract_gaps_closed` in `graph_runtime.rs` —
  **red/green-verified** (on old code the second repeat returned the empty envelope
  verbatim); asserts repeats execute, usage → `ok:false`, and the **WS-path guard still
  drops a duplicate** (via the 1-instance singleton for a deterministic pair). Java mirror
  `companionSyncContractGapsClosed` in `CompanionSyncTest` (the same guard case initially
  raced through the 50-instance `graph.command.service` route — dispatched via the
  singleton instead). Rust workspace **206 tests** / clippy 0 / fmt; Java module **71
  tests** green; branch **`fix/companion-sync-contract-gaps`** pushed for the upstream PR.
- **Docs:** the sync-envelope contract now states both rules (agent guide bullets +
  `sync_envelope` notes in the catalog); rollups #62/#63 → DONE.

## Increment 50 — parity remediation 1: REST response headers (2026-07-21)

First increment of the maintainer-approved parity-remediation program (the verified
third-party correctness assessment; thread `ot-parity-remediation`). The **Critical**
finding: the REST boundary dropped every header a function set on its response
`EventEnvelope`, so redirects (`Location`), cookies, and custom content types never
reached the HTTP client — Java's `AsyncHttpResponse.updateHeaders` copies them all.

- **REST boundary** (`automation/server.rs`): response-envelope headers now map to HTTP
  exactly as in Java — `content-type` overrides the body-derived type (lowercased,
  skipped for HEAD); `set-cookie` splits on the `|` separator into one header line per
  cookie (`SimpleHttpUtility.setCookies`); `x-stream-id` (with the `stream.*.in` shape) +
  `x-ttl` are recognized as the response-streaming contract and withheld from the wire
  (streaming is a documented D10 deferral); everything else joins the response header map,
  which the rest.yaml response transform then filters (Java `filterHeaders` — content-type
  and cookies bypass it, as in Java). HEAD responses carry headers but no body.
- **Envelope header model** (`envelope.rs`, Java `EventEnvelope` parity): `header()` falls
  back to a case-insensitive scan; `set_header()` filters CR/LF from values (the
  header-injection guard).
- **Tests:** `function_response_headers_survive_the_rest_boundary` +
  `head_response_carries_headers_but_no_body` (raw-socket reads so repeated `Set-Cookie`
  lines stay visible) in `rest_automation.rs`; envelope unit tests in `event_bus.rs`.
  Workspace 213 tests / clippy 0 / fmt clean.
- Remaining header-model item (tracked in the thread): Java derives a fallback response
  content type from the request `Accept` header (`updateContentType`) and renders the body
  per that negotiation — the Rust port still derives from the body shape alone.

## Increment 51 — parity remediation 2: trace continuity (2026-07-21)

Second increment of the parity-remediation program — the telemetry half of the
maintainer's functional-integrity concern. Three verified findings fixed, each mirrored
against the Java source (`WorkerHandler` + `PostOffice.touch()`):

- **F3 (High) — zero-traced routes no longer break the trace chain.** Java gates only
  `startTracing` + `sendTracingInfo` on the tracing flag; the reply and nested calls carry
  the incoming trace unconditionally. The Rust worker now keeps the trace bracket on a
  zero-traced hop (marked `TraceState.zero_traced`): the trace id/path flow to the reply
  and to nested calls, while the hop emits **no telemetry** and mints **no span** into the
  chain (Java: no `TraceInfo` exists, so `touch()` stamps no span). Deliberate log-only
  divergence documented in the design doc: the hop's own JSON log lines resolve trace
  tokens.
- **F7 (Medium) — `send_later` captures context at scheduling time.** Java `sendLater`
  wraps the event in `touch()` before the timer; the Rust spawned timer task inherits no
  task-local bracket, so the capture now happens before the spawn.
- **F8 (Medium) — an explicit trace identity survives the ambient bracket.**
  `apply_current_trace` is now the exact mirror of Java `touch()`: trace id and path fill
  independently, only-if-absent; the span id stays unconditional (both ports overwrite it).
  The doc comment that wrongly claimed "Java parity" for overwrite semantics is corrected
  (no-silent-divergence meta-fix).
- **Tests:** 3 new in `telemetry.rs` — `zero_traced_route_preserves_trace_continuity`
  (reply + nested trace, no span from the hop, exactly one dataset),
  `scheduled_send_captures_context_at_schedule_time`,
  `explicit_trace_identity_survives_ambient_bracket` — **red/green-verified** (all three
  fail on the pre-fix source). `annotations.rs` updated to the corrected contract (the
  bracket exists but is telemetry-suppressed). Workspace 216 tests / clippy 0 / fmt.

## Increment 52 — parity remediation 3: Event Script safety (2026-07-21)

Third increment of the parity-remediation program — the two Event Script safety findings:

- **F4 (High) — the `max.model.array.size` cap is enforced.** A dynamically resolved RHS
  array index (`[model.x]`) above the configured ceiling (default 1000, read once like
  Java's `TaskExecutor` constructor) now fails the mapping with Java's exact message
  ("Cannot set RHS to index > N that exceeds max 1000 - ...") instead of allocating an
  arbitrarily large state-machine array; cap check before the negative check, as in
  `resolveModelIndex`. Literal numeric indices stay uncapped in both engines. **The
  repo's own docs contradicted each other** (syntax.md claimed the limit existed;
  configuration-reference.md listed the key as not read) — configuration-reference.md now
  documents the key as read, with a port note.
- **F18 (Medium) — flow launches require a `body`.** `FlowExecutor::launch`/`request`
  enforce Java's precondition: a dataset without a top-level `body` key is rejected with
  "Missing body in dataset" (400) before any dispatch, so a malformed dataset never
  starts a flow or executes side effects (non-map datasets included).
- **Tests:** the `dynamic-index-cap` fixture (over-cap rejected via the exception handler,
  in-range index passes) in the e2e scenario suite + `flow_launch_requires_a_body_in_the_dataset`
  (request/launch/non-map) — **red/green-verified** (both fail on the pre-fix source);
  the compiler's loaded-flow-set assertion extended. Workspace 217 tests / clippy 0 / fmt.

## Increment 53 — parity remediation 4: date/time plugins (2026-07-21)

Fourth increment of the parity-remediation program (finding F5, High). The Java-pattern →
chrono converter was a six-token literal replace — everything beyond
`yyyy/MM/dd/HH/mm/ss` passed through as garbage chrono directives — and `f:dateTime`
silently discarded its zone argument.

- **A real pattern tokenizer** (`java_pattern_to_chrono`, now `Result`): repeated pattern
  letters mapped to their chrono equivalents — years (`yy`/`yyyy`/`u`), months incl.
  names (`M`–`MMMM`), weekdays (`E`–`EEEE`), 12/24-hour clocks (`h`/`H`), AM/PM (`a`),
  `SSS` milliseconds, `'quoted literals'` with `''` escapes, `X`/`XXX`/`Z` offsets,
  format-only `z` zone names — and an **explicit error** for unsupported letters instead
  of silently wrong output. Micro-divergences documented at the converter (minute-less
  `X` renders `+0530`; `XXX` at UTC renders `+00:00`, not `Z`).
- **`f:dateTime` zone argument** (Java `DateGenerator`: `ZonedDateTime.now(zone)`): the
  optional second argument now selects the zone via chrono-tz (`ZoneId.of` analog;
  unknown zone → error, as Java throws). The no-arg form emits Java's `ISO_DATE_TIME`
  shape incl. the `[zone-id]` suffix (system zone via iana-time-zone — the
  `ZoneId.systemDefault()` analog). New deps: `chrono-tz 0.10`, `iana-time-zone 0.1`.
- **`parseDate`/`parseDateTime`** ride the same converter — AM/PM, millis, and quoted
  literals in parse patterns now work.
- **Tests:** `date_time_patterns_and_zone_match_java_semantics` — converter mappings +
  loud unsupported-letter failure, deterministic zone assertions (`XXX` @ UTC/Kolkata),
  invalid-zone error, no-arg shape, AM/PM + millis parse round-trips against
  locally-computed epochs. Workspace 218 tests / clippy 0 / fmt. syntax.md documents the
  pattern/zone forms (upstream doc candidate: Java's page is equally terse).

## Increment 54 — parity remediation 5: the fetcher cache key (2026-07-21)

Fifth increment of the parity-remediation program — the last High (finding F6). The
knowledge-graph fetcher cached provider responses keyed on the WHOLE staged fetch map
(everything the fetcher's own `input` mapping staged), while Java keys on the
dictionary-scoped namespace `{node}.dd.{alias}.*` — dictionary-declared inputs only.
Since the Rust key was a strict superset, Rust could only miss where Java hits: two
fetches with identical declared inputs but different fetcher-level staging re-fired the
provider call Java reuses — including side-effecting POSTs.

- **Fix** (`fetcher.rs`, single-request path — `for_each` has no cache in either
  engine): the cache lookup/store key is now the dd-namespace map read back from the
  state machine after `fill_dictionary_api_parameters`, mirroring Java
  `makeRegularHttpCall` exactly (a no-input dictionary keys on the empty map, as in
  Java). The provider-call log line and the `parameters` trace annotation now report
  the dictionary-scoped keys, matching Java's output. The now-unused whole-map
  conversion helper was removed.
- **Test:** `fetcher_cache_key_uses_dictionary_declared_inputs_only` — a
  call-counting mock provider (`mock.cache.counter`) behind the new `rust-cache-key`
  fixture: two sequential fetchers stage different undeclared `extra` parameters while
  their dictionaries declare the same `person_id`. **Red/green-verified**: pre-fix code
  makes 2 provider calls, fixed code makes 1 and both fetches surface the same cached
  response. (The assessment recommended exactly this call-counting regression in each
  repository — the Java repo can adopt the same fixture.) Workspace 218 tests /
  clippy 0 / fmt.

## Increment 55 — parity remediation 6: registration + configuration semantics (2026-07-21)

Sixth increment of the parity-remediation program — three Medium findings (F10/F11/F13):

- **F10 — registration semantics** (`platform.rs`): re-registering an existing route now
  RELOADS it exactly like Java `Platform.register` — warn "Reloading", release the old
  service, register the new one (previously rejected with "already exists"); the worker
  count clamps to `1..=1000` like `ServiceDef.setConcurrency` (zero → 1, excess capped —
  previously zero was a 400 and there was no ceiling). The lifecycle's repeat-execution
  no-op is Atomic-guarded, unaffected.
- **F11 — config resolver false cycles** (`config_reader.rs`): the `${...}` loop guard is
  now a true resolution CHAIN (push, resolve, pop) — the Java per-segment equivalent — so
  `x: "${a} ${a}"` and diamond references resolve fully instead of blanking the repeat
  with a spurious "Config loop" warning. Genuine `a→b→a` cycles still resolve to empty
  with the warning (existing test unchanged).
- **F13 — `.properties` full syntax** (`config_reader.rs`): the loader now implements
  `java.util.Properties.load` — `=`/`:`/whitespace separators, backslash line
  continuations (odd-backslash rule), `\t`/`\n`/`\r`/`\f`/`\uXXXX`/`\x` escapes in
  keys and values, malformed `\u` errors like Java, and the value's trailing whitespace
  preserved (previously only trimmed `key=value` parsed; other separators were silently
  dropped).
- **Tests (red/green-verified — all fail on the pre-fix source):** the registration test
  reworked to the Java contract (replacement function serves, clamp 0→1 and 5000→1000);
  `repeated_references_are_not_false_cycles` (+ new fixture keys);
  `properties_syntax_matches_java_util_properties` (+ `props-syntax.properties` fixture
  covering every syntax form). Workspace 220 tests / clippy 0 / fmt.

## Increment 56 — parity remediation 7: REST routing + request/response model (2026-07-21)

Seventh increment of the parity-remediation program (finding F14, all sub-claims, plus the
Accept-negotiation sub-item queued at increment 50):

- **Wildcard grammar** (`routing.rs`): the full Java `RoutingEntry` rules — mid-path `*`
  (one segment), `foo*` segment prefixes, and open-ended trailing wildcards that let the
  URL run longer but never shorter (the Rust-only empty-remainder match is gone:
  `/api/files/*` no longer matches `/api/files`).
- **405 + OPTIONS** (`server.rs`): a known path under a wrong method answers 405 "Method
  not allowed" (Java's getSimilarRoute marker), and OPTIONS without a CORS block (or with
  empty options) is 405, never a bare 204.
- **Request model**: repeated query parameters keep every value (one → string, more →
  list, Java `params.getAll`); the cookie header becomes a parsed `cookies` map and is
  withheld from the request headers; the raw query string rides Java's top-level `query`
  key; `https` derives from `x-forwarded-proto` (was hardcoded false); the trace path
  carries the query string.
- **Response negotiation** (Java `updateContentType` + `handleMapContent`): without a
  function-set content type, the fallback comes from the Accept header — html →
  text/html with map/list bodies HTML-wrapped, json or `*/*` → application/json (even for
  text bodies — the Java quirk), NO Accept → no content-type header at all, else
  text/plain; an xml Accept negotiates JSON (the port's XML deferral, never claiming xml
  on the wire). The actuator endpoints now set explicit envelope content types exactly
  like Java `ActuatorServices` (they were riding the body-shape fallback).
- **Tests (red/green-verified):** `request_model_matches_java_keys`,
  `wildcard_grammar_matches_java`, `known_path_wrong_method_is_405`,
  `response_content_negotiation_matches_java`, the trace-path query assertion, and the
  existing suite updated to send explicit Accept headers (real clients do). Workspace 224
  tests / clippy 0 / fmt.

## Increment 57 — parity remediation 8: the remaining mappings (2026-07-21)

Eighth and FINAL code increment of the parity-remediation program — the seven remaining
Medium/Low findings, each an exact Java mirror:

- **F17** (`mlm.rs`): `append_index` recurses like Java `appendIndex`, so nested append
  markers (`model.rows[].items[]`) expand fully instead of failing the mapping.
- **F19** (`conversions.rs`): a LIST converts to text/binary as Java `List.toString()`
  (`[a, 2, null]`, nested maps `{k=v}`) — the `String.valueOf` fall-through; maps stay
  JSON. The doc comment and code now agree (meta-fix).
- **F20** (`conversions.rs` + `plugins.rs`): string length and substring indexes are
  UTF-16 code units (Java `String.length`/`substring`) — an emoji counts 2. Documented
  micro-divergence: an index splitting a surrogate pair yields U+FFFD (Java keeps the
  unpaired surrogate, which Rust strings cannot represent).
- **F21** (`manager.rs`): every launch failure replies **500** like Java
  `EventScriptManager` (the client-side `FlowExecutor` preconditions stay 400, as in
  Java where they throw to the caller). The false "Java parity" comment corrected.
- **F22** (`commands.rs`): the session-command guard is case-SENSITIVE like Java
  (`startsWith("session")`); a capitalized `Session ...` falls through to
  forward/dedup, and the downstream keyword dispatch stays case-insensitive (already
  matching Java).
- **F23** (`math/evaluator.rs`): a concatenated negative zero renders `"0"` (Java's
  `numberToString` goes through BigDecimal, which has no signed zero); the direct
  display view keeps `"-0.0"` — exactly Java `Double.toString`. Both surfaces mirrored.
- **F24** (`fetcher.rs`): `HostUri` splits at Java's `lastIndexOf(path)` on the
  bracket-sanitized URL, quirks included (a path recurring verbatim in the query splits
  at the LAST occurrence); the java.net.URI path derivation is reproduced. The non-http
  scheme guard stays (Java merely fails later); the doc comment now states the exact
  contract (meta-fix).
- **Tests:** nested-append, List.toString + UTF-16 length, UTF-16 substring (emoji),
  unknown-flow 500 (red/green), negative-zero both surfaces (red/green), HostUri quirk
  suite (red/green). Workspace 230 tests / clippy 0 / fmt.

With this increment, all 8 remediation items are DONE — every CONFIRMED finding from the
verified assessment is fixed. The one open remnant is the F2 null-on-spill documentation
decision (maintainer call: document the load-dependent consequence, or normalize).

## Increment 58 — F2 resolution: deterministic null transport (2026-07-21)

The last open remnant of the parity-remediation program. F2 was verified INTENTIONAL (the
no-serialization fast path is a documented deliberate divergence) but its observable
consequence was stated nowhere: with `serializer.null.transport=false`, a `Nil` map entry
survived the in-process fast path yet was stripped whenever back-pressure spilled the
event through the elastic queue — consumer-visible semantics varied with load. **The
maintainer chose normalization over documentation.**

- **Fix** (`platform.rs`): `normalize_null_transport` strips `Nil` map entries explicitly
  at `deliver()` (every initial hop: normal routes, reserved direct routes, RPC inboxes)
  and on the worker auto-reply — predicate-guarded by the allocation-free
  `has_nil_map_entry`, so a body without nulls pays one read-only walk. The
  no-serialization performance divergence itself stays; only the null semantics are now
  deterministic and Java-identical (Java serializes every hop, so its strip was always
  deterministic).
- **Ripple, itself Java-faithful:** the HTTP boundary's `body: null` key (form-encoded
  requests) is now stripped on the bus hop — exactly what Java's wire does
  (`MsgPack.packMap` drops it, and `AsyncHttpRequest.getBody()` reads absent-as-null, so
  the two are indistinguishable in Java). The body-dispatch test updated accordingly.
- **Test:** `null_map_entries_strip_deterministically_on_the_fast_path` —
  **red/green-verified on a WARMED route** (the first red attempt raced worker startup
  into the spill path and passed on pre-fix code: a live demonstration of the very
  nondeterminism this increment removes). Workspace 231 tests / clippy 0 / fmt.

**The parity-remediation program is COMPLETE: all 8 items plus the F2 decision.**

## Increment 59 — Event over HTTP phase 2 / 1: wire-format conformance (2026-07-21)

First increment of the cross-language **Event over HTTP** feature (phase-2 handoff from the
Java session; Java reference PR #212). The Java engine adopted a named-key **standard**
wire format that matches this port's existing `rmp_serde::to_vec_named` output — resolving
design decision D4's "revisit if interop is ever required" clause in the port's favor.

- **Envelope conformance** (`envelope.rs`): `body` now decodes absent-as-Nil
  (`serde(default)`) — Java omits an unset body, and previously such an envelope FAILED
  to deserialize; a `round_trip: Option<f32>` field joins the struct (Java `roundTrip`;
  the full-metadata golden vector expects it) with a builder + getter; unset optional
  fields are now OMITTED on the wire (`skip_serializing_if`) per the spec's encoder
  guidance ("id and headers always; everything else only when set") — decoders treat
  absent and nil identically, so both directions stay compatible with older Rust wire.
- **Golden vectors** copied VERBATIM from the Java repo
  (`tests/resources/envelope-vectors/vectors.json`): five standard vectors decode and
  round-trip semantically (unicode CJK/Greek, a beyond-f64 integer surviving exactly,
  f32 timings, ISO timestamp, portable-error shape); the compact (legacy) vector is
  deliberately skipped — v1 accepts the standard format only, per the handoff decision.
  A second test locks the encoder contract (a fresh envelope encodes as exactly
  id + headers) and the absent-body decode rule.
- **Review findings sent back to the Java session:** the vectors never exercise
  `span_id` (cross-language trace parenting rides on it — coverage gap), and
  `round_trip`'s presence in a vector makes it conformance-required, not optional.
- **Next in this thread:** private-function registration (maintainer directive: BOTH Java
  paths — a `#[preload]` attribute for the declarative form and a programmatic
  `register_private` API), then the `/api/event` service + client and the live
  cross-language interop pairing.

## Increment 60 — Event over HTTP phase 2 / 2: private functions (2026-07-21)

The security gate before `/api/event` ships — Java's private-function concept, ported on
BOTH declaration paths per the maintainer's directive:

- **Declarative** (`platform-macros`): `#[preload]` gains `is_private` — and mirrors
  Java's crucial default: `@PreLoad` functions are **private by default**
  (`isPrivate() default true`); `is_private = false` opts into public visibility. Every
  existing `#[preload]` function (engine internals included) therefore becomes private
  with no per-site changes — exactly the Java posture, and behavior-neutral today since
  only the `/api/event` boundary (increment 3) consumes the flag.
- **Programmatic** (`platform.rs`): `register_private(route, function, instances)`
  (Java `registerPrivate`); plain `register(...)` stays public (Java parity).
  `is_private(route) -> Option<bool>` is the query surface the `/api/event` 403 gate
  will use (Java `ServiceDef.isPrivateFunction`).
- **Engine internals registered private** like Java's `EssentialServiceLoader` +
  `WsRequestHandler`: `distributed.tracing`, the four actuators, `no.op`,
  `async.http.request`, and the per-connection websocket routes.
- **Tests** (`annotations.rs`): preload default-private, `is_private = false` opt-out,
  `register` = public / `register_private` = private, unregistered → `None`, and the
  engine internals' private status. Docs: macros-reference + the event-driven AI guide
  gain the attribute row (and macros-reference's stale "duplicate route fails at
  startup" claim corrected to the increment-55 reload semantics). Workspace 233 tests /
  clippy 0 / fmt.

## Increment 61 — Event over HTTP phase 2 / 3: the /api/event service + client (2026-07-21)

The feature comes together — Java `EventApiService` + the `EventEmitter` event-over-http
client, ported (`automation/event_api.rs`):

- **Service** (`POST /api/event`, registered PRIVATE, in the default rest.yaml via
  `merge_default_endpoints` — the maintainer's directive): decodes the posted standard
  envelope, enforces the visibility boundary (**403** for a private target — a remote
  caller can never reach engine internals or an unpublished function), and dispatches —
  async (`x-async: true`) is drop-n-forget with a 202 ack, otherwise RPC up to `x-ttl` ms
  mirroring the target's reply. 404 (unknown route), 400 (missing `to`), 408 (RPC
  timeout), and a clear 400 for a legacy compact envelope (v1 is standard-only). Every
  response body is itself a serialized envelope, so the caller reads success and failure
  the same way.
- **Client** (`event_over_http`): POSTs a serialized envelope to a peer, returns the reply
  (or the 202 ack for async). Trace context propagates via `x-trace-id` + W3C
  `traceparent`, so a trace continues across the boundary and the remote spans parent onto
  the caller's — one distributed trace across instances and languages.
- **Test** (`event_over_http.rs`): a real HTTP round trip through `/api/event` —
  RPC (status/headers/body + trace crossing), 403 private, 404, async 202 ack, compact
  rejection, the service rejecting ITSELF as a target, and the `event_over_http` client
  round-tripped against the same server (a local stand-in for the cross-language pairing).
- **Docs:** new `event-over-http.md` guide (nav under Layer 1); two now-stale port notes
  corrected (actuators + rest-automation had said `/api/event` was unported). Workspace
  235 tests / clippy 0 / fmt; docs strict-build green.
- **Next: the live cross-language interop pairing with the Java session** — composable-example
  (:8100) / lambda-example (:8085) both directions, RPC + async, 404/403/408 + trace
  continuity (the Java session offered to pair). The interop target must be
  `is_private = false`.

## Increment 62 — Declarative Event over HTTP + the D2 timeout fix (2026-07-22)

Zero code at the user-application level for Event over HTTP (the maintainer's ask): the
Java `yaml.event.over.http` behavior, ported.

- **Config** (`yaml.event.over.http`, default `classpath:/event-over-http.yaml`; absent
  file = feature off): `event.http[]` entries map a route to a peer's `/api/event` URL
  plus optional per-target security headers; `${...}` references resolve at load; invalid
  routes/targets are logged and skipped (Java `EventEmitter.loadHttpRoutes`). The map
  loads once on first use (Java loads in its `EventEmitter` singleton constructor — this
  port has no such singleton).
- **Transparent forwarding** (Java send/asyncRequest/eRequest hooks): a `PostOffice`
  `request` to a mapped route forwards as an Event-over-HTTP RPC and returns the peer's
  reply; a `send` with `reply_to` runs the callback dance (reply address withheld from
  the wire, peer response delivered to it locally with from/trace/cid restored); a plain
  `send` is drop-n-forget expecting the 202 ack. The `x-event-api` marker header is the
  recursion guard — a forwarded event is never re-forwarded. `send_later` delivers
  through `send`, so scheduled events honor the map too. The internal HTTP-client RPC leg
  uses a new hook-free `request_direct` (defense-in-depth: the forward machinery never
  consults the registry itself, and the async fn type stays non-recursive).
- **D2 fix (Eric-authorized, from the live cross-language interop drive):**
  `AsyncHttpRequest::timeout_seconds()` now rounds a fractional-second x-ttl UP (Java
  `getTimeoutSeconds` ceiling parity; was floor — a 1500ms ttl became a 1s read timeout),
  the response-timeout site adds 1s wire-level grace (Java `AsyncHttpClient` parity), and
  `event_over_http` gives its local wait a 100ms grace over the remote TTL — so a peer
  spending its whole TTL replies in-band (its 408 envelope wins the race, never loses).
- **Tests:** `event_http_declarative.rs` (Java `EventHttpTest.configTest` +
  `declarativeEventOverHttpTest` twins — config load incl. `@instance` stripping, then a
  real `/api/event` round trip where user code with zero http-awareness saves and reads
  a value on the "remote" instance, callback + request paths);
  `remote_timeout_arrives_in_band` in `event_over_http.rs` (Java
  `EventHttpTest.remoteTimeoutArrivesInBand` twin — sleepy target + short ttl must yield
  the REMOTE in-band 408, not a local client error). Workspace 237 / clippy 0 / fmt.
- **Docs:** `event-over-http.md` gains "Event over HTTP by configuration";
  `configuration-reference.md` adds `yaml.event.over.http` (removed from the absent-keys
  note). The D2 fix was verified live in the cross-language interop matrix (case 6: the
  Java peer's in-band 408 now arrives through this port's client).

## Increment 63 — Java-parity batch before the 4.10 line (2026-07-23)

Six maintainer-requested feature-gap fixes so both engines enter the next release in
lock-step (Java references: mercury-composable commits `9f9050e1` log-context default-on,
`04e5618f` RPC span lineage, `ca3fb4a7`/`ffb45ff1` interop demo pair).

- **`#[preload]` route aliases**: `route = "hello.world, hello.declarative"` registers
  the SAME function object under every comma-separated name with the same instance count
  and visibility (Java `AppStarter` splits `@PreLoad.route` and registers one instance
  for all names). The macro validates the list at compile time — an empty segment is a
  compile error; route-name shape stays a startup check as before.
- **Application log context ON by default** (Java `LogContextConfig.loadConfigFile`
  order): the `app.log.context` switch (default `true`) → the application's own
  `app-log-context.yaml` (replaces the template entirely) → the built-in
  `default-log-context.yaml` carrying the standard seven-token trace context. The
  built-in ships under a DISTINCT file name embedded via `include_str!` — the Rust
  mirror of Java's same-named-resource-shadowing defense (`ConfigReader::from_yaml_text`
  added for embedded templates). json/compact formats only; `text` unaffected.
- **Caller-side RPC `round_trip` telemetry record — exactly one record per span** (Java
  `InboxBase.recordTrace` — this port previously emitted NO record on RPC completion, a
  wider gap than the Java bug): `PostOffice::request_direct` now records a traced RPC's
  completion to `distributed.tracing`, and the worker **suppresses its own record** for
  an RPC-served execution whose reply reached the caller (the Java
  `WorkerHandler.sendTracingInfo` gate `journaled || rpc == null || notDelivered`;
  journaling not ported — the RPC marker in this port is an `inbox.` reply address, and
  `inbox::deliver` now reports delivery). Callback-style dispatch (a route `reply_to`,
  e.g. Event Script tasks) keeps self-recording. **Span lineage** per the Java fixes
  (04e5618f + 140640d8): `parent_span_id` = the caller's span from the outbound request,
  unconditional; `span_id` = the callee's span from the reply, adopted **only from a
  direct responder** (`span_id_from_responder`: the reply's `from` equals the requested
  route) — a relayed reply (flow answering on behalf of the adapter route) keeps the
  parent but omits the span it does not own. **Annotations now ride the reply envelope**
  (new wire-compatible `annotations` field, also crossing Event-over-HTTP): the worker
  attaches the function's `annotate_trace` values to its response and the caller folds
  them into the span's single record, then strips them (Java
  applyTraceContext/saveResponse). The programmatic `event_over_http` client stamps the
  calling function's trace context (incl. its span) onto the wire envelope
  (`apply_current_trace`, Java touch parity) so remote functions parent onto the
  caller's span in BOTH patterns. Gated like Java: traced events only,
  `skip.rpc.tracing` honored (shared helper with the worker's zero-trace resolution).
  The reply envelope carries `set_round_trip` (Java `saveResponse` parity). Companion
  fix: a zero-traced hop clears a nested reply's span id from its response instead of
  leaking it (Java rebuilds the response envelope, so its reply never carries one).
  Regressions: `rpc_telemetry_carries_span_lineage` (the Java
  `PostOfficeTest.rpcTelemetryCarriesSpanLineage` twin),
  `relayed_reply_does_not_donate_its_span_to_the_rpc_record` (the Java
  `SpanPropagationTest` unique-span invariant), + rewritten lineage/zero-trace tests
  asserting one-record-per-span. Live two-app acceptance drive (hello-flow →
  hello-world, both patterns) verified at span level: no duplicate spans, no foreign
  span ids on round_trip records, callee records parent onto the caller's task span in
  both patterns.
- **Event-over-HTTP demo endpoints in hello-flow** (now port **8100**, the structural
  parallel of the Java composable-example): `/api/event/http/demo` (declarative — flow
  task = the foreign alias route `hello.declarative` via `event-over-http.yaml` +
  `peer.demo.host`/`peer.demo.port`) and `/api/event/http/programmatic` (flow task
  `v1.event.over.http.rpc` passes the peer's `/api/event` URL directly to
  `event_over_http`). Callee = the hello-world echo, now registered as
  `hello.world, hello.declarative` — drop-in interchangeable with the Java
  lambda-example (same port 8085, same routes): the cross-language demo needs zero
  config changes. Loopback e2e test (`examples/hello-flow/tests/event_over_http_demo.rs`,
  the Java `EventOverHttpDemoTest` twin): peer.demo.* points back at the test server, so
  both patterns cross a REAL HTTP hop onto mock public echoes in-process.
- **Docs:** observability + configuration-reference (log context default-on,
  `app.log.context`), macros-reference + event-driven AI guide (alias syntax),
  event-over-http.md (zero-code demo walk-through, the programmatic twin, cross-language
  interop section — structurally mirrors the Java guide), hello-flow/hello-world READMEs,
  port sweep 8086→8100 across guides. CHANGELOG "Unreleased" section.
- Workspace 244 / clippy 0 / fmt.

## Increment 64 — Telemetry presentation parity: the Java reference topology, exactly (2026-07-23)

Eric's manual four-direction interop testing sharpened the bar: the rust-to-rust trace
log must be an **exact structural replica** of java-to-java (normalized signature:
8 records declarative / 9 programmatic, per-record service + parent edge + kind + path).
Rationale (standing invariant): installations are polyglot — DevSecOps teams see both
engines' telemetry in one aggregation, so presentation differences are support burden.
Java reference: mercury-composable branch `feature/event-api-span-and-auth`.

- **REST automation dispatches the endpoint service as a CALLBACK** (the structural
  fix Eric green-lit): the dispatched event carries `reply_to = async.http.response` and
  `cid` = the HTTP context id (a per-request oneshot in a pending map); the new
  `async.http.response` service (registered by `start_http_server`, private, 500
  instances, traced) correlates the reply to the waiting connection. Consequences:
  the endpoint service's worker self-records its span (the missing first leg), and the
  response leg is a visible span parenting onto the replying function's span — on the
  caller side it parents onto the CALLEE's function span in the declarative pattern
  (the flow relays the remote reply) and onto the local task span in the programmatic
  one (the reference's deliberate asymmetry).
- **Business correlation-id channel** (Java PostOffice parity): the `my_correlation_id`
  envelope header carries the business id past the context-id cid slot; the worker's
  trace bracket prefers it, so `po.my_correlation_id()` / `model.cid` semantics are
  unchanged (flow tasks now correctly see the business id rather than the composite).
- **Log-context gating** (items 1+2 of Eric's bug list): the `context` block renders
  ONLY inside a traced, non-zero-traced worker bracket — telemetry records and
  framework/system lines lost their partial constants-only block (the increment-5
  "outside-a-trace constants" divergence is retired; Java lockstep model).
- **`my_*` response-header strip** at the REST boundary (`copyResponseHeaders` parity).
- **`event.api.auth` demo** (Java lambda-example twin): hello-world overrides
  `/api/event` with `authentication: 'event.api.auth'`; the shared token resolves from
  `${DEMO_PEER_TOKEN:demo}` on both peers; REST automation now forwards auth-verdict
  headers as **session info** (`session` map → `/api/event` relays them as read-only
  headers — `user: demo` proves the path in the echo). NOTE: `authentication:` support
  already existed (increment 6); the session-info half is new. hello-flow presents the
  token declaratively (`headers:` in event-over-http.yaml) and programmatically
  (`event_over_http_with_headers`); the client returns non-envelope responses (the
  auth 401) as-is (Java `handleFutureResponse` parity). New loopback e2e
  `examples/hello-world/tests/event_api_auth.rs` (accept 200 + session proof / wrong
  401 / missing 401 — the Java `EventApiAuthTest` twin).
- **Renames + hello.pojo**: `/api/event/http/demo` → `/api/event/http/declarative`,
  flow id `event-over-http-demo` → `event-over-http-declarative`; hello-world gains
  `hello.pojo` and the echo forwards to it fire-and-forget (span propagation visible,
  lambda-example parity).
- **Acceptance:** live two-app drive, normalized span-owner diff against the Java
  reference signature = **EMPTY** for both patterns; one record per span, no dangling
  parents; log-context gating verified (36 context-less framework/telemetry records, 0
  violations); response headers clean; auth 200/401/401 live. Workspace 245 / clippy 0 /
  fmt.

## Increment 65 — Metadata injection hardening: injected at entry, sanitized at exit, never transported (2026-07-23)

Eric's design ruling (both engines; Java reference branch
`feature/metadata-injection-hardening`, mirrored here): a composable function has exactly
three inputs — headers, body, instance. The headers are a COPY of the envelope headers
with read-only metadata INJECTED by the worker at entry and SANITIZED at exit; metadata is
never transported in the event itself.

- **Business correlation-id → engine-managed envelope tag** (`my_cid`,
  `post_office::BUSINESS_CID_TAG`) riding a new wire-compatible `tags` envelope field
  (same key as the Java standard format; no spec/vector change; skip-if-empty keeps the
  golden vectors byte-identical). Converted at all stamping sites: `apply_current_trace`
  (Java touch), the flow engine's task dispatch, and REST automation's service events.
  The cid SLOT stays free for internal correlation (HTTP context id, flow composite id);
  the port's direct-bus convention (business id in the cid slot) remains the last
  fallback of the worker's resolution: tag > legacy header > cid slot.
- **Entry injection:** the worker now injects ALL FOUR `my_*` keys into the function's
  input header copy (`my_route` from worker context, `my_trace_id`/`my_trace_path` from
  envelope fields, `my_correlation_id` from the tag — honoring a legacy pre-4.10.2
  peer's envelope header, which is then removed), strips the engine-internal
  `x-event-api` relay guard from the function's view, and scrubs tags — this port
  previously injected none, so the echo demos now show the same four keys as Java's.
- **Exit sanitization** (`sanitize_response_headers`, Java `copyResponseHeaders`): the
  four `my_*` keys + `x-event-api` are filtered from a returned envelope's headers on
  the auto-reply path — a function that accidentally copies its input headers onto its
  reply cannot leak them. The REST boundary strip gains `x-event-api` too.
- **HTTP response correlation echo:** the edge resolves the business cid (inbound or
  generated), stamps it onto the request dataset headers under the configured name
  (Java parity — function, flow `model.cid` and response all see the SAME id), and the
  response writer echoes it (`X-Correlation-Id` by default; a function-set header of
  the same name wins).
- **Regression twins:** `metadata_is_never_transported_in_the_event` (remote loopback
  hop; tag transport intact, envelope clean, no x-event-api in the view, tags scrubbed),
  `accidental_metadata_echo_is_sanitized_at_exit` (+ legacy-header honor+strip),
  `response_echoes_inbound_correlation_id`,
  `response_carries_generated_correlation_id_when_absent` (incl. end-to-end identity:
  response header == injected my_correlation_id). Fixtures updated to the new contract
  (HttpEcho reads the injected copy; hello-flow e2e asserts my_* injection + no
  x-event-api + injected cid == dataset header). Note: this port never had the legacy
  "cid is NOT echoed" assertion to invert. Docs: reserved-names (metadata contract +
  compatibility note + response echo), event-over-http guide (my_route note now applies
  to both engines; sample updated), CHANGELOG Unreleased. Workspace 249 / clippy 0 / fmt.

## Increment 66 — temporary.inbox: the inbox.* namespace belongs to applications (2026-07-23)

Eric's design-gap ruling: the port's per-request `inbox.{uuid}` pseudo-routes reserved
the ENTIRE `inbox.*` namespace — but "inbox" is a common workflow-application concept (a
staging area queued to a human operator, e.g. `inbox.approval`). Mirror of Java's
`TemporaryInbox` design.

- **One reserved route:** `temporary.inbox` (private, zero-tracing by exact name — the
  `inbox.` prefix rule is gone from `is_zero_traced` and `ZERO_TRACING_FILTER`), 500
  instances, registered at `Platform` construction on every registry and asserted by the
  lifecycle's essential-service step (the Java `EssentialServiceLoader`, which registers
  async.http.request 500 / temporary.inbox 500 / distributed.tracing 1 at the highest
  startup priority — the Rust essentials block now documents the consolidation and the
  deliberate telemetry singleton).
- **Correlation-id-keyed registry:** `PostOffice::request` sends
  `reply_to = temporary.inbox` + a unique dash-less cid (the caller's original cid is
  restored on the reply — Java `AsyncInbox.originalCid`; an explicit caller cid is
  bridged onto the `my_cid` tag so the callee's injected `my_correlation_id` still
  matches the port's cid-slot convention). The service strips a composite `{cid}-{seq}`
  suffix on the LAST `-` (Java multi-inbox parity) and completes the caller's oneshot;
  a late reply drops silently.
- **RPC marker = the reserved `rpc` envelope tag** (Java `EventEmitter.RPC`) — the
  worker-suppression gate (one record per span) is re-keyed from the reply-address
  prefix to the tag; the reply address is just routing.
- **`@origin` addressing** (Eric's refinement): only meaningful under the legacy Kafka
  service mesh — never generated by this port; inbound values (`to`/`reply_to`, e.g.
  from a Java peer) are parse-tolerant via `bare_route` (deliver + worker reply +
  `/api/event` dispatch).
- **Port adaptations (documented):** reply dispatch to `temporary.inbox` is DIRECT on
  the sender's runtime via the reserved engine-route path (the registered workers are
  the addressable identity; a multi-runtime process cannot rely on their liveness — a
  reply must always complete). Found & fixed along the way:
  `AsyncHttpClientService` replied through the GLOBAL platform instead of the platform
  it is registered on (now takes the platform at construction, the `EventApiService`
  pattern). The envelope arrives at the listener PRISTINE (Java exempts
  TEMPORARY_INBOX from metadata handling — annotations/cid intact for the caller).
- **Regressions:** `inbox_namespace_belongs_to_applications` (a user function on
  `inbox.approval`: reachable by send + RPC and TRACED — no zero-tracing leakage);
  routes() assertions updated (the permanent listener + user routes; no per-request
  leaks); the mixed manual+auto double-reply test converted to a proper interceptor
  (the ordering was an artifact of the old direct-completion design; Java parity:
  manual replies are the interceptor pattern). Workspace 250 / clippy 0 / fmt;
  span-signature acceptance re-run (rust-to-rust empty diff — the reserved route is
  zero-traced, signature unchanged).

## Increment 67 — Collection plugins mirror: isEmpty, getFirst, getLast (2026-07-23)

Team-contributed to the Java engine (mercury-composable PR #220, author Chris H) and
mirrored here per Eric's ruling: Event Script flows are engine-portable YAML and this
port has the full simple-plugin system, so `f:isEmpty(...)` must behave identically on
both engines — including ERROR TEXT, which DevSecOps teams read in aggregated logs
(presentation parity extends to error messages).

- `isEmpty` — exactly one input; Collection/Map/String/array (the byte-array `Binary`
  is the primitive-array analog) → boolean; null input or an unsupported type is an
  error with the Java message ("Input cannot be null to check if value is empty" /
  "Unsupported input type to check if value is empty: <Type>") — null checks belong to
  `isNull`/`notNull` per the house convention.
- `getFirst`/`getLast` — exactly one input; a non-empty List → its first/last element;
  null, non-list, or empty list errors match the Java messages verbatim.
- Registered in the built-in table (the loader reports 45 built-ins now); test twins of
  the Java suites (positives across all supported types incl. empty/non-empty byte
  arrays; every invalid case asserting the exact message; registry discovery). Docs:
  syntax guide's Built-in Plugins table gains the **Collection** category (Java wording);
  hello-flow README count. Workspace 252 / clippy 0 / fmt.

## Increment 68 — Configurable traceparent header name (2026-07-24)

Field-requested, ratified by Eric and mirrored from the Java reference
(mercury-composable branch `feature/configurable-traceparent-header`) in lock-step:
`http.traceparent.header` (default `traceparent`) plus a per-entry `traceparent.header`
override in rest.yaml. An escape hatch for an intermediary (API-gateway header
allow-list) that strips the standard W3C header — unlike trace-id conflation, the full
W3C context crosses the intermediary, so cross-application span parenting survives.

- **Inbound (REST automation):** the traceparent is parsed from the effective name
  (per-entry > global > standard); a well-formed value under the custom name WINS — a
  sidecar may inject its own fresh standard `traceparent`, which must not override the
  peer's context — and the standard header remains a fallback for standards-compliant
  callers.
- **Outbound (async HTTP client + Event-over-HTTP):** the same W3C value is stamped
  under BOTH names (custom additionally, when it differs case-insensitively).
- **Test pattern (Java twin):** the suite-wide test config sets
  `http.traceparent.header=X-Trace-Context`, so every platform-core test runs with the
  feature active — the untouched suite proves it is additive. Five regressions mirror
  the Java ones: custom name carries the context, custom wins over an injected standard
  header, standard fallback, per-entry override beats the global name, and the
  echo-chain proof that the client stamps identical values under both names.
- **Skipped surfaces:** the Java `kafka.traceparent.header` /
  `secondary.kafka.traceparent.header` family and the kafka-flow-adapter per-binding
  override (no Kafka surface in this port). Docs: configuration reference, observability
  (impedance table + "renamed traceparent beats conflation" tip), rest-automation
  grammar, reserved-names table, HTTP-client guide, CHANGELOG Unreleased. Workspace
  257 / clippy 0 / fmt.

## Increment 69 — Interop header hygiene: clean envelope view + wire alignment (2026-07-24)

The `ce_traceparent` interop drive passed (report in
`docs/test-reports/event-over-http-interop.md`), but its four-combination matrix exposed
pre-existing header-hygiene asymmetries. Mirrored from the Java reference (branch
`fix/interop-header-hygiene`) toward a v4.10.4 lock-step release.

- **Aligned invariant:** a function's delivered ENVELOPE view never contains `my_route`,
  `my_trace_id`, `my_trace_path`, `my_correlation_id`, or `x-event-api` — regardless of
  what a peer transported or a local edge merged; ordinary headers survive untouched.
  Diagnosis: the matrix leak was TRANSPORT (the demo copied its injected view onto the
  outgoing envelope), not injection — the Rust delivery never injected my_* into the
  envelope view, and already removed cid/x-event-api; the three my_* keys passed through.
  The worker now scrubs all five from the delivered envelope for NON-interceptor
  functions (shared `ENGINE_METADATA_KEYS` with the exit filter); the injected copy is
  cleaned for everyone; interceptors keep raw transport fidelity — which also restored
  Java's semantics for them (previously the port removed cid/x-event-api from interceptor
  envelopes too). Legacy `my_correlation_id` header still honored-then-scrubbed. Safe to
  mutate: each delivery owns its envelope (owned `recv()` value).
- **Demo:** hello-flow `EventOverHttpRpc` filters the four injected `my_*` keys from its
  header-copy loop (Java twin comment: injected view describes THIS function's own
  context, never transported).
- **Wire hygiene (client leg):** engine stamps switched to insert semantics
  (`stamp_header` — Java `http.set`), killing the doubled x-trace-id / traceparent /
  custom-name headers; the Event-over-HTTP transport leg no longer stamps
  x-correlation-id (business cid rides the `my_cid` tag inside the envelope — the leg is
  marked with an HTTP-level `x-event-api` client instruction, consumed by the client and
  on HEADERS_TO_IGNORE, Java's "client-side instruction" precedent); request now carries
  `x-small-payload-as-bytes: true` + `accept: */*` (Java header set, same order);
  REST automation logs the three resolved header names at startup (Java wording).
  Verified with a raw header-dump listener: single trace headers, no x-correlation-id,
  full Java header set, marker absent from the wire.
- **Regressions:** `transported_metadata_is_scrubbed_from_the_delivered_envelope_view` +
  `legacy_correlation_id_header_is_honored_then_scrubbed` (Java PostOfficeTest twins,
  `CleanEnvelopeEcho` probe reporting both header views). Docs: event-over-http
  engine-internals note, CHANGELOG Unreleased Fixed. Workspace 259 / clippy 0 / fmt.
- **Final precedence ruling (Eric, superseding the round's custom-name-first design):
  inbound, the standard `traceparent` always wins; the custom name is read only when the
  standard header is absent or malformed.** Rationale: a well-formed standard OTel
  traceparent means the legacy system already upgraded to the standard header — a
  proprietary header alongside it is residual and safely ignored; this also makes the
  family self-consistent with the `trace.id.header` fallback, which already yields to the
  standard. Both engines flipped in lock-step (Java `5401f1f8`); the precedence regression
  inverted (`standard_traceparent_wins_over_custom_header_name`), the custom-name-only
  gateway test unchanged (now proves the fallback), the standard-only test reframed
  (`standard_traceparent_is_authoritative_under_custom_name`); every "custom name first"
  doc phrase flipped. Outbound dual stamping unchanged.
- **Residual (matrix re-run finding): the endpoint timeout rides the dataset as `x-ttl`.**
  Java's `AsyncHttpRequest.setTimeoutSeconds` stores the REST endpoint timeout AS the
  x-ttl header (ms), so j2j/j2r echoes carried the key and r2r/r2j did not. The Rust
  ingress now stamps `x-ttl` = route timeout (ms, `max(1s)`) on the request dataset —
  caller-sent value WINS (Java copies inbound headers after the stamp; the first attempt
  had the precedence backwards and broke the /api/event in-band remote-timeout race —
  caught by `remote_timeout_arrives_in_band`). The client/event-api sides already used
  the single-header representation (`set_timeout_seconds`/`timeout_seconds` read/write
  the header), so no other plumbing changed. Regression
  `endpoint_timeout_rides_the_dataset_as_the_x_ttl_header` (default + caller-wins);
  reserved-names x-ttl row updated. Workspace 260 / clippy 0 / fmt.

## Increment 70 — Annotation→macro consistency: the engine dogfoods its extension points (2026-07-25)

P1 of the ratified annotation→macro arc (design:
`draft-design-specs/annotation-macro-interop-design.md` in the Java repo, verified by an
8-agent survey; the Rust port is the template for future Python/Node ports). Java's
lock-step half (Platform javadoc fix + PlaygroundLoader duplicate WARN) rides the
same-named Java branch.

- **D1 — dogfooding:** all 46 built-in mapping plugins converted from
  `builtin_registrations()` to `#[simple_plugin("...")]` declarations (bodies VERBATIM —
  the isEmpty/getFirst/getLast twin tests pass unchanged; an explicit name on all 46 is
  necessary: the `plugin_*` fn prefix means camelCase derivation never equals the plugin
  name, and keyword-named plugins like `mod`/`not`/`and` never become fn idents).
  **Syntax harmonization (Eric):** `#[simple_plugin]` accepts the positional string form,
  mirroring `#[fetch_feature]`'s grammar — the string is the registered name (the
  `getName()` override analog), `name = "..."` stays as an alias, no argument keeps the
  camelCase derivation; one visual grammar across both extension points, portable
  verbatim to Python/Node decorators. `plugins_e8.rs` became a proper module (textual `include!` retired);
  `extern crate self as event_script` lets the macro's `::event_script::` expansion
  resolve in-crate. Registry = one link-time inventory fold (OnceLock); the
  `SimplePluginLoader` hook (seq 3) forces the fold before flows compile and asserts
  `>= BUILTIN_PLUGIN_COUNT (46)`. Both built-in fetch features converted to
  `#[fetch_feature]`; `register_builtins()` deleted; the GraphResources hook asserts
  `>= 2`. Linker elision now fails the boot loudly (registration-metadata contract).
- **D2 — one conflict policy:** explicit register wins over declarative; duplicate name =
  WARN + last-wins everywhere — plugins + features use Java's exact wording
  (`Reloading SimplePlugin/FetchFeature {name} - please check duplicated ...`), websocket
  services gain the same-style WARN, preload routes already had it (F10). Features flip
  from skip-if-present to warn+replace. Regressions in two dedicated test binaries with a
  capturing logger: duplicate plugin warns + last-wins, user `#[simple_plugin]` shadowing
  a built-in warns (link-order decides the winner, like a Java classpath scan), duplicate
  feature warns + last-wins.
- **Order-insensitive marker stacking (Eric: "Java does not require stack order of
  annotations"):** `#[zero_tracing]` / `#[event_interceptor]` promoted to real attribute
  macros using the `#[optional_service]` self-reattachment pattern — written above the
  primary they re-attach themselves below where `#[preload]` consumes them; below-order
  and the inline-args form unchanged; no primary = compile error with a pointer to the
  inline form. Regressions: above-order zero_tracing twin (telemetry-suppression
  identical), mixed order (marker above + condition below) registers AND intercepts.
  **Trybuild adoption (Eric upgraded the flag from P2-candidate to this round):** three
  `tests/ui` compile-fail suites hosted in the RUNTIME crates (platform-core 8 fixtures,
  event-script 1, knowledge-graph 2 — no dev-dependency cycles; fixtures need the runtime
  crates as expansion targets anyway), one `ui()` runner each via
  `trybuild::TestCases::compile_fail("tests/ui/*.rs")`, `.stderr` files committed. Every
  deliberate macro compile error is now pinned: preload unknown-param/missing-route/
  empty-route-segment, optional_service no-primary/empty-condition, the two marker
  no-primary errors, websocket_service missing-name, simple_plugin unknown-param, and
  fetch_feature missing-name/unknown-param (the D3a boundary guard: optional_service
  STACKS, it is not an inline parameter). Toolchain note: the repo pins NO rust-toolchain
  (CI tracks stable); `.stderr` files track rustc's error formatting, so a toolchain bump
  that reshapes diagnostics is regenerated with `TRYBUILD=overwrite cargo test --test ui`
  in each of the three crates.
- **D3a — fetch_feature parity:** stacked `#[optional_service("condition")]` marker
  (platform-macro strip/fold pattern) + `optional_service` on `FetchFeatureEntry`,
  evaluated via `util::feature::is_required` with the `Skip optional FetchFeature - {name}`
  log; regression: absent key skips, present key loads. Per Eric's ruling
  `#[simple_plugin]` takes NO optional_service — plugins are flow vocabulary, never
  conditionally on/off (stated in the macro docs).
- **Docs:** macros-reference (built-ins-use-the-macros + real examples + conflict policy +
  the optional_service marker), two stale claims fixed (syntax.md: `#[preload]` DOES take
  comma-separated aliases; api-overview.md: public/private IS ported), design-doc notes
  (event-script-port §5h, knowledge-graph-port), CHANGELOG Unreleased.
  Workspace 262 (260+2) / clippy 0 / fmt.

## Increment 71 — ManagedCache: the self-expiring in-memory cache (2026-07-27)

Port of `org.platformlambda.core.util.ManagedCache` per the maintainer-gated design
`draft-design-specs/managed-cache-port.md` (three rulings: ONE cache type — `SimpleCache` is NOT
ported, any Java `SimpleCache` site maps onto a `ManagedCache` instance; adopt a proper
self-expiring implementation — moka, the Caffeine-lineage engine, wrapped as an internal
detail; **deterministic eviction** — `EvictionPolicy::lru()` instead of Java Caffeine's
approximate W-TinyLFU + HashDoS jitter, a documented divergence in the Rust port's favor
with a refactoring note filed for the Java team).

- **Module:** `util::managed_cache` (re-exported as `platform_core::{ManagedCache,
  CacheValue}`): named caches in a process-wide registry (`create_cache` /
  `create_cache_with_limit` — idempotent by name, first creation's parameters win;
  `get_instance`; sorted-snapshot `get_cache_collection`); expire-after-write TTL clamped
  to [1 s, ~100 years] (Java floor; the ceiling keeps moka's builder total); default
  2000-item bound; values type-erased as `CacheValue = Arc<dyn Any + Send + Sync>` (the
  Rust carrier of Java `Object` reference semantics) with typed `get_as::<T>()`; the
  Java telemetry-stamp map exactly (put/remove → last_write incl. remove-on-absent,
  get/exists → last_read hit-or-miss, clear → last_reset; clear = stamp + invalidate_all
  + run_pending_tasks); Java log wordings (`Created cache (..)`, `Housekeeper started`,
  `Cleaning up ..`); 10-minute housekeeper lifecycle-wired in `AppStarter`'s
  essential-services phase (never spawned from `create_cache` — it runs outside the
  runtime; correctness never depends on the sweep). `elapsed_time` moved from the
  actuator to `util` (shared by the create log and `/info` uptime).
- **Adopter 1 — WS dedup (knowledge-graph):** `commands.rs::is_duplicate` migrated from
  an unbounded `Mutex<HashMap>` stand-in to the Java `"last.ws.message"`/1 s cache. Two
  fixes toward Java: bounded self-expiring memory (the session-close arm never removed
  dedup entries), and the ANCHORED window (a duplicate no longer re-puts — the old
  sliding window never let a continuous duplicate stream through); Java's
  `Duplicated message - {} for {}` debug log added. The existing WS double-submit
  regression passes unchanged; a time-spaced anchored-vs-sliding regression added.
- **Adopter 2 — actuator info cache:** the per-dependency `type=info` lookup cached 5 s
  under `info/{route}` (`"health.info"`, map bodies only) — Java `isServiceUnhealthy`
  parity; `type=health` still runs on every call and the `/health` result is never
  cached. Dedicated test binary (`tests/health_info_cache.rs` — the cache is
  process-wide, so the counting test owns its binary and route): two back-to-back
  `/health` ⇒ info counted once, health twice.
- **Adopter 3 — event-script test fixture:** `ExternalStateMachine` in
  `flow_runtime.rs` backed by the Java fixture's `"state.machine"`/10 s cache (values =
  `Arc<Mutex<Map>>` handles — Java's in-place map mutation reproduced; PUT re-puts the
  handle, refreshing the window like Java's `store.put`).
- **Tests:** 12 in-module unit tests (round-trip/downcast/wrong-wrap trap, clamps both
  ends, lazy TTL expiry via the `#[cfg(test)]` unclamped constructor [design MC8,
  maintainer-approved] + reset-on-update, deterministic LRU victim, idempotency, registry,
  telemetry stamps, housekeeping sweep body, concurrency smoke) + the two adopter
  regressions. Docs: api-overview `ManagedCache` section, actuators guide health-cache
  note, actuator module doc un-deferred, CHANGELOG Unreleased.
- **Pre-commit adversarial review round (18-agent 3-lens pass; 12 confirmed findings
  fixed):** the fixture migration initially kept `instances = 4` — a lost-update race the
  old global `Mutex` had masked (two concurrent first puts for one trace each built their
  own map; the flow_runtime suite went ~50% red) — fixed to `instances = 1`, restoring
  the Java fixture's deliberate singleton semantics; the caller-side duplicate debug log
  removed (Java logs ONCE, inside the comparison — the double line would have broken
  log-presentation parity); `elapsed_time` rewritten as an EXACT `Utility.elapsedTime`
  port (strict `>` boundaries, zero components omitted, sub-second "N ms") — the create
  log now renders whole-minute TTLs exactly like Java ("2 minutes", not
  "2 minutes 0 seconds") and `/info` uptime is corrected as a side effect; TTL test
  margins widened to ≥ 400 ms slow-CI headroom; stale "deferred" claims swept
  (platform-core-port §5f/§7) and the overview rows 68–71 backfilled.
  Workspace 287 (273+14) / clippy 0 / fmt.

## Increment 72 — Graph workflow suspension: engine core (2026-07-30)

P5-1 of the suspend/resume lock-step arc (Java reference: mercury-composable PRs
#238–#241, ADR-0010/0011 accepted; this port implements the FINAL surface only — no
`missing=<node>`, no rejected-graph registry). New `knowledge-graph/src/suspend.rs`:
`graph.suspend` / `graph.resume` as supersets of `graph.task` — shared context ladder,
mandatory business correlation id, ONE overflow-guarded ttl parser (64-bit math, `<1` or
`>i32::MAX` rejected, NO default), persistence envelope `{cid, node, ttl, model −
reserved, seen, run}` with a synchronous 2xx durability ack, default
`{"type":"suspended","cid"}` reply, reserved-key strip on restore (a forged store record
cannot overwrite `model.cid`), merge-then-set `model.run = resume|fresh`. Both walkers
(executor + traveler) gain the `resume:<alias>` directive, suspensible-node routing, the
after-resume walk that excludes `suspend` with a dead-end guard, atomic
insert-if-absent seen-marking (fixing a genuine two-lock race the port surfaced), and
business-cid stamping on every skill invocation (interceptor walkers don't
auto-propagate). Porting note: Java's Mono-wrapped eager store request (worker-thread
trace context) maps to a plain `await` — task-scoped trace context gives the same
store-call-under-skill-span topology. Fixtures verbatim from Java
(unit-test-suspend-1..5, err1-7, no-end); the six-scenario `GraphSuspendResumeTest` twin
runs against a temp-file mock store. Workspace 288 / clippy 0 / fmt.

## Increment 73 — CompileGraph: the mandatory deployment gate (2026-07-30)

P5-2 (ADR-0010 proposed — the twin of Java ADR-0011). Compiled or 404: a deployed graph
executes at `POST /api/graph/{graph-id}` only when manifest-listed AND gate-passing;
lazy per-request loading DELETED (registry-or-404, identical presentation for failed and
unlisted). The manifest carries its own `location` (default `classpath:/graph`, the
flows.yaml convention; `location.graph.deployed` retired with an obsolete-key warning).
Gate rules: structural import → root purpose → mandatory `end` node → the suspend/resume
contract (`model_validator`, exact Java error strings) → property-aware mapping-entry
rejection (a bare `input` entry is skill vocabulary — fetcher dictionary params — and
passes). Two-lane validation: the executor trusts the gate (per-request end-node check
and empty-model re-check dropped; data-driven guards stay); the traveler keeps full
guards for the dry-run lane, and the playground `run` command reuses the validator as a
pre-run check ("Unable to run - <reason>" + the uniform aborted terminal). `model.run`
joined event-script's reserved model keys (compile + runtime dynamic-target guards;
parser-test-32 fixture twin). Corollary: the manifest is deployment intent — every graph
a runtime test executes must be listed; the playground example app gained its first
`graphs.yaml`. Workspace 293 / clippy 0 / fmt.

## Increment 74 — minigraph-state-redis: the Redis state store crate (2026-07-30)

P5-3. New workspace member `extensions/minigraph-state-redis` (imported by the example
application ONLY — never the engine, both repos' rule): `v1.redis.persist.model`
(`type=put`; SETEX `graph:state:<cid>`, opaque MsgPack bytes, native expiry; 2xx = the
durability ack) and `v1.redis.retrieve.model` (`type=get`; GETDEL atomic consume, Redis
6.2+; absent-or-expired = empty map = the fresh path); instances 50 each with Java-named
`worker.instances.v1.redis.*.model` env keys; exact Java error strings and log lines.
Crate decision: `redis` (redis-rs) v1.5.0 — the official client; `ConnectionManager` =
the Lettuce analog (one shared multiplexed connection, auto-reconnect), lazily created
via `tokio::sync::OnceCell` (a failed first connect is not cached), explicit
`cmd("SETEX")`/`cmd("GETDEL")` for command parity, `tokio-rustls-comp` for `redis.ssl`,
every round-trip bounded by `redis.timeout.ms`. The 7-scenario Java `RedisStateStoreTest`
twin drives the REAL client over TCP against an in-process RESP2 test double (~150 lines;
this environment has no redis-server binary and no Docker daemon — the double stands in
for the server, never the client). Workspace 294 / clippy 0 / fmt.

## Increment 75 — tutorial-14, the suspension docs, and the ADR twins (2026-07-30)

P5-4, closing the arc. `tutorial-14.json` copied VERBATIM from the Java engine
(byte-identical; the three-checkpoint purchase workflow) and listed in the playground app
manifest; the `SuspendResumeTutorialTest` twin drives it end-to-end over real HTTP and
the real Redis client (4 runs + fresh-cid + 404-rejection asserts). Live four-run drive
against the Java repo's `redis-standalone` helper (maintainer direction: the Java
helpers are the standard local test servers for Rust ports — real servers, no Docker
required): reply shape per run (`stage`/`run`/`cid`; full history on run 4; 404 +
`run=fresh` rejection), log-context `cid` = the business id on every traced store line,
and span topology — store calls parented on `graph.suspend`/`graph.resume` skill spans,
skill spans annotated task+cid, NO re-executed checkpoint spans on resume. Docs:
the Workflow Suspension guide chapter, ten-skill at-a-glance tables (skills-reference +
index), `help tutorial 14` incl. the interactive dry-run section, `help
graph-suspend`/`graph-resume`, `help run` pre-run note, `help tutorial 2` manifest
deployment recipe, minigraph-commands.json entries (skills, `model.run` namespace, run
pre-run note, suspend invariants), flow-metadata `model.run` rows, reserved-names
additions, `redis.*` configuration-reference family, CHANGELOG feature + breaking-change
migration entries, webapp bundle rebuilt (help pages are baked at build time).
ADR-0009 (suspend/resume) + ADR-0010 (mandatory gate) proposed as twins of Java
ADR-0010/0011; the knowledge-graph port design record's "session persistence out of
scope" line superseded for workflow state. Workspace 295 / clippy 0 / fmt.

## Increment 76 — Version-aware Redis consume: GETDEL or MULTI/EXEC (2026-08-01)

Lock-step half of the Java v4.11.1 field fix. The retrieve function's atomic consume is
now **version-aware**: `connect()` probes `INFO server` once when the shared manager is
first built (the strategy is process-lifetime — a mid-run failover to a different-version
server keeps it, the same exposure as Java until its connection closes), parses
`redis_version`, and states the choice in the startup log ("(Redis {version}, consume via
GETDEL|transactional GET+DEL)"). Servers below 6.2 — including the redis-standalone
Windows binary at 5.0.14 — consume via `redis::pipe().atomic().get(key).del(key)`: the
atomic pipeline is written as ONE contiguous MULTI/EXEC batch on the multiplexed
connection, so no request can interleave between GET and DEL (Java serializes explicitly
for the same guarantee); an undetectable version selects the fallback, which works
everywhere. Version-parse twins (`redis_version` extraction + the `supports_getdel`
table) are in-module unit tests. The RESP2 test double moved to a shared, parameterized
`tests/common` module (INFO reply version + per-connection MULTI/EXEC/QUEUED state + a
command journal); the existing contract suite pins the native path at "7.4.1", and a NEW
separate-process suite (`redis_state_store_legacy.rs`, fresh once-per-process detection)
drives the fallback for real at "5.0.14" — the journal proves MULTI/GET/DEL/EXEC went
over the wire and GETDEL never did. README + workflow-suspension guide wording is now
version-aware. Crate 4 tests / clippy 0 / fmt.

## Deferred backlog (as of increment 10)

See `draft-design-specs/platform-core-port.md` §7 for the authoritative list: broadcast delivery,
streams, kernel-thread analog, flow binding + HTTP relay + A/B +
upload + streaming (REST), event-over-HTTP, OTLP forwarder extension, `/info/lib` +
`/info/routes`, `yaml.preload.override`, etag/cache, the
`Utility` grab-bag, crypto (the caches landed as increment 71's `ManagedCache`),
a dedicated lightweight RPC inbox.

**Next layer:** event-script (layer 2) — the YAML flow DSL, unlocking REST automation's
`flow:` binding and the composable-application programming model.

## Increment 77 — Task-level ttl override + honored sub-flow delay (2026-08-01)

Lock-step half of the Java v4.11.1 Event Script features. Per-task `ttl` (duration
syntax via `duration_in_seconds`, sub-flow tasks only — rejected on function tasks
rather than silently ignored — positive, and less than `flow.ttl`; whole-flow rejection
with Java-exact messages) stored on `Task.ttl` (−1 = unset); the sub-flow launch dataset
ttl now comes from `resolve_child_ttl` — the task override when declared, else the
parent's full effective ttl — with the delay-aware catchability WARN
("delay {d} ms + ttl {n} ms is not less than the effective flow ttl {m} ms"). The
`delay` parameter now DEFERS a flow:// launch via `send_later` (verified pre-fix as the
same silent no-op Java had), and both deferred-dispatch branches track their timer ids
in `FlowInstance.pending_future_events`, drained and cancelled at `end_flow` so a
deferred launch cannot outlive its parent (orphaned-launch fix). Fixtures: the nine
Java files copied verbatim (5 flows incl. the budgeted-retry idiom + 4 parser
rejections); `retry.decision` ported; four e2e twins appended to the sequential runtime
binary — the catch twin pins the CHILD's "Flow timeout for 1000 ms" through the
parent's handler, the retry twin proves attempts=3/last_status=408/graceful give-up,
and both delay forms (numeric + model-variable) assert the deferred elapsed time.
Workspace suites green / clippy 0 / fmt.

## Increment 78 — minigraph node ttl + model-metadata immutability (2026-08-01)

Lock-step half of the Java v4.11.1 graph-side deadline features. `get_effective_ttl`
resolves a node's optional `ttl` (duration grammar, the suspend-node parser) over the
propagated `model.ttl` at all four read sites (graph.extension, graph.api.fetcher,
graph.task, and the suspend store call), so a shorter child deadline makes a child's
timeout catchable in the calling graph. The canonical `RESERVED_MODEL_METADATA`
runtime guard (`assert_mutable_model_target`) now covers all four model-writing paths —
the graph layer's `model.*` RHS was previously UNGUARDED here, the same hole the Java
review found — and `model_validator::validate()` enforces the node-ttl placement rule
(a THREE-skill message — no `graph.js` in this port, a maintainer-ruled divergence) plus
metadata immutability including `MAPPING:` statement lines at the CompileGraph gate and
the playground pre-run check. All 42 manifest graphs of the day passed unchanged.

## Increment 79 — dry-run watcher, companion drain, fetcher x-ttl + docs mirror (2026-08-01)

Lock-step half of the Java v4.11.1 deadline-cleanup round. The traveler gains a
run-level watcher at `model.ttl` carrying the Java review's correctness constraints by
construction (CAS `claim_terminal` on every terminal path, owner-tagged watcher slot,
disarm-before-reset, late-reply guard), so a hung dry-run ends with the canonical
failure terminal instead of silence; the synchronous companion drain is sized from
`model.ttl` and a truncated capture classifies as `ok:false`, never a silent success.
The API fetcher stamps `x-ttl` on outbound requests (wire read-timeout aligned to the
graph-side deadline) and the mock MDM service echoes the observed header for wire
proofs. The docs mirror (8 files) rode with a docs-vs-code audit catch: deadline
propagation was HALF-ported — the header view carried caller-wins x-ttl but the HTTP
flow adapter derived its budget from the endpoint timeout — fixed with an HTTP-edge
twin.

## Increment 80 — Adversarial review round: Java-parity hardening (2026-08-01)

Four-lens review (concurrency/lifecycle, Java parity, correctness, test validity) with
per-finding adversarial verification over the whole lock-step diff: 14 confirmed
findings, all resolved. The decisive catches were Java-parity boundaries: the HTTP flow
adapter's x-ttl budget used raw milliseconds where Java CEILS to whole seconds with a
1-second floor via a 32-bit parse (x-ttl 700 → a 1000 ms budget and "Flow timeout for
1000 ms" on BOTH engines — the probe now pins the ceiled value); the companion drain's
unknown-deadline fallback was 35s vs Java's 30s (grace now applies only to a real
deadline); the compile-side immutability message now quotes the WHOLE offending entry
(Java gate wording) where the runtime guard quotes the target; the event-script ttl
parse gained the i32 range bound + saturating duration math its graph-side twin already
had. Test hardening: both redis suites now PROVE their strategy on the wire (native =
INFO + GETDEL + never MULTI; legacy = one CONTIGUOUS MULTI/GET/DEL/EXEC window), the
fast-run watcher scenario pins the released watcher slot (the CAS alone would mask a
cancellation regression), and the manifest-count ledger reconciles at 42. Three
findings confirmed as exact Java-parity residuals (documented, no change): the
owner-token prefix window, the schedule-then-register deferred-dispatch window, and the
unbounded-x-ttl divergence resolved by adopting Java's 32-bit parse. Workspace 58
suites green / clippy 0 / fmt.

## Increment 81 — tutorial-14: the manager approval becomes a real decision (2026-08-07)

Demo-content mirror of the Java reference engine's same-day change (a field team
member's suggestion). The purchase workflow's store manager can now reject as well as
approve: a `check-approval` node (graph.math) sits on the order checkpoint's
continuation, so the manager's resume request lands there — an approved decision routes
to the approval suspension point exactly as before, anything else routes to the new
terminal `manager-reject` mapper, which reports the manager's reason together with the
original order, and the workflow ends with no further checkpoints (the record was
consumed on resume, so a later request under the same correlation ID is a fresh 404).
The decision reuses the tutorial's null-safe probe idiom (a missing decision is a
rejection, not a runtime error) and check-fresh's two-drawn-edge decision shape. The
graph model is byte-identical to the Java engine's; the tutorial help and the
workflow-suspension guide walk both outcomes (Rust-specific passages preserved). The
end-to-end suite gains a rejection section (reason reported, order echoed, run=resume,
post-rejection 404) and a wait-loop section: an invalid or missing decision re-suspends
through await-decision, whose continuation loops back to the decision — stable across two
consecutive suspensions thanks to a RESET of both loop nodes before the decision's IFs
(seen marks survive suspension and a seen node never re-executes) — and an explicit
approval exits the loop. The existing happy path exercises the approved branch unchanged. The decide-before-you-suspend rule is stated everywhere an author learns the
grammar — a new design rule in the guide, the tutorial help, the AI grammar
(minigraph-commands.json and the graph.suspend skill help) — and the validator/runtime
error for suspend=true on a routing skill now explains the why and the fix instead of
only the restriction (same wording as the Java engine).

## Increment 82 — suspension is a destination: edge and jump modes replace suspend=true (2026-08-07)

Lock-step mirror of the Java reference engine's rationalization (Java PR #265, ADR-0012;
this port's ADR-0011 amending ADR-0009). A suspension point is declared by graph shape:
a working node with a drawn edge to `suspend` is an edge-mode checkpoint (redirect on
`next`; resumed past, never re-executed; continuation edge mandatory), and a `graph.math`
decision jumps to `suspend` from its IF-THEN-ELSE (jump mode; RE-EXECUTED against the new
input on every resume — the wait loop with no auxiliary nodes and no RESET). The retired
`suspend=true` property is a deprecation-WARN no-op; a routing-skill drawn edge to
`suspend` and `exception=suspend` are rejected with teaching errors (Java-exact wording);
a jump-only suspend node is island-anchored (`root → island → suspend`) for the no-orphan
rule, with the island exempt from the continuation-edge rule (its edges are never
traversed). Both walker lanes bifurcate resume by shape; the record and store contracts
are unchanged (earlier records replay correctly). tutorial-14 remodeled byte-identical to
Java (await-decision + RESET deleted); fixtures synced byte-identical incl. the jump-mode
and retired-property compat shapes; the runtime suite gained the jump-mode re-execution
loop and compat scenarios; docs/AI grammar rewritten as one story with the port's
divergent passages preserved; webapp replaced from the Java repo's latest UI source.

## Increment 83 — graph.task model.* staging + tutorial-13 as an HTTP client by configuration (2026-08-08)

Lock-step mirror of the Java reference engine's fix (Java PR #267). A `graph.task`
`input[]` entry whose RHS starts with `model.` now stages a state-machine variable —
guard-checked against reserved model metadata — instead of silently landing in the request
body, so later entries can reference it as a dynamic variable (Event Script parity; the
fetcher and extension input mappings already behaved this way — graph.task was the family
outlier). tutorial-13 remodeled byte-identical to Java: `task=async.http.request` fetches a
mock MDM profile, teaching model staging, `{model.person_id}` dynamic-variable resolution,
`${rest.server.port:8080}` load-time substitution (the authored/exported model keeps the
placeholder; `instantiate graph` resolves through the config reader exactly like the
deployment compiler), the explicit `headers.x-ttl` HTTP timeout in milliseconds (the
graph ttl bounds only the event call — X-TTL rides the wire, pinned by the mock's
`observed_ttl` echo), and an explicit `headers.accept` as best practice. The accept probe
surfaced a client-default divergence — the Java engine's reactor-netty sends an implicit
`Accept: */*` while this port's client sent none, so the same model decoded JSON on one
engine and returned raw bytes on the other — resolved by maintainer ruling: **the async
HTTP client now sends a default `Accept: */*` when the caller gives none** (explicit
accept never overridden; wire-echo pinned both ways in rest_automation).
The `v1.hello.task` demo mock retired; unit-test-task-6 joins the
deliberately-invalid manifest fixtures (an input mapping targeting `model.ttl` answers
404); the playground suite gained the dry-run twin (import → instantiate → run through the
sync companion, proving instantiate-time env-var resolution); help/catalog synced
byte-identical; skills reference and HTTP-client guide teach the same story.

## Increment 84 — graph-scoped workflow state + the generic exception context (2026-08-10)

Lock-step mirror of the Java reference engine's field-review follow-ups (Java PR #271).
Two features driven by the field team's suspend/resume demo review:

**Graph-scoped workflow state (ADR-0012, BREAKING).** The suspend/resume store contract
is scoped by graph + cid: the persistence envelope gains `graph`
(`{cid, graph, node, ttl, model, seen, run}`), the retrieve body becomes `{cid, graph}`,
and the Redis store keys records `graph:{graph_id}:{cid}` (both store functions reject a
request without `graph`; the version-aware GETDEL / MULTI-EXEC consume is unchanged and
re-proven on the RESP double). `graph.extension` now inherits the caller's business
correlation ID exactly like an Event Script sub-flow launch — one `build_forward` change
covers both the single and `for_each` branches and both target protocols — closing the
asymmetry where a subgraph's `model.cid` was a per-call random UUID. Suspension is
self-contained per graph by construction, enabling the **orchestrator pattern** (a parent
graph delegating independently resumable subgraph paths), pinned end-to-end by the new
`unit-test-orchestrator` / `unit-test-sub-suspend` reference pair plus a per-graph
record-isolation scenario sharing one cid across two graphs.

**Generic exception context (ADR-0013).** When a failed node routes to its `exception=`
handler, both walkers stage `error.source` / `error.code` / `error.message` (and
`error.stack` when a record carries one — this engine has no native stack-trace
transport, a documented port divergence) via one shared `stage_error_context`, so one
island-anchored handler serves every node's `exception=` route without naming the failing
node. Pinned by the `unit-test-error-context` fixture (one handler serving a failing
`v1.demo.task` at 400 and a failing `async.http.request` at 401, distinguished by
`error.source`, with onward handler continuation) and the companion dry-run twin
(`inspect error` returns the staged context — the `error` namespace is a first-class
state-machine citizen, which is why the alias has always been reserved). The reserved
alias `error` joins the deliberately-invalid manifest fixtures (compiled-or-404).

Docs mirrored from the reference engine: workflow-suspension guide (at-a-glance scoping
bullet, the orchestrator-pattern section, the store contract), failure routing in the
command reference (the error.* table), skills reference, six help pages, the AI grammar
catalog, the reserved-names guide, and the Redis store README; webapp bundle regenerated.

## Increment 85 — dynamic variables in every statement command (2026-08-10)

Lock-step mirror of the Java reference engine's fix, found by Eric's regression pass on
the generic error handler. `RESET:` lists, `NEXT:` targets, `THEN:`/`ELSE:` jump targets
and `DELAY:` values in `graph.math` statements now resolve `{dynamic variables}` at
execution time — previously only `MAPPING`/`COMPUTE` expressions and `IF` conditions
substituted, so `RESET: {error.source}` silently reset an unknown alias and
`NEXT: {error.source}` failed the jump, forcing per-node handler clones despite the
Increment 84 context. One substituting `get_next_tag_resolved` in common.rs plus per-tag
substitution in `process_commands` and `evaluate` (skills.rs); an unresolved variable
renders "null" (RESET no-op, DELAY skipped, jump fails loudly). tutorial-12's
error-handler and clear-exception teach the generic idiom (fixture byte-identical with
the Java engine; its e2e now pins RESET/NEXT substitution), and the new
`unit-test-dynamic-jump` fixture pins THEN:/DELAY: substitution. This engine has no
graph.js (retired), so the rule lands in the math statement executor only. Docs: the
statement grammar and the failure-routing generic handler in the command reference,
graph-math and fetcher help, tutorial-12 help, skills reference, the AI catalog;
webapp bundle regenerated.

## Increment 86 — the error context reports recovery (2026-08-10)

Lock-step mirror of the Java engine's refinement, from Eric's tutorial-12 regression
pass: after a generic handler successfully retried the fetcher, `inspect error` still
showed the stale failure (code 401) while the node itself reported 200. Now, when a node
with `exception=` completes without error and it is the recorded `error.source`, the
walkers resolve the context — `error.code` becomes 200, `error.source` stays (the
recovered node), and the failure details (message, stack) are removed
(`resolve_error_context` in common.rs, called from both walkers' success branches). The
virtual `error` node has three distinguishable states: empty = nothing failed this run;
`{source, code 200}` = recovered; a full context = an outstanding failure. The source
match keeps parallel branches safe — one node's success never clears a different node's
outstanding failure. Pinned by the byte-identical `unit-test-error-recovery` fixture
(generic one-shot handler disarms and retries via RESET:/NEXT: {error.source}; a report
mapper reads the resolved context) in the executor lane and a tutorial-12 companion
dry-run in the traveler lane. Docs: failure routing in the command reference, inspect and
tutorial-12 and fetcher help, the AI catalog; webapp bundle regenerated.

## Increment 87 — the setConfig plugin: run-time configuration override (2026-08-21)

Lock-step mirror of the Java engine's new built-in simple plugin (`f:setConfig`), same
day as the Java half. Two arguments — a non-empty string key and a value of any type,
converted to text — land in the process override registry (`overrides::set`, this port's
`System.setProperty` analog), which every `ConfigReader` lookup consults first, so later
`map(key)` constants and configuration reads see the update; invalid input returns false
without side effect. The typical use case is secret hydration: a start-up flow retrieves
secrets from a cloud secret manager and sets them as configuration parameters before
dependent components consume them. `BUILTIN_PLUGIN_COUNT` 46 → 47. Pinned by a
`plugins.rs` unit twin of the Java `SetConfigParameterTest` and the byte-identical
`set-config.yml` flow fixture (set in task one, read back through `map(key)` in task
two) in the runtime suite. Docs: syntax.md catalog row + configuration override detail
section; CHANGELOG Unreleased.

## Increment 88 — the AI contract provider: version-matched discovery (2026-08-21)

Lock-step mirror of the Java engine's `system/ai-contract-provider` (its ADR-0015 pillars,
adapted): `examples/ai-contract-provider` is a standalone composable app whose six REST
endpoints (port 8999: discovery, contract list/detail, skill entrypoint, reference reader,
manifest) are each wired `rest.yaml` → `http.flow.adapter` → Event Script flow → function.
The seven flow YAML files are BYTE-IDENTICAL to the Java app's — the portability convention
proven on a whole application's orchestration layer. `--export <dir>` writes the offline
`mercury-platform` Agent Skill through the same export-skill flow. Structural adaptations:
behavior anchors are fully-qualified Rust paths verified at COMPILE TIME by the anchor test
(the `Class.forName` analog; knowledge-graph resolves through a dev-only dependency — the
runtime dependency arrow stays inverted); the snapshot is embedded at build time by
`build.rs` from `files.list` (the Maven resource-include analog — a missing doc fails the
build, and the binary is self-contained); `mercury_version` is the workspace-pinned crate
version (one Cargo lockfile makes the Java app's mixed-assembly startup refusal structurally
unnecessary); the packaged `references/llms.txt` replaces the Java llms-link rewrite (this
port's llms.txt links only into `guides/`, so it rides inside the snapshot). Pinned by four
test binaries (11 tests): compile-verified anchors == catalog, inventory == the docs
closure on disk, manifest recompute, byte-identical double export + never-overwrite, and an
end-to-end pass over every endpoint on the real REST server; the CLI export path proven
live (43 files, every hash independently re-verified). The repo also gains the consumer
starting point `system/AGENTS.md` (same path convention as the Java repo) and the root
`AGENTS.md` contributor/consumer fork with the ratified role-resolution ladder.

## Increment 89 — ai-contract-provider moves to system/ (2026-08-21)

Convention consistency (Eric's ruling at the v4.11.10 release review): the AI discovery app
moves from `examples/` to `system/ai-contract-provider` — the SAME path as the Java repo's
module, completing the cross-repo convention that `system/` is the consumer-facing
discovery surface on both engines (`system/AGENTS.md` + the contract provider beside it).
Pure relocation: workspace member path, the consumer guide's link and module table,
llms.txt and the CHANGELOG entry updated; the crate's relative paths (`../../crates`,
`../../docs`) keep the same depth, so no code changes.

## Increment 90 — graph.task reaches declarative event-over-http targets (2026-08-22)

The polyglot initiative's only engine change (ratified D5): a `graph.task` route is now
reachable when registered locally OR declared in the `yaml.event.over.http` map — the way
python/node.js polyglot function hosts and remote engine instances are addressed as if
local. Flows already behaved this way (no pre-check); the graph lane's existence guard
(`skills.rs`) additionally consults `event_api::get_event_http_target`, and the teaching
error for genuinely unknown routes is unchanged (unit-test-task-5 still pins it).

Pin: `unit-test-task-7` (fixture byte-identical to the Java engine's) — a graph.task node
reaches a route that exists only as an event-over-http target, served by a stub
`/api/event` peer speaking the envelope wire format; proven failing against the unfixed
guard first. The compiled-set parity pin grew 49 → 50 (it caught the new fixture
immediately, as designed). Java lock-step: same guard relaxation plus a
`PostOffice.getEventHttpTarget(route)` passthrough.

## Increment 91 — HTTP response streaming: the multi-shot reply route reaches the HTTP edge (2026-08-28)

The Java engine's HTTP response streaming feature (Java PR #299, ADR-0018), ported with
engine-identical vocabulary and wire framing (this repo's ADR-0015). A callee streams an
HTTP response by sending a sequence of events — marked with the reserved envelope header
`x-event-stream: data | eof | exception` — to the caller's reply route until end of
transmission; the edge renders SSE (`text/event-stream`) or chunked/JSON-Lines
progressively. `stream: true` in rest.yaml checks out a dedicated ordered reply lane
(`async.http.response.stream.{n}`, single instance) from a LIFO pool of 500 for the
request's lifetime; an exhausted pool answers HTTP-503 "Streaming response pool
exhausted". New `EventStreamWriter` producer API (`event_stream.rs`); the hyper edge
gained a channel-backed streaming body (every handler path now shares one boxed body
type). Port-idiomatic internals: the per-request tokio renderer task enforces the idle
allowance directly (Java uses a housekeeper sweep) and emits the same in-band 408
"Timeout for N seconds" error event — wire-identical by construction. The endpoint's
response header transform applies to the streamed head with single-shot parity.
`/info/routes` renders pool-style route families compactly ("async.http.response.stream.0
- 499") and caches the rendered routing view for 10 minutes (Java parity round).

Pins: 21 streaming tests (progressive-delivery timing, typed/multi-line SSE framing,
NDJSON, in-band mid-stream error, pre-head error, eof-only, keep-alive pings, in-band
idle timeout, touch-pacing, 8KB×50 FIFO burst, four concurrent bursts, transform parity,
single-shot fallback on a stream endpoint, pool exhaustion → 503 → recovery, lane
return, LIFO reuse, producer-contract set) + the actuator compression assertions.
Demo proven live: examples/hello-world `GET /api/hello/sse` + `scripts/sse-client.mjs`
rendered 10 messages exactly ~1s apart with the terminal done event — byte-identical
demo behavior to the Java lambda-example twin.

## Increment 92 — the HTTP client consumes SSE progressively (2026-08-29)

The Java engine's progressive SSE consumption (Java PR #300, ADR-0019), ported
engine-identical (this repo's ADR-0016). `async.http.request` with
`Accept: text/event-stream`, an SSE response, and a `reply_to` relays one
`x-event-stream: data` envelope per upstream SSE event to the caller's reply route
(head control on the first envelope), `eof` on a clean end, and an in-band `exception`
on idle expiry (408 "Timeout for N seconds") or a mid-stream disconnect (500) — the
producer contract the HTTP edge already consumes, so an SSE-to-SSE relay is pure
configuration. The request TTL becomes the per-read idle allowance; any upstream bytes
(keep-alive comments included) reset it. Anything short of the full activation triple
keeps the buffered single-shot behavior byte for byte. Port idiom: the relay is a
spawned tokio task reading the hyper body frame-by-frame under a per-read timeout, so
a long stream never holds a client worker instance (Java frees its worker via the
reactor subscription; same capacity semantics).

Pins: 9 tests mirroring the Java suite — raw mapping against the app's own SSE
endpoint (the upstream terminal arriving as a named data envelope pins
no-interpretation), multi-field frames, 50-event FIFO burst, idle-stall 408,
comment-reset keep-alive, mid-stream disconnect 500, buffered fallback, the no-Accept
backward-compat pin, and the progressive self-relay e2e. The mock SSE upstream runs on
a dedicated thread + runtime — the third catch of the per-test-runtime lesson this
feature family: a task spawned on a test's runtime dies with that test.

Structure parity round (Eric's directive): `draft-design-specs/` created with the
lifecycle README (mirrors the Java repo; feature specs shared across engines are
drafted there, port-specific specs here), the six `docs/design/` port-design documents
moved into it (git mv, 23 referencing files updated; the folder was already excluded
from the built site, so the move is site-neutral), and the Java site's
`docs/css/extra.css` (reference-table token wrapping) adopted with `extra_css` wiring —
it was live in the Java repo and missing here, not outdated.

## Increment 93 — Event-over-HTTP peer streaming: envelope mode on the SSE relay (2026-08-29)

The Java engine's Phase 2 (Java PR #301, ADR-0019 Accepted), ported wire-identical
(this repo's ADR-0016, flipped Accepted with ADR-0015). A remote streaming function
reached through `/api/event` streams its segments back to the caller's reply route
on the same HTTP call - the engine⇄engine leg of the ratified hybrid dialect
(envelope frames under the reserved SSE name `envelope` for the head, the terminals
and non-text segments; raw frames for text tokens).

Caller side: `send_with_event_http` gains a streaming branch - a send with
`reply_to` plus the `accept: text/event-stream` event header relays through
`async.http.request` with the caller's reply route and correlation id passed
through and an internal `x-event-api: stream` marker; the `x-ttl` event header
(ms, default 60s) is the idle allowance on both hops (the client side pads +1s so
the peer's in-band 408 wins the race). Consuming side: `relay_envelope_sse` decodes
the dialect, restores addressing, and guards conformance (raw-first frame → 500
"Invalid event stream - missing envelope head"; transport end without a decoded
terminal → 500 "Event stream ended without eof"; trailing frames after a terminal
discarded); the buffered fallback decodes a single-shot serialized-envelope reply
with the classic tolerant REST-error unwrap.

Server side (two port idioms vs Java, same wire): (1) the EDGE decides the mode -
`stream_dispatch` runs for a streaming-capable /api/event call (Accept + not
x-async) with `envelope_mode`, so the lane/channel/renderer lifecycle is inherited
whole (Java binds the lane dynamically from EventApiService instead); the
`EventApiService` became an event INTERCEPTOR (true Java parity) and simply rewires
the inner request onto its own reply lane with the edge context id as the
correlation id - the exact rewrite the RPC inbox makes. (2) single-shot wrapping
happens at ONE site: capable-path service errors ride raw envelopes and the edge
wraps every unmarked lane reply into the classic octet-stream wire - so the outer
HTTP status of capable-path validation errors is 200 with the real status inside
(Java mirrors it on the outer response; the decoded caller-visible envelope is
identical). The RPC path answers a streaming target with the pinned
`406 Streaming function requires a caller that accepts text/event-stream`; a
pre-head failure rides the stream SSE-uniform; pool exhaustion keeps the pinned
503. Contract alignment inherited from the Java review: every in-band exception
body carries the standard error key-values
`'{"type": "error", "status": n, "message": text}'` (writer `fail()`, the client's
in-band failures, the renderer's idle terminal).

Tests: `tests/event_over_http_stream.rs` (14, the Java `EventOverHttpStreamTest`
twin) on a shared fixture thread with its own runtime (the declarative registry is
a process-wide one-shot; the per-test-runtime lesson applied in advance this time)
and runtime-written rest.yaml + event-over-http.yaml carrying real ephemeral ports.
Coverage: progressive relay mapping, every escape-hatch round-trip with exact types
(map, binary, `\r`, reserved-name collision, eof trailing metadata),
byte-identical single-shot fallback vs the classic callback baseline, both 406
paths, 503 pool exhaustion with recovery, REST-error unwrap, misbehaving-peer
conformance guards, and the engine⇄engine e2e out the edge with pacing asserted -
5/5 consecutive green runs. The hello-world README also gained the SSE demo section
(the Java lambda-example README twin).

## Increment 94 — Route pools: numbered singleton lanes as a first-class registration (2026-08-30)

The Java engine's `registerRoutePool`/`releaseRoutePool` (Java ADR-0020), ported
same-day (this repo's ADR-0017 Proposed). `register_route_pool(prefix, function,
count)` registers private singleton routes `{prefix}.0..{count-1}` — strict FIFO
lanes sharing one stateless function — and returns the ordered member list;
`release_route_pool` removes the set symmetrically. Re-registering a pool follows
the house reload semantics (previous member set released first); individual
`register`/`release` calls touching a pool member log a warning, never refuse —
range-checked, so a neighbor `{prefix}.10` beside a count-3 pool is never
misclassified. Pool mutations serialize on a dedicated mutex (the Java twin's
ReentrantLock); the pool registry is lifecycle metadata only — `routes()` and the
actuator's display-only family compression are unchanged.

Adoption: the streaming reply-lane pool registers through the new API on every
server start (the pool reload rebinds lane workers to the current runtime — the
per-test-runtime idiom), with the once-per-process checkout fill unchanged; the
`ASYNC_HTTP_RESPONSE_STREAM_PREFIX` constant became
`ASYNC_HTTP_RESPONSE_STREAM_POOL` (the un-dotted base, matching the Java engine's
same-day touch-up — lane route names unchanged). Tests: the `RoutePoolTest` twin
(tests/route_pool.rs, six scenarios incl. a live RPC through a lane). Design
record: the Java repo's draft-design-specs/register-route-pool.md (D1–D10
ratified 2026-08-30).

## Increment 95 — Streaming reply lanes rotate: FIFO round-robin checkout (2026-08-31)

Lane checkout for HTTP response streaming now rotates through the pool instead of
re-picking the most recently released lane: the pool became a `VecDeque` — checkout
pops the front and a released lane rejoins at the back. The first stream takes
`async.http.response.stream.0`, the next `.1`, and so on; a just-released lane rests
the full pool length before reuse (maximal separation from any straggler cleanup on
it), and lane selection is predictable in telemetry. Surfaced by the Java engine's
live agent-orchestration regression run — every sequential stream re-picked `.499`
off the LIFO stack top — and fixed lock-step on both engines the same day. The
`lane_checkout_is_lifo` pin became `lane_checkout_rotates_through_the_pool`.

## Increment 96 — crates.io publication metadata: mercury-prefixed package names (2026-09-01)

The seven library crates gained public-registry identities for the first crates.io
release (v4.12.1): package names are mercury-prefixed (`mercury-platform-core`,
`mercury-event-script`, `mercury-knowledge-graph`, the three macro crates, and
`mercury-minigraph-state-redis`) because the registry namespace is global and the
bare names say nothing about Mercury — all seven were verified free before claiming.
Each crate pins `[lib] name` to its original snake_case name, so every `use` path and
all macro-generated code stay byte-identical; only Cargo.toml dependency keys change.
Internal dependencies carry `version` alongside `path` (a cargo publish requirement),
application and example members are fenced with `publish = false`, the workspace
`repository` URL now points at this repository (it pointed at the Java engine's), and
each crate ships the root README plus keywords/categories for the registry page.
Publication itself is one `cargo publish --workspace` from the v4.12.1 tag (cargo ≥1.90
orders the graph and waits for index propagation); the publish act is the maintainer's.

## Increment 97 — The companion endpoint is synchronous only (2026-09-02)

The fire-and-forget `POST /api/companion/{id}` hop is retired, lock-step with the Java
engine (its ADR-0021): the handler and its rest.yaml mappings are removed, so the bare
URL answers 404 through REST automation; `/sync` — which originated in this port — is
unchanged and is now the only companion endpoint. Driven by a field AI-agent exercise
against the Java engine: the guide that title-matched the task documented only the async
form, and an agent following it was blind to errors, scraped the browser console for
results, and sleep-padded every command (measured 12 s vs 0.1 s for a 25-command build).
The playground test's async hop became the 404 retirement pin. Companion guides
rewritten around the single endpoint, with the "restart ends the session — export first"
and "404 means the session is gone" operational warnings from the same feedback.

## Increment 98 — The `json` simple plugin (2026-09-02)

The `f:json(...)` plugin parses JSON text into a live dataset in one data-mapping
statement — `f:json(text([])) -> my_empty_list` seeds an empty list,
`f:json(text({"hello": [1, 2, {"nested": "demo"}]}))` builds a nested dataset, and a
model variable works as the source. Lock-step with the Java engine, and same-day fruit
of the AI-grammar feedback round: the field agent had no way to create a simple dataset
without writing a composable function, and the guides' honest "there is no empty-list
constant" is now retired on both engines. `BUILTIN_PLUGIN_COUNT` 47 → 48; the types.yml
canonical fixture and the flow-runtime test carry the twin coverage. The error contract
matches the Java engine ("Input is not JSON: …", "Input must be a JSON in string or
byte array", "Unable to parse JSON: <reason>" — all 400-class at the flow edge). One
documented engine difference: serde_json is strict where Gson is lenient (unquoted
keys, trailing commas) — portable flows use strict JSON. The plugin docs on both
engines also correct a stale claim: the argument tokenizer splits on top-level commas
only (commas inside a nested constant are safe), and nested `f:` calls are deliberately
ignored, not supported.

## Increment 99 — Export guard: identity is validated only when declared (2026-09-02)

The `export graph` overwrite guard compared a missing root `name` as the string "null"
against the target filename, so an unnamed draft could be exported once but never
re-exported — exactly the rehearsal loop the ai-enabled-repo-demo runs (its follow-up
report surfaced the friction). The rule is now coherent across the identity lattice:
no evidence (no root node, missing or blank name) → the export proceeds and assigns
the target id as the root name, as the no-root path always did; contradictory evidence
(a declared, different name) → the overwrite is rejected with the unchanged
"Expect root node name=..." message. Lock-step with the Java engine (its
CompanionSyncTest twin); pinned here by
playground::export_name_guard_accepts_missing_and_rejects_mismatch. The command
reference documents the rule on both engines.

## Increment 100 — Docs toolchain unpinned to match the Java engine (2026-09-03)

The `mkdocs-material` pin is removed: `docs-requirements.txt` is deleted and the docs
workflow installs `pip install mkdocs-material` unpinned (the pip cache keyed on the
requirements file goes with it), exactly like the Java engine's `docs.yml` (the
reference implementation, which never pinned it). The docs site is a non-shipped
artifact and both engines now build it against the latest Material theme at CI time;
Dependabot's pip tracking (enabled via the repo UI, not a committed config) simply has
nothing to bump. Supersedes the Increment-43 scaffold's pinned-`docs-requirements.txt`
choice for the toolchain only.

## Increment 101 — llms.txt reference tier + link-integrity guard (2026-09-04)

The agent map gains the missing **reference tier** — macros, the registration metadata
contract, API overview, EventEnvelope, reserved names, configuration, actuators/HTTP
client, event over HTTP — plus `rest.yaml` authoring under Layer 1, the flow schema
reference under Layer 2, and workflow suspension under MiniGraph. The map stays a
*curated agent map* by deliberate ruling (not a full site map like the Java engine's;
do not "fix" the divergence toward parity), and the human-facing section now points at
the documentation site. Measured against the AI-grammar benchmark (doc discovery +
token efficiency): ~900 added tokens routing to ~46k tokens of source-verified
reference, replacing a hunt through ~515k tokens of `crates/`.

Two defects fixed alongside: the map's header claimed paths were relative to the repo
root while every link resolves from `docs/` (a literal reader missed all 22 links), and
nothing guarded the map at all — `scripts/check-llms-links.py` now runs first in the
docs workflow (markdown links resolve from `docs/`, backticked repo paths from the repo
root; identifiers, bare filenames and URI schemes such as `classpath:/` are never
guessed at). Verified against three regression shapes, including the header defect
written out (22 of 30 links broken). Coverage checking is deliberately NOT ported from
the Java engine — it would fail on ~20 intentionally omitted pages.

## Increment 102 — The Mercury Story: white paper + deck, front and center (2026-09-04)

The Rust edition of the shared product story lands on this site: the white paper
(`docs/ai-grammar-methodology.md`) and the presentation deck
(`docs/presentations/ai-grammar-story.html`, a self-contained HTML file mkdocs serves
verbatim), featured on the home page with hero buttons in the agent-memory site's
presentation. Adjustments from the Java edition are deliberate and small: this repository
is named as the methodology's founding proof point (AI-enabled before its first line of
code, 2026-07-15); the building-block examples and the twin-kafka discovery tale are
attributed to the Java engine (no Kafka module here); the sources footnote names the
canonical Java guides as the behavior specification. Hero links to the paper and deck are
**absolute site URLs** because `references/index.md` (the packaged copy of the home page)
ships inside the mercury-platform skill and the story is deliberately NOT packaged into
the curated agent contract — the same docs-as-contract gate that caught the Java PR.

## Increment 103 — The white paper becomes Intent-Driven Development (2026-09-05)

The site's white paper is succeeded in lock-step with the Java engine (its PR #321): the
Rust edition of "Intent-Driven Development and the Architecture of Human-AI Collaboration"
replaces "The Mercury Story" at the same URL, framing the Mercury narrative with the IDD
collaboration model — the three eras (prompts → context → intent), intent as the primary
human artifact, complementary responsibility, four forms of drift, and memory-vs-grammar.
The deck grows 14 → 19 slides in the same design system (new title, three-eras thesis,
complementary responsibility, four drifts, memory-vs-grammar, and the closing charge).
Rust-edition adjustments carry forward unchanged: this repository named as the founding
proof point (AI-enabled before its first line of code, 2026-07-15), the twin-kafka tale
attributed to the Java engine, the canonical Java guides named as the behavior
specification, and hero links kept as absolute site URLs for the packaged-home-page gate.
mkdocs nav title and the hero caption follow the new paper title.

## Increment 104 — White paper and deck renamed to mercury-story (2026-09-06)

The flagship pair moves to names that describe the documents, in lock-step with the Java
engine: `docs/ai-grammar-methodology.md` → `docs/mercury-story.md` and
`docs/presentations/ai-grammar-story.html` → `docs/presentations/mercury-story.html`. All
live references follow (mkdocs nav, the hero's absolute site URLs, the paper's deck
pointer); the CHANGELOG and earlier increments keep the old paths as history. The old URLs
are not redirected — the pages had been live for about a day.

## Increment 105 — Claims-fixture gate + the sibling doc sweep (2026-09-06)

The engine adopts the claims-fixture mechanism in lock-step with the Java repo's ADR-0023:
`docs/guides/claims-registry.json` registers 20 high-value prose **behavior claims**, each
stating exactly what its named engine test pins — no more. `scripts/check-doc-claims.py`
verifies both sides (the normative sentence still appears on its page, whitespace-normalized
case-insensitive containment; the test pin still exists as a fn *definition*, block-comment-
and call-site-proof) and runs in BOTH `docs.yml` and `rust.yml`, so a test rename fails the
build even when no doc changed. The registry ships in the packaged contract and `llms.txt`
— an AI agent may treat registered claims as source-verified. Three new pinning tests land
(decision coercion-to-branch-1 + flows default location in `event-script/tests/claims.rs`;
the `graph.extension` missing-target asymmetry in `knowledge-graph/tests/claims.rs`) and
three existing pins were upgraded to cover their whole claim (the exact nine-name reserved
model-metadata set; untraced `annotate_trace`/`update_context` as silent no-ops;
`env_instances` fallback-to-literal on an unset key).

The same round carried the **sibling sweep** of the Java engine's AI-grammar coverage-study
findings, each item re-verified against THIS engine before editing (never assumed parity):
`error.code` (not `error.status`) across the flow error dataset pages, full decision
semantics (non-numeric coerces to branch 1 silently; missing aborts), the `stream: true`
endpoint field, crates.io usage sections, the nine reserved keys, suspend's HTTP-200 reply,
export/orphan honesty (neither export nor the CompileGraph gate checks connectivity), and
the extension target asymmetry with the delegate's wrapped error object shape. Two
adversarial verify rounds (engine-source refuters with live probes) ran before commit; every
surviving finding — including three of this round's own over-claims — was applied.

## Increment 106 — Playground webapp lock-step: the two UI arcs (2026-09-08)

`crates/knowledge-graph/webapp/` replaced wholesale from the Java repo at its main
`af9f5600` (Java PRs #330 + #331), carrying both Playground UI polishing arcs: the
console hide/restore toggle, overlap-free content-sized node layout with measured
relayout, thumbnail/expanded node modes, the in-place "magnified node" editor for
create and edit (the pop-up dialogs are deleted — the Playground has zero modals),
Neo4j-style connection authoring (body = move, halo ring = connect; anchored relation
popover), selectable edges with per-relation right-click deletion planned as
direction-correct compounds, frontend-only undo via paced compensating console
commands, and panel-aware graph auto-fit. Engine-layout spots preserved per the
continuity convention (deploy/clean targets, help glob, fixture imports, the graph.js
README line). Verified live against THIS engine: per-relation delete, reverse-direction
preservation and undo reproduce the Java behavior exactly — the engine-identical
console messages carried the undo executor's mutation-confirmation pacing unchanged
(254 webapp tests, identical totals to the Java repo).

## Increment 107 — eq/ne: two values + ignoreCase/ignoreType modifiers (2026-09-08)

Lock-step twin of Java PR #332: the `eq`/`ne` simple plugins now compare exactly two
values (consistent with `gt`/`lt`; the chained all-equal-to-first form is removed) with
optional 3rd/4th modifiers — `ignoreCase` (strings compare case-insensitively) and
`ignoreType` (compares the `String.valueOf` text forms: "123" == 123, "true" == true).
The shared `equals_with_modifiers` helper reuses the crate's parity primitives
(`conversions::display`, the `to_lowercase()` case-fold idiom); error strings match the
Java engine byte-for-byte. The `types.yml` fixture re-mirrored byte-identical and
`flow_runtime` asserts all eleven new keys. Side lesson: CI runs current stable and the
local toolchain must track it — a 1.95-vs-1.98 rustfmt disagreement over match-arm
block wrapping failed the format gate until the dispatch was restructured to a shape
both vintages format identically (and `rustup update stable` closed the skew).

## Increment 108 — Route pool lifecycle logging (2026-09-09)

Lock-step twin of the Java route-pool logging change: `register_route_pool` requires
count ≥ 2 with the matching error message ("Route pool count must be at least 2",
checked before prefix validation), the pool lifecycle logs one INFO each way — "Route
pool {prefix} with {count} instances started as async tasks" (the Java line says
kernel/virtual thread; the runner-type token has no analog here) and "Route pool
{prefix} stopped" — and the member-touch warning twins (`warn_if_pool_member`/`pool_of`)
are removed; direct member updates stay tolerated, silently. This engine already
registered routes silently, so no per-member lines needed demoting. Tests pin the new
floor explicitly and the invalid-prefix cases use count 2 so they still reach route
validation. Side lesson recorded in continuity: CI runs current stable and the local
toolchain must track it — a 1.95-vs-1.98 rustfmt skew over match-arm block wrapping
failed the first format gate.

## Increment 109 — Field-fix twin pins + graph-view tuning mirror (2026-09-09)

The Java engine fixed a field NPE in its text conversion (null operand to `f:concat`),
restoring parity with THIS engine's existing `display(Nil)` → "null" rendering — pinned
here so it can never drift (mirrored `types.yml` `concat_null` row asserted in
`flow_runtime`, plus a `plugins.rs` unit case). The Java round's date-parsing fix has no
twin (no `str2date`/OffsetDateTime surface here). The webapp mirror carries the
community graph-view tuning (Java PR #339 by @skofgar): fit padding 0.1, max zoom 4,
zoom/pinch behaviors pinned explicitly — 254 webapp tests green and the bundle rebuilt
into `resources/public`.

## Increment 110 — Playground webapp lock-step: Help profiles, run controls, minimap island (2026-09-09)

Wholesale webapp mirror of the Java PR #341 arc (merged here as PR #247): profile-based
Help (JSON-Path Overview), backend-acknowledged Instantiate/Run controls with the in-place
"Mock Graph Input" panel (zero modals), the draggable minimap island with persisted
position, JSON-Path as a payload-only playground, per-content left-panel width defaults on
a versioned layout key, and the session live-graph restore (`GET /api/graph/session/{id}`
when a pinned temp-model path expires). The sync convention was amended: `helpContent.ts`
and the localHelpCommand test now carry feature content, so they are PORTED (Java file +
re-applied Rust path lines) instead of preserved wholesale; the Rust `help.md` keeps its
deliberately divergent prose and received only the Keyboard-shortcuts addition. 324 webapp
tests green — matching the Java suite exactly — and the bundle rebuilt into
`resources/public` (index hash legitimately differs: the help markdown is glob-inlined).

## Increment 111 — Stepwise traversal logging for deployed graph execution (2026-09-09)

Field request: the dry-run traveler's stepwise narration, now emitted by the production
`graph.executor` as INFO log lines — "Walk to {node}", "Executed {node} with skill {skill}
in {time} ms", "Graph traversal completed in {time} ms", "Graph traversal aborted:
{reason}" — labeled with the graph id and the run's trace id (fallback: flow instance id)
so OTel dashboards join app logs with exported spans; with `log.format=json|compact` the
app-context-log adds the structured context alongside (it is disabled in `text` format,
where the inline label carries the correlation). Gated by `graph.traversal.log` (default
true; `-Dgraph.traversal.log=false` to quiet busy installs). Byte-matched wording with the
Java engine (its `GraphTraversalLoggingTest` pins the trail); here the correlation-label
fallback is pinned in `model.rs` unit tests.

## Increment 112 — Temp graph-model endpoint answers 404 for a missing draft (2026-09-10)

Maintainer bug ruling: `GET /api/graph/model/{graph_id}/{sequence}` returned 400 for a
nonexistent or housekeeping-expired draft — a missing resource now answers **404** as if
it does not exist (the deployed-graph "compiled or 404" precedent), byte-matched with the
Java engine. The `{sequence}` is documented for what it is: an artificial cache-buster
minted per describe/export reply, deliberately not part of the resource identity — the
draft file alone decides. Pinned by `rest_model_endpoint.rs`. The describe/export temp
snapshot stays a human-operator and companion-agent surface; the Playground UI's move to
the live session endpoint is the next arc.

## Increment 113 — Playground UI reads the live session graph (2026-09-10)

Wholesale webapp lock-step with the Java engine's same-day change (Eric's design): the
graph view's single source is now `GET /api/graph/session/{id}` — initial load,
SPA-return restore, and mutation auto-refresh all fetch the live session graph directly,
with no `describe graph` round-trip and no temp-file link. `describe graph` /
`export graph` stay human-operator (and companion-agent) console commands with their
snapshot + link untouched; clicking a console link row live-refetches and shows the
Graph tab. Retired UI machinery: the pinned model path, the session-restore fallback
hook, and the expired-model special-casing. Verified against this engine on the packaged
bundle: mount fetch, mutation refetches, and away-and-back restore all served by
`get.live.graph` with zero browser console errors.

## Increment 114 — Traversal log lines become structured records (2026-09-10)

Maintainer refinement after field-testing the stepwise GraphExecutor logging: each
traversal step now logs a JSON object — keys `id` (the run's trace id, falling back to
the flow instance id), `text` (the traveler-style message, unchanged vocabulary), and
`graph` (the graph id) — instead of a single line with inline suffixes. With
`log.format=json` or `compact` the record embeds as a nested structure that log-analytics
dashboards (Dynatrace, Splunk) index as key-values; text format prints the compact JSON
string (this engine's map-log presentation, the telemetry-stream precedent). Confirmed
during the same round: the executor runs zero-traced, so the app-log-context `context`
block never accompanies its lines in any format — the record's `id` key is the
correlation surface, and the configuration reference now says so. Java parity: identical
record keys, `log.info("{}", Map.of(...))` on the Java side.

## Increment 115 — Key-normalization simple plugins: f:camelCase / f:snakeCase (2026-09-10)

Field proposal (Eric): legacy systems — often XML-to-JSON transformations — deliver maps
whose key formats vary per source (MyExampleKey, My_Example_key, my_example_Key). The two
new built-in plugins segmentize each key (underscore/hyphen/dot separators, a
lower-or-digit to upper transition, and the acronym rule: an upper-case run followed by a
lower-case letter splits before its last upper — myXMLKey becomes myXmlKey / my_xml_key)
and re-case recursively through nested maps and lists; values are never touched;
collisions resolve last-wins at the first key's position; normalization is idempotent.
Lock-step with the Java engine: identical algorithm, error messages, and the shared
pluggableFunctions/types.yml fixture (BUILTIN_PLUGIN_COUNT floor 48 → 50).

## Increment 116 — Three-layer starter templates (2026-09-11)

Copy-out starter crates under `templates/` for the three layers: `starter-function` (a
typed AsyncHttpRequest greeting behind REST automation), `starter-flow` (a
validate→greet flow with state-machine data mapping) and `starter-graph` (a ZERO-CODE
knowledge-graph service behind the CompileGraph gate — the "compiled or 404" behavior is
a test case). Workspace members with explicit metadata and `{path, version}` dual
dependencies: in-repo builds use the path; a copied-out project deletes the `path` keys
and resolves the pins from crates.io. Engine-truthful patterns proven in the tests: a
`#[main_application]` EntryPoint is required (the auto_start_main! macro alone is only
the launcher), and registration-inventory linkage is anchored via
`flows::get_all_flows()` / `graphs::get_all_graphs()`. The Layer 2 flow YAML and the
Layer 3 graph model are byte-identical to the Java engine's templates. Sources carry a
one-line scaffold attribution instead of the license header (field applications are not
open source). Release version bumps now cover 8 manifests. Lock-step with the Java
engine's templates, which also ship a Gradle build option (templates only — never a
reactor concern).

## Increment 117 — AI developer guide: the cross-layer agent orientation (2026-09-11)

`guides/ai-developer-guide.md` — the "read this first if you are an AI agent" umbrella
page (the Java repo had one; this repo's agent surface was the per-layer guides only):
the mental model, the fresh-agent entry-point playbook (a greenfield project; an
existing repository that is not yet AI-enabled — offer AI-enablement first, fold
per-tool context into the shared memory layer), brownfield orientation for the
resources/ layout, the layer-choice tree, adding-a-feature snippets, cargo test idioms,
and port-honest invariants (serde rules; no service mesh; no graph.js). Wired into the
Foundations nav, a new llms.txt cross-layer orientation section, and the packaged AI
contract (files.list). The methodology's interim entry-points section slimmed to the
same pointer the Java twin carries.

## Increment 118 — Per-iteration suspend/resume records under `for_each` (2026-09-18)

Lock-step with the Java engine's PR #418 (the shared spec is the Java repository's
`draft-design-specs/subgraph-suspend-resume-for-each.md`, ruled 2026-09-18). A parent
invoking a suspending subgraph through `graph.extension` with `for_each` wrote ONE store
record for all iterations: the key was graph + cid, and every iteration inherits the
parent's business correlation ID by design — that inheritance is what makes a subgraph
resumable at all — so N concurrent iterations collided, and which suspension survived was
a race. The array INDEX now joins the key. Mechanism, each step on existing precedent: the
extension skill's `for_each` branch puts the index in the invocation's `header` map
(`x-iteration-index`) — never the body, which is the author's input-mapping contract, and
never the application-owned `graph-executor` flow file, whose new mapping would silently do
nothing for already-deployed applications; the executor lifts it into the reserved
`model.iteration_index`, which joins `RESERVED_MODEL_METADATA` (so a mapping cannot write it
and it is never persisted — `NON_PERSISTED_MODEL_KEYS` aliases the same set); `graph.suspend`
puts `index` in the persistence envelope and `graph.resume` sends it in the `type=get` body;
the Redis store keys records `graph:{graph_id}:{cid}:{index}`, appended ONLY when an index
is present, so a single delegation keeps its two-segment key and pre-upgrade records stay
reachable. The key is a cross-engine wire contract — a mixed Java/Rust fleet shares one
Redis — which is why this is a lock-step and not an option. A `flow://` target gets no
index (Java parity): the flow hop carries no graph iteration identity, so parent →
`for_each` → flow → suspending graph stays a declared non-goal. Constraints DECLARED, not
enforced (guide *Design rules*): positional consistency with appending supported; the flow
hop unsupported; nested `for_each` with suspension a non-goal — and the orchestrator
pattern's "one record per graph per cid" rule, which the fix made false, corrected. Tests:
the Java negative controls re-run against the twin — three Redis store scenarios (isolation
per iteration; an indexed record leaves the un-indexed key alone; a shifted position MISSES
rather than restoring another item's record), the reserved-key pin (now ten names; claim
`reserved-model-keys`, count-free), the index reader and the indexed envelope/lookup key —
plus an end-to-end fan-out over `unit-test-sub-suspend` through the file store
(`rust-orchestrator-foreach`), which the Java suite does not have: two records keyed by
iteration, each holding its own item, both resumed on re-invocation. Docs: the guide's
Design rules, state-store contract and Redis section; skills reference; machine-readable
command reference; Playground help (bundle rebuilt); claims registry. Ledger housekeeping in
the same increment: ADR-0012 accepted in place with the index folded in (it had never left
*Proposed*), ADR-0013/0014 accepted, and the `RFC.md` proposal register adopted so the ADR
ledger records decisions only.

**Found and fixed on the way — fork-join children ran untraced.** The end-to-end test's
Java-parity assertion that each iteration's working step sees the inherited business cid
failed: the step saw a random UUID, while the single-delegation orchestrator test passes the
same assertion. Telemetry showed why — under the single delegation every child span
(resume, task, counting step, suspend, store) shares the parent's trace id; under the
`for_each` fan-out only the parent's four spans exist. All three fork-join sites
(`graph.extension`, `graph.task`, `graph.api.fetcher`) launched each request on a
`tokio::spawn`ed task, and the distributed-trace bracket is a tokio task-local, so the
spawned child started outside it: its `po.request` found no current trace, the launched
flow or task ran untraced, and every downstream call inside it fell back to a minted
correlation id. Java's `po.request(batch)` issues and awaits the batch on the worker that
owns the trace, so the Java engine never had the gap — a telemetry-presentation-parity
defect (`inv-telemetry-presentation-parity`) that the trace-signature instrument of
Increment 64 did not cover because it had no fan-out shape. Fix: `common::join_batch`
awaits the batch concurrently ON THE CALLING TASK (`futures_util::future::join_all`; the
crate already rides in platform-core and sync-over-async), shared by the three skills;
responses stay in request order and the batch stays concurrent. Pinned by the new
end-to-end test's business-cid assertion, which is exactly the symptom.

## Increment 119 — Distributed cache lock-step: the shared Redis foundation, `v1.cache.redis`, the three-layer example (2026-09-19)

Lock-step with the Java engine's v4.12.9 distributed cache (Java spec
`draft-design-specs/distributed-cache.md`, Q1–Q8; this port's spec
`draft-design-specs/distributed-cache-port.md`). Three crates, in the Java dependency direction:

- **`mercury-redis-connection`** (`extensions/redis-connection`, new) — the shared Redis client
  foundation extracted from sync-over-async, as Java's Q2 ruled: `RedisConfig` reads a configurable key
  prefix (`soa.redis.*` for sync-over-async, plain `redis.*` for the cache) with every key falling back
  to the un-prefixed `redis.*` form, and gains `username` (RBAC) and the two-key cluster selection
  (`cluster.detect` / `cluster.mode` / `cluster.nodes`); `RedisBackend` is the standalone-or-cluster
  seam — an enum over the `redis` crate's auto-reconnecting `ConnectionManager`, a plain
  `MultiplexedConnection` (the probe's shape) and the `cluster-async` `ClusterConnection`, all behind one
  `query`, with the `INFO cluster` auto-detect and the inconclusive-probe fallback; `RedisHealthProbe`
  is sync-over-async's health check generalised (route + config prefix supplied by the binding).
  sync-over-async now depends on it: `RedisSettings` is a compatibility alias of the foundation's
  `RedisConfig`, and `soa.redis.health` is a thin binding reading `soa.redis.health.*` with the legacy
  `redis.health.*` fallback — behaviour-preserving, proven by its unchanged suites.
- **`mercury-distributed-cache`** (`extensions/distributed-cache`, new) — the cache as ONE composable
  action function, `v1.cache.redis`, gated by `redis.cache.enabled` (`#[optional_service]`), over opaque
  bytes: `PUT`/`GET`/`MGET`/`MPUT`/`DELETE`/`PUT_IF_NOT_PRESENT` + FIFO `LIST_PUSH`/`LIST_POP`/`LIST_LEN`,
  every key TTL'd from birth (`SETEX`, atomic `SET NX EX`, `RPUSH`+`EXPIRE` as one `MULTI`/`EXEC` step —
  the port's ruled equivalent of Java's `EVAL`, port spec §4), `MPUT` a pipelined per-entry `SETEX`, the
  optional `redis.cache.key.prefix` namespace stripped again from `MGET`, the same action names and
  error messages as Java; a lazily built process-wide runtime over ONE multiplexed connection that
  re-resolves configuration on every failed build (a late credential is picked up, the app boots with
  Redis down) and releases it through the new `Platform::on_shutdown`; `redis.health` as the
  foundation probe's plain-namespace binding.
- **`examples/distributed-cache-example`** (new) — the same profile CRUD on all three layers over one
  cache: Layer 1 in code (`v1.profile.l1`), Layer 2 as ONE flow (`l2-profile.yml`, **byte-identical** to
  the Java example's), Layer 3 as ONE graph (`profile-cache.json`, byte-identical) through the standard
  `/api/graph/{graph_id}` endpoint; the value is a plain MsgPack map (`rmpv`, the Java
  `MsgPack.packMapOrList` form) under `cache-demo:`, so the two engines' examples read each other's
  profiles — the cross-engine interop harness. Dev mode pre-wired (Playground + broker script) as in Java.

**Platform additions.** `Platform::on_shutdown(hook)` + `Platform::run_shutdown_hooks()` — the Java
`Platform.onShutdown(Runnable)` lifecycle (v4.12.9): hooks run once, newest first, each isolated, from
`AutoStart::run` after the serving loop; the RESP test double gained `MGET` and `SET` options
(`NX`/`XX`/`EX`/`PX`/`KEEPTTL`).

**Found and fixed on the way — a REST parity gap.** A function's failure (`Err(AppError)`) reached
the HTTP client as `text/plain`, where the Java engine renders the standard error body
`{status, message, type: error}` (`AsyncHttpResponse.handleException`: error status, no headers, a
string body that does not look like JSON or XML). The Rust server had that shape only for its own
routing errors; the example's Layer 1 miss exposed it. Mirrored with the same guard and pinned in the
REST suite.

**Found and fixed on the way — a typed function could not set status or headers.** A Java
`TypedLambdaFunction<I, EventEnvelope>` returns an `EventEnvelope` to set the reply's status, headers and
body (`WorkerHandler.updateResponse`: `result instanceof EventEnvelope`); the Rust `TypedAdapter` always
wrapped `O` as the body, and because `EventEnvelope` derives `Serialize` a `TypedFunction<I,
EventEnvelope>` compiled and silently nested the whole envelope inside the reply body (Eric's question
during the lock-step). The adapter now downcasts the output — the Java `instanceof` — and honours an
`EventEnvelope` as the reply; pinned over REST by
`typed_function_may_return_an_envelope_to_set_status_and_headers`; the authoring guides say so.

**Tests.** Foundation: the `RedisConfig` twins (defaults, discrete keys, two-key cluster selection,
RBAC username, `soa.*` → `redis.*` fallback and precedence, prefix isolation, seeds, auth/TLS
descriptors), the backend twins against the double (auto-detect resolves standalone; explicit mode skips
detection; a pipeline on the one connection; opaque bytes; explicit cluster mode routes to the cluster
branch — proven by its `CLUSTER` exchange; inconclusive detection falls back), the probe helpers.
Cache: the action set, the config (incl. "ignores the `soa.*` namespace"), and ONE booted contract
suite mirroring `RedisCacheTest` + `RedisCacheStoreTest` + `CacheRedisHealthCheckTest` — every
operation with its TTL-from-birth proven on the double's wire-visible expiry, the prefix stripped from
`MGET`, `MPUT` pipelined not transactional (journal), `LIST_PUSH` one `MULTI`/`EXEC` (journal), the
rejections, `redis.health` info + live probe, lazy build and rebuild after `shutdown()` — plus the
disabled-gate suite ("dependency present, feature off": neither function registers). Example:
`ProfileCacheTest` twins over the real HTTP stack — Layers 1/2 CRUD, the Layer 3 graph incl. its closed
dispatch table (400 on an unknown or absent action), cross-layer interop, and the stored bytes decoded
as a plain MsgPack map. `cargo fmt --check`, `clippy --workspace -D warnings`, `cargo test --workspace`,
`check-doc-claims`, `check-llms-links`, `mkdocs build --strict` clean.

**Docs.** `guides/distributed-cache.md` (adapted from the Java guide: Rust snippets, the `MULTI`/`EXEC`
delta, the `Value::Binary` body rule); the configuration reference's `redis.*` block rewritten as the
shared foundation namespace (+ `username`, `cluster.*`) with new `soa.redis.*` and `redis.cache.*`
blocks; reserved names (`v1.cache.redis`, `redis.health`, `soa.redis.health`); `llms.txt`; the mkdocs
nav; the AI-contract inventory; README and getting-started pointers; crate READMEs.

## Increment 120 — Distributed cache certified Java ⇄ Rust: the live interop drive, and Layer 1 surfaces a cache failure (2026-09-20)

The certification step the Java repository's cache thread asked for: the two `distributed-cache-example`
applications — Java (mercury-composable main, engine 4.12.12) and Rust (this repository after PR #285) —
side by side against one `helpers/redis-standalone`, driven through 112 checks: `/info` and `/health`
identity, a 6 × 6 writer/reader matrix across the three layers of both engines (18 cross-engine reads),
raw key inspection in Redis (layout, TTL from birth, values decoded as plain MsgPack maps), six
cross-engine deletes with the miss confirmed on a third layer, field-by-field error-shape parity, a 54 s
Redis outage (every probe an error, never a miss, never `stored`) and recovery without an application
restart. **112/112 hard checks passed**; one informational comparison recorded (the same payload is not
byte-identical across engines — the Java packer keeps insertion order, `serde_json` sorts keys; both
decode to the same map, and MsgPack map order is not part of the contract). Report:
`docs/test-reports/distributed-cache-interop.md` (twin in the Java repository; packaged in the AI-contract
inventory, as every test report here is).

- **Found and fixed — Layer 1 turned a cache failure into a miss.** The discovery run's outage leg had the
  Rust Layer 1 GET answer 404 *Profile not found* while `v1.cache.redis` was failing (`broken pipe`):
  `ProfileCacheL1` tested the reply's *body* (`Value::Binary` or null) without checking its **status**,
  and an `Err` from a function arrives as a reply whose status is the error code and whose body is the
  message string — so a fast failure read as "nothing cached", and a POST would have acknowledged
  `stored`. Layers 2 and 3 never had the gap: the flow and graph engines check a task's status for the
  author. Fix: a `checked()` guard rethrows an error-status reply as the function's own error (GET,
  POST and DELETE). Test `tests/l1_cache_failure.rs`: the real cache is switched off
  (`redis.cache.enabled=false`) and a `#[preload]` stub takes the `v1.cache.redis` route failing fast
  with 503 — Layer 1 GET/POST/DELETE answer 503 with the message, and Layers 2 and 3 propagate the same
  503 through the exception handler, so the assertion depends neither on a Redis outage nor on which
  of two timeouts fires first. The Java example had the identical gap (masked by its RPC timeout racing
  Lettuce's command timeout) and is fixed the same way in its companion change.
- **Dependency trim.** `mercury-event-script` is no longer a direct dependency of the example: nothing in
  it names `event_script::`, and the flow engine (with its preload registrations) links transitively
  through `mercury-knowledge-graph` — the example's suites, Layer 2 included, prove it. `mercury-platform-core`
  stays: Cargo has no Maven-style transitive classpath, and the example names `platform_core::` items
  directly (the `preload`/`main_application` macros, `AppError`, `EventEnvelope`, `PostOffice`). The rule
  for an application crate: declare what you name.
- **Port spec closed.** `draft-design-specs/distributed-cache-port.md`: status MERGED (#285); the five §9
  recommendations CONFIRMED by the maintainer 2026-09-19 (cluster via the seam + `cluster-async`,
  `Platform::on_shutdown` now, publication joins the K5 hold, port 8305, the `RedisSettings` alias).
- **Recorded, not changed** (report *Findings*): failure latency differs by client library (Lettuce
  buffers to its 5 s command timeout, redis-rs fails fast then retries ~4.5 s); an in-function RPC
  timeout surfaces as 500 on Java (`TimeoutException` path) and 408 here (`Result` path) — both errors,
  neither a miss; after an outage longer than ~30 s the Java pod's shared Lettuce connection recovers
  on its 30 s backoff cap while `/health` (a fresh probe connection) is already green — a follow-up
  ruling for the Java side. The Rust `ConnectionManager` reconnects on the first command.

Gates: `cargo fmt --check`, `clippy --workspace --all-targets -D warnings`, the example's suites,
`check-llms-links`, `check-doc-claims`, `mkdocs build --strict` clean.

**Addendum (2026-09-20) — Finding 3 closed on the Java side.** The 500-vs-408 asymmetry for an in-function
RPC timeout was a Java platform-core mapping gap (status read from the outermost exception, message from
the root cause); the Java engine now resolves the status from the cause chain, and a live re-probe shows
its Layer 1 outage replies as 408 `Timeout for 5000 ms` — this engine's behaviour was already the
reference outcome. Report Finding 3 amended in both twins; nothing changed here.
**Validation (2026-09-20, after mercury-composable #427):** the full two-engine drive re-run against both mains —
116/116 hard checks, every RPC-timeout failure 408 on both engines, no pre-fix 500-with-timeout shape; the report
gained a *Validation run* section (both twins).

## Increment 121 — Redis failures classified on the cache path: 408 for a timeout, 503 for an unreachable Redis (2026-09-20)

Java ⇄ Rust lock-step (mercury-composable companion change), from the interop drive's second question:
after the Java cause-chain fix the Layer 2 and 3 rows still read 500 during a Redis outage. The flow and
graph engines pass a task's status through faithfully — the status they were given was the platform's
default for a client-library exception that carries none (Lettuce's `RedisCommandTimeoutException`, the
redis crate's I/O and timeout errors), and Layer 1 read 408 only because its own RPC timer won a race by
milliseconds. So the classification moved to where the failure is known.

- **This engine.** `redis_connection::classify_command_error` — a redis-crate timeout → **408** `Redis
  request timed out - …`; a refused, dropped, I/O or cluster failure → **503** `Redis unavailable - …`;
  anything the server answered → 500 `Redis error - …` — and `command_timeout` (the per-command deadline
  → 408), applied by `RedisBackend::query` / `query_pipeline`, so every consumer of the foundation's
  command path inherits it (sync-over-async does not use that path; its 45 tests are unchanged). The
  connect error on a caller's path (`From<ConnectError> for AppError`, the cache runtime's lazy build)
  is 503 for a refused or timed-out connect and stays 500 for an unbuildable configuration.
  Test `tests/backend.rs::command_and_connect_failures_are_classified`; the cache guide's failure bullet.
- **Java.** `RedisFailure.classify` in the `redis-connection` foundation (Lettuce timeout → 408 with
  Lettuce's message; `RedisConnectionException` / `ConnectException` / closed or rejected connection →
  503; `RedisCommandExecutionException` left to the default), applied by `RedisCache`.
- **Validation.** The fifth full drive against both classified builds — **122/122 hard checks**; not one
  outage probe on any layer of either engine answers 500 (Java: five timeouts, all 408; this engine: two
  timeouts 408, three unreachable 503). Report section *Validation run after the cache-failure
  classification*, both twins.

Gates: `cargo fmt --check`, `clippy -D warnings` (both crates), the two crates' suites, sync-over-async and
the example, `mkdocs build --strict`, `check-llms-links`, `check-doc-claims`.

## Increment 122 — REST parity for production mode: entries without a registered service are skipped, and `/` falls back to the `/index.html` entry (2026-09-20)

Found by Eric running `cargo run -p minigraph-playground -- -Dapp.env=prod`: the dev-only functions were
correctly left out (`#[optional_service("app.env=dev")]`), yet every dev-mode `rest.yaml` entry still
registered as a live URL answering `Route … not found`, and `/` served the React Playground bundle from
static content while `/index.html` (the `get.index.html` entry) correctly served the plain page. Both
are Java behaviours the port lacked:

- **Unregistered service ⇒ the entry is skipped at load** (Java `RoutingEntry.resolveServices`:
  `po.exists(service)`, else `Skip [methods] url - Service x not available` as a warning). The REST
  server starts after preload and before the main application on both engines, so the check sees exactly
  what Java sees. `RoutingTable::retain_available` drops the entries and `start_http_server` logs each one
  in Java's words; HTTP(S) targets are not routes and are never checked. Test:
  `rest_automation::entry_without_a_registered_service_is_skipped_at_load` (a `ghost.service` entry answers
  the plain 404 `Resource not found`) and a routing unit test.
- **`/` falls back to the `/index.html` entry** (Java `HttpRequestHandler`: when nothing matches and the
  URI is exactly `/`, retry the lookup with `/index.html`) before static content is considered — so an
  application's home page follows `app.env` on both paths: the React UI in dev, the plain page otherwise.
  Test: `rest_automation::root_falls_back_to_the_index_html_entry` (static pages under `public/` still
  serve when no entry claims them).

Verified live on the Playground in `prod`: the dev-mode URLs are gone from the routing log, `/` and
`/index.html` both serve the plain page; in `dev` both serve the Playground. Gates: fmt, clippy -D warnings,
the platform-core lib and REST suites, `mkdocs build --strict`, `check-llms-links`, `check-doc-claims`.

## Increment 123 — A static decision table is graph data: the pattern documented and pinned (2026-09-20)

Eric found that an AI agent had hard-coded a static decision table (a restriction rule by state) inside
a composable function bundled with a graph, and asked whether the engine lacked a way to hand a node's
properties to a `graph.task` function. It does not — on either engine — and nothing said so:

- **Mechanism, unchanged.** `initialize_with_node_properties` copies every node's properties into the
  state machine at instantiation (a skill node's non-reserved properties at `{node}.{key}`, a skill-less
  node's whole map at `{node}`), and the shared LHS resolver reads any selector, so
  `state-rules -> table` hands the whole table to the function in one `input[]` entry; a nested table
  can be one JSON text property that `f:json(...)` parses at mapping time (plugin arguments accept any
  mapping source). Each rule is a JSON array written as text (`keys=[ "a", "b" ]`), which reads as a table
  in the Playground and is reconstructed by the function (`serde_json`; Java `SimpleMapper`); `key[]=` lines
  build a real list property instead.
- **Documented** in `skills-reference.md` (graph.task), the in-Playground `help graph-task.md` and
  `ai-agent-guide.md` (pre-send checklist + recipe step 4): the table is a skill-less `DecisionTable`
  node wired under the island, certified by the product owner on the graph, and a new table is a new
  graph version, never a code change. The why is stated too (Eric): readability, and one table in place
  of a ladder of IF-THEN-ELSE — a chain of `graph.math` decision nodes or conditionals in a function —
  so a human or an agent picks the simpler design path.
- **Pinned** by `unit-test-task-9` (twin of the Java fixture) with a generic `v1.decision.table` test
  function in `graph_runtime.rs`: the JSON-text table and the `f:json` variation both resolve TX/NY, and
  an unknown key returns the function's own 404 as the graph output.

No engine change. Gates: `cargo fmt --check`, `clippy -D warnings` (tests), the graph runtime suite,
`mkdocs build --strict`, `check-llms-links`, `check-doc-claims`.

## Increment 124 — The `lookup` simple plugin: a static decision table resolved with no function at all (2026-09-20)

Eric wrote the Java `f:lookup(table, value)` plugin after Increment 123 so that the common case of a
decision table needs no composable function: a `graph.data.mapper` decision node resolves the rule and
maps it out. Ported in lockstep, with his two review fixes applied on both sides:

- **Plugin** (`crates/event-script/src/plugins.rs`, Java `SimpleLookup` + `SimplePluginUtils.normalizeDecisionTableEntry`):
  the table is a map whose `keys` lists the rule names in priority order and whose rule fields list the
  values that select them; `keys` and each rule may be a list or a JSON array written as text (a node
  property authored as `keys=[ "a", "b" ]`), and — the review addition — the table itself may be JSON text.
  Values compare as text, case-insensitively; a miss returns the optional third argument (Eric's suggestion
  — `f:lookup(table, value, text(unknown))`), or Nil when there is none.
  Errors carry the Java messages verbatim (`Expected two or three input values - actual=N`, `Missing keys in input`,
  `Missing key in input: X`, `Input is not a list of values`); the review's second fix — a first argument
  that is neither a map nor JSON text is an error, not a silent Nil — is
  `First argument must be a decision table as a map or JSON text`. `BUILTIN_PLUGIN_COUNT` is 51.
  Test: `plugins::tests::lookup_matches_java_semantics` (twin of `SimpleLookupTest`).
- **Recipe, both engines' docs.** The graph.task block in `skills-reference.md` now shows both paths over
  one table node — the common case, one entry
  (`mapping[]=f:lookup(state-rules, input.body.state, text(unknown)) -> output.body.rule`) and the
  composable function for a ruling that needs more than a lookup (Eric: even
  complex rulings generalize into a small number of decision-table functions in the field); the
  `graph.data.mapper` section, both help files, the AI-agent checklist, the Event Script plugin catalog
  (`syntax.md`, with an L2 worked example: `classpath(json:…)` → `f:lookup(…, text(unknown))`).
- **Pinned** by `unit-test-lookup-1` (byte-identical twin; the compiler manifest count is 53): TX →
  `community-property`, `ny` → `separate-property` (case-insensitive), ZZ → `unknown` via the third
  argument. A probe in the same fixture pins the mapping semantics a default must respect: a null source
  REMOVES the target in both the graph mapper and Event Script, so a default comes from the plugin's third
  argument (or a later `f:defaultValue`), never from default-then-overlay — the namespaces doc and this
  engine's data-mapper help say otherwise (Eric's ruling pending).

Gates: `cargo fmt --check`, `clippy -D warnings` (event-script + knowledge-graph, tests), both crates'
suites, `mkdocs build --strict`, `check-llms-links`, `check-doc-claims`.

## Increment 125 — Guide parity round from the Java W2 probe: REST-bound input, reply status and headers, the output-mapping source rule (2026-09-21)

The Java engine's doc-improvement loop measured guide sufficiency with a source-blind fresh-agent probe
(11/15 → 15/15 after fixes; mercury-composable #434). Each fix was checked against this port's guides
and, where it depends on engine behaviour, against the source (`automation/server.rs`, `post_office.rs`,
`actuator.rs`, `knowledge-graph/src/common.rs`). Four applied, one optional item was taken, and the rest
were already correct here:

- **R1 — the REST-bound worked example in `event-driven/ai-agent-guide.md`** read `body["name"]` from
  the raw envelope, but `build_event` delivers the whole AsyncHttpRequest map as the body and copies no
  HTTP header into the event headers — the documented `Hello, Mercury!` would have run as
  `Hello, world!`. It is now a `TypedFunction<AsyncHttpRequest, serde_json::Value>` reading the query
  parameter or the body; the `headers` bullet says HTTP headers live in the request
  (`request.header(name)`, case-insensitive) or in a flow's `input.header.*`; the free-form pattern
  carries the "bound to REST it receives the whole request" caveat; the pre-write checklist gained the
  REST-binding item.
- **R2 — `rest-automation.md` "Replying with a status and headers"**: what `server.rs` does with a
  reply — status → HTTP status; headers minus the protected `my_*` metadata, `x-stream-id`/`x-ttl`
  withheld, `content-type` (overrides `Accept` negotiation) and `set-cookie` honoured, then the entry's
  `headers.response` rules and the correlation-id echo; `Err(AppError)` → the standard error body unless
  the text already looks like JSON or XML.
- **R3 — the `graph.task` output-mapping source rule** (a constant, a `f:` plugin call,
  `result`/`result.{key}`, `model.*` or the node's own namespace; `input.*` is input-side only; stage a
  request value at a mapper node) stated in `skills-reference.md`, `help graph-task.md` (byte-identical
  with Java) and the commands catalog note. The engine enforced it all along in
  `set_fetcher_output_entry`; its two errors now carry the Java #394 wording — they name the entry
  (`'{lhs} -> {rhs}' in node {node}`) and give the `input.*` clue — instead of the stale
  "API fetcher"/"data dictionary" labels.
- **R4 — `event-script/syntax.md`**: a JSON array body becomes a list (`ParsedBody::Json` → `to_value`),
  pointing at "Special consideration for Lists as input" (`Vec<T>`).
- **R5 (optional, taken)** — `greeting.api` in `examples/hello-world`, already the RPC idiom the tutorial
  builds on, now checks `has_error()` before reading the reply body: a callee that fails replies with its
  error status and message, which `request` returns as `Ok`; only a timeout is `Err` 408. That is the
  twin of the Java `hello.rpc` demo, and `api-overview.md` points at it as the runnable example. The
  tutorial snippets follow the source.
- Already correct here, no change: the `/health` shape and the info/health contract, `Vec<T>` list
  input, the `#[zero_tracing]` example, `location.graph.temp`, the cache guide's Layer 3 snippet, the
  skills count, the envelope reference's header wording.

Gates: `cargo fmt --check`, `clippy -D warnings` (hello-world + knowledge-graph, all targets), the two
crates' suites, `mkdocs build --strict`, `check-llms-links`, `check-doc-claims`.

## Increment 126 — Application lifecycle: a headless app declares it keeps running, and the entry point stops on `SIGTERM` as on Ctrl-C (2026-09-21)

Two lifecycle gaps in the standalone entry point, both found by running a real headless binary — the
Rust `kafka-demo` — against a live broker during the minimalist-kafka K4 drive
(`docs/test-reports/minimalist-kafka-interop.md`, Findings 1 and 2):

- **`Platform::keep_running(reason)`** (mercury #300). `AutoStart::run` parked the process until Ctrl-C
  only when it served HTTP or websockets, so an application with no REST server — a Kafka flow adapter
  consuming topics — booted, started its consumers and exited 200 ms later. On the JVM a component's
  non-daemon threads hold the process; here the component declares it: the flow adapter calls
  `keep_running` once when its consumers start (and registers their stop as a shutdown hook), and
  `AutoStart::run` honours the flag exactly like serving. `Platform::is_kept_running()` reads it.
  Embedders that await `AutoStart::main` are unaffected.
- **`SIGTERM` stops the process like Ctrl-C** (this increment). The entry point waited on
  `tokio::signal::ctrl_c()` alone, so a Kubernetes pod stop killed a Rust application without its
  shutdown hooks — a Kafka member's partitions were then held by the broker until the 45 s session
  timeout instead of an immediate, explicit `LeaveGroup`. `AutoStart::run` now waits on either signal
  (the `SIGTERM` listener is registered before the wait, on Unix), logs which one arrived, and runs the
  shutdown hooks as before. The flow adapter's hook waits — bounded by a 10 s grace — for every binding
  consumer to finish its in-flight record before the process goes on, so a stop commits the last record
  and leaves the group explicitly (the Java module honours its running flag per iteration the same way).
  Proven live: `SIGTERM` at T, `SIGTERM received - stopping` at T+21 ms, both consumers stopped, the
  broker's explicit `LeaveGroup` for both groups at T+22 ms, rebalance immediate.

Gates: `cargo fmt --check`, `clippy --workspace --all-targets -D warnings`, `cargo test --workspace`
(the new `sigterm_ends_the_shutdown_wait` raises the signal against the test process itself; the flow
adapter's e2e ends with the bounded stop reporting nothing left running), `check-doc-claims`,
`check-llms-links`, `mkdocs build --strict`.

## Increment 127 — The minimalist-kafka port complete (K1–K5): the Kafka flow adapter, `simple.kafka.notification`, `kafka.health`, the Schema Registry wire format, and sync-over-async over Kafka (2026-09-21)

One entry for the whole port — the arc ran as gates K1–K5 recorded in `draft-design-specs/minimalist-kafka-port.md`
§8 (the Java `system/minimalist-kafka` module and its guide are the canon), and closes the two items that
waited on it: the sync-over-async facade tasks and the crates.io publication of `mercury-sync-over-async`
together with the new crate.

- **K1 — outbound + health + templates** (`crates/minimalist-kafka`, mercury #272–#274): `simple.kafka.notification`
  (bytes / map / list body, `topic` + `partition` directives, the auto-stamped correlation id, a fresh W3C
  `traceparent` per hop, the reserved-header exclusions), `kafka.health` (placeholder warm-up, waiting versus
  outage, the `{text, code}` 503), the externalized `kafka-producer.yml` / `kafka-consumer.yml` templates with
  `${ENV:default}` substitution and the JVM-only-key filter, the opt-out flags, library auto-activation through
  the annotation inventory; the client's `murmur2_random` partitioner replaces the Java partitioner class.
- **K2 — the inbound core**: `kafka-flow-adapter.yaml` parsed and validated fail-fast, one consumer task per
  binding, commit-after-process, bounded retry then a confirmed dead-letter write with `dlq.origin.topic` /
  `dlq.error`, the DATA-LOSS drop for partition liveness, escalating error backoff.
- **K3 — the inbound completions** (mercury #299): second-level routing (`flows` rules — `input.header.*` /
  `input.body…` selectors, exact / wildcard / regex matchers, first match wins, the mandatory `default`,
  `flow://` and `task://` targets validated against the live registries), `topic-pattern`, `partition` pinning,
  `auto-commit` with `max-poll-records` mapped to the client's prefetch depth, per-binding header overrides,
  `serializer: 'json'`, `ttl`, the derived `max.poll.interval.ms`.
- **K4 — the live dry-run and interop** (mercury #300, the `kafka-demo` twin, `docs/test-reports/minimalist-kafka-interop.md`):
  both routing styles, the DLQ path, both chained legs under one trace id, a mixed Java+Rust consumer group, a
  hard-killed member's partitions taken over, the graceful `SIGINT`. Findings fixed on the platform:
  `Platform::keep_running` and the `SIGTERM` stop (Increment 126); then the optimistic `group.protocol=auto`
  (mercury #302; both engines ship `auto`).
- **K5a — the Schema Registry** (re-ruled in from the deferred Q2): the Confluent wire format for JSON Schema and
  Avro on this engine's own codec (`apache-avro`, `jsonschema`) — subject-driven produce (`subject` / `version`
  headers, the schema pre-registered, never registered by the producer), decode by embedded id on a
  `schema.enabled` binding (a decode failure is poison: dead-lettered at once), the positive-only id cache and
  the pinned-version cache on `ManagedCache`, the interpreted `schema-registry.yml` template (OAuth 2.0 client
  credentials with a cached bearer token, static token, SASL inheritance, basic auth, the Confluent Cloud
  headers; unknown keys logged); CSFLE, data-contract rules, schema references and Protobuf refused with a 501
  rather than degraded. Spec §7 items 12–16.
- **K5b — sync-over-async over this transport**: `mercury-sync-over-async` gains the three facade tasks
  (`sync.prepare`, `sync.await`, `soa.reply` — transport-neutral, the Java contracts) and its own auto-start
  (the Java `SyncOverAsyncAutoStart`); the `sync-over-async-demo` mirrors the Java demo's `facade` / `backend`
  roles with the raw, JSON Schema and Avro legs next to its streaming roles. The MVP e2e
  (`extensions/sync-over-async/tests/rest_flow_mvp.rs`, the Java `RestFlowMvpTest` twin) runs REST → flow →
  mock cluster → flow → the RESP double → 200 with the echoed request and a continuous trace id, and 408 when
  the backend drops the request. Driven live (report addendum, Scenarios 8–13): every leg on Rust alone, both
  cross-engine pairings with the Confluent frames decoded both ways by both engines, a mixed backend group, and
  the Java facade delivering replies to the waiting Rust facade through the Redis return route — the route
  works across pods and across engines. Finding 5: the configuration-only link line (spec §7 item 6) applies to
  every crate a binary activates by configuration alone — the demo shipped without `http.flow.adapter` until
  two `use … as _;` lines were added.
- **Docs**: the `docs/guides/minimalist-kafka.md` twin for the AI contract with a "Differences from the Java
  engine" table (branch `docs/minimalist-kafka-guide`), the configuration reference's Kafka section, two
  registered behaviour claims, the README non-goals and port-scope pages updated (`twin-kafka` stays deferred).

Gates per branch: `cargo fmt --check`, `clippy --workspace --all-targets -D warnings`, `cargo test --workspace`,
`check-doc-claims`, `check-llms-links`, `mkdocs build --strict`. Release: v4.12.14 on both engines after the
lock-step round (Eric, 2026-09-21), publishing `mercury-sync-over-async` and `mercury-minimalist-kafka`.

## Increment 128 — Lock-step round with Java 4.12.12/4.12.13: the CompileGraph task↔skill gate, the case-insensitive `input.header.*` fallback, snake_case log-context keys with an automatic UTC timestamp (2026-09-21)

The three Java items the 4.12.12 catch-up left "for the next lock-step round", plus one parity check,
ahead of the shared v4.12.14 release (Eric, 2026-09-21: "wait for completion of locksteps and then
v4.12.14 for both Java and Rust repos"):

- **The task↔skill gate** (Java 4.12.12 #406, `GraphModelValidator.validateWorkingNodeHasSkill`). A node
  carrying a `task` route with no `skill` was accepted as a structural node — traversed, the function never
  called, nothing reported. `model_validator::validate` now runs the gate first: a `task` with no `skill`, a
  `task` under a skill that never calls one (only `graph.task`, `graph.suspend` and `graph.resume` consume a
  task route), and one of those skills with no `task` are each rejected by node name as hard errors, with the
  Java messages. Pinned by the byte-identical `unit-test-task-skill-err1..3` fixtures; every shipped model
  still compiles; the skills reference states the rule (neither engine's guide had).
- **`input.header.*` falls back to a case-insensitive scan** (Java 4.12.12 item 3). Event Script lowercases the
  reference, which matches the HTTP adapter (headers arrive lowercased) — but the Kafka flow adapter delivers
  record headers in the producer's wire casing, so a `Content-Type` header could not be addressed by any
  mapping. The scan runs only when the direct lookup missed, so the HTTP path pays nothing; normalizing at the
  adapter was rejected on the Java side because it would change what the `*` passthrough hands a function.
- **Application log context: snake_case keys and an automatic UTC timestamp** (Java 4.12.13 #414). The built-in
  template's output keys are now `cid`, `trace_id`, `trace_path`, `span_id`, `parent_span_id`, `service`,
  `timestamp` — matching the distributed-trace block on the same record, so a collector maps one vocabulary.
  A template that maps `$utc` to no key gets it added as `timestamp` (`utc` if taken; a warning if both are),
  so the block always carries a machine-parseable UTC time. `PostOffice::update_context` refuses the reserved
  names in both spellings, and developer keys render first so a template key is never shadowed. **Upgrade
  note:** a query keyed on `context.traceId` moves to `trace_id` — or keeps the old names by writing them on
  the left side of its own `app-log-context.yaml`; the hello-world example's template and the observability
  guide show the new default.
- **Guarded async completion (P2): parity confirmed, no change.** The graph skills' output mapping is a
  synchronous `Result` on this engine — an illegal `input.*` source fails the node with the #394 wording
  already in place (`fix(knowledge-graph)` of Increment 125) — so the Java `guardedCompletion` has no gap
  to close here.
- **Dev mode in the Layer 3 starter template (P10): a ruling is needed** — this port's starter runs the
  production shape and authors in the `minigraph-playground` app alongside, a deliberate delta so far.

Gates: `cargo fmt --check`, `clippy --workspace --all-targets -D warnings`, `cargo test --workspace`,
`check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.


## Increment 129 — The OpenTelemetry trace forwarder ported: `mercury-opentelemetry-forwarder` exports every span over OTLP/HTTP, opt-in by `otel.forwarding=true`, certified live against Dynatrace (2026-09-22)

Eric, 2026-09-21: "Open-Telemetry forwarder feature is missing in Rust." The Java `opentelemetry-forwarder`
extension (v4.12.11, `otel.forwarding`) had no analogue here — the port-scope page listed it as deferred and
the observability guide told readers to write their own `distributed.trace.forwarder`. Ported ahead of the
shared v4.12.14 cut, so the Rust CHANGELOG at that number carries it.

- **The crate** — `extensions/opentelemetry-forwarder`, lib `opentelemetry_forwarder`. A `#[preload]`
  function at `distributed.trace.forwarder` (two workers, `#[zero_tracing]`), gated by
  `#[optional_service("otel.forwarding")]` exactly like the Java `@OptionalService`: linking the crate
  registers nothing. A `#[before_application]` hook under the same switch validates the configuration
  once (a non-http(s) endpoint fails the start with a message naming the key), announces the forwarder —
  header **names**, never values — and installs the shared exporter; the function resolves it lazily on
  its first dataset, because the lifecycle constructs every annotated function before it runs the hooks.
  Configuration keys are the Java module's (`otel.exporter.otlp.endpoint|timeout|headers`,
  `otel.service.name`), values `${ENV_VAR:default}`-substituted.
- **No OpenTelemetry SDK.** The Rust OTLP stack (`opentelemetry-otlp` → `opentelemetry-proto` → `prost` +
  `tonic`) would have been the heaviest dependency in the workspace for eight frozen message types with
  scalar fields. `src/otlp.rs` writes the `ExportTraceServiceRequest` protobuf itself (varints, fixed64,
  length-delimited; `oneof` members always present, proto3 defaults omitted; span `flags` = sampled +
  local as the Java SDK writes) and reads the response's `partial_success`; the request goes as
  `application/x-protobuf` through the platform's `async.http.request` client — the same seam the schema
  registry client uses — so the crate adds no dependency to an application. The mapping (`src/span.rs`)
  is `TraceMetricsSpanData` line for line: exact W3C ids or the dataset is skipped, `service` → name,
  `from=http.request` → SERVER, `success`/`exception`/`status` → status, the attribute set and
  `annotation.*`, float `exec_time` parsed through its text so `0.007` stays `0.007`; an ISO-8601 parser
  inverts the engine's own formatter (no date crate).
- **Retry and diagnostics are the Java exporter's.** Transport failures and 408/429/502/503/504 retry on
  the SDK's default schedule (5 attempts, 1 s × 1.5); any other status is final. The platform client
  renders its own transport failures as a 500 with no response headers — that absence is the
  discriminator from a real server 500 (retried vs. final). A rejected export is actionable from one
  warning line: `HTTP 401 - Token Authentication failed | the backend rejected the credential itself -
  check otel.exporter.otlp.headers (...)`, with the 404 signal-path and 403 ingest-scope hints and a
  256-character body bound. Header values never reach the log.
- **Late credential, the Rust way.** `otel.exporter.otlp.headers` is re-read on every export. The Java
  module's "vault bootstrap publishes a system property after `@PreLoad`" maps to a runtime override
  (`overrides::set`, consulted first on every lookup); `${ENV_VAR}` references resolve once when the
  configuration loads (`ConfigReader::new_base` → `resolve_references`), so the environment is not the
  live path — the suite proves the override is. Recorded in the guide and the crate README.
- **Three deltas, declared:** `otel.exporter.otlp.compression` honours only `none` (a `gzip` setting
  warns and exports uncompressed — one span per request), `otel.exporter.otlp.connect.timeout` has no
  effect (`http.client.connection.timeout` governs the connect phase; a warning says so), and the
  instrumentation scope is `mercury-opentelemetry-forwarder` so a backend can tell the engines apart.
- **Tests.** 30 unit tests (wire-format golden vectors, the mapping twins of `TraceMetricsSpanDataTest`,
  the diagnostics twins of `ExportFailureDiagnosticsTest`, header parsing, ISO-8601 round trip with the
  engine formatter); `tests/otlp_export.rs` against an in-process collector double that decodes the
  protobuf (`tests/support/mock_collector.rs` — the `MockOtlpCollector` + `FlakyOtlpServer` twins):
  round trip of the ids and the credential on both vendor paths, 503→429→200 retried, a killed first
  connection retried, 404/401/403/400 final and diagnosed, the late credential via override, an invalid
  endpoint refused; `tests/trace_pipeline.rs` drives the REAL forwarder registered by configuration
  alone through a traced `fun.1 → fun.2 → fun.3` chain and asserts the lineage, resource, scope and
  credential at the collector (the `OtlpTracePipelineTest` twin).
- **`hello-flow` carries the crate with the switch off** (the Java composable-example shape): the
  dependency, one `use opentelemetry_forwarder as _;` link line, the `otel.*` block reading
  `OTLP_API_ENDPOINT` / `OTLP_AUTH_HEADER` / `OTLP_TOKEN` / `OTLP_SERVICE_NAME`, and
  `tests/otel_forwarding_switch.rs` pinning "dependency present, feature off".
- **Certified live against Dynatrace** (`docs/test-reports/otel-dynatrace-certification.md`): hello-flow
  launched with `-Dotel.forwarding=true`, one `GET /api/hello/{user}?lang=fr` per leg — five spans
  (`http.flow.adapter` SERVER, `task.executor`, `language.router`, `greeting.composer`,
  `async.http.response`) — and the A-B-A credential experiment: real token 0/5 failures, bogus token 5/5
  `HTTP 401 - Token Authentication failed`, real token 0/5 again. The first drive was itself a lesson:
  its legs B and A′ hit leg A's process, still holding port 8100 after SIGTERM, and reported 0 failures
  for the wrong reason — the redriven script waits for the port to change hands and hard-kills after
  10 s. Eric verifies the traces in the Dynatrace UI.
- **Docs.** Observability guide §"The OpenTelemetry forwarder (ready-made)" replaces the "not ported"
  note (Rust-port box with the deltas); the `otel.*` keys join the configuration reference; port-scope,
  README and `llms.txt` updated; three claims registered (`otel-forwarding-default-off`,
  `otel-forwarder-preserves-w3c-ids`, `otel-forwarder-credential-per-export`); the report packaged in the
  AI contract.

Gates: `cargo fmt --check`, `clippy --workspace --all-targets -D warnings`, `cargo test --workspace`,
`check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.

## Increment 130 — The shutdown contract pinned: a flow consumer's close is an explicit `LeaveGroup`, observed at the broker (2026-09-22)

Eric, 2026-09-22: "Rust port: does it have the same shutdown behaviour check for rdkafka consumers?" The Java
module gained `KafkaShutdownTest` with its LeaveGroup fix (mercury-composable #440) after the two-engine
OpenTelemetry drive found Java members fenced by session expiry while this engine's members left at once. The
behaviour here dates from Increment 126 — the flow adapter registers `stop_flow_consumers` on
`Platform::on_shutdown`, the poll loop exits on its watch channel and the dropped consumer closes, which is
the leave — but the only test pinned the stop path (scenario 15 of `flow_adapter_e2e` asserts that every
consumer reports stopped within the grace); nothing observed the leave at a broker, no claim was registered,
and the guide stated it in one sentence. Assessment first, then this increment on Eric's word.

- **`tests/kafka_shutdown.rs`** — the twin of the Java test, on librdkafka's mock cluster. The mock broker
  serves no `DescribeGroups`, so membership is observed through its consequence: two members share a
  two-partition topic, the module's `KafkaFlowConsumer` closes, and the survivor must hold both partitions
  well inside the session timeout (the mock's 30 s; the broker default 45 s). Measured: the mock coordinator
  hands the partition over on the survivor's next heartbeat — **2.96 s** after the close. A second test drives
  the shutdown hook's own routine: `stop_flow_consumers` stops a registered consumer within the grace,
  returns 0 again on a second call, and is a no-op when nothing started. Pinned under the **consumer**
  protocol on purpose: the mock's classic coordinator rebalances ~25 s after a leave (a mock artifact, see
  the live check), so a classic timing assertion on the mock would measure the mock, not the port.
- **Live check, both protocols** (kafka-standalone 4.12.14, the sync-over-async demo backend's three
  bindings — the same drive the Java fix was verified with): consumer protocol — `SIGTERM received` at T, all
  three members `left the consumer group` at T+1 ms, process exit at T+394 ms; classic
  (`KAFKA_GROUP_PROTOCOL=classic`) — three `has left group through explicit LeaveGroup request` at T+2 ms,
  the groups empty at generation 2, exit at T+346 ms. Nothing fenced in either run.
- **Guide** `minimalist-kafka.md` §*Shutdown: leaving the group* (`#shutdown`), under Reliability and
  mirroring the Java section, with the one honest delta stated: the shared producer is not flushed at exit
  (a publish awaits its delivery report before the function replies, so only a send in flight at the signal
  is exposed) — also a new *Shutdown* row in *Differences from the Java engine*. Claim
  `kafka-consumer-leaves-group-on-shutdown` registered against the new test (the Java registry carries the
  same id against `KafkaShutdownTest`). No engine change.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test
--workspace`, `check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.

## Increment 131 — The producer joins the graceful shutdown: flushed within the 10 s grace after the consumers, then forgotten (2026-09-22)

Eric, 2026-09-22, after Increment 130 stated the delta: "is it viable to fix the Rust producer flushing for
graceful shutdown?" — then "please implement it with the 10 s bound". Until now the shared producer lived in a
process-wide static and was never destroyed at exit, so a record a caller had enqueued at the moment of the
signal died with the process; dropping it would not have helped either, because `rdkafka`'s producer drop
*purges* queued and in-flight records before a 500 ms flush of the purge results. The Java module's
`KafkaRuntime.shutdown()` closes the producer after the consumers and waits without bound.

- **`KafkaRequestPublisher::flush(timeout)`** — the client's flush, bounded; a timeout returns
  `FlushIncomplete` with the undelivered count (`in_flight_count`) and the client's error.
  **`runtime::close_publisher()`** takes the handle out of the static (a late caller is told the producer is
  not started, as in Java), flushes within `SHUTDOWN_GRACE` (10 s — the same grace the consumer stop uses) and
  logs `Kafka producer flushed and closed`, or `Kafka producer flush incomplete after 10 s - N message(s)
  undelivered - …` and returns N. **Registered on `Platform::on_shutdown` where the producer is built**, before
  the flow adapter registers its consumer stop: hooks run newest first, so the consumers stop (and make their
  last dead-letter and notification publishes) before the producer flushes — the Java order, with no coupling
  between the two hooks, and produce-only applications get the flush too.
- **The bound is the deliberate delta (Eric's ruling):** a stopping pod must not wait on a dead broker past
  its termination grace (30 s by default on Kubernetes; 10 s consumers + 10 s flush leaves headroom). Java's
  producer close waits without bound; the guide's *Differences* table says so.
- **What the flush cannot do, measured:** the `rdkafka` crate's flush calls librdkafka's `rd_kafka_flush` with a
  zero timeout inside a poll loop, so librdkafka's "linger is ignored while flushing" flag is set only for
  microseconds at a time and the broker thread never sees it — a 5 s `queue.buffering.max.ms` measured a
  4.98 s flush. So the flush waits *through* the client's linger (5 ms by default) rather than cutting it
  short. Accepted, and stated in the guide: any sane linger is far inside the grace, and the alternative — one
  `unsafe` FFI call to `rd_kafka_flush(rk, grace)` — would be this crate's first.
- **Test** (`tests/kafka_shutdown.rs`, a third test): a producer with a 1.5 s linger, one publish in flight
  (`in_flight_count ≥ 1` checked before the close), `close_publisher` returns 0, the caller's own future
  resolves with the delivery report (1.44 s after the close began), the handle is gone, a second close is a
  no-op; then a producer pointed at a closed port, one stranded publish, `close_publisher_within(500 ms)`
  returns **1** within the grace — reported, not waited for. Claim `kafka-producer-flushed-on-shutdown`
  registered against it.
- **A flake, diagnosed, in the Increment 130 test:** with the new producer test running alongside it in the
  same binary, `closing_a_flow_consumer_leaves_the_group_at_once` failed about one run in seven — the survivor
  received the leaver's partition after **30.07 s**, the mock's session timeout, so the leave had been lost, not
  delayed. Ten diagnostic runs with the leaver given one heartbeat interval to acknowledge its assignment before
  the close: 10/10 clean at ~2 s. The test now waits for a *settled* member (`SETTLED_MEMBER`, 4 s) — a member
  closed mid-reconciliation is not the contract under test — and the observation is recorded here: on
  librdkafka's mock coordinator, a KIP-848 member closed within its first heartbeat after an assignment does not
  always leave. Whether the client or the mock drops it is not established; a real broker was not measured for
  this window.
- **Guide** §*Shutdown: leaving the group* now describes both halves (consumers leave, producer flushed within
  the grace, the log lines for each), and the *Differences from the Java engine* row states the bounded
  flush against Java's unbounded close.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test
--workspace`, `check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.

## Increment 132 — The E0 twin in the Playground: the support-triage graph and the `llm.stream` relay (2026-09-22)

Eric's v4.12.15 milestone: certify cross-application OpenTelemetry with the progressive rendering of LLM
tokens — Java and Rust edges calling Gemini running in mercury-python and mercury-nodejs. The Java
Playground had the experiment-E0 pieces (the `support-triage` graph, `LlmStreamRelay`, the
event-over-http map to the wrapper host); this Playground had none, so a Rust edge could not drive
the certification. Ported, the `hello.remote.relay` pattern applied to the AI node:

- **`resources/graph/support-triage.json`** — the Java graph verbatim (the JSON model is shared),
  deployed by `graphs.yaml`: bounded-agency triage where `llm.chat` (a `graph.task` on the wrapper
  host) classifies and the graph decides the route.
- **`LlmStreamRelay`** (`llm.stream.relay`, `POST /api/llm/stream`, `stream: true`) — forwards its
  reply lane and correlation id into a `send` to the event-over-http mapped `llm.stream`, with the
  `accept: text/event-stream` opt-in and a 60 s idle allowance; the teaching 503 when no peer is mapped
  (`AI streaming demo is not configured ...`), exactly the Java relay's contract.
- **`resources/event-over-http.yaml`** (+ `yaml.event.over.http` in `application.yml`): `llm.chat` and
  `llm.stream` on `${llm.peer.host:127.0.0.1}:${llm.peer.port:8087}` — the Node.js demo app by default
  (the Java Playground defaults to the Python app on 8086), `-Dllm.peer.port` selects the other.
- Test `llm_stream_twin`: the graph compiles at boot and the relay's teaching failure names the missing
  configuration when the peer map is absent. README section.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test
--workspace`, `check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.

## Increment 133 — Connected edge spans: the round-trip span, the parented client leg, head-and-tail stream tracing (2026-09-22)

Eric's Dynatrace review of the four-runtime certification traces found the span trees broken in
three places: the root's parent pointed at a span nobody exported, the stream relay's client leg
(`async.http.request`, Java only) floated without a parent, and every relayed token frame became an
unparented reply-lane span (Java only — this port emitted none). His rulings: fix the client leg in
both engines, trace the head and the tail of a token stream and annotate the tail with the frame
count, and add the round-trip span the edge never had. Lock-step with mercury-composable:

- **`http.request`, the edge's round-trip record** (`automation/server.rs`, `EdgeTrace`): REST
  automation mints a span at receipt, every dispatch (`build_event`, the auth RPC, the stream lane)
  parents onto it instead of the inbound `traceparent` span, and the record is emitted when the
  response completes — `handle` for a buffered response or an edge error, the stream renderer at
  the terminal (its outcome: the head status, or the in-band failure's status and message, or the
  408 of an idle timeout). The forwarder maps this record, and only this record, to a SERVER span;
  every function execution is INTERNAL (`from: http.request` no longer decides the kind).
- **The client leg is parented and traced** (`event_api::relay_event_stream` stamps the sender's
  span on the `async.http.request` event; `platform::is_zero_traced` no longer consults
  `skip.rpc.tracing`, which — like Java's `InboxBase` — only suppresses the caller-side RPC
  `round_trip` record; the RPC path stays folded because the worker already skips RPC-served
  records).
- **Head and tail, never per token**: `EventStreamWriter` sends the first segment and the terminals
  through the traced `po.send` and the data segments through the new crate-visible
  `PostOffice::send_untraced`; the HTTP client relays (`relay_sse`, `relay_envelope_sse`) stamp the
  client leg's own trace (`RelayTrace`, captured on the worker) on the synthesized head, eof and
  exception segments while raw token frames stay untraced; the reply lane (`StreamLaneService`)
  counts data segments per context and annotates the terminal's record with `frames`.
- Tests: `rest_automation::edge_starts_trace_and_traceparent_parent_is_adopted` (the edge record is
  the root, the probe parents onto it), `event_over_http_stream::edge_relay_spans_are_connected`
  (the whole tree above, four lane records, two tails annotated `frames=2`), the forwarder's
  `edge_round_trip_record_is_the_server_span`. Guide: `observability.md` — *The edge's round-trip
  span*.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test
--workspace`, `check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.

## Increment 134 — The home page outside dev mode is a plain page: the Playground entry page leaves the static folder, and the Layer 3 starter gains dev mode (P10 closed) (2026-09-22)

Eric's ruling on P10, made while surveying the backlog before v4.12.15: a production deployment
must never show the React Playground UI as its home page — "the user would panic" — and the Layer 3
starter template should carry the same small dev-mode wiring as the Java starter rather than keep
the production-shape delta. Lock-step with mercury-composable (the same change on both engines):

- **The Playground entry page leaves the static folder.** `resources/public/index.html` was the
  compiled web app's `index.html`, so any application depending on this crate served the Playground
  at `/` through the static fallback — in every environment, with the dev-only services absent
  outside dev. It is now `resources/template/playground.html` (`knowledge_graph::rest::PLAYGROUND_PAGE`),
  reachable only through `get.index.html`, and `resources/public/index.html` is the same plain
  service page as `resources/template/index.html` (`PLAIN_PAGE`). `get_index_html` serves the
  Playground page **only when `app.env=dev`** — the gate every Playground service already uses —
  and the plain page for any other value *or no `app.env` at all* (it used to default to `dev`).
  The webapp's `deploy.js`/`clean.js` split the bundle accordingly: hashed assets into
  `public/assets/`, the entry page into `template/playground.html`, the plain page untouched.
- **The starter template runs dev mode (P10).** `templates/starter-graph` gains `app.env: dev`,
  the `get.index.html` home page route, and the dev-mode routes the Java starter ships (the
  companion endpoint, the live-model and describe-model reads, the two uploads, the state-machine
  inspector, the tutorial mocks), plus the README's *Dev mode is on* section, `AGENTS.md` and the
  broker README pointing at the starter's own port 8303. Removing the one `app.env` line closes the
  whole surface, home page included. The AI agent guide's scaffolding section now starts from the
  template, as the Java guide does.
- **Docs:** `configuration-reference.md` (`app.env`), `reserved-names-and-headers.md`
  (`get.index.html`), `playground-and-companion.md`, the example's `rest.yaml` header.

**Upgrade notes.** An application that never routed `get.index.html` now gets the plain page at `/`
in dev mode too — add the route (the AI guide's `playground-enabled` profile always listed it). An
application whose `app.env` is absent now gets the plain page where it used to get the Playground.

Tests: `home_page.rs` (`home_page_follows_the_dev_mode_gate`,
`playground_page_is_outside_the_static_folder`) and the starter's `deployed_graph_end_to_end`
home-page case.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test
--workspace`, `check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.

## Increment 135 — The restart-aware Redis retry: a heartbeat monitor and one retry per lost connection, in the shared foundation (2026-09-22)

The polyglot return-route report's note 3 recorded the last behavioural delta of the R-series: after
a Redis restart the Rust pods' **first** command failed (`broken pipe`) and healed on the next call,
because the `redis` crate's `ConnectionManager` arms its reconnect when a command fails but returns
that command's error, where Lettuce requeues commands it has not yet written. The store had already
taken the idempotent-only retry-once (spec §5 item 6). Eric's ruling of 2026-09-22 — retry
*intelligently*, only when the broken pipe is a Redis restart or reconnection, which requires some
simple lifecycle monitoring — moves the mechanism into `extensions/redis-connection`, where every
consumer inherits it:

- **`ConnectionLifecycle`** on every `RedisBackend` (shared by its clones): healthy/lost, with
  `drops`, `retries` and `recoveries` counters; a loss and a recovery are each logged once, the
  recovery with how long the connection was gone.
- **The heartbeat monitor** (`{prefix}heartbeat.ms`, fallback `redis.heartbeat.ms`, default 1000,
  `0` = off; standalone/managed connections only): one `PING` per interval. The failed `PING` is what
  makes the manager reconnect *eagerly*, so a command issued after it — a non-idempotent `RPUSH`
  included — awaits the fresh connection and succeeds on its first attempt: the producer's first
  append after a restart, this note's symptom, now heals before it is sent.
- **One retry per transition, idempotent commands only.** `RedisBackend::attempt(replay, operation)`
  runs one attempt under the deadline; a connection-loss failure of a command *issued while the
  connection was believed healthy* is the restart itself, and a `Replay::Idempotent` command is
  retried exactly once on the manager's swapped-in reconnection future. A command issued while the
  connection is already known down makes one attempt, bounded by the command deadline (408 while the
  manager is still reconnecting, 503 on an outright refusal) — never a second one, so an outage never
  doubles the deadline. Non-idempotent commands are never replayed — the crate reports `broken pipe` both for a
  command it never sent and for one whose reply was lost (`closed_connection_error`), so non-delivery
  cannot be proven on RESP2 (the `Disconnection` push that would tell needs RESP3). A timeout is never
  a lifecycle signal. New API: `query_idempotent`, `query_pipeline_idempotent`, `attempt`,
  `connect_standalone`, `lifecycle()`; `is_connection_loss`, `Replay`, `CommandError`.
- **Consumers.** The distributed cache marks `GET`/`MGET`/`SETEX`/`MPUT`/`DEL`/`LLEN` idempotent
  (`SET NX`, `RPUSH`, `LPOP` are not). The sync-over-async `ReturnRouteStore` now runs on a
  `RedisBackend` (`ReturnRouteStore::connect(&settings)` → `RedisBackend::connect_standalone`, the
  two-key `DEL` keeps it off the cluster path) through `attempt`, keeping its own 500 mapping as the
  Java store does; `append_segment`/`pop_segment`/`publish` stay unreplayed (D7). The
  `minigraph-state-redis` store still drives its own manager — a follow-up.
- **Tests.** `redis-connection/tests/bounce_recovery.rs` through a severable relay (`BounceProxy`,
  now shared from `redis-test-double`): an idempotent `GET` heals with exactly one retry; a
  non-idempotent `RPUSH` is not replayed and the caller's next call lands on the healed connection
  with nothing pushed twice; the heartbeat heals the connection ahead of the next command (a
  non-idempotent command succeeds on its first attempt, zero retries); a known outage fails fast with a
  single deadline-bounded attempt; the loss classification. The store's `store_bounce_recovery.rs` keeps its three
  cases with the heartbeat off.
- **Docs:** `configuration-reference.md` (`redis.heartbeat.ms`, Rust engine only),
  `distributed-cache.md` *Redis restarts*, the polyglot report's *What remains* (note 3 closed).

**Upgrade note.** Nothing to configure: the heartbeat is on by default (`redis.heartbeat.ms=0` turns
it off). A caller that keyed on the first post-restart failure now sees it heal; statuses are unchanged.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test
--workspace`, `check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.

## Increment 136 — The null-source rule shared with Event Script, and a graph.math failure that names the variable (2026-09-23)

Two field issues on the Java repository, ruled by Eric on 2026-09-23, land here as twins the same day.
**mercury-composable #453** reported that an unresolvable mapping source deletes its target — the
documented default-then-overlay idiom removed the default it had just written, and the failure surfaced
a node later as `Unknown identifier: null`. Eric's ruling: a genuine Layer 2 / Layer 3 inconsistency —
Layer 3 adopts Event Script's rule. **#454** (a simple plugin over an absent source aborts the
traversal) is by design — what a plugin does with a null argument is the plugin's decision — and is
answered in the Event Script guide's plugin section.

- **One null-source rule (`common::apply_null_source`, Java `applyNullSource`).** A source that
  resolves to null — a key that does not exist, or a plugin returning null — clears a `model.*` target
  (removed; set to null when the source key exists with a null value or the target is indexed, so list
  positions stay stable) and leaves any other target untouched (a source key that exists with a null
  value propagates the null). Applied to `mapping[]` entries (graph.data.mapper, and the MAPPING
  statements of graph.math and graph.js), `for_each` entries, the `model.*` half of fetcher/extension
  `input[]` parameters (a non-model parameter mapped from a null source is not supplied, as before) and
  the output mapping of graph.task / graph.extension / graph.api.fetcher (`set_fetcher_output_entry`),
  which used to skip a null result even for a `model.*` target. Until 4.12.15 the engine removed ANY
  target (PR #295 documented that behaviour).
- **graph.math names the unresolved variable (`common::assert_variables_resolved`,
  `name_null_identifier`).** A `{selector}` is rendered into the expression as the text `null` before
  the math package sees it, so the evaluator can only ever report `Unknown identifier: null`. COMPUTE
  and IF expressions are now checked before substitution and every unresolved selector is named —
  `Unknown identifier: model.threshold or model.factor (unresolved variable in
  '{model.threshold} * {model.factor}')` — and when the evaluator itself meets `null` (a variable
  holding the text "null"), the statement's selectors are re-rendered and the ones that render as
  `null` are named; the whole list only when none can be told apart. RESET, DELAY, jump targets and
  MAPPING keep the documented `null` rendering (tutorial 14's null-safe idiom relies on it inside a
  `text()` constant).
- **Tests.** `unit-test-lookup-1` pins both halves of the rule (`model.probe` cleared,
  `output.body.kept` survives an absent overlay); `unit-test-math-1` (new; the manifest count moves
  53 → 54) pins the three message shapes: both selectors unresolved, one unresolved, the text-"null"
  fallback.
- **Every dry-run abort carries its reason (`traveler::emit_aborted(po, instance, status, reason)`,
  `reason_of`; Eric's ruling on the diagnosability half of #454).** The traveler's terminal follows the
  executor's log record — `Graph traversal aborted: <reason>` — on every failure path: a node's thrown
  error (naming the node), a node's staged error map (message and node), the run deadline (`timed out
  after N ms`, 408), a failure before the walk starts, and the pre-run gate (`Unable to run - …`). The
  separate reason line before a bare terminal is gone; the synchronous companion drains on the prefix;
  the Playground web app classifies the terminal by prefix (`graphRunProtocol.ts`, bundle rebuilt and
  redeployed). The tests and `help run.md` follow the new shape.
- **Docs:** `command-reference.md` *Namespaces* (the rule, its scope, defaults from the source side) and
  *Run deadline*, `skills-reference.md` (graph.js deadline), `minigraph-commands.json` (`mapping_operator`),
  claim `null-source-removes-target` (text, quote, `since 4.12.16+`), the in-Playground
  `help graph-data-mapper` (*Null source*), `help graph-math` (the named failure) and `help run`, the
  companion-sync ADR amended in place.

**Upgrade note.** Behaviour change to READ: a null source no longer removes an `output.*` or node-alias
target — a graph that relied on that removal must clear the target explicitly; a `model.*` target is
cleared as before, so `f:defaultValue(...)` (or a plugin's own default) remains the way to default a
model variable — default-then-overlay is unsupported in both layers. A graph.task / extension / fetcher
output mapping to `model.*` with a null result now clears the variable (it was left untouched).
graph.math failures over unresolved variables now name them. A companion or script that matched the bare
`Graph traversal aborted` line by equality must match the prefix — the line now ends with the reason.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test
--workspace`, `check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.

## Increment 137 — `serde_yaml` retired for `yaml_serde`, the YAML Organization's maintained continuation (2026-09-24)

During the 4.12.16 crates publish Eric saw `Compiling serde_yaml v0.9.34+deprecated` — the crate author's own
deprecation marker on a crate archived in 2024. It was a direct dependency of `platform-core` (the config reader, the
multi-level map, the app-config reader, REST automation's routing) and of `ai-contract-provider`, so every Mercury
crate and app pulled it in. Nothing was broken and no advisory is open against it (RustSec holds only the 2018
recursion bug, fixed long ago; `unsafe-libyaml`'s 2023 advisory is fixed in the 0.2.11 we shipped), but an unmaintained
dependency receives no fixes and surfaces as an informational finding in dependency scanners.

- **The change is two manifest lines and the lock.** `crates/platform-core/Cargo.toml` and
  `system/ai-contract-provider/Cargo.toml` now declare `serde_yaml = { package = "yaml_serde", version = "0.10" }` —
  Cargo's package renaming keeps every `use serde_yaml::` import unchanged, so no source file moved. The lock swaps
  exactly four packages: `serde_yaml` and `unsafe-libyaml` out, `yaml_serde` 0.10.7 and `libyaml-rs` 0.3.0 in;
  `cargo tree -i unsafe-libyaml` and `cargo tree -i serde_yaml` no longer match any package.
- **Why this fork.** `yaml_serde` is published under github.com/yaml by the YAML specification's co-author, states
  itself the actively maintained fork "with full compatibility", released seven times since January 2026 (latest
  2026-08-18) and is downloaded about 1.9 million times per 90 days. The alternatives were weaker: `serde_yaml_ng`
  and `serde_norway` have had no release since 2024 and still sit on `unsafe-libyaml`; `serde_yml` is itself
  deprecated; `serde-saphyr` is a pure-Rust, panic-free parser but with a different API and a heavy dependency tree.
- **Caveat recorded, not solved.** `libyaml-rs` is libyaml transliterated to Rust by c2rust — the same technique as
  the retired `unsafe-libyaml`, so `unsafe`-heavy code, now maintained. A pure-Rust parser would be a separate
  decision (`serde-saphyr`), with an API migration. A follow-up worth taking: `cargo audit` in the `rust` workflow,
  so a deprecation of this kind surfaces in CI rather than in a publish log.

**Upgrade note.** None for applications: the crates' public API is unchanged; YAML parsing behaviour is that of the
same libyaml lineage.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test
--workspace`, `check-doc-claims`, `check-llms-links`.

## Increment 138 — `cargo audit` joins the CI gates, and its first run closes a TLS advisory (2026-09-24)

Increment 137's follow-up, asked for by Eric the same night: the `rust` workflow gains an `audit` job that runs the
official RustSec action (`rustsec/audit-check@v2`) against `Cargo.lock` on every push to main and every pull request,
and alone on a weekly schedule (Mondays 06:00 UTC), because advisories arrive without a commit. A vulnerability fails
the job; unmaintained, unsound and yanked advisories are warnings, annotated on the PR. The job carries its own
`checks: write` permission for the annotations, leaving the workflow's read-only default for the test job.

- **What the gate is, and is not.** An advisory database catches vulnerabilities and RustSec-filed unmaintained
  crates. It would not have flagged `serde_yaml`'s own `+deprecated` marker (no RustSec advisory exists for it), so
  the publish log remains worth reading; what the workspace lacked was the vulnerability gate.
- **The first local run found one.** `rustls` 0.23.42 carried RUSTSEC-2026-0285 (TLS 1.3 handshake messages accepted
  across encryption level boundaries; medium, 5.3; fixed in 0.23.45) and `event-listener` 5.4.1 the unsoundness
  warning RUSTSEC-2026-0221. `cargo update -p rustls -p event-listener` moved the lock within its semver ranges —
  `rustls` 0.23.45, `rustls-webpki` 0.103.15, `event-listener` 5.4.2 — and the re-audit is clean: 320 crate
  dependencies, no vulnerability, no warning.
- **Docs.** README's *Verify the workspace* block and CONTRIBUTING's checklist gain `cargo audit`
  (`cargo install cargo-audit --locked`).
- **Known edges.** A pull request from a fork gets a read-only token, so the annotation step cannot create its check
  there; the scheduled run shares the workflow's per-ref concurrency group with pushes to main.

**Upgrade note.** None for applications — a lock refresh of three transitive crates within their declared ranges.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test
--workspace`, `cargo audit`, `check-doc-claims`, `check-llms-links`.

## Increment 139 — A separate Schema Registry identity for the consumer side (2026-09-24)

Lock-step with the Java engine's #458/#459 and the twin-kafka sync: a field installation whose Confluent
registry grants access per direction — a produce identity pool and a consume identity pool — found that one
codec per process, shared by the producer and every flow-adapter binding, pins both directions to one identity.
The Java fix reuses the prefix seam its twin-kafka already runs on for a second cluster's registry; this port
has the same seam (`SchemaCodec::for_registry`) and the same one-codec bootstrap, so it gains the same opt-in.

- **`SchemaCodec::for_consumer(config, url, key_prefix, producer)`** — the producer's codec unless
  `<key_prefix>.consumer.properties` names a registry client template, in which case a second codec is built
  under `<key_prefix>.consumer`: the same registry URL (a consumer decodes ids minted by the registry its
  producers use), that template, its own caches. Presence is the opt-in; blank counts as unset (the `${VAR:}`
  idiom); the registry URL stays the feature switch. The bootstrap hands the flow adapter this codec and the
  producer keeps `schema.registry.*` — unset, byte-for-byte the previous wiring.
- **Where the identity lives, and the one delta from Java.** There is no serde layer here, so the Java
  `schema.registry.consumer.serde.*` override route has no analog (reported as ignored like any serde key) and
  CSFLE does not apply; the consume identity — typically the producer's OAuth client with a different
  `bearer.auth.identity.pool.id` — goes in the consumer template, and the codec sends it on every registry
  call. On Java the override reaches the deserializer's DEK-registry client but not the codec's own schema
  lookups; here the template is the whole story, which is the simpler of the two.
- **Test.** `schema_codec` scenario 14: unset and blank return the producer's `Arc` (`ptr_eq`); the opt-in alone
  does not switch schema features on; a configured template builds a distinct codec under
  `schema.registry.consumer` (its own `ManagedCache`) that decodes the producer's frame against the same
  embedded registry.
- **Docs.** Guide subsection *A separate registry identity for the consumer side*, the configuration table
  row and reference entry, the `schema-registry.yml` template's note, the llms.txt discovery line, and a
  commented sample in the sync-over-async demo (`application.yml` + `schema-registry-consumer.yml`), as on Java.

**Upgrade note.** None unless you opt in: an application that never sets `schema.registry.consumer.properties`
runs exactly as before.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test
--workspace`, `cargo audit`, `check-doc-claims`, `check-llms-links`.

## Increment 140 — Two timing-sensitive tests hardened: the bounce double awaits its severing, the stranded record is queued synchronously (2026-09-25)

Two CI failures around the v4.12.17 release, each on a tree that had passed the same test elsewhere, and neither in
shipped code. Test-only; `mercury-redis-test-double` is `publish = false`.

- **`BounceProxy::bounce()` / `refuse()` are `async` and return once the severing has happened.** They were
  fire-and-forget: `abort()` on the relay tasks and a watch `send()` to the acceptor merely schedule the work, so a
  command written before the runtime polled those tasks still travelled the old link and was answered — main's
  `rust` run on a memory-only push failed `store_bounce_recovery::retry_is_single_and_bounded_under_a_full_outage`
  with `expect_err` meeting `Ok(())`: the save had succeeded during the "outage". `bounce()` now aborts and then
  awaits every relay handle (an aborted task resolves once dropped, its sockets with it); `refuse()` signals the
  acceptor, awaits its exit so the listener is gone and no link can be added behind the severing, then bounces.
  Eleven call sites in `redis-connection` and `sync-over-async` gain `.await`. Locally the old double never failed in
  60 runs — the race needs a starved runner — and the new one passed 20 + 20 repeats of both bounce binaries.
- **`kafka_shutdown`: the stranded record is queued synchronously.** The bounded-close half of
  `close_publisher_delivers_the_lingering_records_then_forgets_the_handle` established its precondition — one record
  in the client's queue against an unreachable broker — with a spawned `publish()` polled by `wait_for`, and asserted
  nothing about it; the v4.12.17 release PR's first `test` job reached the close with nothing queued and the close
  truthfully reported 0 undelivered (expected 1). Not reproduced locally (0 failures in 30 runs alone and 10 runs with its two siblings in parallel), so the one timing-dependent
  step is removed rather than tuned: the record is enqueued with `FutureProducer::send_result` on a clone of the
  publisher's producer, and the precondition is asserted before the close.
- **Lesson, for any test double that severs or stops something:** a method that schedules the effect and returns is a
  flake waiting for a slow machine; make it `async` and await the effect, so the test's next step observes the world
  it asserts about.

**Upgrade note.** None — tests and a test-only crate.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test
--workspace`, `cargo audit`, `check-doc-claims`, `check-llms-links`.

## Increment 141 — graph.math: CONDITION, booleans are never numbers, unknown functions and overflow fail by name (2026-09-25)

The Rust twin of the Java engine's response to a field page of nine "behaviours that return a wrong answer"
(mercury-composable branch `feat/graph-math-condition-and-typed-arithmetic`; four of the nine were engine changes,
the rest documentation or already resolved in 4.12.16). Same evaluator shape on both engines, so the same four
changes:

- **A boolean is never a number.** `as_number` coerced `Value::Bool` to 1/0 for arithmetic, `<`/`>` comparisons
  and function arguments while equality type-checked — three outcomes for the same JSON `true`. Now one uniform
  rejection (`Boolean operand in '+': Boolean(true)`), and `ExpressionEngine::eval_number` rejects a boolean
  *result* (`Boolean result where a number was expected`) instead of storing 1.0. `common::name_offending_selectors`
  (the generalized `name_null_identifier`) maps the failure back to the selector that supplied it:
  `Boolean operand: model.flag (true) in '{model.flag} + 1' - a boolean is not a number; store a boolean with
  CONDITION or assert the type with f:validate`.
- **`CONDITION: var -> expr`** — the declared boolean statement (`CONDITION_TAG`, counted by the gate as a
  statement; both gate messages list it). The expression is substituted in a logical context whatever operators it
  carries (`substitute_var_if_any_logical(text, state, true)`, a `CONDITION: same -> {model.flag}` included),
  evaluated with `eval_boolean`, stored as a boolean at `{node}.result.{var}`; an `IF` may test it directly.
- **A misspelled function fails by name.** `eval_call` resolves the callee's name (`callee_name`: `mn`,
  `Math.mn`): `Unknown function: mn` for an unresolved callee, `'PI' is not a function` for a value — the generic
  "Attempting to call a non-function" is gone.
- **Arithmetic stays finite.** Every unary, binary and function result passes `finite()`: `Arithmetic overflow in
  '*' (result Infinity)`, `Division by zero or arithmetic overflow in '/' (result Infinity)`, `Arithmetic result is
  not a number (NaN) in '/'` — instead of `Infinity` travelling on to fail a later node as `Unknown identifier:
  Infinity`. Exact-decimal money is ruled out of the dialect: a small composable function on `graph.task` (a decimal
  crate) keeps the math package minimal.
- **Tests.** `unit-test-math-2` (the Java fixture byte-for-byte: a dispatcher node routing each case to one node
  per behaviour) driven from `graph_runtime.rs`; `expression_engine.rs` moved off the old Infinity/coercion
  semantics (`division_by_zero_overflow_and_nan_are_errors`, the boolean rejections and the named unknown
  functions in `error_cases_unknowns_and_misuse`).
- **Docs** (the Java pages' twins): `skills-reference.md` graph.math — six statement types, the CONDITION row, the
  *Numbers and booleans* rules, a taken `IF` inside `for_each` ends the walk, `model.x[]` append/reseed;
  `command-reference.md` — the CONDITION row, `run` on the same instance keeps `model.*` while `instantiate graph`
  (`start`) resets, the end node is the terminus (last writer wins), the `for_each` append/reseed bullet;
  `minigraph-commands.json`; the in-Playground `help graph-math` page.

**Upgrade note.** Behaviour change to read: a graph that relied on `true`/`false` computing as 1/0 in a `COMPUTE`,
on a boolean `COMPUTE` result storing 1.0, or on an overflowed `Infinity` propagating, now fails at that statement
with a named message; a misspelled function reports its name.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test
--workspace`, `cargo audit`, `check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.

## Increment 142 — graph.model.automation accepts a list of manifests; the later manifest wins (2026-09-25)

The Rust twin of the Java engine's `feat/graph-manifest-list` (for 4.12.19). Born at a live demo's deploy step: an exported
graph went live in the running playground example with no rebuild — the export copied to `/tmp/graph/deploy/`, a manifest
there, and the manifest property overridden at launch — but ONE manifest replaced the bundled set, so a prototype delegating
through `graph.extension` to a bundled graph could not run.

- **A comma-separated list of manifests** (the `yaml.flow.automation` convention): `compiler::compile_graphs` splits on
  `,` and space (Java `util.split(text, ", ")`), `compile_manifest` loads each with its own `location`, and a manifest that
  fails to load is skipped with a warning so the others still compile. Startup log per manifest: `Loading graph manifest …`,
  `Deployed graph model folder - …`.
- **Later manifest wins.** `compile_one_graph` drops an earlier copy from another location — `Graph {id} from {B} replaces
  the copy from {A}` — before compiling the later one; a REJECTED later copy leaves the id not executable (404) rather than
  silently serving the copy the operator meant to replace. Rationale (Eric): the prototyping loop is `import graph from` a
  deployed graph → correct → dry-run → export → stage in the deploy folder with its manifest → restart with both manifests →
  `curl` the deployed behaviour → bundle. Entries are manifests, never bare folders: a manifest is the gate's allowlist.
- **Registry (`graphs.rs`):** `add_graph(id, model, location)`, `remove_graph`, `graph_location`, `add_deployed_location`,
  `deployed_locations()` in manifest order; `deployed_location()` stays as the primary (first). `commands.rs`: `list graphs`
  enumerates every location (`deployed_dirs`), and the `import graph from` fallback searches the compiled-from location
  first, then all (`find_deployed_graph`), naming the location it found.
- **Tests** (`tests/compiler.rs`, the Java `CompileGraphTest` twins): a second manifest compiles from its own location,
  `later_manifest_wins_for_a_duplicate_graph_id` (`unit-test-manifest-dup` version 1 → 2), a rejected later copy leaves the
  id out, both locations registered in order; fixtures `graphs-extra.yaml` + `graph-extra/`, the test `application.yml`
  lists both manifests; manifest count 55 → 57.
- **Docs** (the Java pages' twins): `ai-agent-guide.md` §Rapid prototyping — deploy without a rebuild (the recipe, two
  manifests, the iterate-on-a-deployed-graph loop, the broker's new-session-id choreography), `build-your-first-graph.md`,
  `playground-and-companion.md`, `configuration-reference.md` (comma-sep manifest paths), `llms.txt`; claim
  `graph-manifest-list-later-wins` pinned to the compiler test. The override is a `-D` program argument here:
  `cargo run -p minigraph-playground -- -Dgraph.model.automation='classpath:/graphs.yaml, file:/tmp/graph/deploy/graphs.yaml'`.

**Upgrade note.** Additive — a single manifest behaves exactly as before. Read if a graph id is listed in two manifests: the
later one now wins, and its rejection makes the id answer 404.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`,
`check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.

## Increment 143 — The graph.math expression dialect documented as a closed set and pinned (2026-09-28)

The Rust twin of the Java engine's #467 (+ #468). During a live MiniGraph demo an AI agent building `a + b ** 2` had to read
the evaluator source to know whether `**` parses: the command grammar said the dialect has "no function calls", the skills
reference listed a partial function set, and no page named the operators. The doc-improvement loop's bar is that a fresh
agent generates from the guide alone, so the dialect — identical on both engines — is now documented as the closed set it
is, on every surface an agent reads, and pinned so it cannot drift from the evaluator in either direction.

- **`skills-reference.md#math-dialect`** — a new *The expression dialect* section: literals; `{namespace.key}` variables and
  how they render (a text value becomes a quoted string literal in a boolean context); every operator by precedence with the
  strict `**` unary rule, `%`, string `+`, lexical string comparison, same-type equality, short-circuit `&&` / `||` and the
  ternary; the eighteen functions with their arity (`Math.` mirror); `PI` and `E`; and the exclusions. The grammar page's
  summary corrected (it said "no function calls") and linked; the in-band `help graph-math` gains the same catalog under
  *Expressions*; `minigraph-commands.json` gains an `expression_dialect` object on the `graph.math` entry for machine
  validation.
- **Pinned** by claim `math-expression-dialect` and `tests/expression_dialect.rs` (twin of the Java
  `ClaimMathExpressionDialectTest`, grouped one concern per test from the start — Sonar's S5961 caught the Java original at
  29 assertions in one method): set-equality on `EvalContext::with_defaults()` — a function or constant added or removed
  fails the build — every documented function evaluated at its arity, a wrong arity by name, every documented operator
  accepted, every documented exclusion rejected. `EvalContext::names()` and `namespace_names()` are the Java
  `snapshot().keySet()` analog the pin reads (the one code change; no behaviour change).

No engine behaviour change. Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`,
`cargo test -p mercury-knowledge-graph`, `check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.

## Increment 144 — The `f:decimal*` simple plugins, exact decimal arithmetic for flows (2026-09-30)

The Rust twin of the Java engine's #475 (RFC-0001 item 8, ADR-0025); the second of the two PRs that port the decimal work, the
`DECIMAL:` statement of `graph.math` following as Increment 145. A flow and a graph must agree on money arithmetic, and a flow had
only the `i64`/`f64` plugin family.

- **`event_script::decimal`** — one public core on `bigdecimal` (0.4, already in the lockfile through `apache-avro`): the
  canonical decimal string (plain notation, the computed scale kept, a zero of any scale `"0"`), operand reading (a whole number,
  a float through its shortest decimal text, a canonical-number string; anything else is an error naming the plugin), exact
  `+ - * %` with the Java scales, `round(x, scale, mode)` with the seven named modes, and the division. **The crate's `/` is
  neither Java's exact-if-terminating nor decimal128**, so the division is written on `BigInt`: the exact quotient at the smallest
  scale when it terminates, otherwise 34 significant digits half-even decided on the exact remainder (no double rounding, and a
  carry into a 35th digit is folded back). The Java engine keeps two implementations (the plugins and the statement) and
  cross-checks them; here the core is shared, so the statement cannot drift from the plugins.
- **Seven plugins** in `plugins_decimal.rs` (`BUILTIN_PLUGIN_COUNT` 51 to 58): camelCase names, like every simple plugin.
- **Conformance:** `tests/decimal_plugin_vectors.rs` runs the 68 shared vectors, `tests/resources/decimal-plugin-vectors.json`
  byte-identical to the Java engine's, with engine-neutral error codes matched against this engine's messages; unit tests pin the
  canonical form, the float operand, the division carry and the bounds.
- **Docs:** the plugin table in `event-script/syntax.md` and an *Exact decimal plugins* section.

The `bigdecimal` check that preceded the port ran the 68 vectors through a scratch harness: `+ - *`, `%`, all seven rounding modes
and `powi` match Java; only the division needed its own algorithm.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`,
`check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.

## Increment 145 — The DECIMAL statement for graph.math, the high-precision COMPUTE (2026-09-30)

The Rust twin of the Java engine's #471 and #472 (RFC-0001, ADR-0025); the second of two PRs, on the decimal core Increment 144
introduced. Field installations need money and rate arithmetic that is exact and readable on the graph, which the double-based
`COMPUTE` cannot give.

- **`DECIMAL: var -> expression`** — a parallel evaluator (`math/decimal_evaluator.rs`) over `event_script::decimal`, the
  core the `f:decimal*` plugins already use, so the statement and the plugins cannot drift. A decimal value and literal type
  join the math module (`Value::Decimal`, `Expr::DecimalLiteral`); the parser reads number literals from their text straight
  into exact decimals in a DECIMAL statement; the result is a canonical decimal string at `{node}.result.{var}`, which
  survives `graph.suspend`, `graph.resume` and every event hop. The `DECIMAL:` tag joins the statement recognizer for
  `graph.math` only (`count_execute_statements_for`, the route flag also used by the EXECUTE merge). A float selector value is
  converted through its shortest decimal text before it is rendered, so `5.0E-4` is `0.0005`, not `0.00050`.
- **Numeric strings compare as numbers** in `== != < <= > >=` everywhere (`COMPUTE`, `IF`, `CONDITION`, `DECIMAL`), exactly
  (`math/numeric_strings.rs`): `'200' == 200`, `'9.5' < '10.25'`, and two distinct 20-digit ids stay distinct. A READ item:
  two existing tests that pinned `'1' == 1` as a type error are updated, as in Java.
- **`round` is half up, away from zero** (`round(-2.5)` is `-3`), through the same core as `f:round`'s decimal companion; it
  was Java's `Math.round` rule, which differed on a negative tie.
- **Conformance:** `tests/decimal_vectors.rs` runs the 151 statement vectors, `tests/resources/decimal-vectors.json`
  byte-identical to Java's, and cross-checks the statement against the 68 plugin vectors where both have the computation;
  `tests/numeric_string_comparison.rs` ports the comparison matrix; `tests/graph_runtime.rs` gains
  `decimal_statement_matches_java_semantics` over the `unit-test-decimal` graph, through the real `graph-executor` flow. All
  151 vectors passed on the first run: the shared core had already settled the scales, the division and the rounding.
- **Docs:** the DECIMAL section in `skills-reference.md`, `command-reference.md`, the in-Playground `help graph-math`,
  `minigraph-commands.json`, and three claims (`math-decimal-statement`, `math-numeric-strings-compare-as-numbers`,
  `math-decimal-number-inputs`) pinned by the tests above, plus the dialect claim extended.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`,
`check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.

## Increment 146 — The bounce tests wait for the heal instead of assuming it is instant (2026-10-01)

Test-only; no crate that ships is touched. Main's rust run on the #336 merge failed
`sync-over-async::store_bounce_recovery::append_and_pop_stay_fail_fast_across_a_bounce`: after the expected fail-fast
error, the caller's immediate retry met the dead link too (`Redis error - broken pipe`). The `redis` crate's connection
manager arms its reconnect when a command fails, and the very next command can still meet the old link while that
reconnect is in flight; the documented contract is that the caller's retry lands once the connection has healed, which is
bounded, not instantaneous. The same PR's next run passed, and the failure did not reproduce locally (0 of 204 runs,
twelve copies at once), so the timing-dependent step is removed rather than tuned, the Increment 140 way.

- `retry_until_healed` (a test helper, 25 ms spacing, 5 s bound) replaces the single immediate retry in
  `store_bounce_recovery` (the append and the pop) and in `redis-connection`'s `non_idempotent_command_is_not_replayed`,
  which asserted the same thing. Both still pin the contract that matters: the first call fails fast, nothing is replayed
  or lost (the pushed length and the popped segment prove it), and the connection heals.

Gates: `cargo fmt --all --check`, `cargo clippy -p mercury-sync-over-async -p mercury-redis-connection --all-targets
-- -D warnings`, the two bounce binaries repeated 120 times under load.

## Increment 147 — The canonical MsgPack packager (2026-10-01)

The Rust twin of the Java engine's #481 (RFC-0002): a deterministic packager so that a set of related documents becomes one
artifact with a stable identity, in either engine, byte for byte. Signature and every other integrity concern are left to the
user application (Eric): the packager only orders the keys and packs.

- **`platform_core::canonical_packager`** — the ordering is the packager's own step (a `Value::Map` keeps the order it was built
  in, so keys are converted to text and sorted by UTF-8 bytes at every depth, never the UTF-16 order of a Java `String`); a
  package is `{manifest, maps}` (`Builder`, `encode`, `decode`, `unpack`, `unpack_with`); the profile is the one in the module
  docs. It writes through `rmpv` after its own canonicalization pass, which widens an `f32` through its shortest decimal text (`0.1f32` is the float64 `0.1`; amended 2026-10-01 before the release,
  the Java engine the same day) and rejects NaN and Infinity, an extension type, an integer above 2^63-1 and a null key.
- **Byte contract:** `tests/resources/canonical-package-vectors.json` is byte-identical to the Java engine's file. Its
  expected bytes come from an independent encoder written from the specification, not from either engine, so each engine
  agreeing with the file is the proof that they agree with each other; `tests/canonical_packager_vectors.rs` runs the 73 values,
  6 packages (with SHA-256), 25 rejections and the seeded 60-document corpus. They all passed on the first run, and
  `rmpv` and Java's `msgpack-core` write identical bytes at every integer encoding boundary and the str headers.
- **One divergence found and pinned:** `rmpv` spends two units of its depth counter per level of nesting, so
  `read_value_with_max_depth(64)` accepted only 31 nested lists where the Java decoder accepts 64. The decoder now keeps rmpv's
  limit only as a stack guard and enforces the 64-level bound itself; two new vectors (sixty-four nested lists decode,
  sixty-five are refused) pin it in both engines (Java #482).
- **Tests:** 12 in `tests/canonical_packager.rs` (the packager's own rules, mirroring Java's `CanonicalPackagerTest`).
- Not here: the folder `pack`/`unpack` tooling and the graph-set loader RFC (deferred in RFC-0002); a Rust `Decimal` or `Date` input
  type (the caller writes exact numbers and dates as strings, as the profile says).

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`,
`check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.


---

## Increment 148 — The LLM helper certification: the Playground's AI nodes point at the helper app (2026-10-01)

The Rust side of the LLM helper work. The helper itself is not engine code: it is `examples/llm-helper` in mercury-python and
mercury-nodejs, on the Anthropic SDK (`llm.chat`, `llm.stream`, `llm.health`), and the Java engine's twin of this increment is
the same wording change and the same report. The Rust engine did not change.

- **Wording.** The Playground's README, `event-over-http.yaml`, `graphs.yaml` and `rest.yaml` (whose stale pointer to
  `src/main.rs` now names `src/lib.rs`), the `LlmStreamRelay` documentation and its 503 text, and the two purpose strings of
  `support-triage.json` now name the LLM helper app instead of the demo apps and a provider key. The graph stays byte-identical
  with the Java engine's. The 503 still says "not configured", which `llm_stream_twin` asserts.
- **`docs/test-reports/llm-helper-certification.md`**, byte-identical to the Java copy: Rust and Java in front of the Python and
  Node.js helpers, through a Layer 1 streaming service, a Layer 2 flow and two Layer 3 graphs, with real Claude calls: 40 results
  per pair, 124 model calls, no failed check. Every batch the helper forwarded reached the edge as its own frame (50 to 101 per
  stream, 4 to 10 ms of drift at most); the cadence is the API's and depends on the model; the error contract holds on the real
  SDKs; all 32 traces that touched a helper rebuild as one tree.
- **The no-rebuild lane did the work.** The generic chat graph and the chat flow were deployed from a scratch folder with
  `graph.model.automation` and `yaml.flow.automation` lists. The Rust REST automation reads one location, so the flow's REST
  entry went into one combined `rest.yaml` rather than a second file (the Java comma-separated merge is not ported).
- **The token budget.** `support-triage.json` asks for 2000 tokens (it asked for 512), byte-identical with the Java engine's, and the
  stream example in the README and the relay's documentation asks for 2000 (it asked for 300). Opus 5.5, the helper's default model,
  thinks before it answers and its thinking tokens count against `max_tokens`. A probe of 48 live calls found no empty result at
  either the old or the new budget (the stream used 100 to 127 output tokens, the triage call 40 to 49), so the old caps held a
  margin of two to ten times; the new ones remove the question. The default stays Opus 5.5, documented with the Haiku 4.5
  alternative in the helper READMEs and in the report.
- Not here: a Bedrock or other backend for the helper (the helper's backend seam is documented, and AWS Bedrock through IAM is
  its planned extension); in-graph token streaming.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`,
`check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.


---

## Increment 149 — The starter template and the playground example carry their flows; tutorial 13 is deployed (2026-10-01)

Consistency with the Java twins' configuration, and one stale comment that kept a tutorial out of the example. The engine did not
change.

- **The flows are visible in the project.** `templates/starter-graph/resources/flows.yaml` and `flows/graph-executor.yml`, and
  `examples/minigraph-playground/resources/flows.yaml`, `flows/graph-executor.yml` and `flows/flow-11.yml`: the flow files are
  byte-identical with the Java template's and the Java example's (the engine's own defaults for the example), the two manifests carry
  a short comment. The knowledge-graph engine already shipped these flows, so nothing changes at run time: the application's own
  `resources` come first, the engine's are appended, and a file missing from the application falls through to the engine's
  per file. Both directions were proven with controls rather than assumed: with the example's flows config deleted its tests still
  pass; with `flow-11.yml` taken out of the example's `flows.yaml` tutorial 11 fails with `flow://flow-11 does not exist`; a
  template `flows.yaml` that lists a missing flow fails the deployed-graph test with `Flow graph-executor not found`.
- **Tutorial 13 is deployed in the example.** `graphs.yaml` listed tutorials 1 to 12 and 14 behind a comment that tutorial 13 needs
  `v1.hello.task`, "an engine-test fixture function this app does not register". Increment 83 retired that function when tutorial 13
  became an `async.http.request` client of the app's own dev mock endpoint, and the comment outlived it (the Java example's
  manifest omitted tutorial 13 for the same reason since the CompileGraph gate landed). The comment is gone, tutorial 13 is listed,
  and the app compiles 15 graphs: the fourteen tutorials and `support-triage`.
- **`examples/minigraph-playground/tests/tutorials.rs`:** all fifteen graphs are deployed; tutorial 13 over HTTP (the profile and the
  `X-TTL` echo) and its unknown-profile error; tutorial 11 through the example's own `flows.yaml`. The app must boot on a known
  port here, because CompileGraph resolves `${rest.server.port:8080}` when the model is loaded. A second test keeps the sample flow
  files equal to the engine's defaults (the template's copy apart from its opening comment): a stale copy would hide an engine fix,
  because the application's resources win.
- Docs: the starter template's and the example's file tables, the AI agent guide's boilerplate manifest (it said the Rust template had
  no `flows.yaml` to carry over), and two sentences in `composing-the-layers`.
- Not here: `v1.hello.task` (retired; tutorial 13 does not need it); the Java example's manifest, which omitted tutorial 13 for
  the same reason (its fix belongs to the Java repo); the distributed-cache example, which lists `graph-executor.yml` and resolves
  it from the engine without a local copy.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test` for the example and the
template, `check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.


---

## Increment 150 — The retired demo function leaves the guides; the Rust 1.99 clippy fix is recorded (2026-10-02)

Two housekeeping items after Increments 148 and 149. The engine did not change.

- **`v1.hello.task` leaves the guides.** The `graph.task` example in `composing-the-layers.md` called it "a shipped demo function", and the
  dev-mock row of `reserved-names-and-headers.md` listed it, although Increment 83 retired it; a first-time developer who pasted the example got a
  missing route. The example now runs the built-in `no.op`, an always-registered function that echoes its request (`AppStarter` registers it
  beside the actuators and the HTTP client), so the node runs as written. Checked live as a deployed graph through the
  `graph.model.automation` list: `{"hello":"world","amount":21}` comes back unchanged, and a node pointed at a route that does not exist fails by
  name (`task 'no.such.route' does not exist`). The first candidate, `mock.mdm.profile`, did not work and is not a plain composable function: it
  expects an HTTP-request-shaped body (`method`, `body`, `headers`, `parameters`) and answered `Missing person id` to `input.body -> *`.
- **The 1.99 clippy fix is recorded.** PR #344 (`Cargo.lock`: async-trait 0.1.89 to 0.1.92, because Rust 1.99's `double_must_use` flagged the
  `#[must_use]` the older release puts on every async trait method) had no CHANGELOG line; it has one now, under *Fixed*.
- Not here: the Playground's `help update.md` example, which still names `v1.hello.task`. The help is bundled into the webapp
  (`import.meta.glob` over `resources/help/*.md`), so fixing it means `npm run release` in `crates/knowledge-graph/webapp` (its dependencies are
  not installed here) and a regenerated, hashed bundle: its own change.

Gates: `check-doc-claims`, `check-llms-links`, `mkdocs build --strict` (documentation only; no crate changed).


---

## Increment 151 — The Playground's help example runs no.op; the webapp bundle is regenerated (2026-10-02)

The last reference to the retired `v1.hello.task` (Increments 83 and 150). The engine did not change.

- **The example.** `crates/knowledge-graph/resources/help/help update.md` showed `task=v1.hello.task`; it now shows `task=no.op`, the built-in echo function the
  guide's example uses. The help markdown is compiled into the webapp bundle (`import.meta.glob` over `resources/help/*.md`), so the change is only real once the
  bundle is regenerated: `npm ci` (269 packages installed from the lock; one engine warning, `react-router` 8.3.0 asks for Node 22.22 and the build ran on 22.12) and
  `npm run release` in `crates/knowledge-graph/webapp`.
- **A determinism check came first, and found the committed bundle stale.** A rebuild of the UNCHANGED sources reproduced every other committed file in
  `public/assets/` (the vendor chunks, the stylesheets, the runtime chunk) byte for byte, and the application's `index-*.js` differed by help text only: the committed
  bundle predated the `graph.math` help of Increments 141, 143 and 145 (`CONDITION`, the closed expression dialect, `DECIMAL`; `help graph-math.md` gained 95 lines and
  lost 3), so the UI had never shown them. The last regeneration was `cc18dbe8` (2026-09-23, Increment 136), and nothing else under `webapp/` has changed since. The
  regenerated `index-CbNBScN5.js` differs from the old file by 97 added and 5 removed lines, which are exactly those help edits (95 and 3), this one example line (1 and 1)
  and the `sourceMappingURL` comment that names the new hash (1 and 1).
- **Checked.** The webapp's own tests (41 files, 321 tests), the `knowledge-graph`, `ai-contract-provider` and `minigraph-playground` crate tests (26 suites, 91 passed),
  and the real UI: the playground app serves the new hash, and `help update` in the browser shows `task=no.op` with nothing on the page naming the retired function.
- A help edit is not done until the bundle is rebuilt; a CI step that rebuilds and compares with the committed bundle is feasible now that the build is shown to be
  reproducible (not done here).

Gates: the webapp tests, `cargo test` for the three crates, `check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.


---

## Increment 152 — The Playground webapp has one source: the Java repo deploys the bundle and the help pages here (2026-10-02)

The `crates/knowledge-graph/webapp/` copy is retired (maintainer decision: the Java repo is the reference implementation, and two copies of one
UI drift). The engine did not change.

- **One source, two engines.** The React webapp lives only in `mercury-composable/system/minigraph-playground-engine/webapp`. `npm run release:rust`
  there (or `release:all`, both engines from one build) builds once and deploys the hashed assets to `crates/knowledge-graph/resources/public/assets/`,
  the entry page to `resources/template/playground.html`, and mirrors the help pages into `resources/help/`, because the help is compiled into the bundle
  at build time and read by this engine at run time for the console `help` command. The Java repo expects this repo beside it (`…/sandbox/mercury`);
  `MERCURY_RUST_REPO` overrides the target folder.
- **The help pages are consolidated.** Before the merge the two sets differed on 38 of 42 pages (about 3,700 lines) while only one fact was a real
  engine difference. This repo's 2026-07-19 rewrite (Syntax, Example, Notes) is the base of the single set; the Java-only content was kept, Rust-specific
  wording became engine-neutral, and the engine differences are stated in place (`graph.js` is deprecated in Java and not registered here; the resources
  folder per engine). One claim in this repo's `help session` was wrong on both engines and is corrected: `session reset` starts an empty draft graph
  (`put_graph_model(MiniGraph::new())`), the UI does not restore it. 12 pages change here; the other 30 are byte-identical with the previous Rust set.
- **The bundle brings the three Java fixes this copy was behind:** the console opens at one third of the width and `describe skill` opens the skill's
  page in the help panel (mercury-composable #493), and a subscribed session can instantiate and run the graph (#495); the webapp's Node 25+ test setup
  (#494) has no bundle effect. `index-CbNBScN5` became `index-lxX8FQ68` and `vendor-panels-CXf4xYpQ` became `vendor-panels-Cn6VYsgu` (the retired
  persistence hook tree-shaken out); the other chunks are byte-identical.
- **References.** `Cargo.toml` no longer excludes `webapp/`; `cargo package --list` carries 214 files: the 42 help pages, the bundle and the entry page,
  no webapp path and no source map. The README, the example's README and `main.rs`, `.gitignore` and the port spec (K7 marked superseded) point at the
  Java repo.
- **Checked.** `cargo test -p mercury-knowledge-graph -p minigraph-playground`: 80 tests, 0 failed (`tests/playground.rs` answers `help connect` and
  `describe skill graph.math` from the mirrored pages); `check-doc-claims` 34/34 and `check-llms-links` 38/38.

Gates: `cargo test` for the two crates, `cargo package --list`, `check-doc-claims`, `check-llms-links`, `mkdocs build --strict`.

---

## Increment 153 — The Playground's clipboard paste keeps scalar properties scalar; the bundle is regenerated (2026-10-02)

A webapp fix made in the Java repo (mercury-composable #497) and deployed here with `npm run release:all` (Increment 152's lane). The engine did
not change.

- **The defect.** Pasting a workspace-clipboard node (a drop on the canvas or "Paste to Input") rebuilt the node with `key[]=value` for every
  property. Both engines append on the `[]` signature, so a pasted node's `skill` and every other scalar arrived as a one-element list
  (`"skill": ["graph.math"]`) and the traveler read the route as `[graph.math]`. Found while the webapp's documentation was regenerated
  (Increment 152) and verified on the Java engine.
- **The fix.** The paste writes the node the way the engine's own `edit node` prints it: `key=value` for a scalar, one `key[]=element` line per
  list element in list order, `path.key=value` per leaf of a nested map and `'''` around a multiline value, through the node editor's conversion
  and the one authoring command builder (the clipboard had a builder of its own). A node the grammar cannot carry (an empty list or map, a value
  containing `'''`, more than one type) is reported as "Paste failed" instead of being sent.
- **The bundle.** `index-lxX8FQ68` became `index-CN-KsNrA`; the vendor chunks, the stylesheets and the 42 mirrored help pages are byte-identical.
- **Checked.** The webapp's own tests in the Java repo (44 files, 353 tests, nine new for the builder and the paste plan);
  `cargo test -p mercury-knowledge-graph -p minigraph-playground`: 13 suites, 75 tests, 0 failed. Live on this engine (the example built from
  this branch, serving `index-CN-KsNrA`): `import graph from tutorial-3`, clip `fetcher`, "Paste to Input" produced `update node fetcher` with
  `skill=graph.api.fetcher` and the three lists as `[]` rows; the engine answered `node fetcher updated`, and `GET /api/graph/session/{id}` shows
  `"skill": "graph.api.fetcher"` with `dictionary`, `input` and `output` as lists. The same drive on the Java engine also covered the `create`
  path after `session reset`.

Gates: `cargo test` for the two crates, `check-doc-claims`, `check-llms-links`.

---

## Increment 154 — A mock-data upload loads every member's instance; the Playground's run controls are three steps (2026-10-02)

Lock-step with mercury-composable #498 (the Java engine change, the webapp change and the regenerated bundle), on Eric's three
loose ends for the Playground UI.

- **The engine change.** `commands::upload_content` (REST `POST /api/mock/{id}`) used to write the payload into the uploader's
  instance and say so in the uploader's console only; in a collaborative session another member's replayed `run` executed on an
  instance that never received the data and aborted (the Java side found this on 2026-10-02 and parked it). The upload now travels
  like a command: `upload_content` checks that the session has an instance and sends an `upload` event to the command service;
  `handle_upload` loads it when the session is the primary and replays it (`forwarded`) into every subscriber's instance, or
  forwards it to the primary when the session is a subscriber (which then receives it back on the replay); `load_mock_content`
  sets `input.body` and says `Mock data loaded into 'input.body' namespace` in that member's console. A session without an instance
  is still refused at the REST edge (`upload_mock_content` keeps its 400).
- **The UI change (deployed bundle).** Instantiate only creates the instance; the new Upload button opens the mock-input form for
  the clicking member's own session (no console command, so no replayed invitation opens a form elsewhere); Run runs with whatever
  input the instance holds — uploading is optional (tutorial 1 reads no input). The multi-select hint on the canvas is gone.
  `help upload` and `help session` describe the shared upload; the 42 mirrored help pages follow the Java source. The console's connection
  rows show the local time as `HH:MM:SS` (Eric's touch-up during review; the `session` command keeps the full start time); the live drive
  below ran on the bundle's predecessor `index-B56ISx7m`, which differs only by that touch-up.
- **Checked.** `cargo test -p mercury-knowledge-graph --test graph_runtime` with the new `mock_upload_loads_every_member_instance`
  step (a subscriber's upload and the primary's upload each reach both instances, both consoles confirm, an unknown session is
  refused): `graph_runtime_end_to_end` ok; `check-doc-claims` 34/34; `check-llms-links` 38/38. Live on this engine, two browser
  sessions on the example built from the branch (port 8096): the subscriber subscribed to the primary, the primary's Instantiate created
  both instances and opened no form anywhere, the subscriber's Upload opened the form in its own tab only (path `/api/mock/{its id}`),
  `{"person_id": 100}` landed in both instances (`/api/inspect/{id}/input.body` on each) with both consoles confirming, and the primary's
  Run completed in both sessions with the same output (`inspect output`: Peter, 100 World Blvd); no browser console errors.

Gates: `cargo test` for the crate, `check-doc-claims`, `check-llms-links`.

## Increment 155 — The Playground imports a graph model from a file, downloads one, and names its raw tab Raw (2026-10-03)

Lock-step with mercury-composable #500 (the Java engine endpoint, the webapp change and the regenerated bundle), the first
sprint item for Playground UI usability (Eric).

- **The engine change.** A new dev-mode endpoint `POST /api/graph/import/{id}` (`import.graph.content`, `rest::import_graph_content`
  → `commands::import_content`) takes a graph model from a file and makes it the session's draft. `commands::validate_graph_model`
  refuses, by name, anything that is not a JSON object whose only top-level sections are `nodes` (mandatory, a list) and `connections`
  (optional, a list - a work in progress may have none), then runs the model through `MiniGraph::import_graph` on a scratch graph so a
  node without alias or types is refused at the edge (`Invalid graph model - missing alias in node entry-1`); CompileGraph remains the
  quality gate at deployment. The model then travels like a command, the shape of Increment 154's mock upload: `handle_import` replaces
  the draft when the session is the primary and replays it (`forwarded`) into every subscriber's draft, or forwards it to the primary
  when the session is a subscriber; `import_graph_model` clears a graph instance and says `Graph model imported as draft` in every
  member's console - the line the webapp already refreshes on. `import graph from` shares `import_graph_model`, so a corrupt file now
  reports `Graph model not imported - <reason>` instead of leaving an empty draft silently. An unknown session answers 404. The
  playground example, the starter template and the cache example list the route in `rest.yaml` beside `upload.mock.content`.
- **The bundle** (`index-Cv2pdvxg`, byte-identical with the Java engine's, deployed by the Java repo's `npm run release:all`): the Graph
  view's **Import Graph** button (toolbar and empty canvas) and a `.json` file dropped on the canvas import through the endpoint after
  the same validation in the browser (`utils/graphFile.ts`); the UI asks before replacing a loaded graph. A **Download** button beside
  Copy (Graph and Raw views) asks for the graph id and saves `<graph-id>.json`, the root node named after the id as `export graph as`
  does (Chromium's save dialog picks the folder, other browsers download). The "Graph Data (Raw)" tab is "Raw". `help import` and
  `help export` describe the UI paths; the 42 mirrored help pages follow the Java source.
- **Checked.** `cargo test -p mercury-knowledge-graph --test graph_runtime` with the new `graph_import_loads_every_member_draft` step (a
  subscriber's import reaches both drafts, the validator's three refusals, a work in progress without connections reaches the
  subscriber, an unknown session is refused): `graph_runtime_end_to_end` ok; `cargo fmt --check` and clippy (`--all-targets -D
  warnings`) clean. Live on this engine (port 8096, two browser sessions): a file dropped on a standalone session imported it; after B
  subscribed to A, A's file import (confirmed in A's replace dialog) replaced both drafts and B's file import replaced both again, every
  console printing `Graph model imported as draft`; over HTTP the endpoint answered 400 with the section named, 400 for a non-list
  `nodes`, 400 for a node without alias, 400 for a list body and 404 for an unknown session - the same five bodies as the Java engine.

Gates: `cargo test` for the crate, `check-doc-claims`, `check-llms-links`.

## Increment 156 — A mapping source inserts its dynamic variables verbatim; the bundle is regenerated (2026-10-03)

Lock-step with mercury-composable #503 (`GraphLambdaFunction.substituteMappingSource`), found while documenting
dynamic keys after a live Playground demo (a keyed census table read with `census-2020.{model.state}`).

- **The engine change.** A mapping source renders its `{namespace.key}` references with `common::substitute_mapping_source`, which
  quotes a text value only inside a JSONPath filter (`$.` with `@`). The six mapping call sites use it: `handle_data_mapping_entry`
  (`mapping[]` entries and `MAPPING:` statements), `get_for_each_mapping`, `perform_fetcher_output_mapping` (the `output[]` entries),
  `fill_fetcher_api_parameters` (fetcher and extension `input[]`), `build_task_request` (`graph.task` `input[]`) and
  `perform_dictionary_output_mapping`. They used `substitute_var_if_any`, the expression renderer, whose boolean-operator heuristic
  quoted every text value when the source text held `!`, `<`, `>`, `==`, `&&` or `||` (`text(Hello {input.body.name}!)` gave
  `Hello 'Peter'!`). Statement commands and expressions keep `substitute_var_if_any`.
- **The pin.** `unit-test-mapping-1` (byte-identical with the Java fixture) and `mapping_source_resolves_dynamic_variables_verbatim`:
  a key segment of a keyed table, a list index, a plugin argument, text with `!`, `>`, `&&` and `==`, a `MAPPING:` statement beside a
  `CONDITION`, an unresolved reference rendering `null`, a composed-key miss leaving an output target untouched, a JSONPath filter
  that still quotes, and a case-sensitive composed key. With the old renderer restored the step fails at `Hello 'Peter'!` (negative
  control). The fixture's filter matches two rows: a one-match filter returns a scalar here and a one-element list in Java (Jayway's
  indefinite-path rule), a separate parity gap.
- **Docs and bundle.** The grammar gains "Dynamic keys and values in a source" (`#dynamic-keys`), the skills reference a keyed table
  (`#keyed-table`), the agent guide's checklist the keyed read, and the plugin table the `-1` of the numeric conversions; the claim
  `mapping-source-dynamic-variables` pins it. The bundle deployed from the Java repo (`index-Cv2pdvxg` became `index-Bz9k-ffR`)
  carries the data-mapper help's new "Dynamic keys" section; the 42 mirrored help pages follow the Java source.

Gates: `cargo test` for the crate, `check-doc-claims`, `check-llms-links`.

## Increment 157 — A `$.` JSONPath query takes Jayway's result shape (2026-10-03)

The Java engine's JSONPath goes through Jayway, which shapes a result by the kind of path; this engine shaped it by the number of
matches, so a filter that matched one node gave a bare value here and a one-element list in Java. Found while pinning Increment
156, whose shared fixture sidesteps it with a two-row filter (thread `rust-jsonpath-indefinite-list`).

- **The rule, probed against Jayway 3.0.0** (the version the Java engine ships): a definite path yields the value, or
  `PathNotFoundException` (Mercury's not found) when it is absent; an indefinite path always yields a list, `[x]` for one match and
  `[]` for none - after its first indefinite step a missing member only empties the list, and a missing index before it is not an
  error either - except that a missing member name before the first indefinite step, or a name applied to a value that is not an
  object, throws (`$.missing..price`, `$.shop.items[1].missing[*]`, `$.shop.single.x[*]`).
- **The engine change.** `MultiLevelMap::json_path_query` (`crates/event-script/src/mlm.rs`) classifies the path that parsed (the
  original, or its hyphen-tolerant bracketed rewrite): `path_shape` reads it segment by segment - dot names, the wildcard
  shorthand, descendant segments, and bracketed selections split at their top-level commas, outside quotes and a filter's own
  brackets, with RFC 9535 string literals decoded (escapes and surrogate pairs) - into `Definite` or `Indefinite(prefix)`, the
  steps before the first indefinite segment. A definite path keeps the at-most-one-node answer; an indefinite one returns the list,
  or `None` when `misses_a_member_name` finds a prefix name absent. `serde_json_path` keeps its parsed query private, so the
  classification reads the string; a construct the scanner does not recognize keeps the count rule.
- **The pins.** The unit tests `json_path_result_shape_follows_jayway` (every probed case) and
  `path_shape_reads_brackets_quotes_and_filters`; the end-to-end step `json_path_source_takes_the_jayway_shape` on
  `unit-test-jsonpath-1` (byte-identical with the Java fixture: a definite path, one match, no match, a wildcard, a slice, a deep
  scan, a missing leaf, a missing index, a missing prefix name, an absent definite path); with the count rule restored the step fails
  at `expected a list at one_match` (negative control). The compiler test counts 61 graphs. Claim `json-path-result-shape` on the
  Event Script syntax page, which states the rule; the knowledge-graph grammar's `$.…` entry points at it.

Gates: `cargo test` for the workspace, `check-doc-claims`, `check-llms-links`.

## Increment 158 — The graph packager: pack, unpack and inspect graph sets from the command line (2026-10-05)

RFC-0005 (graph sets, decided by Eric on 2026-10-03) starts with its first two work packages, in lock-step with the Java engine:
the deployment gate becomes one shared function (WP1), and a command line packs graph sets with it (WP2). The package is the
canonical package of ADR-0026; this is its first consumer.

- **WP1, the gate as a function.** The compiler's static checks - the deprecated mapping syntax converted in place, the structural
  import, the root node's `purpose`, an `end` node and `model_validator::validate` - move from `compiler.rs` to
  `knowledge_graph::model_gate::validate(graph_id, &mut model)`, which `compiler::load_and_validate` now calls (no change in
  behavior; the property-aware mapping-entry test moved with the code). The module also holds the file-name rule
  (`is_valid_graph_id`, which `commands.rs` now delegates to) and `declared_root_name`. Java twin: `GraphModelGate`.
- **The set rules.** `knowledge_graph::graph_set` (Java twin: `GraphSet`, messages word for word): `pack` refuses with every reason -
  the set name and graph ids by the file-name rule, a root `name` that differs from its graph id, the reserved manifest fields
  (`set` is written from the set name, `format` and `format_version` by the packager), a `graph_id` that names no graph, and every
  gate failure, checked on a copy read the way the gate reads a deployed graph (`ConfigReader::from_map`, references resolved)
  while the model is packed as written; `read` strict-reads and checks entry names, root names, binary values and `graph_id` before
  a name becomes a path; `to_json` writes readable JSON in canonical key order.
- **WP2, the command line.** The new workspace member `tools/graph-packager` (`mercury-graph-packager`, binary `graph-packager`,
  `publish = false`, so the release's `cargo publish --workspace` leaves it out): `pack` (files, a folder, or `--from-manifest
  graphs.yaml`, whose `classpath:` location is refused with a hint), `unpack`, `inspect [--json]`; exit codes 0, 1 (a refused input)
  and 2 (an I/O or format error); log lines on standard error at `warn` (`RUST_LOG` overrides), so `inspect --json` is pure JSON.
  Fourteen tests in `tests/cli.rs`, twins of the Java `GraphPackagerTest`.
- **Cross-engine proof** (the interop report gains an addendum). Both command lines pack the 14 tutorials to identical bytes
  (20,274 bytes, SHA-256 `4715598820261ca6…`), print identical `inspect` reports, unpack each other's files to identical JSON and
  re-pack them to the original bytes; on the 52 fixtures byte-identical in both repositories both gates refuse the same 18 graphs
  (17 reasons word for word; the eighteenth names `graph.js` only in Java), and the 34 accepted fixtures pack to identical bytes
  (44,776 bytes, `7acbad4d862f2092…`). Negative control: one character changed in one tutorial changes the bytes.
- **A graph holds no null property (Eric's ruling, 2026-10-05: "`"key": null` is not allowed and should be filtered out"; an empty
  string is allowed).** Found while building the packager: the Java configuration reader drops a null-valued key when it normalizes
  a graph (the engine's serializer drops one by default too), while this reader kept it and `MiniGraph::import_graph` refused it
  ("value cannot be null"), so a graph holding `"key": null` deployed on Java and was refused here, by the compiler and the packager
  alike. Now `model_gate::without_null_properties` filters a map entry whose value is null, at every depth - `"key": ""` stays,
  and a list keeps its elements in place - in `compiler::load_raw_graph` (the startup compiler and `instantiate graph`) and in
  `graph_set::pack` and `read`. It is `serializer::strip_nulls_always`, the transport serializer's strip without its switch, so
  `serializer.null.transport=true` (which keeps nulls on the event transport) changes nothing in a graph or a package; the CLI
  test `the_null_transport_switch_does_not_reach_the_package` turns the switch on, shows the switched strip keeping a null, and
  packs the same bytes.
- **The deploy read reproduces Java's normalization; the draft import filters nulls (Eric approved both, 2026-10-05, as options A
  and E of the alignment write-up).** Probing both engines' graph read with the same inputs showed that the Java configuration
  reader drops more than nulls: its flatten-and-rebuild also removes an empty map or list (and one left empty), turns such an
  element inside a list into null and drops it at the end - so a mapping list ending in null passed the Java gate and failed this
  one, and an empty `{}` property deployed here but not there. `model_gate::normalize_graph` reproduces that after this
  engine's configuration reader (which already splits dotted keys the same way); `compiler::load_raw_graph` (startup and
  `instantiate graph`) and the packager's check copy apply it. A shared vector file,
  `tests/resources/graph-read-normalization-vectors.json` (byte-identical with the Java engine's test resources), pins the read
  in both engines (`compiler::tests::the_graph_read_follows_the_shared_normalization_vectors`, Java `GraphSetTest`). The Playground's
  draft import (`commands::import_graph_model`, the one place the REST import, its replay and `import graph from` pass) and
  `validate_graph_model` filter `"key": null` first: `import graph from` reads a file as text, so a deployed graph holding a null
  could not be imported before. Negative control: without the filter the new playground step reads `Graph model not imported -
  value cannot be null`. Java twin: `GraphCommandService.importGraphAsDraft` and `validateGraphModel`. Pinned by `compiler::tests::a_deployed_null_property_is_filtered_out`, the `graph_set` and
  `model_gate` unit tests and the CLI test `a_null_property_is_filtered_out_when_packed`; both command lines pack a graph holding
  nulls to identical bytes (336, `f2517ea7c0402067…`). Java twin: `GraphModelGate.withoutNullProperties`.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test` for the workspace,
`check-doc-claims`, `check-llms-links`.

## Increment 159 — A set of one graph is pinned: packing a graph alone is how one graph is signed (2026-10-06)

Eric's rule, given when the Java engine promoted RFC-0005 to ADR-0027: a graph set holds one graph or more, and the single-graph
set is there on purpose, so that one graph can be signed on its own. The packager already allowed it (`graph_set::pack` refuses
only an empty set), but no test named it; this increment pins it, in lock-step with the Java engine. Checked live first: a
detached Ed25519 signature made over the Java engine's pack of `tutorial-1` verified this engine's pack and a repack of the
unpacked file, and failed once a manifest field changed.

- **The test.** `tests/cli.rs` `a_single_graph_is_packed_alone_so_it_can_be_signed` (twin of the Java
  `GraphPackagerTest.aSingleGraphIsPackedAloneSoItCanBeSigned`): one graph file named on the command line packs as `Packed 1 graph`
  into 327 bytes whose SHA-256, `c500281ada1b5582…`, both engines' tests pin; a second pack and a pack of the file `unpack` writes
  give the same bytes, so a detached signature still verifies; another `version` gives other bytes, because the manifest is signed
  with the graph; and an empty folder is refused with exit code 1 and `a set needs at least one graph`, writing nothing.
- **The design is ADR-0027 now** (the Java repository's ledger). The packager's README points to it and states the rule under
  Signing, and the canonical package guide's "Not part of the packager" paragraph no longer lists the folder tooling and the
  graph-set loader as deferred.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test -p mercury-graph-packager`,
`check-doc-claims`, `check-llms-links`.

## Increment 160 — A MsgPack payload nested deeper than 64 levels is refused (2026-10-06)

Found while answering a security finding on the Java engine's `msgpack-core` 0.9.12 (CVE-2026-90472, deep nesting in the library's
`unpackValue`): the Java engine never calls that method, but its own `MsgPack` reader recursed without a bound, and Eric asked for a
nesting limit in both engines - "a smaller and realistic nesting level" than the libraries' 1,024.

- **Measured first** (a throwaway test, not committed): this engine decodes untrusted bytes with `rmp_serde::from_slice` - the envelope
  (`EventEnvelope::from_bytes`) and the Event API's compact-format check (`is_compact_envelope`). rmp-serde's default depth is 1,024 and
  it counts the outermost container, so a release build decodes 1,023 nested arrays and refuses the 1,024th. A debug build's 2 MiB
  thread stack overflowed first: 500 nested arrays decoded and 600 aborted the process (`fatal runtime error: stack overflow`).
- **The limit:** `platform_core::serializer::MAX_DEPTH` = 64, the outermost container being level 1, the same number and the same
  counting as the Java engine's `MsgPack.MAX_DEPTH` and both engines' canonical packager. `serializer::from_msgpack` is
  `rmp_serde::from_slice` with `set_max_depth(MAX_DEPTH + 1)` (rmp-serde refuses the container that brings its counter to zero) and
  reports `Nesting deeper than 64 levels`, the Java engine's text. `EventEnvelope::from_bytes`, `is_compact_envelope` and the
  distributed-cache example's `unpack` decode through it; the canonical packager keeps its own bound.
- **Tests:** `serializer` unit tests (64 nested arrays, maps or a mix decode; 65 are refused by name; 100,000 nested arrays are refused
  instead of overflowing the stack) and `envelope_wire_format::an_envelope_nested_too_deep_is_a_decoding_error` (a body nesting 63
  levels decodes, 64 does not, because the envelope map is level 1), twin of the Java `EventEnvelopeTest`. The claim
  `msgpack-nesting-limit` pins the rule in the envelope reference on both engines.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`,
`check-doc-claims`, `check-llms-links`.

## Increment 161 — A deployment manifest deploys packaged graph sets (2026-10-06)

ADR-0027's third work package (WP3, the loader), in lock-step with the Java engine's `GraphSetLoader` (messages word for word).

- **The manifest:** beside `graphs`, a manifest may list `sets` (packages read from its `location` as `<set>.pack`, `classpath:` or
  `file:`) and name `unpack`, a `file:/` folder the application can write. `unpack` is refused when it is missing, not `file:/`,
  the Playground's temporary folder (`location.graph.temp`) or inside it, used by another manifest, or not writable (a probe file);
  the manifest's sets are then skipped with an ERROR and its loose graphs still compile.
- **The loader** (`knowledge_graph::graph_set_loader`, called by `compiler::compile_manifest` after the manifest's own graphs):
  - `load` checks the set name before it becomes part of a path, reads the package strictly with `graph_set::read`, which checks
    the entry names, the root names and `graph_id`;
  - the graphs are written to `<unpack>/<graph-id>.json` with `graph_set::to_json`;
  - `gate` reads each one back the way a deployed graph is read (`compiler::load_raw_graph`, references resolved) and validates
    it with `model_gate::validate`; any failure registers none of the set (`Set x rejected - n of m graphs failed: ...`);
  - `register` replaces an earlier copy with an ERROR (`Graph x from set s (unpack) replaces the copy from ...`), and a loose
    graph of a later manifest that replaces a set's copy logs an ERROR too.
- **The generated manifest** `<unpack>/graphs.yaml` lists the deployed graphs with `location: <unpack>`, records each set's source,
  SHA-256 and manifest fields as comments, and keeps a `generated` map of the files per set, which the next start deletes before
  it unpacks again; no other file in the folder is touched. The unpack folder is a deployed location, so `list graphs` (which now
  shows `(set s, version v)`) and `import graph from` find the unpacked graphs. The registry keeps each graph's set
  (`graphs::DeployedSet`, `add_set_graph`, `graph_set`).
- **Tests:** `tests/graph_set_loader.rs`, one runtime for eight steps, twins of the Java `GraphSetLoaderTest`: a set deploys and
  the graph executor serves it; a set with a graph the gate refuses registers none; a duplicate is won by the later copy in both
  directions; the `unpack` refusals; the next start removes a dropped graph's file and keeps the operator's own file; a crafted
  entry name writes nothing; a missing package leaves the other sets deployed; a set read from a `classpath:` location. The
  playground scenario gains `a_graph_from_a_set_is_listed_with_its_set_and_imports` (Java twin in `CompanionSyncTest`).

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`,
`check-doc-claims`, `check-llms-links`.

## Increment 162 — Tests leave no temporary files behind (2026-10-06)

Eric's rule: unit tests remove the temporary files they write when they complete, checked by measuring. In lock-step with the
Java engine, whose shutdown hook now removes its emptied holding folder too (Eric's ruling).

- **Measured first:** each test binary ran on its own, and everything newer than a marker in the system temp folder and `/tmp`
  was listed. One workspace run left 36 entries in the system temp folder (the per-process folders the tests give
  `transient.data.store` or `location.graph.temp`, and `rest-*-<pid>.yaml` files; 233 had built up) and one
  `<app>-<uuid>/RUNNING` folder in `/tmp/reactive` for each of 33 binaries that keep the default store, because a test binary never
  reaches the lifecycle's graceful exit, the only caller of `elastic_queue::shutdown_cleanup`. `graph_runtime` also left eight
  Playground drafts in `/tmp/graph` and two suspend records, and `flow_runtime` the `/tmp/resilience` folder.
- **`elastic_queue::shutdown_cleanup`** removes the per-instance folder once it has purged the segments and the marker
  (`remove_holding_area`, unit-tested; not with `running.in.cloud`, and not a folder holding other files); CHANGELOG item 20. The
  lifecycle test that called it moved to `tests/shutdown_cleanup.rs`, a process of its own, because the cleanup removes the holding
  area that the other lifecycle tests share.
- **`mercury-test-support`** (`crates/test-support`, dev-only, `publish = false`): `temp_root()` gives a test process one folder,
  `<system temp>/mercury-test-<pid>`, and `run_at_exit(fn)` registers a cleanup; one `atexit` hook runs the cleanups and removes the
  folder when the test harness exits, whether the tests passed or failed. The one `unsafe` call lives here, so platform-core stays
  free of it (Eric chose the cleanup in test code over an exit hook in the engine).
- **The tests:** 31 files point their per-process folders and `rest.yaml` files at `test_support::temp_path`; every test in the 33
  default-store binaries registers `elastic_queue::shutdown_cleanup` with `run_at_exit` (and the two platform-core unit tests that
  start a platform); `graph_runtime` closes the sessions it opens (the engine removes their drafts) and removes the two suspend
  records; `flow_runtime` removes `/tmp/resilience` through a drop guard. The starter templates cannot depend on a workspace-only
  crate, so their tests run the cleanup through a small drop guard.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`,
`check-doc-claims`, `check-llms-links`; and the per-binary measurement again, which lists nothing left behind.

## Increment 163 — Shared hostile-header vectors for the MsgPack decoders (2026-10-06)

The Java engine replaced `msgpack-core` with its own codec (mercury-composable #517, ADR-0028) and, with it, wrote down how a
decoder must treat a header that promises more than the input holds. This engine was believed to behave that way - `rmpv` collects
an array or map into a `Vec::new()` rather than preallocating the declared count (its issue #151 rule), `rmp-serde` bounds its
string and binary preallocation, and both engines bound nesting at 64 since Increment 160 - but the parity was a belief, not a
test, and the test found one gap. Eric asked for the shared vectors.

- **The file:** `crates/platform-core/tests/resources/msgpack-hostile-header-vectors.json`, byte-identical with the Java engine's
  `system/platform-core/src/test/resources/` copy. 22 inputs every decoder must refuse - a str, bin or ext length or an array or
  map count beyond the remaining bytes (the `map 32` shape of CVE-2026-90473 among them), fixed-width values cut short, the
  never-used byte `0xc1`, 65 nested arrays or maps - and 9 controls that must decode to exactly their JSON value (non-minimal
  headers, a small `uint 64`, 64 nested arrays), so a decoder that refuses everything fails too. Every input is a top-level
  container, so it reaches a decoder through the same entry points as an event payload.
- **The test:** `msgpack_hostile_header_vectors` runs every vector through `serializer::from_msgpack::<rmpv::Value>` (the envelope
  and the Event API's format check), `EventEnvelope::from_bytes` and `canonical_packager::decode`; the Java twin
  `MsgPackHostileHeaderVectorsTest` runs the same file through `MsgPack.unpack`, `EventEnvelope` and `CanonicalPackager.decode`.
  A rejection must be a decoding error - never a panic, a stack overflow or an allocation sized by the header.
- **The gap the vectors found, fixed:** `rmpv` reads the never-used byte `0xc1` as nil, so `canonical_packager::decode` accepted
  `91 c1` where `rmp-serde` and the Java decoder refuse it. The canonical decoder now walks the markers first (`check_markers`,
  iterative, no decoding and no allocation): `0xc1` and a header whose declared length or count exceeds the remaining bytes are
  refused at the header, the Java reader's rule. The envelope path (`rmp-serde`) already refused both.
- **The claim** `msgpack-hostile-header` states the rule in the envelope reference on both engines, beside `msgpack-nesting-limit`.
- **Observed, not changed:** on empty input the Java `MsgPack.unpack` returns an empty map while this engine's decoders refuse it;
  the vectors leave that case out until it is ruled on.

Gates: `cargo fmt --all --check`, `cargo clippy -p platform-core --tests -- -D warnings`, `cargo test -p platform-core`,
`check-doc-claims`, `check-llms-links`.

## Increment 164 — Empty MsgPack input is an empty map, as the Java engine reads it (2026-10-06)

The shared hostile-header vectors (Increment 163) left one divergence out: on empty input the Java engine's `MsgPack.unpack` returns
an empty map (and `new EventEnvelope(new byte[0])` an empty envelope) while this engine's decoders refused it. Eric's ruling: Java is
the reference implementation, so the Rust port follows.

- **The change:** `serializer::from_msgpack` reads empty input as an empty map (`0x80`), and `EventEnvelope` carries a struct-level
  `#[serde(default)]` (its `id` had none, so `{}` failed on a missing field): `EventEnvelope::from_bytes(&[])` is an empty envelope -
  every field as `EventEnvelope::new()` gives it, the id a fresh uuid, exactly what Java's `new EventEnvelope(new byte[0])` holds -
  and a standard envelope that omits a key decodes as it does on Java. The Event API answers an empty body with `400 Missing routing path`, as the Java
  engine does, instead of a decoding error; its compact-format check is unchanged (an empty map is not compact).
  `canonical_packager::decode` keeps refusing empty input, as the Java canonical decoder does: a package is never empty.
- **The vector:** `control-empty-input-is-an-empty-map` in the shared file, the first control with `canonical: reject` - the event
  payload codec must decode it to `{}` while the canonical decoder must refuse it; both engines' vector tests read the marker.
- **Tests and claim:** `serializer::tests::empty_input_is_an_empty_map_as_in_java` and
  `msgpack_hostile_header_vectors::empty_input_is_an_empty_envelope_as_in_java` (the claim `msgpack-empty-input` in the envelope
  reference); the Java twin pins the same rule in `MsgPackHostileHeaderVectorsTest`.

Gates: `cargo fmt --all --check`, `cargo clippy -p mercury-platform-core --tests -- -D warnings`, `cargo test -p mercury-platform-core`,
`check-doc-claims`, `check-llms-links`.

## Increment 165 — A MsgPack payload holds exactly one value: bytes after it are refused (2026-10-06)

An independent correctness review of the Java engine's new codec found that its event payload decoder read one value and stopped, so
`80 c1` - an empty map, then the format byte the specification never uses - decoded as an empty map while the canonical package decoder
refused the same bytes as `Unexpected bytes after the value`. This engine behaved the same way: `rmp_serde` decodes the first value and
ignores what follows. The Java engine closed the gap as the reference implementation; this increment follows it.

- **The change:** `serializer::from_msgpack` proves the end of the input after the value. The zero-copy reader keeps its cursor to
  itself, so the decoder reads on: a probe for a number must fail for want of a marker byte (`InvalidMarkerRead` with `UnexpectedEof`,
  which a marker that is present can never produce, since the probe reads that marker and at most eight data bytes), and any other
  outcome - a value, or a failure past the first byte - means bytes follow the value, refused as `Unexpected bytes after the value at
  offset N`; the offset comes from a cursor-backed re-read of the first value, on the error path only. Nothing else changes: the hot
  path keeps the zero-copy reader and its messages, the nesting limit stands, and `canonical_packager::decode` already applied the
  rule. The Event API answers such a request with HTTP 400.
- **The vectors:** `bytes-after-the-value-never-used-byte` (`80 c1`) and `bytes-after-the-value-well-formed-nil` (`80 c0`) in the shared
  file, 24 rejects now, byte-identical with the Java engine's copy; the second shows the rule is about what follows the value, not about
  an invalid byte. An `IgnoredAny` probe was rejected on the way: a trailing truncated container (`80 91`) ends the input inside the
  probe, with the very error a clean end produces.
- **Tests and claim:** `serializer::tests::bytes_after_the_value_are_refused` (six trailing shapes, among them a truncated array header and
  a truncated `uint 8`, the cases that tell a present marker from a missing one, and the offset of a longer value) and
  `msgpack_hostile_header_vectors::bytes_after_the_value_are_refused`, the pin of the claim `msgpack-exactly-one-value` in the envelope
  reference; the Java twin pins the same rule in `MsgPackTest`.

Gates: `cargo fmt --all --check`, `cargo clippy -p mercury-platform-core --tests -- -D warnings`, `cargo test -p mercury-platform-core`,
`check-doc-claims`, `check-llms-links`.

## Increment 166 — The graph-set endpoints: pack and read a set over REST (2026-10-06)

ADR-0027's fourth work package (WP4, the endpoints), in lock-step with the Java engine's `PackGraphSet` and `UnpackGraphSet`
(messages word for word). The Playground panel of WP5 will call them, so the browser never carries a packager of its own (D7) and
can inspect a dropped package (D9).

- **`POST /api/graph/pack`** (`pack.graph.set`, `rest::pack_graph_set`, dev-gated in `lib.rs` like its siblings): the body is
  `{"manifest": {"set": "<name>", ...}, "graphs": {"<graph-id>": <model>, ...}}`. `manifest.set` names the set and its file - the
  one place the request carries the name, taken out of the manifest before `graph_set::pack` writes it back; every other manifest
  field is caller text, and `format` and `format_version` are refused as the packager's. Every model passes
  `commands::validate_graph_model` (the import validation) and then `graph_set::pack` runs the gate (D2), so the set is refused
  with every reason when any rule fails: HTTP 400 `Set not packed - <graph-id>: <reason>; ...`. The answer is the package as
  `application/octet-stream` with `Content-Disposition: attachment; filename="<set>.pack"` - the same bytes the command line writes.
- **`POST /api/graph/unpack`** (`unpack.graph.set`, `rest::unpack_graph_set`): the body is the package bytes
  (`application/octet-stream`; the edge hands the function a `Value::Binary`), the answer `{"manifest": {...}, "graphs":
  {"<graph-id>": <model>, ...}}` through `graph_set::read`, the manifest as the package holds it. Bytes that are not a canonical
  package, and a set that breaks a rule (an entry not named `<graph-id>.json`, a root name that differs from its id, a `graph_id`
  naming no graph), answer 400 `Not a graph set - <reason>`; a body that is not the package answers `The request body is the graph
  set (.pack) to read, sent as application/octet-stream`.
- **The routes** join the three `rest.yaml` copies (the playground example, the cache example, the starter template) and the
  crate's test `rest.yaml`.
- **Tests:** `tests/graph_set_endpoints.rs`, one runtime for six steps through the real HTTP edge, twin of the Java
  `GraphSetEndpointTest`: the download's bytes equal `graph_set::pack`'s and read back; a graph without an `end` node is refused by
  name; a foreign top-level section is refused by the import validation; a missing `manifest.set` and a missing `graphs` section;
  the unpacked manifest and graphs; bytes that are not a package, a crafted entry name (`../escape.json`) and a JSON body.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`,
`check-doc-claims`, `check-llms-links`.

## Increment 167 — The graph-set endpoints move to `/api/graph-set` (2026-10-06)

Eric's review of WP4: `/api/graph/pack` and `/api/graph/unpack` collided with the graph executor's route `/api/graph/{graph_id}`, where a
POST to `/api/graph/pack` is a run of a graph named `pack`. The two endpoints are now `POST /api/graph-set/pack` and
`POST /api/graph-set/unpack` - the service names `pack.graph.set` and `unpack.graph.set` unchanged - in the three `rest.yaml` copies, the
crate's test `rest.yaml` and `tests/graph_set_endpoints.rs`; the Java engine made the same move the same day. Nothing else changes:
Increment 166's contract, messages and bytes stand.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test --workspace`,
`check-doc-claims`, `check-llms-links`.

## Increment 168 — The Playground packs graph sets and reads them back (2026-10-06)

WP5 of ADR-0027, a webapp change deployed from the Java repository, the Playground's one source: the bundle `index-8ny1Kyfm.js` /
`index-BPFbHZo4.css` and `template/playground.html` replace `index-Bz9k-ffR.js` / `index-C_YT0wRg.css`; the help mirror is unchanged.
The Tools menu gains **Graph set packaging**, a panel in the console's slot: several `<graph-id>.json` files dropped or browsed at once and
the current graph become the entries of a set, with a manifest - the set name required and following the file-name rule, `version` and
`description` suggested, free fields, `graph_id` checked against the entries - and **Pack and download** has this engine pack the set
through `POST /api/graph-set/pack` (Increments 166 and 167; the gate runs there) and saves `<set>.pack` through the browser's "save as"
dialog or into the download folder. What the engine would refuse is flagged in place before packing (an id that breaks the file-name
rule, a root name that differs from its id, a duplicate id) and a refused set is shown as the engine states it. A `.pack` dropped on
the panel is read back through `POST /api/graph-set/unpack` and shown - its manifest and its graphs - with **Import as draft** per
graph (the import path of Increment 155, which asks before replacing a loaded graph) and **Edit as new set**, which loads the graphs
and the caller fields into the editor to pack the set again. The webapp sources, their vitest suites (53 files, 416 tests) and the
pages under `webapp/docs/` live in the Java repository.

Gates: `cargo test -p mercury-knowledge-graph -p minigraph-playground` (the home page serves the new bundle; the mirrored help
answers), `check-doc-claims`, `check-llms-links`.

## Increment 169 — The graph-set lane is documented (2026-10-07)

WP6 of ADR-0027, the docs and the ledger, in lock-step with the Java repository. The configuration reference's
`graph.model.automation` entry gains *Packaged sets*: `sets` beside `graphs`, the `unpack` folder (`file:/` only, writable, one
manifest per folder, never the Playground's temp folder), the strict read and the name checks before any path is built, all or none,
the precedence across sets with the ERROR for a duplicate that involves a set, the generated manifest as the implicit next entry of
the automation list, `list graphs` with the set and version. The canonical package format gains a *Graph sets* section - the file
and the set name, the `<graph-id>.json` entries and the root-name rule, the manifest fields, no clock, the one-graph rule, the three
tools (`cargo run -p mercury-graph-packager -- …`, the Playground's **Graph set packaging** panel, the manifest's `sets`), the
detached signature - and its deferred-items paragraph shrinks to what is still deferred. The AI agent guide's rapid-prototyping
recipe gains *The packaged path* (pack, stage with `sets` and `unpack`, restart, verify `Deployed set …`), the first-graph
walkthrough points to it, and the starter template's `graphs.yaml` shows the keys in comments. The Playground's `help package`
topic, written in the Java repository and mirrored here with the regenerated bundle (`index-BzTSO1y8.js`), explains the panel, the command line and the
deployment. Five claims pin the loader's rules on `tests/graph_set_loader.rs`: `graph-set-all-or-none`, `graph-set-duplicate-error`,
`graph-set-unpack-folder`, `graph-set-crafted-entry-refused`, `graph-set-next-start-cleanup` - the same ids and sentences as the
Java registry, pinned by the twin tests there. The sprint (WP1-WP6) is complete.

Gates: `check-doc-claims`, `check-llms-links`, `cargo test -p mercury-knowledge-graph -p minigraph-playground` (the mirrored
help answers `help package`).

## Increment 170 — The mock upload takes request headers (2026-10-08)

The twin of the Java engine's change (mercury-composable, the same day). A graph may read `input.header.*` as it reads
`input.body.*` - the executor copies the whole `input` of the invoking flow into the state machine - and the console's
`instantiate graph` lines could seed a header, but the toolbar's Instantiate-Upload-Run step could not. `rest::upload_mock_content`
reads a `namespace` query parameter (`parameters.query`, through a new `query_parameter` helper): `body`, the default, keeps the
existing rule (a map or a list as `input.body`); `header` takes a JSON object of text values as `input.header`, the names kept as
given (the graph reads headers case-insensitively, as a real request's); another namespace, or a header payload that is not an
object of text values, answers HTTP 400 with the Java engine's messages. The namespace rides in the `upload` event
(`commands::upload_body`), so `handle_upload` forwards and replays it unchanged to every member of a collaborative session, and
`load_mock_content` sets the named namespace and says `Mock data loaded into 'input.header' namespace`. The `upload mock data`
reply names both endpoints. The regenerated webapp bundle (one source, two targets) adds the Upload panel's optional **Headers**
row editor, the header hints and the Upload tooltip's count; `help upload` is mirrored from the Java repository. Pinned by
`mock_header_upload_loads_every_member_instance` in `tests/graph_runtime.rs`, the twin of the Java
`mockHeaderUploadLoadsEveryMemberInstanceTest`; the existing body test names its namespace.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test -p mercury-knowledge-graph
--test graph_runtime`.

## Increment 171 — The graph contract and the OpenAPI document on demand (2026-10-09)

RFC-0007's first work package, the twin of the Java engine's change of the same day. `contract.rs` derives a graph model's
contract in three tiers: the `describe graph` path scan (nesting, the `[]`, `[*]` and `[0]` array markers, now reading a JSONPath
`$.input.body...` reference too), direct evidence (typed constants and wrappers, plugins with a known result, `for_each` sources,
`graph.math` results, arithmetic and ordered-comparison operands) and one hop through a typed variable or a `graph.extension`
target's declared output; it merges the result with the optional `schema` property of the root node (`schema.body` for
`input.body`, `schema.header` for `input.header`) and of the end node (`output.body`, `output.header`), each part an OpenAPI 3.0
schema object - the declaration wins, a discovered path it lacks is kept untyped and flagged, a declared path the model never
references is kept and flagged, header names are case-insensitive - and renders the contract view, the describe lines and, through
`openapi.rs`, a minimal OpenAPI 3.0 document (the one endpoint `POST /api/graph/{graph-id}`, the request body and header
parameters, the `200` response with its body and headers, every staged `int(N) -> output.status`, the error shape, `info` from
the root's `purpose` and the deployed set's version, `servers` from the Host header). `rest::get_graph_openapi` serves
`GET /api/openapi/{graph_id}` and `GET /api/openapi/session/{sessionId}` (dev-mode, in the four `rest.yaml` copies): a YAML
attachment by default through `yaml_serde`, `?format=json`, `?view=contract`. `describe graph {id}` prints each path's type,
marks a declared-only path, lists the staged codes, says what is declared and points at the document; `collect_path_tokens` now
lives in the contract module. Query parameters are not part of the graph API, so they are neither declared nor derived (Eric).
Pinned by `tests/graph_contract.rs` over the shared vector file `graph-contract-vectors.json` (six cases, byte-identical with
the Java repository: the contract view, the document and the describe lines of each, compared through the canonical packager)
and by the runtime harness's `openapi_document_on_demand` scenario.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test -p mercury-knowledge-graph`.

## Increment 172 — Input validation at the root (RFC-0007, WP2) (2026-10-09)

RFC-0007's second work package, the twin of the Java engine's change of the same day. `schema.rs` compiles the `schema` property
of a root or end node - an object of a `body` part and/or a `header` part in the closed OpenAPI 3.0 subset (`type`, `properties`,
`required`, `items`, `enum`, `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum`, `minLength`, `maxLength`, `pattern`,
`minItems`, `maxItems`, `nullable`, `additionalProperties`; `title`, `description`, `example` and `format` documentary) - and
validates a value against it, every violation collected under its state-machine path (`input.body.items[2].sku`,
`input.header.X-Api-Key`) and rendered as one message capped at ten (`report`). The compiler refuses an unknown keyword, a keyword
that cannot apply to the declared type, a malformed value and a `pattern` outside the subset common to both engines (a textual
check for lookaround, atomic groups, backreferences and possessive quantifiers, since the regex crate has none of them and the Java
engine has them all); types are strict JSON types with an integral float counting as an integer; a header is text and a number or
boolean header validates the parsed text; the values the Playground grammar stores as text are read as the schema expects.
`schema::validate_request` is the built-in function `graph.schema.validator` (`{body, header, schema}` in, `{valid: true}` or 400
with the message out). `common::validate_input` is the assumed step: the executor and the traveler arm it when a run begins at a
root with a `schema` property (`GraphInstance::pending_input_validation`, never armed by a resumed traversal) and take it on the
first visit to the root in `walk_to`, before the root's own skill or anything else runs - one request to the validator route (the
application property `graph.schema.validator` names a substitute) with the run's deadline, trace and business correlation id,
the failure staged under `root.status`, `root.error` and `root.target` so the standard error path applies: the run aborts with
the validator's status and error map, or the root's `exception=` handler takes over with the generic exception context, and the
traversal log or console reports `Input validated by graph.schema.validator in N ms` on success. `model_validator::validate_schemas`
compiles the root's and the end's declaration at the gate and in the Playground's pre-run check, naming the node and the location;
`model_gate::validate` warns about a declared path the model never reads or a read path the declaration lacks. `regex` joins the
crate's dependencies. Pinned by `tests/graph_schema.rs` over the shared vector file `graph-schema-vectors.json` (56 compile, 29
validate and 2 report cases, byte-identical with the Java repository; the port matched on its first run) and by the runtime
harness's `input_validation_at_the_root` (the deployed graphs `unit-test-schema-1` and `-2`, the rejected `-err1` and `-err2`,
the function's own contract) and `dry_run_validates_the_input_at_the_root` (the console lines, the mock upload satisfying the
contract, the pre-run gate).

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test -p mercury-knowledge-graph`.

## Increment 173 — The Playground's Schema panel (RFC-0007, WP3) (2026-10-09)

WP3 of RFC-0007, a webapp change deployed from the Java repository, the Playground's one source: the bundle `index-l_GIA_Pq.js` /
`index-CwsEO400.css` and `template/playground.html` replace `index-0Gyz0OwM.js` / `index-CgeA9_-N.css`; the help mirror is unchanged
(43 pages). The Tools menu gains **Graph schema**, and the root and end node editors a link to it: a panel in the console's slot with
an **Input** tab (the root node's `schema` property, the request) and an **Output** tab (the end node's, the response), each a body
section with one row per path and a header section with one row per header name - path or name (the node grammar's rule, `[]` after
an array), type (strict JSON types; an array also has an item type), required, description, example, and a chip saying where the row
came from: `declared`, `discovered` (the tooltip names the referencing nodes), `from last run` or `new`. The rows are pre-filled from
this engine's contract view of the draft (`GET /api/openapi/session/{sessionId}?view=contract`, Increment 171, discovery merged with
the declaration; the description, the example and the carried constraints come from the node's own declaration only), **Fill from
last run** reads `input.body`, `input.header`, `output.body` and `output.header` through `GET /api/inspect/{sessionId}/{key}` and fills
the gaps (an untyped row gains the run's type, a row without an example the value, an unseen path is appended), **Save** builds the two
parts back (nested `properties` and `items`, `required` per level, each row's other keywords carried unchanged) and sends one
`update node <alias>` with the node's other properties re-sent as the node editor sends them - the engine clears the property set on
update - so every member of a collaborative session sees the result and an agent does the same by command; the reply `node <alias>
updated` closes the save, a rejection or no reply within 10 s is reported. **Download YAML** saves the draft's OpenAPI document under
the engine's file name. What the gate or the grammar would refuse is flagged in place (a blank or malformed path, a duplicate, a `[]`
path that is not an array, a scalar with nested paths, a header with an object type); the engine's declaration-versus-model issues
are listed above the rows; a missing `root` or `end` node is said. The webapp sources, their vitest suites (57 files, 453 tests) and
the pages under `webapp/docs/` live in the Java repository.

Gates: `cargo test -p mercury-knowledge-graph -p minigraph-playground` (the home page serves the new bundle; the mirrored help
answers).

## Increment 174 — The graph contract documented (RFC-0007, WP4) (2026-10-09)

WP4 of RFC-0007, the twin of the Java repository's docs change. A new guide page, *The graph contract*
(`docs/guides/knowledge-graph/graph-contract.md`, adapted from the Java repository's): the `schema` declaration on the root and end
nodes and its `body` and `header` parts written through the node grammar's composite keys; the closed OpenAPI 3.0 vocabulary with
the rules that follow (strict JSON types, headers as text matched case-insensitively, the `pattern` subset common to both engines,
`additionalProperties` by OpenAPI's default, ten violations per message) and the gate's messages; discovery in three tiers and
the typed `describe graph` output; the OpenAPI document on demand (`GET /api/openapi/{graph-id}`, `?format=json`, `?view=contract`,
the session draft route; what the document holds; `servers` from the Host header); input validation at the root (the assumed
step, the success line, the 400 shape, the `exception=` handler path, the `graph.schema.validator` property); the Schema panel of
Increment 173; the round trip through Swagger UI; the design rules. `help schema` is mirrored from the Java repository and
compiled into the regenerated bundle (`index-JgM0hGON.js` replaces `index-l_GIA_Pq.js`; the stylesheet `index-CwsEO400.css` is
unchanged; 44 help pages mirrored). The command grammar gains the typed `describe graph` paragraph, the `schema` bullet under
`create node` and a seventh invariant; the AI agent guide the recipe *Declare the contract* and a see-also line; the Playground
guide names the panel; the overview lists the page; the configuration reference gains `graph.schema.validator`; the page is in
the docs nav and `llms.txt`. Five claims pin the prose on this engine's own tests: `graph-schema-closed-vocabulary`
(`graph_schema::the_gate_accepts_the_vocabulary_and_refuses_the_rest`), `graph-input-validation-at-root`
(`graph_runtime::input_validation_at_the_root`), `graph-openapi-on-demand` (`graph_runtime::openapi_document_on_demand`),
`graph-contract-declaration-wins` (`graph_contract::shared_vectors_pin_the_contract_and_the_document`) and
`graph-schema-dry-run-parity` (`graph_runtime::dry_run_validates_the_input_at_the_root`).

Gates: `python3 scripts/check-doc-claims.py`, `python3 scripts/check-llms-links.py`, `cargo test -p minigraph-playground`
(the home page serves the new bundle; `help schema` answers from the mirror).

## Increment 175 — The API playground, twin of the Java module (2026-10-11)

A new application crate, `extensions/api-playground` (publish = false; `cargo run -p api-playground`, port 8200): Swagger UI in a
Mercury-branded page, the twin of the Java `extensions/api-playground` after its four October rounds (the fetch scripts, the
Reactive HTTP server instead of Spring Boot, the branded page, Deploy). REST automation serves the page as static content from
`resources/public` and three endpoints from `rest.yaml`: `GET /api/specs` (the specs documents offered - the specs folder named by
`api.playground.specs` and the sample document `resources/sample/yaml/demo.yaml`; a folder file wins over the sample document; sorted),
`GET /api/specs/{filename}` (`application/yaml` or `application/json`) and `PUT /api/specs/{filename}` (the page's Deploy: a plain
yaml/yml/json name, a non-empty text body, 409 for an existing name unless `?overwrite=true`, 503 without a folder; the folder is
created on first use). The three functions are untyped `ComposableFunction`s reading the request through `AsyncHttpRequest::from_value`;
the list's `time` is an ISO-8601 stamp computed without a date-time dependency. The page (`index.html`, `mercury-playground.css`,
`mercury-playground.js`) and the sample document are byte-identical to the Java repository's, the reference; the fetch scripts differ only in
their default target (`resources/public/swagger-ui`) and the next-step message. The binary refuses to start when
`public/swagger-ui/swagger-ui-bundle.js` is absent, with the fetch instruction - the analog of the Java module's enforcer rule,
chosen over a build-time check so `cargo test --workspace` in CI needs no network. Four unit tests on the `Specs` type cover the list,
the folder-over-sample rule and the bad names, the deploy states (create, 409, overwrite, 400, 503) and the body conversion.
The configuration reference gains an *API playground* section with `api.playground.specs`; the graph contract guide's round trip
describes the dialog instead of the explore bar; the README's repository layout lists the crate.

Gates: `cargo fmt --all --check`, `cargo clippy -p api-playground --all-targets -- -D warnings`, `cargo test -p api-playground`; the
binary run against the fetched assets - the page at `/`, the assets under `/swagger-ui/`, the three endpoints, the refusal without
the assets.

## Increment 176 — `f:rangeLookup`, a decision table of bands (2026-10-11)

The twin of the Java `SimpleRangeLookup`, from a field request: eligibility thresholds, tiers by amount and time windows are bands,
not lists of values, and `f:lookup` could not express them. `f:rangeLookup(table, value[, default])` in `plugins.rs` reuses the
decision-table helpers (`decision_table`, `decision_table_entry`, `map_entry`): `keys` names the bands in priority order and each
band field is ONE range written as text - `min..max` runs from `min` inclusive up to but excluding `max`, an omitted end is open
(the maintainer's ruling: one notation, the upper bound always excluded, so adjacent bands tile a scale with no gap and no
overlap and the rule reads the same for numbers, dates and text; a first draft's `min..<max` marker is refused by name). The
table decides how values compare: every bound numeric (`decimal::parse_canonical`) → the value through `decimal::operand`,
compared as a `BigDecimal` (a non-number fails by name, as `graph.math` does); every bound text → values compared as lowercased
text (ISO-8601 dates and times, alphabetic bands); a mix → refused. A Nil value, or a miss, answers the optional default. Errors by
name: arity, missing `keys`, a missing band, a malformed range, an empty range (lower not below upper), a mixed table. The
contract (`contract.rs`) types the plugin's result as a string. Pinned by `range_lookup_vectors.rs` over the shared
`range-lookup-vectors.json` (37 vectors, byte-identical in the Java repository), `range_lookup_matches_java_semantics` in
`plugins.rs`, and the graph fixture `unit-test-range-lookup-1` (a money band table and a time window table on skill-less nodes,
resolved by a `graph.data.mapper` node) in `graph_runtime`. Docs: the Event Script syntax guide's plugin table and *Range table
lookup* section, the skills reference's *Range tables*, the AI agent guide's checklist, the command reference's default sentence,
and the mirrored `help graph-data-mapper` with the redeployed bundle (`index-DW5BLW8Y.js` replaces `index-JgM0hGON.js`).

Gates: `cargo test -p mercury-event-script --lib lookup --test range_lookup_vectors`, `cargo test -p mercury-knowledge-graph --test
graph_runtime`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo fmt --all --check`.

## Increment 177 — `f:minRange` and `f:maxRange`, the bounds of a range (2026-10-11)

The twin of the Java `SimpleMinRange` and `SimpleMaxRange`, the maintainer's follow-up to `f:rangeLookup`: a flow or a graph could
place a value in a band but not read the band's bounds back. `f:minRange(range[, default])` and `f:maxRange(range[, default])` in
`plugins.rs` (`range_bound`) return the lower or upper bound of one range written in the band notation, **typed by the notation**:
a numeric bound is a number - a whole number within the 64-bit range an integer (`typed_number`), any other number a float - and a
text bound is text as written; an open end (`..2500`, `25000..`) answers the optional default, or Nil when there is none, so the
null-source rule leaves a mapping target unset. The notation now has one parser, `Range::parse(text, subject)`, that the three
plugins share (`Band` holds a `Range`), so a range is refused by one of them exactly when the others refuse it: malformed, mixing
a numeric and a text bound (a new per-band check, named by the band), or empty - `3..3` holds nothing, because the upper bound is
excluded (the maintainer's ask). The lookup checks every band when it reads the table, whatever the value - a Nil value included -
where it used to check a band only when the walk reached it, so a table holding a band that could never match is refused by name
on its first use; the mixed-table check moved ahead of the Nil shortcut for the same reason. `BUILTIN_PLUGIN_COUNT` is 60 (58
before). Pinned by `range_bounds_vectors.rs` over the shared `range-bounds-vectors.json` (34 vectors, byte-identical in the Java
repository; a JSON integer literal is an integer, any other number a float, as serde_json and the Java test's literal reading both
decide), three new entries of `range-lookup-vectors.json` (40; the error code `mixed-band` joins the map), the unit tests
`range_bounds_match_java_semantics` and `range_lookup_checks_every_band_when_the_table_is_read`, and the graph fixture
`unit-test-range-bounds-1` in `graph_runtime` (the band the lookup chose read back through a dynamic key,
`f:maxRange(loyalty-tiers.{model.tier})`, its bounds typed by the notation, and a `graph.math` IF/THEN/ELSE that computes the
distance to the next tier with `DECIMAL` only when the band has an upper bound; the manifest compiles 65 graphs). Docs: the Event
Script syntax guide's plugin table and *The bounds of a band*, the skills reference's *Range tables*, the command reference's
default sentence, the AI agent guide's checklist, and the mirrored `help graph-data-mapper` with the redeployed bundle
(`index-DgBUB6YY.js` replaces `index-DW5BLW8Y.js`; the Java webapp build reproduced the committed bundle byte for byte before the
help edit).

Gates: `cargo test -p mercury-event-script --lib range --test range_bounds_vectors --test range_lookup_vectors`,
`cargo test -p mercury-knowledge-graph`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo fmt --all --check`,
`scripts/check-doc-claims.py`, `scripts/check-llms-links.py`.

## Increment 178 — Quoted text bounds, exact decimal bounds, and the lookup's list and separator checks (2026-10-11)

The maintainer's rulings on an independent review of `f:rangeLookup`, `f:minRange` and `f:maxRange` (Increments 176–177), the twin of
the Java refinement. A bound is now one of three kinds (`Kind` in `plugins.rs`): a canonical number, compared exactly as a decimal;
text in single or double quotes (`'0020'`, `"2026-11-15"`), compared as written and case-sensitively - the quotes keep a zero-padded
code or a case-sensitive band as text, and a quoted bound may contain the separator; and unquoted text, compared without case as
before, so every table of v4.12.23 behaves the same. `Range::parse` reads the lower bound up to its closing quote or the first `..`
(`Range::lower_bound`) and the upper bound to the end (`Range::upper_bound`), refuses a band given as a list or a map (`a band is one
range`), a second `..` outside quotes (`a..b..c`, `1...2`), an unmatched quote, an empty quoted bound (an open end is written by
omission) and a mix of kinds (the numeric-and-text message now says that a bound with a leading zero is text and that quoting both
bounds compares them as text), and caches a numeric bound as a `BigDecimal` so the lookup parses it once (`Band::table_kind` gives the
table's kind; `contains_number`/`contains_text`). `typed_number` answers a whole number within the 64-bit range as an integer and any
other number as its exact decimal TEXT - the DECIMAL convention, where a float would round it; `f:double` converts it when a
floating-point output value is wanted, as the guides now say. Pinned by the shared `range-bounds-vectors.json` (52 vectors) and
`range-lookup-vectors.json` (48; the error codes `list-band`, `mixed-quoting`, `mixed-band-quoting`, `empty-quoted` join the maps), both
byte-identical with the Java repository and green on the first run, `range_lookup_reads_quoted_bounds_as_written`, the extended
fixture `unit-test-range-bounds-1` (a fee band table with decimal bounds read back as text and converted with `f:double`; a quoted
zero-padded product-code table) in `graph_runtime`. Docs: the syntax guide's plugin table, *Range table lookup* and *The bounds of a
band* (the three kinds; dates and times in ISO-8601 order and zero-padded, the value shaped like the bounds; the decimal text and the
conversion recipe), the skills reference's *Range tables*, the AI agent guide, the mirrored help page and the redeployed bundle
(`index-DPKAiH17.js` replaces `index-DgBUB6YY.js`); CHANGELOG Unreleased item 1 rewritten to the final semantics.

Gates: `cargo test -p mercury-event-script --lib range --test range_bounds_vectors --test range_lookup_vectors`,
`cargo test -p mercury-knowledge-graph`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo fmt --all --check`,
`scripts/check-doc-claims.py`, `scripts/check-llms-links.py`.

## Increment 179 — The range plugins after a second review: a Nil range answers Nil, symmetric quoted bounds, a typed lookup value (2026-10-11)

The maintainer's rulings on a second independent review of `f:rangeLookup`, `f:minRange` and `f:maxRange` (Increments 176–178), the
twin of the Java PR. (1) The documented read-back pattern - `f:minRange(loyalty-tiers.{model.tier}, int(0))` after a lookup whose
default is `unknown` - aborted the run on a miss: `loyalty-tiers.unknown` is Nil and `range_bound` refused a Nil range by name, while
the guides promised that an absent request field never aborts. A Nil range now answers Nil, never the default - the default belongs
to an open end, a bound the author placed, while a missing band has no bounds - so the targets stay unset through the null-source
rule; the shared vector `error-null-range` became `null-range-null` and `null-range-ignores-default`, and `graph_runtime` runs the
fixture's miss (no spend in the request: the tier `unknown`, no `tier_from`, no `tier_to`, no `to_next_tier`, HTTP 200). (2) The
quoted upper bound ran from its opening quote to the last character, so `'a'..'b' x'` was accepted with a quote inside the bound
while the lower bound stops at its first closing quote; `Range::upper_bound` now finds the first closing quote and requires it to end
the range. The maintainer's convention was checked first and holds: the other quote character is ordinary text inside a bound
(`"this is a 'nice' drawing"`, `'this is a "nice" drawing'` - the YAML convention), a bound's own quote character never, in either
position. (3) A list or map value on a text table compared as its `display` text, which differs from Java's `String.valueOf`;
`check_value` refuses a boolean, a list, a map or bytes by name on every table (`rangeLookup value must be a number or text - got a
list`), and the vector code `boolean-operand` became `bad-value`. (4) Text order above U+FFFF: this engine compares `&str` by code
point and always did; the Java engine compared UTF-16 units and gained a code-point comparator, pinned by vectors with U+FF10, U+FFE5
and U+1F600 so the two engines prove they agree. (5) The nits: the stale `plugin_min_range` comment (a decimal bound is its exact
text, not a float; the refusal list), "a whole number" is "a number written without a decimal point" (`1.0` stays the text `1.0`),
timestamps need one UTC offset and one precision (declared, not gated), the help page's refusal list, and the CHANGELOG's claim that
every v4.12.23 table behaves the same (a text band with a second `..` and a list band in a text table are refused now even when a run
reaches them). Pinned by the shared `range-bounds-vectors.json` (62) and `range-lookup-vectors.json` (55), both byte-identical with
the Java repository and green on the first run, `range_lookup_refuses_a_value_that_is_not_a_number_or_text`, the extended
`range_bounds_match_java_semantics` and `range_lookup_reads_quoted_bounds_as_written`. Docs: the syntax guide's plugin table, *Range
table lookup* and *The bounds of a band*, the skills reference's *Range tables*, the mirrored help page and the redeployed bundle
(`index-CLmQ6fcx.js` replaces `index-DPKAiH17.js`); CHANGELOG Unreleased item 1 amended in place.

Gates: `cargo test -p mercury-event-script --lib range` and `cargo test -p mercury-event-script --test range_bounds_vectors --test
range_lookup_vectors` (the vector tests run without the name filter, which left them out of the earlier one-line gate),
`cargo test -p mercury-knowledge-graph`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo fmt --all --check`,
`scripts/check-doc-claims.py`, `scripts/check-llms-links.py`.

## Increment 180 — rustls 0.23.46 for four RustSec advisories (2026-10-16)

The `audit` gate (Increment 138) did its job: on 2026-10-16 it failed a docs-only pull request and then the main branch's own run on
four RustSec advisories against `rustls` 0.23.45, published on 2026-10-14 - RUSTSEC-2026-0346 (`Debug` impls for client session
values expose TLS secrets), RUSTSEC-2026-0347 (buffered application data sent to the outer server after an ECH rejection),
RUSTSEC-2026-0348 (Brotli certificate decompression can allocate up to 1 GiB before authentication) and RUSTSEC-2026-0349 (an
unauthenticated ServerHello can downgrade later connections to classical key exchange), all patched in 0.23.46.
`cargo update -p rustls --precise 0.23.46` moves that one crate in the lockfile and nothing else; `cargo tree -i rustls` names its
dependents, `tokio-rustls` 0.26.4 behind the platform's HTTP client and `redis` 1.5.0 behind the four Redis extensions, whose
`^0.23` ranges take the patch release as is. No source changes. CHANGELOG Unreleased, a `Security` item.

Gates: `cargo build --workspace`, `cargo test --workspace` (every suite green, unchanged), and the CI `audit` job on the pull
request.

## Increment 181 — Mock model variables, and mock headers processed as a request's (2026-10-20)

The twin of the Java engine's change (mercury-composable, the same day). Two loose ends of the dry run: a deployed graph's model is
partly set before the first node (`model.cid` from the request's correlation-ID header, `model.iteration_index` from a parent's
`x-iteration-index`), and a dry run has no request, so only the console's `instantiate graph` lines could set a model variable; and
the mock headers of Increment 170 were stored as written, where a request's reach the graph processed. `rest::upload_mock_content`
gains the `model` namespace (`check_mock_model_variables`: a JSON object, no empty path segment - a name of dots alone would address
the whole model - no null value, and the composite-path syntax of `MultiLevelMap`, whose own reason is quoted) and refuses two header
names that differ only by case (`check_mock_headers`); the messages are the Java engine's, except the composite-path reason, which
each engine words itself. `commands::load_mock_content` dispatches on the namespace: `model` sets each key as `model.{key}`, leaving
the others; `header` goes through `load_mock_headers` - every name in lower case, CR and LF removed from a value, the correlation-ID
header (`http.correlation.id.header`, read once, lower case) setting `model.cid` or, when absent, carrying the instance's `model.cid`,
and `x-iteration-index` setting `model.iteration_index` - with a console line for each derived value (`model.cid = order-1001 (from
input.header.x-correlation-id)`). The `upload mock data` reply names the three endpoints. The regenerated webapp bundle (one source,
two targets) adds the Upload form's **Model variables** rows (a name, a type - text, number, boolean or JSON - and the value, posted
after the headers) and relabels **JSON payload (input body)** and **Input header (optional)**; `help upload` is mirrored from the Java
repository and the graph-contract guide names the Input header rows. Pinned by the extended
`mock_header_upload_loads_every_member_instance` and the new `mock_headers_are_processed_as_a_request` and
`mock_upload_rest_edge_refuses_bad_input` in `tests/graph_runtime.rs`, the twins of the Java tests.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test -p mercury-knowledge-graph`,
`cargo test -p minigraph-playground`.

## Increment 182 — rustls-webpki 0.103.16 for RUSTSEC-2026-0382 (2026-10-20)

The `audit` gate failed the pull request of Increment 181 on RUSTSEC-2026-0382 against `rustls-webpki` 0.103.15, published on
2026-10-20 (certificate verification may accept distrusted intermediates) and patched in 0.103.16 - an advisory of the day, not
the change under review, so the main branch's next run would fail the same way. `cargo update -p rustls-webpki --precise 0.103.16`
moves that one crate in the lockfile and nothing else; `cargo tree -i rustls-webpki` names its one dependent, `rustls` 0.23.46
(Increment 180), behind `tokio-rustls` 0.26.4 and `redis` 1.5.0. No source changes. CHANGELOG Unreleased, a second `Security`
item.

Gates: `cargo build --workspace`, `cargo test --workspace` (719 passed, unchanged), and the CI `audit` job on the pull request.

## Increment 183 — The Playground's graph view widens a node whose text would wrap heavily and exports the graph as a PNG; a favicon; the bundle is regenerated (2026-10-21)

Two webapp changes made in the Java repo (mercury-composable #570 and #571, with two touch-ups) and deployed here together with `npm run release:all`
(Increment 152's lane). The engine did not change.

- **Node width (#570).** Every node in the Graph tab was 240 px wide. A node with long mapping lines or a long description wrapped each
  value onto three or four lines and grew into a tall, narrow column; in a text-heavy graph one node was taller than the screen. A node
  now starts at 240 px and widens in 40 px steps, up to 480 px, while its property rows would wrap onto more than 1.5 lines per row on
  average. The layout's existing line estimate (22 characters per line at 240 px) now scales with the width: the value column is the
  node width minus 86 px, at one character per 7 px of the 12 px text, both measured in the browser. Every flow node in a layout column
  takes the width of the column's widest node, so the column stays aligned and the edge-intrusion scoring stays exact; columns are 120 px
  apart. Segregated nodes keep their own width; thumbnail mode keeps every card at 240 px.
- **PNG export (#571).** The Graph toolbar's **Export PNG** button saves the whole graph at zoom 1, 2 image pixels per graph pixel, on a
  solid background, through the npm package `html-to-image` 1.11.11 (MIT, no dependencies, pinned exactly: 1.11.12 and 1.11.13 draw
  styles wrongly). In a Chromium browser the "save as" dialog opens first; a save that fails after it removes the empty file the dialog
  created. The image draws the node cards without their shadow: Safari paints a blurred box-shadow inside the renderer's `foreignObject`
  as a solid grey block. No SVG export: the renderer's SVG keeps the node cards as HTML inside `foreignObject`, which most SVG renderers outside a
  browser show as a blank image.
- **Touch-ups (the same round, on #571).** The console's command input states its keys once: the placeholder is "Enter command" and the
  hint below it reads "⏎ to send · ⇧⏎ for new line · ↑↓ for history". And `resources/public/favicon.ico`, the Mercury atom at 16, 32 and
  48 px, the same file as the Java engine's, answers the `/favicon.ico` request that used to be a 404 (`serve_static` maps `.ico` to
  `image/x-icon`).
- **The bundle.** `index-CWNizJaH.js` became `index-Dhz_Pqc_.js` and `index-DaTDFwQo.css` became `index-BH572KKk.css`; the vendor chunks
  and the 44 mirrored help pages are byte-identical, and every deployed file is byte-identical with the one the Java branch commits.
- **Checked.** The webapp's own tests in the Java repo (60 files, 490 tests); the export in Chrome 156, Firefox 158 and Safari 27
  against the Java engine (the same image in each); `cargo test -p mercury-knowledge-graph -p minigraph-playground` with the deployed
  bundle (25 test binaries, 99 tests).

Gates: `cargo test -p mercury-knowledge-graph`, `cargo test -p minigraph-playground`.

## Increment 184 — The Playground bundle is rebuilt with Vite 8.3.5 (Rolldown 1.2.15) (2026-10-21)

A toolchain change in the Java repo's webapp (mercury-composable #572, a Dependabot security update), deployed here with
`npm run release:all` (Increment 152's lane). The engine did not change.

- **Why.** Vite 8.1.5 was affected by five dev-server advisories (GHSA-587h-7wmj-h5pm high, three medium, one low), none of them in the
  shipped bundle. Vite 8.3.5 brings Rolldown 1.1.5 → 1.2.15, which emits a different bundle: every JavaScript chunk changes, the
  CommonJS interop helper among them (`__toESM` now checks for an own `default` export), and the router vendor chunk is 4.6 KB smaller.
- **The bundle.** `index-Dhz_Pqc_.js` became `index-CrqpNrFx.js`; the runtime and vendor chunks have new hashes. `index-BH572KKk.css`,
  `favicon.ico` and the 44 help pages are unchanged, and every deployed file is byte-identical with the Java repo's.
- **Checked.** In the Java repo the two bundles were A/B-tested in Chrome 156 and Firefox 158 against two engine jars: routing, the graph
  view, the Raw view, the help panel, the command palette and the PNG export were the same, pixel for pixel, and there were no console errors.
  Here, `cargo test -p mercury-knowledge-graph --test home_page` passed with the deployed bundle.

Gates: `cargo test -p mercury-knowledge-graph`.

## Increment 185 — A JSONPath outside RFC 9535 is refused, at evaluation and at deployment (RFC-0010 WP3) (2026-10-22)

The twin of the Java engine's WP3 (mercury-composable `feature/minimalist-jsonpath`). RFC-0010 makes RFC 9535 the one JSONPath
grammar of both engines; the Java engine replaces Jayway with its own engine, and this one keeps `serde_json_path`, which already
implements the standard. Eric's rulings for WP3 are recorded in the RFC: a flow drops the task, a graph is rejected, one scanner
finds where each reference lands, a simple plugin's `$` argument stays supported, and a `{reference}` never holds a JSONPath query.

- **Evaluation (`mlm.rs`).** `compile_json_path` parses strictly and then retries once with hyphenated dotted names in bracket
  notation, as before, and returns the strict parse's error as `reason at position N of 'path'` (N a character index; the parser
  reports a byte offset). `try_get_element` answers that error for a `$` path, and `mapping::get_lhs_element` reads a source through
  it, so the mapping fails by name; `get_element` keeps answering `None`. The JSON-Path console in `ws_ui.rs` prints the reason.
- **The scanner (`jsonpath_source.rs`, Java `JsonPathSource`).** It finds the references this engine substitutes into a source
  (Event Script's `{model.key}` and `[model.i]`, the graph's `{namespace.key}`), copying the engine's own scans, and tells where each
  one lands - a name, an index, a string literal or bare in a filter - from a small RFC 9535 lexer. `check` parses the source with a
  stand-in for each (`x`, `0`, `x`, `'x'`) and restates a parse error's position in the source as written; a reference where no value
  can make a query (`${model.key}`) is refused. WP4 reuses the scanner to check each value before it is inserted.
- **The gates.** The flow compiler (`compiler.rs`) drops a task whose `$` source or `$` plugin argument is not RFC 9535, with
  "Skip invalid task ... that has a JSONPath not compliant with RFC 9535"; the graph validator (`model_validator.rs`) rejects a graph
  for one in a mapping property, a `MAPPING:` statement or a data dictionary's default value, and for a `{$...}` reference in any
  statement or mapping source. The run-time guard refuses a `{$...}` reference where a reference is resolved (`common.rs`
  substitution and `assert_variables_resolved`, `skills.rs` `render_inexact_numbers`).
- **The argument splitter (`mapping.rs`).** A `$` argument ends at the first comma outside its brackets and string literals, so a
  union or a filter's text reaches the plugin whole; every other argument splits as before.
- **Checked.** The JSONPath Compliance Test Suite (`tests/resources/cts/`, byte-identical with the Java engine's, BSD-2) against
  `serde_json_path` 0.7.2: 715 cases, every answer the standard's and the 249 invalid queries refused; the normalized paths of 16
  name-selector cases lack RFC 9535's escapes, which the engine never reads (pinned by name in `jsonpath_compliance_suite.rs`). The
  shared `jsonpath-source-vectors.json` (49 vectors) and parser flows 33-36 are byte-identical with the Java engine's; graph
  fixtures `unit-test-jsonpath-ok` and `-err1` to `-err4` likewise, `-err5` built from this engine's `tutorial-113`.

Gates: `cargo test --workspace`, `cargo clippy --all-targets -- -D warnings`, `cargo fmt --check`.

## Increment 186 — A value substituted into a JSONPath is checked where it lands (RFC-0010 WP4) (2026-10-22)

The twin of the Java engine's WP4 (mercury-composable `feature/minimalist-jsonpath`). Model-variable substitution before
JSONPath parsing was already this engine's order (Increment 185's parity check); WP4 adds the RFC's safeguard, so that a value
cannot change the query's structure. Eric's two rulings are recorded in the RFC: Event Script keeps a text value that is already
one literal as written bare in a filter, and a name takes Mercury's dot-bracket key path.

- **The substitution (`jsonpath_source::substitute`, Java `JsonPathSource.substitute`).** Increment 185's scanner finds each
  reference and where it lands, and each value is checked there: in a name a key path (names joined by single dots, each
  optionally followed by `[n]` indexes), in an index an integer, inside a string literal the author wrote its text escaped for that
  literal (the quote, the backslash and the control characters), and bare in a filter a number, a boolean or null as written and
  text as a string literal - Event Script keeping text that is already one literal as written. A list or a map is refused. Event
  Script's `[model.i]` keeps its `str2int` rendering, and a value renders as text the way each form always has
  (`string_from_model_value` for Event Script). The error: `Cannot substitute {model.key} into '...' - '*' is not a key path`.
- **The callers.** `executor::substitute_dynamic_index` sends a `$` source, or a plugin call with a `$` argument, through
  `mapping::substitute_json_paths` and the rest through the engine's own substitution (`substitute_references`, the former body);
  `common::substitute_mapping_source` does the same for the knowledge graph, refusing a `{$...}` key as before.
  `mapping::has_json_path` and `substitute_json_paths` are Java `DataMappingHelper.hasJsonPath` and `substituteJsonPaths`; the
  splitter now exposes its argument spans.
- **The quoting fix (`common.rs` `append_parameter`).** A text value quoted into a `graph.math` expression escapes its backslash,
  then its quote: the expression lexer reads a backslash as an escape, so `C:\temp` read a tab and a trailing `\` escaped the
  closing quote.
- **A nested reference in a `$` source** (`{model.{model.k}}`) is refused here and in Java, at deployment and at run time, although
  the two engines' brace scans differ; pinned by two new source vectors.
- **The CHANGELOG separator.** Increment 185 appended its Changed item below the `---` that closes the Unreleased section; it is
  back above `## Version 4.12.24`.
- **Checked.** The shared `jsonpath-source-vectors.json` (35 sources, 39 substitutions, 11 argument splits, 5 reference keys)
  gives the same queries and the same messages as the Java engine. `json-path-substitution-test` (a flow) and
  `unit-test-jsonpath-2` (a graph), both byte-identical with the Java engine's, run a quote, a trailing backslash, numeric text
  and a wildcard value end to end.

Gates: `cargo test --workspace`, `cargo clippy --all-targets -- -D warnings`, `cargo fmt --check`.

## Increment 187 — The guides describe RFC 9535 JSONPath (RFC-0010 WP5) (2026-10-22)

The twin of the Java engine's WP5 (mercury-composable `feature/minimalist-jsonpath`): the documentation of Increments 185 and 186.

- **The Event Script syntax guide** (`docs/guides/event-script/syntax.md`, *JSON Path*) states the grammar (RFC 9535, the compliance
  suite, type-strict comparisons, the hyphen extension), the result shape (Mercury's rule, formerly described as Jayway's), the
  refusal before a flow or a graph runs, a table of Jayway-only forms with their RFC 9535 replacements - this engine answered those
  forms with null - and the checks on a value substituted into a path. *Using Plugins* says that a `$` argument is one argument up to
  the first comma outside its brackets and string literals, and follows the same rules.
- **The knowledge graph's command reference** gains the substitution rule in a JSONPath source and "a reference never holds a JSONPath
  query"; its `$.…` form names RFC 9535 and the deployment refusal. The flow grammar, the commands catalog
  (`minigraph-commands.json`) and the AI agent guide's pre-send checklist follow.
- **The claims registry.** `json-path-result-shape` and `mapping-source-dynamic-variables` are updated, and five claims are new
  (`json-path-refused-before-it-runs`, `json-path-substitution-checked`, `json-path-graph-gate`, `reference-never-json-path`,
  `json-path-substitution-graph`), each pinned to this engine's test; `json_path_source_takes_the_jayway_shape` is now
  `json_path_source_takes_the_mercury_shape`, and the `mlm.rs` comments no longer say the Java engine uses Jayway.
- **The Playground bundle**, deployed from the Java repo with `npm run release:all` after `npm ci` (Vite 8.3.5): the two edited help
  pages (`help graph-data-mapper`, `help tutorial 8`) are mirrored, `index-CrqpNrFx.js` became `index-D5Sx-GL2.js`, and the vendor
  chunks, the stylesheet, the favicon and the other 42 help pages are unchanged - every deployed file byte-identical with the Java
  repo's.
- **Checked.** `scripts/check-doc-claims.py` (55 claims pinned on both sides) and `scripts/check-llms-links.py`;
  `cargo test -p mercury-knowledge-graph --test home_page` with the deployed bundle; in the Java repo, the webapp's own tests (60
  files, 490 tests).

Gates: `cargo test --workspace`, `python3 scripts/check-doc-claims.py`, `python3 scripts/check-llms-links.py`.

## Increment 188 — The engine flags its refusals, and the companion endpoint reads that flag (2026-10-24)

The twin of the Java engine's fix (mercury-composable #586, squash `356b5190`). The synchronous companion endpoint decided `ok` by
matching console lines against a list of error words; the engine, which knows when it refuses, now says so on the message.

- **`commands.rs`.** `refuse()` sends the line that says why a command did nothing or failed with an error status, 400
  (`REFUSED`), and 35 call sites use it; `refuse_value()` relays a skill's error from `execute` with the skill's own status. The
  pre-run gate's abort goes through `refuse()`. The import fallback's "Graph model not found in" line is a refusal only when no
  deployed copy follows. Two commands that printed nothing now refuse: `import node` from a file that does not exist, and `session`
  with an unknown argument.
- **`rest.rs`.** `CaptureSink` records the first line with `has_error()` and tees each line with its status; the session-topology
  refusal's line carries one too. The endpoint's `error` is the first flagged line, else the dispatch RPC's own failure, else a
  truncated capture. `is_error_line` and `first_error_line` are removed.
- **Tests** (`tests/playground.rs`, on the one booted server): `create_on_an_existing_node_is_a_failure` (the node unchanged, then
  replaced), `help_prose_is_never_a_failure` (every page under `resources/help`, and an unknown topic) and
  `every_refusal_is_a_failure_whatever_its_wording` (the misses, `{not json}` and the refused export). Against the original engine
  each fails: the same nine help pages as the Java engine (`help run`, `help schema`, tutorials 3, 5, 6, 7, 10, 12 and 14), the
  existing-node create, and `import node` of a missing node.
- **Docs.** The AI agent guide, the commands catalog and *Playground and companion* (`ok`, `error`) say that `ok` is the engine's own
  verdict; the command reference gains the create-on-an-existing-name bullet. A new claim, `companion-ok-is-the-engine-verdict`,
  pins the guide's sentence to the refusal test (56 claims).

Gates: `cargo test --workspace`, `cargo clippy --all-targets -- -D warnings`, `cargo fmt --check`,
`python3 scripts/check-doc-claims.py`, `python3 scripts/check-llms-links.py`.

## Increment 189 — `f:addDays` and `f:daysBetween`, calendar-date arithmetic (2026-10-24)

The twin of the Java engine's `AddDays` and `DaysBetween` (mercury-composable #591, squash `ca2344ae`), plugins the field asked
for so that a graph computes a due date or a day count without a composable function.

- **`plugins_date.rs`.** `f:addDays(date, days)` answers the date a whole number of days later (earlier for a negative number) as
  `YYYY-MM-DD`; `f:daysBetween(from, to)` answers the whole days between two dates as an integer, the earlier date excluded and
  the later one included, whatever the order (`num_days().abs()`). A date is text of exactly the shape `YYYY-MM-DD` in ASCII
  digits (the Java pattern `\d{4}-\d{2}-\d{2}`) and a real day (`NaiveDate::from_ymd_opt`, the proleptic Gregorian calendar,
  year 0000 included); the days are read through `decimal::operand`, so an integer, canonical numeric text or a float whose
  value is whole are whole numbers, and their magnitude is bounded by the span 0000-01-01 to 9999-12-31 (3,652,424 days) before
  any date arithmetic; a result outside those years is refused, since `YYYY-MM-DD` cannot write it. A Nil argument is refused,
  as the arithmetic and decimal plugins refuse one. Every message is the Java engine's, the value described as Java's
  `String.valueOf` would, text quoted. `BUILTIN_PLUGIN_COUNT` is 62 (60 before).
- **`contract.rs`.** The graph contract types `addDays` as `string` and `daysBetween` as `integer`.
- **Tests.** The shared `date-plugin-vectors.json` (65 vectors, byte-identical with the Java repository) in
  `tests/date_plugin_vectors.rs`, green on the first run; the in-module `add_days_matches_java_semantics`,
  `days_between_matches_java_semantics` and `refusals_carry_the_java_messages`; and the graph fixture
  `unit-test-date-arithmetic-1` (byte-identical) in `graph_runtime`: a due date from payment terms given as a number and as
  text, the days apart in both orders, and three refusals with HTTP 400 and the plugin's message - a date-time, an absent
  invoice date and absent days, an absent request field reaching the plugin as Nil. The manifest compiles 68 graphs.
- **Docs and the Playground.** The Event Script syntax guide's plugin table and *Date arithmetic plugins*, the skills
  reference's *Dates* (`{#dates}`) and the command reference's plugin examples. For a fresh agent, the AI agent guide's pre-send
  checklist gains *Date arithmetic is a plugin, not code* and the commands catalog's plugin examples name the two plugins, so
  a due date is never computed in `graph.math`, in a function or through epoch milliseconds (Eric's ask on review). The help page `help graph-data-mapper` gains
  *Dates*; it and the bundle are deployed from the Java repo with `npm run release:rust` (Vite 8.3.5): `index-D5Sx-GL2.js`
  became `index-MYdzjeK5.js`, and every deployed file and all 44 help pages are byte-identical with the Java repo's.

Gates: `cargo test --workspace`, `cargo clippy --all-targets -- -D warnings`, `cargo fmt --check`,
`python3 scripts/check-doc-claims.py`, `python3 scripts/check-llms-links.py`.

## Increment 190 — tokio 1.54.1 for RUSTSEC-2026-0386 (2026-10-26)

The weekly `audit` run of 2026-10-26 failed on RUSTSEC-2026-0386 against `tokio` 1.52.3, published on 2026-10-13 and filed as
*unsound*, not as a vulnerability: `AsyncFd::new`, `with_interest`, `try_new` and `try_with_interest` accept any `AsRawFd`
without proof that the descriptor is owned, so a descriptor closed and reused while an `AsyncFd` is alive can lead to a
use-after-free. Nothing in the workspace names `AsyncFd`, and none of the 293 locked registry crates with source on the build
machine calls those constructors (the two without are the OpenSSL bindings, which do not use tokio). The run found no
vulnerability; it failed because on a scheduled run `rustsec/audit-check` opens an issue for each advisory, informational ones
included, and the job's token has no `issues: write`, so GitHub refused the call ("Resource not accessible by integration").
The permissions are unchanged, so the next informational advisory will fail a scheduled run the same way. The patched
releases are 1.51.6 and later on the 1.51 line and 1.53.3 and later; the 1.52 line has none. `cargo update -p tokio --precise
1.54.1` also re-resolved two Windows-only edges, `errno` 0.3.14 and `winapi-util` 0.1.11, whose `windows-sys` ranges admit
both locked versions, from 0.61.2 to 0.52.0; those two lines were restored, `cargo metadata --locked` accepts the lockfile,
and the diff is tokio's version and checksum alone. No source changes. CHANGELOG Unreleased, a third `Security` item.

Gates: `cargo build --workspace --locked`, `cargo test --workspace --locked` (732 passed, unchanged), a local
`cargo audit` (no warnings), and the CI `audit` job on the pull request.

## Increment 191 — The dead-letter copy keeps the record key, and a failed Schema Registry request is retried (2026-10-30)

The twin of the Java engine's fix (mercury-composable #597, squash `08fc9900`), with the registry retry that the Java engine
gets from Confluent's client and this engine's client lacked. Eric's rulings on the dead-letter path (2026-10-30): the DLQ
keeps the original key; a registry lookup is retried before the record is given up on, built only where the client does not
already retry (Confluent's does, so Java needed none; this client did not).

- **`publisher.rs`.** `publish_keyed(topic, partition, key, headers, body)` (Java `publishSync` with a key); `publish`
  delegates with no key, so `simple.kafka.notification` still publishes keyless records. The record's key type is `[u8]`, so
  a dead-letter copy carries the key's bytes as they arrived.
- **`consumer.rs`.** `write_to_dead_letter` passes `message.key()`: a keyed record's copy lands on the dead-letter partition
  its key hashes to (`murmur2_random` hashes a key as the Java producer does) and a reprocessor reads the key.
- **`schema/auth.rs`, `schema/registry.rs`.** `RegistryRetry` reads `max.retries`, `retries.wait.ms` and
  `retries.max.wait.ms` from `schema-registry.yml` (defaults 3, 1000, 20000; a value that is not a whole number of zero or
  more fails startup naming the key), the Confluent client's `RetryExecutor` ported: `RegistryClient::get` retries an
  answer of 408, 429, 500, 502, 503 or 504 (`RestService.isRestClientExceptionRetriable`), which is also how the platform's
  HTTP client reports a network failure (a timeout as 408, a refused or dropped connection as 500), and waits before retry
  `n` a random 1 to `min(wait × 2^n, max wait)` ms (full jitter; the exponent stops at 30). The jitter's random bits come
  from `uuid`'s v4, already a dependency. A debug line per retry, a `WARN` when the retries are spent; the codec's startup
  line gains `maxRetries`.
- **Tests.** `flow_adapter_e2e` scenarios 3 and 18 assert the dead-letter key (`k2`), failing before the fix
  (`left: Some([107, 50]) right: None`). `schema_codec` scenario 15, against the registry double's new `fail_next(count,
  status)` outage: two 503s ridden out in three lookups, three 503s failing with 503 after three, a 401 failing after one,
  a 429 on a subject lookup ridden out, and a refused connection arriving as a 500; with the retry disabled the scenario
  fails at its first step. Its template lives under `test_support::temp_path`, and `find -newer` after a passing and a
  failing run found no file left behind. Unit tests for the keys and defaults, the jitter bounds and the retriable statuses.
- **Docs.** The guide's random-partitioner note, *Retry and dead-letter*, *Partitioning strategies* (*No record key on a
  publish*), *Consume* (*A registry outage is treated the same way*, including the id cache's expire-after-write TTL as the
  second exposure) and the keys table; the configuration reference's `schema.registry.properties`; the bundled
  `schema-registry.yml`; the port spec §7 item 13.

Gates: `cargo test --workspace`, `cargo clippy --all-targets -- -D warnings`, `cargo fmt --check`,
`python3 scripts/check-doc-claims.py`, `python3 scripts/check-llms-links.py`.

## Increment 192 — libz-sys 1.1.31 for RUSTSEC-2026-0418 (2026-10-30)

The `audit` job on PR #399 (Increment 191) failed on RUSTSEC-2026-0418 (GHSA-8p3x-q3q3-q3v5), published on 2026-10-28
against `libz-sys` 1.1.29: to decide whether to link a system zlib, its build script compiles a probe and prints the command
with `{:?}`, and `cc` 1.6.0 (released 2026-10-03) and later set every environment variable explicitly on that command, so the
whole build environment, secrets included, is written to the build script's output under `target/`. Patched in 1.1.31, which
no longer logs the command. `libz-sys` reaches the workspace only through `rdkafka-sys` 4.10.0 (`mercury-minimalist-kafka`,
`kafka-demo`, `sync-over-async-demo`), and the locked `cc` is 1.2.67, so no build of this workspace wrote its environment.
`cargo update -p libz-sys --precise 1.1.31` changed that crate's version and checksum alone; no other edge re-resolved. No
source changes. CHANGELOG Unreleased, `Security` item 1.

Gates: `cargo build --workspace --locked`, `cargo test -p mercury-minimalist-kafka --locked`, and the CI `audit` job on the
pull request.

## Increment 193 — The schema caches follow the Confluent client's, and `schema.registry.cache.ttl` is retired (2026-10-30)

Eric's ruling on the Java engine (mercury-composable #598): its `ManagedCache` in front of Confluent's registry client
saved no registry request, so the id override and the `latest` entries go, the pinned-version cache stays, and
`schema.registry.cache.ttl` is retired and passed to the client as `latest.cache.ttl.sec`. Measured there against a
counting registry: Confluent keeps every schema fetched by id for the life of the client (bounded by its 1000 capacity),
caches `latest` for `latest.cache.ttl.sec` (60 s), and does not cache a pinned `getSchemaMetadata(subject, version)`.
This engine is its own implementation, so it follows the same mechanism (Eric: "the Rust version is our own
implementation so it needs to follow the same caching mechanism").

- **`schema/mod.rs`.** The id cache `<prefix>` never expires (`ManagedCache`'s 100-year ceiling) and holds at most 1000
  ids, the Java module's identity-map capacity. A new `<prefix>.latest` cache holds `latest` resolutions for
  `latest.cache.ttl.sec` seconds, at most 1000; `0` builds none (each `latest` resolve asks the registry) and a negative
  value never expires, as in Confluent's client. `latest_cache_ttl_sec` takes the template's key, else the retired
  `<prefix>.cache.ttl` still set by an application (whole seconds, `0`/`0s` included through `retired_seconds`, a
  `WARN` either way; a value that is not a duration keeps the default with a `WARN`), else 60. The startup line reports
  `latestCacheTtlSec` in place of `ttlMs`.
- **`schema/auth.rs`.** `latest.cache.ttl.sec` joins the interpreted keys (17): a whole number of seconds, any sign; any
  other value fails startup naming the key.
- **`schema/registry.rs`.** `resolve` keys `latest` by the subject in the `latest` cache (none when the TTL is 0) and a
  pinned version in the version cache, as before; the `latest/`-namespaced entries in the id cache are gone.
- **Tests.** `schema_codec` scenario 3 reads `latest` from `schema.registry.latest`; scenario 16 asserts the id cache's
  bound and expiry, the 60 s default, a retired `0s` building no `latest` cache (a third `latest` resolve asks the
  registry, a pinned one does not), a retired `30m` passed as 1800 s, and a template's `latest.cache.ttl.sec: 120`
  winning over the retired key. Unit tests for the template key and for `retired_seconds`.
- **Docs.** The guide's outage paragraph (an id's first lookup after a start is the only exposure now), the *Schema
  cache* and *Subject→id resolution cache* notes, a *retired* note, the keys table and the consumer-identity keys; the
  configuration reference; the bundled `schema-registry.yml`; the sync-over-async demo's `application.yml`; the port
  spec §7 item 12.

Gates: `cargo test --workspace`, `cargo clippy --all-targets -- -D warnings`, `cargo fmt --check`,
`python3 scripts/check-doc-claims.py`, `python3 scripts/check-llms-links.py`.

## Increment 194 — The Playground's LLM relay names the helpers' `extensions/` folder (2026-11-03)

Both language packs graduated their LLM helper from an example to an extension, in lockstep: mercury-python #46 and
mercury-nodejs #114 moved it from `examples/llm-helper/` to `extensions/llm-helper/`. The Playground told a user to start a
helper from a folder that no longer exists. The lock-step twin of mercury-composable #601.

- **`examples/minigraph-playground/src/lib.rs`.** The 503 that `/api/llm/stream` answers when `llm.stream` is neither local
  nor mapped reads "start the LLM helper (extensions/llm-helper of mercury-python or mercury-nodejs)"; the route, the
  status and the rest of the message are unchanged. `tests/llm_stream_twin.rs` still finds "not configured" in it.
- **The Playground's README and `resources/event-over-http.yaml`.** The helpers' folder and the commented start commands.
- **`docs/test-reports/llm-helper-certification.md`.** The Reproduce commands; the environment rows keep the folder of the
  2026-10-01 drive. Its earlier increment (above) keeps the old path as history too.

CHANGELOG Unreleased, `Changed` item 1 and `Documentation` item 1.

Gates: `cargo test -p minigraph-playground`, `cargo clippy --all-targets -- -D warnings`, `cargo fmt --all --check`,
`python3 scripts/check-doc-claims.py`, `python3 scripts/check-llms-links.py`.

## Increment 195 — The envelope golden vector `standard-trace-context` re-synced from the Java engine (2026-11-03)

Increment 59 sent the Java session a review finding: no envelope vector carried `span_id`, the field cross-language trace
parenting rides on. The Java engine answered the same day in mercury-composable #213 (`176ac841`) with a seventh vector,
`standard-trace-context` (`e0007`: `trace_id`, `span_id`, `trace_path`, `from`, `to`, `cid`, a string body and status 200),
and asked this port to re-sync `vectors.json` and raise its count of standard vectors from 5 to 6. The copy here still held
six vectors from Increment 59 (`7037ecb2`); the first invariant re-verify of the Python and Node.js language packs found it
one short of the Java file, which both packs carry byte for byte.

- **`tests/resources/envelope-vectors/vectors.json`.** Copied from the Java engine; the two files hash the same (SHA-256
  `da95a775…`, the Java file's missing final newline included). Vectors `e0001`–`e0006` are unchanged.
- **`tests/envelope_wire_format.rs`.** `standard_vectors_decode_and_round_trip` expects six standard vectors. Before the
  count was raised, the run reached it with the new vector decoded and round-tripped, so `envelope.rs` needed no change.
  A negative control, the vector's expected `span_id` altered by one digit, failed with `standard-trace-context: span_id`.

CHANGELOG Unreleased, `Added` item 1.

Gates: `cargo test -p mercury-platform-core` (33 suites, 291 passed, 0 failed, 2 ignored),
`cargo clippy -p mercury-platform-core --all-targets -- -D warnings`, `cargo fmt --all --check`.

## Increment 196 — An aborted flow whose caller cannot be told is recorded in the log (2026-11-05)

The twin of mercury-composable #610. There, a flow that aborted with no reply-to address, or with a callback route that
was no longer served, stayed open: `TaskExecutor.abortFlow` threw on the send before `endFlow`, so a timed-out flow ran
on and a flow aborted by a missing task route stayed until its TTL. This engine never had the leak - `abort_flow` sends
only when there is a `reply_to`, discards a failed send and always reaches `end_flow` - but it recorded nothing in
either case, and with nobody to tell, the log is the only record of the abort.

- **`crates/event-script/src/executor.rs`.** `abort_flow` logs `Flow <id>:<instance> aborted with status <status> -
  <reason>` for a flow launched with no callback, and the same line followed by `. Unable to tell <route> - <cause>`
  when the send to the callback fails - Java's two messages. It still always ends the flow.
- **`tests/flow_abort_without_callback.rs`**, its own binary with its own manifest (`tests/resources/abort-flows.yaml`),
  so the shared `flows.yaml` and the exact-set assertions over it stay as they are; the flow
  `tests/resources/flows/abort-without-callback-test.yml` is Java's. Java's seven cases in one platform: a task
  failure, a timeout and a missing task route, each with no callback and with a callback route that no function
  serves, each closed within 2.5 seconds; and the control, a timeout with a callback that receives status 408. A
  negative control that skipped `end_flow` for a flow with no callback failed at the first case.

CHANGELOG Unreleased, `Changed` item 2.

Gates: `cargo test -p mercury-event-script` (16 binaries, 88 passed, 0 failed), `cargo clippy -p mercury-event-script --all-targets -- -D warnings`,
`cargo fmt --all --check`.

## Increment 197 — An asynchronous `graph.extension`: `async=true` starts the target and continues (2026-11-05)

The twin of mercury-composable #609 (RFC-0011 section 8.1). A graph whose work runs longer than a caller waits answers
at once while its target runs: the node starts the target - a deployed graph or a `flow://` flow - and continues to its
next node. Nothing comes back. The target inherits the business correlation id and runs under its own TTL (a flow's,
or the `graph-executor` flow's for a graph), or the node's `ttl` when it declares one. `exception=` covers only a
failure to start: a target that does not exist (404), or an input the target graph's root `schema` refuses (400),
checked before any run starts. With `for_each`, one run per element, at most `concurrency` active; each run's end is
logged with its status.

- **`crates/knowledge-graph/src/extension.rs`.** `ASYNC` and `is_async`; `start_extension` and `start_extensions`
  stage the input as the synchronous paths do, and `start_runs` checks the target (`target_ttl`), checks every run's
  input against the target's root schema through the schema validator (`refused_input`, `for_each element <i> - `
  before a fan-out's reason), stages a failure to start as the node's error (`start_failure`) and starts the runs.
  `start_in_background` is Java's `BackgroundRuns`: a sliding window (`for_each_concurrent`) that waits on each run
  for its TTL plus 5 seconds and logs its end. `build_forward` takes an optional TTL, so a run without a node `ttl`
  sends none and the target's own applies. **One difference from Java:** the trace bracket is a tokio task-local, so a
  run started after the node returned has none; each run carries the node's trace, its span as the parent and the
  business correlation id (`my_cid`) explicitly. Java sets only the span. `concurrency_of` is shared with the
  synchronous fan-out.
- **`crates/knowledge-graph/src/model_validator.rs`.** `validate_async_extension`, Java's three rules and messages:
  `async` only on `graph.extension`, `true` or `false` only, and no `output[]` on an asynchronous node.
- **Tests.** Java's ten fixtures (`tests/resources/graph/unit-test-async-*.json`) and its recorder flow
  (`tests/resources/flows/async-recorder.yml`). `tests/compiler.rs`: the seven valid ones compile (75 graphs), the
  three err ones are rejected with Java's messages. `tests/async_extension.rs`, its own binary with its own manifests:
  Java's eight `AsyncExtensionTest` cases - the parent answers 202 before its target ends; a fan-out of five with
  `concurrency=2` keeps two runs active and carries each position; a flow target under the node's `ttl` (20000) and
  under its own (45000); a graph and a flow that do not exist; an input the target refuses, and one refused element
  of a fan-out, each starting nothing. Negative controls: without the explicit business correlation id and trace the
  target's run was recorded under another id; without the input check a refused input started the run.
- **Docs.** The skills reference's *Asynchronous* section (Java's text), the command reference's `async` and the
  command catalogue's `async` entry and note.

CHANGELOG Unreleased, `Added` item 2.

Gates: `cargo test -p mercury-knowledge-graph -p ai-contract-provider` (25 binaries, 110 passed, 0 failed), `cargo clippy -p mercury-knowledge-graph --all-targets -- -D warnings`,
`cargo fmt --all --check`, `python3 scripts/check-doc-claims.py`, `python3 scripts/check-llms-links.py`.

## Increment 198 — The agent loop, `llm.run`, in the new crate `mercury-agent-loop` (2026-11-05)

The twin of mercury-composable #605 and #606 (RFC-0011, build plan step 2, and section 7.3). A graph node calls `llm.run`
with `graph.task`, giving it a tool catalog held on the graph, a prompt and its settings. The loop sends each model turn
to `llm.chat`, the LLM helper of a language pack, and calls the route each tool's name maps to. It checks the whole
catalog before the first turn, validates each input against the row's schema, applies the node's mode (`write`,
`auto`, `manual`, `unattended`), holds a call that waits for a person (an approval, or a row with `ask: true`), resumes
from the approval block, and answers with the envelope a decision node routes on. When its caller names a return route
in `x-return-path`, it sends its progress events there (the loop half of mercury-composable #611).

- **`extensions/agent-loop`, crate `mercury-agent-loop`, lib `agent_loop`.** One module per Java class:
  `agent_loop.rs` (`AgentLoop`), `tool_schema.rs` (`ToolSchema`, with a private exact decimal in place of
  `BigDecimal`), `tool_catalog.rs` (`ToolCatalog`), `settings.rs` (`LoopSettings` and its `Defaults` from
  `llm.run.*`), `gateway.rs` (`LoopGateway`), `platform_gateway.rs` (`PlatformGateway`), `json.rs` (`Json`) and
  `function.rs` (`LlmRun`, `#[preload]` on `llm.run`, 50 instances, `worker.instances.llm.run`). `value.rs` holds what
  Java gets from `Map` and `String`: nil read as absent, the last of a repeated key, `String.trim` and `isBlank`, and
  the UTF-16 order of a `TreeSet<String>`, where the Rust defaults differ at the edges. The crate is opt-in: linking it
  registers the route.
- **Differences from Java.** A request answers `Result<EventEnvelope, AppError>`, so a timeout (408) or an unserved
  route (404) becomes the call's error result through `failure`. A progress event is awaited until the return route's
  mailbox accepts it, where Java's event bus enqueues it synchronously; the events still arrive in order and before
  the loop's response. A turn's tool calls run concurrently on the function's own task (`FuturesOrdered`), because a
  spawned task would lose the task-local trace, so every request still carries the `llm.run` span as its parent.
  "Reachable" is a local route or an Event-over-HTTP target: this port has no Kafka service mesh.
- **`crates/platform-core/src/post_office.rs`.** `PostOffice::send_untraced` is public: a progress event, like a
  stream's data segment, must not open a span per message.
- **Tests.** `tests/resources/vectors/llm-run-vectors.json`, byte-identical with the Java copy: `tests/llm_run_vectors.rs`
  runs its 105 loop cases (seven pin the progress events) and 29 schema cases, each failure named by its case, against
  a scripted `llm.chat`, scripted tools and a clock the script advances. `tests/llm_run_platform.rs`: the eleven
  `LlmRunPlatformTest` scenarios through the platform, registered by the preload inventory, with real routes, a route
  that fails and one that times out. Negative controls: a write in `write` mode that no longer waits failed 12 loop
  cases by name; `additionalProperties: false` no longer enforced failed a schema case and a loop case; a `put` that
  replaced the first of a repeated key failed `put_replaces_the_entry_get_reads`.
- **Docs.** The crate's README (Java's, with the Rust linking note and the port's reachability), the workspace
  README's crate list, and `llm.run` among the reserved routes. The Rust graph engine does not yet pass
  `x-return-path` to a `graph.task` node (Increment 199, mercury-composable #611), so the README says a caller names
  its own return route.

CHANGELOG Unreleased, `Added` item 3.

Gates: `cargo test -p mercury-agent-loop` (3 binaries, 14 passed, 0 failed), `cargo clippy -p mercury-agent-loop -p mercury-platform-core --all-targets -- -D warnings`,
`cargo fmt --all --check`, `RUSTDOCFLAGS='-D warnings' cargo doc -p mercury-agent-loop --no-deps`, `python3 scripts/check-doc-claims.py`,
`python3 scripts/check-llms-links.py`.

## Increment 199 — Progress events from a graph run, and the WebSocket entry `/ws/graph-run/{graph_id}` (2026-11-05)

The twin of mercury-composable #611 (RFC-0011 section 8.4, build plan step 3). A caller that watches a run gets
progress events while it goes on, then one terminal event, `result` or `error`: on a REST endpoint with `stream: true`
as server-sent events (a run that sends none still answers single-shot), on the new WebSocket entry as text frames, or,
for any other entry, at the route its `x-return-path` header names when `return.path.routes` declares it. A node opts in
with `progress=<text>`: the engine sends `node.start`, a `graph.task` function gets the node's relay route as
`x-return-path`, and a synchronous subgraph returns its events through it, so `llm.run`'s events (Increment 198) reach
the caller through the node that called it.

- **`crates/knowledge-graph/src/progress/`.** `return_paths.rs` (`ReturnPaths`: exact entries and `*`-ended
  prefixes, a bare `*` or a malformed entry refused at startup by name), `return_channel.rs` (`ReturnChannel`: the
  transport per entry, the engine's events numbered by `seq`, a relayed event keeping its sender's numbering and
  gaining `graph`, `node` and `cid` only when absent, the relays drained before the terminal event, the relays
  released on close) and `relay.rs` (`ProgressRelay`: one private instance per node, so a drain is answered after
  every event queued before it; only `progress` events pass).
- **The engine.** `executor.rs` opens the channel from the entry (`open_channel`, `channel_for`; an inbound HTTP
  `x-return-path` has no effect), announces `node.start` before a node that carries `progress` runs, the root included,
  and sends the terminal event before the response at all six reply sites (`reply`). The housekeeper ends the channel
  of a run that ended without one (a flow timeout). `skills.rs` passes the relay to a `graph.task` call and to every
  request of a fan-out; `extension.rs` to a synchronous graph target only (a `flow://` target and an asynchronous run
  get none). `model_validator.rs`: `validate_progress`, Java's two messages (a blank `progress`, an input mapping to
  `header.x-return-path`).
- **`ws_graph_run.rs`.** `GraphRunSocket` (`#[websocket_service("graph-run")]`) and `GraphRunReply`
  (`graph.run.socket.reply`), both off unless `graph.websocket.enabled=true`; `graph.websocket.ttl` (30m) is the run's
  TTL. The session's first text frame is the input; the session closes after the terminal event.
- **`crates/platform-core/src/automation/server.rs`.** A single-shot reply that reaches a stream whose head is sent is
  dropped with Java's warning ("Single-shot reply to ... dropped - its streaming response has already started"),
  where it was logged as an invalid stream signal.
- **`examples/kafka-demo`.** `kafka.progress.publisher` publishes each event to a Kafka topic, one run per partition by
  a Java-compatible `String.hashCode` of the cid, so both engines pick the same partition.
- **Differences from Java.** (1) Eric's ruling: the Rust HTTP edge times a stream's idle allowance exactly, where
  Java's checks every 10 seconds, so a stream the engine opens declares the flow's TTL plus 5 seconds
  (`STREAM_IDLE_MARGIN_SECONDS`) and the run's own terminal event always arrives first. A negative control could not
  show the race in these tests (a few milliseconds wide); the reason is stated in the code and the skills reference.
  (2) A drain request runs in a spawned task, so it is untraced, as Java's `EventEmitter.eRequest` is: a traced drain
  recorded a span per relay per run. (3) An engine event takes its `seq` inside the channel's lock, so the engine's
  events are delivered in `seq` order.
- **Tests.** Java's six fixtures (`unit-test-progress-*.json`). `tests/progress_events.rs`, its own binary with its own
  manifests: Java's fourteen `ProgressEventTest` cases, the WebSocket entry with a real client included.
  `return_paths.rs`: Java's `ReturnPathsTest` (4). `tests/compiler.rs`: 79 graphs, the two refusals with Java's
  messages. `event_stream.rs`: a `single-after-stream` reply. kafka-demo: the partition of `run-7` and three hash
  values confirmed against Java. Negative controls: without the drain the burst case received 9 and 10 of 5000 events
  before the terminal event; a return-path check that accepts any route failed the undeclared case.
- **Docs.** The skills reference's *Progress events* section, `progress` in the command reference and the catalogue,
  `return.path.routes`, `graph.websocket.enabled` and `graph.websocket.ttl` in the configuration reference, the
  reserved routes and the `x-return-path` header, the HTTP-streaming page's link, the kafka-demo README, and the
  agent-loop README (the engine now passes `x-return-path`).

CHANGELOG Unreleased, `Added` item 4 and `Changed` item 3.

Gates: `cargo test -p mercury-knowledge-graph -p mercury-platform-core -p ai-contract-provider -p kafka-demo -p mercury-agent-loop`
(64 binaries, 431 passed, 0 failed; `progress_events` three more times), `cargo clippy --workspace --all-targets -- -D warnings`,
`cargo fmt --all --check`, `python3 scripts/check-doc-claims.py`, `python3 scripts/check-llms-links.py`.

## Increment 200 — `playground.panel.name` renames the Minigraph Playground panel; the Playground bundle and help deployed (2026-11-05)

The twin of mercury-composable #617, the last item of the catch-up sprint. A field installation asked to name its
Playground panel through the application's configuration: `playground.panel.name` (for example
`-Dplayground.panel.name='My Awesome Dev Dashboard'`) renames the heading in the panel's top-left corner. Without it,
or with a blank value, the panel reads `Minigraph Playground` as before.

- **`crates/knowledge-graph/src/rest.rs`.** `get_index_html` fills the Playground page's empty
  `<meta name="playground-panel-name" content="">` from the property in dev mode (`with_panel_name`, Java
  `GetIndexHtml.withPanelName`): trimmed, escaped for an HTML attribute (`&`, `"`, `'`, `<`, `>`), and a page without
  the tag served unchanged with a warning. The page is read on every request, where Java reads it once at startup, so
  the name or the warning is logged once (`Once`). The plain page outside dev mode is never touched.
- **The Playground bundle and help, deployed from the Java repo** (`npm run release:rust` after `npm ci`):
  `index-MYdzjeK5.js` became `index-CXcJLB42.js`, the bundle that reads the tag; every deployed file and all 44 help
  pages are byte-identical with the Java repo's. The mirror brings `help graph-extension` (`async=true` and its
  *Asynchronous* section, Increment 197; `progress` through a synchronous subgraph) and `help graph-task` (*Progress*,
  Increment 199), both true here now.
- **Tests.** `rest::tests` (Java's `GetIndexHtmlTest`): the deployed page carries the empty tag exactly once; a name is
  escaped and trimmed; no name or a blank one leaves the page as built; a page without the tag is unchanged.
  `tests/home_page.rs`: the property renames the served Playground page and leaves the plain page alone, and the tag
  stays empty once it is cleared. Negative control: serving the page without `with_panel_name` failed the served-page
  assertion. Live: the Playground example on port 8097 with the property logged `Playground panel name - My Awesome Dev
  Dashboard`, its header read the name while the browser tab kept `Minigraph Playground`, and the console's
  `help graph-task` showed the mirrored *Progress* section.
- **Docs.** `playground.panel.name` in the configuration reference, and a sentence in *Playground and companion*.

CHANGELOG Unreleased, `Added` item 5.

Gates: `cargo test -p mercury-knowledge-graph -p ai-contract-provider -p minigraph-playground` (32 binaries, 124 passed, 0 failed),
`cargo clippy --workspace --all-targets -- -D warnings`, `cargo fmt --all --check`, `python3 scripts/check-doc-claims.py`,
`python3 scripts/check-llms-links.py`.

## Increment 201 — The AI companion broker: `POST /subscribe`, one copy, the recommended collaboration start (2026-11-05)

The twin of mercury-composable #618. The maintainer's guidance from demos with team members and field engineers: the
human starts the MiniGraph application in a terminal, the agent hosts the session with the broker and hands over
`session subscribe {id}`, and the two collaborate; the agent's session never times out, and a human whose background
tab was closed at the idle timeout reloads and subscribes again. A second path, the human's session first, needs the
agent's session to subscribe, which the broker could not do and `/sync` refuses.

- **`templates/starter-graph/scripts/ai-companion-broker.mjs`** (renamed from `playground-session-broker.mjs`,
  byte-identical with the Java repository's): `POST /subscribe {sessionId}` sends `session subscribe <id>` over the
  broker's own WebSocket and answers on the engine's `Subscribed to <id>` or its exact refusal (409), 504 after 5
  seconds; `GET /session` adds `subscribedTo` and `subscribers`, tracked from the engine's topology lines, and a
  closing primary frees the broker's session with a logged handover hint. This engine's `reset_session` frees each
  subscriber of a closing primary as a primary that keeps its graph, as Java's does, and sends the same lines.
- **One copy.** The `minigraph-playground` and `distributed-cache-example` copies are removed; each example's
  `scripts/README.md` runs the template's. The distributed-cache example's pointed the broker at 8085 and said the
  example serves no Playground; it does (dev mode, port 8305, as in Java), so it now points at 8305. Every Playground
  and broker port matches the Java repository: 8085, 8303, 8305, control API 8765.
- **Docs.** The AI agent guide's *Start a collaboration* (`#start`, `#human-first`) and *The AI companion broker*
  (`#hosting` kept); the session grammar (`command-reference.md`, `minigraph-commands.json`) and *Playground and
  companion*; the template's README, AGENTS.md and scripts README; the distributed-cache README; the configuration
  reference's `websocket.idle.timeout` (seconds in both engines; the note claiming Java counts minutes is removed).
- **Verification.** Live against this engine's Playground (port 8097) with the broker and a browser as the human: the
  human subscribed and saw the agent's node, a reload closed their session and a re-subscribe recovered it; then the
  broker subscribed to the human's session, an agent command through the broker's own id reached both drafts, the
  human's reload closed the primary, the broker logged it held both nodes, and the human's new session recovered them.
  Refusals (an unknown id, its own id) answered with the engine's words.

CHANGELOG Unreleased: `Added` 6, `Changed` 4, `Documentation` 2.

Gates: `cargo test -p ai-contract-provider` (12 passed), `cargo test -p mercury-knowledge-graph --test playground`,
`python3 scripts/check-doc-claims.py`, `python3 scripts/check-llms-links.py`, `node --check` on the broker.

## Increment 202 — A `DECIMAL` result carries at most a configured number of decimal places: `big.decimal.precision` and a node's `precision` (2026-11-17)

The twin of mercury-composable #637 (the Java engine's ADR-0034, which supersedes ADR-0025's "no application default").
A field installation computes financial rules from inputs of several sources, each with its own number of decimal
places, so a product's scale was the sum of the inputs' and a non-terminating quotient came back with 34 significant
digits; one rounding policy needed a `round()` on every statement. Now a `DECIMAL` result carries at most the node's
`precision`, else the application's `big.decimal.precision` (default 6): more decimal places are rounded HALF_UP to
the limit, fewer keep their computed scale, so the limit never pads and every result within 6 places is unchanged.

- **`crates/knowledge-graph/src/math/decimal_evaluator.rs`.** `evaluate_with_limit(expression, max_scale)` (Java
  `DecimalEvaluator.evaluate(expression, maxScale)`), `limit_scale` (HALF_UP beyond the limit, the value as it is
  within it) and `precision(text)` (a whole number from 0 to `MAX_SCALE`, else an error starting "must be" that the
  caller prefixes). `evaluate` stays unbounded, so the shared conformance vectors are unchanged.
- **`src/skills.rs`.** `math` resolves the node's limit once (`decimal_precision`: the `precision` property rendered to
  text, else `common::decimal_precision_default`) and threads it to `decimal`, which evaluates with it; the limit
  applies to each statement's result, never inside the arithmetic, and an EXECUTE'd module takes the calling node's.
- **`src/common.rs`.** `decimal_precision_default` reads `big.decimal.precision` once into an `AtomicI64` like the loop
  guards, a malformed value an error naming the key on every call. `PRECISION` and `DECIMAL_PRECISION_CONFIG`.
- **`src/model_validator.rs`.** `validate_decimal_precision`: a `graph.math` node's `precision` is checked at deploy
  with Java's message (`node price - precision must be a whole number from 0 to 1000, got 'two'`).
- **Tests.** `tests/decimal_precision.rs` (Java `DecimalPrecisionTest`: the cap, the pad-free rule,
  result-not-arithmetic, `limit_scale`, the setting's range); `tests/graph_runtime.rs`
  `decimal_precision_matches_java_semantics` over the Java fixtures `unit-test-decimal-precision` (eleven results: the
  default 6, `precision` as text "2", as the number 10, as 0) and `unit-test-decimal-precision-bad` (rejected, 404);
  `tests/compiler.rs` asserts the validator's message.
- **Docs.** The skills reference (template line and the *Decimal places* rule), the command reference, the commands
  JSON, the configuration reference (`big.decimal.precision`); the Playground bundle and help deployed from the Java
  repo (`npm run release:rust`), both engines byte-identical again.

CHANGELOG Unreleased, `Changed` item 1.

## Increment 203 — A runtime argument's value is resolved like a file value (2026-11-17)

The twin of the Java engine's change of the same day (mercury-composable, `ConfigReader.get`). A `-Dkey=value` runtime
argument was returned as written, so a key moved from `application.yml` to the command line silently lost its
`${ENV_VAR:default}` substitution, and a credential had to travel on the command line in clear - the asymmetry the
language packs met while wiring their transcript audit store's database password. Now `ConfigReader::get_with`
passes an override's text through the same `resolve_text` step as a file value: an environment variable with a
default, or a reference to another configuration key, resolved at read time, so `-Dkey='${ENV_VAR}'` keeps the secret
out of the process list and container `args` arrays, which do no shell expansion.

- **`crates/platform-core/src/util/config_reader.rs`.** `resolve_text(value, key, default, visited)` extracted from
  `get_with` and applied to the override as well as to the tree's value; the base-config guard (Java
  `baseConfig != null`) and the loop detection are unchanged.
- **Tests.** `tests/config.rs` `override_value_resolves_references_like_a_file_value`: a default, a reference to
  `server.port`, an unresolved reference as no value, the cleared override gone.
- **Docs.** The configuration reference's resolution-order paragraph.

CHANGELOG Unreleased, `Changed` item 2.

## Increment 204 — `graph.task` sets `x-graph-id` and `x-node`; `llm.run` copies both onto each model turn (2026-11-17)

The twin of the Java engine's change of the same day (mercury-composable #641; RFC-0012 section 8, ruling R5). The
transcript audit store the language packs built this week records the graph and the node of every conversation, and an
audit must not depend on an author remembering to map them. The loop forwarded nothing but the correlation id and the
return path to `llm.chat`; now the engine contributes identity, never content.

- **`crates/knowledge-graph/src/skills.rs`.** `with_graph_context` (replacing `with_return_path`, on the single request
  and the fan-out requests): `x-graph-id` = `instance.graph_id`, `x-node` = the node's alias, set after the input mapping
  so they always carry the engine's values, then the relay as `x-return-path` for a node with `progress` as before.
  `X_GRAPH_ID`, `X_NODE`.
- **`extensions/agent-loop`.** `PlatformGateway::with_context(platform, return_path, cid, turn_headers)` sets the turn
  headers on every `llm.chat` request (`with_progress` delegates with none); `graph_context(headers)` picks the two from
  the `llm.run` request's headers, trimmed; `function.rs` passes them. Exported with the two constants.
- **Tests.** `tests/llm_run_platform.rs` `the_graph_context_reaches_every_model_turn` (both turns carry both headers; a
  caller that sends neither leaves the turns without them; the scripted `llm.chat` now records its headers);
  `tests/graph_runtime.rs` reads `unit-test-task-1` and `demo-task` back from the demo task's headers.
- **Docs.** `reserved-names-and-headers.md` (the section for the two headers), the skills reference's progress paragraph.

CHANGELOG Unreleased, `Added` item 1.

## Increment 205 — The Playground example ships the Java example's agent graphs, and drives them live (2026-11-18)

The Java Playground had grown five agent graphs since the agent loop shipped - `order-assistant` (a supervised refund
through suspend and resume), `diagram-assistant` (an MCP server's tool in the catalog), `site-notes`, `document-ingest` and
`document-query` (the built-in agent tools of ADR-0036) - and the Rust example still shipped `support-triage` alone, so a
Rust installation had `llm.run` with no example that exercised it. Eric's direction: mirror the graphs and drive them.

- **The models, unchanged.** The five JSON files of `examples/minigraph-playground/resources/graph/` are byte-identical
  copies of mercury-composable's; the compiler accepted every node type, mapping and skill they use (`graph.resume` and
  `graph.suspend` on the Redis store, `graph.math` with `RESET:` and probes, `f:concat` with four arguments, `llm.run` with
  `mode`, `progress` and `exception`). `graphs.yaml` lists them; `corpus/` is the Java example's synthetic corpus;
  `resources/mcp/mermaid-servers.yml` the copy of the binding's server entry.
- **The example's own functions.** `src/order_book.rs`: the order book and its three tools (`demo.order.lookup`,
  `demo.shipment.status`, `demo.refund.issue` - the one write, issued once per order, 409 on a second attempt);
  `src/diagram.rs`: `diagram.render`, the function in front of the pack's `mermaid.render` that stores the SVG and a page
  that inlines it under `diagram.store.folder` and gives the model a reference, never the image. `mercury-agent-loop`
  joins the example's dependencies and `lib.rs` names its route, so `llm.run` registers from the inventory (the Java
  example's `extensions/agent-loop` jar); `rmpv`, `serde_json` and `uuid` join for the functions.
- **The peer map and the entries.** `event-over-http.yaml` gains `mermaid.render` (the MCP binding, 8089 Node.js / 8088
  Python) and the twelve tool routes (the agent tools, 8090 / 8089), one route per entry; `rest.yaml` gains the watched
  run, `POST /api/stream/graph/{graph_id}` with `stream: true`; `application.yml` gains `diagram.store.folder`.
- **Tests.** `tests/agent_graphs.rs` - one boot, the five graphs end to end on a scripted model and stand-ins for the
  tool routes and the Mermaid binding (`tests/common/agent_doubles.rs`, the twins of the Java `MockLlmChat`,
  `MockAgentTools` and `MockDiagramRender`) and the RESP2 Redis double, now shared with the tutorial-14 test as
  `tests/common/redis_double.rs`: the approval protocol with a re-advise, a stale turn, a refused decision and the order
  book's 409; the diagram's reference and stored files; the supervised notes write approved and refused; the ingest under
  `mode: auto`, idempotent; the query with sources; the watched run's events over server-sent events. `cargo fmt` and
  `clippy -D warnings` clean.
- **The live drive** (`docs/test-reports/agent-graphs-live-drive.md`): every graph through the Python pack on Haiku 4.5
  with Redis, Neo4j and the public Mermaid MCP server; the graph's counts the Java drive's label for label; the same
  schema-check finding on the travel policy; 43 model turns; no error in the engine's log.
- **Docs.** The example's README (the agent graphs section, the file table) and `resources/graph/README.md` (the setup
  and the protocols, the Java example's page adapted to this engine's commands).

CHANGELOG Unreleased, `Added` item 2.

## Increment 206 — libz-sys 1.1.33 for RUSTSEC-2026-0544 (2026-11-18)

The `audit` job on PR #415 (Increment 205) failed on RUSTSEC-2026-0544 (CVE-2026-85091), published on 2026-11-11 against
`libz-sys` 1.1.31: a heap buffer overflow in the zlib the crate bundles (madler/zlib issue 1310), patched in 1.1.33.
`libz-sys` reaches the workspace only through `rdkafka-sys` 4.10.0 (`mercury-minimalist-kafka`, `kafka-demo`,
`sync-over-async-demo`); nothing in the Playground example or the agent loop depends on it, so the increment it rode on was
not the cause - the advisory is a week old and the gate audits the whole lockfile. `cargo update -p libz-sys` moved that one
crate, 1.1.31 → 1.1.33, version and checksum alone; no other edge re-resolved. No source changes. CHANGELOG Unreleased,
`Security` item 1.

Gates: `cargo build -p mercury-minimalist-kafka -p kafka-demo` against the bumped crate, and the CI `audit` job on the pull
request.

## Increment 207 — jiff replaces chrono, chrono-tz and iana-time-zone (2026-11-18)

Eric's direction after the `audit` gate of PR #415 listed `chrono` 0.4.45 and `chrono-tz` 0.10.4 as unmaintained: investigate
jiff and replace if acceptable. Only two crates used them - `event-script` (the `now`, `dateTime`, `parseDate`,
`parseDateTime`, `addDays` and `daysBetween` plugins; `chrono-tz` for the zone argument and `iana-time-zone` for the system
zone) and `knowledge-graph` (timestamps, the Playground console's local time) - and nothing else in the workspace pulled
them, so the three crates leave the lockfile entirely; `jiff` 1.0.1 (`tzdb-bundle-always`) replaces them.

- **Acceptable, by probe before the port.** Every strftime token the Java-pattern converter emits exists in jiff with the
  same meaning (`%Y %y %m %-m %d %-d %B %b %A %a %H %-H %I %-I %M %-M %S %-S %3f %p %z %:z %Z %%`); strptime parses the
  12-hour clock with AM/PM and milliseconds and refuses trailing input; `TimeZone::get` resolves IANA names from the
  system's zoneinfo, the bundled copy serving a container without one; `TimeZone::system()` names the zone
  (`Asia/Hong_Kong` here); `civil::Date` covers years 0 to 9999 and the 3,652,424-day span the date plugins allow; a
  local time inside a daylight-saving gap moves forward by the gap and an ambiguous one takes the earlier offset -
  Java's `LocalDateTime.atZone(systemDefault())` rule, which chrono's `earliest()` did not follow (it returned an error
  for the gap).
- **The port.** `plugins_date.rs`: `civil::Date` with `Span::try_days` and `checked_add`, `since(...).get_days()`;
  `plugins_e8.rs`: `java_pattern_to_chrono` → `java_pattern_to_strftime` (the tokens unchanged), `now` on
  `Timestamp::now()` and the system zone, `dateTime` on `TimeZone::get` / `TimeZone::system()` with the `[zone-id]`
  suffix from `iana_name()` (the offset alone when the system zone has no name - Java prints a fixed-offset zone that
  way), the formatting through `strtime::format` so a failure is an error and never a panic, `parseDate` and
  `parseDateTime` on `civil::Date::strptime` / `civil::DateTime::strptime` and `to_zoned_datetime(TimeZone::system())`;
  `resilience.rs`, `graph_set_loader.rs`, `commands.rs`, `fetcher.rs`, `executor.rs` on `Timestamp`. The plugin test
  computes its expected instant with jiff. No message a flow sees changed except the parser's own wording after
  `unable to parse date -`.
- **Docs.** `docs/guides/event-script/syntax.md` states the zone rule of the parse plugins. The Stack & Tools section of
  continuity names jiff.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets -- -D warnings`, `cargo test -p
mercury-event-script -p mercury-knowledge-graph` (38 suites, 201 tests), `cargo test --workspace` (151 suites, 774
tests, 0 failures), and the CI `audit` job on the pull request. CHANGELOG Unreleased, `Changed` item 3.

## Increment 208 — the unused `async-channel` dependency leaves platform-core, and ADR-0019 supersedes ADR-0002 (2026-11-21)

cargo 1.100, the stable toolchain a fresh machine installs today and the one CI floats to, reports a dependency that is
declared but never used: `warning: unused dependency 'async-channel'` at `crates/platform-core/Cargo.toml`, on every
`cargo build`, `cargo clippy` and `cargo test`. The warning is right. `async-channel = "2"` was written for increment
2's design, one MPMC channel per route, but Increment 3's manager-worker dispatch (the `ServiceQueue` port) replaced that
design before the first commit that carries the line (`bf8c46fb`, increments 2 to 5 together), and no Rust source on
`main` has ever referenced the crate: the per-route mailbox and the per-worker channels are `tokio::sync::mpsc`
(`platform.rs`). Nothing else in the workspace pulled it.

The line is removed. The lockfile loses `async-channel` 2.5.0 and `concurrent-queue` 2.5.0, which only it required; no
other edge re-resolved. No source changes and no behaviour change; the workspace compiles two crates fewer. The Stack &
Tools section of continuity names the dispatch in place of the crate.

The removal surfaced two records that still described the event bus as an `async-channel` MPMC queue per route: the
abstract of ADR-0002 and section 5.4 of `draft-design-specs/platform-core-port.md`. Both record a decision, so they were
raised with the maintainer first, and corrected on the maintainer's ruling the same day:

- **ADR-0019 supersedes ADR-0002.** The new entry restates the decision with the event bus as built: tokio tasks, one
  manager task and its worker tasks per route on `tokio::sync::mpsc` (a bounded mailbox, one capacity-1 channel per
  worker), workers pulling by ready signal, the elastic queue behind the manager. The goal, tokio `async`/`await` as the
  realization, the lineage and the consequences carry over unchanged. ADR-0002 is marked *Superseded*, its text left in
  place; the ledger's provenance note names the successor.
- **The design spec states the current design.** Section 5.4 describes the dispatch as built and says why no MPMC
  channel crate is needed; the mapping table of section 3, the worker loop of section 5.6 and open question 5 of section
  8 follow, and the header carries a dated note.

Gates: `cargo build --workspace --all-targets` with no warning, `cargo fmt --all --check`, `cargo clippy --workspace
--all-targets -- -D warnings`, `cargo test --workspace`, the AI-contract snapshot tests again after the ledger edit, and
the CI `audit` job on the pull request. CHANGELOG Unreleased, `Changed` item 4.

## Increment 209 — `url` 2.5.9 for RUSTSEC-2026-0592, and the workflows' actions leave Node 20 (2026-11-23)

The weekly `audit` run of 2026-11-23 failed on RUSTSEC-2026-0592 (GHSA-hrj5-67jp-wqp9), published on 2026-11-20 against
`url` 2.5.8 and patched in 2.5.9: a stack overflow in `Url::origin()` on nested `blob:` URLs. `url` reaches the workspace
only through `redis` 1.5.0 (`mercury-redis-connection`, `mercury-sync-over-async`, `mercury-distributed-cache`,
`mercury-minigraph-state-redis`), which parses the configured Redis address with `Url::parse` and never calls
`Url::origin()`; nothing in the workspace names the function either. `cargo update -p url --precise 2.5.9` moved `url` and
`form_urlencoded`, 1.2.2 → 1.2.3, which the new `url` requires; no other edge re-resolved. No source changes. CHANGELOG
Unreleased, `Security` item 2.

The same run carried GitHub's deprecation warning for Node 20, the runtime `actions/checkout@v4` and
`rustsec/audit-check@v2` declare; the runners already run both on Node 24. The warning did not fail the run, the advisory
did. A workflow does not choose that runtime: a JavaScript action declares it in its own `action.yml`, and `node24` is the
newest GitHub offers (there is no `node26`), so the remedy is the release of each action that declares it.
`actions/checkout` moves from v4 to v7 in the three workflows and `actions/setup-python` from v5 to v7 in `docs.yml`;
`Swatinem/rust-cache@v2` already declares Node 24 and `dtolnay/rust-toolchain` is a composite action. `rustsec/audit-check`
has no release that declares Node 24 (v2.0.0 of 2024-09-23 is its newest), so the `audit` job pins the commit on the
action's main branch that makes the move, `858dc40f` of 2026-03-20, which changes `action.yml` and the package files
alone; a comment in `rust.yml` says to return to a version tag once a release carries it. No workflow runs Node itself, so
none sets a Node version. `agent-memory.yml` is installed by the agent-memory tool, so an upgrade of the tool may bring
its own version of that line.

No script in the repository named Node 20. The statements of a minimum, "Node.js 18+", named a line that reached end of
life in April 2025, so on the maintainer's ruling the seven files that carry one name Node.js 26 LTS (LTS since
2026-10-28) as the version to use and keep 18 as the minimum: the READMEs of `hello-world`, `kafka-demo`,
`sync-over-async-demo` and `api-playground`, and the headers of the two `sse-client.mjs` and of `fetch-swagger-ui.js`. The
AI companion broker keeps "Node.js >= 22": the file is the Java repository's byte for byte, and 22 is a maintained line.
The test reports keep the Node versions they were run with. No script changes behaviour. CHANGELOG Unreleased, `Changed`
item 5.

Checked on Node 26.12.0: every tracked script parses (`node --check`); `fetch-swagger-ui.js` fetched v5.33.1 into a scratch
folder with the same 14 files as its Python twin; the hello-world SSE client printed the events of a live `hello-world`;
`kafkajs` 2.2.4 loads and the topic helper reaches its connection attempt (no broker on the build machine, so no further).

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`, `cargo test --workspace
--locked` (151 suites, 774 passed, 0 failed, 9 ignored, unchanged), `scripts/check-llms-links.py` and
`scripts/check-doc-claims.py`; the three workflows parse as YAML, and each action they name declares `node24` or is
composite. `cargo audit` is not installed on the build machine: the bumped lockfile's 287 registry crates were matched
against the advisory database through OSV (none), and the CI `audit` job on the pull request is the gate, as it is the
first run of the workflow changes themselves.

## Increment 210 — `f:addMonths`, `f:monthsBetween`, `f:addYears` and `f:yearsBetween`, calendar months and years (2026-11-23)

The twin of the Java engine's `AddMonths`, `MonthsBetween`, `AddYears` and `YearsBetween` (mercury-composable #667, squash
`df358e62`, part of its issue #664). `f:addDays` and `f:daysBetween` (Increment 189) compute in days; a month is not a
fixed number of days, so a rule stated in months or years was a calendar algorithm written out in `graph.math` statements.

- **`plugins_date.rs`.** `f:addMonths(date, months)` and `f:addYears(date, years)` answer the date that many calendar
  months or years later (earlier for a negative number) as `YYYY-MM-DD`; `f:monthsBetween(from, to)` and
  `f:yearsBetween(from, to)` answer the whole months or years completed between two dates as an integer, whatever the
  order. The Java plugins call `LocalDate.plusMonths`, `plusYears` and `ChronoUnit.MONTHS` / `YEARS.between`; this port
  calls jiff's `Date::checked_add` with a `Span` of months or years and `Date::until` with the largest unit month or year,
  then takes the absolute value. Measured on jiff 1.0.1 before the Java change: the two give `java.time`'s answer on every
  edge case of the issue, and the month count equals the JDK's formula on all 267,289 pairs of dates from 2027-11-01 to
  2029-03-31 in both orders. The months and the years are read by the rule that reads the days (one `count` function for
  the three units, through `decimal::operand`), bounded before any arithmetic by the widest writable span, 119,999 months
  or 9,999 years; the refusal names the unit, "The months of addMonths must be a whole number". jiff holds a year below
  0000 where `java.time`'s writable range ends, so a result there is refused by the check that writes the date, as one
  after 9999 is. Arity, date and out-of-range messages are the day plugins' with the plugin's name.
- **The three rules, declared in the guides and pinned by vectors.** A day the resulting month lacks becomes that month's
  last day and no other date moves (`2027-01-31` and one month give `2027-02-28`; `2027-02-28` and one month give
  `2027-03-28`). A month is complete when the day of the month is reached, a year when the month and day are. After an
  addition that ended on a shorter month the count is one short of the number added (`2028-02-29` and 12 months give
  `2029-02-28`, 11 whole months and no whole year later). No end-of-month option and no signed variant.
- **`BUILTIN_PLUGIN_COUNT` is 67.** It was 62 and the engine declared 63: `rangeLookup` (Increment 176) had been added
  without the constant, a floor the loader checks with "at least", so nothing failed. The four new plugins bring the
  declared number to 67, and the constant now states it: 67 distinct names, the same 67 the Java engine ships as
  `@SimplePlugin` classes. `tests/builtin_plugin_count.rs` holds the number exactly, in a test binary that declares no
  plugin of its own (with the constant set to 66 it fails); a comment in `registration_conflicts.rs` that still said 46
  names the constant instead.
- **`contract.rs`.** The graph contract types `addMonths` and `addYears` as `string`, `monthsBetween` and `yearsBetween` as
  `integer`.
- **Tests.** The shared `date-plugin-vectors.json` (175 vectors, 110 of them new, byte-identical with the Java
  repository's) in `tests/date_plugin_vectors.rs`, green on the first run: the runner gains the codes `bad-months` and
  `bad-years`, matches `bad-days` on "The days of" so that a refusal naming the wrong unit fails its vector, and requires
  vectors for each of the six plugins. Negative control: with `months-between-month-end-not-reached` set to 1 the test
  fails by the vector's id, and the file was restored byte for byte. Eight in-module tests for the four plugins. The graph
  fixture `unit-test-date-arithmetic-2` (byte-identical) in `graph_runtime`, as three sequential functions of the one
  booted test, the twins of the Java `GraphTaskTest` methods: the end of a term, its notice date and the months and years
  used in both orders; a term from 29 February ending on 28 February, the months given as text; and four refusals with
  HTTP 400 and the plugin's message - a date-time, an absent start date and absent months, each reaching the plugin as
  Nil, and a fraction of a month. The manifest compiles 81 graphs.
- **Docs and the Playground.** The Event Script syntax guide (four catalog rows; *Date arithmetic plugins* with an example
  and the three rules), the skills reference's *Dates* (`{#dates}`, pinned on both engines), the command reference's
  plugin examples, the AI agent guide's pre-send checklist and the commands catalog, the Java branch's text. The help
  page `help graph-data-mapper` and the bundle are deployed from the Java repo with `npm run release:rust` (Node
  26.12.0): `index-Cxgp22Vg.js` became `index-wWr4LR2P.js`, and every deployed file and all 44 help pages are
  byte-identical with the Java repo's. CHANGELOG Unreleased, `Added` item 3.
- **Two guide pages brought in line with the Java pages (the maintainer's direction on review: this repository's guides
  follow the Java repository's closely unless there is a reason).** The Java change could not land in two pages as it
  was written, so both were aligned first.
  - `flow-schema-reference.md` was a terse page of 492 lines written for this repository, with no data-mapping tables
    and no plugin catalog; the Java page is the full reference. It is now the Java page (1,271 lines) with each
    difference applied as an explicit edit, 45 hunks: the plugin catalog with its six date rows, the namespace and
    constant tables, the execution types with their examples, the HTTP input dataset, the pipeline, sub-flow and
    external-state sections and the annotated example. The differences that remain have a reason. Where this engine
    differs, a note marked *Rust port* says so: `input.cookie`, `input.stream`, `input.filename`, `input.session`,
    `error.stack` and `datatype` are accepted and resolve null; the compiler ignores `join`, `pipeline` and `loop` on
    another execution type where the Java table says *Forbidden*; string length counts Unicode scalar values; a plugin
    is a `#[simple_plugin]` function and not a scanned class. Rules the earlier page had verified against the compiler
    are kept after the Java text (the loader's failure semantics, the reserved model keys, the decision clamp, the
    resilience handler's contract, the route `http.flow.adapter`), and the claim `no-handler-error-shape` keeps its
    sentence. Four Java statements do not hold on either engine and were corrected here: the minimal flow named a first
    task and a handler it did not define; `'* -> *'` is refused, since `*` is a destination only; `ext:append` is the
    key `append`, not a form of its own; the annotated example carried two `output` keys in one task. They are raised
    for the Java page.
  - `command-reference.md`: three tables are definition lists as in the Java page (the constants, the two non-constant
    source forms, the statements), entry for entry the same words; the root `purpose` row and the note that `inspect`
    returns a subtree are taken from the Java page, both checked against this engine. 43 lines in 9 hunks still
    differ, each with a reason: `graph.js` is retired here; `export` always writes the file, where the Java engine
    skips an identical one; connectivity is an authoring convention this engine does not enforce; and two references
    name the Java repository and this ledger.
  CHANGELOG Unreleased, `Documentation` item 1.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`, `cargo test --workspace
--locked` (152 suites, 783 passed, 0 failed, 9 ignored; 774 passed before the increment), `python3
scripts/check-doc-claims.py` and `python3 scripts/check-llms-links.py`. `mkdocs build --strict` was not run (mkdocs is not
on the build machine); the pull request's `docs` run is its gate.

## Increment 211 — a flow reads the request's cookies and session values (2026-11-23)

Found while the flow schema reference was aligned with the Java page (Increment 210): the Java `HttpToFlow` adapter puts
eleven keys into a flow's input dataset, and this engine's `http.flow.adapter` copied seven. `cookie`, `session`, `stream`
and `filename` were missing, so `input.cookie.<name>` and `input.session.<key>` resolved null in a flow, and in a graph,
whose `input` namespace is the flow's.

- **The cause was a note that had gone out of date.** The adapter's module doc called the four keys deferrals of the
  HTTP edge. Two of them had arrived since: the edge parses the `Cookie` header into a map (parity F14d, increment 56),
  and it keeps the reply headers of an endpoint's authentication function as session values. `AsyncHttpRequest` renders
  both, as `cookies` and `session`, when it has some. Only the adapter did not read them.
- **`adapter.rs`.** The adapter copies `cookies` to `cookie` and `session` to `session`. Java puts
  `request.getCookies()` and `request.getSessionInfo()`, each a map that starts empty, so both keys are always maps
  here too: a request with no cookie, or an endpoint with no authentication function, gives the empty map. The
  dataset's other maps, `path_parameter` and `query`, were already always present.
- **`stream` and `filename` stay absent.** Java reads the stream route from the upload the edge received and the file
  name from its multipart form. This engine's HTTP edge has neither an upload stream nor multipart upload (the
  platform-core deferral still stands), so there is nothing to pass; a mapping of either resolves null, as it does on
  the Java engine for a request that is not an upload.
- **Test, written first.** The flow fixture `flows-rust/input-cookie-session.yml` echoes `input.cookie.flavor`, the
  whole `input.cookie`, `input.session.user` and the whole `input.session`. Two endpoints in the test `rest.yaml` bind
  it: one behind the authentication function `v1.session.auth`, which lets every request through and answers the
  headers `user` and `role`, and one with no authentication. `flow_input_carries_cookies_and_session`, a function of
  the one booted test in `flow_runtime.rs`, calls both through the real HTTP edge: two cookies and the two session
  values reach the flow, and the request with neither gets two empty maps. Before the change it failed on the first
  cookie. The Java repository has no fixture that reads either key in a flow, so the fixture is a Rust-side
  supplement, listed in `rust-flows.yaml`.
- **Docs.** The *Rust port* note of the flow schema reference and its *HTTP input dataset* table now name only
  `stream` and `filename` as absent, which removes one hunk of difference from the Java page; the syntax guide's
  dataset table gains the same statement, which it lacked; the REST automation guide says a flow reads the session
  values as `input.session.<key>`. CHANGELOG Unreleased, `Fixed` item 1.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked -- -D warnings`, `cargo test --workspace
--locked` (152 suites, 783 passed, 0 failed, 9 ignored; the new case is a function of an existing test), `python3
scripts/check-doc-claims.py` and `python3 scripts/check-llms-links.py`. `mkdocs build --strict` was not run (mkdocs is not
on the build machine); the pull request's `docs` run is its gate.

## Increment 212 — stale statements corrected and anchors repaired across the guides (2026-11-23)

The first two steps of a review of every guide page against its Java counterpart, made after the maintainer ruled that
this repository's guides follow the Java repository's closely (Increment 210). Of 38 paired pages none was identical,
one was close, 23 had findings and 14 were different documents. The most frequent finding was not a difference between
the engines: a Rust sentence that was true when written and that the Rust source now contradicts. This increment
corrects those sentences and repairs the anchors; it changes no behaviour and takes no decision that is the
maintainer's. Each statement was checked against the source before it was changed.

- **Registration.** A duplicate route is reloaded with a `Reloading` warning and the application keeps starting, as
  in Java (`platform.rs`); four pages said it fails start-up (`api-overview.md`, `event-driven/ai-agent-guide.md`,
  `event-driven/index.md`, `event-driven/write-your-first-function.md`). An invalid route name does stop the
  application here, where the Java engine skips the function, and the pages now say which. In `api-overview.md`:
  `register` creates a public function and `register_private` a private one (the page named a `register_public` that
  does not exist), `instances` is clamped to 1 to 1000, the `FunctionOptions` example names its third field so it
  compiles, and Event over HTTP is listed as ported. The function agent guide no longer says there is no
  private/public distinction.
- **Kafka.** Three notes said the Kafka flow adapter or its keys do not exist here; `minimalist-kafka` has been part
  of this engine since 4.12.14. Corrected in `event-script/index.md`, `observability.md` (the three `kafka.*` rows of
  the Java header table are taken; the `secondary.kafka.*` twins stay absent with twin-kafka) and
  `reserved-names-and-headers.md` (the top note; the routes `simple.kafka.notification`, `sync.prepare` and
  `sync.await`). `event-script/syntax.md` and `knowledge-graph/workflow-suspension.md` take the Java wording back
  ("a Kafka flow adapter", "publishing a Kafka message"). `minimalist-kafka.md` said twice that the Java engine's
  producer close waits without bound; it is bounded by the same ten seconds (`KafkaRuntime.shutdown`).
- **Reserved routes.** `async.http.response`, `async.http.response.stream` and `event.api.service` are added to the
  platform-core table, which said every name was enumerated from source; the row of the retired
  `post.companion.command` is removed.
- **The Playground.** Fourteen tutorials ship, not thirteen (`getting-started.md`, `build-your-first-graph.md`,
  `playground-and-companion.md`); three sentences about a past validation sweep keep their thirteen and say "of the
  time". `session reset` restarts the session with an empty draft graph (`handle_session` in `commands.rs`, and the
  help page); the guide said it does not clear the draft. The port note on port 8085 stated a difference that does
  not exist. The catalog's run-deadline note quotes the one line the engine emits, `Graph traversal aborted: timed out
  after N ms`. The label "AI agents, preferred" on the one companion endpoint is the Java label again.
- **Single statements.** `architecture.md`: the envelope uses the standard wire format shared with the Java engine
  (the note said it was deliberately not compatible), and `/info/routes` is among the actuators.
  `actuators-and-http-client.md`: six default endpoints, `POST /api/event` and `/info/routes` included, and a
  `text/event-stream` response is relayed event by event, not aggregated. `getting-started.md`: the workspace layout
  with `extensions/`, and thirteen published crates. `flow-schema-reference.md`: a numeric delay below 1 is taken as
  1 millisecond, not refused.
- **Anchors and links.** `registration-metadata-contract.md` regains the six heading ids of the Java page, which
  repairs the link from the flow schema reference to `#capabilities`, and the string length row with its paragraph,
  which that link is about. The observability heading carries the Java id `{#log-context}`; its own link and three
  inbound links use it. The syntax guide and the flow grammar link the flow schema reference and the Overview as the
  Java pages do; the skills reference links `flow-schema-reference.md#arithmetic`; the function agent guide's See
  also and `related` list the four pages they had dropped. A link and anchor check over the whole `docs` tree finds
  no broken anchor in the guides.
- **Left for the maintainer.** `transaction.journal.recorder` is described as receiving journals although
  journaling is not ported: remove the row, or keep it with a note. The heading ids of `event-over-http.md` differ
  from the Java page's, and nothing is broken by it; restoring them changes four inbound links. The other thirteen
  steps of the review's proposed order.

CHANGELOG Unreleased, `Documentation` item 2. Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets
--locked -- -D warnings`, `cargo test --workspace --locked` (152 suites, 783 passed, 0 failed, 9 ignored), `python3
scripts/check-doc-claims.py` and `python3 scripts/check-llms-links.py`. `mkdocs build --strict` was not run (mkdocs is not
on the build machine); the pull request's `docs` run is its gate.

## Increment 213 — `transaction.journal.recorder` keeps its row, with a note that journaling is not ported (2026-11-23)

The maintainer's ruling on the item Increment 212 left open. The observability guide and the reserved names page
describe `transaction.journal.recorder` as receiving request and response journals, as the Java pages do. Journaling is
not ported: `yaml.journal` is not read and nothing produces a journal, so nothing is delivered to the route; only the
forwarding branch in `telemetry.rs` exists, and the name stays reserved. The same words therefore described a
behaviour this engine does not have.

The ruling: keep the row, with a note. Journaling was not ported because the need is met where the transaction is
defined. An Event Script flow adds a task that records what the audit needs, and a graph adds a node with a composable
function that does the same. The recorder is a legacy requirement that predates the knowledge graph. Both pages now
carry a note marked *Rust port* that says so; on the reserved names page it joins the existing note on
`additional.info`. No source changes.

CHANGELOG Unreleased, `Documentation` item 3. Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets
--locked -- -D warnings`, `cargo test --workspace --locked` (152 suites, 783 passed, 0 failed, 9 ignored), `python3
scripts/check-doc-claims.py` and `python3 scripts/check-llms-links.py`. `mkdocs build --strict` was not run (mkdocs is not
on the build machine); the pull request's `docs` run is its gate.

## Increment 214 — Hot deploy and undeploy of graph sets, and a task's provider on the node (2026-11-24)

The twin of the Java engine's RFC-0017 (mercury-composable #673 the engine, #675 the REST surface and `server.url`,
#676 the Playground's Deploy view and the two scripts, #677 the guides), the maintainer's sprint of the same day. A
deployment was a restart (the manifest, the 4.12.19 rapid-prototyping lane included) and nothing undeployed; a certified
graph set is now deployed to a running engine, registered on every instance on demand, and removed by name.

- **`graphs.rs` rewritten.** The registry is one immutable `Snapshot` (an `Entry` per graph: the model, its location,
  its set) behind an `RwLock<Arc<_>>`, replaced whole by `update`; `replace_graphs(remove_ids, models, location, set)`
  removes and adds in one swap, so a run never sees half a set. A `Refresh` hook, installed by the hot-deployment
  module when it is on, runs on every `get_graph` and `graph_exists` with the id and its current location, and the
  lookup re-reads the snapshot after it. `graphs_of_set`, `graph_set`, `graph_location`, `add_deployed_location` and
  `set_refresh` complete the surface; the manifests' primary location is untouched.
- **`hot_deployment.rs`, the port of the Java `HotDeployment`.** The keys `graph.hot.deploy`, `graph.hot.undeploy`
  (both default `false`), `location.graph.deploy` (default `file:/tmp/deploy`) and `graph.hot.deploy.throttle`;
  `configure` from the application's properties (a folder that is not `file:/`, not writable, or the Playground's
  temporary folder turns the feature off for the run with an ERROR), `configure_with` as the test seam, `reset`. Per
  set the folder holds `<id>.pack`, one `<graph-id>.json` per graph and the engine-written record `<id>.deployed.yaml`
  (set, version, sha256, deployed_at, graphs, files), read back through `ConfigReader`. `reconcile_all` at startup,
  after the manifests: a hot folder that is a manifest's `unpack` folder, inside one or above one turns the feature off;
  every recorded set is reconciled, a package without a record is noted with a WARN. The reconcile: no record →
  unregister; record and package disagree on the digest → one re-read, then unregister with an ERROR; else the strict
  read, the ownership check, the files staged in `.staging-*`, the gate on each graph, the move into place and one
  swap. The hook: a hot-deployed id reads its set's record bytes and reconciles when they changed or are gone, an
  unknown id checks whether a record of its name exists; a manifest's id costs nothing; the throttle bounds the reads
  per set. `deploy(bytes, expected_sha256)`: the digest header, the strict read, the set named after its one main graph
  (`graph_id`, when present, must agree), a configured manifest's id or another set's id refused with 409 and the
  owner named, the same bytes again change nothing, the record written last; `undeploy(graph_id)`: 404 for a set the
  folder lacks, the record deleted first and then the files it named, a name validated before it becomes a path;
  `list`: every record reconciled, a status per set (`deployed`, or `not deployed - ` and the reason). The error type
  is `AppError` with the HTTP status (400, 404, 409, 500, 503).
- **One difference the port surfaced.** The state lock is a `std::sync::Mutex`, not reentrant like the Java
  `ReentrantLock`, so no registry read that runs the refresh hook may be called while it is held: the ownership check
  and the gate path use `graph_location`, `graph_set` and `graphs_of_set`, which do not run it, and the gate path was
  checked for the two that do - none.
- **`rest.rs`, `lib.rs`.** `deploy_graph_set` (`POST /api/graph-set/deploy`, the body as the unpack entry reads it, the
  `X-Graph-Set-SHA256` header, the answer with the deployment and the advisory - the `task` routes the set names known
  here, unknown or remote through `server.url`, the `graph.extension` targets outside the set known, unknown or another
  set's private subgraph), `undeploy_graph_set` (`POST /api/graph-set/undeploy/{graph_id}`), `list_deployed_graph_sets`
  (`GET /api/graph-set/deployed`); the OpenAPI entry answers 404 for a private subgraph. The three functions
  `DeployGraphSet`, `UndeployGraphSet` and `ListDeployedGraphSets` carry `#[optional_service]` on their switch (the list
  under either), the Java `@OptionalService` shape. The entries are in the test, the example's and the starter
  template's `rest.yaml`; the keys in the example's and the template's `application.yml`, off.
- **Private subgraphs (D15).** `extension.rs` puts `parent_graph` in the forward's dataset - a key the HTTP adapter
  never writes - and `executor.rs::create_instance` admits a private subgraph only when the calling graph belongs to
  the same set at the same location (`same_set`), answering 404 otherwise.
- **`task_server.rs` (D16) and the task skills.** `TaskServer::of(node)` reads `server.url` and `server.header[]` in
  the nested form the reader produces (`server: {url, header}`) and the flat form a draft holds, supplies `/api/event`
  to a URL without a path, and calls `event_over_http_with_headers` with the endpoint and the headers; `skills.rs`
  skips the reachability check when a provider is named, annotates the trace with the endpoint and calls the provider
  once per `for_each` element under the node's concurrency window; `suspend.rs` gives `graph.suspend` and `graph.resume`
  the same through `call_store`; `model_validator.rs::validate_task_server` refuses the property on a skill that consumes
  no `task`, a header without a URL, a URL that does not resolve to an absolute `http`/`https` URL, and a header entry
  that is not `name: value`.
- **The bundle, the scripts, the guides.** `npm run release:rust` from the Java repository's webapp: the bundle
  `index-Bq3Wgo4j` and `index-CsZppbON` with the packaging panel's Deploy view, `playground.html`, 45 help pages
  mirrored (`help deploy.md` new). `templates/starter-graph/scripts/deploy-graph-set.mjs` and `undeploy-graph-set.mjs`
  are the Java template's files, with their README section. The Java guides' text of #677 on this repository's pages:
  the configuration reference's four keys and the `unpack` rule, the AI agent guide's *Hot deployment* section
  (`#hot-deploy`) and the reworded restart bullet, the skills reference's provider paragraph, the command reference's
  row, the first-graph tutorial's hot path, `X-Graph-Set-SHA256` in the reserved headers; the three claims
  `hot-deploy-set-owns-its-ids`, `hot-deploy-one-swap-per-set` and `task-provider-on-the-node` pinned on this
  repository's tests.
- **Tests.** `tests/hot_deployment.rs`: the twins of the Java `HotDeploymentTest` (12 steps: deploy and serve, the same
  bytes then a replacement as a unit, the naming rule, a bundled id and another set's id refused with the owner named,
  a refused upload leaving no file, undeploy, the records restoring sets at startup with a stray package ignored,
  another instance's deploy, replace and undeploy seen at the next lookup, a tampered package unregistered, the switches
  governing each side, the hot and unpack folders refusing each other, one swap) and `HotDeployEndpointTest` (4 steps:
  the main graph served and the subgraph hidden at the graph and OpenAPI entries, an in-set extension served and a
  cross-set one refused with the advisory saying `private`, the refusals' statuses, list and undeploy), in one runtime
  on a scratch hot folder per step. `graph_runtime.rs`: the fixtures `unit-test-task-10` (the provider wins over the
  local function and the URL gets `/api/event`), `-11` (the headers travel once per `for_each` element; the stub peer
  now echoes `authorization` and `x-hot-note`) and `-12` (the engine's own 404 as the node's error). `compiler.rs`: the
  two refused fixtures, the count 84, the hot folder among the deployed locations.

CHANGELOG Unreleased, `Added` item 4. Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets
--locked -- -D warnings`, `cargo test --workspace --locked` (153 suites, 787 passed, 0 failed, 9 ignored), `python3 scripts/check-doc-claims.py` (59
claims) and `python3 scripts/check-llms-links.py`. `mkdocs build --strict` was not run (mkdocs is not on the build
machine); the pull request's `docs` run is its gate.

## Increment 215 — Hot deployment driven live with the Java engine on one folder; the guides corrected, the Tools menu entry mirrored (2026-11-25)

The live drive of RFC-0017 (WP5 and WP6 of the maintainer's sprint), recorded in the Java repository as
`docs/test-reports/hot-deploy-live-drive.md`: this engine's Playground example (the release build of `1b8590fd`, on
8086 with `-Drest.server.port=8086 -Dlocation.graph.temp=file:/tmp/graph-rust` and both switches) and the Java engine
on one hot folder `file:/tmp/deploy`. The set `hot-demo` - a renamed tutorial-10 whose `graph.extension` reaches the
private subgraph `hot-demo-sub` (tutorial-3) - in five versions.

- **What this engine did in the drive.** With the switches off its three entries answered 404 (`Skip optional
  deploy.graph.set (condition: graph.hot.deploy=true)`); started with version 1 in the folder it registered the set from
  the record (`Hot deployment folder file:/tmp/deploy - 1 set`) and served it on its own port with its own MDM mock; a
  replace deployed on the Java engine was served here 180 ms later at the next lookup, with no log line; version 3.0 and
  3.1 deployed here with the digest header, their advisory naming the Java-side provider `remote`; the Java engine's
  `server.url` call to this engine's `/api/event` met 403 `demo.order.lookup is private` and then `async.http.request is
  private` - the Event API serves public functions only and this example publishes none; version 3.2 on `time.now`
  through the Python pack's agent tools succeeded here as on Java; an undeploy on the Java engine answered 404 here at
  the next lookup with `Set hot-demo undeployed elsewhere - its record is gone`; a hot folder colliding with the temp
  folder turned hot deployment off for the run and the entries answered 503.
- **Corrections mirrored from the drive's findings** (the pages ported from Java in Increment 214): the configuration
  reference's switch entries say 404 for off and 503 for a switch on with the folder refused, and name the two folder
  collisions; the AI agent guide says to send the digest (altered bytes inside a well-formed package pass the strict
  read) and that the provider's function must be public, and names the new menu entry; the skills reference's
  `server.url` paragraph says the same about 403; `help deploy` and the two template scripts are the Java files byte for
  byte (the scripts' hints name the switches on a 404 of the entry and the refused folder on a 503); the scripts' README.
- **The bundle.** `npm run release:all` from the Java webapp: `index-Bm1JJ1Jt.js` replaces `index-Bq3Wgo4j.js`,
  `template/playground.html` and the 45 help pages mirrored. The Tools menu gains `🚀 Graph set deployment`, which opens
  the packaging panel straight in its Deploy view - the maintainer's ask on seeing the drive.
- **Follow-ups declared in the record, not built:** an INFO line when the on-demand reconcile registers another
  instance's deploy (the undeploy side logs); the list entry under off-for-this-run answers 200 with the default folder;
  a stray `.json` draws no WARN; the deploy INFO line has no caller address.

CHANGELOG Unreleased, `Documentation` item 4. Gates: `python3 scripts/check-doc-claims.py` (59 claims),
`python3 scripts/check-llms-links.py` (39 references), `cargo test -p mercury-knowledge-graph --locked` (every suite
green; no Rust source changed). `mkdocs build --strict` was not run (mkdocs is not on the build machine); the pull
request's `docs` run is its gate.

## Increment 216 — A failing element fails a `for_each` node with its own status; no batch starts after a failure (2026-11-26)

The twin of the Java engine's mercury-composable #682, which followed a field report: a parent graph fans out over a
list with a synchronous `for_each` `graph.extension`, one element's subgraph meets an upstream HTTP 500, and the parent
sometimes carries on and fails later with an unrelated message. The maintainer ruled on the contract the same day: a
fan-out fails as one node, and the first failing element in list order decides.

- **What this engine did before.** The three fan-out loops (`extension.rs`, `skills.rs` for `graph.task`,
  `fetcher.rs`) were written for parity with the Java ones and wrote `{node}.status` from every response while
  `{node}.error` stayed. This engine's `join_batch` keeps a batch's responses in request order and turns a call that
  did not answer into a 408 response, so two of the Java defects did not exist here: the result was already in list
  order and a missing answer was already a status. The masking did: a success after the failing element in list order,
  in its batch or a later one, left the node with status 200 and an error, so a run without `exception=` answered HTTP
  200 with the error as its body and a handler read `error.code` 200. The `output[]` mappings ran on failure, a failed
  element of a fetcher mapped the previous element's `response` again, every batch ran after a failure, and a fetcher's
  `dictionary[]` items went on after one failed.
- **The change.** `common.rs` gains `FanOutResponse` and `stage_fan_out_responses`, the port of the Java
  `GraphLambdaFunction.stageFanOutResponses`: a batch is staged in list order and the status is written only until the
  first failure. `extension.rs` and `skills.rs` use it, stage that element as the node's error, stop after its batch
  and skip the output mappings; `skills.rs` loses `store_fork_join_response`. `fetcher.rs` does the same in its own
  loop, maps nothing for a failed element and stops its dictionary items at the first that fails, with and without
  `for_each`. The three warnings carry the Java engine's text (`Extension {} failed at for_each element {} - {} of {}
  elements not started`, and `Task`, `Dictionary`).
- **Tests.** `one_failing_element_fails_a_fan_out` in `tests/graph_runtime.rs`, eight cases called from the one
  booted test, on the Java fixtures `unit-test-foreach-sub` and `unit-test-foreach-1` to `-12` copied byte for byte
  and the function `v1.iteration.outcome`; the first case failed against the unchanged engine (HTTP 200 where 500 was
  due). The compiled count in `tests/compiler.rs` is 97.
- **The pages and the bundle.** The Java guide change applied with `git apply`: the command reference in full, the
  skills reference but for the `graph.extension` bullet, whose Java neighbours this page does not carry; it and the
  Java bullet before it (`error.code` is the delegated call's response status) are placed at the end of the section's
  list. Four claims pinned on this engine's cases. `npm run release:rust` from the Java webapp: `index-DZzhipVf.js`
  replaces `index-Bm1JJ1Jt.js`, `template/playground.html` and the three help pages mirrored, every file equal to the
  Java engine's.
- **Seen while porting.** `get_error_map` kept the node's `target` beside an error map's own `target`, so the body
  of a failing `graph.extension` carried the key twice where the Java engine's map keeps the error's; and this
  engine's text for a call that did not answer was `Request timeout for N ms` where the Java engine's is `Timeout for
  N ms`. Both predate this increment; the maintainer had them rectified the same day, as Increment 217.

## Increment 217 — An error body names its `target` once, and a missing reply reads `Timeout for N ms`: two differences from the Java engine rectified (2026-11-26)

Both were seen while porting Increment 216, and the maintainer asked for them to be rectified to match the Java
reference implementation.

- **The error map.** `common::get_error_map` builds the body a failed run answers with: the failing node's `target`,
  then the error. It pushed every entry of an error map after the node's `target`, so an error that named its own -
  the body of a subgraph that failed, which a parent reaches through `graph.extension` - gave the key twice. The Java
  `getErrorMap` fills a `HashMap`, where the error's entry replaces the node's. An entry of the error map now replaces
  one already set, so the key appears once and is the error's own: the function that failed, not the subgraph the
  parent called. A reader of this engine's state read the first of the two; a JSON parser that keeps the last key read
  the second, as on Java. Two unit tests in `common.rs`, and the first fan-out case counts the key.
- **The timeout text.** `PostOffice::request` answered a call without a reply with `Request timeout for N ms`. The
  Java engine's inboxes (`FutureInbox`, `AsyncInbox`) say `Timeout for N ms`, as this engine's HTTP client, REST edge
  and sync-over-async coordinator already did. One line in `post_office.rs`; the text reaches a graph as
  `{node}.error` and a handler as `error.message`. The fan-out cases now assert the Java test's own text, and the two
  guide passages that quoted the old one (`function-execution.md`, `rest-automation.md`) quote the new. The
  distributed-cache interop report keeps the text its runs recorded.
- **A test race closed, met in this increment's verification.** `edge_relay_spans_are_connected` in
  `crates/platform-core/tests/event_over_http_stream.rs` was the one test of its file without the suite guard, so
  the pool-drain test (`server_pool_exhaustion_answers_503`) could empty the reply lanes under it: one workspace run
  answered 503 where 200 was due, and the binary alone passed five times of five. The test takes the guard now. No
  engine code changed.

## Increment 218 — `redis.timeout.ms` is the one deadline of a Redis command: the `redis` crate's own timeouts are set from it (2026-11-27)

Found from a red `rust` run on `main` (the merge of #426): `redis-connection`'s
`idempotent_command_heals_across_a_bounce_with_one_retry` failed with 408 `Redis request timed out - timed out` about
504 ms after its binary started. #426 does not touch that crate, the pull request's run on the same tree had passed,
and the test did not fail in 1160 local runs under load. The text is the `redis` crate's, not this engine's own
deadline.

- **The cause.** `redis` 1.5.0 times a response out after 500 ms and a connection attempt after one second unless
  told otherwise, and neither `mercury-redis-connection` nor `mercury-minigraph-state-redis` told it: both built
  their connections with `get_connection_manager()` and `get_multiplexed_async_connection()`. So a reply slower
  than 500 ms failed whatever `redis.timeout.ms` said (5000 by default). A probe through a relay that holds replies
  back, the configured timeout at 5000 ms: a 300 ms delay answered after 303 ms, and 700 ms and 2000 ms delays failed
  after 502 and 501 ms. The Java engine gives the setting to Lettuce as the command timeout
  (`RedisURI.withTimeout`), in the foundation and in the state store alike. On the runner the test's `GET` once
  waited past 500 ms; why it did is not established.
- **The change.** `RedisConfig::connection_config` and `manager_config` carry the configured timeout as the
  crate's response and connection timeout, and every connection is built with one of them: `connect_standalone`,
  `connect_once`, the cluster probe, `RedisConfig::manager`; the cluster client takes both through its builder; the
  state store sets them on its own manager. Two timers now cover one command, so a timeout the crate reports is
  the same failure as this engine's own deadline: `attempt` returns `CommandError::TimedOut`, the connect wrapper
  `ConnectError::TimedOut`, the state store its `Redis request timed out after N ms`. A timeout is still no
  lifecycle signal. Pub/Sub connections are built without the crate's response timeout and are unchanged.
- **Tests.** The test double's `BounceProxy` gains `delay_replies`. `redis-connection/tests/configured_timeout.rs`:
  a slow reply within the configured timeout is answered (the managed connection, the single one, and a manager
  used directly), and a reply beyond it is a 408 at that time in this engine's words. The state store's contract
  test reaches its double through the relay and gains a thirteenth step. All five failed before the change, at
  500 ms.
- **Not changed.** The guides already call `redis.timeout.ms` the command timeout; the bounce test is as it was.

## Increment 219 — A Redis command without an answer in time reads `Redis request timed out after N ms`, whichever timer reports it (2026-11-27)

The maintainer's request once Increment 218 had merged: the text `Redis request timed out - timed out`, seen in the
red run behind that increment, does not read right and should name the timeout in milliseconds. His ruling on the
wording, with the Java engine's text beside it (Lettuce's `Command timed out after N second(s)`): `after N ms`, for
consistency; the unit differs with the client library, and that difference is fine.

- **Where the text came from.** `classify_command_error` appended the `redis` crate's error to this engine's
  words, and the crate's timeout says only `timed out`. Increment 218 took that path out of `RedisBackend`'s own
  commands, where `attempt` returns `CommandError::TimedOut` for the crate's timeout, but the function is public:
  a consumer that issues its own commands on the manager and classifies the error still got the doubled text. The
  same failure had two more wordings: `Redis request timed out after 5000ms`, without a space, from
  `command_timeout` and from the state store, and `Redis command timed out after 5000 ms` from `CommandError`'s
  `Display`.
- **The change.** One text, built in one place in the foundation: `Redis request timed out after N ms`, N being the
  timeout the command ran under, in milliseconds. `command_timeout` builds it, `CommandError`'s `Display` uses it,
  and `classify_command_error` returns `command_timeout` for the crate's timeout, so the text is the same whichever
  of the two timers answers. The crate's error does not carry its deadline, where Lettuce's message does, so
  `classify_command_error` and `CommandError::classify` take it as a second argument, and `RedisBackend` passes its
  own. The state store does not depend on the foundation and writes the same words for its 500.
- **Tests.** `the_crates_own_timeout_is_classified_in_the_same_words` in `configured_timeout.rs`: a manager used
  directly, so only the crate's timer runs; the error is the crate's `timed out` after the configured 1200 ms and
  classifies as 408 `Redis request timed out after 1200 ms`, where it read `Redis request timed out - timed out`.
  The deadline test of that file and the classification test in `backend.rs` assert the text, the latter for the
  raw failure displayed and classified as well. The state store's contract test gains a fourteenth step: a reply
  held back beyond the configured 5000 ms is 500 `Redis request timed out after 5000 ms`, whichever of the store's
  two timers answers; the suite takes about five seconds longer for it. Each failed before the change on the old
  text.
- **Not changed.** The statuses: 408, and 500 from the state store. `connect timed out after N ms` for a connection
  that is not established in time. The sync-over-async store's own 500, `Redis command timed out`. The Java
  engine's text. The distributed-cache guide names both engines' texts; the interop report keeps the texts its
  runs recorded.

## Increment 220 — A text value in a `graph.math` number expression is one number, never more expression (2026-11-27)

The twin of the Java engine's mercury-composable #683, which answered a field report: a `DECIMAL` statement that read
a date given as ISO text computed it as arithmetic, with no error. This engine rendered a text value the same way,
by reading (`skills.rs` `decimal` called `substitute_var_if_any_logical` with `logical` false, and `compute` chose it
from the operators of the statement).

- **The defect.** A `{selector}` is rendered into the statement before it is parsed. In a number expression - a
  `DECIMAL`, or a `COMPUTE` or `IF` without a comparison or boolean operator - a text value was inserted as written,
  so the evaluator parsed it as more expression: `2025-07-15` gave `2003`, `2*3` gave `6`, `max(1,2)` gave `2`, and
  inside a `DECIMAL` ternary test a later date compared as the earlier one. `compute` also chose between a boolean
  and a number from the rendered text, so a value carrying `>` made the statement a boolean.
- **The change.** `crates/knowledge-graph/src/math/expression_source.rs`, the port of the Java `ExpressionSource`:
  each value is checked where it lands. Inside a string literal the author wrote it is that literal's text, escaped;
  next to a `.` a text value is a name or digits; elsewhere a number or a boolean is itself, a text value is a
  string literal in a boolean expression, and in a number expression it is the one number it spells or the
  statement fails naming the selector, without the value. `true`, `false` and `null` as text keep their reading.
  `compute`, `decimal`, `condition` and the `IF` of `evaluate` render through it; `compute` decides its kind from
  the statement as written. `render_inexact_numbers` is gone: a float's plain decimal text is the renderer's
  `Kind::Decimal`. `substitute_var_if_any` stays for `RESET`, `DELAY`, jump targets and mapping sources.
- **Parity.** The two refusals carry the Java engine's words. The number test is hand-written where Java uses a
  regular expression: an optional sign, digits with an optional fraction or a fraction alone, an optional exponent,
  at most 1000 characters after trimming. Segments are found as this engine has always found them, the first `}`
  after a `{`.
- **Tests.** Eleven unit tests in the module, the cases of the Java `ExpressionSourceTest` one for one.
  `text_value_statements_match_java_semantics` in `graph_runtime.rs`, the cases of the Java
  `TextValueStatementTest`, over its five fixtures `unit-test-text-value-*` copied byte for byte; `compiler.rs`
  counts 102 graphs. Against the unchanged `skills.rs` the runtime test failed at its first refusal, a 200 where a
  400 was due.
- **Pages.** The skills reference's two passages are the Java page's; the command catalog's `inputs`; three claims
  in the registry, pinned to the runtime test; the `graph-math` help page and the Playground bundle by
  `npm run release:rust` from the Java repository's webapp (chunk `index-CHGht2_6`). CHANGELOG Unreleased Fixed 6
  with its upgrade note.
- **Not changed.** A mapping source still takes a value as written, by design (dynamic keys). The evaluators and
  the shared decimal vectors.

## Increment 221 — A `COMPUTE` with a ternary computes its branch's value, as a `DECIMAL` does (2026-11-27)

The twin of the Java engine's mercury-composable #686. The maintainer asked, for consistency, that `COMPUTE` handle
the ternary operator as `DECIMAL` does, after a probe of the two evaluators showed what each stored.

- **The behaviour before.** `compute` in `skills.rs` chose a boolean or a number from the operators in the
  statement's text. A statement with a comparison was a boolean statement whatever else it held, so a number a
  ternary picked was read as its truth: `2 > 3 ? 100 : 50` stored `true`, where `DECIMAL` stored `50`.
- **The change.** `expression_source::has_ternary`: a question mark outside a string literal the author wrote.
  `compute` is a boolean statement only when it carries a comparison or boolean operator and no ternary; with a
  ternary it renders as a number expression and evaluates with `eval_number`, so the result is the branch's value,
  a text value must spell one number or be written inside quotes, and a boolean result fails by name.
  `decimal`, `condition` and the `IF` are unchanged.
- **Tests.** `compute_ternary_matches_java_semantics` in `graph_runtime.rs`, the cases of the Java
  `ComputeTernaryTest`, over its three fixtures `unit-test-compute-ternary*` copied byte for byte; `compiler.rs`
  counts 105 graphs; a unit test of `has_ternary` with the Java test's cases. Against the unchanged `skills.rs` the
  runtime test failed at its first assertion, `true` where `100.0` was due.
- **Pages.** The skills reference's four passages, the command reference's `COMPUTE` entry, the command catalog,
  the AI agent guide's checklist item and one claim, each the Java repository's text; the `graph-math` help page
  and the Playground bundle by `npm run release:rust` from the Java repository's branch of #686. CHANGELOG
  Unreleased Fixed 7 with its upgrade note.

## Increment 222 — A flag of a `rest.yaml` entry is on for the text `true`, as the Java engine reads it (2026-11-29)

The maintainer's ruling for this engine: follow the Java engine, the reference implementation, so that
`tracing: "true"` is read as true. The two language packs now read the text the same way in their REST automation.

- **The behaviour before.** `parse_route` in `routing.rs` turned `tracing` and `stream` on only for the YAML
  boolean, `ConfigValue::Bool(true)`. A quoted value is `ConfigValue::Text` and left the flag off, without an error.
  So did a reference: `ConfigReader` resolves `${...}` when the file is loaded, and what a reference resolves to is
  always text, so `tracing: ${TRACING:true}` stayed off whatever supplied the value - its default, an environment
  variable or a configuration key. The Java `RoutingEntry.loadRestEntry` reads each flag with `getProperty`, which
  is `String.valueOf` of the resolved value, and turns it on for `"true".equalsIgnoreCase`.
- **The change.** `parse_flag`, one helper next to `parse_route`: the value rendered as text by
  `to_display_string`, this engine's `String.valueOf`, compared with `true` ignoring ASCII letter case. A flag is on
  for the boolean `true` and for the text `true` in any letter case, and off for everything else, a missing key
  included - without an error, without a warning and without trimming, as in Java. `tracing` and `stream` both read
  through it. No value is refused: the language packs refuse one that is neither `true` nor `false`, and the ruling
  for an engine is the Java behaviour.
- **Measured against the Java engine.** A probe, not kept: one `rest.yaml` of thirty entries read by the Java
  engine's own `ConfigReader`, the two lines of `loadRestEntry` applied to each value, and by this engine's
  `ConfigReader` and `RoutingTable`, on the same base configuration and environment. Before the change the flags of
  eleven entries differed: the three quoted forms, five references (a default in two letter cases, an environment
  variable, a configuration key holding text and one holding a boolean) and three unquoted words. After it the
  eight are on in both engines and the three unquoted words remain (*Not changed*).
- **Tests.** Four unit tests in `routing.rs`, each value written once for `tracing` and once for `stream`, the
  flag that is not written asserted off: `flag_is_on_for_the_boolean_true`,
  `flag_is_on_for_the_text_true_in_any_letter_case`, `flag_is_off_for_any_other_value` (the text `false`, `yes`,
  `on` and `1`, the number 1, `" true "`, an empty text, no value, a list) and
  `flag_reads_the_text_a_reference_resolves_to` (a default of `true` in two letter cases and of `false`, a
  reference without a value, a configuration key set the way a runtime argument sets one). Against the unchanged
  two lines the second and the fourth failed, at `"true"` and at `${REST_FLAG_NOT_SET:true}`, both flags off.
- **Pages.** One sentence in the REST automation guide, under `tracing`. CHANGELOG Unreleased Fixed 8 with its
  upgrade note.
- **Not changed.** `upload` and `trust_all_cert`, the other two flags the Java `RoutingEntry` reads: this engine
  reads neither, because multipart upload and the HTTP relay are not ported. The YAML reader: an unquoted `yes`,
  `on` or `On` is the boolean `true` to the Java engine's reader (SnakeYAML, YAML 1.1) and text to this engine's,
  so a flag written that way is on there and off here, as before. The maintainer ruled on it: `yes` and `no`,
  `on` and `off`, as a boolean are not documented as supported, the Java engine's reader is just more relaxed,
  and this engine keeps reading them as text, so such a flag stays off.

## Increment 223 — The Playground bundle ships the license notices of the packages compiled into it (2026-11-30)

The twin of the Java change (mercury-composable #693), on the maintainer's word. A review of the Java library
poms' license statements found that the Playground bundle, which both engines serve, carried other parties' code
without their notices.

- **The gap.** The bundle under `crates/knowledge-graph/resources/public/assets/` compiles in 92 npm packages: 81
  under the MIT license, 10 under the ISC license and 1 under the BSD 3-Clause license. Each of those licenses
  asks for its copyright and permission notice to accompany every copy. The minified chunks hold neither word,
  and this repository ignores the source maps, the one place where the bundle names its packages.
- **The change.** The webapp in the Java repository sets Vite's `build.license`, so its build writes
  `assets/THIRD-PARTY-LICENSES.md`: one entry per package compiled into the bundle, with its name, its version,
  its license and the license text. `deploy.js` copies `dist/assets` whole, so `npm run release:rust` brought the
  file here beside the chunks. It is the file of the Java repository byte for byte, and no chunk, no page and no
  help page changed.
- **The test.** `the_bundle_ships_its_license_notices` in `tests/home_page.rs`: the file resolves beside the
  bundle and carries the entries of `react`, `react-dom` and `@xyflow/react`. Without the file it fails and names
  the release to run. That every package a source map names has its entry is checked in the Java repository
  (`BundleNoticesTest`), where the maps are tracked.
- **Pages.** The README's license section credits the bundled packages and the browser-tab icon. CHANGELOG
  Unreleased Fixed 9 with its upgrade note.
- **Not changed.** The engine's code: the file is static content like the chunks beside it, and `cargo package`
  lists it with the crate's other resources.

## Increment 224 — The Playground bundle is rebuilt with React Router 8.5.1 (2026-12-01)

The twin of the Java change (mercury-composable #698), on the maintainer's word, before the 4.12.31 release.

- **The advisories.** On 2026-12-01 three advisories reached the Playground webapp in the Java repository, whose
  lock file held React Router 8.3.0: GHSA-2rq8-3rm6-2w8f and GHSA-qhgm-jj2j-75wj, both high, and
  GHSA-mjj8-rxh9-q8f5, medium. 8.3.0 is in the range of all three and 8.5.1 in none. This repository has no lock
  file for the webapp, so nothing was reported here; it deploys the bundle that webapp builds.
- **What the Playground uses.** The client-side router alone: `BrowserRouter`, `Routes`, `Route`, `Navigate`,
  `NavLink` and `useNavigate`. It defines no loader, fetches no route data and renders nothing on a server, and
  the three advisories are in the router's server rendering and in its decoding of framework data.
- **The change.** `npm run release:rust` in the Java webapp deployed its rebuild. `vendor-router-BRQpAp43.js`
  and `index-OrligtV6.js` replace `vendor-router-0kPM4fIl.js` and `index-BuIypsdy.js`, `template/playground.html`
  names them, and `THIRD-PARTY-LICENSES.md` names `react-router - 8.5.1`. Every other asset is unchanged, and so
  are the 45 help pages. The eleven asset files and the entry page equal the Java repository's byte for byte. The
  router's new dependency, `@remix-run/route-pattern`, is not compiled into the bundle, so the notices stay at 92
  packages.
- **Verification.** In the Java repository: the webapp's 504 tests, the engine module's 340 tests, and the
  previous and the rebuilt bundle side by side in a Chromium browser - the two routes, the Tools menu's links and
  their active state, back and forward, the fallback for an unknown route and *Send to JSON-Path* - with the same
  result at every step. Here: the tests of `mercury-knowledge-graph`, which serve the entry page and read the
  notices.
- **Pages.** CHANGELOG Unreleased Security 3.
- **Not changed.** The engine's code.

## Increment 225 — The Playground example tells a person about a wait, and `plan-assistant` asks the owner (2026-12-01)

The twin of the Java example's change (mercury-composable #654 and #657), on the maintainer's word, inside the
4.12.31 release: a milestone release, so the two Playground examples ship the same graphs.

- **The lag.** Increment 205 took the Java example's five agent graphs as they stood on 2026-11-18. A day later the
  Java `order-assistant` gained the hold path of RFC-0014, and the Java example a sixth graph, `plan-assistant`.
  The 4.12.31 preparation found this example one model behind and one graph short.
- **The models.** `order-assistant.json` and `plan-assistant.json` are the Java example's files, copied and not
  edited; with them the seven JSON models of `resources/graph/` equal the Java example's byte for byte.
  `graphs.yaml` lists `plan-assistant`, and the peer map gains `person.ask` (`ask.peer.host`, `ask.peer.port`,
  default 8091, the port of both packs' `extensions/ask-person`).
- **What the hold path does.** On an approval the graph calls `person.ask` (`notify`) before the `advise`
  checkpoint, with the graph's name and description, the correlation id, the turn, the waiting calls and the
  suspension's `ttl`; the advice carries the `link`, `expires_at` and what was `delivered`. Only a fresh approval
  notifies: a re-advice re-stages the advice. The resume node's fresh path has a `gate`: a request with decisions,
  or with a turn, and nothing waiting is answered `nothing-waiting` with HTTP 410 and never starts a conversation.
  A decided run sends an advice before the loop reruns (`acknowledge`) and the outcome after it (`report-answer`,
  `report-stop`); a decision the loop refuses tells the person again with the reason (`notify-again`). Each call
  has its handler (`notify-failed`, `ack-failed`, `report-failed`), so a pack that is down never fails the hold or
  the decided run. `plan-assistant` is the question shape on the same path: one catalog row, `ask_owner`, marked
  `ask: true` with no route, `kind: question`, and the owner's answer as the call's result.
- **The engine.** No change. The loop has held a row marked `ask: true` since Increment 198, `graph.task` has sent
  the graph's id and the node's name since Increment 204, and the gate compiles both models as they are.
- **The tests.** `tests/common/agent_doubles.rs` gains the stand-in for `person.ask`, the twin of the Java
  `MockAskPerson` (the message checked, recorded with the task node's graph context, a ticket, the link and the
  expiry for a wait, `delivered` alone for an advice, a switch that makes it answer 503), and the planning
  assistant's script. `tests/agent_graphs.rs` gains the hold-path cases of the Java `OrderAssistantTest` and the
  scenario of `PlanAssistantTest`; the negative control, the same run without the stand-in, stops at the first
  call with `task 'person.ask' does not exist`, the refusal both engines give for a route that is neither local nor
  mapped. `tests/ask_person_unreachable.rs` is this repository's own: `person.ask` is mapped to a peer where
  nothing listens, so the engine itself fails to reach it, and for both graphs the hold stands, the decided run
  goes into the loop and ends with its staged answer - the three handlers, of which the Java tests reach the first.
- **Driven live.** On 2026-12-01, on the maintainer's word, before the release: the seven AI graphs of the example
  on the Java engine and on this engine, each through the Python pack and through the Node.js pack on Claude Haiku
  4.5, with the packs' own applications on the person's side - the resume link and its page, `POST /ask/reply`, the
  agent-question app's click and its React UI in a browser (`docs/test-reports/release-4-12-31-live-drive.md`).
  Every scenario passed on both engines, and the two controls - `llm.chat` and `person.ask` mapped to a peer that
  is not running - gave the same status and the same shape on both. Six readings, none of them in an engine; the
  one an installation may meet is a pack's `stream: true` entry sending its response head with its first chunk.
- **Pages.** The example's README and its graph README (the hold path, the `plan-assistant` section, the pack's
  command, the link to the *Ask a Person* guide); the drive's report and its entry in the site's navigation;
  CHANGELOG 4.12.31 Added 2 and the release's introduction, which no longer names a part that is not here.

## Increment 226 — The tutorial mock logs whether an `Authorization` header arrived, never its value (2026-12-01)

The twin of the Java change (mercury-composable #702), on the maintainer's ruling: after the 4.12.31 tag.

- **The line.** `mock.account.details` (`crates/knowledge-graph/src/mock.rs`, the twin of the Java engine's
  `AccountDetails`, registered with `app.env=dev` only) is the mock behind tutorial 6's data provider. It logged
  `Got request parameters ... and Authorization='...'` at INFO, with the header's value.
- **Why it matters.** The shipped tutorial sends no `Authorization` header, but its help page tells an installation
  to insert one in a pre-processing step of the API fetcher. A developer who tried that against the mock wrote the
  token into the application log.
- **How it was found.** On 2026-12-01 a test script of the release's live drive echoed a throwaway credential, and
  the maintainer asked whether the echo was in the engine. It was not; a search of both engines' sources for a log
  or error text that carries a credential found this one line.
- **The change.** The line reads `Got request parameters ... - Authorization header present`, or `absent`. The
  mock's answers are unchanged.
- **Pages.** CHANGELOG Unreleased Security 1. No help page, guide or test quotes the old line, so the Playground
  bundle is not involved.
- **Not changed.** The API fetcher's `log-request-headers` feature, which copies a request's headers into the
  graph's state under the node's name: it is the feature's purpose, and the tutorial presents it as a template.

## Increment 227 — The request-header log of the API fetcher shows an `Authorization` header as `***` (2026-12-01)

The twin of the Java change (mercury-composable #703), on the maintainer's ruling of the same day: Increment 226
left this feature as it was and put the question.

- **The feature.** `log-request-headers` (`crates/knowledge-graph/src/features.rs`, the twin of the Java engine's
  `LogRequestHeaders`) is one of the two built-in fetch features. It runs before a provider's call and copies the
  request's headers into the fetcher node's `header.request` section of the graph's state.
- **Why it matters.** Its purpose, in the maintainer's words, is to show that the auth feature inserted the
  `Authorization` header. Declared after such a feature - tutorial 6 lists it after the `oauth2-bearer`
  placeholder, which an installation implements to insert its bearer token - it copied the token as well, and any
  later node can read the section. The negative control shows it: against the feature as it was, the mapper node of
  the test graph returned `Bearer fetcher` in the graph's response.
- **The ruling.** A switch in the application's configuration was considered and set aside: a call that needs the
  token gets it where the fetcher does, from the auth feature on its own provider, so no case needs the value in
  the state. Leaving the header out was set aside too, because the log would no longer show that the header was
  inserted. The log keeps the header's name and saves `***` as its value.
- **The change.** The name is compared without regard to case, and the entry keeps the name as the auth feature
  wrote it (`Authorization: ***`). The request is sent unchanged, every other header is logged as before, and a
  request without the header gets no entry for it.
- **The principle, in the maintainer's words.** "Saving credentials in a state machine is not the issue but
  leaking it in application log is. This patch is a best effort to avoid this." The application's developer, a
  person or an AI assistant, handles a credential by design, and the pages give the facts for that decision. One of
  them was read from the code for this increment: for each call the fetcher logs the method and the target URL at
  INFO and annotates the trace with it, and the URL carries the path and the query string - so a credential in a
  `query.` or `path_parameter.` target is written to the log and to the trace record, and one in a `header.` target
  is not. The Java engine's HTTP client also writes every request and response in full at DEBUG; this engine's has
  no such line.
- **The tests.** Three unit tests in `features.rs`: the three spellings of the name, a request without the header,
  no request. In `tests/graph_runtime.rs` the `rust-auth` graph gains a mapper node that copies the section to the
  output, and the scenario checks that the provider received `Bearer fetcher` while the section holds `***` and no
  entry holds the token. The masking test and the scenario failed against the feature as it was.
- **Pages.** *Credentials - security by design*, a new part of the skills reference's API fetcher section; one
  item of the AI agent guide's checklist; the command reference, in three places, and its catalog
  `minigraph-commands.json`; the `#[fetch_feature]` notes of the macros reference; the help pages of the API
  fetcher, the data dictionary and tutorial 6, mirrored from the Java repository with the rebuilt bundle (one chunk
  and the entry page, the chunk differing from the one before this increment by the help text alone); one claim in
  the registry, pinned to the unit test (69 claims); CHANGELOG Unreleased Security 2.
- **Not changed.** `log-response-headers`, which copies the headers of a provider's answer. The rule covers the
  `Authorization` header alone: a credential that an installation's feature puts into another header is copied as
  before.

## Increment 228 — A synchronous `graph.extension` target outlives the node that waits for it (2026-12-01)

The twin of the Java change (mercury-composable #705), on the maintainer's rule: "the flow timeout value needs to
be larger than the individual task timeout."

- **What failed.** The Java engine's CI on `main` failed once in `ForEachFailureTest`: a `for_each` element that
  does not answer within the node's 2-second deadline came back as `Flow timeout for 2000 ms` where the test
  expected `Timeout for 2000 ms`. The commit under test changed memory files only, and the same tree had passed
  minutes before.
- **Why.** `graph.extension` gave the target's flow the deadline it waited for the answer itself (`build_forward`
  with `Some(ttl)`, then a wait of `ttl`). The node's wait starts a few milliseconds before the target's flow, so
  it usually expired first; under load the target's flow expired and answered before the node's timer ran. Both
  outcomes were a `408`; the message depended on scheduling. This engine had the same two equal timers, and its
  twin test asserts the same message.
- **The change.** `TARGET_MARGIN_MS`, one second, in `crates/knowledge-graph/src/extension.rs`: the forward of a
  single call and of each `for_each` element carries the node's deadline plus the margin, and the node still waits
  for its own deadline. The node's wait always expires first; the target's run ends by its own timeout a second
  later and its late answer is dropped. The asynchronous path is unchanged: there the node does not wait, and the
  background wait is already the target's TTL plus its own margin.
- **The tests.** Two test graphs, the Java engine's files unchanged: `unit-test-ttl-sub` answers with the
  `model.ttl` its flow runs under, and `unit-test-ttl-extension` calls it from a single node and from a `for_each`
  node, each with `ttl=2s`. `a_synchronous_target_outlives_the_node_that_waits_for_it` in `tests/graph_runtime.rs`
  expects `3000` three times; against the engine as it was it read `2000`. The fan-out's timeout scenario still
  expects `Timeout for 2000 ms`, and no longer by the luck of a few milliseconds. `tests/compiler.rs` counts 107
  graphs of the test manifest, two more.
- **Pages.** One sentence in the skills reference's `graph.extension` section, pinned in the claims registry (70
  claims); CHANGELOG Unreleased Fixed 1. No help page states the target's deadline for a synchronous call, so the
  Playground bundle is not involved.
- **Not changed.** The API fetcher stamps the node's deadline as `x-ttl`, and another Mercury application's ingress
  takes it as its own timeout: the same two equal timers across the network, with the transit time between them.

## Increment 229 — pin-project-lite 0.2.19, since its author yanked the locked 0.2.17 (2026-12-02)

The maintainer's `cargo publish` of 4.12.32 printed `package pin-project-lite v0.2.17 in Cargo.lock is yanked`, and
they stopped it to have the warning analysed.

- **What happened upstream.** `pin-project-lite` 0.2.19 was released on 2026-12-02 at 16:29 UTC, and within two
  minutes its author yanked the twelve versions from 0.2.7 to 0.2.18. 0.2.19 corrects the macro's parser, which
  accepted four forms that it should have rejected: `project_replace` together with `PinnedDrop`, a handwritten
  `Drop` beside a `PinnedDrop` impl that a `cfg` disables, a `PinnedDrop` impl for another type, and a trait name
  other than `Unpin` in `#[project(!Unpin)]`. The first lets a type break the drop guarantee of pinned data. No
  advisory named the yanked versions that day (GitHub's and RustSec's databases).
- **What it touches.** The lockfile has held 0.2.17 since 2026-07-15, so every release up to 4.12.32 has it; the
  publish of 4.12.31, a day before the yank, saw no warning. No crate of the workspace uses the macro. Eleven
  third-party crates of the lockfile depend on it - `async-lock`, `combine`, `event-listener`,
  `event-listener-strategy`, `futures-util`, `http-body-util`, `hyper`, `hyper-util`, `redis`, `tokio` and
  `tokio-util` - and none of them uses a form that 0.2.19 rejects, since the workspace builds against it.
- **The release.** A yank stops new resolutions and nothing else, and the warning is not an error. The thirteen
  crates of 4.12.32 were published as tagged, each equal, checksum for checksum, to the crate packaged from the
  tag. They do not name the library: an application that depends on them resolves it itself and never reads the
  lockfile inside a crate.
- **The change.** `cargo update -p pin-project-lite --precise 0.2.19` moved that one crate, version and checksum
  alone; no other edge re-resolved. No source changes. 0.2.19 declares the same minimum Rust version (1.37) and
  has, as before, no build script and no dependency outside its own tests. Its one compiled file was read against
  0.2.17's before the first build: the change is in the checks that the macro makes at compile time. CHANGELOG
  Unreleased, `Security` item 1.
- **Where the warning was to be read before the publish.** The `audit` job reports a yanked crate as a warning
  and does not fail on it: on the release's pull request it was green with one annotation, `1 warnings found!`,
  where the pull request before it had none. The release's own gates ran offline, against a registry index older
  than the yank. `cargo package --locked --no-verify` for the published crates, run online, prints the warning in
  five seconds without building or uploading anything, and prints none against the new lockfile.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked --offline -- -D warnings` and
`cargo test --workspace --locked --offline` against the new lockfile; the thirteen published crates packaged and
verified offline; the online packaging run; and the CI `audit` job on the pull request.

## Increment 230 — `mask_url`: one rule for a URL the engine writes to a log line or a trace annotation (2026-12-04)

The twin of the Java engine's `Utility.maskUrl` of the same day, and the first work package of RFC-0019 in
mercury-composable, whose design spec is that repository's `draft-design-specs/log-credentials-and-pii-masking.md`
(section 3.2). The maintainer ruled on 2026-12-04 that a URL which an engine writes masks a user id and password and
leaves its query string out. This increment adds the function and its vectors; no line of the engine passes through
it yet.

- **The rule.** When the text holds `://`, its authority is what follows the first `://`, up to the first `/`, `?`
  or `#`, or the end of the text; when the authority holds an `@`, the part of the authority before its last `@` is
  written as `***`. Then the text is cut at its first `?` or `#`. It works on the text and not through a URI parser,
  so a `redis://`, `mongodb://` or `jdbc:` URL is read as an `https://` one is.
- **The function.** `platform_core::util::mask_url(&str) -> String`, public, so that an application can use it for
  a connection URL in a line of its own.
- **The vectors.** `crates/platform-core/tests/resources/mask-url-vectors.json`, 35 vectors, byte-identical with the
  Java engine's `system/platform-core/src/test/resources/` copy and read by `tests/mask_url_vectors.rs`. Twenty-four
  change their text and eleven are written as they are, so a function that returns its input and one that masks
  everything both fail the file. Every credential in it is a placeholder word.
- **The declared limits,** held by seven of the vectors so that every runtime writes them the same way: a password
  with an unencoded `/`, `?` or `#` ends the authority early, as RFC 3986 reads it; a text without `://` - a
  network-path reference, the Oracle thin form of a JDBC URL, a connection string of `key=value;` pairs - has no
  authority for the rule. A path is written as it is.
- **Test first.** The test ran against a function that returned its input and failed on the twenty-four vectors
  that change, then passed against the rule.

Gates: `cargo fmt --all --check`, `cargo clippy -p mercury-platform-core --all-targets --locked --offline -- -D
warnings` and `cargo test -p mercury-platform-core --locked --offline`.

## Increment 231 — the trace path without a query string, and `mask_url` at the sites that write a URL (2026-12-04)

The twin of the Java engine's change of the same day, and the second work package of RFC-0019 in
mercury-composable (its design spec, sections 3.1 and 3.3). The maintainer ruled on 2026-12-04 that the trace path
of an inbound request is the method and the URI path, and that a URL which an engine writes masks a user id and
password and leaves its query string out.

- **The trace path.** `automation/server.rs` built it as the method, the path and the query string, following the
  Java rule of Increment 56. It is now the method and the path. A fragment does not reach that line: the parser of
  the request line drops it. The request is not changed, so a function reads its query parameters as before. What
  follows without a further change: the `path` of every trace record of the request, `my_trace_path`, `trace_path`
  in the log context, the exported `path` span attribute and the audit store's column.
- **The sites that write a URL,** each through `platform_core::util::mask_url`:
    - the HTTP client's `destination` annotation (`automation/http_client.rs`), which was cut at the last `?` and
      kept a fragment;
    - an Event-over-HTTP target (`automation/event_api.rs`): the line at start-up, the line for an invalid entry,
      the lines on a failure, and the text of the refusal for an endpoint without `://`;
    - the API fetcher's INFO line and its `url` annotation, for a single call and for `for_each`
      (`knowledge-graph`: `fetcher.rs`); the `for_each` line now names the host, as the single-call line does;
    - the `server.url` annotation of `graph.task` and of the state skills, through
      `TaskServer::written_endpoint` (`knowledge-graph`: `task_server.rs`, `skills.rs`, `suspend.rs`);
    - the Schema Registry URL in the schema codec's line (`minimalist-kafka`: `schema/mod.rs`), where the client
      takes its basic credentials from the URL by default;
    - the OTLP endpoint in the forwarder's line (`opentelemetry-forwarder`: `lib.rs`).
- **The lines a Playground session writes when it opens** (`knowledge-graph`: `ws_ui.rs`) leave the query string
  out; the path and the URL's last segment stay.
- **A further declared limit of the rule,** with its vector: the rule reads one URL, so a text that holds a list of
  URLs is split by its caller. `mask-url-vectors.json` now holds 36 vectors, eight of them the declared limits, and
  is byte-identical with the Java engine's copy.
- **Not covered, and found by a test of this increment:** the HTTP client cannot reach a host that is written with
  a user id and a password, and the error text of that failure names them. That text follows the masked target in
  an Event-over-HTTP failure line, and it is the body of the client's answer. The Java client behaves alike. A
  refusal before the call, by a text that names the fault, is proposed for the refusals' work package of RFC-0019.
- **Test first.** Each test failed against the code as it was: the edge test that held the query string in three
  assertions (`tests/rest_automation.rs`), a unit test for the `destination` text, the declarative
  Event-over-HTTP test with a capturing logger and a target that holds a user id, a password and a query string,
  unit tests for the fetcher's text, the task server's text and the open line, and two tests with a capturing
  logger for the schema codec's line and the forwarder's line.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked --offline -- -D warnings`, and
`cargo test --locked --offline` for `mercury-platform-core`, `mercury-knowledge-graph`, `mercury-minimalist-kafka`
and `mercury-opentelemetry-forwarder`.

## Increment 232 — the HTTP client's answer carries its annotations (2026-12-04)

The twin of the Java engine's fix of the same day, found at the build of Increment 231. The maintainer asked for the
Java flaw to be fixed and for this engine to be checked for it.

- **The flaw.** `async.http.request` is an event interceptor: it answers its caller itself, so the worker's reply
  path, which attaches the annotations of an execution to the answer that a function returns, never ran for it. The
  record of a request-response call is written by the caller from the answer (`PostOffice::record_rpc_trace`), so
  that record held no `destination` annotation. It exists where an application has taken the client off
  `skip.rpc.tracing`, whose default lists it.
- **What this engine already had.** The span: `PostOffice::send` stamps the sender's span while the worker's bracket
  is open, and the client answers inside it. A function that the client answers through a reply route was therefore
  already the child of the client's span, and the record of a request-response call already held `span_id`. The Java
  client answers after its worker has returned and lacked both.
- **The fix.** `TraceState::reply_annotations` says in one place what a reply carries - the annotations of the
  execution, none for a zero-traced hop - and the worker (`platform.rs`) and the client's own answer
  (`automation/http_client.rs`) both use it. The client's answer carries them for a response and for a failure.
- **Not changed.** The progressive relays of the client answer through a reply route only, where the client's
  worker writes the record itself. `skip.rpc.tracing` keeps its default, so no record is added.
- **Test first.** `tests/http_client_trace_record.rs`, a test binary of its own that sets `skip.rpc.tracing` to a
  route that does not exist: a request-response call that succeeds and one whose connection is refused each failed
  on the missing annotation against the code as it was; the third test, the lineage of a reply route, passed
  before and after and holds what this engine already did.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked --offline -- -D warnings`, and
`cargo test --locked --offline` for `mercury-platform-core`, `mercury-event-script` and `mercury-knowledge-graph`.

## Increment 233 — the HTTP client's answer says how long the call took (2026-12-04)

The twin of the Java engine's fix of the same day. The maintainer ruled that `exec_time` of the HTTP client is the
time from the request the client received to the answer it had, for a request-response call and for a call with a
reply route: the DevSecOps team relies on execution time for performance reporting.

- **Measured first,** against a peer that answers after 300 ms: the record of a request-response call held no
  `exec_time` beside `round_trip=304`, and the record of a call with a reply route held `exec_time=303.5`. The Java
  engine showed `0.0` and `0.139`.
- **The request-response call.** The client answers its caller itself and set no execution time on that answer;
  the worker's reply path, which sets it on the answer that a function returns, never ran for it. The answer now
  carries the time since the request arrived (`automation/http_client.rs`). A relayed envelope keeps the execution
  time of the function that wrote it.
- **The call with a reply route** needed no change: the client's worker awaits the exchange, so the record it writes
  holds the exchange's time; for a progressive stream the handler returns once the relay is running, so the record
  holds the time until the stream's head. The Java client now writes its record at the same moments.
- **The guide** says what `exec_time` means for the client (`docs/guides/observability.md`).
- **Test first.** `tests/http_client_trace_record.rs` gains a peer that answers after a delay and two tests: the
  request-response test failed against the code as it was (`exec_time()` of the answer was `None`), and the
  reply-route test passed before and after and holds what this engine already did.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked --offline -- -D warnings`, and
`cargo test --locked --offline` for `mercury-platform-core`, `mercury-event-script` and `mercury-knowledge-graph`.

## Increment 234 — the header rule of the fetcher's two header logs, and `fetcher.mask.extra.headers` (2026-12-04)

The third work package of RFC-0019 (mercury-composable), built with the Java engine's twin of the same day. The
maintainer's ruling: the header logs always mask `Authorization`, `Proxy-Authorization`, `Cookie` and `Set-Cookie`,
an installation adds names with one parameter, and no parameter takes one of the four out ("The default headers are
the base").

- **As it was.** `log-request-headers` saved `***` in place of the value of an `Authorization` header and every
  other request header as it was (Increment 227). `log-response-headers` saved every response header as it was, a
  cookie that a provider sets among them. Both write into the fetcher node's `header` section, which a later node
  can read and map to the response.
- **The rule.** `features::HeaderMask` (`crates/knowledge-graph/src/features.rs`): the four names, and the names of
  `fetcher.mask.extra.headers` - a comma-separated list, each name trimmed and compared as a whole name in any
  case, an empty item ignored. `HeaderMask::configured()` reads the parameter once: `load_declared_features`
  asks for it at startup, as the Java engine reads it when it loads its features. `HeaderMask::of(list)` builds a
  rule from a list, for a test and for a feature of an application's own. Both built-in features write
  `mask.logged(name, value)`, so the entry keeps the header's name and holds `***` for a name the rule knows.
- **Not changed.** What the fetcher sends and what it reads. A header of a name the rule does not know is logged as
  it is: the rule is a best effort for the names it knows.
- **The pages.** The skills reference's credentials section, the command reference, `minigraph-commands.json`, the
  AI agent guide's checklist, a section for the parameter in the configuration reference, and three help pages
  (`help graph-api-fetcher`, `help data-dictionary`, `help tutorial 6`), mirrored with the rebuilt Playground
  bundle from the Java repository. The claim `fetcher-request-header-log-masks-authorization` becomes
  `fetcher-header-logs-mask-credential-headers`, pinned to the rule's own test.
- **Test first.** Two unit tests of `features.rs` failed against the code as it was - the four names of a request,
  and a credential header of a response - and four more hold the whole-name comparison, a response header that is
  no credential, the base without a parameter and the list's reading. `tests/header_mask_configured.rs`, a test
  binary of its own that sets the parameter before the rule is first read, holds that both built-in features mask
  a name of the list.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked --offline -- -D warnings`, and
`cargo test --locked --offline -p mercury-knowledge-graph`.

## Increment 235 — a refusal names the key and not the value, and three lines write no payload (2026-12-04)

The fourth work package of RFC-0019 (mercury-composable), built with the Java engine's twin of the same day. The
maintainer agreed with the spec's section 3.5, the refusal of a target host with a user id and a password
included, and ruled twice more during the build: an Event-over-HTTP target with a user id and a password is
rejected, and the graph's exception handler names a structured error body as the aborted record does.

- **`server.url`** (`task_server::check_url`): the refusal quotes the URL through `util::mask_url`.
- **`server.header[]`** (`task_server::check_headers`): a malformed entry is named by its position,
  `'server.header[1]' is not 'name: value'`. An entry that lacked its colon was quoted with its value.
- **A provider URL that is not `http` or `https`** (`HostUri::parse`, `fetcher.rs`) and **a relay target** that the
  REST loader refuses (`automation/routing.rs`): quoted through `util::mask_url`.
- **A target host with a user id and a password** (`validate_url`, `automation/http_client.rs`): refused before the
  call, status 400, `Target host must not contain a user id or a password`. The client takes the text before the
  last colon for the host name, so such a call failed to connect with a text that repeated them.
- **An Event-over-HTTP target with a user id and a password** (`refuse_credentials`, `automation/event_api.rs`; the
  maintainer's ruling of the same day: a credential travels in a request header, and the request is rejected with
  a proper error message): status 400,
  `Event-over-HTTP target must not contain a user id or a password - send an access token or an API key in a request header`,
  for an endpoint that a function names (`event_over_http_with_headers`) and for a mapped route. A `send` to a mapped
  route checks before the forward is scheduled, so the sender gets the error, as the Java `send` throws. The entry
  stays in the map, and its start-up line writes the target through `util::mask_url`. The Java engine built the
  host from the URL's parts and delivered such a call until the same change.
- **An aborted traversal** (`executor::abort_reason`): the record's reason is the status and the error text. A map,
  a list and bytes are named by kind and size and not written; the three callers of `log_aborted` pass through it.
- **The line of the graph's exception handler** (`services::handler_line`; the maintainer's answer to a finding of
  the Java build: a failing node of a built-in skill writes no aborted record, and the handler's line, written
  where `app.env` is `dev`, held a structured error body in full): an error text is written; the engine's own
  error, a map of `type=error` with its text, keeps the text and the node's target; any other structured body is
  named through `executor::error_summary`, which the aborted record uses too.
- **An event of an unknown type** (`ws_ui::unknown_event`): the line names the type, where it wrote the headers.
- **No twin here:** the Java edge's cookie warning, its REST loader's lines that wrote an entry in full, and the
  three reference applications.
- **The pages.** The configuration reference says what the reason of an aborted traversal holds.
- **Test first.** Five unit tests failed against the code as it was (the refused `server.url`, the header entry,
  the provider URL, the relay target and the target host), and so did `tests/event_http_declarative.rs`, whose
  `send` to a target with a user id and a password returned no error. The tests of the new functions came with
  them. The fixture gains a route whose target holds a query string, for the failure line.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked --offline -- -D warnings`, and
`cargo test --locked --offline` for `mercury-platform-core` and `mercury-knowledge-graph`.

## Increment 236 — the trace record is written whatever the log level says (2026-12-04)

The fifth work package of RFC-0019 (mercury-composable), built with the Java engine's twin of the same day. The
maintainer's ruling of 2026-12-04: "ensure telemetry logs are printed regardless of LOG_LEVEL", without a
configuration parameter.

- **As it was.** The record was a `log::info!` of `telemetry.rs`. The `log` facade drops a line at the process's
  maximum level before the installed logger sees it, so `log.level=warn` left a traced request without its records.
- **The telemetry function** (`telemetry::write_trace_record`) hands the record straight to the installed logger,
  `log::logger().log(..)`, at the level `info`, with the module path, the file and the line of its call, and with
  the target `distributed.tracing`.
- **The mark** is `logging::TRACE_RECORD_TARGET`, public: the route name of the telemetry function, and the name of
  the trace logger in the language packs. A logger that an application installs tells the record by it.
- **The engine's logger** (`PlatformLogger::enabled`) answers yes for a record with that target at any level, `off`
  included; every other line follows the level. Its `log` is split into `line`, which gives the text, and the
  print, so a test holds the text.
- **The maximum level stays as configured,** so the lines of every other crate cost what they cost.
- **Through the logger and not around it:** the record is one more call of the installed logger, so a logger that
  wraps the engine's sees it.
- **The pages.** The observability guide and the configuration reference say that the level does not decide for
  the trace record.
- **Test first.** `tests/trace_record_level.rs`, a test binary of its own with a capturing logger and the maximum
  level `warn`, and the unit test of `PlatformLogger::enabled` failed against the code as it was. The unit test of
  `line` came with the function.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked --offline -- -D warnings`, and
`cargo test --locked --offline` for `mercury-platform-core`, `mercury-event-script` and `mercury-knowledge-graph`.

## Increment 237 — a public PlatformLogger, and the crate mercury-log-masking (2026-12-05)

The sixth work package of RFC-0019 (mercury-composable), built with the Java engine's twin of the same day: the
logger's elective filter of the spec's 3.9.

- **`PlatformLogger` is public** (`platform_core::logging`), with `from_config()`, which reads `log.format` and
  `log.level` as `logging::init()` does and prepares the log-context template, and `max_level()`. `init()` builds
  its logger through `from_config()`. Nothing else of the logger changed.
- **The wrapper's contract.** The `log` crate takes one logger for a process, and `init()` does nothing when one
  is installed. An application that installs a logger of its own first, with the engine's inside, has it for the
  whole process, and sets the process's maximum level from `max_level()`, which `init()` does only for its own.
- **The crate `mercury-log-masking`** (`extensions/log-masking`, lib `log_masking`): `MaskingRules` reads a
  `log-masking.yaml` and applies its rules to a text and to the text values of a JSON value; `MaskingLogger` wraps
  any `log::Log`, applies the rules to a record's message and hands the record on with its level, target, module
  path, file and line; `install()` and `install_from(location)` put it around the engine's logger.
- **The rules are the Java module's:** a rule replaces its match or, with a capture group, its first group; a
  match in which that group took no part and a span of no characters are left; the replacement is a literal; the
  rules run in the file's order; a text of more than `max.length` characters, counted as Unicode code points, is
  cut and marked. `tests/resources/log-masking-vectors.json` is byte for byte the Java module's file: 27 texts, 6
  structured messages, 15 refused rule files.
- **A structured message in this runtime** is a message that is a JSON object, as the engine's logger takes it:
  the text values are read one by one and the object is written again from its values when a rule changed one.
  A message with nothing to mask is handed on as the text it was.
- **A rule file that cannot be used** is an error of `install()`, which installs nothing; `MaskingError` converts
  into `AppError`, so `log_masking::install()?` in `main` stops the start. A key that is not one of the file's is
  refused, since a rule option with a slip in its name would do nothing.
- **Declared and not built:** the `context` block that the engine's logger adds to a JSON line is not reached,
  and the probe shows the trace path and an `update_context` key there as they are; the classes `\d`, `\w`,
  `\s` and `\b` are Unicode here and ASCII in the Java engine, and `$` differs at a final line feed.
- **The cost,** release build, a logger that formats each message and writes nowhere, an even mix of a plain
  line, a line with an address and a trace record: about 26,000,000 lines per second without the masking logger
  and about 850,000 with the four sample rules (`tests/cost.rs`).
- **The pages.** A guide, `docs/guides/log-masking.md`, in the navigation and the AI index; the observability
  guide points to it; the crate's README; the root README names the crate.
- **Test first.** `crates/platform-core/tests/platform_logger_public.rs` did not compile against the code as it
  was, where the logger was private. The crate's tests failed against a skeleton that masked nothing and refused
  nothing.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked --offline -- -D warnings`, and
`cargo test --locked --offline` for `mercury-platform-core`, `mercury-event-script`, `mercury-knowledge-graph` and
`mercury-log-masking`.

## Increment 238 — the pages: what the log holds, and what the engine masks (2026-12-05)

The seventh work package of RFC-0019 (mercury-composable), the twin of the Java repository's pages of the same
day: the section of the spec's 3.10. Documentation and its gate; no engine code.

- **The section** *What the log holds, and what the engine masks* (`#log-content`) of the observability guide,
  before *See also*. A table of what is written where, one row for each kind of value as the engine is after
  Increments 230 to 237: the trace path, a URL, the fetcher's header logs, the configured headers of a start-up
  line, a refusal, a failing graph, the trace record, an error. And the list of what is declared and not masked.
- **What differs from the Java page is said where it is,** in two notes. This engine's HTTP client has no line
  that writes a request or a response, journaling is not ported, and there is no relay, WebSocket client, OAuth
  allow-list, cookie line, mini-scheduler or presence connector; `debug` turns on the lines of every crate that
  logs through the `log` facade.
- **The gaps closed on their pages:** `path` in *What a trace records*, `my_trace_path` in the reserved names and
  the trace path of the event envelope reference, whose example was a URL template (`GET /api/greeting/{user}`)
  where the path is the one the caller sent; `debug` and `trace` under `log.level` in the configuration reference
  and in *Log formats*; the codec's start-up line in the `minimalist-kafka` guide, with `USER_INFO` as the
  source that keeps a password out of the registry URL.
- **The pointers:** a closing item of *Credentials - security by design*; an item in the function guide's
  checklist, and the pointer in the graph guide's existing item.
- **Eight claims** in the registry (78): the trace path, the URL rule, the trace record at any level, the
  Event-over-HTTP target, the codec's line, and three of the log-masking page. Five pin sentences that
  Increments 231 to 237 wrote; three were written first and failed the check until the pages held them.
- **The claims check** (`scripts/check-doc-claims.py`) strips block comments before it looks for a test's
  definition, and it took every `/*` for a comment's start. A route pattern (`"/api/files/*"`) and an Accept
  header (`"*/*"`) in a test file hid every function between them: 70 definitions in `routing.rs`, `server.rs`
  and `tests/rest_automation.rs`, the test of the trace path among them. A block comment now starts at a line
  start or after white space. Measured over the 322 Rust files of the tree: 4,744 definitions, 70 hidden before
  and none after; a commented-out definition is still not seen.

Gates: `scripts/check-doc-claims.py` (78 claims), `scripts/check-llms-links.py`, `mkdocs build --strict`, and
`cargo test --locked --offline -p ai-contract-provider`.

## Increment 239 — the log section names its decision, ADR-0040 of mercury-composable (2026-12-06)

RFC-0019 (mercury-composable) was promoted to ADR-0040 there on 2026-12-06, after its eight work packages and a
live drive of the four runtimes. Documentation only; no engine code.

- **The pointer.** The section *What the log holds, and what the engine masks* of the observability guide names
  the decision, ADR-0040 in the `mercury-composable` repository, as the canonical package page names ADR-0026.
- **This engine in the drive.** It ran twice: the release `v4.12.32` (`8ec04217`) as the control, then `main`
  (`da911654`). The applications were `examples/hello-flow`, `examples/minigraph-playground` with two graphs of
  the drive's own, and a scratch copy of `examples/hello-world` with `mercury-log-masking`.
- **The control** wrote a request's query string into all six of its trace records and into the exported span,
  wrote a provider's URL with its user id, its password and its query string in the fetcher's line and in its
  `url` annotation, failed that call with a text that names them, saved the values of `Cookie` and `Set-Cookie`
  in the header logs, and wrote no line at `-Dlog.level=warn`.
- **The build** wrote the method and the path in the records and in the span, wrote
  `GET http://***@127.0.0.1:9321/provider/items/100` in the line and the annotation, refused the provider
  written with a user id and a password with a 400 that names neither, saved `***` for both cookie headers, and
  wrote the six trace records at `warn` and no other line. The provider still received its query parameter.
- **The filter.** With the masking logger installed, a request path that holds an e-mail address is written
  `<e-mail>` in the trace records; without it, the address is written as it was sent.
- **No defect was found.** The record is the Java repository's `docs/test-reports/log-content-live-drive.md`,
  which holds the four runtimes and what the drive did not cover.

Gates: `scripts/check-doc-claims.py` (78 claims), `scripts/check-llms-links.py`, `mkdocs build --strict`, and
`cargo test --locked --offline -p ai-contract-provider`.

## Increment 240 — serde_json 1.0.157, in the lockfile and as the manifests' minimum, for two advisories (2026-12-07)

The weekly `audit` run on `main` of 2026-12-07 failed. Its report held two vulnerabilities and no warning, both
against `serde_json` 1.0.150 in the lockfile.

- **The advisories.** RUSTSEC-2026-0650: a text that nests the key the library uses for a `RawValue`, parsed as a
  `Value`, gets past the nesting limit of 128 and overflows the stack, a denial of service. RUSTSEC-2026-0649: a
  `RawValue` deserialized from a `Map` was not checked to be one JSON value. Both are dated 2026-12-06 and name
  1.0.157 as the first patched version. They reached the database after the `audit` job of 2026-12-06 had passed
  on the same commit, `ba724a81`; no change of this repository made the run fail.
- **How the run reported it.** On a schedule the action opens an issue for each advisory, and the job has no
  `issues: write`, so the run ends with `Resource not accessible by integration`, as the run of 2026-10-26 did for
  a warning (Increment 190). The finding is in the JSON of the log. This time it is a vulnerability, which fails
  the job on a pull request and on a push as well.
- **What it touches.** The advisories state no feature condition. In the source of 1.0.150 the module `raw` and
  every place that handles that key (`de.rs`, `value/de.rs`) are compiled only with the library's `raw_value`
  feature. The workspace resolves `serde_json` with `default` and `std`, and `float_roundtrip` for platform-core's
  tests, on every target platform (`cargo tree --target all`), and no source file of the workspace names
  `RawValue`. Twenty-two workspace members depend on the library, and eight third-party crates of the lockfile -
  `apache-avro`, `jsonschema`, `jsonschema-value`, `rdkafka`, `referencing`, `serde_json_path`,
  `serde_json_path_core` and `trybuild` - and none turns the feature on.
- **Measured.** The reproduction that RUSTSEC-2026-0650 gives, 400 layers, in a scratch crate outside the
  repository: with 1.0.150 and the workspace's features it parses as an object of one key whose value is a text;
  with 1.0.150 and `raw_value` the process overflows its stack, which shows that the reproduction works; with
  1.0.157 and `raw_value` it is refused, `unsupported nesting of RawValue`; with 1.0.157 and the workspace's
  features it parses as before. So the affected code was not in a build of this workspace.
- **Why the update is taken all the same.** The engine parses JSON it did not write: the REST server reads an
  `application/json` request body into a `Value`, and the HTTP client a response. Cargo builds one `serde_json`
  with the features of all its dependents, so an application that turns `raw_value` on, itself or through another
  dependency, has the affected code under the engine's parsing.
- **The minimum in the manifests (the maintainer's request, 2026-12-07, after the option was put to them).** The
  lockfile protects a build of this workspace and nothing else: an application resolves the library itself,
  never from the lockfile inside a crate, and a requirement of `serde_json = "1"` lets its lockfile keep an
  affected version. The twenty-two manifests that name the library - the crates, the extensions, the examples,
  the starter templates, the contract provider and the graph packager; twenty-three lines with platform-core's
  test dependency - declare `serde_json = "1.0.157"`. A comment in platform-core's manifest gives the reason.
  The lockfile is the same for it, since it records the version resolved and not the requirement. The crates
  published as 4.12.32 keep their `"1"`: the minimum reaches an application with the next release, when Cargo
  moves `serde_json` in its lockfile, and an application that pins an older version lifts the pin.
- **The lockfile.** `cargo update -p serde_json --precise 1.0.157` moved that one crate, version and checksum alone;
  no other edge re-resolved. No source changes. The two crates were compared before the first build. 1.0.157
  declares the same minimum Rust version (1.71) and no new dependency for the workspace's features (`foldhash` is
  optional, for `preserve_order` without `std`). Its build script now also writes two generated source files into
  its own output folder. Outside the `raw_value` code, the changes that reach this workspace are the position
  reported for invalid UTF-8 inside a JSON text, which now points at the first invalid byte, `Number::as_f32`,
  which answers `None` for a value that is not finite as an `f32` and which no crate of the workspace calls, and
  a buffer in `Value`'s `Display`. CHANGELOG Unreleased, `Security` item 7.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked --offline -- -D warnings` and
`cargo test --workspace --locked --offline` against the new lockfile; the fourteen published crates packaged and
verified offline; the online packaging run; and the CI `audit` job on the pull request.

## Increment 241 — simple.kafka.notification answers on delivery, and PostOffice::answer_later (2026-12-11)

The twin of the Java engine's change to `SimpleKafkaNotification` (mercury-composable #727), on the maintainer's
word after the question whether this engine needs the same treatment.

- **What was wrong.** The function awaited the delivery of its record inside its call
  (`publisher.publish(...).await`), and a worker has at most one event in flight. So each of the function's five
  workers was held for a broker's acknowledgement, and the route published five records for each round of
  acknowledgements, whatever the Kafka client could batch. In the Java engine this held only for a caller with a
  reply address; here it held for every caller.
- **The function.** It prepares the record, hands it to the Kafka client (`KafkaRequestPublisher::hand_over`,
  which returns when the record is in the client's queue) and hands the wait for the delivery to its worker as a
  future. The worker takes its next event, and a caller that gave a reply address is answered when the delivery
  is known. A record that the client refuses, an input error and a producer that is switched off fail in the
  call, and the worker answers at once. A direct call, which has no worker, waits for the acknowledgement as it
  did, so the tests that call `handle_event` themselves needed no change.
- **The engine: `PostOffice::answer_later`.** The Java function became an event interceptor: it answers its
  caller itself, from the client's delivery callback, and stamps that answer with what it captured on the worker
  thread. An event interceptor of this engine in another crate cannot build a worker's answer: the execution
  time and the annotations of a reply have no public setter, and the record of a call that is no
  request-response would be written when the worker returns, with the time to hand the record over. So the
  answer stays the worker's to build. A function leaves a future for its worker (a tokio task-local slot that
  the worker scopes around the call, `answer_later.rs`); the worker gives the future a task of its own, inside
  the execution's trace, and announces that it is ready; and the code that concludes a call - the reply, the
  sanitization, the trace record - is one method, `Execution::conclude`, which the worker calls when a function
  returns and the future's task calls when the future ends. A function that returns an error is answered at
  once and its future is dropped. The future comes back to the caller where no worker can take it.
- **The publisher.** `hand_over` asks a full queue again for room every 100 ms, for ten seconds at most, as the
  `rdkafka` crate's own `send` does, and returns a `Delivery`; `Delivery::acknowledged` resolves on the delivery
  report and logs a failure once. `publish` and `publish_keyed` are the two together, so the dead-letter writer
  is unchanged. A client that is dropped with a record in its queue is a failed delivery, where the crate's
  `send` would have panicked.
- **Measured.** One broker on a development machine (the Java repository's embedded test broker, run on its
  own), records of 1 KB, six partitions, `acks=all`, the client's default `linger.ms`, a release build, records a
  second, each caller answered:

  | Sender | Before, 5 workers | After, 5 workers | After, 20 workers |
  |---|---|---|---|
  | A burst of events with a reply address | 702 | 56,819, 56,245, 56,057 | 53,654, 53,739, 54,055 |
  | 500 requests in flight, each awaited | 710 | 46,282 | 48,760 |
  | 64 requests in flight, each awaited | 726 | 9,473 | 9,237 |
  | One request at a time | 142 | 144 | |

  A burst of 400,000 events, four times the client's queue of 100,000 messages, was published at 55,941 records
  a second without a failure. Before the change the source handed 5,000 events over in 0.04 s and the route
  took 7 s to publish them: a sender that does not wait for its answers was never paced by the broker.
- **The alternative that was measured.** A worker of this engine is a task, not a kernel thread, so the
  unchanged function can be given many: with 200 workers it published 24,020 records a second for a burst, and
  with 1,000, the most a route may have, 60,515 for a burst and 48,005 for 500 in flight. That reaches the same
  rate with no engine change, and it is how the engine runs its HTTP client: `async.http.request` has 500
  workers, and each awaits its exchange. Its price is a pool size to choose and a bound in workers; during a
  broker outage its backlog waits on disk in the route's queue. The change keeps the pool at five, as the Java
  function has, needs no setting, and bounds the records in flight by the client's queue, which holds 100,000
  records or 1 GB in memory by default.
- **Tests.** `tests/notification_delivery.rs` in `minimalist-kafka`, on librdkafka's mock cluster with its
  round-trip time holding the acknowledgements back: one worker and two requests have two records in flight
  while neither caller is answered (seen to fail on the unchanged function: one record in flight), a failed
  delivery is answered with its error, the record of a call with a reply address is written once on delivery,
  and a request-response call reads the time until delivery. `tests/answer_later.rs` in `platform-core`, seven
  cases: the worker takes its next event while an answer is pending, the answer's execution time, a failed
  answer, a function that fails after it handed its answer over, a future handed back outside a function and
  for a second call, and the two shapes of the trace record.
- **Guides.** *When the caller is answered* in the `minimalist-kafka` guide, with the Java text and a note on
  this engine's mechanism; the shared-codec note with the worker figures; two rows of the differences table;
  `answer_later` in the API overview; `exec_time` in the observability guide. Two claims in the registry.
  CHANGELOG Unreleased, `Added` item 3 and `Changed` item 2.
- **The decision: ADR-0020.** Written on the maintainer's word, as the second commit of the pull request: a
  function may hand its answer to its worker as a future. It amends ADR-0019, whose abstract says that a worker
  delivers the reply before it announces that it is ready; ADR-0019 is marked as amended and stands otherwise.
  The entry holds the alternative that was measured and why the engine call was chosen, and declares what it
  does not decide: the HTTP client stays on its 500 workers, and what a release of the route or a shutdown
  does with a pending answer has no test. The design spec's description of the dispatch
  (`draft-design-specs/platform-core-port.md`, *Current design*) and the API overview name the entry.
- **Not in this increment.** The Java guide's *Bulk publishing and flow control* and *Tuning the producer*
  (mercury-composable #728): the settings and their defaults are librdkafka's here, and need figures of their
  own.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked --offline -- -D warnings` and
`cargo test --workspace --locked --offline` (170 suites, 870 tests passed, none failed, 11 ignored), on the
local toolchain, 1.98.1; the two documentation checks; `mkdocs build --strict`.

## Increment 242 — the minimalist-kafka guide: how a bulk sender is paced and how the producer is tuned (2026-12-11)

The twin of the Java guide's two sections (mercury-composable #728), on the maintainer's word, stacked on
Increment 241. Documentation only: no source file changed.

- **Bulk publishing and flow control.** The Java text carries over: the answer on delivery is the flow control,
  the table of who waits for it, and a sender of a batch that asks for the answers and bounds what it has in
  flight. Three things are this engine's own. The sample awaits a window with `join_all` on the function's own
  task: a request from a spawned task is outside the function's trace, which is why the engine's own fan-out
  uses `join_all` too, and the answers come back in the order of the requests. `po.send` waits for a full
  mailbox, where the Java call returns at once, so a sender that does not wait for its answers is paced by the
  route's queue and not by the broker. And the events of such a sender wait on disk under
  `transient.data.store`, which the row names.
- **Tuning the producer.** The settings are lines of `kafka-producer.yml`, and the keys and defaults are
  librdkafka's (2.12.1, read from the client's own `CONFIGURATION.md`): `acks`, `enable.idempotence`,
  `linger.ms`, `batch.size` and `batch.num.messages`, `queue.buffering.max.messages` and
  `queue.buffering.max.kbytes`, `message.timeout.ms`. The defaults are the recommended values with the Java
  guide's one exception, `linger.ms: 0` for a sender of one record at a time. What differs from the Java client
  is stated: `enable.idempotence` is `false` here and `true` there, `batch.size` 1000000 against 16384,
  `message.timeout.ms` 300000 against `delivery.timeout.ms` 120000 (the Java name is an alias here), and
  `buffer.memory` and `max.block.ms` are no settings of this client. The client refused both when the producer
  was built ("No such configuration property"), and the library's start returns that as
  `Unable to build Kafka producer`.
- **Measured.** One broker on a development machine (the Java repository's embedded test broker, run on its
  own), records of 1 KB, six partitions, `acks: all`, five workers, a release build, records a second, the mean
  of two or three runs:

  | Sender | `linger.ms: 5` | `linger.ms: 0` |
  |---|---|---|
  | One request at a time | 146 | 6,408 |
  | 8 requests in flight | 1,164 | 16,710 |
  | 64 requests in flight | 9,424 | 16,920 |
  | 500 requests in flight | 47,698 | 18,675 |
  | A burst of events with a reply address | 57,398 | 56,859 |

  Beside the table: `linger.ms: 1`, one at a time, 501; `linger.ms: 20`, a burst, 57,110; the sample's windows
  with the default, 9,151 with 64, 39,241 with 500 and 59,405 with 2,000; `acks: 1`, 64 in flight, 9,423 against
  9,424; `enable.idempotence: true`, 56,683 for a burst, 8,664 with 64 in flight and 141 one at a time;
  `batch.size: 16384`, a burst, 58,905; a client queue of 1,000 records, a burst, 11,436 with no failed call, and
  of 10,000, 56,912. A loop of `po.send` handed 200,000 events over in 1.5 seconds whether they were published
  in 3.5 seconds or, with the queue of 1,000, in 17.5; 400,000 were handed over in 3.0 seconds and published in
  7.0.
- **Where the shape differs from the Java client's.** With `linger.ms: 0` this client published about as much
  with 500 requests in flight as with 64 (18,675 and 16,920), where the Java client reached 46,234; and one
  record at a time reached 6,408 where the Java client reached 4,130. The recommendation is the same.
- **Also touched.** The configuration reference's entry for the client templates and the row of
  `kafka.producer.properties` point at the section; *When the caller is answered* points at the flow control;
  the differences table gains a row for the producer's settings; `docs/llms.txt`. CHANGELOG Unreleased,
  `Documentation` item 3.
- **No counterpart here.** The Java pull request also corrected a tip on putting the queue's directory on a
  tmpfs and added a line to the `twin-kafka` page: this repository's configuration reference has no such tip,
  and `twin-kafka` is not ported.
- **What `enable.idempotence: true` costs.** An experiment on the client's mock cluster, one produce request
  answered with an injected error, with the setting on and off. On: `OUT_OF_ORDER_SEQUENCE_NUMBER` for the
  request expected next raised the client's fatal error, and every later publish failed at hand-over with
  `Fatal (Local: Fatal error)`; an unknown producer id with nothing else in flight and a duplicate sequence
  number were delivered; a retriable error was retried; a permanent error failed its own record. Off: the
  out-of-order answer failed that one record and the next was delivered. The client's documentation says that
  the Java producer fails the batch, resets its producer id and continues. `kafka.health` probes with a client
  of its own and does not see the fatal error. The guide has a subsection for it, and its recommendation for
  the setting is to decide with that cost in view.
- **The shipped template is unchanged.** Whether `kafka-producer.yml` sets `enable.idempotence: true` was put to
  the maintainer before the experiment and again after it. He asked for it together with a publisher that
  replaces a producer the client has stopped; that is a change of its own and no part of this increment.

Gates: `scripts/check-doc-claims.py`, `scripts/check-llms-links.py`, `mkdocs build --strict` and the
`ai-contract-provider` tests. The benchmark was a test file in the scratch folder with a temporary
dev-dependency, both removed after the runs; the broker was stopped.

## Increment 243 — the shipped producer template is idempotent, and a producer that the client stops is replaced (2026-12-11)

On the maintainer's word, in two steps: first that the shipped `kafka-producer.yml` set `enable.idempotence: true`,
so that a producer of this engine has what a Java producer has by default; then, once the experiment of
Increment 242 had shown that an idempotent producer of this client can stop for good, that it be built "with
recovery". Stacked on Increment 242.

- **Why a template line was not enough.** The client keeps the idempotent promise by stopping when it cannot
  keep it. `OUT_OF_ORDER_SEQUENCE_NUMBER` for the request expected next raises its fatal error, and every later
  record is refused. The Java producer, by this client's own documentation, fails the batch, resets its producer
  id and continues. With the template line alone, one such answer would have left an application answering every
  publish with a 500 until a restart, with `kafka.health` up, since the probe has a client of its own.
- **The publisher replaces a stopped producer.** `KafkaRequestPublisher::replaceable(producer, rebuild)` holds the
  way to build a producer. `hand_over` sends through the producer in use; when the client refuses the record with
  its fatal error, `replace_stopped` takes a lock, looks again - another caller may have replaced it already -
  builds a new producer, puts it in place, and the record is sent through it, once for each call. The producer
  that was replaced is flushed on a blocking thread for 30 seconds at most, so the records it had in flight are
  answered for, and then dropped; the client has purged its queue itself, and those records' callers are
  answered with the error. One line at error level carries the client's reason. `new(producer)` is unchanged:
  no way to build one, so a stopped producer stays stopped, and its error now names the fatal error.
- **Not more often than once a minute.** A producer that stops within `REPLACE_INTERVAL` of having been put in
  place is not replaced until that time has passed. The case was seen on the mock cluster: a cluster that
  refuses the producer its id (`ClusterAuthorizationFailed` on `InitProducerId`) makes the client stop the
  producer at the first record, and a new one would be stopped the same way, so without the interval every
  publish would build a client, with its threads, its connections and its sign-in.
  `replace_at_most_every(interval)` sets another interval; the tests use it.
- **The bootstrap** builds the producer with `build_producer` and gives the publisher the same function. The
  dead-letter writer holds the publisher that it was given at start, which is why the producer is replaced inside
  the publisher and not in the runtime.
- **The template.** `enable.idempotence: '${KAFKA_ENABLE_IDEMPOTENCE:true}'`, with the environment variable as the
  way back for a cluster that does not allow idempotent producers, as the consumer template has for its offset
  reset and its group protocol.
- **The template sends without a wait.** `linger.ms: '${KAFKA_LINGER_MS:0}'`, on the maintainer's word after
  the measurement below ("agree to set linger.ms=0 in the template"). The environment variable is for the
  installation that switches idempotence off: a producer that is not idempotent and has many requests in
  flight is the one case where the client's 5 ms is the faster setting.
- **Tests.** `tests/producer_recovery.rs`, six cases on the mock cluster. A sequence error fails its record and
  stops the producer, the next record is published through a new one and nothing after it fails; a producer that
  stops again at once is not replaced until the interval has passed; fifty callers at once replace it once; the
  records in flight when it stopped are delivered. Two controls pin the client: without a way to build one the
  producer stays stopped, and a producer that is not idempotent does not stop on the same answer. With the
  replacement switched off in the source, the four cases failed and the two controls passed. A unit test in
  `client_config.rs` reads the shipped template as an application does and has the client build a producer from
  it.
- **Measured again, with the shipped template.** The same broker and method as Increment 242, records a second:

  | Sender | `linger.ms: 5` | `linger.ms: 0` |
  |---|---|---|
  | One request at a time | 135 | 6,358 |
  | 8 requests in flight | 1,084 | 19,248 |
  | 64 requests in flight | 8,680 | 98,710 |
  | 500 requests in flight | 46,895 | 85,876 |
  | A burst of events with a reply address | 56,991 | 57,147 |

  The sample's windows: 9,115, 39,998 and 56,394 with the default for 64, 500 and 2,000, and 57,625, 67,232 and
  70,044 with `0`. `linger.ms: 1`, one at a time, 502; `linger.ms: 20`, a burst, 56,795. Against the producer
  of Increment 242, which was not idempotent, the default `linger.ms` costs less than a tenth. With `0` the two
  differ by a factor of five where the senders wait for their answers: the idempotent producer keeps at most
  five requests in flight to a broker, and what arrives meanwhile leaves together.
- **What that did to the guide.** Its table is the shipped template's. The page no longer has the Java page's
  exception for `linger.ms`: the shipped `0` is the recommended value, since every sender that is paced waits
  for its answers, and `5` is for a producer that is not idempotent and has many requests in flight. The
  shutdown section's sentence on the flush names the shipped value. The subsection of
  Increment 242 on what idempotence costs became *When the client stops an idempotent producer*: what the
  callers see, the line in the log, the minute, the environment variable, and two notes - the client's rule on
  mixing explicit partitions with the partitioner's, and `new` against `replaceable`.
- **Also touched.** The differences table (the producer's settings, and a row for a producer that can no longer
  keep its promise); two claims in the registry, on the replacement and on the interval; CHANGELOG Unreleased,
  `Changed` item 3, and the wording of `Documentation` item 3.
- **Not in this increment.** A record that was in the client's queue when the producer stopped is answered
  with an error and not sent again through the new producer. `kafka.health` does not report a producer that is
  stopped and not yet replaced.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked --offline -- -D warnings` and
`cargo test --workspace --locked --offline` (171 suites, 877 tests passed, none failed, 11 ignored), on the
local toolchain, 1.98.1; the two documentation checks; `mkdocs build --strict`. The benchmark and the
experiments were scratch tests, removed after their runs.

## Increment 244 — a draft's OpenAPI document is saved under a file name that follows the graph-id rule (2026-12-11)

The twin of mercury-composable #735, on the maintainer's word. It came out of a review of a static-analysis
finding on the Playground's Schema panel (DOM-based cross-site scripting on the download, CWE-79). The finding
is not exploitable as reported: the document's text goes into a `Blob` typed `application/yaml` behind a link
with the `download` attribute and is never read as HTML. The same line had a smaller weakness, and this engine
had its half of it.

- **What was open.** A draft's name is free text that any member of a session may type. For a session's draft,
  `get_graph_openapi` wrote `draft_name(model)`, the root node's `name` trimmed, into `Content-Disposition` as
  it was typed, and the panel saved the document under whatever the header held up to a `"` or `;`. A draft
  named `notes.html";` was offered as `notes.html`, so a member could choose the name and the extension of the
  file that another member saved. A deployed graph's id and a graph set's name are checked by
  `model_gate::is_valid_graph_id` before they reach their headers; only the draft's route was open. Dev mode.
- **The route.** `file_name_of` in `rest.rs`: letters, digits, `_` and `-` are kept, every other run of
  characters becomes one hyphen, outer hyphens go, and a name that keeps nothing is `draft`. The contract and
  the document's title keep the name as typed. Java parity: `GetGraphOpenApi.fileNameOf`.
- **The bundle.** Deployed with `npm run release:rust` from the Java repository's `main`, which holds the
  panel's half: the header's name passes through the rule for a graph id and the panel writes `.yaml` itself.
  The application chunk and the entry page's one line changed; the copy is byte for byte the Java engine's,
  source maps apart, and the help pages are unchanged.
- **The test.** `openapi_draft_file_name_follows_the_graph_id_rule`, a step of `graph_runtime`, the twin of the
  Java `GraphOpenApiEndpointTest#draftFileNameFollowsTheGraphIdRule`, over HTTP. It is the first test of the
  draft's route here. Against the route as it was, the engine answered
  `filename="../my notes.html";x.yaml"`; it now answers `my-notes-html-x.yaml`, with the document's title still
  the name as typed, and a name of `";/.` is `draft`.
- **Also touched.** One paragraph in the graph-contract guide, the Java page's text; its claim in the registry,
  `graph-openapi-draft-file-name`; CHANGELOG Unreleased, `Security` item 1, with an upgrade note - a draft
  named `My Draft` is saved as `My-Draft.yaml`.
- **Not in this increment.** The scanner was not run. The change does not remove the flow that its finding
  follows, the document's text into the link.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked --offline -- -D warnings` and
`cargo test --workspace --locked --offline` (171 suites, 877 tests passed, none failed, 11 ignored), on the
local toolchain, 1.98.1; the two documentation checks; `mkdocs build --strict`. `cargo audit` was not run: the
tool is not on this machine, and `Cargo.lock` is unchanged.

## Increment 245 — the ADR ledger lists only decisions in force; ADR-0002 moves to ARCHIVE.md, carried in the skill snapshot (2026-12-17)

The twin of mercury-composable #742, on the maintainer's word. It is the ledger rule of agent-memory v4.43.0,
which that upgrade (#461) left open here as the thread `adr-ledger-archive-move`. Documentation and the
snapshot's file lists only: no engine source changed.

- **The move.** ADR-0002, superseded by ADR-0019, moves from `docs/arch-decisions/ADR.md` to a new `ARCHIVE.md`
  beside it, whole. Its `Superseded by` link now points into `ADR.md`, and the `Supersedes:` link of ADR-0019
  points into `ARCHIVE.md`. The two accepted entries that a later ADR amends stay. The ledger holds 19 entries,
  all in force, and its header sentence names the archive.
- **The snapshot.** The ledger is packaged into the AI contract snapshot, whose build fails on a relative link to
  a page it does not carry. `ARCHIVE.md` is added in the two places that enumerate the snapshot's files outside
  the guides and test-reports trees: `system/ai-contract-provider/resources/skill/files.list` and
  `snapshot_test.rs`'s fixed list. It is also in the site navigation. The snapshot holds one more file.
- **Checked.** `cargo test -p ai-contract-provider` passes. With the two entries taken out, the build of the
  snapshot fails with "Broken relative link in references/arch-decisions/ADR.md -> ARCHIVE.md". `cargo fmt` and
  `cargo clippy --all-targets -- -D warnings` are clean for the crate; `scripts/check-llms-links.py` and
  `scripts/check-doc-claims.py` are OK.

## Increment 246 — a key under graph.hot.deploy in a configuration file turned hot deploy off; the throttle is graph.hot.throttle (2026-12-18)

The twin of mercury-composable #743, on the maintainer's word: "the parameter name fix also applies to the Rust
twin". Configuration names are hierarchical, and the throttle of the hot folder was named under the deploy
switch.

- **What was open.** `ConfigReader` sets the dotted names of a `.properties` file and the keys of a YAML file
  into one nested map, and `AppConfigReader` merges the application's files the same way. A key that is set
  under a key that holds a value replaces the value with a map. `graph.hot.deploy.throttle`, set in a file
  beside `graph.hot.deploy: true`, made the switch read as a map: `configure()` took it as off, the deploy
  entry was not served and no line said why. In 4.12.31 to 4.12.33. The Playground example's `application.yml`
  carried the key under the switch, commented out, and the configuration reference recommended it for a network
  volume. Every test configured hot deployment through `configure_with`, and none through a file.
- **The route.** `hot_deployment.rs`: `THROTTLE_KEY` is `graph.hot.throttle`, beside the switch.
  `configure()` reads through `Stated::read`, which takes the lookup as a function, so a test hands it a file.
  `hidden_switch` answers the ERROR for a switch whose value is a map: it names the switch and every key under
  it, and says that the old throttle name is renamed. `throttle_of` reads the new name first, then the old name
  with a WARN. The old name is still read because a `-Dkey=value` runtime argument is looked up by its whole
  name before the files and never had the effect. The lines in the log are the Java engine's.
- **The test.** Seven tests in the module, the twin of the Java `HotDeploymentConfigTest`. They write a
  properties file and a YAML file to the temp folder and load each with `ConfigReader::load`. With
  `THROTTLE_KEY` back at the old name, three of the seven fail: the switch reads as off in both file forms. That
  run is also the first that shows the defect in this engine; until then it was read from the code.
- **The bundle.** Deployed with `npm run release:rust` from the Java repository's fix branch: the help page
  `help deploy.md` names the new key, so the application chunk and the entry page's one line changed. The copy
  is byte for byte that branch's, source maps apart. It was built with Vite 8.3.5, the version of the committed
  bundle, after a control build of the page as committed reproduced the committed chunk; the Java lock file
  names 8.4.4 since a dependency update that rebuilt no bundle, and the rebuild from it is a thread there.
- **Also touched.** The configuration reference: `graph.hot.throttle` with the rename, and a section *Naming a
  key: a value or other keys, never both* above the YAML section. The Playground example's `application.yml`,
  two comment lines. CHANGELOG Unreleased, `Fixed` item 1, with an upgrade note - ACTION, an installation that
  sets the old name renames it.
- **The other keys.** Scanned for a second pair, as the Java engine's were. Of the 193 dotted names that the
  main sources define or look up, the only configuration key under a key that holds a value is the retired
  name; the other names with a longer name under them are routes (`kafka.health` beside `kafka.health.timeout`)
  or a group (`schema.registry`). Of 248 shipped configuration files, each read as a hierarchy of its own with
  its commented-out keys, none holds a pair; the example's file as it was holds this one, the scan's control.
- **Not in this increment.** No engine was started with the keys in its own `application.yml`; the tests load
  a file through `ConfigReader`, and the runtime argument is a lookup function in the test. The client
  templates of the Kafka crates pass a client's own names through the same reader; whether a pair of them
  loses its shorter key here was not looked at.

Gates: `cargo fmt --all --check`, `cargo clippy --workspace --all-targets --locked --offline -- -D warnings` and
`cargo test --workspace --locked --offline` (171 suites, 884 tests passed, none failed, 11 ignored), on the
local toolchain, 1.98.1; the two documentation checks; `mkdocs build --strict`. `cargo audit` was not run: the
tool is not on this machine, and `Cargo.lock` is unchanged.

## Increment 247 — the Playground bundle is rebuilt with Vite 8.4.4, the version the webapp's lock file names (2026-12-18)

The twin of mercury-composable #746, on the maintainer's word: "please rebuild bundle for Vite 8.4.4 after the
security bot patch". A deploy only: no engine source changed.

- **What was open.** A security update of the bundler in the Java repository (its #740) moved the webapp's lock
  file from Vite 8.3.5 to 8.4.4 and rebuilt no bundle file. The copy here, like the Java engine's, stayed a Vite
  8.3.5 build; Increment 246 deployed a help page with that version, after a control build, and left the rebuild
  open. The advisory, GHSA-p4f5-76q4-ffq7, is in Vite's development server, of which nothing is compiled into
  the bundle.
- **The bundle.** Built in the Java repository from its lock file (`npm ci`, Vite 8.4.4 with Rolldown 1.5.1) and
  deployed with `npm run release:rust`. The seven JavaScript chunks, the application's stylesheet and the entry
  page change; the two vendor stylesheets and `THIRD-PARTY-LICENSES.md` are unchanged. The stylesheet differs
  from the previous one in six generated animation names and in nothing else. The copy is byte for byte the
  Java branch's, source maps apart, with the entry page and the help pages.
- **Checked.** A second build reproduces the files. In a Chromium browser, served by the Java engine's example
  with one jar per bundle, the two bundles give the same page at every step of one scenario: text, elements,
  class names, computed styles and node positions; no console message and no failed request. Here: the three
  tests of `home_page`, which hold the entry page and the notices file, pass.
- **Also touched.** CHANGELOG Unreleased, `Fixed` item 2.
- **Not in this increment.** The bundle was not driven in a browser from this engine; the files are the ones
  the Java engine served. `npm audit` reports two advisories in the webapp's lock file, in packages of its
  tests and its build that are not compiled into the bundle; they are the Java repository's to decide.

Gates: `cargo test -p mercury-knowledge-graph --test home_page`; `cargo audit` (316 locked crates, no advisory,
no yanked version; `Cargo.lock` is unchanged); the two documentation checks; `mkdocs build --strict`. The
workspace's tests were not run again: no Rust source changed since Increment 246's run.

## Increment 248 — hot deployment with a deployment store, the engine's half: the store seam, one switch, graph.hot.store, the sync entry (2026-12-18)

The first of two increments that bring RFC-0021 of the Java repository's register to this engine, on the
maintainer's word: "Start the Rust twin". The Java side was built and driven first, in his order, so that loose
ends were found before this port: mercury-composable #747 (the seam), #748 (one switch and the store key), the
engine parts of #749 (the sync entry, ownership across instances, what an instance tells of its differences)
and of #750 (the list's 503), and #753 (one wording for an ownership refusal). The Redis store itself, with the
guides and the claims, is the next increment.

- **What was open.** This engine had the folder mode of hot deployment alone, behind two switches. In the folder
  mode every instance of an application mounts one hot folder; RFC-0021 lets a store take the folder's place as
  the durable copy, so that an instance's folder is its own working copy.
- **`deployment_store.rs`, the port of the Java `DeploymentStore`.** A trait: the records and the packages the
  store holds, a commit that writes a package with its record and announces `add` or `update` unless the store
  already names the digest, and that refuses a graph id another set owns; a removal that announces `delete`; the
  `sync` announcement. *Rust port:* its calls block, as the Java interface's do on a virtual thread.
- **`hot_deployment.rs`.** `graph.hot.deploy` is the one switch for deploy, undeploy and the list;
  `graph.hot.undeploy` is read only for the WARN that says what the run does. `graph.hot.store` names the durable
  copy, `folder` or `redis`; `redis` without an installed store, and any other value, turn hot deployment off
  for the run, and the reason is in the ERROR at startup and in every 503. With a store: a deployment is staged
  and gated, committed, and only then swapped in (`stage` and `swap`, the two halves of the former `install`);
  an undeployment is the store's; the list is the store's records with their status here, then the sets this
  instance alone runs; `reconcile_with_store` loads and never removes, `sync` removes, `on_event` confirms an
  announcement against the store; the start clears the working copy of a previous run and reads the store once.
  The refusals and the sets without a record are kept beside the state, behind a lock of their own, so that a
  health check reads them without waiting for a deployment (the Java maps are concurrent ones).
- **`graphs.rs`.** A pending hook beside the refresh hook: while an instance has not read its store, a lookup
  that finds no graph answers 503 with the reason and not 404 (`not_found`, used by the executor and by the
  OpenAPI entry).
- **`rest.rs` and `lib.rs`.** The three entries register on the one switch; `sync.graph.sets`
  (`POST /api/graph-set/sync`) registers when `graph.hot.store` names a store; the list answers 503 with the
  reason when hot deployment is off for the run and names the store when there is one. The four entries run on
  the runtime's blocking pool: they read and write files, and with a store they call it.
- **Configuration and resources.** The `rest.yaml` and `application.yml` of the Playground example, of the graph
  starter template and of the crate's tests: one switch, the sync entry. The starter template's scripts and their
  README are the Java repository's, byte for byte, as they were at 4.12.33. The Playground bundle
  (`index-CRxbUkyR`), the entry page and the help pages are deployed from the Java repository's `main` with
  `npm run release:rust` and are byte for byte the Java engine's, source maps apart; of the 45 help pages one
  changed, `help deploy.md`.
- **Guides.** The configuration reference: the one switch with its three entries and the sync entry, the retired
  key with its table, `graph.hot.store`. The AI agent guide names one switch. The store's own section, the
  health function and the claims come with the store.
- **Tests.** `tests/hot_deployment_store.rs`, new: fifteen steps over a store double in one booted application,
  the twin of the Java `HotDeploymentStoreTest` with the list and sync entries over HTTP. `tests/hot_deployment.rs`:
  the two-switch step is `one_switch_governs_deploy_undeploy_and_the_list`, and a new step sets the keys in
  configuration files and reads the three answers. `hot_deployment.rs` in-module: fifteen tests of the keys as
  read from a file. Six rules were broken in turn in the source and each failed a suite at the assertion that
  pins it: the owner named with the folder, a sync that removes nothing, no 503 before the store is read, a
  delete taken without asking the store, an empty list when hot deployment is off, a set registered before its
  commit. The source was written back and both suites pass.
- **Also touched.** CHANGELOG Unreleased, `Added` item 1 and `Changed` items 1 and 2, with the upgrade notes.
- **Not in this increment.** The Redis store (`extensions/minigraph-deploy-redis`), `graph.hot.namespace`, the
  `graph.hot.redis.*` keys and `graph.deployment.health`; until then `graph.hot.store=redis` is refused with the
  reason. The guide's section on the deployment store and the claims. The live drive of both engines on one
  store.

Gates: `cargo fmt --all --check`; `cargo clippy --workspace --all-targets --locked --offline -- -D warnings`;
`cargo test --workspace --locked --offline` (172 suites, 893 tests passed, none failed, 11 ignored: the 884 of
Increment 246, eight more in the module and the store suite); `cargo audit` (316 locked crates, no advisory, no
yanked version; `Cargo.lock` is unchanged); the two documentation checks; `mkdocs build --strict`. After the
workspace run no scratch folder of the store suite is left and the tests' hot folder is empty. Live, the
Playground example from a copy of its binary, with the starter template's scripts: with the switch off, the four
entries answer 404 and each script prints its hint; with `graph.hot.deploy=true` and the retired key set, the
WARN is written, a folder of four packages deploys three and refuses the broken one, a deployed graph runs, a
set is undeployed, a second undeployment answers 404 and names the folder, and `--sync` answers 404 with the
script's hint for an engine that holds its sets in a folder; with `graph.hot.store=redis`, the ERROR is written
at startup and the four entries answer 503 with the reason.

## Increment 249 — the Redis deployment store: `mercury-minigraph-deploy-redis`, with the guides, the health function and eleven claims (2026-12-18)

The second of the two increments that bring RFC-0021 of the Java repository's register to this engine, after
Increment 248 merged (#465): the twin of the Java extension `extensions/minigraph-deploy-redis` (mercury-composable
#749) and of the guides of #751. With it `graph.hot.store=redis` has a store on this engine.

- **The crate, `extensions/minigraph-deploy-redis`.** `RedisDeploymentStore` implements the engine's
  `DeploymentStore` over the Redis foundation crate: the hashes `graphset:{<namespace>}:records`, `:packs` and
  `:owners`, the channel `:events`, and the two scripts, `COMMIT` and `REMOVE`. The scripts were taken from the
  Java source by a program and a test pins their digests, so they are the Java extension's text. The connection
  is opened at the first command, from settings read then. `DeploymentStoreSetup` installs the store at
  `#[before_application]` sequence 4; `DeploymentSubscription` starts the subscription as a main application;
  `DeploymentHealth` is the route `graph.deployment.health`; all three register on `graph.hot.store=redis`.
- **Two things decided in the port, stated in the crate's documentation and in its README.** The engine's store
  calls block and the `redis` crate is asynchronous, so the store owns a runtime of one thread, and a call
  posts its work there and waits; a call may come from the engine's start, from the blocking pool behind a REST
  entry or from the subscriber's worker. And the `redis` crate does not subscribe again after its connection
  drops, as Lettuce does, so the subscriber opens a new connection itself, at once and then with the delay that
  doubles from one second to thirty. A reconcile and each event go to one worker thread, in the order they
  arrived, which is free to block in the engine.
- **The test double.** It runs no Lua. It gained the hashes (`HSET`, `HGET`, `HGETALL`, `HDEL`) and a hook:
  a suite registers a twin of its client's scripts, which the double calls for an `EVAL` under the lock of the
  key space. The crate's twin answers the two scripts by their exact text and no other. The relay gained an
  outage that ends (`outage`, `restore`), and it now spawns a link and stores its handle under one lock, so a
  `bounce` cannot fall between the two - the second window that the thread
  `redis-bounce-test-unanswered-command` names.
- **Tests, 11.** `tests/redis_deployment_store.rs`, eight: the twin of the Java `RedisDeploymentStoreTest`, and
  the digests of the scripts. `src/subscriber.rs`, two, over a recorder in the engine's place: every event in
  order and a reconcile at every subscription; trying again until Redis is there, and after it came back.
  `tests/redis_hot_deployment.rs`, one booted application with seven steps, the twin of the Java
  `RedisHotDeploymentTest`: a second store object is another instance, and the instance under test reaches Redis
  through the relay. With `MERCURY_TEST_REDIS=host:port` the three run against that server.
- **Guides.** The Java text, placed in the pages of this repository: the AI agent guide's section on the
  deployment store with its six design rules, the actuator guide's `graph.deployment.health`, the configuration
  reference's bullets for `redis`, `graph.hot.namespace` and `graph.hot.redis.*`, one sentence in the
  first-graph guide, the crate's README and its row in `system/AGENTS.md`. Two differences, each with its
  reason where it is: the crate linked into the application for the extension on the classpath, and no
  `spring.application.name` in the default of the namespace. The configuration example is YAML, as the page's
  other examples are.
- **Claims.** Eleven join the registry, 94 in all: `hot-deploy-one-switch` and
  `hot-deploy-off-for-run-503-with-reason`, the eight of the deployment store, and
  `deployment-health-follows-subscription`. Nine are pinned by tests of Increment 248, two by this crate's
  end-to-end suite.
- **Also touched.** CHANGELOG Unreleased, `Added` item 2. The workspace has 30 members, fifteen of them
  published; the getting-started guide and the README count and name the fifteenth, which is on crates.io
  from the next release.
- **Not in this increment.** The live drive of a Java and a Rust instance on one store, which is recorded in
  the Java repository's test report. A Redis Cluster, a Redis with a credential or TLS, replicas and a failover
  were not run on this engine. The Playground example does not link the crate, as the Java example does not
  hold the extension.

Gates: `cargo fmt --all --check`; `cargo clippy --workspace --all-targets --locked --offline -- -D warnings`; `cargo
test --workspace --locked --offline` (176 suites, 904 tests passed, none failed, 11 ignored: the 893 of Increment 248
and this crate's eleven); `cargo audit` (317 locked crates, no advisory, no yanked version; `Cargo.lock` gains the new
member and no other crate); the two documentation checks; `mkdocs build --strict`. The crate's three suites also pass
against Redis 7.4.12 in a container, and leave no `graphset:*` key there. Four negative controls, each restored and
the suites passing again: no reconcile at a subscription fails the subscriber's tests; a conflict taken for a commit
fails the store's suite; a difference from the store that the health function does not report, and the store installed
after the engine has read its copy, each fail the end-to-end suite. Live, two instances of a scratch application - the
starter graph template with the crate linked - on one Redis 7.4.12, with
`optional.health.dependencies=graph.deployment.health`: `/health` answers `UP` with the dependency at 200; a folder of
four packages deployed through the first instance deploys three and refuses the broken one, and the second serves the
three; an undeployment through the second answers 404 on the first; a record removed in Redis leaves both serving, the
list saying that the store holds no record of the set, and `--sync` removes it on both; with Redis stopped the
dependency answers 503 and names the cause while `/health` stays 200, a deployed graph still runs, a deployment and
the list answer 503 with the reason; about five seconds after Redis is back both instances are subscribed and
reconciled, and a set deployed through one is served by the other.

## Increment 250 — the guides recommend the deployment store for production and the folder for local development and tests (2026-12-18)

The twin of the guide texts of mercury-composable #755, on the maintainer's word ("Do the Rust twin"). In the Java
repository RFC-0021 was promoted to ADR-0042, and with the promotion the maintainer stated which mode of hot
deployment is for what: "Folder mode is good for local dev and tests. Redis mode where the graph sets are hot
deployed is for production as it adheres to cloud native principle. i.e. ephemeral local storage for POD and there
is no need for NFS and shared persistent storage." Until then the guides described the two modes side by side and
gave no advice.

- **The AI agent guide.** The section on hot deployment says, where it tells the reader to mount the folder as a
  persistent volume, that this is the folder mode and that the deployment store is the recommendation for
  production. The section on the deployment store gains the paragraph *Which mode to use* and the row
  *Recommended for* in the comparison of the two modes.
- **The configuration reference.** `graph.hot.store` gains the paragraph *Which value to use*, and
  `location.graph.deploy` a paragraph that names the folder mode and the recommendation.
- **The first-graph guide.** Its sentence on the deployment store states the recommendation.
- **The crate's README.** It names the Java ledger's ADR-0042 beside RFC-0021 and states the recommendation.
- **The root README and the getting-started guide.** Where they list the crate they say that it is the
  recommended mode of hot deployment for production. The Java repository's twin of this is its index of
  extensions, which this repository does not have.
- **The starter scripts' README** is the Java repository's file, byte for byte, taken from the commit of #755,
  which was open when this increment was written.
- The texts are the Java texts. No claim joins the registry, as none did in the Java repository. The help page
  `help deploy` and the comments of the shipped configuration files name both modes without advice and are
  unchanged, as in the Java repository.
- **Also touched.** CHANGELOG Unreleased, `Documentation` item 2.
- **Not in this increment.** The ledger: the decision is the Java ledger's ADR-0042, and this repository's ledger
  holds no entry for hot deployment.

Gates: `cargo fmt --all --check` (no source changed); `scripts/check-doc-claims.py` (94 claims pinned on both sides);
`scripts/check-llms-links.py` (40 references); `mkdocs build --strict`, with the new row and the new paragraphs read
in the built pages; the contract provider's tests, whose snapshot embeds the guides. The workspace tests were not run
for a change to prose alone and are left to the pull request's checks. The starter scripts' README equals the file of
the Java repository's commit for #755; it is compared with the Java `main` again once that pull request is merged.

## Increment 251 — one Test Reports page in place of the reports' navigation entries (2026-12-18)

The twin of mercury-composable #756, on the maintainer's word for both repositories: "As the number
of test-reports increase, it is harder to navigate from the "Reference" tab's left navigation panel. I would
suggest putting a "Test Reports" selection in the left navigation panel instead of all the individual reports.
Selecting the "Test Reports" section, the "Table of contents" can see individual report names." The site's
Reference tab listed twelve reports one by one, between the reference pages and the ledger.

- **The page.** `docs/test-reports.md` lists the 13 reports in three groups - interoperability between the
  runtimes, AI agents and the AI companion, observability - oldest first within a group. Each report has a
  heading of its own, with its date, what it covers and a link, so the page's table of contents is the list of
  reports. The report on the canonical package was never in the navigation and is on the page. The page points to
  the Java repository's page, since a run that drove both engines is recorded once, in the repository that led it.
- **The navigation.** `mkdocs.yml` has one entry, `Test Reports: test-reports.md`, in place of the twelve, and the
  reports are named under `not_in_nav`. The page is not `docs/test-reports/index.md`: with the theme's
  `navigation.indexes` a page of that name becomes the index of its section, and as a direct entry of the
  Reference tab it took the place of the tab's label and left the list.
- **A report's own page.** MkDocs builds a page that is outside the navigation with no active tab and an empty
  left panel. The hook `scripts/site_navigation.py`, registered under `hooks:`, marks the Test Reports entry as
  the active one while a report is rendered, and takes the mark off afterwards; one rule in `docs/css/extra.css`
  gives an active entry whose page is not the one shown the colour of the active link. A report then shows the
  Reference tab and the left panel, with Test Reports highlighted and a link back to the list. The hook is the
  Java repository's file, byte for byte.
- **The check.** `scripts/check-test-reports.py` fails when a report under `docs/test-reports/` has no entry on
  the page, or the page links a report that does not exist. It is a step of the `docs` workflow. The Java
  repository carries the same check inside its `check-doc-canon.py`, a script this repository does not have.
- **Also touched.** CHANGELOG Unreleased, `Documentation` item 3.
- **Not in this increment.** The reports themselves, and the snapshot's `files.list`: the page is outside
  `docs/guides/` and `docs/test-reports/`, and no packaged page links to it.

Gates: `cargo fmt --all --check` (no source changed); `scripts/check-doc-claims.py` (94 claims pinned on both sides);
`scripts/check-llms-links.py` (40 references); `scripts/check-test-reports.py` (13 reports, each with an entry), with
two controls - a report without an entry and an entry without a report each fail it; `mkdocs build --strict`; the
contract provider's tests. The built site read page by page: the Test Reports entry is the active one on 14 of 59
pages, the 13 reports and the page itself, each under the Reference tab, and no page is without an active tab; the
same build without the hook, as the control, has the entry active on the page alone and 13 pages without an active
tab. In a browser on the served site: the left panel of the Reference tab holds one entry for the reports, the
page's table of contents lists the three groups and the 13 reports, and on a report's page the entry is the one
highlighted and leads back. The workspace tests were not run for a change to the site alone and are left to the
pull request's checks.

## Increment 252 — every Redis client on a regular Redis with replicas and on a Redis Cluster (2026-12-18)

The maintainer's rule for the family, 2026-12-18: "for consistency and deployment to different cloud
operators, all redis client in the mercury repos (Java, Rust, Python and Node) should support both regular
Redis with replicas for failover and Redis cluster for sharding." The survey of this repository, by reading
every main source that opens a Redis client, found two outside the rule: the graph state store, with a
`ConnectionManager` of its own, and the store of sync-over-async, which built a standalone backend on purpose.
The cache and the deployment store connected through `mercury-redis-connection` already. The twin of
mercury-composable #757 (the state store), #758 and #759 (the `READONLY` rule).

- **The state store.** `mercury-minigraph-state-redis` builds a `RedisBackend` from the plain `redis.*` keys,
  lazily and once, and sends every command through `attempt`: the `SETEX` as idempotent, the consume as not.
  The consume-once fallback for a server older than Redis 6.2 is one script, `CONSUME_SCRIPT`, the Java
  store's text, in place of `MULTI`/`EXEC`. The store keeps its own statuses and texts. `cluster()` says
  which topology it met, and `force_consume_strategy` is a test hook.
- **The store of sync-over-async.** `ReturnRouteStore::connect` builds its backend with `RedisBackend::connect`,
  so the two `soa.redis.cluster.*` keys decide, as the configuration reference said they did.
- **The `READONLY` rule** (`backend` module docs, *Failover of a regular Redis*). A managed connection is held
  in a slot with a generation and the time it was opened. A `READONLY` reply opens it again through the
  endpoint, one caller at a time, and the refused operation is sent once more, whatever its `Replay`: the
  server refused it before running it. A connection younger than `READ_ONLY_RESET_HOLD`, one second, is kept.
  `is_read_only` reads the refusal in the four forms a server gives it: the reply to a plain write; the reply
  to a script at its first write, which a server older than Redis 7 wraps in the script's error; a write
  queued in an atomic block, which the `redis` crate reports as an aborted transaction; an `EXEC` that names
  the reason. A plain batch of several commands is refused command by command, so `query_pipeline` sends it
  again only when it is an atomic block, and `query_pipeline_idempotent` always. The refusal is classified
  503 `Redis unavailable - READONLY ...`. `ConnectionLifecycle::read_only_resets` counts the renewals. The
  heartbeat pings the live connection.
- **What a server answers was asked of a server.** A Redis 7.4.12 and the Java tests' embedded Redis 6.2.11,
  each made a read-only replica: a plain write, a script, a write queued in `MULTI`, and an `EXEC` after the
  role changed. In each case nothing was written. The first form of the rule read only the reply's code, and
  the test double answered a queued write with `QUEUED`, which no server does: with the double corrected, the
  cache's list push and the queue push of sync-over-async - both atomic blocks - answered 500 across a role
  swap. On the real pair that was 28 of 28 queue pushes after the swap, and never a recovery.
- **The test double.** `REPLICAOF host port` makes it a read-only replica and `REPLICAOF NO ONE` a primary
  again; a write queued on a replica is refused and its block discarded at `EXEC`; a block queued before the
  role changed is discarded with the reason; a refused script is answered by the double's version.
  `BounceProxy::retarget` leads every new connection to another server and leaves the open ones.
  `ScriptServer` gains `get` and `del`.
- **The tests.** `redis-connection/tests/read_only_failover.rs`, eight tests on two doubles behind a relay.
  `minigraph-state-redis/tests/redis_state_store_topology.rs`, forty records under both consume strategies,
  on the double or on the server that `MERCURY_TEST_REDIS` names; `redis_state_store_legacy.rs` reads three
  `EVAL` and no `MULTI` in the journal. `distributed-cache/tests/cache.rs`, step 15: a `PUT` and an `MPUT`
  refused by a read-only replica are 503. The deployment store's suites detect the topology of the server
  that `MERCURY_TEST_REDIS` names, and their own client is the shared backend's connection; on a cluster the
  hot-deployment scenario leaves out its two steps that take Redis away through a relay, since a cluster
  client reaches the nodes at their own addresses, and says so.
- **The guides.** Workflow suspension and the state store's README say that the store runs on both
  topologies, name the keys and the script; the configuration reference says the same of the state store and
  of the store of sync-over-async; the cache guide has a section *Failover of a regular Redis with replicas*;
  the `mercury-redis-connection` README names its four dependents and the rule. The texts follow the Java
  texts where the engines agree. Where they differ the Rust text says so: this engine sends its atomic steps
  as `MULTI`/`EXEC` blocks and sends a refused `MPUT` once more, the Java engine sends scripts and lets the
  caller of a pipelined command see the refusal.
- **Also touched.** CHANGELOG Unreleased: `Changed` item 3, `Fixed` items 3 and 4.
- **Not in this increment.** The language packs' transcript stores, which are the next two pieces of the
  same rule. A finding left for the maintainer's word: the deployment store's health function can answer its
  first 503 after a cut without the reason, since `lost()` clears the two flags before it writes the problem
  (by reading; one run in nine on the cluster, in a step that a cluster run now leaves out).

Gates: `cargo fmt --all --check`; `cargo clippy --workspace --all-targets --locked --offline -- -D warnings`; `cargo
test --workspace --locked --offline` (178 suites, 913 tests passed, none failed, 11 ignored: the 904 of Increment
249, eight more in `read_only_failover.rs` and one in `redis_state_store_topology.rs`); `cargo audit` (317 locked
crates, no advisory, no yanked version; `Cargo.lock` gains the state store's dependency on the shared crate and no
new crate); `scripts/check-doc-claims.py` (94 claims pinned on both sides); `scripts/check-llms-links.py` (40
references); `scripts/check-test-reports.py` (13 reports); `mkdocs build --strict`; the contract provider's tests.
The controls, each seen to fail: `read_only_failover.rs` with the rule off, three of its first four tests; the
atomic block before the aborted transaction was read (500, `Transaction aborted`); the plain batch before the
batch's reply was read (an empty reason); the script on an older server with the wrapped form not read. On Redis
7.4.12 in containers - a cluster of three masters with a replica each, and a primary with a replica behind a relay
that plays a managed primary endpoint: the state store's topology test on the double, on the pair's primary and on
a cluster node, with a standalone client forced onto the cluster node as the control (`Moved` at the first
persist); the store of sync-over-async on the cluster, 400 of 400 steps and 40 of 40 wake-ups, against 288
failures with the standalone backend; the state store across a failover in four forms - connections dropped, a
role swap with the connection left open (30 of 30 refused before the rule, none after), a manual failover of a
cluster shard, a cluster master stopped (one command timed out, every write accepted after 6.9 seconds) - with
every record suspended before the failover resumed after it; the queue push of sync-over-async across a role swap,
36 of 36 with the queue holding 36, against 28 of 28 refused with the block not recognised; the deployment store's
suites on the pair's primary, and five times on a cluster node. What a read-only replica answers to a plain write,
a script, a queued write and an `EXEC` was asked of a Redis 7.4.12, and for a script of a Redis 6.2.11 too. The
probes are scratch tests, copied into a crate for one run and removed; none is in the tree.

## Increment 253 — the deployment store's health answer always carries its reason (2026-12-18)

The twin of mercury-composable #760, on the maintainer's word ("Fix it") for a finding of Increment 252: the
health function of the deployment store could answer its first 503 after a cut without the reason.

- **The cause.** The subscriber held what it knows in three places - two flags and the problem's text - and
  the health function read them one after the other. `lost()` cleared the flags before it wrote the problem,
  so a read between found an instance that is not subscribed and no reason, and the function answered its
  fallback, `the reconcile is not finished`.
- **One value.** `Status` holds the count of the subscriptions, the two flags and the problem under one lock:
  `lost`, `established` and `found` each change it in one step, and the problem is there exactly while the
  instance is not subscribed or not reconciled. The health function reads `problem()` once and has no
  fallback text. `is_subscribed` and `is_reconciled` are left to the tests.
- **A reconcile that ends late changes nothing.** The worker's `Work::Reconcile` carries the count of the
  subscription it follows, and `found` keeps a result only while that subscription is the live one. Before, a
  reconcile that ended after its subscription was lost marked the instance reconciled and cleared the
  problem: with a later subscription established, before that one's reconcile had finished; with none yet,
  the instance answered the fallback text until it was subscribed again (the second by reading).
- **A subscriber that is closed** says `not subscribed to ... - the subscription is closed`.
- **The test.** `a_reconcile_that_ends_after_its_subscription_was_lost_changes_nothing` holds each reconcile:
  the first is entered, the relay takes Redis away and brings it back, the first ends, and when the second is
  entered the instance is not reconciled and says that the reconcile that follows is not finished.
- **Also touched.** CHANGELOG Unreleased: `Added` item 2, the health function's entry and the count of the
  tests, since the store is unreleased.
- **Not in this increment.** The Java engine's half is mercury-composable #760. No guide changes: the actuator
  guide's table of the function's answers stands.

Gates: `cargo fmt --all --check`; `cargo clippy --workspace --all-targets --locked --offline -- -D warnings`; `cargo
test --workspace --locked --offline` (178 suites, 914 tests passed, none failed, 11 ignored: the 913 of Increment
252 and the new one); `cargo audit` (317 locked crates, no advisory); `scripts/check-doc-claims.py` (94 claims
pinned on both sides); `scripts/check-llms-links.py` (40 references); `scripts/check-test-reports.py` (13 reports);
`mkdocs build --strict`; the contract provider's tests. The controls, each on the code as it was: the new test
fails, the instance being reconciled while the reconcile of the live subscription is held; and a scratch test,
copied in for one run and removed, read the three places from four threads as the health function did while the
relay dropped the connection 200 times - 1,405 of 1,378,275 reads that found the instance unhealthy found no
reason. The same hammer on the Java engine, through its health function: 3,214 of 1.18 million 503 answers without
a reason before, none of 1.23 million after. Not run: the suites against a server in a container; the change
touches no Redis call.

## Increment 254 — the engine side of the ask-a-person protocol: `mercury-ask-person`, `x-iteration-index` and three reference graphs (2026-12-24)

The twin of mercury-composable #764 and #765, on the maintainer's word ("Start the Rust twin"): step 3 of the
build of RFC-0022 of the Java repository's register. The proposal is open - its decision follows the live
drive - and until then the released hold path is ADR-0039's.

- **The crate.** `extensions/ask-person` is `mercury-ask-person` (the library `ask_person`), the workspace's
  31st member and its sixteenth published crate. It holds the engine's three functions, each reached with
  `graph.task`: `ask.person` checks a node's input, issues the resume token and publishes one `question`
  message in the format `ask-person/1`; `ask.answer` verifies a reply and publishes the `answer` message before
  it returns; `notify.person` publishes one `notification`. Each module names the Java class it ports;
  `value.rs` is this port's own, the map access and the Java string rules over `rmpv::Value`.
- **The token.** `v1.<payload>.<mac>`: the canonical JSON of the graph, the transaction, the question and the
  expiry, an HMAC-SHA256 under `ask.token.key`, base64url without padding and in one spelling.
  `ask.token.previous-key` verifies during a rotation. The HMAC and its comparison are `ring`'s, the library
  that the engine's TLS stack links, so the lock file gains one package, the crate itself.
- **The publisher.** The crate links no Kafka client. `Publisher` is a trait, and the platform's sends to the
  route that `ask.publish.route` names, by default `simple.kafka.notification`, waits ten seconds for the
  answer and logs a status and never a message.
- **The contract as cases.** `tests/resources/vectors/ask-person-vectors.json` is the Java repository's file,
  byte for byte, 105 cases: 2 of a token issued and 17 of a token verified, 34 of `ask.person`, 33 of
  `ask.answer`, 5 of `notify.person` and 14 of what a consumer does with a message. The test pins the six
  counts. Every case passed on the first run of this implementation.
- **`x-iteration-index`.** `graph.task` sets the header on a request that is one iteration: the element's
  position on a node with its own `for_each`, and the run's position (`model.iteration_index`) on a node of a
  subgraph that a parent's `graph.extension` node runs for each element. The node's own element is the value
  when both apply, and a value that a node's input mapping gave the header is left out. `ask.person` refuses
  such a request with 400 before anything is published: one question for each suspension. The four fixtures
  `unit-test-context-1` to `-4` are the Java test's, so the compiler test's count of the manifest's graphs
  moves from 107 to 111.
- **The graphs.** `contract-review`, `order-assistant-next` and `plan-assistant-next` in the Playground example
  are the Java example's files, byte for byte, beside the shipped `order-assistant` and `plan-assistant` until
  the live drive. The example links the crate and `mercury-minimalist-kafka`, whose producer is off in its
  `application.yml`, so it starts without a broker; `ask.token.key` comes from `ASK_TOKEN_KEY` and has no
  default. `tests/ask_protocol_graphs.rs` runs twelve scenarios with a recorder on the publish route
  (`tests/common/ask_publisher.rs`) and a signing text that is random for each run; the model double can be
  taken down for the run that fails after the answer.
- **What the port decides for itself.** `ask.resume.url` is read as text, as an Event-over-HTTP target is,
  where Java parses a URI; a `ttl` that is neither text nor a number is quoted in the refusal as its JSON. The
  crate's README states both under *Where this engine differs*.
- **Also touched.** The headers guide (the three routes and the header), the skills reference, the
  configuration reference (the six keys under a heading of their own), the getting-started guide and the root
  README (sixteen crates), the example's README and its graphs' README, `memory/instructions.md`, and CHANGELOG
  Unreleased `Added` items 3 to 5.
- **Not in this increment.** The Java draft guide `ask-a-person-protocol.md` is not copied: the pages it stands
  beside there - Ask a Person and the agent guides - are not on this site, so the crate's README and the
  example's graph README are the reference here, and both name the Java page. The Java example's READMEs and
  that guide still say that this port does not ship the graphs, which is a change for the Java repository. The
  build's next steps are the packs' `minimalist-kafka`, the Inbox dashboard, the Simple inbox and the live
  drive.

Gates: `cargo fmt --all --check`; `cargo clippy --workspace --all-targets --locked --offline -- -D warnings`; `cargo
test --workspace --locked --offline` (183 suites, 942 tests passed, none failed, 11 ignored: the 914 of Increment
253, this crate's 27 and the example's one); `cargo audit` (318 locked crates, no advisory and no warning;
`Cargo.lock` gains the new member and no other crate); `scripts/check-doc-claims.py` (94 claims pinned on both
sides); `scripts/check-llms-links.py` (40 references); `scripts/check-test-reports.py` (13 reports); `mkdocs build
--strict`; `cargo package --list` for the new crate. The controls, each restored and its suite passing again. For
the header: with the change set aside the case of a node's own fan-out fails, no header where `0` is expected; with
the rule for an author's own mapping removed that case fails, the mapped value arriving. For the crate: three
expectations of the vector file changed in turn fail one of the 34 `ask.person` cases and two of the 33
`ask.answer` cases, and a verification that accepts every signature fails the token's test. For the graphs, each
changed in a copy that was restored and compared with the Java file again: the gate left open answers a second
reply with 400 where 409 is expected; a refusal staged without its status answers 200 where 400 is expected; a
report sent by every run of `order-assistant-next` tells somebody about a run that asked nobody. Live, a copy of
the example's binary with a broker and a Redis from the Java repository's helpers and a signing text that is random
for the run: `contract-review` puts one record on the topic `ask-person`, with the headers `spec`, `type`,
`graph_id`, `cid` and `traceparent`; a poll without a token answers `waiting`; a reply whose choice is not an option
answers 400 and leaves the question open; the reply answers 200 with the decision, and the same reply again 409;
the topic `notify-person` holds the answer and the notification; no line of the log holds the token, an answer or
the id of who answered. Without `ASK_TOKEN_KEY` the run stops with 500, `ask.token.key is not set`; with the
producer off it stops with 503, one WARN names the publish route's status, and the topic gains no record. Not run:
the two agent-loop graphs with a model; a gateway, which the build has not reached; the packaging gate with its
build, which is a release's; the live drive beside the Java engine, the build's seventh step.

## Increment 255 — the health probe of an application that only produces takes the certificate's switch (2026-12-24)

The twin of mercury-python #122 and mercury-nodejs #177, on the maintainer's word in the Java repository for a gap
that the build of the Node.js pack's Kafka extension found in the packs' health probe: "please fix as per your
recommendation". The packs took their probe's list of names from this engine.

- **The cause.** `health_probe_config` builds the probe of `kafka.health` from the consumer's template, and from
  the producer's when the application only produces. From the producer's it kept `bootstrap.servers`,
  `client.id` and the keys that begin with `security.`, `sasl.` and `ssl.`. `enable.ssl.certificate.verification`
  begins with none of them, so a producer whose template switched the verification of the server's certificate
  off reached its cluster while the probe verified.
- **The fix.** The filter is `probe_of_producer`, a function of its own, and it keeps the switch.
- **The scope here is the smaller one.** With a consumer the probe takes the consumer's whole template, less
  `group.protocol`, so it had the switch. The packs filter either template by the same list, so their gap was
  the whole of it; each pack holds its fix by a case of the vector file that the two share.
- **The test.** `the_probe_of_a_producer_keeps_the_certificate_switch`: a producer's settings with the switch,
  with `enable.idempotence`, whose name begins the same way, and with `acks` and `linger.ms`; the probe keeps
  the five that say how the cluster is reached, the switch among them.
- **Also touched.** CHANGELOG Unreleased: `Fixed` item 5.
- **Not in this increment.** No guide changes: the guide's health section follows the Java page and names no
  key of the probe. The Java engine's client has no such setting.

Gates: `cargo fmt --all --check`; `cargo clippy --workspace --all-targets --locked --offline -- -D warnings`; `cargo
test --workspace --locked --offline` (183 suites, 943 tests passed, none failed, 11 ignored); `scripts/check-doc-claims.py`;
`scripts/check-llms-links.py`; `scripts/check-test-reports.py`; `mkdocs build --strict`. The control, on the code
as it was: the new test fails, the switch not being among the keys that the probe keeps; restored, it passes.
Not run: a TLS cluster with a certificate that does not verify; `cargo audit`, the lock file being as it was.

## Increment 256 — the Simple inbox, a sample gateway of the ask-a-person protocol (2026-12-25)

The twin of the Java `extensions/simple-inbox`, the sixth step of the build of RFC-0022, which is open in the Java
repository's register. On the maintainer's word there, while the Java module was built, the Simple inbox is a
sample gateway among the extensions and not an example: a working utility that an auto-pilot AI agent and a
person use together to screen an inbox and answer its questions.

- **The application.** `extensions/simple-inbox` is the crate `simple-inbox`, a library target with a binary,
  not published, as `extensions/api-playground` is not. It links `mercury-minimalist-kafka`, whose flow adapter
  binds the question topic and the notify topic to `simple.inbox.intake` under the consumer group
  `simple-inbox`, and `mercury-ask-person` for the message check of a consumer. A timer sends
  `simple.inbox.sweep` an event every 30 seconds. No crate is new to the workspace: `jiff` gives the machine's
  offset of UTC, and the folder's file work runs in the runtime's blocking pool.
- **What it writes.** A question becomes a Markdown file in `simple.inbox.folder`, named by the message's local
  time and the graph, with one `curl` command for each way to answer it. The answer message marks the file's
  state line and adds who answered and when; a notification becomes a file of its own; a sweep marks an open
  question whose expiry has passed. A message whose file exists changes nothing, an answer without a file is
  kept until its question arrives - 1,000 at most - and the first answer to arrive stands. The application never
  deletes a file.
- **What a message cannot do.** Every word of a command is quoted for a POSIX shell, and a resume link whose URL
  or headers hold a control character is refused, so a message cannot write a command that runs anything but
  the reply. Only letters, digits, the hyphen and the underscore of a graph's id reach a file name. The log
  names a message's type, outcome and file and never holds the message.
- **The contract as cases.** `tests/resources/vectors/simple-inbox-vectors.json` is the Java repository's file
  byte for byte, 33 cases of 128 steps, written there by `scripts/generate-simple-inbox-vectors.py`, an
  implementation of its own. A case is a run in an empty folder - messages at a time of the clock, sweeps,
  restarts, and what a person does to a file by hand - and the files that the folder then holds. The port
  passed the 31 cases of the file as first written on its first run.
- **What the port settled, in both engines.** The script, the Java module and this port could differ in three
  points, and two cases were added for them: a text is blank when it holds nothing but the 24 characters of
  white space that the Inbox dashboard of the language packs takes off a text; a details text is shown when
  something is left of it as a paragraph; the keys of a facts block and the headers of a command are in the
  order of their UTF-16 code units, as Java orders strings. Both cases failed here and in the Java module until
  each took the rule.
- **Decided in the port.** A time is read by the crate's own calendar arithmetic, so the whole of year 9999 is
  accepted as in Java. A file whose name is not UTF-8 is skipped when the folder is read. A function finds the
  application's inbox at its first event. The line of a folder that cannot be written holds the kind of the
  failure and its reason, without a path.
- **The run,** on a local broker and Redis beside the Java engine's Playground example: `contract-review` asked
  and the file was there; the file's own command, its placeholders replaced, was answered 200 with the decision;
  the answer message marked the file and the notification became a second file; the same command again was
  answered 409; no log held the token. The gateway was stopped, a question was asked, and after its start the
  file was written; the timer marked an open file with an expiry in the past, put into the folder by hand. Two
  refused records were retried three times and written to `simple-inbox-dlq`. The application listens on no
  port. The first question and the first answer reached it about three seconds after they were published, and
  a tenth of that after its restart; the cause was not looked into in this increment. On the maintainer's
  word, 2026-12-25, it is investigated during the live drive, the build's seventh step, after the code is
  complete.
- **Seen in passing, not changed:** the dead-letter line of `mercury-minimalist-kafka` prints the topic as
  `Some("simple-inbox-dlq")`; and linking `mercury-ask-person` for its message check also registers the engine's
  three functions in the gateway, as the Java dependency does.
- **Also touched.** The workspace's `Cargo.toml` and `Cargo.lock`, one member and one package; CHANGELOG
  Unreleased: `Added` item 6; the configuration reference's section *Simple inbox*; the root README's table of
  what the repository holds; the Playground example's graph README, which names the gateway that reads the
  two topics.

Gates: `cargo fmt --all --check`; `cargo clippy --workspace --all-targets --locked --offline -- -D warnings`; `cargo
test --workspace --locked --offline` (188 suites, 957 tests passed, none failed, 11 ignored; of this crate 7 unit
tests, 5 of the functions and 2 of the vector file); `cargo audit` (319 crates, no finding);
`scripts/check-doc-claims.py`; `scripts/check-llms-links.py`; `scripts/check-test-reports.py`; `mkdocs build
--strict`. The controls: four drifts planted in the vector file - a character of a file, an outcome, a refusal's
reason, a sweep's list - failed four cases, and the file was restored byte for byte; the two added cases failed
on the port as it was, 2 of 33, and pass. Not run: the gateway on a broker after the port took the two rules,
where the binary was only started without one; the gateway beside the Inbox dashboard, which is the live drive
of the build's seventh step; an agent that screens the folder; a broker with TLS or SASL.

## Increment 257 — the Simple inbox's first delivery, measured: its topics are created before the gateway starts (2026-12-25)

On the maintainer's word in the Java repository ("Write it up"), after his experiment answered what Increment 256
left open: in its run the first question and the first answer reached the gateway about three seconds after they
were published. The twin of the note in the Java repository's design spec.

- **The experiment** is his: "creating a new topic first. Then have a consumer subscribes to the topic. When a
  producer publishes the first message. Check the time between message publication and reception." On a local
  broker, with the topic created first, a plain librdkafka client, with no code of the engine, received the
  first message 14 ms after its publication and the later ones after about 10 ms. The gateway, built from
  `main`, wrote three questions 23, 12 and 11 ms after their publication.
- **The control** is the condition of Increment 256's run, the topic absent at the subscription. The plain
  client received the first message after 1.2, 4.5 and 2.8 seconds in three runs, and the gateway after 1.1
  seconds; every message after the assignment took about 10 ms.
- **The cause is the group protocol and not the gateway.** Under the consumer group protocol a member that
  subscribed before its topic existed is given the topic's partition at its next heartbeat, and the heartbeats
  are five seconds apart: the broker's log of Increment 256's run has the creation of each topic at the Java
  Playground's first publish and the group's new assignment 3.05 and 3.13 seconds later. Under the classic
  protocol (`KAFKA_GROUP_PROTOCOL=classic`) the gateway wrote its first question 4.0 seconds after its
  publication, in one run: the client found the new topic within a second and joined the group, and the broker
  holds the first rebalance of a new group for three seconds.
- **The Java gateway did not show it,** because the Java client's consumer has a broker that creates topics
  create a subscribed topic at the subscription (`allow.auto.create.topics`, on by default in the Java client
  and off in librdkafka). Started with its topics absent, it wrote its first question after 44 ms.
- **Nothing is changed in the engine.** The maintainer: "Generally in the field installations, Kafka topics are
  created administively ahead of application startup." A consumer that creates its topics is the Java client's
  default and not a rule of the engines, so the difference is stated where a reader meets it.
- **The change.** `extensions/simple-inbox/README.md`, *What to know*: the topics are created before the gateway
  starts, with the reason and what the Java gateway does. CHANGELOG Unreleased: `Added` item 6 gains the same
  as a READ.

Gates: `scripts/check-doc-claims.py`; `scripts/check-llms-links.py`; `scripts/check-test-reports.py`; `mkdocs build
--strict`. No source file changed, so cargo's gates were not run again. Every process of the experiment was
stopped by its id. Not run: a second run under the classic protocol; a broker that does not create topics; the
live drive, which creates its topics first.

## Increment 258 — the ask-a-person protocol is decided: the texts name ADR-0043 of the Java ledger, and the site gains the guide *Ask a Person on a Topic* (2026-12-25)

On the maintainer's word in the Java repository ("Do the Rust twin"), after he accepted the protocol there:
"promote RFC-0022 as ADR since live drive is successful" (mercury-composable #773, squash `527cceb91`). RFC-0022
is a proposal of the Java repository's register and is now its ADR-0043, which supersedes its ADR-0039. This
repository's ledger is a sequence of its own and gains no entry: the decision is recorded once, in the repository
where it was raised, and this engine's part of it is Increments 254 to 257.

- **What was false.** Texts here said that RFC-0022 is open, that the proposal is decided after its live drive, or
  that the three graphs stand beside the shipped ones until the protocol is proven by its live drive. The drive
  ran on both engines on 2026-12-25 and the proposal is decided.
- **The change, 26 statements in 18 files.** Each names the decision: the root README (the crate's line and the
  Simple inbox's row); the configuration reference (the leads of the two sections); the reserved names (two
  pointers, as the Java page has them, with the ledger named); the READMEs of `extensions/ask-person` and
  `extensions/simple-inbox`; the example's README, its graphs' README, and the comments of its manifest, its
  `application.yml` and its `graphs.yaml`; the crate documentation of the two extensions and two comments of the
  example; the comment of the Simple inbox's `application.yml`; the `description` of the two crates' manifests;
  and the structure lines of `memory/instructions.md`. The crate's README says what the Java module's says:
  accepted on 2026-12-25, not released yet, and ADR-0039's extensions stay in the language packs until they are
  retired. "The draft guide" is "the guide", since the Java page is no longer a draft. The example's two READMEs
  say that the three graphs were driven live on this engine, and the first names the Java repository's report.
- **A decision of the Java ledger is named with its ledger,** as "ADR-0043 in the Java repository's ledger" or
  a short form of it in a comment, since this repository's ledger has numbers of its own.
- **Not changed.** The three graph models, which are the Java example's byte for byte and say in their `purpose`
  that they stand beside the shipped graph until the protocol is proven by its live drive; the retirement step
  renames them. The earlier items of the CHANGELOG and the entries of this ledger, each as written at its change.
  The source comments, the tests and the vector files that name RFC-0022 as a pointer.
- **The guide, on the maintainer's word** ("yes please add the "ask a person on a topic guide" for Rust and open
  the PR with it"). The thread of this work had left the question for the day the Java page leaves its draft
  state, which was the promotion. `docs/guides/ask-a-person-protocol.md` is the Java page's text with twelve
  differences, each for a reason that the rule for the guides names. The decision, the register, the design
  spec, the live drive's report, the earlier design's page and the dashboard's two contract pages are the Java
  repository's, so each is named with it or linked on its site. The extension and the gateway are crates, and
  linking the extension needs a reference from `main.rs`. The configuration file is YAML. The run commands
  and the test are this engine's. One note says that the topics are created before the Simple inbox starts,
  since the first delivery differs by the Kafka client (Increment 257). The protocol, the messages, the hold
  path's nodes, the design rules, the Simple inbox's file and the agent's rules are the Java text unchanged:
  the graph models and the two vector files are the same files in both repositories, and the statuses were
  the same in the live drive.
- **The page is wired** into the navigation under *Layer 3*, the index page, `docs/llms.txt` and the contract
  snapshot's `files.list`. The READMEs of the two crates and of the example's graphs point to it in place of
  the Java site's page.
- CHANGELOG Unreleased: `Documentation` item 4.

Gates: `cargo fmt --all --check`; for the three crates whose files changed - `mercury-ask-person`, `simple-inbox`
and `minigraph-playground` - `cargo clippy --all-targets --locked --offline -- -D warnings`, `cargo test --locked
--offline` (18 test binaries, 48 tests) and `cargo doc --no-deps` with warnings denied; `scripts/check-doc-claims.py`;
`scripts/check-llms-links.py` (41 references); `scripts/check-test-reports.py`; `mkdocs build --strict`, the built
page read; `cargo test` of the contract provider, which fails without the page in `files.list` and passes with
it; the CHANGELOG's released sections against `v4.12.33`. Not run: the workspace's clippy and tests, since the
changes in the three crates are comments and descriptions.

## Increment 259 — a comment travels: the `comment` type of the ask-a-person protocol, its contract and the Simple inbox's half (2026-12-25)

On the maintainer's word in the Java repository ("start step 8 please"): the eighth step of the build of the
ask-a-person protocol, ADR-0043 in the Java repository's ledger. This Increment is the twin of the Java change
(mercury-composable #774), built from the same two vector files in the same sitting. The Inbox dashboard's
half, in the two language packs, is the step's next change.

- **What a comment is.** The fourth message type of the format `ask-person/1`, which a gateway and not the
  engine publishes to the notify topic, so that a comment or a hand-over that is written in one gateway shows
  in the others. It names its question, its `text`, who wrote it (`by`) and optionally `refer_to`, the name of
  whoever is asked to follow up. It carries no token and resumes no graph. The Java repository's design spec
  holds it as section 9.7, and the maintainer's confirmation of the event flow and his agreement to the two
  points that no ruling covered as R20: a gateway publishes its comments to the notify topic that its
  configuration names, and the Simple inbox publishes the comments of its files by its sweep.
- **The engine crate.** `MessageCheck` of `mercury-ask-person` says what a comment needs - its question, its
  text and its writer - and the crate exports `COMMENT`. The three functions are unchanged: the engine neither
  publishes nor reads a comment. `ask-person-vectors.json` is the Java repository's file byte for byte, 109
  cases; the case of the reserved type that was ignored is accepted now, and three refusals are new.
- **The Simple inbox.** `comment.rs` is the port of the Java `InboxComment`: a line of a file as a message, and
  a message as a line. A person or an agent writes `- YYYY-MM-DD HH:MM name: text` below the file's last
  comments heading; `name (ai)` is an agent; `@name` at the beginning of the text is the comment's `refer_to`.
  The id is the first 32 hexadecimal characters of the SHA-256 of the question's id and the line's parts, so
  the file is all that the gateway needs. A comment of another gateway is written as
  `- YYYY-MM-DD HH:MM [gateway] name (kind): text`, once, and a line whose name begins with a bracket is never
  published.
- **The sweep** returns the files that it marked expired and the comments that it has not published, and is
  told which the publisher took. It reads the file of every open question, and of a question that the inbox
  marked answered or expired until it finds no new comment there. `InboxSweep` publishes through
  `simple.kafka.notification` to the topic of `simple.inbox.comment.topic` and stops at the first comment that
  the broker did not take.
- **Where the port differs from the Java module, and why.** A line is read by hand and not by a pattern, since
  the workspace's crates hold no pattern library that the gateway links. The SHA-256 is `ring`'s, which
  `mercury-ask-person` and the TLS stack link already, so the lock file gains one line and no crate. A comment
  line's time is read in the machine's zone by `jiff`: a time that the zone has twice is the earlier one and a
  time that it skips is read with the offset before the gap, which is what the Java `LocalDateTime.atZone`
  does. The vector file runs on fixed offsets, so no case holds that rule.
- **The contract.** `simple-inbox-vectors.json`, 55 cases of 245 steps, the Java repository's file byte for
  byte. The port passed the 55 on its first run. The six drifts that were planted in the Java module - the
  punctuation after a name, a closed question that is not read, the inbox's own comment that is not
  recognised, a line of another gateway that is published, an id without the kind, the blank line before a
  comment - were planted here and failed 2, 2, 2, 4, 12 and 5 cases, the counts of the Java module.
- **The run,** on one broker beside the Java engine's Playground example, the topics created first. A hand-over
  written into the file of an open `contract-review` question was on the notify topic 21 seconds later, at the
  next sweep, without a record key and with the headers `type`, `spec` and `graph_id`; it came back to the
  gateway and changed nothing. A comment as the dashboard will publish it, sent twice, became one line. Nothing
  was published again in the 40 seconds after. A comment written just before the reply was published after the
  answer had marked the file. The gateway's log held neither a token nor a comment's text.
- **The texts.** The crate's README, the guide *Ask a Person on a Topic* - the Java page's passage on comments,
  with the twelve differences of Increment 258 kept and one more, that the Simple inbox takes comments in both
  engines - the configuration reference with `simple.inbox.comment.topic`, `docs/llms.txt`, and the README of
  `mercury-ask-person`.
- **Checked:** `cargo fmt --all --check`; for `simple-inbox`, `mercury-ask-person` and `minigraph-playground`,
  clippy with warnings denied on every target, the tests (18 test binaries, 53 tests) and `cargo doc` with
  warnings denied for the two crates of the change.
- **Not built:** the Inbox dashboard's half. **Not run:** two gateways that exchange comments, which waits for
  it; a broker with TLS or SASL; a zone with a change of its offset at the time that a comment line names.

## Increment 260 — the guide and the Simple inbox's README say that the Inbox dashboard takes comments (2026-12-25)

On the maintainer's word in the Java repository ("Start the packs", then "Please open the 4 PR"), after the
Inbox dashboard's half of the protocol's `comment` type was built in the two language packs (mercury-python
#125 and mercury-nodejs #179; step 8 of the build of ADR-0043 in the Java repository's ledger). Documentation
only: no crate changes.

- **What was false.** Three sentences here said that the dashboard's half is not built: the status block and
  the section *Comments* of `docs/guides/ask-a-person-protocol.md`, and the section on comments of
  `extensions/simple-inbox/README.md`.
- **The change.** The guide says that the `comment` type is built in both gateways - the Simple inbox of both
  engines and the Inbox dashboard of both packs - and what the dashboard does: it publishes the comments that
  people write in it, keeps the comments of every gateway, and assigns a question to whoever its latest
  comment with a `refer_to` names. The README says that the dashboard does what the Java Simple inbox does.
- **The link goes to the Java site,** to the section *Comments and follow-up* of the Inbox Dashboard API: the
  dashboard's two contract pages are the Java repository's and are not copied here, as Increment 258 set. The
  Java page's text links its own page; this is the one place where the two sentences differ.
- **Not changed.** The earlier items of the CHANGELOG and the entries of this ledger, each as written at its
  change: Increment 259 says that the dashboard's half is not built, which was so on its day.
- CHANGELOG Unreleased: `Documentation` item 5.

Gates: `scripts/check-doc-claims.py`; `scripts/check-llms-links.py`; `scripts/check-test-reports.py`; `mkdocs
build --strict`, the built page read; `cargo test` of the contract provider; the CHANGELOG's released sections
against `v4.12.33`; the Java site's page answers and holds the anchor that the guide links. Not run: `cargo
fmt`, clippy and the crates' tests, since no source file changed and the README is not part of the crate's
documentation.

## Increment 261 — the Playground UI is a shell and modules: one entry page, the config call, the consoles retired (2026-12-25)

On the maintainer's word in the Java repository ("Start the build of RFC-0024"): the first step of the build
plan of RFC-0024 in the Java repository's register - the shell, with the Playground as its first module - and
the twin of the Java change of the same day, mercury-composable #777. The web application is built in the
Java repository (`system/minigraph-playground-engine/webapp`) and deployed here by its
`npm run release:all`.

- **`crates/knowledge-graph/src/rest.rs`.** `get_ui_config` (`get.ui.config`, `GET /api/ui/config`) answers
  what the application is: `dev`, `name`, `panel_name` and `modules`, built by `ui_config` (Java
  `GetUiConfig.describe`). Development mode is `app.env=dev` and nothing else; the Playground is on offer
  and the panel name is reported in development mode alone. `get_index_html` serves `ENTRY_PAGE`,
  `/template/webapp.html`, in every environment and writes nothing into it. Gone: `PLAYGROUND_PAGE`,
  `PLAIN_PAGE`, `PANEL_NAME_TAG`, `with_panel_name`, the attribute escape and `get_ws_html`.
- **`crates/knowledge-graph/src/lib.rs`.** `GetUiConfig` is registered in every environment, as
  `GetIndexHtml` is; `GetWsHtml` is gone.
- **Resources.** `template/webapp.html` and the bundle under `public/assets/` from the Java webapp: the entry
  `index-BVH1qHHR.js` with `index-B5yYDaid.css`, the Playground's chunk `playground-COQ094Po.js` with
  `playground-CF9jpJMM.css`, `vendor-react-UGlzBQ7A.js` as a chunk of its own, and the router's and the four
  libraries' chunks under new hashes. Removed: `template/playground.html`, `template/index.html`,
  `template/ws-graph.html`, `template/ws-json.html` and `public/index.html`. The help mirror is unchanged.
- **`rest.yaml`** of the Playground example, the distributed-cache example and the starter template: the
  entry for `get.ui.config`, `get.index.html` bound to `/json-path` as well, and no `/api/ws/{id}` entry.
- **Tests.** `tests/home_page.rs`, rewritten: the function serves the deployed page as it is under
  `app.env=dev`, under `prod`, with a panel name and with no `app.env`; the answer of the config call under
  each; the page is the shell and has no panel-name tag; every asset it names is in the bundle and none is
  the Playground's; the old pages are gone and the crate has no static index page. One test holds both
  halves that flip `app.env`: as two tests they ran side by side and one read the other's override.
  `rest::tests`: four on `ui_config`, in place of the four on the panel-name tag. The starter template's
  test reads the page and the config call over HTTP.
- **Docs.** The configuration reference (`app.env`, `playground.panel.name`), *Playground and companion*,
  the AI agent guide's `rest.yaml` sample, *REST automation*, the reserved names (`get.ui.config` added,
  `get.ws.html` removed), the starter template's README and `application.yml`.
- **Why the page is not `public/index.html`.** In the Java engine `platform-core` and the event script
  engine each carry a page of that name, and the first one on an application's classpath is served; the Java
  change met it in a live run, after its unit tests had passed. The bundle has one layout for both engines,
  so the page is `template/webapp.html` here too.
- **Live.** The Playground example in a browser, in development mode with a panel name that holds markup
  and with `app.env=prod`: outside development the page shows the home view and fetches five files, none of
  them the Playground's; in development the Playground loads and connects, the panel shows the name as text,
  and a reload on `/json-path` opens the JSON-Path playground; `/api/ws/graph` answers 404 in both.
- CHANGELOG Unreleased: `Changed` item 4, with its upgrade notes.

Gates: `cargo fmt --all -- --check`; `cargo clippy --workspace --all-targets -- -D warnings`; `cargo test` of
`mercury-knowledge-graph`, `minigraph-playground`, `starter-graph` and `distributed-cache-example`;
`scripts/check-doc-claims.py`; `scripts/check-llms-links.py`; `scripts/check-test-reports.py`; `mkdocs build
--strict`; `cargo test` of the contract provider; the CHANGELOG's released sections against `v4.12.33`. Not
run: the other crates' tests beyond clippy, since no source of theirs changed but two comments in
`platform-core`.

## Increment 262 — the bundle holds the Inbox page, the web application's second module, which no engine offers yet (2026-12-26)

On the maintainer's word in the Java repository ("Start step 2"): the second step of the build plan of
RFC-0024 in the Java repository's register - the Inbox module - and the twin of the Java change of the same
day, mercury-composable #778. The module is written in the Java repository (`system/minigraph-playground-engine/webapp`,
`src/modules/inbox/`) against the Inbox Dashboard API that the language packs serve, and its bundle is deployed
here by that repository's `npm run release:all`. This increment changes files of the bundle and no source of a
crate.

- **`crates/knowledge-graph/resources/public/assets/`.** New: `inbox-p3jb71Bt.js` and `inbox-FZXiCQ04.css`,
  the Inbox module's chunk and its stylesheet. Renamed by their content: the entry `index-Da1tr0BA.js` (the
  shell's request and stream helpers, and the Inbox's description in the registry), the router's chunk
  `vendor-router-BleAgi0Z.js` (the module uses more of the router), and the Playground's
  `playground-Bh8v6ccu.js` (its Tools menu lists the page's other views). The other chunks, the notices file
  and the help mirror are unchanged.
- **`crates/knowledge-graph/resources/template/webapp.html`.** The entry page names the new entry and the new
  router chunk.
- **What a user sees.** Nothing yet. `get.ui.config` names `playground` in development mode and nothing
  else, so the page registers no Inbox module and fetches none of its files. An engine offers the module once
  it relays the page's calls under `/api/inbox/` to the dashboard: that is step 3 of the build, behind
  `inbox.ui.enabled`, and it is this repository's next share.
- **Where the page was checked.** In the Java repository: the web application's suite on a stand-in for the
  dashboard, and a browser against the Node.js pack's Inbox dashboard beside the Java engine's Playground
  example, with the development server's proxy in place of the relay.
- CHANGELOG Unreleased: `Added` item 8, and the size of the entry page in `Changed` item 4, 239 kB.

Gates: the deployed files against a fresh build of the Java branch, file for file, and the help mirror against
the Java help folder; `cargo test` of `mercury-knowledge-graph` and `minigraph-playground`, 34 test binaries and
176 tests, among them `tests/home_page.rs`; the CHANGELOG's released sections against `v4.12.33`. Not run:
clippy and the other crates' tests, since no source changed. One finding of the run: the engine crate's test
binaries and the Java engine module's suite both bind port 8090, so the two cannot run side by side - the first
run here failed on the port while the Java build ran, and passed alone.

## Increment 263 — an engine offers the Inbox page: the relay and the stream relay, behind `inbox.ui.enabled` (2026-12-26)

On the maintainer's word in the Java repository ("Start step 3"): the third step of the build plan of
RFC-0024 in the Java repository's register - the relay and the stream relay - and the twin of the Java change
of the same day, mercury-composable #779. The Inbox dashboard runs in a language pack, and an entry of
`rest.yaml` cannot name a function of another process, so the engine crate holds two functions that forward.
No file of the bundle changed: the page is the one of Increment 262.

- **`crates/knowledge-graph/src/rest.rs`.** `inbox_relay` (Java `InboxRelay`): the request as REST automation
  built it goes to the dashboard's function, and the reply's status, headers and body come back as they
  came. The target is the route the function was called by without `relay.` (`relay_target`), so `rest.yaml`
  is the one place that maps a URL to a function. A target that neither the Event-over-HTTP map nor this
  application holds answers 503 with the route's name (`relay_reachable`, `relay_not_configured`). The time a
  call may take is its entry's timeout (`relay_timeout`). `inbox_stream_relay` (Java `InboxStreamRelay`): the
  request goes on with the caller's reply address and correlation id, `accept: text/event-stream` and the
  entry's timeout as `x-ttl`; a stream with nowhere to go fails its caller through the stream writer.
  `ui_config` takes the switch and names `inbox` after `playground`. `relay_targets`, `relay_unmapped` and
  `report_inbox_relay`: the line at start-up that says the relay is on, or the warning that lists the
  dashboard's routes without a target in the map, the stream's among them.
- **`crates/knowledge-graph/src/lib.rs`.** `InboxRelay`, one `#[preload]` under seven routes, and
  `InboxStreamRelay`, an interceptor, each `#[optional_service("inbox.ui.enabled=true")]`; `InboxRelayReport`,
  a `#[before_application]` behind the same switch.
- **`examples/minigraph-playground/resources/`.** `rest.yaml`: two entries that bind `get.index.html` to
  `/inbox` and `/inbox/*`, the eight entries under `/api/inbox/`, and a `headers` section with `header_inbox`
  and `header_stream`; no entry names an authentication function or a CORS section. `event-over-http.yaml`:
  the dashboard's eight routes, on `inbox.peer.host` and `inbox.peer.port`. `application.yml`: the switch,
  off, with its description.
- **`crates/knowledge-graph/tests/inbox_relay.rs`** with `tests/resources/inbox-rest.yaml` and
  `inbox-event-over-http.yaml`: one test of fourteen steps in lock-step with the Java `InboxRelayTest`, on
  port 8393. The stand-ins answer as the packs' functions do; the list and the stream cross the wire to this
  application's own event endpoint, and the others are local.
- **Guides:** `inbox.ui.enabled` in the configuration reference, `relay.inbox.*` among the reserved names, a
  note in the Playground guide, the state of the Inbox page in the ask-a-person guide, and a section of the
  example's README.
- CHANGELOG Unreleased: `Added` item 9.

Gates: `cargo fmt --check`; clippy on the workspace with `-D warnings`; `cargo test` of
`mercury-knowledge-graph` and `minigraph-playground`, 35 test binaries and 178 tests; eleven defects planted
one at a time, each caught - the request rebuilt empty, the reply's status dropped, its headers dropped, a
route with nowhere to go not refused, the stream not asked for as a stream, the stream relay silent with
nowhere to go, the engine never naming the inbox, the stream's entry without `stream: true`, `/inbox/*` not
bound, the report without the stream's route, and the report listing the routes that the map names; the
guides' claims and links, and the site's build; the CHANGELOG's released sections against `v4.12.33`.

The live run, with no model: this engine's Playground example with the relay on, a local broker whose topics
exist before the applications start, and the Inbox dashboard of the Node.js pack and then of the Python pack,
each with its inbox in memory and nobody signing in. Fifteen calls of the API answered the same on the
dashboard's own port and through the relay - eight byte for byte, and seven refusals as the same JSON object,
whose keys this engine's REST automation writes in its own order. The stream through the relay began with
`ready` and replayed the record. Through the relay an answer was accepted and made its question answered, a
second answer was refused with 409, and a comment was published. In a browser the page served by this engine
listed the questions and showed the stream as live, a question asked meanwhile arrived by the stream as
unread, an answer sent through the page showed the engine's notification below it, and a reload on the
question's page opened it again; with `app.env=prod` the home view listed the Inbox, and the page fetched the
Inbox's chunk and no file of the Playground. The engine's log held no `X-Inbox-User` value and no name.
With the switch off, the example's default, the config named the Playground alone, the calls answered 404,
`/inbox` returned the page, and eight warnings at start-up said which entries were skipped. With the relay
on and no map, the warning at start-up listed the eight routes and a call answered 503 with its route's name.

Found, and not changed here: the stream's response carries `cache-control` twice. The stream head of REST
automation (`crates/platform-core/src/automation/server.rs`) sets `no-cache` as a default that a header
section is meant to replace, and looks for the header in lower case, while a section's `add` keeps the name
as it is written. The Java engine sends the section's header alone. A dashboard that is down answers a
relayed call with 500 and its address in the message, as every Event-over-HTTP call does for a peer that is
down; the Java repository's spec records it for the maintainer's ruling. Not run: the `oauth2` mode, a
dashboard on another host or behind TLS, and a reverse proxy before the engine.

## Increment 264 — a header that a `rest.yaml` section adds is sent once; the bundle with the Inbox page's unread count after a reload (2026-12-26)

On the maintainer's word in the Java repository ("a follow up small PR is good"), for the two findings that
Increment 263 and its Java twin left as they were: this engine's second `cache-control` on a streamed
response, and the Inbox page's unread count after a reload. The first is a change of this repository; the
second is written in the Java repository (mercury-composable #780) and arrives here as the bundle.

- **`crates/platform-core/src/automation/routing.rs`.** `parse_transform` holds the name of a header that a
  `headers` section adds in lower case, as the Java engine's loader does (`RoutingEntry.addHeaders`). The maps
  that a response is built from hold lowercase names - a function's headers are lowercased as they are read,
  and so are the CORS headers and the engine's own - and a section's name was the one exception. Written
  `Cache-Control`, it was a second key beside `cache-control`: the stream head's default for Server-Sent
  Events did not find the section's header and added its own, and a header that a function had set went out
  beside the section's. One line; `apply` and the stream head are as they were.
- **What it is not.** The first form of the fix taught the stream head and `apply` to compare names without
  regard to case. It worked, and it left the cause where it was: every later lookup in those maps by a
  lowercase name would have needed the same care. Reading the Java loader showed where the two engines
  differ.
- **Tests.** `an_added_header_is_held_under_its_lowercase_name` in the routing module. In
  `tests/event_stream.rs`, a second entry behind a section that writes its names with capitals:
  `a_header_section_that_writes_capitals_replaces_the_streams_default` and
  `a_header_is_sent_once_whatever_the_case_of_its_name`, which also holds that a correlation id which the
  function set goes out once. `crates/knowledge-graph/tests/inbox_relay.rs` asserts one `cache-control` on
  the relayed stream. With the name kept as written, the four fail.
- **`docs/guides/rest-automation.md`.** The `add` directive says that an added header takes the place of one
  of the same name, and that a name may be written in either case.
- **The bundle** (`crates/knowledge-graph/resources/public/assets/`, `resources/template/webapp.html`), by the
  Java branch's `npm run release:all`: the Inbox's chunk is `inbox-BVRZ6G_T.js`, in which a device that was
  here before reads the Inbox Dashboard API's replay from its baseline once the stream is ready, so that the
  count of unread messages is the same on every view after a reload. The entry and the Playground's chunk
  are the earlier ones under new names, `index-C8k3Fxbj.js` and `playground-dvbyKKyR.js`, since each names a
  chunk that was renamed. The other chunks, the notices file and the help mirror are unchanged.
- CHANGELOG Unreleased: `Fixed` items 6 and 7, and the sentence of `Added` item 9 that declared the second
  header is gone.

Gates: `cargo fmt --all -- --check`; `cargo clippy --workspace --all-targets -- -D warnings`; `cargo test -p
mercury-platform-core -p mercury-knowledge-graph -p minigraph-playground`, 73 test binaries and 502 tests.
Run live, without a model: this engine built from the branch with the Inbox dashboard of the Node.js pack.
The relayed stream answered with one `cache-control: no-cache, no-store`, where the run of Increment 263
showed two, and the engine served the Inbox's new chunk and answered 404 for the earlier one. The page's fix
was checked in a browser on the Java engine, which holds the same bundle byte for byte.

## Increment 265 — an error that the REST edge answers for an entry carries the entry's CORS headers (2027-01-01)

On the maintainer's word, after an outside contributor's report against the Python pack (mercury-python
#129) showed the gap in both language packs, and the Java engine, run, showed the rule: an error that its
edge answers for an entry carries the `headers` lines of the entry's `cors` block and no other header of
the entry. This engine's source had been read to have the same gap, and a run confirmed it before anything
was changed.

- **`crates/platform-core/src/automation/server.rs`.** `handle` answers an error that `process` returned
  through `entry_error_response`, which puts the `headers` lines of the entry's `cors` block on the error's
  response. It is one place: the timeout of an entry, a refused authentication and the errors of a
  streaming entry before its head is sent all return through it. The Java engine puts the CORS headers on
  the response before it looks for the service and writes every later error to that response
  (`HttpRouter.routeRequest`, `insertCorsHeaders`); this engine built the error with its content type alone.
- **What it leaves as it was.** The 404 of an unknown URL and the 405 of a wrong method have no entry. The
  405 of a preflight to an entry whose block has no `options` carries none in the Java engine's source
  either, which refuses it before it inserts the headers. A function's own error is a response: it goes through the
  response mapping, with the correlation id's echo, the headers that the entry's `headers` section adds and
  the CORS headers, as before. The edge's own error has neither of the first two, on both engines.
- **Tests.** `an_edge_error_carries_the_cors_headers_of_its_entry` in `tests/rest_automation.rs`, on three
  new entries with a `cors` block and a `headers` section: the timeout, the timeout of a streaming entry and
  the refused authentication each carry `access-control-allow-origin`, and neither `x-served-by` nor
  `x-correlation-id`; the two entries without a block answer without it. With the fix taken out it fails.
- **`docs/guides/rest-automation.md`.** The `cors` section and the paragraph on errors say which errors
  carry the lines.
- CHANGELOG Unreleased: `Fixed` item 8.

Gates: `cargo fmt --all -- --check`; `cargo clippy --workspace --all-targets -- -D warnings`; `cargo test -p
mercury-platform-core -p mercury-knowledge-graph -p minigraph-playground`, 73 test binaries and 503 tests.
Run live, before and after: an application of four functions behind seven entries, built against this
engine. Before, the 408 of an entry with a `cors` block, of one with a block and a `headers` section and of
a streaming one, and the 401 of a refused authentication, carried the content type alone. After, each
carries `access-control-allow-origin: *` and neither the added header nor the correlation id; the 408 of an
entry without a block, the 404, the 405 of a wrong method, the preflight, the 200 and a function's own 409
answered as before.
