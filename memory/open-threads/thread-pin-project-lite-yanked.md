- [x] **The lock's yanked `pin-project-lite` 0.2.17 is replaced by 0.2.19 - MERGED 2026-12-03 (Increment 229).**
  Upstream yanked 0.2.7 to 0.2.18 on 2026-12-02 for a parser fix in its macro; the maintainer's `cargo publish`
  of 4.12.32 warned, and the crates were published as tagged, which the warning does not affect. PR #441, commit
  `79d3f69a`, merge `847e84c2`: the lock's one entry, CHANGELOG Unreleased Security 1 and the ledger's section;
  the `audit` job on its head is green without an annotation, where #440's had one. Lesson: a yank is read from
  the registry and from CI's annotations, never from an offline gate ([[conv-release-gates-rust]]).
  - origin: 2026-12-02-223744
  → serves: vision-mercury
  <!-- id: pin-project-lite-yanked | created: 2026-12-02 | last_used: 2026-12-02 | uses: 1 | tier: archive-candidate | origin: 2026-12-02-223744 -->
