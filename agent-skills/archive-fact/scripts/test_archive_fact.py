import importlib.util
import os
import sys
import tempfile
import unittest
from pathlib import Path

script_path = Path(__file__).parent / "archive-fact.py"
spec = importlib.util.spec_from_file_location("archive_fact", str(script_path))
archive_fact = importlib.util.module_from_spec(spec)
sys.modules["archive_fact"] = archive_fact
spec.loader.exec_module(archive_fact)

CONT = """# Continuity

## Open Threads

- [x] **Shipped vX — alpha.** Did alpha.
  More alpha detail (a continuation line).
  <!-- id: alpha-fact | created: 2026-01-01 | last_used: 2026-01-01 | uses: 1 | tier: working -->

- [x] **Shipped vY — beta.** Did beta.
  <!-- id: beta-fact | created: 2026-01-02 | last_used: 2026-01-02 | uses: 1 | tier: working -->

- [ ] **Keep me open.**
  <!-- id: keep-fact | created: 2026-01-03 | last_used: 2026-01-03 | uses: 1 | tier: active -->
"""


class TestArchiveFact(unittest.TestCase):
    def _setup(self, cont=CONT):
        root = tempfile.mkdtemp()
        os.makedirs(os.path.join(root, "memory", "archive"))
        with open(os.path.join(root, "memory", "continuity.md"), "w") as f:
            f.write(cont)
        with open(os.path.join(root, "memory", "archive", "INDEX.md"), "w") as f:
            f.write("# Archive INDEX\n")
        with open(os.path.join(root, "memory", "archive", "2026-Q1.md"), "w") as f:
            f.write("# 2026-Q1\n")
        return root

    def _read(self, root, *parts):
        with open(os.path.join(root, "memory", *parts)) as f:
            return f.read()

    def test_dry_run_changes_nothing(self):
        root = self._setup()
        before = self._read(root, "continuity.md")
        code, msg = archive_fact.archive_facts(root, ["alpha-fact"], "faded", "2026-Q1", None, True)
        self.assertEqual(code, 0)
        self.assertIn("DRY-RUN", msg)
        self.assertEqual(self._read(root, "continuity.md"), before)
        self.assertEqual(self._read(root, "archive", "2026-Q1.md"), "# 2026-Q1\n")

    def test_real_move_removes_from_continuity_and_appends(self):
        root = self._setup()
        code, msg = archive_fact.archive_facts(root, ["alpha-fact"], "faded", "2026-Q1", None, False)
        self.assertEqual(code, 0)
        cont = self._read(root, "continuity.md")
        self.assertNotIn("alpha-fact", cont)            # gone from continuity
        self.assertIn("beta-fact", cont)                # neighbour untouched
        self.assertIn("keep-fact", cont)
        arch = self._read(root, "archive", "2026-Q1.md")
        self.assertIn("alpha-fact", arch)
        self.assertIn("More alpha detail", arch)        # multi-line block captured whole
        self.assertIn("archived via archive-fact (faded)", arch)
        self.assertIn("- alpha-fact —", self._read(root, "archive", "INDEX.md"))

    def test_multi_id_move(self):
        root = self._setup()
        code, _ = archive_fact.archive_facts(root, ["alpha-fact", "beta-fact"], "faded", "2026-Q1", None, False)
        self.assertEqual(code, 0)
        cont = self._read(root, "continuity.md")
        self.assertNotIn("alpha-fact", cont)
        self.assertNotIn("beta-fact", cont)
        self.assertIn("keep-fact", cont)

    def test_header_example_footer_is_not_a_movable_block(self):
        # v4.41.2: the seeded continuity.md header shows the footer format as an EXAMPLE inside an inline
        # code span; it is documentation, never the block to move (mirrors memory-lint's parse guard)
        header = ("# Continuity\n\n> Each fact carries a metadata footer:\n"
                  "> `<!-- id: kebab-id | created: YYYY-MM-DD | last_used: YYYY-MM-DD | uses: N | tier: active -->`\n\n")
        root = self._setup(header + CONT)
        before = self._read(root, "continuity.md")
        code, msg = archive_fact.archive_facts(root, ["kebab-id"], "faded", "2026-Q1", None, False)
        self.assertEqual(code, 1)
        self.assertIn("no footer", msg)
        self.assertEqual(self._read(root, "continuity.md"), before)

    def test_missing_id_refused_atomic(self):
        root = self._setup()
        before = self._read(root, "continuity.md")
        # one good, one missing → all-or-nothing: refuse, change nothing
        code, msg = archive_fact.archive_facts(root, ["alpha-fact", "nope-fact"], "faded", "2026-Q1", None, False)
        self.assertEqual(code, 1)
        self.assertIn("no footer", msg)
        self.assertEqual(self._read(root, "continuity.md"), before)

    def test_already_archived_refused(self):
        root = self._setup()
        archive_fact.archive_facts(root, ["alpha-fact"], "faded", "2026-Q1", None, False)
        code, msg = archive_fact.archive_facts(root, ["alpha-fact"], "faded", "2026-Q1", None, False)
        self.assertEqual(code, 1)
        self.assertIn("already in the archive", msg)

    def test_note_override_single_id(self):
        root = self._setup()
        archive_fact.archive_facts(root, ["alpha-fact"], "faded", "2026-Q1", "custom note", False)
        self.assertIn("- alpha-fact — custom note — faded", self._read(root, "archive", "INDEX.md"))

    def test_derive_quarter(self):
        import datetime
        self.assertEqual(archive_fact.derive_quarter(datetime.date(2026, 6, 28)), "2026-Q2")
        self.assertEqual(archive_fact.derive_quarter(datetime.date(2026, 1, 1)), "2026-Q1")
        self.assertEqual(archive_fact.derive_quarter(datetime.date(2026, 12, 31)), "2026-Q4")


class TestArchiveThreadFile(unittest.TestCase):
    # v4.39.0: a completed thread lives in its own memory/open-threads/thread-<id>.md;
    # archiving moves the block to the quarter file + INDEX and DELETES the file — the
    # sweep for the merge-free thread layout.
    THREAD = """- [x] **Shipped vZ — gamma.** Did gamma.
  <!-- id: gamma-thread | created: 2026-01-04 | last_used: 2026-01-04 | uses: 1 | tier: working -->
"""

    def _setup(self):
        root = tempfile.mkdtemp()
        os.makedirs(os.path.join(root, "memory", "archive"))
        os.makedirs(os.path.join(root, "memory", "open-threads"))
        with open(os.path.join(root, "memory", "continuity.md"), "w") as f:
            f.write("# Continuity\n\n- a fact stays\n  <!-- id: stay-fact | tier: active -->\n")
        with open(os.path.join(root, "memory", "archive", "INDEX.md"), "w") as f:
            f.write("# Archive INDEX\n")
        with open(os.path.join(root, "memory", "archive", "2026-Q1.md"), "w") as f:
            f.write("# 2026-Q1\n")
        with open(os.path.join(root, "memory", "open-threads", "thread-gamma-thread.md"), "w") as f:
            f.write(self.THREAD)
        return root

    def _read(self, root, *parts):
        with open(os.path.join(root, "memory", *parts)) as f:
            return f.read()

    def test_thread_file_moves_to_archive_and_is_deleted(self):
        root = self._setup()
        code, msg = archive_fact.archive_facts(root, ["gamma-thread"], "faded", "2026-Q1", None, False)
        self.assertEqual(code, 0)
        self.assertIn("gamma-thread", msg)
        self.assertFalse(os.path.exists(os.path.join(root, "memory", "open-threads", "thread-gamma-thread.md")))
        quarter = self._read(root, "archive", "2026-Q1.md")
        self.assertIn("id: gamma-thread", quarter)                # block + footer preserved
        self.assertIn("Shipped vZ — gamma.", quarter)
        self.assertIn("- gamma-thread — ", self._read(root, "archive", "INDEX.md"))
        # continuity untouched (no cont plans)
        self.assertIn("stay-fact", self._read(root, "continuity.md"))

    def test_dry_run_keeps_thread_file(self):
        root = self._setup()
        code, msg = archive_fact.archive_facts(root, ["gamma-thread"], "faded", "2026-Q1", None, True)
        self.assertEqual(code, 0)
        self.assertIn("DRY-RUN", msg)
        self.assertTrue(os.path.exists(os.path.join(root, "memory", "open-threads", "thread-gamma-thread.md")))

    def test_missing_id_names_both_surfaces(self):
        root = self._setup()
        code, msg = archive_fact.archive_facts(root, ["ghost-id"], "faded", "2026-Q1", None, False)
        self.assertEqual(code, 1)
        self.assertIn("continuity.md or memory/open-threads/", msg)


ADR_CONT = """# Continuity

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
"""

ADR_LEDGER = """# Architecture Decision Records (ADR)

<!-- id: adr-NNNN | status: accepted | formalizes: <continuity-id> -->

## ADR-0003 — Wrapped
<!-- id: adr-0003 | status: accepted | formalizes: wrapped-decision | proposed-as: RFC-0001 -->

## ADR-0002 — Tagged
<!-- id: adr-0002 | status: accepted | formalizes: tagged-decision -->
"""

# v4.43.0: a superseded or deprecated ADR moves from the ledger to the sibling ARCHIVE.md.
ADR_ARCHIVE = """# Architecture Decision Records — Archive

## ADR-0004 — Plain, since dropped
<!-- id: adr-0004 | status: deprecated | formalizes: plain-decision -->

## ADR-0002 — Tagged (a copy left by a half-done move: the ledger's entry counts)
<!-- id: adr-0002 | status: accepted | formalizes: tagged-decision -->

## ADR-0001 — Wrapped, its first form
<!-- id: adr-0001 | status: superseded | formalizes: wrapped-decision | superseded-by: ADR-0003 -->
"""


class TestArchiveAdrHandover(unittest.TestCase):
    # v4.42.5: a fact that an ADR formalizes fades like any other, and the ADR is then the
    # authoritative source — so its INDEX line always carries the ADR's number, read from the
    # ledger's `formalizes:` link (the tag may sit on the title's second line, past the derived cut).
    def _setup(self, ledger=True, archive=False):
        root = tempfile.mkdtemp()
        os.makedirs(os.path.join(root, "memory", "archive"))
        with open(os.path.join(root, "memory", "continuity.md"), "w") as f:
            f.write(ADR_CONT)
        with open(os.path.join(root, "memory", "archive", "INDEX.md"), "w") as f:
            f.write("# Archive INDEX\n")
        with open(os.path.join(root, "memory", "archive", "2026-Q1.md"), "w") as f:
            f.write("# 2026-Q1\n")
        if ledger or archive:
            os.makedirs(os.path.join(root, "docs", "arch-decisions"))
        if ledger:
            with open(os.path.join(root, "docs", "arch-decisions", "ADR.md"), "w") as f:
                f.write(ADR_LEDGER)
        if archive:
            with open(os.path.join(root, "docs", "arch-decisions", "ARCHIVE.md"), "w") as f:
                f.write(ADR_ARCHIVE)
        return root

    def _index_line(self, root, fid):
        with open(os.path.join(root, "memory", "archive", "INDEX.md")) as f:
            return [ln for ln in f.read().split("\n") if ln.startswith("- " + fid + " —")][0]

    def test_index_line_carries_the_formalizing_adr_number(self):
        root = self._setup()
        ids = ["wrapped-decision", "tagged-decision", "plain-decision"]
        code, msg = archive_fact.archive_facts(root, ids, "faded", "2026-Q1", None, False)
        self.assertEqual(code, 0)
        self.assertIn("(ADR-0003) — faded", self._index_line(root, "wrapped-decision"))   # tag was on line 2: added
        self.assertEqual(self._index_line(root, "tagged-decision").count("ADR-0002"), 1)  # already there: not doubled
        self.assertNotIn("ADR-", self._index_line(root, "plain-decision"))                # no ADR formalizes it
        self.assertIn("ADR handover", msg)
        self.assertIn("  wrapped-decision → ADR-0003", msg)
        self.assertIn("  tagged-decision → ADR-0002", msg)
        self.assertNotIn("plain-decision → ADR", msg)

    def test_note_override_keeps_the_adr_number(self):
        root = self._setup()
        archive_fact.archive_facts(root, ["wrapped-decision"], "faded", "2026-Q1", "custom note", False)
        self.assertEqual(self._index_line(root, "wrapped-decision"),
                         "- wrapped-decision — custom note (ADR-0003) — faded — 2026-Q1.md")

    def test_no_ledger_adds_nothing(self):
        root = self._setup(ledger=False)
        code, msg = archive_fact.archive_facts(root, ["wrapped-decision"], "faded", "2026-Q1", None, False)
        self.assertEqual(code, 0)
        self.assertNotIn("ADR handover", msg)
        self.assertNotIn("ADR-", self._index_line(root, "wrapped-decision"))

    def test_archived_adr_keeps_the_number_without_a_handover(self):
        # v4.43.0: the ledger lists only decisions in force; a superseded or deprecated ADR sits in
        # ARCHIVE.md. Its fact still carries the number into the index, but that is no handover.
        root = self._setup(archive=True)
        ids = ["wrapped-decision", "tagged-decision", "plain-decision"]
        code, msg = archive_fact.archive_facts(root, ids, "faded", "2026-Q1", None, False)
        self.assertEqual(code, 0)
        self.assertIn("(ADR-0004) — faded", self._index_line(root, "plain-decision"))     # read from the archive
        self.assertIn("(ADR-0003) — faded", self._index_line(root, "wrapped-decision"))   # the newest entry wins
        self.assertNotIn("ADR-0001", self._index_line(root, "wrapped-decision"))
        handover, shelved = msg.split("ADR handover")[1].split("ADR in the archive")
        self.assertIn("  wrapped-decision → ADR-0003", handover)
        self.assertIn("  tagged-decision → ADR-0002", handover)                           # same number twice: the ledger's
        self.assertNotIn("plain-decision", handover)
        self.assertIn("number kept, no handover", shelved)
        self.assertIn("  plain-decision → ADR-0004", shelved)
        self.assertNotIn("tagged-decision", shelved)

    def test_archive_is_read_without_a_ledger(self):
        root = self._setup(ledger=False, archive=True)
        code, msg = archive_fact.archive_facts(root, ["plain-decision"], "faded", "2026-Q1", None, False)
        self.assertEqual(code, 0)
        self.assertIn("(ADR-0004) — faded", self._index_line(root, "plain-decision"))
        self.assertNotIn("ADR handover", msg)
        self.assertIn("  plain-decision → ADR-0004", msg.split("ADR in the archive")[1])

    def test_adr_number_is_compared_as_text(self):
        # v4.42.6: the number read from the ledger is matched as text against a fixed pattern —
        # it is never compiled into a regular expression (a field static-analysis finding).
        w = archive_fact.with_adr
        self.assertEqual(w("a note", None), "a note")
        self.assertEqual(w("a note", "ADR-0003"), "a note (ADR-0003)")
        self.assertEqual(w("kept (ADR-0003)", "ADR-0003"), "kept (ADR-0003)")                    # named: not doubled
        self.assertEqual(w("see ADR-00031, ADR-003", "ADR-0003"), "see ADR-00031, ADR-003 (ADR-0003)")  # other numbers
        self.assertEqual(w("xADR-0003", "ADR-0003"), "xADR-0003 (ADR-0003)")                     # not a whole token
        self.assertEqual(w("決定ADR-0003", "ADR-0003"), "決定ADR-0003")                            # ASCII boundary, as in node
        self.assertEqual(w("a note (", "ADR-1("), "a note ( (ADR-1()")                           # text, not a pattern
        self.assertEqual(w("aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa!", "(a+)+$"), "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa! ((a+)+$)")


if __name__ == "__main__":
    unittest.main()
