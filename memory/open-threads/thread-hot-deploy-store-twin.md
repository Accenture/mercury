- [x] **Hot deployment with a deployment store - the twin of RFC-0021 of the Java repository's register - CLOSED
  2026-12-18, every item delivered.** Outcome: the engine's half (Increment 248, #465, merge `b43901f2`), the
  Redis store crate `mercury-minigraph-deploy-redis` (Increment 249, #466, merge `a8524dd5`) and the guides'
  recommendation - the folder for local development and tests, the store for production (Increment 250, #467,
  merge `5b534fd9`). Driven live with a Java instance on one store, no defect of this engine
  (mercury-composable #754); the decision is the Java ledger's ADR-0042 (mercury-composable #755). The starter
  scripts and their README equal the Java `main`'s. Lesson: the Java build and its drive came first, on the
  maintainer's order, and the port then found no loose end; what the port decides for itself - a blocking
  trait over an asynchronous client - is [[blocking-trait-over-async-client-rust]]. Not run on this engine: a
  Redis Cluster, a credential or TLS, replicas and a failover. Open in the Java repository, for a ruling: a
  record removed in the store by hand.
  - origin: 2026-12-18-062407
  → serves: vision-mercury
  <!-- id: hot-deploy-store-twin | created: 2026-12-18 | last_used: 2026-12-18 | uses: 6 | tier: archive-candidate | origin: 2026-12-18-062407 -->
