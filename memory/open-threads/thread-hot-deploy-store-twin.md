- [ ] **Hot deployment with a deployment store - the twin of RFC-0021 in the Java repository's register (the
  maintainer, 2026-12-18: "Start the Rust twin").** The Java side was built and driven first, in his order
  ("please complete the Java implementation to validate correctness of the features before doing the Rust
  twin"): mercury-composable #747 to #753. Here it is two increments.
  - **Increment 248, the engine's half (#465, merge `b43901f2`, MERGED 2026-12-18):** the `DeploymentStore` trait, one switch
    (`graph.hot.deploy`; the retired `graph.hot.undeploy` is reported), `graph.hot.store`, a deployment
    committed before it is served, the reconcile that never removes and the sync that does, `POST
    /api/graph-set/sync`, the list's 503 and its `store`, 503 for an unknown graph id until the store is read,
    one wording for an ownership refusal; the starter scripts, the bundle and the help pages from the Java
    repository's `main`.
  - **Increment 249, the Redis store (#466, merge `a8524dd5`, MERGED 2026-12-18):** the crate
    `mercury-minigraph-deploy-redis` in `extensions/minigraph-deploy-redis`, with the hashes, the channel and
    the two scripts of the Java extension, so both engines can share one store; its subscriber, which opens a
    new connection itself after a drop; `graph.deployment.health`; the guide's section, the actuator guide's
    health function, the configuration reference and eleven claims (94). Eleven tests, the same suites against
    Redis 7.4.12 in a container, four controls, and two instances driven live on one Redis.
  - **The live drive's row with both engines on one store, 2026-12-18:** one Java instance and one instance
    of this engine on one Redis 7.4; each served, replaced and removed the other's sets and started from an
    empty folder with them; packages, records, announcements, refusals and the health function's report of a
    difference are the same from both. No defect of this engine. Recorded in the Java repository's test
    report, mercury-composable #754, squash `34eb56bda`, MERGED 2026-12-18.
  - **The promotion, 2026-12-18:** RFC-0021 is ADR-0042 of the Java ledger, raised there as mercury-composable
    #755, open, on the maintainer's word. With it his recommendation: the folder for local development and
    tests, the deployment store for production, since a pod's local storage stays ephemeral and needs no
    network file system and no shared persistent volume. The Java guides, the extension's README and the
    scripts' README say so.
  - **Increment 250, the recommendation's texts, on his word ("Do the Rust twin"), 2026-12-18:** the AI agent
    guide, the configuration reference, the first-graph guide, the crate's README, the root README and the
    getting-started guide say that the folder is for local development and tests and the deployment store for
    production; the starter scripts' README is the Java repository's file, taken from the commit of
    mercury-composable #755 while that was open. Raised as one pull request.
  - **Left:** the merge of that pull request and of mercury-composable #755, then one comparison of the
    scripts' README with the Java `main`; after it this thread closes. For a ruling in the Java repository: a
    record removed in the store by hand. Not run on this engine: a Redis Cluster, a credential or TLS,
    replicas and a failover.
  - **Decided in the port and stated where it is:** the trait's calls block, and the REST entries run on the
    runtime's blocking pool; the message for `graph.hot.store=redis` without a store names the crate, where the
    Java message names the extension on the classpath. The Redis store owns a runtime of one thread for its
    asynchronous client ([[blocking-trait-over-async-client-rust]]).
  → serves: vision-mercury
  <!-- id: hot-deploy-store-twin | created: 2026-12-18 | last_used: 2026-12-18 | uses: 5 | tier: working | origin: 2026-12-18-062407 -->
