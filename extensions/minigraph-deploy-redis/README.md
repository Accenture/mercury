# minigraph-deploy-redis

The Redis **deployment store** for the hot deployment of graph sets — the Rust twin of the Java
`extensions/minigraph-deploy-redis` module (RFC-0021 in the Java repository's register, decided there as
ADR-0042): the sets a running engine serves are held in Redis, in place of a hot folder that every instance of
the application mounts. An instance's local folder becomes its own working copy, and its file system can be
ephemeral.

**It is the recommended mode for production.** It follows the cloud-native principle that a pod's local storage is
ephemeral, and the installation needs no network file system and no shared persistent volume. The engine's own
folder mode, the default, is for local development and for tests.

It is elective. Add the crate to a graph application and reference it from `main.rs`, so that the linker keeps
its annotation inventory (the Java "include the jar" deployment story); one key then selects it:

```toml
mercury-minigraph-deploy-redis = "x.y.z"
```

```yaml
graph.hot.deploy: true
graph.hot.store: redis
# the connection - each key falls back to its redis.* form
graph.hot.redis.host: '127.0.0.1'
graph.hot.redis.port: 6379
# the health function is an optional dependency: a Redis outage is reported and does not fail /health
optional.health.dependencies: 'graph.deployment.health'
```

Without `graph.hot.store=redis` the crate changes nothing, and the engine keeps the folder. `x.y.z` is the
engine's version.

## What it holds

| Key | Field | Value |
|---|---|---|
| `graphset:{<namespace>}:records` (hash) | set name | the set's record - the text of `<id>.deployed.yaml` |
| `graphset:{<namespace>}:packs` (hash) | set name | the package's bytes |
| `graphset:{<namespace>}:owners` (hash) | graph id | the set that owns the id |
| `graphset:{<namespace>}:events` (channel) | | `{"op": "add" \| "update" \| "delete" \| "sync", "set", "sha256", "origin"}` |

The namespace is the application's name unless `graph.hot.namespace` sets it. No key expires. The braces are a
hash tag, so the three hashes are in one slot of a Redis Cluster.

The keys, the channel, the events and the two scripts are the Java extension's, so the Java and the Rust
instances of one application can share a store.

## How it behaves

- **A change is one script.** A deployment writes the package and the record and publishes the event; an
  undeployment removes both and publishes. The script reads the store's record first, so the store decides
  whether an upload is an `add`, an `update` or the bytes already deployed, and it refuses a set that holds a
  graph id another set owns (409).
- **An instance follows the store.** It subscribes until it is subscribed, and reconciles whenever the
  subscription is established: it loads what it lacks or runs at another version, and it never removes. An
  event is confirmed against the store before anything moves.
- **`delete` and `sync` are the two removals.** `POST /api/graph-set/sync` makes every instance equal to the
  store; read `GET /api/graph-set/deployed` first, since the list is what a sync enforces.
- **When Redis is not there** an instance starts and serves its bundled graphs, an unknown graph id answers 503
  until the store is read, the deploy, undeploy, list and sync entries answer 503 with the reason, and an
  instance that runs keeps serving what it has.
- **`graph.deployment.health`** answers from the subscription's state and makes no call to Redis.
- **The clients are the engine's own.** The graph starter template's `scripts/deploy-graph-set.mjs` seeds the
  store from a folder of certified packages (`--folder`), lists it (`--list`) and posts the sync (`--sync`);
  the Playground's Deploy view names the store and has a Sync action behind a confirmation that shows the list.

This Redis is the system of record for the deployments: it must persist, and it must not evict a key that has
no expiry.

## Rust port

The engine's deployment store calls block, and the `redis` crate is asynchronous, so the store runs its Redis
work on a small runtime of its own, one thread, and a call waits for the answer there. The `redis` crate does
not subscribe again after its connection drops, as Lettuce does, so the subscriber opens a new connection
itself, at once and then with a delay that doubles up to half a minute.

## Tests

The suites run against the Redis test double, which runs no Lua: the two scripts are answered there by a twin
in `tests/common`. With `MERCURY_TEST_REDIS=host:port` in the environment the same suites run against that
server, where the scripts themselves answer:

```bash
MERCURY_TEST_REDIS=127.0.0.1:6379 cargo test -p mercury-minigraph-deploy-redis
```

The keys are in the [configuration reference](../../docs/guides/configuration-reference.md); the guide, with the
design rules that are declared rather than enforced, is the
[AI agent guide's deployment store section](../../docs/guides/knowledge-graph/ai-agent-guide.md#deployment-store).
