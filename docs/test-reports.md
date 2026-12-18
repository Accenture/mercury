---
title: Test Reports
summary: The index of this repository's test reports - the interoperability runs between the Rust and Java engines
  and the language packs, the live drives of the agent graphs on this engine, and the port's certifications
  against outside systems. One entry per report, with its date, what it covers and a link.
layer: reference
audience: [developer, architect]
keywords: [test report, interop, live drive, certification, evidence, index]
---

# Test Reports

A test report is the permanent record of one run: what was tested, how it was set up, the evidence, what the run
found and what was fixed. A report is written when the run is made and describes the system at that date, so read
its date with it. Most were the evidence for a gate of the port, for a release or for a decision in the
[ledger](arch-decisions/ADR.md).

The reports are grouped by subject, oldest first within a group. The table of contents of this page lists every
report by name.

A run that drove both engines is recorded once, in the repository that led it. The Java engine's repository keeps
its reports - the live drives of hot deployment on both engines among them - on
[its own Test Reports page](https://accenture.github.io/mercury-composable/test-reports/).

## Interoperability between the runtimes

The Rust engine, the Java engine and the Python and Node.js language packs implement one set of contracts. These
reports are the runs in which two or more of them were driven against each other.

### Event over HTTP, Java ⇄ Rust

*2026-07-22.* The live, two-way validation of the Java and the Rust engine calling each other: the wire format, the
calling patterns and the same presentation of telemetry. It is kept as the playbook for a later language port.
[Read the report](test-reports/event-over-http-interop.md).

### Workflow suspend and resume, Java ⇄ Rust

*2026-07-30.* A mixed fleet of Java and Rust engines on one Redis state store, where every resume reads a record
that the other engine wrote. [Read the report](test-reports/suspend-resume-interop.md).

### Progressive rendering, all four runtimes

*2026-08-30.* The streaming contract - a reply in several events, and the server-sent events dialect of Event over
HTTP - across the two engines and the two function hosts.
[Read the report](test-reports/progressive-rendering-interop.md).

### Streaming return route, cross-pod

*2026-09-13.* Two Rust processes on one Redis, the user's request on one pod and the producers on another, with
checks for a lost notification, a lost close, a producer killed in mid-stream and a killed pod.
[Read the report](test-reports/streaming-return-route-cross-pod.md).

### Streaming return route, Java ⇄ Rust

*2026-09-13.* Four pods, two engines and one Redis: a Rust producer streams into a Java pod's rendezvous and a
Java producer into a Rust pod's, with recovery across the engines and a model's token stream produced by one
engine and rendered by the other. [Read the report](test-reports/streaming-return-route-polyglot.md).

### Distributed cache, Java ⇄ Rust

*2026-09-20.* The two engines' cache examples on one Redis: each engine reads, deletes and misses what the other
wrote, through a Redis outage and back. [Read the report](test-reports/distributed-cache-interop.md).

### Minimalist Kafka, Java ⇄ Rust

*2026-09-21.* The Rust port of the Kafka module against the Java module on one broker: the two engines chained in
both directions under one trace id, a consumer group of both, and a killed member's partitions taken over.
[Read the report](test-reports/minimalist-kafka-interop.md).

### Canonical package, Java ⇄ Rust

*2026-10-01.* The graph-set package written by each engine and compared byte for byte, for the tutorial graphs, the
test fixtures and the two command-line packagers.
[Read the report](test-reports/canonical-package-java-rust-interop.md).

## AI agents and the AI companion

### The AI companion test log

*2026-07-18 to 2026-07-20.* A fresh AI agent, given the AI-agent documentation alone, operates the Playground and
helps a person build knowledge graphs, stage by stage, with what each stage found in the documentation and in
the grammar. [Read the report](test-reports/AI-companion-test.md).

### The LLM helper, certified through both engines

*2026-10-01.* The helper application of the Python and Node.js function hosts, driven by the Java and the Rust
engine through all three layers with real model calls: progressive rendering that is never buffered, and the
error contract. [Read the report](test-reports/llm-helper-certification.md).

### The agent demo graphs on the Rust engine

*2026-11-18.* The first live drive of the Playground's five agent graphs on this engine - the Java example's
models, compiled unchanged - through the Python language pack, with Redis, a graph database and an MCP server,
compared with the Java engine's drives. [Read the report](test-reports/agent-graphs-live-drive.md).

### The agent graphs from both engines through both language packs

*2026-12-01.* The live drive before the 4.12.31 release: the Playground example's six agent graphs and its triage
graph on the Java engine and on this engine, each through the Python and the Node.js pack, with a person's side
of a wait served by the packs. [Read the report](test-reports/release-4-12-31-live-drive.md).

## Observability

### OpenTelemetry forwarder against Dynatrace

*2026-09-22.* The live certification of the forwarder crate: an example application exports the engine's spans to
an OTLP endpoint, with the credential experiment that shows what a clean run proves. It is the twin of the Java
module's certification. [Read the report](test-reports/otel-dynatrace-certification.md).
