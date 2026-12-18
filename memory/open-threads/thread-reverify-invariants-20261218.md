- [ ] **Re-verify invariants (due):** confirm `inv-never-couple-functions`, `inv-telemetry-presentation-parity`,
  `port-bottom-up-faithful`, `conventions-rust-baseline`, `conv-declare-consulted-references-rust`,
  `conv-proposals-not-in-adr-ledger-rust`, `eric-release-rhythm-rust` and the Vision (`vision-mercury`) still
  hold, or supersede any that don't (`DECAY.md` §9). Raised by the review of 2026-12-18: 51 sessions since the
  walk of 2026-11-13 (`2026-11-13-032326.md`), against a cadence of 40.
  - **What moved since that walk, for the walk to look at:** `conventions-rust-baseline` gained the reading of
    the audit job's JSON for a vulnerability (2026-12-07) and `cargo audit` as a local gate (2026-12-18);
    `conv-proposals-not-in-adr-ledger-rust` the move of a superseded entry to `ARCHIVE.md` (2026-12-17);
    `inv-telemetry-presentation-parity` has the log rules of the Java ledger's ADR-0040 and the HTTP client's
    annotations and `exec_time` beside it since 4.12.33.
  - The review prompts and never invalidates: the maintainer confirms each or supersedes it.
  → serves: vision-mercury
  <!-- id: reverify-invariants-20261218 | created: 2026-12-18 | last_used: 2026-12-18 | uses: 1 | tier: working | origin: 2026-12-18-013634 -->
