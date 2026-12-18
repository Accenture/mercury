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
  - **Left, in this order:** the Redis store, `extensions/minigraph-deploy-redis` (the crate
    `mercury-minigraph-deploy-redis`), with the keys and channel of the Java extension so that both engines can
    share one store, its subscriber and `graph.deployment.health`; the guide's section on the deployment store,
    the actuator guide's health function and the claims; then the live drive's row with both engines on one
    store, recorded in the Java repository's test report; then the promotion of RFC-0021, which is the Java
    ledger's.
  - **Decided in the port and stated where it is:** the trait's calls block, and the REST entries run on the
    runtime's blocking pool; the message for `graph.hot.store=redis` without a store names the crate, where the
    Java message names the extension on the classpath.
  → serves: vision-mercury
  <!-- id: hot-deploy-store-twin | created: 2026-12-18 | last_used: 2026-12-18 | uses: 2 | tier: working | origin: 2026-12-18-062407 -->
