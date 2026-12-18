Hot deployment of graph sets
============================
Deploy a certified graph set to this running engine without a restart, and
undeploy it by name (RFC-0017). The Playground's "Graph set packaging" panel
has a Deploy view for it in dev mode; two Node scripts in the starter
template do the same for an engine that has no Playground; and the engine's
REST entries serve both. The deployed sets are held in a folder, or in a
deployment store that every instance reads (RFC-0021).

A hot-deployable set
--------------------
- Exactly one main graph and zero or more subgraphs, and the set is named
  after its main graph: the set name is the main graph's id, so the pack
  file, the record, the undeploy path and the REST path are one string.
  'graph_id' in the manifest, when present, must equal it.
- The main graph is served at POST /api/graph/{graph-id}; its subgraphs are
  private - reached from the set's own graphs through graph.extension, and
  404 at the graph and OpenAPI endpoints and to another set's extension.
- A graph id is unique across the engine: a set that holds a bundled id, or
  an id another hot-deployed set holds, is refused (409) with the owner
  named. Reuse across sets is by reference to a set of its own, never by
  containment; a composable function, by contrast, is reused by every graph
  that names its route.
- A re-upload of the same set name replaces the set all or none; the same
  bytes again change nothing.

The Deploy view
---------------
Open it from the Tools menu: "Graph set deployment". It is the packaging
panel's third view, so "Deploy…" in that panel and "Deploy to this engine"
in its inspect view (a dropped .pack) reach the same place.

- "Pack and deploy" packs the assembled set on the engine and deploys the
  bytes in one step; a dropped .pack is deployed as it is.
- The package's SHA-256 is computed in the browser and shown, so the digest
  can be written to the field's ledger from the same screen. An expected
  digest pasted from the ledger is sent as X-Graph-Set-SHA256, and the
  engine refuses other bytes. Send it: without the header the engine
  accepts any well-formed package, and bytes altered inside a string value
  still read as one.
- The answer shows the set, its version, its graphs, what was replaced, and
  an advisory, never a refusal: the task routes the set names (known here,
  unknown, or remote through server.url) and the graph.extension targets
  outside the set (known, unknown, or another set's private subgraph).
- "Deployed sets" lists the folder's records with a status per set;
  "Undeploy" asks before it removes one.
- With a deployment store the view names the store, the list is the
  store's records - the same on every instance - and "Sync…" appears beside
  "Refresh". A sync makes every instance equal to the store: each loads the
  sets it lacks, and removes every hot-deployed set the store holds no
  record of. It asks first, over a list read again, because the list is
  what a sync enforces: it shows the sets the store holds, the sets this
  instance removes, and says so when the store holds none - then a sync
  removes every hot-deployed set from every instance. A set with the
  status "deployed on this instance only" has no record to undeploy; a
  sync removes it.
- When the engine's switch is off, its entries are not served (404) and
  the view says so, naming graph.hot.deploy. A 503 that says "hot
  deployment is off on this engine" means the switch is on but the engine
  turned hot deployment off for this run - its folder is refused, or the
  store it names is not installed; the view shows the reason the answer
  gives, which the engine's log gives too. Any other 503 is a deployment
  store that cannot be reached: nothing changed, the view stays as it is
  with the reason in place, and the call can be repeated.

Without the Playground
----------------------
In the starter template's scripts folder, zero dependencies, Node.js 26 LTS
(minimum 22):

```bash
node scripts/deploy-graph-set.mjs --engine https://gateway.example.com/engine \
     --file settlement.pack --sha256 9f2c... --header "authorization: Bearer $DEPLOY_TOKEN"
node scripts/undeploy-graph-set.mjs --engine https://gateway.example.com/engine --graph settlement
node scripts/undeploy-graph-set.mjs --engine https://gateway.example.com/engine --list
node scripts/deploy-graph-set.mjs --file settlement.pack --digest
node scripts/deploy-graph-set.mjs --engine https://gateway.example.com/engine --folder ./certified
node scripts/deploy-graph-set.mjs --engine https://gateway.example.com/engine --sync
```

The answer prints as the engine gives it; the exit code is 0 on success, 1
on a refusal with the reasons on stderr, 2 on a usage error.

'--folder' deploys every .pack of a folder in name order, prints one answer
per set, and exits 1 when any was refused, after trying all. It seeds a
deployment store from the certified packages: one upload through the
gateway writes the store and reaches every instance. '--sync' posts the
sync and prints what the instance that took the call did; read '--list'
first.

The engine side
---------------
- One switch, off by default: graph.hot.deploy registers the deploy, the
  undeploy and the list entry. graph.hot.undeploy, a second switch through
  4.12.33, is retired: it decides nothing, and the engine says so at
  startup when it is set. location.graph.deploy (default file:/tmp/deploy)
  is a file:/ folder the application can write, outside the Playground's
  temp folder and every manifest's 'unpack' folder - mount it as a
  persistent volume to survive a restart. graph.hot.throttle (ms, default
  0) is the least time between two reads of a set's record. graph.hot.store
  names the durable copy of the deployed sets: 'folder', the default, or
  'redis', a deployment store that the minigraph-deploy-redis extension
  installs. A key is never set under the switch: in a configuration file
  it would replace the switch's value.
- The folder holds, per set, the package, one file per graph and the
  engine-written record <id>.deployed.yaml. A package copied into the
  folder by hand is ignored with a warning: the records are the allowlist,
  so the deploy entry is the only door at run time, as the manifest is at
  startup.
- Every instance over the same folder converges on demand, with no poll: a
  lookup for a hot-deployed graph reads its set's record and reconciles the
  set when the record changed or is gone; a lookup for an unknown id checks
  whether a record of that name exists; a restart re-registers every
  recorded set from the bytes its digest vouches for.
- With graph.hot.store=redis the store is the durable copy and the folder
  is each instance's working copy, so no shared volume is mounted. An
  upload is gated, written to the store and announced, and every instance
  loads it; an undeploy removes the store's record and package, and every
  instance drops the set. Nothing is read from the store while a graph
  runs. An instance that starts reads the store before it serves; when the
  store cannot be reached it serves the graphs of its manifests, an unknown
  graph id answers 503 until the store is read, and a deploy, an undeploy,
  the list and a sync answer 503 with the reason. An instance subscribes
  again by itself and loads what it missed; it removes nothing by itself,
  so a set whose undeploy it missed stays until POST /api/graph-set/sync.
  One set owns a graph id on every instance: the store refuses a second
  owner (409). graph.deployment.health, named among the application's
  health dependencies, reports an instance that is not subscribed, or
  differs from the store.
- A node that consumes a task route (graph.task, graph.suspend,
  graph.resume) may name its function's provider: server.url, the
  provider's Event-over-HTTP endpoint (/api/event supplied when the URL has
  no path), and server.header[] for a gateway's token - so a hot-deployed
  graph reaches a function the static Event-over-HTTP map has never heard
  of. See 'help graph-task'.

See also 'help package', 'help export' and the guides: the configuration
reference and the AI agent guide's deployment section.
