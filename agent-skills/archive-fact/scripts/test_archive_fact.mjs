// test_archive_fact.mjs — node mirror of test_archive_fact.py.
// Same fixtures, same expectations: the cross-runtime parity contract. Run: node --test <file>
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { archive_facts, with_adr } from "./archive-fact.mjs";

const CONT = `# Continuity

## Open Threads

- [x] **Shipped vX — alpha.** Did alpha.
  More alpha detail (a continuation line).
  <!-- id: alpha-fact | created: 2026-01-01 | last_used: 2026-01-01 | uses: 1 | tier: working -->

- [x] **Shipped vY — beta.** Did beta.
  <!-- id: beta-fact | created: 2026-01-02 | last_used: 2026-01-02 | uses: 1 | tier: working -->

- [ ] **Keep me open.**
  <!-- id: keep-fact | created: 2026-01-03 | last_used: 2026-01-03 | uses: 1 | tier: active -->
`;

function setup(cont = CONT) {
  const root = mkdtempSync(join(tmpdir(), "aftest-"));
  mkdirSync(join(root, "memory", "archive"), { recursive: true });
  writeFileSync(join(root, "memory", "continuity.md"), cont);
  writeFileSync(join(root, "memory", "archive", "INDEX.md"), "# Archive INDEX\n");
  writeFileSync(join(root, "memory", "archive", "2026-Q1.md"), "# 2026-Q1\n");
  return root;
}
const rd = (root, ...parts) => readFileSync(join(root, "memory", ...parts), "utf-8");

test("dry-run changes nothing", () => {
  const root = setup();
  try {
    const before = rd(root, "continuity.md");
    const { code, msg } = archive_facts(root, ["alpha-fact"], "faded", "2026-Q1", null, true);
    assert.equal(code, 0);
    assert.ok(msg.includes("DRY-RUN"));
    assert.equal(rd(root, "continuity.md"), before);
    assert.equal(rd(root, "archive", "2026-Q1.md"), "# 2026-Q1\n");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("real move removes from continuity and appends to archive + INDEX", () => {
  const root = setup();
  try {
    const { code } = archive_facts(root, ["alpha-fact"], "faded", "2026-Q1", null, false);
    assert.equal(code, 0);
    const cont = rd(root, "continuity.md");
    assert.ok(!cont.includes("alpha-fact"));
    assert.ok(cont.includes("beta-fact"));
    assert.ok(cont.includes("keep-fact"));
    const arch = rd(root, "archive", "2026-Q1.md");
    assert.ok(arch.includes("alpha-fact"));
    assert.ok(arch.includes("More alpha detail")); // multi-line block captured whole
    assert.ok(arch.includes("archived via archive-fact (faded)"));
    assert.ok(rd(root, "archive", "INDEX.md").includes("- alpha-fact —"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("multi-id move", () => {
  const root = setup();
  try {
    const { code } = archive_facts(root, ["alpha-fact", "beta-fact"], "faded", "2026-Q1", null, false);
    assert.equal(code, 0);
    const cont = rd(root, "continuity.md");
    assert.ok(!cont.includes("alpha-fact"));
    assert.ok(!cont.includes("beta-fact"));
    assert.ok(cont.includes("keep-fact"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("header example footer is not a movable block (v4.41.2)", () => {
  // the seeded continuity.md header shows the footer format as an EXAMPLE inside an inline code span;
  // it is documentation, never the block to move (mirrors memory-lint's parse guard)
  const header = "# Continuity\n\n> Each fact carries a metadata footer:\n" +
    "> `<!-- id: kebab-id | created: YYYY-MM-DD | last_used: YYYY-MM-DD | uses: N | tier: active -->`\n\n";
  const root = setup(header + CONT);
  try {
    const before = rd(root, "continuity.md");
    const { code, msg } = archive_facts(root, ["kebab-id"], "faded", "2026-Q1", null, false);
    assert.equal(code, 1);
    assert.ok(msg.includes("no footer"));
    assert.equal(rd(root, "continuity.md"), before);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("missing id refused — atomic, nothing changes", () => {
  const root = setup();
  try {
    const before = rd(root, "continuity.md");
    const { code, msg } = archive_facts(root, ["alpha-fact", "nope-fact"], "faded", "2026-Q1", null, false);
    assert.equal(code, 1);
    assert.ok(msg.includes("no footer"));
    assert.equal(rd(root, "continuity.md"), before);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("already-archived refused", () => {
  const root = setup();
  try {
    archive_facts(root, ["alpha-fact"], "faded", "2026-Q1", null, false);
    const { code, msg } = archive_facts(root, ["alpha-fact"], "faded", "2026-Q1", null, false);
    assert.equal(code, 1);
    assert.ok(msg.includes("already in the archive"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("note override (single id)", () => {
  const root = setup();
  try {
    archive_facts(root, ["alpha-fact"], "faded", "2026-Q1", "custom note", false);
    assert.ok(rd(root, "archive", "INDEX.md").includes("- alpha-fact — custom note — faded"));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// v4.39.0: a completed thread lives in its own memory/open-threads/thread-<id>.md;
// archiving moves the block to the quarter file + INDEX and DELETES the file — the
// sweep for the merge-free thread layout.
const GAMMA_THREAD = `- [x] **Shipped vZ — gamma.** Did gamma.
  <!-- id: gamma-thread | created: 2026-01-04 | last_used: 2026-01-04 | uses: 1 | tier: working -->
`;

function threadSetup() {
  const root = mkdtempSync(join(tmpdir(), "aftest-threads-"));
  mkdirSync(join(root, "memory", "archive"), { recursive: true });
  mkdirSync(join(root, "memory", "open-threads"), { recursive: true });
  writeFileSync(join(root, "memory", "continuity.md"), "# Continuity\n\n- a fact stays\n  <!-- id: stay-fact | tier: active -->\n");
  writeFileSync(join(root, "memory", "archive", "INDEX.md"), "# Archive INDEX\n");
  writeFileSync(join(root, "memory", "archive", "2026-Q1.md"), "# 2026-Q1\n");
  writeFileSync(join(root, "memory", "open-threads", "thread-gamma-thread.md"), GAMMA_THREAD);
  return root;
}

test("thread file moves to archive and is deleted", () => {
  const root = threadSetup();
  try {
    const { code, msg } = archive_facts(root, ["gamma-thread"], "faded", "2026-Q1", null, false);
    assert.equal(code, 0);
    assert.ok(msg.includes("gamma-thread"));
    assert.ok(!existsSync(join(root, "memory", "open-threads", "thread-gamma-thread.md")));
    const quarter = readFileSync(join(root, "memory", "archive", "2026-Q1.md"), "utf-8");
    assert.ok(quarter.includes("id: gamma-thread"));            // block + footer preserved
    assert.ok(quarter.includes("Shipped vZ — gamma."));
    assert.ok(readFileSync(join(root, "memory", "archive", "INDEX.md"), "utf-8").includes("- gamma-thread — "));
    // continuity untouched (no cont plans)
    assert.ok(readFileSync(join(root, "memory", "continuity.md"), "utf-8").includes("stay-fact"));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("dry run keeps the thread file", () => {
  const root = threadSetup();
  try {
    const { code, msg } = archive_facts(root, ["gamma-thread"], "faded", "2026-Q1", null, true);
    assert.equal(code, 0);
    assert.ok(msg.includes("DRY-RUN"));
    assert.ok(existsSync(join(root, "memory", "open-threads", "thread-gamma-thread.md")));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("missing id names both surfaces", () => {
  const root = threadSetup();
  try {
    const { code, msg } = archive_facts(root, ["ghost-id"], "faded", "2026-Q1", null, false);
    assert.equal(code, 1);
    assert.ok(msg.includes("continuity.md or memory/open-threads/"));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

// v4.42.5: a fact that an ADR formalizes fades like any other, and the ADR is then the
// authoritative source — so its INDEX line always carries the ADR's number, read from the
// ledger's `formalizes:` link (the tag may sit on the title's second line, past the derived cut).
const ADR_CONT = `# Continuity

## Key Decisions

- **A decision whose long title wraps onto a second line before it reaches the tag that
  names its record (ADR-0003)** — body text.
  <!-- id: wrapped-decision | created: 2026-01-01 | last_used: 2026-01-01 | uses: 1 | tier: active -->

- Tagged on its first line (ADR-0002) — body text.
  <!-- id: tagged-decision | created: 2026-01-02 | last_used: 2026-01-02 | uses: 1 | tier: active -->

- An ordinary decision that no ADR formalizes.
  <!-- id: plain-decision | created: 2026-01-03 | last_used: 2026-01-03 | uses: 1 | tier: active -->

- [ ] **Keep me open.**
  <!-- id: keep-fact | created: 2026-01-04 | last_used: 2026-01-04 | uses: 1 | tier: active -->
`;

const ADR_LEDGER = `# Architecture Decision Records (ADR)

<!-- id: adr-NNNN | status: accepted | formalizes: <continuity-id> -->

## ADR-0003 — Wrapped
<!-- id: adr-0003 | status: accepted | formalizes: wrapped-decision | proposed-as: RFC-0001 -->

## ADR-0002 — Tagged
<!-- id: adr-0002 | status: accepted | formalizes: tagged-decision -->
`;

// v4.43.0: a superseded or deprecated ADR moves from the ledger to the sibling ARCHIVE.md.
const ADR_ARCHIVE = `# Architecture Decision Records — Archive

## ADR-0004 — Plain, since dropped
<!-- id: adr-0004 | status: deprecated | formalizes: plain-decision -->

## ADR-0002 — Tagged (a copy left by a half-done move: the ledger's entry counts)
<!-- id: adr-0002 | status: accepted | formalizes: tagged-decision -->

## ADR-0001 — Wrapped, its first form
<!-- id: adr-0001 | status: superseded | formalizes: wrapped-decision | superseded-by: ADR-0003 -->
`;

function adrSetup(ledger = true, archive = false) {
  const root = mkdtempSync(join(tmpdir(), "aftest-adr-"));
  mkdirSync(join(root, "memory", "archive"), { recursive: true });
  writeFileSync(join(root, "memory", "continuity.md"), ADR_CONT);
  writeFileSync(join(root, "memory", "archive", "INDEX.md"), "# Archive INDEX\n");
  writeFileSync(join(root, "memory", "archive", "2026-Q1.md"), "# 2026-Q1\n");
  if (ledger || archive) mkdirSync(join(root, "docs", "arch-decisions"), { recursive: true });
  if (ledger) writeFileSync(join(root, "docs", "arch-decisions", "ADR.md"), ADR_LEDGER);
  if (archive) writeFileSync(join(root, "docs", "arch-decisions", "ARCHIVE.md"), ADR_ARCHIVE);
  return root;
}
const indexLine = (root, fid) =>
  rd(root, "archive", "INDEX.md").split("\n").filter((ln) => ln.startsWith(`- ${fid} —`))[0];

test("index line carries the formalizing ADR number", () => {
  const root = adrSetup();
  try {
    const ids = ["wrapped-decision", "tagged-decision", "plain-decision"];
    const { code, msg } = archive_facts(root, ids, "faded", "2026-Q1", null, false);
    assert.equal(code, 0);
    assert.ok(indexLine(root, "wrapped-decision").includes("(ADR-0003) — faded"));          // tag was on line 2: added
    assert.equal(indexLine(root, "tagged-decision").split("ADR-0002").length - 1, 1);       // already there: not doubled
    assert.ok(!indexLine(root, "plain-decision").includes("ADR-"));                         // no ADR formalizes it
    assert.ok(msg.includes("ADR handover"));
    assert.ok(msg.includes("  wrapped-decision → ADR-0003"));
    assert.ok(msg.includes("  tagged-decision → ADR-0002"));
    assert.ok(!msg.includes("plain-decision → ADR"));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("note override keeps the ADR number", () => {
  const root = adrSetup();
  try {
    archive_facts(root, ["wrapped-decision"], "faded", "2026-Q1", "custom note", false);
    assert.equal(indexLine(root, "wrapped-decision"),
      "- wrapped-decision — custom note (ADR-0003) — faded — 2026-Q1.md");
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("no ledger adds nothing", () => {
  const root = adrSetup(false);
  try {
    const { code, msg } = archive_facts(root, ["wrapped-decision"], "faded", "2026-Q1", null, false);
    assert.equal(code, 0);
    assert.ok(!msg.includes("ADR handover"));
    assert.ok(!indexLine(root, "wrapped-decision").includes("ADR-"));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("archived ADR keeps the number without a handover", () => {
  // v4.43.0: the ledger lists only decisions in force; a superseded or deprecated ADR sits in
  // ARCHIVE.md. Its fact still carries the number into the index, but that is no handover.
  const root = adrSetup(true, true);
  try {
    const ids = ["wrapped-decision", "tagged-decision", "plain-decision"];
    const { code, msg } = archive_facts(root, ids, "faded", "2026-Q1", null, false);
    assert.equal(code, 0);
    assert.ok(indexLine(root, "plain-decision").includes("(ADR-0004) — faded"));     // read from the archive
    assert.ok(indexLine(root, "wrapped-decision").includes("(ADR-0003) — faded"));   // the newest entry wins
    assert.ok(!indexLine(root, "wrapped-decision").includes("ADR-0001"));
    const [handover, shelved] = msg.split("ADR handover")[1].split("ADR in the archive");
    assert.ok(handover.includes("  wrapped-decision → ADR-0003"));
    assert.ok(handover.includes("  tagged-decision → ADR-0002"));                    // same number twice: the ledger's
    assert.ok(!handover.includes("plain-decision"));
    assert.ok(shelved.includes("number kept, no handover"));
    assert.ok(shelved.includes("  plain-decision → ADR-0004"));
    assert.ok(!shelved.includes("tagged-decision"));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("archive is read without a ledger", () => {
  const root = adrSetup(false, true);
  try {
    const { code, msg } = archive_facts(root, ["plain-decision"], "faded", "2026-Q1", null, false);
    assert.equal(code, 0);
    assert.ok(indexLine(root, "plain-decision").includes("(ADR-0004) — faded"));
    assert.ok(!msg.includes("ADR handover"));
    assert.ok(msg.split("ADR in the archive")[1].includes("  plain-decision → ADR-0004"));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("ADR number is compared as text", () => {
  // v4.42.6: the number read from the ledger is matched as text against a fixed pattern —
  // it is never compiled into a regular expression (a field static-analysis finding).
  assert.equal(with_adr("a note", undefined), "a note");
  assert.equal(with_adr("a note", "ADR-0003"), "a note (ADR-0003)");
  assert.equal(with_adr("kept (ADR-0003)", "ADR-0003"), "kept (ADR-0003)");                      // named: not doubled
  assert.equal(with_adr("see ADR-00031, ADR-003", "ADR-0003"), "see ADR-00031, ADR-003 (ADR-0003)"); // other numbers
  assert.equal(with_adr("xADR-0003", "ADR-0003"), "xADR-0003 (ADR-0003)");                       // not a whole token
  assert.equal(with_adr("決定ADR-0003", "ADR-0003"), "決定ADR-0003");                              // ASCII boundary, as in python
  assert.equal(with_adr("a note (", "ADR-1("), "a note ( (ADR-1()");                             // text, not a pattern
  assert.equal(with_adr("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!", "(a+)+$"), "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa! ((a+)+$)");
});
