# Continuity — mercury

> Shared ground truth for project state across all agents and sessions.
> Update at the end of every session. Never delete — only archive (see `REVIEW.md`).
>
> Each fact carries a metadata footer in an HTML comment, maintained by the review
> ritual — invisible when rendered, read/written by agents:
> `<!-- id: kebab-id | created: YYYY-MM-DD | last_used: YYYY-MM-DD | uses: N | tier: active -->`
> See `.agent/schema.md` for the fields and `memory/decay-policy.md` for the windows.

---

## Project State

- **project:** mercury
- **status:** **Rust port of `mercury-composable`** (canonical Java; a release here adopts the Java release number it catches up to), delivered bottom-up; all three in-scope layers (platform-core, event-script, active knowledge graph + Playground) ported and milestone-closed, **GRADUATED to github.com/Accenture/mercury 2026-07-20** (docs at accenture.github.io/mercury; regular PR process). Kafka service mesh + Spring out of scope; `minimalist-kafka` is ported (K1–K5 under `ot-minimalist-kafka-port`, the Schema Registry included) and so is the OpenTelemetry forwarder (`extensions/opentelemetry-forwarder`, Increment 129, #307 merged 2026-09-22). The current release is the `latest_release` field below (a release adopts the Java engine's release number when this repository has changes, one number for the same content — Eric, 2026-10-13; so a Java-only release, 4.12.25, has no twin here; and the port catches up closely once Java has a new release, because Java is the reference implementation — Eric, 2026-11-03). History lives in `docs/INCREMENTS.md`, session logs, and CHANGELOG — not this line. (Condensed 2026-09-04 when the smoke test flagged this line for carrying version history against its own rule; re-condensed 2026-09-21 when the release clause had gone stale at v4.12.7; the lock-step clause corrected 2026-11-03 at review to the ruling the Vision has stated since the 2026-10-24 re-verify.)
- **latest_release:** v4.12.33 (2026-12-11 04:50:44Z — **the lock-step twin of Java 4.12.33: the log rules of the
  Java ledger's ADR-0040 with a public `PlatformLogger` and the new crate `mercury-log-masking`
  ([[log-credential-hardening]]), `simple.kafka.notification` answering on delivery through
  `PostOffice::answer_later` (ADR-0020), the idempotent producer template, the HTTP client's annotations and
  `exec_time`, `pin-project-lite` 0.2.19 and `serde_json` 1.0.157 (Increments 229–243, #441–#456)**: release PR
  #457 merge `52e28edc4` = tag `v4.12.33` = the main head at the tag (the memory records held until after the
  tag); `[workspace.package] version` 4.12.33 at the tag; the GitHub release published (not a draft), its notes
  the CHANGELOG section; `test`, `build`, `audit` and agent-memory green on the pull request, the `audit` job
  without an annotation on its head and on the merge commit. ACTION: an Event-over-HTTP target or a `server.url`
  that holds a user id and a password is refused. READ: the bundled producer template is idempotent and sends
  without a wait - a cluster that refuses the producer its id sets `KAFKA_ENABLE_IDEMPOTENCE=false` and
  `KAFKA_LINGER_MS=5`; a trace path holds no query string; an installation at `warn` or above gets its trace
  records. 15 manifests / 26 occurrences, 29 lock lines; 171 suites / 877 passed / 0 failed / 11 ignored on the
  release commit, whose tree is the tag's; fourteen crates packaged and verified offline, and the online gate
  without a yank warning before the pull request and again from the tag ([[conv-release-gates-rust]]). The
  getting-started guide counts fourteen library crates, corrected in the release commit on the maintainer's
  word. **The fourteen crates are on crates.io, published by the maintainer between 05:05:04Z and 05:05:15Z as
  tagged: none yanked, each checksum equal to the crate packaged from the tag, `mercury-log-masking` for the
  first time.** Java: mercury-composable #731 squash `33f70b6a9` = tag
  (released 04:49:45Z), which also carries the dispatch mailbox that no longer holds the event loop, the live
  invocation observers and a SonarQube round, none with a counterpart here; the language packs release 4.12.33
  too, from 4.12.31. Origin 2026-12-11-042726.md.
  Prior: v4.12.32 (2026-12-02 23:08:44Z — the lock-step twin of Java 4.12.32: an `Authorization` header's value out
  of the tutorial mock's log and masked in the API fetcher's request-header log, a synchronous `graph.extension`
  target under the node's deadline plus one second ([[flow-timeout-above-task-timeout-rust]]), Increments
  226–228; #440 merge `8ec04217` = tag; 155 suites / 815 passed; crates 13/13 at 23:35Z, each checksum equal to
  the crate packaged from the tag, after a first publish stopped on a warning about a yanked version in the
  lock. Origin 2026-12-02-223744.md.)
  Prior: v4.12.31 (2026-12-01 05:59:51Z — the lock-step twin of Java 4.12.31: hot deployment of graph sets with a
  task's provider on the node, `graph.math` on text values and ternaries with the `DECIMAL` precision limit, the
  month and year date plugins, the fan-out's first failure, jiff for chrono, the Playground example's six agent
  graphs with the hold path, Increments 202–225; #436 merge `94ac6176` = tag; 155 suites / 812 passed; crates
  13/13 at 06:01Z, each checksum equal to the crate packaged from `main` before the tag; driven live before the
  tag on both engines through both language packs. Origin 2026-12-01-025328.md.)
  Prior: v4.12.30 (2026-11-05 23:38:02Z — the lock-step twin of Java 4.12.30, catching up from 4.12.27: the agent loop
  `llm.run` in the new crate `mercury-agent-loop`, the asynchronous `graph.extension`, progress events and `/ws/graph-run`,
  `playground.panel.name`, the AI companion broker, Increments 194–201; #409 merge `852c2977` = tag; 149 suites / 767
  passed; crates 13/13 at 23:40Z, `mercury-agent-loop`'s first publish. Origin 2026-11-05-234236.md.)
  Prior: v4.12.27 (2026-10-30 23:15:12Z — the lock-step twin of Java 4.12.27: the dead-letter key, the registry client's retries,
  the schema caches, `libz-sys` 1.1.31; #400 merge `03952aee` = tag; 142 suites / 737 passed; crates 12/12 at 23:17Z. Origin
  2026-10-30-231959.md.)
  Prior: v4.12.26 (2026-10-26 17:02:09Z — the lock-step twin of Java 4.12.26, catching up from 4.12.24: the RFC-0010 JSONPath
  refusals and substitution checks, the companion refusal flag, the date plugins, the Playground round and three RustSec bumps;
  #398 merge `9a205c06` = tag; 142 suites / 732 passed; crates 12/12 at 17:00Z. Origin 2026-10-26-170309.md.)
  Prior: v4.12.24 (2026-10-12 22:29:09Z — the lock-step twin of Java 4.12.24, the range plugins' bounds and refinements, Increments
  177–179; #383 merge `de283537`, tag → `aa67a429`; 139 suites / 719 passed; crates 12/12 at 22:31Z; Java 4.12.24 also fixed a Guava
  resolution the field's Snyk gate rejected, with no counterpart here. Origin 2026-10-12-223633.md.)
  Prior: v4.12.23 (2026-10-11 03:37:08Z — the API playground twin and `f:rangeLookup`, Increments 175–176; #378 merge `da6ba2c3`, then
  #379 `77b35662`, tag → `f542261d`; crates 12/12 at 03:39Z; the Java 4.12.23 was REJECTED by the field's Snyk gate 2026-10-12 on a
  Java-only Guava resolution, fixed in 4.12.24. Origin 2026-10-11-034408.md.)
  Prior: v4.12.22 (2026-10-10 01:25:48Z — the lock-step twin of Java 4.12.22: the graph contract, Increments 170–174; #374 → merge
  `e39b5597` = tag; the `contract` module and OpenAPI on demand, input validation at the root, the Schema panel bundle, the docs with five
  claims; READ: a root `schema` is validated from this release on; 136 suites / 707 tests; crates 12/12 at 01:30Z; Java #542 `67e573e8`
  = tag. Origin 2026-10-10-021241.md.)
  Prior: v4.12.21 (2026-10-07 02:36:06Z — graph sets end to end and a hardened MsgPack decoder, Increments 148–169; #368 → `28457ccf`,
  tag → `9f524fa3`; [[graph-set-pack-and-deploy-rust]], the decoder pinned by shared vectors (160, 163–165); READ: HTTP 400 for a payload
  nested deeper than 64 levels or followed by extra bytes, empty input decodes as an empty map; 134 suites / 702 tests; crates 12/12;
  Java #528 `b76db298` → `87dd9e78`, the packs caught up from 4.12.15; FIELD-ACCEPTED 2026-10-08. Origin 2026-10-07-013301.md.)
  Prior: v4.12.20 (2026-10-01 03:12:43Z — exact decimal arithmetic for money and the deterministic package format, lock-step with Java;
  mercury #340 → merge `b4783c5b`, tag → `d63e102a`; Increments 143–147; 123 suites / 655 tests / 0 failed; the twelve crates verified
  12/12 on crates.io at 4.12.20. Origin 2026-09-30-235931.md.)
  Prior: v4.12.19 (2026-09-25 23:59:10Z — the rapid-prototyping deploy lane, Increment 142; #333 → `ff6e269c`, tag → `e659c683`;
  `graph.model.automation` takes a comma-separated list of manifests and the later one wins ([[graph-manifest-list-later-wins-rust]]); 606 / 0;
  crates 12/12; Java v4.12.19 `a261ff18`. Origin 2026-09-25-232953.md.)
  Prior: v4.12.18 (2026-09-25 20:55:02Z — the graph.math rulings on both engines, Increments 140–141; #331 → `568d71b2`, tag →
  `7d07e9bd`; [[graph-math-typed-arithmetic-rust]] — READ: `true` never computes as 1/0 and `Infinity` never propagates; crates
  12/12; Java v4.12.18 #464 `1e419a29` → `70e00474`, also carrying Java's #463 Snyk bumps with no analogue here. Origin
  2026-09-25-195421.md.)
  Prior: v4.12.17 (2026-09-25 00:20:16Z — the field's Kafka gap closed on both engines; PR #328 → `ad957930`, tag → `af9d6f30`;
  Increment 139 `SchemaCodec::for_consumer` ([[schema-registry-native-codec]]) plus the Rust-only 137 `yaml_serde` and 138 `cargo
  audit`; 603 / 0 / 9; crates 12/12 00:24Z; Java #461 `e9cde291`. Origin 2026-09-24-235353.md.)
  Prior: v4.12.16 (2026-09-24 00:09:26Z — the correctness round from two Java field reports; PR #324 → `743d4ea2`, tag → `cc138af3`;
  Increment 136: the shared null-source rule, graph.math naming the selector, every abort carrying its reason — READ notes in the
  CHANGELOG; 603 / 0 / 9; crates 12/12 00:12Z; Java #457 `df605533`. Origin 2026-09-23-235047.md.)
  Prior: v4.12.15 (2026-09-23 01:36:57Z — the lock-step round after the four-runtime certification; PR #322 → `87ee371f`, tag →
  `28cd3328`; Increments 132–135 — the E0 twin, [[connected-edge-spans]], the Kafka shutdown contract, the starter's dev mode +
  plain home page (P10), [[redis-restart-aware-retry]] with `redis.heartbeat.ms`; 603 tests; crates 12/12 01:57Z; Java #451
  `aafeff04`, the packs 4.12.1 → 4.12.15. READ notes in the CHANGELOG. Origin 2026-09-23-014725.md.)
  Prior: v4.12.14 (2026-09-22 — the first lock-step release with the Java engine; PR #308 → `b83c493f`, tag → `2c88fe2b`;
  the minimalist-kafka port complete incl. the Schema Registry wire format, the OpenTelemetry forwarder, the sync-over-async
  facade, `Platform::keep_running`, `group.protocol=auto`; 12 crates. Origin 2026-09-22-010413.md.) Prior: v4.12.12
  (2026-09-21 — the catch-up release 4.12.7 → 4.12.12 in one step, PR #296 → `983e7550`, tag → `1ef183cb`; Increments 118–124.)
- **last_enabled:** 2026-07-15
- **last_review:** 2026-12-06 | through 2026-12-06-051730.md (CADENCE and the maintainer's word — 10 sessions since
  the 2026-12-01 review, the 4.12.32 release and the RFC-0019 sprint: every footer already matched the reference
  log; archived 1 faded fact (`node-version-statements-and-ci-runtime-rust`, 27 sessions) after step 6 found no
  reliance - the two commits on its paths mirror the Java repository's scripts, and its one open to-do is the
  comment on the pinned action in `rust.yml`; swept 2 completed threads (`date-month-year-plugins` 23,
  `flow-input-cookie-session` 23); reactivated 0, superseded 0; archive-verify pass; invariants not due (35 of 40
  since 2026-11-13-032326); stalled threads none; contradictions none; [[conv-release-gates-rust]] and the crate
  list of `memory/instructions.md` refreshed for the fourteenth published crate; this block's record of earlier
  reviews condensed to a list. Live facts 33 → 30. Smoke test not run.)
  Prior: 2026-12-01 | through 2026-12-01-015307.md (cadence: 2 faded facts archived, 2 completed threads swept,
  `hot-deploy-graph-sets` closed at the scan of the unchecked threads; live facts 30 → 26).
  Earlier reviews, each summarized in the session log named: 2026-11-24-064252 (a declaration gap kept),
  2026-11-13-023344, 2026-11-03-005834, 2026-10-24-040826 (the invariant gate raised), 2026-10-11-035015 (through
  2026-10-11-034408), 2026-10-09-060118 (through 2026-10-09-032244; 10 faded facts archived), 2026-10-06-013022,
  2026-10-04-160854 (the first reversal of a fade as a declaration gap; the invariant gate raised),
  2026-09-28-234016 (after the 13/13 smoke test), 2026-09-25-010828, 2026-09-24-003204, and the seam close of
  2026-09-23-014725.
- **last_invariant_check:** 2026-11-13 | 2026-11-13-032326.md (COMPLETE, on command — Eric walked the 7 never-decay facts and the
  Vision against live-tree evidence at `7d60d9db`; ALL CONFIRMED. `inv-telemetry-presentation-parity` holds with Increment
  197's recorded difference (a tokio task-local trace, so each async run carries the node's trace, span and cid explicitly
  where Java sets only the span; the parent edges match); `conventions-rust-baseline` holds (every `.rs` file carries the
  header but the six `templates/*` sources, which carry the one-line attribution Eric ruled 2026-09-11); `vision-mercury`
  refreshed: the agent loop `mercury-agent-loop` recorded as the Rust side of the Java Vision's Track 2. Core stays 7. The
  next re-verify is due 40 sessions after this log.)
  Prior: 2026-10-24 | 2026-10-24-042748.md (all 7 never-decay facts and the Vision CONFIRMED at [[reverify-invariants-20261024]];
  `port-bottom-up-faithful` and the Vision reworded; 9 missing Apache headers fixed by a PR) ·
  Prior: 2026-10-04 | 2026-10-04-160854.md (all 7 never-decay facts and the Vision CONFIRMED; the team record removed at Eric's request) ·
  Prior: 2026-09-17 | 2026-09-17-004239.md (all 7 never-decay facts + the Vision (8 ids) CONFIRMED by Eric after an evidence walkthrough — inv-never-couple-functions, inv-telemetry-presentation-parity, port-bottom-up-faithful, conventions-rust-baseline, conv-declare-consulted-references-rust, eric-release-rhythm-rust, the team record (since removed), vision-mercury; the Vision's current-state context refreshed, both Blueprint gaps having closed at the same review's closure gate; thread-reverify-invariants-20260917 closed. Prior: 2026-09-02 | 2026-09-02-184705.md (5 ids) and 2026-07-26 | 2026-07-26-014908.md)
- **repo:** github.com/Accenture/mercury (official home; graduated 2026-07-20 from the private R&D repo acn-ericlaw/mercury)
- **vision:** `memory/vision.md` (north star, set at enable; both derived Blueprint gaps closed 2026-09-17 — none open, new gaps surface as `(blueprint)` threads)

## Stack & Tools

> Canonical live home for the current stack — language version, dependencies, tool
> versions. `instructions.md` keeps only a high-level descriptor and points here.

**Rust edition 2021**, toolchain = **current stable, kept in sync with CI** (1.98.1 as of
2026-09-08; CI installs `dtolnay/rust-toolchain@stable` with no repo pin, so run
`rustup update stable` when formatting disagrees — a 1.95-vs-1.98 rustfmt skew over
match-arm block wrapping failed PR #242's format gate; the 1.99.0 clippy skew of 2026-10-01 is recorded in
[[ci-floats-on-stable-toolchain]], and `async-trait` is locked at 0.1.92). Cargo **workspace**
(`Cargo.toml` root, members `crates/*`); `crates/platform-core` is the first crate.
**Deps in use:** serde 1, serde_json 1 (the minimum is 1.0.157 in every manifest since Increment 240, 2026-12-07,
the maintainer's request: the first version without RUSTSEC-2026-0649 and 0650 - a manifest added later declares
`serde_json = "1.0.157"`, never `"1"`), **yaml_serde 0.10** (the YAML Organization's maintained continuation
of the archived `serde_yaml`, wired as `serde_yaml = { package = "yaml_serde", version = "0.10" }` so every
`use serde_yaml::` stays — migrated 2026-09-24 after Eric saw `serde_yaml v0.9.34+deprecated` in the 4.12.16 publish
log; its parser `libyaml-rs` is libyaml transliterated by c2rust, the same technique as the retired `unsafe-libyaml`,
maintained), thiserror 1, log 0.4 (std feature),
tokio 1 (rt-multi-thread/sync/time/macros/net/signal/io-util; the per-route queue is the manager-worker dispatch of
Increment 3 on `tokio::sync::mpsc`, a bounded mailbox and one capacity-1 channel per worker, recorded as ADR-0019, which
superseded ADR-0002 on 2026-11-22 - `async-channel`, declared
for increment 2's MPMC design and never used by a source file, left the manifest in Increment 208, 2026-11-21, after
cargo 1.100 reported it as a declared-but-unused dependency, the warning `cargo::unused_dependencies`), async-trait 0.1,
rmp-serde 1 + rmpv 1 (with-serde), uuid 1 (v4),
**hyper 1 (http1/server) + hyper-util 0.1 + http-body-util 0.1** (D10 — REST automation;
deliberately not a web framework: rest.yaml IS the router), **jiff 1 (`tzdb-bundle-always`)** (the
event-script date/time plugins and the engine's timestamps; `TimeZone::get` = the ZoneId.of analog, `TimeZone::system()`
= systemDefault; Increment 207, 2026-11-18, replaced chrono 0.4 + chrono-tz 0.10 + iana-time-zone 0.1 after RustSec
listed chrono and chrono-tz as unmaintained - the system's zoneinfo wins, the bundled copy serves a container without
one), **tokio-rustls 0.26 (ring) +
rustls-native-certs 0.8** (increment 48 — outbound HTTPS with OS-trust-store verification +
`trust_all_cert`; rcgen dev-dep for the self-signed TLS test), **moka 0.12 (sync)**
(increment 71 — the ManagedCache engine, Caffeine's Rust lineage, wrapped as an internal
detail; built with `EvictionPolicy::lru` per Eric's deterministic-eviction ruling), **redis 1.5 (`tokio-comp`, `connection-manager`,
`tokio-rustls-comp`, `cluster-async`)** (Increment 119 — the `mercury-redis-connection` foundation shared by
`mercury-sync-over-async` and `mercury-distributed-cache`; `mercury-minigraph-state-redis` keeps its own
connection, as its Java twin does). Stack rationale:
`platform-core-stack` + design doc D1–D10. `.gitignore` is stack-aware (Rust section:
`target/`, `**/*.rs.bk`, `*.pdb`; Cargo.lock tracked).

**Canonical source:** `mercury-composable` (Java, `com.accenture.mercury:parent-mercury`
Java 21, Maven reactor) at `~/sandbox/mercury-composable` (added by the maintainer
2026-07-15, read-only reference). Its `docs/guides/` (architecture, event-envelope-reference,
api-overview, event-script, knowledge-graph) is the authoritative behavior spec — map, don't
mirror. Key Java deps to find Rust equivalents for: Vert.x event bus + Java 21 virtual threads
(→ async runtime), MsgPack (→ rmp-serde), Gson/JSON (→ serde_json), classgraph annotation
scanning (→ compile-time registration; no runtime scanning in Rust). platform-core alone is
~24.5K LOC / 121 files — a multi-increment port.

## Architectural Invariants

> Hard constraints that must never change. These never decay (treated as `core`).

- **Never couple functions directly** (ADR-0001) — inter-function coupling stays **route-name +
  `EventEnvelope`** only; no direct calls between user functions. This is the defining
  invariant inherited from mercury-composable (the actor-model decoupling); the whole
  three-layer design rests on it. Preserve it in the Rust port. Full ADR ledger:
  `docs/arch-decisions/ADR.md` (ADR-0001…0007 adapted from the Java repo; later entries
  native — read on demand).
  <!-- id: inv-never-couple-functions | created: 2026-07-15 | last_used: 2026-07-15 | uses: 1 | tier: core | origin: 2026-07-15-221632.md -->

- **Telemetry/log presentation parity with the Java reference implementation** — the
  trace-record topology (record count per trace, service names, parent edges,
  round_trip-vs-exec kinds, paths) and the log presentation (app-log-context gating,
  header hygiene) of this port must remain an exact structural replica of the Java
  engine's, which is THE reference. Rationale (Eric, 2026-07-23): field installations
  stay POLYGLOT for a long time — DevSecOps teams see both engines' telemetry and logs
  in one aggregation, and any presentation difference is a support burden they will
  flag. This is a standing invariant, not a one-off acceptance criterion; the Java-to-
  Java normalized signature is the acceptance instrument (see increment 64).
  <!-- id: inv-telemetry-presentation-parity | created: 2026-07-23 | last_used: 2026-07-23 | uses: 1 | tier: core | origin: 2026-07-23-152724.md -->

*(Further invariants are distilled from mercury-composable's ADRs when a port surfaces one — none has since the three
layers shipped; the two above have held through every re-verify.)*

## Key Decisions

- **Port faithfully to the Java original** — mercury-composable's three layers were
  re-implemented in Rust bottom-up, foundation → UI (platform-core, then event-script, then the
  active knowledge graph; the runway closed 2026-09-17), and the port now catches up with each
  Java change as its twin, preserving the Java project's behavior. The Java repo is the canonical
  spec (map, don't mirror). (Wording refreshed 2026-10-24 at invariant re-verify, Eric-confirmed —
  substance unchanged.)
  <!-- id: port-bottom-up-faithful | created: 2026-07-15 | last_used: 2026-08-30 | uses: 104 | tier: core | origin: 2026-07-15-215538.md -->

- **The Playground example ships the Java example's agent graphs as the same models, with the example's own tool
  functions ported and the agent-loop crate linked (Increment 205, 2026-11-18, Eric's direction).** `order-assistant`,
  `diagram-assistant`, `site-notes`, `document-ingest` and `document-query` in `examples/minigraph-playground/resources/graph/`
  are byte-identical copies of mercury-composable's; the compiler accepted every node type, mapping and skill they use
  without a change. The example needed `src/order_book.rs` (the order book's three tools), `src/diagram.rs`
  (`diagram.render`, the image stored out of band), `mercury-agent-loop` as a dependency named from `lib.rs` so `llm.run`
  registers, the peer map's fifteen routes, `diagram.store.folder`, the `/api/stream/graph/{graph_id}` streaming entry
  and the corpus. The token-free test is `tests/agent_graphs.rs` on scripted stand-ins (`tests/common/`); driven live
  through the Python pack on Haiku 4.5 on 2026-11-18 (`docs/test-reports/agent-graphs-live-drive.md`): every graph
  answered, the graph's counts the Java drive's label for label. **How to apply:** when the Java example's graph models or
  corpus change, copy the files - never edit the Rust copies by hand; a new example tool is a Rust function in the
  example's lib, a new peer route an entry of `event-over-http.yaml` (one route per entry); the engine binary finds
  `resources/` relative to its working directory, so run it from the example's folder.
  **The lag of 2026-11-19, closed inside the 4.12.31 release (Increment 225, 2026-12-01; the maintainer: "This is a
  milestone release so user assumes Rust and Java repos are in sync"):** the Java `order-assistant` gained the
  ask-a-person hold path and the Java example `plan-assistant` (mercury-composable #654 and #657) a day after
  Increment 205, and neither was copied until the release preparation found it. Both are copied now - the seven JSON
  models equal the Java example's byte for byte - with `person.ask` in the peer map (port 8091 in both packs), a
  stand-in for it in `tests/common/agent_doubles.rs`, the Java tests' cases in `tests/agent_graphs.rs`, and
  `tests/ask_person_unreachable.rs`, this repository's own: the route mapped to a peer where nothing listens, so the
  three handlers run over the real transport. The engine needed no change. Driven live on both engines through both
  packs on 2026-12-01 (`docs/test-reports/release-4-12-31-live-drive.md`). **Lessons:** before a release, `cmp` each
  JSON model of the example with the Java example's - "the same models" is true on the day of the copy; a test
  binary that boots the example must name something of `knowledge_graph`, or the engine's inventory is not linked
  and `/api/graph/...` answers 404; and a negative control (the same run without the stand-in) is what shows that
  new assertions can fail.
  <!-- id: playground-agent-graphs-twin | created: 2026-11-18 | last_used: 2026-12-01 | uses: 2 | tier: archive-candidate | origin: 2026-11-18-105101 -->

- **A synchronous fan-out fails as one node: the first failing element in list order decides (Increment 216,
  2026-11-26; the twin of mercury-composable #682 and its fact `fan-out-first-failure-decides`, the maintainer's ruling
  of the same day on a field report, accepted in full on the Java pull request; PR #426, merge `f8ac53f7`, MERGED
  2026-11-27).** The three fan-out loops
  (`graph.extension`, `graph.task`, `graph.api.fetcher`) wrote `{node}.status` from every response while `{node}.error`
  stayed, so a success after the failing element left the node with status 200 and an error: HTTP 200 with the error as
  the body, or a handler entered with `error.code` 200. This engine's `join_batch` keeps request order and turns a call
  that did not answer into a 408, so the Java engine's other two faults - results out of order, a missing answer
  dropped - did not exist here. The rule: the elements run in list order, `concurrency` at a time; an element that
  fails, or does not answer within the node's deadline, fails the node with its own status and error; its batch runs
  to the end and no further batch starts; the output mappings are skipped; `{node}.result` holds the elements that
  succeeded, in list order; a fetcher maps nothing for a failed element and its `dictionary[]` items stop at the first
  that fails, `{node}.target` naming it. Best effort is design: an element whose failure should not fail the list
  handles it in its own subgraph and answers with its outcome. **How to apply:** a fan-out skill implements
  `common::FanOutResponse` and stages each batch through `stage_fan_out_responses`, which writes the status until the
  first failure and never after; the warnings keep the Java engine's text; the fixtures `unit-test-foreach-*` are the
  Java files, copied and never edited here; the cases live in `one_failing_element_fails_a_fan_out`.
  <!-- id: fan-out-first-failure-decides-rust | created: 2026-11-26 | last_used: 2026-11-27 | uses: 2 | tier: archive-candidate | origin: 2026-11-26-233739 -->

- **`redis.timeout.ms` is the one deadline of a Redis command: every connection is built with it as the `redis`
  crate's response and connection timeout (Increment 218, 2026-11-27, the maintainer's "Yes, fix it" on a finding
  from a red `rust` run on `main`).** `redis` 1.5.0 times a response out after 500 ms and a connection attempt
  after one second unless told otherwise, and the foundation and the state store built their connections with those
  defaults, so a reply slower than 500 ms failed whatever the setting said; the Java engine gives the setting to
  Lettuce as the command timeout. **How to apply:** a new place that builds a Redis connection takes
  `RedisConfig::connection_config` or `manager_config` (the state store sets the same two timeouts on its own
  manager, the cluster client through its builder), never the crate's bare `get_connection_manager()` or
  `get_multiplexed_async_connection()`; where this engine wraps a call in its own deadline, a timeout the crate
  reports is returned as that deadline's failure, since two timers cover one command and either may answer; a
  timeout stays no lifecycle signal. After a `redis` crate bump, read its default timeouts again. To test a
  deadline, hold replies back with `BounceProxy::delay_replies`. Merged as #427 (merge `0b7d10e1`, 2026-11-27).
  **One failure, one text (Increment 219, the maintainer's request and ruling of 2026-11-27; #428, merge `79aae2d7`):**
  a command without an answer in time reads `Redis request timed out after N ms`, N being the timeout it ran under
  in milliseconds, where the crate's timer had produced `Redis request timed out - timed out` and this engine's
  `... after 5000ms`, without a space. He ruled `after`, for consistency with the Java engine's text (Lettuce's
  `Command timed out after N second(s)`), and accepted the difference of unit as the client libraries' own.
  `command_timeout` alone builds it; the crate's error says only `timed out` and carries no deadline, so
  `classify_command_error` and `CommandError::classify` take it as an argument; the state store, which does not
  depend on the foundation, writes the same words. A new place that reports this failure calls `command_timeout`
  and never appends the crate's text; a timeout text of this engine names its deadline as `after N ms`, the unit
  spaced.
  <!-- id: redis-timeout-one-deadline-rust | created: 2026-11-27 | last_used: 2026-11-27 | uses: 2 | tier: archive-candidate | origin: 2026-11-27-003936 -->

- **A value rendered into a `graph.math` expression is one value where it lands, never more expression (Increment
  220, 2026-11-27; the twin of mercury-composable #683 and its fact `math-text-value-one-value`, from a field report;
  PR #429, merge `bbbc6feb`, MERGED 2026-11-27).** A `{selector}` is rendered into a statement before it is parsed, and in a number expression - a
  `DECIMAL`, or a `COMPUTE` or `IF` without a comparison or boolean operator - a text value was inserted as written,
  so the evaluator parsed it as expression: an ISO date computed as a subtraction (`2025-07-15` gave `2003`), a later
  date compared as the earlier one inside a `DECIMAL` ternary test, and a value carrying `>` turned a `COMPUTE` into a
  boolean, each without an error. The rule, `math::expression_source` (the port of the Java `ExpressionSource`): in a
  number expression a text value is the one number it spells, in any form the lexer reads as a number literal, and
  any other text fails the statement with a 400 naming the selector and not the value; inside quotes the author
  wrote, a value is that literal's text, escaped; next to a `.` a text value is a name or digits; `true`, `false`
  and `null` as text keep their reading; a `COMPUTE`'s kind is decided by the statement as written. **How to apply:**
  a statement that evaluates an expression renders it through `expression_source::render` with its `Kind`, never
  through `substitute_var_if_any`, which stays for `RESET`, `DELAY`, jump targets and mapping sources; the two
  refusals keep the Java engine's words; the fixtures `unit-test-text-value-*` are the Java files, copied and never
  edited here; the cases live in `text_value_statements_match_java_semantics` and in the module's unit tests, the
  Java tests' cases one for one.
  **Extended the same day (Increment 221, the twin of mercury-composable #686, the maintainer's ruling; PR
  #431, merge `a400233f`, MERGED 2026-11-27):** a `COMPUTE` whose text carried a comparison was a boolean statement whatever
  else it held, so a number a ternary picked was read as its truth (`2 > 3 ? 100 : 50` stored `true`). Now a
  statement that carries a ternary - `expression_source::has_ternary`, a question mark outside a string literal -
  is a number statement in a `COMPUTE` as in a `DECIMAL`: the branch's value, text one number or inside quotes, a
  boolean result refused by name. The fixtures `unit-test-compute-ternary*` are the Java files; the cases live in
  `compute_ternary_matches_java_semantics`. The bundle was deployed from the Java branch of #686 and merged after
  it; the chunk, the help page and the fixtures compare equal across the two repositories.
  <!-- id: math-text-value-one-value-rust | created: 2026-11-27 | last_used: 2026-11-27 | uses: 1 | tier: archive-candidate | origin: 2026-11-27-210952 -->

- **A flow's timeout is larger than the timeout of the task that waits for it (the maintainer, 2026-12-01;
  Increment 228, #439, merge `575a9800`, MERGED the same day; the twin of mercury-composable #705).** `graph.extension` gave a
  synchronous target's flow exactly the deadline the node waited for the answer, so two timers of one value
  raced - the node's wait (`Timeout for N ms`) against the target's flow (`Flow timeout for N ms`), both a 408 -
  and the Java engine's CI failed a test on it once. The target's flow now runs under the node's deadline plus
  `TARGET_MARGIN_MS`, one second, for a single call and for each `for_each` element; the node's wait always
  expires first. **How to apply:** when one party waits for another under a deadline, the waited-for party's own
  timeout is the larger one, by a margin scheduling cannot close; pin the relation in a test (the target answers
  with the `model.ttl` its flow runs under), not a race's usual outcome; a graph added to the test manifest moves
  the count that `tests/compiler.rs` pins. Not changed: the asynchronous path and the API fetcher's `x-ttl`.
  <!-- id: flow-timeout-above-task-timeout-rust | created: 2026-12-01 | last_used: 2026-12-02 | uses: 2 | tier: archive-candidate | origin: 2026-12-01-025328 -->

- **A function may hand its answer to its worker as a future: `PostOffice::answer_later` (ADR-0020) (the
  maintainer, 2026-12-11; Increment 241, #454, merge `16ba5ff2`, MERGED the same day; the twin of
  mercury-composable #727).** `simple.kafka.notification` awaited the delivery of its record inside its call, and
  a worker has one call at a time, so its five workers published five records for each round of
  acknowledgements, for every caller: 702 records a second where the Kafka client reaches some 56,000. It now
  hands the record to the client (`KafkaRequestPublisher::hand_over`) and the wait for the delivery to its worker
  as a future. The worker gives the future a task of its own, inside the execution's trace, and announces that it
  is ready; the call is concluded when the future ends, by the code that concludes every call
  (`Execution::conclude`), so the answer and the trace record are what they were. It is not the Java shape, an
  event interceptor that stamps its own answer: here the execution time and the annotations of a reply have no
  public setter, and the answer stays the worker's to build. ADR-0020 amends ADR-0019, which stands otherwise.
  **The alternative was measured after the build, and should have been measured first:** the unchanged function
  with 1,000 workers reached the same rate on a local broker, as the engine's HTTP client runs on 500. Both were
  put to the maintainer, who chose the engine call. **How to apply:** a function that waits for something outside
  the engine hands the wait over with `answer_later` and needs a bound of its own on what it leaves pending (the
  notification's is the client's queue); the reply's setters stay closed to functions; before a port copies a
  Java shape, check what that shape needs from this engine, and measure the cheap alternative before building a
  seam; a throughput figure names the caller's shape. Not decided by the ADR: the HTTP client stays on its 500
  workers, and what a release of the route or a shutdown does with a pending answer has no test.
  <!-- id: answer-later-frees-the-worker-rust | created: 2026-12-11 | last_used: 2026-12-11 | uses: 1 | tier: archive-candidate | origin: 2026-12-11-014042 -->

- **The shipped producer template is idempotent and sends without a wait, and the publisher replaces a producer
  that the Kafka client has stopped (the maintainer, 2026-12-11; Increments 242 and 243, #455 merge `e19af8b3` and
  #456 merge `5a8c8a02`, MERGED the same day).** `kafka-producer.yml` sets
  `enable.idempotence: '${KAFKA_ENABLE_IDEMPOTENCE:true}'` and `linger.ms: '${KAFKA_LINGER_MS:0}'`. The rulings,
  in order. To the question whether the template sets `true`: "Yes, build it". After an experiment on the
  client's mock cluster showed that an idempotent producer of this client stops for good -
  `OUT_OF_ORDER_SEQUENCE_NUMBER` for the request expected next raises its fatal error and every later record is
  refused, where the Java client takes a new producer id and continues: "Yes, with recovery". After the table
  was measured again with the idempotent template: "agree to set linger.ms=0 in the template".
  `KafkaRequestPublisher::replaceable(producer, rebuild)`: the publish that finds the producer stopped builds a
  new one, puts it in place and is sent through it; the old one is flushed for 30 seconds at most, for its
  records in flight; a producer that stops within `REPLACE_INTERVAL`, one minute, of having been put in place is
  not replaced until then, since a cluster that refuses the producer its id (`ClusterAuthorizationFailed`) stops
  every new one. `new(producer)` keeps a stopped producer. Measured with the idempotent template, `linger.ms: 0`
  is as fast or faster for every sender (64 awaited requests in flight: 98,710 records a second against 8,680),
  because the client keeps at most five requests in flight to a broker; a producer that is not idempotent has
  the Java client's picture, and many requests in flight are faster with `5`. **How to apply:** before a shipped
  default follows the Java client, run this client with the setting on and off on the mock cluster
  (`request_errors`, `rd_kafka_test_fatal_error`), with a control that pins what the client does without the
  fix; a recommendation carried over from the Java page is measured on this client, with the shipped template,
  before it is repeated - the first table was measured for the old default and was wrong for the new one; read
  the defaults in the client's own `CONFIGURATION.md`; a shipped default that a cluster may refuse gets an
  environment switch; `buffer.memory` and `max.block.ms` are no settings of this client and stop the library's
  start. Declared, not built: a record in the client's queue when the producer stopped is not sent again, and
  `kafka.health` does not show a stopped producer. The Java repository's templates stay as they are ("Docs are
  enough"): there the client is idempotent by default and continues by itself.
  <!-- id: kafka-producer-idempotent-and-replaced-rust | created: 2026-12-11 | last_used: 2026-12-11 | uses: 1 | tier: active | origin: 2026-12-11-024712 -->

## Conventions

> Established with the first code (increment 1, 2026-07-15); enforced from the first commit.

- **`cargo fmt` + `cargo clippy --all-targets` clean, and `cargo audit` clean** is part of "done" for every
  change (default settings, no custom rustfmt.toml yet; the RustSec audit runs in CI on every PR and weekly since
  Increment 138, 2026-09-24 — its first run closed `rustls` RUSTSEC-2026-0285 with a lock refresh). **A red weekly
  run can be a warning, not a vulnerability (2026-10-26):** on a schedule `rustsec/audit-check` opens an issue for each
  advisory, informational ones included, and the job has no `issues: write`, so the refused call ("Resource not accessible
  by integration") fails the run; read the JSON in the log before treating it as a vulnerability (RUSTSEC-2026-0386,
  tokio *unsound*, Increment 190). **When the JSON does hold a vulnerability (2026-12-07, `serde_json`
  RUSTSEC-2026-0649 and 0650, Increment 240):** the job then fails on a pull request and a push too, so the lockfile
  is updated at once. To say whether a build of this workspace held the affected code, read which feature compiles
  it, take the resolved features from `cargo tree --workspace --target all -f '{p} [{f}]' -i <crate>`, and run the
  advisory's reproduction in a scratch crate outside the repository with and without that feature; the run with it
  is the control. **The tool is on the development machine since 2026-12-18 (`cargo-audit` 0.23.0):** `cargo audit`
  at the workspace root is a local gate before a pull request (at `c61cffa2`: 316 locked crates, no advisory, no
  yanked version). A yank warning that ends "consider running without --locked" is `cargo install --locked`'s and
  names the lock file inside the installed tool's package, not this workspace's; compare the versions it names
  with this lock before acting on it.
- **Apache-2.0 header** comment on every source file (ported from the Java originals'
  header style). EXCEPTION ruled by Eric 2026-09-11: `templates/*` starter sources carry a
  ONE-LINE scaffold attribution instead — templates seed field applications that are not
  open source, so the full Accenture copyright header must not ride into user code.
- Each ported module's `//!` doc names the **Java class it ports** (e.g.
  `org.platformlambda.core.util.ConfigReader`) so reviewers can diff behavior side-by-side.
- **Tests:** unit tests in-module (`#[cfg(test)]`), integration tests in `tests/` with
  fixtures under `tests/resources/` (mirrors Java's `src/test/resources`).
- **Behavior-parity notes** in doc comments wherever the Rust port deliberately mirrors a
  Java quirk (e.g. YAML-tab tolerance) or deliberately diverges — no silent divergence.
- Config-file syntax verbatim (D9): `classpath:/`, `file:/`, `${ENV:default}`, dotted routes.
- **`docs/INCREMENTS.md` is the historical ledger** (maintainer-requested, 2026-07-16):
  one overview row + one section per increment, added as part of each increment's
  definition of done (design rationale stays in `draft-design-specs/platform-core-port.md`;
  the ledger records what shipped when).
- **Example apps are standalone `examples/<name>/` workspace crates** (increment 10,
  2026-07-16): annotated functions + `platform_core::auto_start_main!();` with the app's
  `resources/` beside its `Cargo.toml` — never cargo examples inside a library crate.
  Event-script and knowledge-graph demos land as sibling `examples/<name>/` crates.
- **`tests/ui` compile-fail FIXTURES are test resources — no license headers** (Eric,
  2026-07-26: "ok with the tests/ui without license headers"): a header shifts every
  `.stderr` line and forces TRYBUILD regeneration; treated like Java's
  `src/test/resources` files. The ui RUNNERS (`tests/ui.rs`) do carry headers.
  **Packaging rule (2026-09-20):** every file under `docs/guides/**` and `docs/test-reports/**` must also be
  listed in `system/ai-contract-provider/resources/skill/files.list` — the snapshot test
  `inventory_equals_the_documentation_closure` walks both trees (PR #286's first push failed on a new report).
  <!-- id: conventions-rust-baseline | created: 2026-07-15 | last_used: 2026-09-02 | uses: 113 | tier: core | origin: 2026-07-15-224707.md -->

- **Declare a Memory Reference when a fact is CONSULTED to make a decision, not only when it is edited (Eric agreed,
  2026-09-04) — since agent-memory v4.42.1 the protocol states the rule, and this fact keeps the local history.** The rule:
  `memory/PROTOCOL.md` (*Maintain memory while working*: a fact is relied on when it shaped a decision) and `DECAY.md` §2; its
  review-time half is `REVIEW.md` step 6, *declaration gaps* (the window's commits first, v4.42.2). Raised upstream from this
  repo and mercury-composable on 2026-10-04 and adopted the same day (upgraded here by #353 and #354), the path the RFC rule
  took ([[conv-proposals-not-in-adr-ledger-rust]]). Twin of `conv-declare-consulted-references` in mercury-composable. Local
  history - two archivals reversed before commit by reading the window for the fact's subject: `conv-template-version-sweep-rust`
  (2026-09-21; the v4.12.12 sweep had applied it undeclared) and `redis-restart-aware-retry` (2026-10-04; Increment 146 had
  pinned its contract undeclared).
  <!-- id: conv-declare-consulted-references-rust | created: 2026-09-04 | last_used: 2026-09-04 | uses: 1 | tier: core -->

- **A proposal is not a decision: raise it in `docs/arch-decisions/RFC.md` as `RFC-NNNN`, never as a
  `Proposed` ADR (Eric, 2026-09-18 on the Java side; adopted here 2026-09-19 in lock-step — "ADR were
  done in a lockstep so it would require the same treatment").** The ADR ledger is an immutable journey
  of decisions, so an entry is written when a decision is *accepted*, never before; a withdrawn
  proposal has no honest ledger status. `RFC-NNNN` and `ADR-NNNN` are separate sequences. The rule is
  also upstream — agent-memory protocol v4.41.2 and the v4.42.0 governance pair, whose `RFC.md`
  skeleton this repo carries byte-for-byte (status vocabulary `Open · Parked · Promoted → ADR-NNNN ·
  Withdrawn`, entries never deleted, newest first). Adopted in the sitting that accepted the three ADRs
  left at *Proposed* (0012–0014), each verified delivered in the tree first, with ADR-0012 amended in
  place rather than superseded because it had never left *Proposed*. **The snapshot rule, learned from
  the Java red main (#421/#424), applied before the change this time:** the AI-contract snapshot
  link-checks every relative link inside itself, so a doc page the ledger links to must be enumerated
  in TWO places here — `system/ai-contract-provider/resources/skill/files.list` (which `build.rs`
  embeds from) and `snapshot_test.rs`'s fixed extras — a Rust change, not docs-only. **Since 2026-12-17
  (Increment 245) a superseded or deprecated entry is marked and moves, whole, to
  `docs/arch-decisions/ARCHIVE.md`,** and the ledger lists only the decisions in force (agent-memory v4.43.0's
  ledger rule); the archive is packaged in the same two places, because the ledger links to it. Twin of
  `conv-proposals-not-in-adr-ledger` in mercury-composable; relates [[eric-release-rhythm-rust]].
  <!-- id: conv-proposals-not-in-adr-ledger-rust | created: 2026-09-19 | last_used: 2026-09-19 | uses: 1 | tier: core | origin: 2026-09-19-022252 -->

- **The Playground webapp and its help pages come from the Java repo; this repo holds a deployed copy (Eric, 2026-10-02; PR #347 merge `781fae43`, Increment 152; the Java twin is mercury-composable #496, squash `a6dc9ce5`; both MERGED 2026-10-02).**
  `crates/knowledge-graph/webapp/` is retired (K7 of the port spec superseded). `npm run release:rust` (or `release:all`, both engines from one build) in
  `mercury-composable/system/minigraph-playground-engine/webapp` builds once and deploys the hashed assets to `resources/public/assets/`, the entry page to `resources/template/playground.html` and a
  MIRROR of the help pages to `resources/help/`: the help is compiled into the bundle and read by this engine for the console `help` command, so both copies have one source. **Rule:** never edit
  `resources/help/*.md` or the bundle here; edit in the Java repo and release to both (the next deploy overwrites). The Java repo expects this repo beside it (`…/sandbox/mercury`); `MERCURY_RUST_REPO`
  overrides (a worktree, for instance). The help sets were consolidated: this repo's 2026-07-19 rewrite is the base of the single set, Java-only content kept, engine-neutral wording, the differences
  stated in place (`graph.js` is deprecated in Java and not registered here), and one claim of this repo's `help session` corrected (`session reset` starts an empty draft on both engines); 12 pages
  changed here, 30 are byte-identical with the previous set. The bundle brought the three Java fixes the copy was behind (mercury-composable #493, #495; the test setup of #494 has no bundle effect) and
  is byte-identical with the Java engine's (`index-lxX8FQ68`; `index-CN-KsNrA` since PR #348 (merge `67a31296`, 2026-10-02), the deploy of the clipboard paste fix mercury-composable #497 (squash `029e5a9f`), the first deploy-only twin
  of a Java webapp fix). `Cargo.toml` has no `exclude` any more; `cargo package --list` carries 214 files, the 42 help pages, the bundle and the entry page, no
  webapp path and no source map. The source maps stay gitignored here. Supersedes [[webapp-bundle-follows-help-edits]] (the rule that a help edit needs the rebuilt bundle still holds, now from the
  Java repo). Relates [[example-and-template-carry-their-flows]].
  **Since Increment 223 (2026-11-30; #434, merge `93482b0d`; the twin of mercury-composable #693, squash `b57f75c0d`):** the bundle carries `THIRD-PARTY-LICENSES.md`, the license notices of the 92 npm
  packages compiled into it (MIT, ISC, BSD 3-Clause), written by the webapp build (Vite's `build.license`) and deployed beside the chunks. It is generated, never edited here;
  `the_bundle_ships_its_license_notices` in `tests/home_page.rs` fails when a deploy leaves it out, and `cargo package --list` carries it. The check that every package has its entry is the Java
  repository's (`BundleNoticesTest`), since the source maps are tracked only there. A deploy-only twin of a webapp change that is not merged yet runs `npm run release:rust` from that change's branch.
  **Increment 244 (2026-12-11; #459, merge `cf0f70a2`, MERGED the same day; the twin of mercury-composable #735, squash `0af19129e`):** the bundle is `index-Do5xIvL9`, deployed from the Java repository's `main`. Its Schema panel saves a
  draft's OpenAPI document under a name by the rule for a graph id, and this engine's route writes the same name into `Content-Disposition` (`file_name_of` in `rest.rs`): a draft's name is free text that a
  member of a session typed, and it reached the file name as typed. A deploy that carries a fix with an engine half goes with that half in one pull request here.
  **Increment 246 (2026-12-18; #463, merge `c61cffa2`, MERGED the same day; the twin of mercury-composable #743, squash `8f600152b`):** the bundle is `index-BShdjTnS`, deployed from the Java fix branch before its merge and compared with the Java
  `main` after it: identical. Its help page `help deploy.md` names `graph.hot.throttle` ([[conv-config-key-value-or-parent-rust]]). It was built with Vite 8.3.5, the committed bundle's version, while the
  Java lock file names 8.4.4 since a dependency update that rebuilt no bundle.
  **Increment 247 (2026-12-18; #464; the twin of mercury-composable #746):** the bundle is rebuilt from the lock file, Vite 8.4.4 with Rolldown 1.5.1, and is `index-DXQ5RduE`; every chunk, the application's stylesheet and the
  entry page changed, and the two vendor stylesheets and the notices did not. A bundler update in the Java repository that rebuilds no bundle leaves both engines' copies behind the lock: read its merge for bundle files.
  <!-- id: webapp-single-source-java-repo | created: 2026-10-02 | last_used: 2026-12-18 | uses: 37 | tier: active | supersedes: webapp-bundle-follows-help-edits | origin: 2026-10-02-180239 -->

- **Tests remove the temporary files they write when they complete, verified by measuring (Eric, 2026-10-06; Increment 162, PR
  #360 merge `acf767d7`, MERGED 2026-10-06 05:35Z).** A test binary runs its tests in parallel and has no after-all hook. Per-process files go under `test_support::temp_path`
  (`mercury-test-support`, dev-only: one folder per process, removed by one `atexit` hook), and a cleanup the code under test owns
  registers with `test_support::run_at_exit`: every test in a binary that keeps the default store registers
  `elastic_queue::shutdown_cleanup`, which a test binary never runs otherwise (only the lifecycle's graceful exit does). A starter
  template, which cannot depend on the workspace-only crate, uses a drop guard. A test that calls `shutdown_cleanup` needs a process
  of its own, because the cleanup removes the holding area. Verify per test binary: a marker file, each binary run from its package
  folder, then `find -newer` over the system temp folder and `/tmp`. Java twin fact `conv-tests-remove-temp-files`; the thread is the
  Java repository's `test-temp-file-housekeeping`.
  <!-- id: conv-tests-remove-temp-files-rust | created: 2026-10-06 | last_used: 2026-12-18 | uses: 13 | tier: active | origin: 2026-10-06-053150 -->

- **This repository's guides follow the Java repository's text closely, and a difference needs a reason stated where
  it is (the maintainer, 2026-11-24, on review of Increment 210: "The Rust doc should closely follow Java repo unless
  there is a reason").** The Java change for the month and year date plugins could not land in two pages:
  `flow-schema-reference.md` was a terse page written for this repository, with no plugin catalog, and
  `command-reference.md` kept tables where the Java page has definition lists. Both were aligned in the same pull
  request (#420). **Why:** a Java docs hunk must have a place to land here, and a reader of both engines must not find
  two descriptions of one behaviour. **How to apply:** take a Java docs change with `git apply`; when a hunk has no
  place, align the page first, never leave the hunk out. To align a page, start from the Java text and apply each
  difference as an explicit edit, checked against this engine's source. The reasons that count: this engine behaves
  differently (a note marked *Rust port*), a Rust API or code example, a reference that names the other repository or
  this ledger, and a Java statement that does not hold on this engine (raise it for the Java page). A rule this
  repository had verified against its source stays, after the Java text, when the Java page is silent. Every page was
  reviewed against this rule on 2026-11-24; the remaining work is the thread [[guides-alignment-with-java]]. The
  review's main lesson: the commonest difference was not between the engines but a Rust sentence the Rust source no
  longer matches, so a guide statement about what is "not ported" or what "fails" is checked against the code when
  the code changes.
  <!-- id: conv-guides-follow-java-rust | created: 2026-11-24 | last_used: 2026-12-18 | uses: 19 | tier: active | origin: 2026-11-24-044858 -->

- **A YAML file is YAML 1.2.2: the family adheres to it, and this engine takes no form of YAML 1.1 (the maintainer,
  2026-11-29; #432, #433, mercury-composable #690).** The rulings, in order: this engine follows the Java engine
  where its behaviour is documented, so a flag of a `rest.yaml` entry is on for the text `true`
  (`parse_flag`); `yes`/`no` as a boolean need no support, "because yes/no as boolean is not documented as
  supported. It is just the Java YAML reader being more relaxed"; and, after reading both specifications, "In YAML
  1.2, it drops some 1.1 quirks to make it compatible with JSON. Therefore, it makes sense to adhere to newer specs
  v1.2.2", documented "so that developers and their AI assistants do not try to use the YAML 1.1 additional
  syntax". The Java engine keeps SnakeYAML, a YAML 1.1 reader, for the moment; this engine's `yaml_serde` reads
  YAML 1.2, and the language packs follow. **How to apply:** add no YAML 1.1 spelling to the reader (`yes`/`no`,
  a leading-zero octal, base 60, underscores, the merge key); a page that shows YAML writes `true`/`false`, plain
  decimal numbers and quoted text, as *Writing a YAML file* in the Configuration Reference says; "the Java engine
  does it" is a reason only where a Java guide or a shipped file states the behaviour. The reader departs from the
  core schema in two places, both the library's and unchanged: `0b101` is 5, and a number with a leading zero is
  text.
  <!-- id: conv-yaml-1-2-2-rust | created: 2026-11-29 | last_used: 2026-12-06 | uses: 2 | tier: archive-candidate | origin: 2026-11-30-065731 -->

- **A release is prepared by a fixed set of gates, and the packaging gate names the published crates (2026-12-02,
  at 4.12.32; the 4.12.31 log already said so and it was not read).** The workspace had 28 members and thirteen
  published at 4.12.32; Increment 237 added `mercury-log-masking`, so the tree holds 29 and fourteen. `cargo package --workspace` stops at a member that is not published, whose path dependencies
  carry no version, so the gate passes each published crate with `-p` - the members whose `publish` is not
  `false`, read from `cargo metadata --no-deps` - to `cargo package --locked --offline`, from the committed tree
  and with the build verification on (a minute and a half). The memory files are outside every package and do not
  count as uncommitted changes. The other gates: `cargo fmt --all --check`; `cargo clippy --workspace
  --all-targets --locked --offline -- -D warnings`; `cargo test --workspace --locked --offline` (17 minutes with
  its build; its tests bind port 8090 as the Java reactor's do, so the two run one after the other); the two
  documentation checks; the Playground bundle without its maps, the entry page and the help pages compared byte
  for byte with the Java repository's ([[webapp-single-source-java-repo]]); the CHANGELOG's placement against the
  newest tag. The sweep is the workspace's `version`, the three templates' own and every path dependency on a
  `mercury-*` crate, plus the lock's lines for the workspace's packages; `cargo tree --workspace --locked
  --offline --depth 0` shows that the lock agrees, where `cargo metadata` without `--no-deps` resolves every
  platform and fails offline on a crate the cache lacks. **One gate is online, because an offline gate reads the
  local copy of the registry's index and cannot see a yank newer than it:** at 4.12.32 the maintainer's
  `cargo publish` warned about a locked `pin-project-lite` yanked that morning ([[pin-project-lite-yanked]]).
  `cargo package --locked --no-verify` for the published crates, without `--offline`, takes five seconds, builds
  and uploads nothing, and prints a warning for every locked version that is yanked. **CI had said so, in a green
  job:** the `audit` job reports a yanked crate as a warning and does not fail on it, so on the release's pull
  request it was green with one annotation, `1 warnings found!`, where the pull request before it had none; the
  detail is in the `Security audit` check on the merge commit. I had read the job's conclusion and not its
  annotation. **How to apply:** before a release preparation, read this fact and the last release's log for the
  commands; derive the list of published crates and every count from the tree; run the online gate before the
  pull request and again before the publish; read the annotations of the `audit` job on the pull request before
  the handoff, since an annotation there is a finding; state a gate in a pull request's text only after it has
  run; a release has no ledger section; after the publish, read the registry - every crate at the version, none
  yanked, each checksum equal to the crate packaged from the tag with `--no-verify`.
  <!-- id: conv-release-gates-rust | created: 2026-12-02 | last_used: 2026-12-11 | uses: 7 | tier: active | origin: 2026-12-02-223744 -->

- **A configuration key holds a value or other keys, never both, and a key the engine reads is tested from a
  configuration file (the maintainer, 2026-12-17, in the Java repository: "parameter name in configuration
  management is hierarchical", then "the parameter name fix also applies to the Rust twin"; Increment 246, #463, merge
  `c61cffa2`, MERGED 2026-12-18, the twin of mercury-composable #743).** `ConfigReader` sets the dotted names of a `.properties` file and the keys
  of a YAML file into one nested map, so a key set under a key that holds a value replaces the value with a
  map. The released `graph.hot.deploy.throttle` lay under the `graph.hot.deploy` switch: in a file beside it
  the switch read as off and no line said why, in 4.12.31 to 4.12.33. Every test had configured hot deployment
  through `configure_with`, none through a file. The key is `graph.hot.throttle`; a switch that reads as a map
  is an ERROR at startup that names the keys under it; the old name is still read as a runtime argument.
  **How to apply:** before a new key is written into a guide or code, check it against the existing keys both
  ways - does it lie under a key that holds a value, does it hold a value and have keys under it; a switch and
  its options are siblings; a key the engine reads gets one test that sets it in a properties file or a YAML
  file through `ConfigReader::load`; a `-Dkey=value` runtime argument is looked up by its whole name before
  the files and does not show the conflict; a route may share a prefix with a key (`kafka.health`,
  `kafka.health.timeout`), since a route is no configuration key. The configuration reference states the rule
  (*Naming a key*). The Java fact is `conv-config-key-value-or-parent`; the design it came out of is the Java
  register's RFC-0021, whose build has a twin here in the same sprint.
  <!-- id: conv-config-key-value-or-parent-rust | created: 2026-12-18 | last_used: 2026-12-18 | uses: 1 | tier: working | origin: 2026-12-18-005326 -->

## Blueprint  *(gap from Current State → Vision; `(blueprint)` threads serve `vision-mercury`)*

> The `(blueprint)` items live one-per-file in `memory/open-threads/` (v4.39.0). This section is
> the visible Vision link PROTOCOL expects; the threads carry the detail.
>
> - Both derived gaps closed at the 2026-09-17 review's closure gate (Eric): `bp-foundation-to-ui`
>   (delivered/absorbed — the UI is the lock-step Playground webapp) and `bp-kafka-connectors-backlog`
>   (the Kafka service mesh stays out of scope; minimalist-kafka is in scope and continues under
>   `ot-minimalist-kafka-port` → serves: vision-mercury; sync-over-async shipped 2026-09-13).
> - No open `(blueprint)` gap at present — new gaps are derived as threads when they surface
>   (`grep -l '(blueprint)' memory/open-threads/`).
>
> <!-- restored 2026-09-04 after the smoke test found no Blueprint→Vision link in continuity; updated 2026-09-17 at the closure gate -->

## Open Threads

> Open Threads live **one per file** in `memory/open-threads/` (`thread-<id>.md`;
> filename = the thread's fact id) so concurrent thread work never merge-conflicts
> (v4.39.0). List that directory to see them; unchecked `- [ ]` threads are the live
> workstreams and never decay. Mark a completed thread `- [x]` in its file and leave
> it — the review sweeps it to the archive once older than `archive_window` sessions.
> Don't archive by hand. See `.agent/schema.md`.

## User Preferences

- **Release rhythm (Eric; confirmed for this repo 2026-09-04, in force for many iterations
  already).** Claude Code prepares every release artifact — branch, version sweep, build and test
  verification, CHANGELOG, release notes — but never merges, tags, or publishes without Eric's
  explicit go-ahead for that specific step; **PR-open and tag/publish are each individually
  gated.** Same rhythm as the Java engine's `eric-release-rhythm`, which the two repos exercise
  in lock-step at each shared version. Recorded here after the 2026-09-04 smoke test found this
  section empty while the practice was visible throughout the archive and every recent log —
  raised to Eric rather than inferred, since this section forbids inferring, and confirmed by him.
  **Amended 2026-11-24, a standing rule stated by the maintainer:** "for future fixes, you can commit and push without
  asking me. I will do PR review and merge after that." Given when Auto-fix was turned on for PR #418 and confirmed as
  standing, not for that PR alone. Applied as (the agent's reading of its scope): a fix for a CI failure or a merge
  conflict on an open pull request is diagnosed, fixed, verified, committed and pushed without a go-ahead. Unchanged:
  opening a pull request, merging, tagging and publishing each wait for the maintainer's go-ahead, and review and merge
  are the maintainer's.
  <!-- id: eric-release-rhythm-rust | created: 2026-09-04 | last_used: 2026-09-04 | uses: 1 | tier: core | note: an operating preference that does not decay in relevance; core so it cannot fade out of the layer as its Java twin nearly did -->

## Team / Members

(none recorded — a public open-source repository does not list its team in memory; the maintainer record was removed
2026-10-04 at the maintainer's request, and it is not to be re-added)
