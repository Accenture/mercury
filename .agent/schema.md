# Memory File Schema

Format reference for all memory files. Use this when creating missing files
or when an agent needs to understand expected structure.

---

## memory/PROTOCOL.md

Canonical session protocol. Root `AGENTS.md` is only a one-line universal discovery shim
to this file. The protocol owns activation order, VBDI and skill routing, during-session
memory discipline, tracked-diff logging tiers, continuity updates, review cadence, safety,
and attribution. An enabled repository carries only this target-scoped contract;
operator routing never belongs in its copy.

---

## memory/instructions.md

Stable project context and agent rules. Edit rarely.

```
# Agent Instructions — {project name}

## What This Project Is
## Repository Structure
## Module Inventory     (monorepos only — remove for single-package repos)
## Conventions Observed
## Tone & Style
## Core Rules
## Testing
## CI / CD
```

Keep this file at the **enduring** altitude: what kind of project it is, its
structure, and conventions that rarely change. The precise, *volatile* stack facts
(current language version, dependency list, tool versions) are **not** duplicated
here — they live in `continuity.md` → `## Stack & Tools` (the live source of truth).
A one-line high-level descriptor here (e.g. "async Rust CLI") is enough; point to
continuity for specifics.

---

## memory/continuity.md

Live project state. Update every session.

```
# Continuity — {project name}

## Project State
- project:        string
- status:         string — a short current-state line: never a version history, never a commitment (a scalar is overwritten wholesale; a commitment needs its own thread — DECAY.md §6)
- last_enabled:   YYYY-MM-DD
- last_review:    YYYY-MM-DD | through <session-file>  (or "none yet")
- last_invariant_check: YYYY-MM-DD | through <session-file>  (or "none yet") — see REVIEW.md step 7
- last_harvest:   YYYY-MM-DD | through <session-file>  (optional; omit until first run) — when the `harvest-knowledge` skill last folded docs into memory; it reads this to scope the next harvest and stamps it on completion
- repo:           ~-relative path (e.g. ~/projects/foo) — NEVER absolute /Users/<name>/…; memory is committed & shared

## Architectural Invariants  hard constraints; never decay (omit the section if none)
## Stack & Tools             canonical live home for language/deps/tool versions (key: value)
## Key Decisions             bullet list, present tense
## Conventions               bullet list
## Open Threads              pointer note only — threads live one-per-file in memory/open-threads/ (v4.39.0)
## User Preferences          bullet list — record ONLY what the user explicitly states; never infer
## Team / Members            name: preferred agent
```

There is deliberately **no `last_session` field** (dropped in v4.39.0): it is fully
derivable — the newest `memory/sessions/` filename is the last session, and that log's
`**Agent:**` header names the agent — and as a scalar that changed every session it was
the most frequent merge conflict in the file. A pre-4.39.0 repo may still carry the
line; treat it as legacy-informational (latest wins on conflict; safe to delete).

`## Stack & Tools` is the single canonical home for the current stack — language
version, dependencies, tool versions. `instructions.md` gives only an enduring
high-level descriptor and points here; don't maintain the dep list in both.

**`status:` is a SHORT current-state line — not a changelog.** One or two sentences on
what the project *is right now*. **Never accrete per-version history into it** (a
"v4.1 did X… v4.2 did Y…" run-on): that turns one shared line into a giant merge-conflict
hotspot for concurrent teammates and duplicates the real history. Version/changelog history
lives in the project's own `CHANGELOG`/release notes and the **session logs** (each change's
`origin`); a fact's durable *why* lives in `docs/arch-decisions/ADR.md` if adopted. Keep
`status` resolvable at a glance.

### Concurrency & merge-friendliness (continuity.md is a shared file)

`continuity.md` is committed and edited by every teammate, on any vendor — so author it to
**merge cleanly**. Session logs and Open Thread files avoid conflicts by construction
(one file per event / per thread); the rest of `continuity.md` cannot, so follow these
conventions:

- **One fact per line.** No monster lines. A short line that two people change is a trivial
  conflict; a 20 KB line is an unresolvable one.
- **Append-only sections are independent facts.** `## Key Decisions` and `## Conventions`
  accrete bullets that don't depend on each other. (Open Threads no longer accrete here —
  each is its own file under `memory/open-threads/`, so concurrent thread work can't
  conflict at all.)
- **Conflict resolution = keep both, by default.** When two branches both added to an
  append-only section, the merge is a **union** — keep every side's bullets (they're
  independent facts); never drop one to "resolve" faster.
- **Scalar bumps take the later value.** `last_review` / `last_invariant_check` / the
  `status` version token: on conflict, keep the **later date / higher version**.
  (`.agent/version.md` is the canonical version; `status`'s token is just a human cue.)
- **Same-thread edits need a human.** Only a genuine semantic clash — both sides editing the
  *same* Open Thread file, or a `[ ]`→`[x]` race — warrants judgment; everything else is
  mechanical. Overlapping same-thread edits surface as a per-file conflict; separated edits
  merge cleanly keeping both sides — run the contradiction check on the merged thread.
- A left-behind conflict marker (`<<<<<<<`, `=======`, `>>>>>>>`) corrupts memory; `memory-lint`
  flags it as an ERROR.

These conventions keep conflicts *rare and mechanical*. When git **does** report a conflict in
`memory/`, follow **`MERGE.md`** (read on demand) — the tiered, human-gated resolution protocol:
mechanical hunks resolve by rule (union / take-later), a genuine semantic clash is **never** decided
by the AI (preserve both sides + raise a Contradiction or supersession for the human), and
`memory-lint` is the deterministic gate before the human approves the merge.

Each fact carries a metadata footer (HTML comment), maintained by the review ritual
— invisible when rendered, read/written by agents:

```
<!-- id: kebab-id | created: YYYY-MM-DD | last_used: YYYY-MM-DD | uses: N | tier: core|active|working|archive-candidate|superseded -->
  id         stable, unique within the file, assigned once at creation; names the thing, never its kind (no `ot-`/`thread-`/`bp-` prefix — DECAY.md §1)
  created    date the fact entered memory
  last_used  date of the most recent session referencing the id  (recomputed at review)
  uses       count of sessions referencing the id                (recomputed at review)
  tier       lifecycle bucket — see DECAY.md / REVIEW.md at the repo root
  superseded-by / supersedes   (optional) supersession links when a fact is replaced or invalidated — see DECAY.md §9
  origin                       (optional) the session-log file where the fact was Created — provenance; see DECAY.md §11
```

**At creation** the agent sets only `id`, `created`, and `tier` — `working` for an
ordinary fact, `core` for an Architectural Invariant — and seeds `last_used: <today>
| uses: 1`. It does **not** hand-edit `uses`/`last_used`/`tier` afterward; those are
recomputed by the review from session-log `## Memory References` (see `DECAY.md` §1).

**A fact that governs specific files names them in backticks** (v4.42.3) — repo-relative paths such as
`templates/*/pom.xml` or `system/rest-spring-3/`, a `<placeholder>` for a segment that varies. Before
archiving a fact as faded, the review lists the window's commits that touch those paths (`REVIEW.md`
step 6, *declaration gaps*); a path written without backticks is invisible to that check.

`## Architectural Invariants` facts and unchecked Open Threads (`- [ ]`) never decay.
Never decaying is not never checked: an unchecked thread not referenced for more than
`thread_stale_window` sessions is **stalled** and the review lists it in a human closure gate
(`REVIEW.md` step 8; `DECAY.md` §6) — closed or re-affirmed by a human, never by the tool. A
commitment that can complete independently gets its **own** thread: a sub-list inside a thread
or a Project-State scalar has no lifecycle of its own (v4.40.0).
Completed threads (`- [x]`) stay in their thread file until the review sweeps them (see
`memory/open-threads/` below / `REVIEW.md`) — don't archive them by hand. A completed
thread's record is a **3–6-line close stub** — outcome, PR/commit/release refs, one durable
lesson, `origin:` pointer — never a full ship narrative: that belongs in the origin session
log, and reviews condense oversized records (`[closed-thread-bloat]`, v4.38.0).

When a fact becomes **false** (a decision reversed, a dependency dropped), don't just
delete it: set its footer to `tier: superseded` + `superseded-by: <new-id>` (omit the
link for pure invalidation), record `Superseded: <old> → <new>` in the session log,
and let the review archive it flagged "superseded." See `DECAY.md` §9.

---

## memory/open-threads/thread-<id>.md

**One Open Thread per file** (v4.39.0). `<id>` is the thread's kebab fact id — the
filename is the identity and **never changes** for the thread's lifetime; updates edit the
file in place. The id **names the thing, never its kind** (v4.41.1): the directory and the
`thread-` file prefix already say it is a thread, so an id beginning `ot-` or `thread-`
stutters (`thread-thread-….md` reads as a typo and is not) — write `distributed-cache`, not
`ot-distributed-cache`. Existing ids are never renamed (`DECAY.md` §1 — the immutable logs
declare them). This is what makes concurrent thread work merge-free: parallel branches
touching *different* threads touch different files (no conflict possible). Within the
*same* thread file, ordinary git merge semantics apply (v4.39.1 precision): edits to
adjacent/overlapping lines conflict — a genuine Tier 2 semantic clash correctly reaching
a human (`MERGE.md`) — while edits separated by unchanged lines merge cleanly with
**both sides kept** (nothing is lost; whether the two statements are *consistent* is the
write-time contradiction check's job, `DECAY.md` §10 — exactly as it was when threads
lived in continuity).

File content is **exactly the thread's bullet block**, nothing else — the same shape that
previously sat under continuity's `## Open Threads`:

```
- [ ] **<title>.** <body — what the thread is, why it's open, next action>
  → serves: <vision-id or blueprint-id>   (VBDI trace, where applicable)
  <!-- id: <same-as-filename> | created: YYYY-MM-DD | last_used: YYYY-MM-DD | uses: N | tier: working -->
```

- **No index file.** The directory is the index, like `sessions/`: list
  `memory/open-threads/` to discover threads; the checkbox in each file is its state
  (`grep -l '^- \[ \]' memory/open-threads/` lists the open ones). An index would
  recreate the add/add merge conflict one line at a time.
- **Lifecycle is unchanged, only the location moved.** An unchecked thread is pinned
  (never decays — but stalls after `thread_stale_window` unreferenced sessions, into the
  review's human closure gate, `REVIEW.md` step 8); a completed one flips to `- [x]`, condenses to a 3–6-line stub, and
  waits out `archive_window`; the review sweep moves the block to the quarter archive +
  `INDEX.md` and deletes the file (`archive-fact` handles thread files). Contradiction /
  Drift / new threads are created as new files.
- `memory-lint` pins the contract: `[thread-file]` (filename must match the footer id;
  exactly one thread block per file) and `[duplicate-id]` (an id must exist once across
  continuity + thread files — the backstop for creation collisions on parallel branches).

---

## memory/sessions/YYYY-MM-DD-HHMMSS.md

**A "session" is one write of a session-log file** — the unit of work since the last
log was written, not necessarily a whole conversation. A single long conversation
that spans several distinct tasks may produce **multiple** session logs (one per
work segment); that is expected and correct. The decay math counts session *files*
(`DECAY.md` §4), so each log is one event regardless of how conversations are sliced.

Name the file with the UTC timestamp at **persist time** — the moment you write it.
**Always run `date -u +%Y-%m-%d-%H%M%S`** — the `currentDate` injected into your
context is date-only and produces a non-conforming `YYYY-MM-DD.md` name if used
directly. Colons omitted for cross-platform filename compatibility. Filenames sort lexicographically = chronologically, so the
most recent log is always the last file — unambiguous even with multiple
contributors on the same day.

**Never write secrets or PII into a session log** — logs are committed and shared. Redact
pasted output (credentials, tokens, emails, home paths — write `~`) to `(REDACTED)` before
persisting; if a secret was committed anyway, rotate it — git history keeps the original.
Redaction is the one sanctioned edit to an otherwise-immutable log; `memory-lint` flags
detectable shapes (`[secret-material]`, waivable per-line with `lint:allow-secret-material`).

```
# Session (YYYY-MM-DDThh:mm:ss.mmmZ)

**Agent:** string
**User:** brief task context

## What We Did
Prose summary, 2–5 sentences.

## Decisions Made
Bullet list (if any).

## Context for Next Session
What the next agent needs to know.

## Memory References
- Referenced:  <fact ids this session relied on (shaped a decision) or reinforced — a read that shaped nothing is not a use>
- Created:     <new fact ids added this session (born tier: working)>
- Reactivated: <fact ids pulled back from the archive>
- Closed:      <thread ids completed this session — the close record is the completion event (or list them under Referenced with a (closed) note)>
- Superseded:  <old-id → new-id, or old-id (invalidated) — facts made false this session; see DECAY.md §9>
```

The `## Memory References` section is the **event log** the review ritual reads to
recompute `uses`/`last_used` (see `DECAY.md` §2). List fact ids, not prose; omit any
line that doesn't apply. Don't edit metadata on facts mid-session — just record the
ids here; the review does the counting.

Title format: `# Session (endZ)` — the persist-time UTC timestamp (full ISO 8601 with
milliseconds) is **required**. A start time is **best-effort and optional**: if you
genuinely tracked when you began, you may write `# Session (startZ - endZ)`, but do
not fabricate one — a consuming agent rarely knows its exact start instant, and the
persist time already orders the log.

Rules: never edit past files. Each session-log write creates its own file. To resume
context before responding, sort `memory/sessions/` lexicographically and read
the most recent 2–3 files.

---

## memory/sessions/INDEX.md  (optional)

A lightweight, one-line-per-session index so agents can orient without listing or
opening files: `YYYY-MM-DD-HHMMSS — <agent> — <one-line summary>`. Optional and
progressive — maintain it only if the team wants it. If kept, append one line each
session. A stale index is worse than none, so skip it rather than let it drift. With
`archive/INDEX.md` and fact `origin` pointers, this is the layer's retrieval-at-scale
story — lexical + indexed, by design (see `DECAY.md` §11).

---

## memory/decay-policy.md

Tunable integer windows + triggers for the evolving-memory layer (`working_window`,
`active_window`, `archive_window`, `thread_stale_window`, `review_every`, `continuity_max_facts`,
`continuity_max_lines`, `closed_narrative_max_lines`, `verify_invariants_every`, and auto-core). All windows are in **sessions**. The rules these feed live in `DECAY.md`
and `REVIEW.md` at the repo root.

---

## memory/smoke-test.md

A short, manual memory-quality check: N questions a *fresh* agent should answer from
`memory/` alone (generic orientation questions + project-specific ones seeded at enable).
Each run marks ✅/❌ and appends a result row; a ❌ is a memory gap to fill, not a question
to soften. Run on demand or alongside a review. App-level memory eval is unsolved
industry-wide — this is the no-code version.

---

## memory/vision.md  (forward layer — VBDI)

The **north star**: the project's target future state — what should exist, for whom,
success criteria, explicit non-goals. One per repo. Carries a kebab `id`
(`vision-<slug>`), tier `core` (never decays) but re-confirmed on the
invariant-verification cadence (a vision can go stale). Created at enable/upgrade as a
⚠️ DRAFT stub — Current-state context inferred, target left for the human — **never
fabricated**. See `DECAY.md` §12 and `docs/DESIGN-vbdi-lifecycle.md`.

The **Blueprint** (the Vision↔Current-State gap) is *not* a separate file — it is the set
of typed Open Threads (one file each under `memory/open-threads/`):
`- [ ] (blueprint) <gap> → serves: <vision-id>`. Designs (Key Decisions) and
Implementations (commits/sessions) trace up the altitude chain by `id`; a missing or
broken link is drift, and it's grep-detectable.

---

## docs/arch-decisions/ADR.md  (optional — human-facing governance, on-demand)

An **optional** Architecture Decision Record log: a human-facing ledger of significant,
durable architecture decisions, one per entry, at the VBDI **Design** altitude. It lives
under `docs/` so a human (IT governance, a newcomer, an auditor) can find it, and is read
**on demand** — it is **never added to the per-session read path** (zero default token cost,
like `docs/DESIGN-*.md`). **Not installed by default — an `optional` seed** (v4.42.0): the enable
offers the governance pair (this ledger, with its `ARCHIVE.md`, + the `RFC.md` register below)
**once**, in `ENABLE.md` Step 10, and copies the skeletons only on yes; an upgrade lists an
unadopted pair for reference and never asks again. Adopt later at any time —
`reconcile --apply --adopt docs/arch-decisions/`, or copy `templates/docs/arch-decisions/` by
hand. Governance is offered, never imposed.

**Map, don't duplicate.** Live constraints stay in `continuity.md`
(`## Architectural Invariants` / `## Key Decisions`) — the *what* that holds *now*, with an
`id`. An ADR is the durable *why* (context, alternatives, consequences). They cross-link:
`formalizes: <continuity-id>` on the ADR ↔ a visible **`(ADR-NNNN)` tag in the fact's
title** (e.g. `Target-repo scope only (ADR-0001)`). That tag is a **pointer for humans** — on
its own it is **not** a cue for the agent to open `docs/arch-decisions/ADR.md`. While the fact is
live, its text in `continuity.md` is the statement read every session, and the two never
compete: a change to the decision supersedes both (*When to maintain it*).

**After the fact fades, the ADR is the authoritative source** (v4.42.5). An invariant never
decays, but a Key Decision that an ADR formalizes fades and is archived like any other fact —
it is not kept back, and no pointer line is left behind. That is what the ledger is for: from
then on the accepted ADR states the decision. So an entry's **Abstract stands on its own** —
it gives the overall context: what was decided and its scope, complete without the fact. And
**a fact that fades after an ADR recorded its decision carries the `(ADR-NNNN)` number**: in
its title while live, and in its `memory/archive/INDEX.md` line once archived, so a search of
the index lands on the ledger. `archive-fact` reads the `formalizes:` links in the ledger and
in its archive, and adds the number when the line lacks it; by hand, write it. `formalizes:`
keeps naming the id.

**When to read it.** Never at session start. The agent scans the ledger **before proposing an
architectural change** (the Design altitude) — a new or changed Key Decision or Architectural
Invariant, the design of a feature that may change the architecture, or anything else that
would warrant an ADR. Routine work such as a bug fix is not a trigger. It reads headings and
status first, then the entries in the area, plus the register's open proposals. A change that
conflicts with an accepted ADR proposes a superseding one. The read is triggered by that event, so the ledger keeps its zero default
token cost.

```
## ADR-NNNN — <Title>
**Status:** Accepted · **Date:** YYYY-MM-DDThh:mm:ss.mmmZ · **Serves:** <vision-id>
<!-- id: adr-NNNN | status: accepted | formalizes: <continuity-id> -->

**Abstract.** The overall context: what was decided + scope — complete on its own.
**Rationale.** Why, alternatives, and the consequences/trade-offs accepted.
```

Status: `Accepted → Superseded / Deprecated`. **An entry is written only when a decision is
accepted** (v4.41.2): the ledger records decisions, so work still under consideration lives in
the repo's proposal register — for example a sibling `docs/arch-decisions/RFC.md` with its own
`RFC-NNNN` sequence (a proposal does not reserve an ADR number; proposals merge, split or die,
and a promoted one is recorded in the register as a pointer to its ADR, a withdrawn one with the
reason). A `Proposed` ADR has no honest terminal state — `Superseded` implies a successor,
`Deprecated` implies it was once in force — so it never enters the ledger. **Never deleted** —
a decision that no longer holds is superseded (replaced by a newer ADR) or deprecated (expired
or invalidated: no longer relevant, not replaced). Its `Status` is updated and the entry
**moves, whole, to the sibling `ARCHIVE.md`** (next section) in the same change, so the ledger
lists only the decisions in force (v4.43.0; mirrors `DECAY.md` §9). Numbering is monotonic and
a number is never reused; entries are listed **newest first**.

**When to maintain it.** Adopting the log is on-demand, but once it exists it is **kept in
sync**: when a new durable architecture decision is made, or a decision an ADR records is
superseded/invalidated — whether its continuity fact is live or already archived — the agent
**proposes** the matching ledger edit (a new ADR, and/or the old one's `Status` →
`Superseded`/`Deprecated` and its move to `ARCHIVE.md`), keeping `formalizes:` ↔ `(ADR-NNNN)`
consistent. Like every
Design-altitude change it is a **human gate** — the agent proposes (in the register, or in the
conversation), the human approves, and only then is the ADR written.

---

## docs/arch-decisions/ARCHIVE.md  (optional — the ledger's archive, sibling of ADR.md)

The history of the ledger (v4.43.0): every ADR whose decision is **no longer in force**. In a
project of any size decisions are replaced regularly, and a ledger that kept every replaced
entry in place would grow without bound and bury the decisions that hold. So `ADR.md` lists
only the decisions in force, and an entry that is superseded or deprecated moves here. Read
**on demand**, never in the per-session path, and **not part of the scan before an
architectural change** — that scan reads the ledger and the register's open proposals. Open the
archive to follow a `Supersedes:` link, to learn why an earlier decision was dropped before
proposing something like it again, or for an audit. Skeleton:
`templates/docs/arch-decisions/ARCHIVE.md`, adopted with the pair; where the ledger exists and
this file does not, create it at the first move.

- **Moved, never deleted.** An entry leaves the ledger only by moving here, in the same change
  that sets its `Status` (`Superseded by ADR-NNNN` or `Deprecated`). The move is part of the
  ledger edit the agent proposes and the human approves.
- **Whole.** Number, title, date, Abstract and Rationale stay as accepted. Only the `Status`
  line and the entry comment (`status: superseded | superseded-by: ADR-NNNN`, or
  `status: deprecated`) change; the Rationale may gain a closing sentence saying when and why
  the decision stopped holding. `formalizes:` keeps naming the fact id, so `archive-fact` still
  finds the number when that fact is archived.
- **Links that now cross the two files are repaired**, in either direction: a same-file link
  such as `#adr-NNNN` becomes `ADR.md#adr-NNNN` in a moved entry, and `ARCHIVE.md#adr-NNNN`
  where the ledger points at one.
- **A number is never reused** — a gap in the ledger's numbering is an entry in this file.
  Entries are listed **newest first**, in the ledger's format.

---

## docs/arch-decisions/RFC.md  (optional — the proposal register, sibling of ADR.md)

Work under consideration at the Design altitude: proposals that may become an ADR, be reshaped,
merge, or be withdrawn. It exists so that **the ledger records decisions only** — an ADR is
written when a proposal is accepted, never before. Read **on demand**, never in the per-session
path. Installed together with `ADR.md` as the optional governance pair (skeleton:
`templates/docs/arch-decisions/RFC.md`).

- **Separate sequences:** `RFC-NNNN` never shares numbers with `ADR-NNNN` — a proposal does not
  reserve an ADR number (proposals merge, split, or die).
- **Two exits, both recorded:** `Promoted → ADR-NNNN` (the ADR is written; the entry keeps the
  pointer) or `Withdrawn` (with the reason). Never deleted. Status vocabulary:
  `Open` · `Parked` · `Promoted → ADR-NNNN` · `Withdrawn`.
- **Map, don't duplicate:** the live work item is an Open Thread in `memory/open-threads/`
  carrying `→ proposal: RFC-NNNN`; the register holds the reasoning (options, trade-offs), the
  thread holds the state. Promotion is the Design-altitude human gate (`DECAY.md` §12).

```
## RFC-NNNN — <Title>
**Status:** Open · **Raised:** YYYY-MM-DD · **Serves:** <vision-id> · **Thread:** `<thread-id>`
<!-- id: rfc-NNNN | status: open | thread: <thread-id> -->

**Proposal.** …   **Options.** …   **Resolution.** — | Promoted → ADR-NNNN (date) | Withdrawn (date): <reason>
```

---

## memory/archive/

Cold storage for archived facts and swept completed threads. Nothing here is
deleted; reactivation moves a fact back into `continuity.md` (see `REVIEW.md`).

```
archive/
  YYYY-QN.md   facts (with their metadata footers) moved out of the live layer, grouped by quarter
  INDEX.md     one line per archived fact: `id — one-line summary — <quarter file>`  (greppable)
```

Archive files are append-mostly, so `.gitattributes` marks them `merge=union`
(v4.39.0): concurrent review sweeps appending at end-of-file merge without conflict.
The one case union gets wrong — a reactivation's removed lines resurrected by the other
branch — is deterministically caught by `memory-lint`'s `[both]` / `[over-archived]`
ERRORs. Live files (`continuity.md`, thread files) never get union: there a conflict is
signal.

---

## agent-skills/  (capability layer — cross-vendor)

Portable, committed **capabilities** — the third shared leg alongside memory and
steering. Each skill is vendor-neutral markdown:

```
agent-skills/
  <skill-name>/
    SKILL.md     frontmatter (name + description = the when-to-use trigger; optional provenance) + the procedure
    scripts/     (optional) portable helpers (sh / python), referenced by relative path
```

`agent-skills/` is **committed** — it travels with the repo and reaches every contributor, on
any vendor. The `memory/PROTOCOL.md` "Use skills correctly" section is the **universal runtime**: when a task
matches a skill's `description`, the agent reads and follows that `SKILL.md` — no
per-vendor engine needed (the agent is the runtime).

For vendors with a native skill/command system, thin **adapters** auto-trigger the skill
in that runtime — each a generated *pointer* to the neutral skill, never a copy:
`.claude/skills/<name>/SKILL.md`, `.gemini/commands/<name>.toml`, `.cursor/rules/<name>.mdc`,
`.kiro/skills/<name>/SKILL.md`, `.github/skills/<name>/SKILL.md`, `.agents/skills/<name>/SKILL.md`
(the last is the Agent Skills standard dir read by Google Antigravity `agy`, the Gemini CLI successor).
Adapter dirs are personal/per-machine (gitignored) and are **regenerated locally** on
enable/migrate, and **on demand** — say **"sync skill adapters"** to (re)create them after a
clone/pull, since they're gitignored and don't travel. Only the neutral `agent-skills/` is shared.

**Author** skills in `agent-skills/<name>/SKILL.md` — never in a vendor folder; a skill
authored natively in a vendor folder is **adopted** (promoted) into `agent-skills/`. Skill
work is on-demand, not per-session: authoring, the adapter recipe, **sync**, **adopt**, and
the heavyweight **sanity check** all live in **`SKILLS.md`** (read on demand). See also
`docs/DESIGN-skills-layer.md`.

**Tool-provided (system) skills** — the built-ins agent-memory installs into every repo
(`memory-lint`, `second-opinion`, `apply-critique`) — carry **`provenance: agent-memory-builtin`** in
their frontmatter (the field is optional and absent on skills you author). They are tool-managed copies,
overwritten on upgrade: don't edit one in place — **fork** it under a new name, or **upstream** a
genuine fix to the agent-memory project for back-port + validation (`SKILLS.md` → "Tool-provided
(system) skills").

---

## review-scratch/  (fresh-context review — personal, gitignored)

Working files for the optional **`second-opinion`** / **`apply-critique`** skills (the
fresh-context review pair). When the human invokes `second-opinion`, it writes a compact
snapshot of the current task — **derived from `continuity.md` + recent session logs**, never
a parallel committed state file — to `review-scratch/snapshot-<UTC>.md`, for a clean-memory
reviewer (another vendor or a fresh session) to challenge.

```
review-scratch/        gitignored, per-machine, personal — NOT shared memory
  README.md            marks the folder personal; sharing a file is a conscious decision
  snapshot-<UTC>.md    a task snapshot for an external reviewer
  critique-<UTC>.md    the reviewer's returned critique (consumed by apply-critique)
```

The folder is **gitignored** (like the vendor adapter dirs): sharing a snapshot with another
AI is a trust-boundary event the human owns — `second-opinion` shows a security advisory and
waits for acknowledgment before exporting state. Critique is **advisory**: `apply-critique`
gates it with deterministic checks (build/tests, `memory-lint`) and a human decision. See
`docs/DESIGN-fresh-context-review.md`.

---

## .agent/version.md

Install manifest recording which agent-memory version this repo is on:
`version`, `enabled_with`, `last_upgraded`, `mode`. It gates the in-place upgrade
ladder — see the tool's `UPGRADE.md` (reached only via `ENABLE.md` Mode B).

---

## Bootstrap Files

**Minimal activation pointers to `memory/PROTOCOL.md`** — one per vendor. Root
`AGENTS.md` is byte-identical across tool and target: exactly one Markdown line plus a
terminal newline. Vendor files add a project one-liner and identity; import-capable
Claude/Gemini bootstraps structurally import the shim, protocol, and core memory in that
order. Cursor, Windsurf, and Copilot name the protocol directly.

`CLAUDE.md` and `GEMINI.md` carry the inline `{{PROJECT_NAME}}` + `{{PROJECT_ONELINE}}`
header (eager-load runtimes get immediate context); the dotfile rules stay plain. **The
read order lives only in `memory/PROTOCOL.md`** — bootstraps activate but do not duplicate
the lifecycle, so protocol changes have one canonical target home.
