- [ ] **Move the superseded ADR to `docs/arch-decisions/ARCHIVE.md` — agent-memory v4.43.0's ledger step, not done
  in the upgrade (2026-12-17).** Since v4.43.0 an ADR ledger lists only the decisions in force: an entry that is
  superseded or deprecated has its `Status` updated and moves, whole, to a sibling `ARCHIVE.md`
  (`memory/PROTOCOL.md`, *Work from intent*; `.agent/schema.md`). The upgrade re-copied the protocol and stamped
  4.43.0, and left this ledger as it is.
  **Why it was left.** The ledger is packaged into the AI contract snapshot, and the snapshot test fails on a
  relative link to a page the snapshot does not carry (`conv-proposals-not-in-adr-ledger-rust`). After a move the
  ledger's `Supersedes:` link, and its header, point into the archive. The upgrade first made the move and its
  pull request's test job failed for this reason; the move was then taken out. So the step needs one of two
  things, and both are changes to this repository's own files, which the tool's upgrade does not make: the
  archive added to the snapshot's two enumerations (`system/ai-contract-provider/resources/skill/files.list` and
  `snapshot_test.rs`'s fixed extras), or a ledger that names the archive without linking to it.
  **What moves when it is done:** ADR-0002, the one entry marked `Superseded`. The two `Accepted` entries that a
  later ADR amends stay. A same-file link that then crosses the two files is repaired in both directions.
  **What changes with it:** the ledger's header sentence ("with its text left in place"). Until this thread is
  closed the re-copied protocol's wording is ahead of the ledger. Twin of `adr-ledger-archive-move` in
  mercury-composable.
  → serves: vision-mercury
  <!-- id: adr-ledger-archive-move | created: 2026-12-17 | last_used: 2026-12-17 | uses: 1 | tier: working | origin: 2026-12-17-184248 -->
