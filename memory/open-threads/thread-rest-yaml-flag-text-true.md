- [x] **A flag of a `rest.yaml` entry is on for the text `true`, as the Java engine reads it - Increment 222, on
  `main` — DONE 2026-11-30.** Pull request #432 (commit `9a399ffd`; merge `a0d87589`), on the maintainer's ruling
  that this engine follows the Java engine here: `parse_flag` in `routing.rs` reads `tracing` and `stream` as text,
  on for `true` in any letter case and off for everything else without an error. Beside it the maintainer ruled
  that the family adheres to YAML 1.2.2, so an unquoted `yes` or `on` stays text here, and the guides recommend it
  (#433). Lesson: a new flag of an entry is read through `parse_flag`, never by matching `ConfigValue::Bool` - a
  `${...}` reference always resolves to text. origin: 2026-11-30-065731.
  → serves: vision-mercury
  <!-- id: rest-yaml-flag-text-true | created: 2026-11-29 | last_used: 2026-11-30 | uses: 1 | tier: archive-candidate | origin: 2026-11-30-065731 -->
