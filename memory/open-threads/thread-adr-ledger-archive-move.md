- [x] **Move the superseded ADR to `docs/arch-decisions/ARCHIVE.md` — done 2026-12-17, on the maintainer's word
  (Increment 245, PR #462; the twin of mercury-composable #742).** ADR-0002 moved, whole; the link between the two
  files is repaired in both directions; the ledger lists 19 decisions in force (the two accepted entries that a
  later ADR amends stay). The archive is carried in the AI contract snapshot — `files.list` and
  `snapshot_test.rs`'s fixed list — and is in the site navigation. Lesson: the agent-memory upgrade could not do
  this step, because a page the packaged ledger links to is a Rust change; the snapshot crate's tests were run
  both ways and the build fails on the link without the two entries.
  → serves: vision-mercury
  raised in 2026-12-17-184248; closed in 2026-12-17-190900
  <!-- id: adr-ledger-archive-move | created: 2026-12-17 | last_used: 2026-12-17 | uses: 2 | tier: archive-candidate | origin: 2026-12-17-184248 -->
