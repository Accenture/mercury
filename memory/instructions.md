# Agent Instructions — mercury

## What This Project Is

mercury is a **Rust port of `mercury-composable`** — Accenture's event-driven, composable
application platform, whose canonical implementation is in Java. It carries the *same*
product vision as the Java project, re-delivered in Rust **bottom-up: foundation → user
interface**. Three core layers are in scope — **platform-core** (foundation), **event-script**,
and the **active knowledge graph**; the **Kafka service mesh is deliberately out of scope**.
The authoritative, detailed vision lives in the official mercury-composable (Java) project —
we *map, don't mirror* (see `memory/vision.md`).

At enable time (2026-07-15) this is a **greenfield / private prototyping repo**: it contained
only a placeholder `README.md` and a single commit — **no source code, build system, or
crates yet**. The porting will land those; record the concrete stack in
`memory/continuity.md` → `## Stack & Tools` as it takes shape. Once the foundation is
sufficient, the repo **graduates to the official Accenture repo** — the private repo keeps
rapid prototyping quiet for public readers. Treat the Vision as the north star and let each
delivered increment become the next Current State (the VBDI loop — see `DECAY.md` §12).

**Type:** Event-driven composable application platform (a Rust port of the Java engine)
**Primary language:** Rust (edition 2021) — multi-crate Cargo workspace
**Framework / stack:** tokio, hyper, serde, rmp-serde; see `memory/continuity.md` → `## Stack & Tools`

> High-level only. The precise dependency list and current versions live in
> `memory/continuity.md` → `## Stack & Tools` (the live source of truth) — keep this
> section enduring and don't duplicate them here.

## Repository Structure

Cargo workspace; sixteen crates that are published (fourteen on crates.io at v4.12.33, and
`mercury-minigraph-deploy-redis` and `mercury-ask-person` from the release after 4.12.33) — the seven core
crates under `crates/` and nine add-ons under `extensions/`; six workspace members stay unpublished (`publish = false`:
the test support, the Redis test double, the API playground, the Simple inbox, the graph packager and the
benchmark reporter):

```
crates/
  platform-core          ← the engine: event bus, registry, PostOffice, REST automation (hyper)
  platform-macros        ← #[preload], #[main_application], … the link-time inventory carriers
  event-script           ← compiles & executes YAML flows (flow YAML is identical to Java's)
  event-script-macros    ← #[simple_plugin]
  knowledge-graph        ← MiniGraph: graph executor, skills, Playground
  knowledge-graph-macros ← #[fetch_feature]
  minimalist-kafka       ← opt-in Kafka library: flow adapter (inbound) + notification (outbound),
                           with this engine's own Schema Registry codec (ported K1–K5, v4.12.14)
  test-support           ← one temp folder per test process, removed at exit (dev-only, unpublished)
extensions/
  redis-connection       ← the shared Redis client foundation (standalone or cluster, health probe)
  sync-over-async        ← the Redis rendezvous transport (streaming return route across pods)
  distributed-cache      ← v1.cache.redis — one action function over opaque bytes, Java byte-compatible
  minigraph-state-redis  ← pluggable suspend/resume state store
  minigraph-deploy-redis ← the hot-deployed graph sets held in Redis, in place of a shared folder (Increment 249)
  opentelemetry-forwarder← the no-SDK OTLP trace forwarder, opt-in by otel.forwarding
  agent-loop             ← llm.run, the agent loop of RFC-0011 (Increment 198; published since 4.12.30)
  log-masking            ← the elective log filter of RFC-0019 around the engine's public logger (Increment 237)
  ask-person             ← ask.person, ask.answer, notify.person: the engine side of the ask-a-person protocol,
                           ADR-0043 in the Java ledger (Increment 254)
  redis-test-double      ← test-only Redis double (publish = false)
  api-playground         ← Swagger UI in a Mercury page, the Java extension's twin (publish = false)
  simple-inbox           ← the Simple inbox, a sample gateway of that protocol (Increment 256; publish = false)
examples/<name>/         ← standalone workspace crates, never cargo examples in a library crate
                           (hello-world, hello-flow, minigraph-playground, sync-over-async-demo,
                           distributed-cache-example, kafka-demo)
templates/<name>/        ← copy-out starter projects for the three layers (starter-function,
                           starter-flow, starter-graph — workspace-built; a copy drops the path keys)
system/ai-contract-provider ← serves the version-matched AI documentation contract
tools/graph-packager     ← packs, unpacks and inspects graph sets (RFC-0005; publish = false)
benchmark/benchmark-reporter ← self-contained end-to-end performance reporter (publish = false)
docs/ (guides, llms.txt, INCREMENTS.md)   draft-design-specs/   scripts/
```

(At enable time, 2026-07-15, the repo held only `README.md` plus the agent-memory layer —
that history is preserved in the archive, not here.)

## Core Abstractions (inherited from mercury-composable — the behavior being ported)

Descends from the **actor model** (Akka lineage): a **function** is an isolated actor,
addressed only by its **route name**; the only thing passed between functions is an immutable
**`EventEnvelope`**. There are no direct calls between user functions.

- **Function** — implements the equivalent of `TypedLambdaFunction<I,O>`:
  `handle_event(headers: Map<String,String>, input: I, instance) -> O`. Stateless; registered
  by route name (lowercase dot-separated, ≥1 dot).
- **EventEnvelope** — immutable message with three parts: **metadata** (`id`, `to`, `from`,
  `reply_to`, `cid`/correlation, `trace_id`, `status` [HTTP-style, ≥400 = error], timing),
  **headers** (`Map<String,String>`), and **body** (payload). MsgPack on the bus, JSON at HTTP
  boundaries.
- **Platform** — the registry: register a function at a route with N instances (workers),
  `has_route`, `release`.
- **PostOffice** — the messaging client: `send` (fire-and-forget), `request(event, timeout)`
  (RPC), broadcast, scheduled send.
- **In-memory event bus** — the transport. Point-to-point → one worker instance; broadcast →
  all instances. Java uses Eclipse Vert.x + Java 21 virtual threads (blocking-style code that
  performs like reactive); the Rust port re-implements this on its own async runtime.
- Higher layers reuse the *same* function unchanged: wired by HTTP (a **service**), by a flow
  (**Event Script** task), or by a graph (**knowledge-graph** skill).

## Port Scope & Source Mapping

Canonical source: `mercury-composable` (Java, `com.accenture.mercury`; a release here adopts the Java
release number when this repository has changes, and catches up closely once Java has a new release, since Java is the
reference implementation (Eric, 2026-11-03) — see `continuity.md` → Project State for the current version). The
authoritative behavior spec is that repo + its `docs/guides/` — we **map, don't mirror**.

**In scope** (the three layers → Rust):
- `system/platform-core` → the foundation (event bus, EventEnvelope, PostOffice, Platform).
- `system/event-script-engine` → the YAML flow DSL + engine.
- `system/minigraph-playground-engine` (+ `core/graph`) → the active knowledge graph.

**Out of scope** (confirmed by maintainer; refined 2026-07-20):
- Kafka service mesh (service discovery + sync-over-Kafka): all of `connectors/`
  (`cloud-connector`, `service-monitor`, `kafka-connector`, `kafka-presence`),
  `helpers/*-standalone`.
- NOTE: `system/minimalist-kafka` and `system/twin-kafka` are lightweight cloud-native
  connectors, NOT mesh — reclassified 2026-07-20 to the port backlog with `sync-over-async`.
  Since then: `sync-over-async` shipped 2026-09-13, `minimalist-kafka` shipped in v4.12.14
  (K1–K5, Schema Registry included; thread closed 2026-09-23); `twin-kafka` stays deferred.
- **Spring adapters** (`rest-spring-3/-4`) — Spring is Java-only. Note: platform-core's *own*
  REST automation (`automation/` package, Vert.x-based, no Spring) **is** in scope as a later
  increment — the Rust port gets its HTTP boundary from there.

**Port order within platform-core** (maintainer, 2026-07-15): **configuration management
first** — `AppConfigReader` / `ConfigReader` / `MultiLevelMap` and the `resources/` folder
convention — because everything (main app, unit tests, integration tests) relies on it. The
event-bus foundation (EventEnvelope/Platform/PostOffice) is increment 2. Config file syntax
(`classpath:/`, `file:/`, `${ENV_VAR:default}`, dot-bracket keys) is kept **verbatim** so
config files port between the Java and Rust versions unchanged. See
`draft-design-specs/platform-core-port.md`.

**Deferred / TBD** (decide when reached): `mini-scheduler`; `twin-kafka`. Of the once-deferred
`extensions/*`, five are ported (see Repository Structure); `examples/*` now holds six reference
apps, `hello-world` being the foundation validator.

## Conventions Observed

The Rust baseline is established and live — the canonical statement is the
`conventions-rust-baseline` fact in `memory/continuity.md` → Conventions (kept there, not
duplicated here). Headlines: `cargo fmt` + `cargo clippy --all-targets` clean is the
definition of done; Apache-2.0 header on every source file (`tests/ui` compile-fail
fixtures exempt — Eric-ratified carve-out, 2026-07-26); each module's `//!` doc names the
Java class it ports; unit tests in-module, integration tests under `tests/` with
`tests/resources/`; behavior-parity notes for deliberate divergences; `docs/INCREMENTS.md`
ledger per increment. *(This section said "None yet — no Rust code" until 2026-08-22 —
stale since increment 1; caught by the memory smoke test.)*

## Tone & Style

- Be concise unless detail is explicitly requested.
- Prefer prose over bullet lists for explanations.
- When suggesting code changes, match the existing style and patterns in this repo.
- Always check `memory/continuity.md` for prior decisions before suggesting
  architectural changes.

## Core Rules

1. Never modify files outside the project scope without asking.
2. Follow the existing code style — do not reformat files unnecessarily.
3. When in doubt about a pattern or convention, ask rather than assume.
4. Record all significant decisions in the session log and continuity file.
5. If you see a TODO, open thread, or obvious issue, note it in continuity.md.
6. **Compartmentalize downstream secrets (standing instruction, Eric, 2026-09-30).** This
   repository and its siblings — `mercury`, `mercury-composable`, `mercury-python`,
   `mercury-nodejs`, `mercury-go` — are open source. Nothing that identifies a downstream
   adopter may enter them: **customer or company names and brands, project and repository
   names, people's names, and other project-identifiable data** (pilot lengths and dates,
   internal RFC/ticket ids, business-domain specifics, hostnames, cloud accounts). This
   covers code, tests, docs, commit messages, PR text, and above all `memory/` — session
   logs, `continuity.md`, `open-threads/`, archives, and any ADR/RFC entries. A downstream
   brand name is never recorded in session memory or in any open thread.
   - **Refer to it generically:** "a downstream adopter", "the field" (client production
     installations that consume Mercury releases through their own governed pipelines), "a
     field installation". Describe the *technical* need, not whose need it was or what
     business it serves; generalize a domain-specific example (e.g. "financial contracts",
     not the adopter's industry niche).
   - **Input documents from a downstream project** (feature requests, design drafts) may name
     their origin. Read them, but scrub before anything is copied into this repo: names,
     "prepared in <their repo>", their internal RFC numbers, adopter-specific use cases.
     Cite them in memory only as "a downstream design draft" — never by path or repo name.
   - **Scan before committing or opening a PR:** `git diff` (and staged memory) for any
     identifier from the source material. If something leaks, stop and tell Eric before
     pushing; history on `main` is append-only, so a leak cannot be quietly undone.
   - **The field's infrastructure cost and setup issues are out of scope too (Eric, 2026-10-16):**
     an API credit balance, cloud account setup, expired credentials, model access gating and
     similar matters are outside this open-source project's control and are escalated to the
     field admin. They are never logged here, in memory or in docs; a record says what the
     project did and learned, not what the field's infrastructure did.
   - Applies to every agent and every session, including lightweight logs. The rule's history
     lives in mercury-composable (`memory/instructions.md` Core Rule 6, fact
     `conv-compartment-downstream-secrets`).

## Testing

Built-in Rust test harness. Unit tests in-module (`#[cfg(test)]`); integration tests in each
crate's `tests/` with fixtures under `tests/resources/`; compile-fail macro tests via `trybuild`
in `tests/ui/`. `cargo fmt` + `cargo clippy --all-targets` clean is part of "done".

```bash
cargo test --workspace          # all tests
cargo test -p mercury-event-script
cargo clippy --all-targets -- -D warnings
```

**One integration file boots one shared server.** A second `#[tokio::test]` in the same file gets
its own runtime, which drops the shared server the first test started — add further cases as
sequential `async fn`s called from the single booted test (documented at `graph_runtime.rs:527`).

## CI / CD

GitHub Actions: `rust.yml` (build + `cargo test`), `docs.yml` (llms.txt link-integrity check →
`mkdocs build --strict` → gh-pages deploy on main), and `agent-memory.yml` (the ritual floor:
`memory-lint` + an advisory session-log check).

## Editing These Instructions

Only modify this file if the user explicitly asks to change the project
description, rules, or conventions. Treat it as stable configuration.
