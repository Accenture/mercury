# Architecture Decision Records — Archive

> **For humans.** The history of the ledger: every ADR whose decision is **no longer in
> force**. The ledger, `ADR.md`, holds only the decisions in force; an entry that is
> superseded or deprecated moves here, so the ledger stays short enough to scan however
> often decisions are replaced. Read **on demand** — never part of the per-session agent
> read path, and not part of the scan an agent makes before proposing an architectural
> change (that scan reads the ledger and the open proposals in `RFC.md`).

## Rules

- **Moved, never deleted.** An entry leaves the ledger only by moving here, in the same
  change that sets its `Status` — `Superseded by ADR-NNNN` (replaced by a newer ADR) or
  `Deprecated` (expired or invalidated: no longer relevant, not replaced).
- **Whole.** The entry keeps its number, title, date, Abstract and Rationale as accepted —
  the reasoning is the history. Only its `Status` line and its entry comment change; its
  Rationale may gain a closing sentence saying when and why the decision stopped holding.
- **Links that now cross the two files are repaired**, in either direction: a same-file
  link such as `#adr-NNNN` becomes `ADR.md#adr-NNNN` in an entry moved here, and
  `ARCHIVE.md#adr-NNNN` where the ledger points at a moved entry.
- **A number is never reused.** A gap in the ledger's numbering is an entry in this file.
- **Newest first**, by number, in the ledger's entry format.
- **When to read it.** To follow a `Supersedes:` link from the ledger, to learn why an
  earlier decision was dropped before proposing something like it again, or for an audit.

---

## ADR-0002 — Async event engine: sequential-reading RPC at reactive performance {#adr-0002}
**Status:** Superseded by [ADR-0019](ADR.md#adr-0019) (2026-11-22: the abstract's `async-channel` event bus, one MPMC queue per route, was never built; the goal, tokio `async`/`await` as the realization, the lineage and the consequences stand there unchanged) · **Date:** 2026-06-22T22:47:23.000Z · **Serves:** vision-mercury
<!-- id: adr-0002 | status: superseded | superseded-by: adr-0019 -->

**Abstract.** Functions execute as **tokio tasks** over an **`async-channel`** in-memory event bus
(one MPMC queue per route, with FIFO back-pressure). A PostOffice RPC call (`po.request(...).await`)
reads as a straight-line request→reply to the caller, while the tokio runtime multiplexes many
in-flight requests over a small pool of OS threads — so sequential-style code performs at async
throughput.

**Rationale — this is the one entry whose *realization* the port changes.** The **goal is identical**
to the Java framework's: keep the **clarity of sequential code** (the code reads as the intent of the
application) without paying the throughput cost of blocking an OS thread per in-flight request. Java
achieves this with **Java 21 virtual threads over an Eclipse Vert.x event bus** — a virtual thread is
suspended and its carrier kernel thread released across an RPC. The Rust port achieves the same
property natively with **`async`/`await` on tokio**: an `.await` suspends the task and frees the worker
thread, no virtual-thread machinery required. The lineage is preserved and extended: Scala/Akka actor
model (Mercury v1) → Vert.x event bus (v2) → non-blocking engine (v3) → Java 21 virtual threads
(v3.1+) → **tokio async (this Rust port)**. Alternatives considered for the port were the same in
spirit: a hand-rolled thread-per-request pool (caps concurrency) or a fully callback-style API (harder
to read) — both rejected for the same reasons Java rejected them. Consequences specific to the port:
the framework requires the tokio runtime; the actor-model discipline is enforced by the borrow checker
plus the route-only coupling rule (ADR-0001) — notably **never hold a `MutexGuard` across an
`.await`**; and the port's platform-core benchmark measured this design **outperforming** the Java
virtual-thread baseline on the same RPC workloads (see `docs/INCREMENTS.md`, the platform-core
milestone).
