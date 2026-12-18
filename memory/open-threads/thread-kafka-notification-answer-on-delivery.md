- [x] **`simple.kafka.notification` answers on delivery, its guide, and an idempotent producer that is replaced -
  Increments 241 to 243, on `main` — DONE 2026-12-11.** #454 (merge `16ba5ff2`): `PostOffice::answer_later`, with
  ADR-0020 amending ADR-0019 ([[answer-later-frees-the-worker-rust]]). #455 (merge `e19af8b3`): the guide's twin
  of mercury-composable #728. #456 (merge `5a8c8a02`): the shipped template idempotent with `linger.ms: 0`, and a
  stopped producer replaced ([[kafka-producer-idempotent-and-replaced-rust]]). Lesson: before a default follows
  the Java client, run this client with it, on and off - the promised experiment found the fatal error, and the
  table measured for the old default was wrong for the new one. origin: 2026-12-11-014042.
  → serves: vision-mercury
  <!-- id: kafka-notification-answer-on-delivery | created: 2026-12-11 | last_used: 2026-12-11 | uses: 3 | tier: archive-candidate | origin: 2026-12-11-014042 -->
