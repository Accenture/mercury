- [x] **Release v4.12.31 - SHIPPED 2026-12-01 (UTC), the lock-step twin of Java 4.12.31.** Release PR #436, merge
  `94ac6176` = tag `v4.12.31`; the GitHub release 05:59:51Z, its notes the CHANGELOG section; thirteen crates on
  crates.io at 4.12.31 (06:01:07Z-06:01:21Z), each checksum equal to the crate packaged from `main` before the tag.
  The pull request carried four commits: the release, the Playground example's hold path (Increment 225, on the
  maintainer's word), the record of the live drive on both engines through both packs, and that record's entry in
  the snapshot's inventory, which its first push had missed. **Lesson:** a release's state is asked of the remote and
  of the registry, never read from a merge message; and a file added under `docs/` is a change to the snapshot's test,
  so the suite is its gate.
  - origin: 2026-12-01-025328
  → serves: vision-mercury
  <!-- id: release-4-12-31 | created: 2026-12-01 | last_used: 2026-12-01 | uses: 1 | tier: archive-candidate | origin: 2026-12-01-025328 -->
