- [x] **Hot deploy and undeploy of graph sets, the twin of the Java engine's RFC-0017 - CLOSED 2026-12-01 at the
  memory review: every item delivered.** Built as Increment 214 (PR #424, commit `838060f3`, merge `8d5580f2`),
  driven live with the Java engine on one hot folder as Increment 215 (PR #425, merge `0227c3c6`; the record is the
  Java repository's `docs/test-reports/hot-deploy-live-drive.md`) and decided there as ADR-0038, whose rulings this
  engine follows. The record's four follow-ups are operational polish for both engines and live in the Java fact
  `hot-deploy-set-record-on-demand`. Lesson: the state lock here is a plain `Mutex`, so no registry read that runs
  a hook is made under it.
  - origin: 2026-11-25-023528
  → serves: vision-mercury
  <!-- id: hot-deploy-graph-sets | created: 2026-11-24 | last_used: 2026-12-01 | uses: 3 | tier: archive-candidate | origin: 2026-11-25-023528 -->
