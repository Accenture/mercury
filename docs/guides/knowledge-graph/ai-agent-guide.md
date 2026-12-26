---
title: AI agent guide — building graphs via the companion endpoint
summary: The authoritative context an AI agent needs to build Active Knowledge Graphs
  deterministically — the companion-endpoint contract, how to use the command grammar as the
  source of truth, a validation checklist, and a canonical build recipe.
layer: knowledge-graph
audience: [ai-agent, developer]
keywords: [ai companion, companion endpoint, context engineering, deterministic, minigraph, websocket, graph generation]
related:
  - guides/knowledge-graph/command-reference.md
  - guides/knowledge-graph/minigraph-commands.json
  - guides/knowledge-graph/skills-reference.md
---

# AI agent guide — building graphs via the companion endpoint

> **At a glance**
>
> - **Read this if you are an AI agent** asked to build or modify a MiniGraph. It is the
>   single context you need — you should **not** need to read the engine source.
> - **Generate from rules, not guesses.** The [command grammar](command-reference.md) and its
>   machine-readable form [`minigraph-commands.json`](minigraph-commands.json) are the source of
>   truth. Validate every command against them before sending.
> - **Two endpoints, two jobs** — see below. Both are **dev-only** (`app.env=dev`), no auth.

## Which endpoint? {#endpoints}

| Goal | Endpoint | Notes |
|---|---|---|
| **Execute a deployed graph** | `POST /api/graph/{graph-id}` | Send the request body; get the response. No session. |
| **Build/edit a graph** | `POST /api/companion/{session-id}/sync` | **Synchronous** — returns the command outcome **in-band** `{ok, output, error, result}`; output is *also* teed to the human's WS console. |
| **Read the live model** | `GET /api/graph/session/{session-id}` | Returns the current graph as JSON. |

This guide is about the **companion** flow — co-authoring a graph with a human watching the
Playground.

## Start a collaboration {#start}

The recommended way to start human–AI collaboration, settled over many demos with team members and
field engineers, is that **the agent hosts the session and the human subscribes to it**:

1. **The human starts the MiniGraph application in a terminal**, so they can see the application log
   as the work goes on.
2. **The human asks the agent to start a persistent WebSocket connection with the AI companion
   broker** ([below](#hosting)). The agent starts the broker, reads the session id from its
   `GET /session` and hands the human one line to type in the Playground's console:
   `session subscribe {session-id}`.
3. **Once the human has subscribed** (the broker's `GET /session` lists them under `subscribers`),
   the two collaborate on the next step: the human explains the intent of the business use case, the
   agent starts prototyping through [`/sync`](#contract) while the human watches the graph grow in the
   Playground, then they dry-run it together, and so on.

**Why the agent holds the primary session:** the broker keeps its connection alive, so the session
never times out. A browser tab is not so steady: when the browser throttles a background tab, the web
UI's keep-alive pings stop, and the server closes that tab's session at its idle timeout
(`websocket.idle.timeout`, 60 seconds by default). Nothing is lost when it happens: the human reloads
the page, types `session subscribe {session-id}` again, and the work-in-progress graph syncs back in
full, so the collaboration continues where it was.

### When the human's session came first {#human-first}

If the human opened the Playground first and handed their own session id to the agent, the agent
still starts the broker, then calls its `POST /subscribe` with that id: the broker's session becomes a
subscriber of the human's and holds a copy of the shared draft. Drive `/sync` through the **broker's**
session id — a subscriber forwards each command to the primary, so everyone sees it, and the id keeps
working if the human's session goes away. If the human closes the browser by accident, the engine
frees every subscriber of the closed session as a primary of its own that keeps its copy of the draft:
the broker logs it, and `GET /session` shows `subscribedTo: null`. The agent then hands its own session
id to the human, who subscribes from a new tab and recovers the work-in-progress.

Both paths work, but the first — the agent owning the primary session from the start — is easier for
both the agent and the human.

## The companion contract {#contract}

An **AI agent should use the synchronous `/sync` endpoint** so it sees every outcome in-band and
can self-correct without a human relaying the console:

```
1. Get the session id (ws-<6 digits>-<counter>, e.g. ws-384729-17): from the AI companion broker's
   GET /session when you host the session (recommended, see "Start a collaboration"), or from a
   human whose Playground (ws://{host}/ws/graph) announced it in its first WebSocket frame.
2. For each command:  POST /api/companion/{session-id}/sync   Content-Type: text/plain,
   exactly ONE command in the body.
3. The HTTP response returns the outcome IN-BAND as JSON:
     { "ok": bool, "id": "ws-...", "command": "...", "output": ["...console lines..."],
       "error": "...", "result": [ ... structured, e.g. a run's output.body ... ] }
   - NULL FIELDS ARE OMITTED from the wire (serializer null-omission): a success carries no
     "error" key and, unless the command yields data, no "result" key. Treat ABSENT as null —
     do not require the keys.
   - The "ok" flag is the engine's own verdict, never read from the wording of a line: every
     line the engine prints to refuse a command (it did nothing, or it failed) or to abort a
     run carries an error status, and ok is false when one appears. A help page or an
     informational line is never a failure, whatever its words: import's normal "Graph model
     not found in /tmp/... Found deployed graph model" fallback is ok:true. When ok is false,
     the error field carries the first refusal — still read the output for the full picture.
   - A malformed command answered with a "Syntax: ..." usage hint is a FAILURE: ok:false
     with the hint as the error (the command did nothing).
   - Repeating an identical command back-to-back is safe: /sync commands are never
     dedup-dropped (the engine's 1-second duplicate guard protects only the WS UI path).
   - If ok is false, read error/output, fix it, and re-issue — self-correct; no human relay needed.
   - Use result to verify a run/inspect (e.g. output.body).
4. The same output is ALSO teed to the human's WebSocket console, so a watcher — and any
   `session subscribe`d session (e.g. a product owner) — sees it live: real-time human+AI collaboration.
5. Read the model shape any time with  GET /api/graph/session/{session-id}.
```

Status codes: `200` executed (read `ok`/`error` in the body); `400` missing/empty/non-text body;
`404` no active session for that id.

> **Retired:** the fire-and-forget `POST /api/companion/{session-id}` (no `/sync`) was removed in
> 2026-09, lock-step with the Java engine — it returned only `{status:"accepted"}`, leaving the
> caller **blind to errors**. The bare URL answers 404. There is exactly one companion endpoint:
> `/sync`.

**Rules of engagement:** one command per POST (multi-line commands are fine — see the grammar);
the session must already be open (over the companion endpoint you do not create it — the AI
companion broker does: [Start a collaboration](#start)); take turns — co-editing with humans is the design
intent, just don't POST in the same instant a human is mid-keystroke; never expose this beyond a
trusted dev host.
**Session topology is off-limits over HTTP:** a companion is an *assistant to* the session in the
URL, not a WebSocket session of its own — the companion endpoint rejects `session subscribe` /
`session unsubscribe` / `session reset` (the read-only `session` status query is allowed).
Subscriptions are managed from WebSocket-connected sessions only — a browser, or the AI companion
broker, whose `POST /subscribe` sends the command over its own WebSocket.
**Session sync is symmetric:** when sessions are joined by `session subscribe`, **every command
except the `session` topology commands propagates to the primary and all subscribers alike** —
AI and humans are equal co-authors of one shared model, and anyone's command (typos included) is
seen by everyone. It is collaboration, not a one-way broadcast.

## The AI companion broker {#hosting}

**Use the AI companion broker — do not hand-roll a WebSocket client.** The session contract
carries a keep-alive obligation, and a hand-rolled client that misses it appears to work, then
dies silently at the server's idle timeout — typically mid-collaboration. The zero-dependency
broker, `scripts/ai-companion-broker.mjs` (Node ≥ 22), ships in the `starter-graph` template, the
one copy the examples run too (`templates/starter-graph/scripts/`), and the
[scaffolding manifest](#scaffolding) carries it into projects derived from either. It holds the
session, keeps it alive with the web UI's own ping cadence, auto-reconnects across app restarts, and
exposes a localhost control API:

| Call | Effect |
|---|---|
| `GET /session` | `sessionId`, connection state, `previousSessionIds`, `subscribedTo` (the primary session this one mirrors, or `null`) and `subscribers` (the sessions that mirror this one) |
| `GET /console?lines=50` | Recent console lines teed to the session (ping/pong filtered) |
| `POST /subscribe` | Body `{"sessionId": "ws-..."}`: the broker's session subscribes to that primary session; answers `{sessionId, subscribedTo}`, or the engine's refusal (`409`) |
| `POST /start` | Close any current session, open a fresh one, return its id |
| `POST /stop` | Close the session; auto-reconnect stays off until `/start` |
| `POST /shutdown` | Stop the broker |

The broker owns the session's lifecycle and its place in a shared session, never its commands: the
agent keeps driving commands through `/sync`. See `scripts/README.md` next to the script, and pass
`--target` for your app's port (e.g. `--target http://127.0.0.1:8303` for the starter template's
default).

For reference, the WebSocket contract the broker implements (identical in the Java and Rust
engines):

1. Connect to `ws://{host}/ws/graph/playground`.
2. On open, send `{"type":"welcome"}`.
3. The server announces the id as a plain-text frame: `session ws-NNNNNN-N started`.
4. Keep-alive: send `{"type":"ping","message":"keep alive","time":"..."}` on an interval
   (the web UI uses 20 s); the server answers `{"type":"pong"}`. Filter ping/pong frames from
   any console you render. **Skipping this step is the classic hand-rolled-client failure — the
   session dies at the idle timeout.**
5. A restart of the app destroys the session (and any unexported graph — export first);
   reconnect and parse the **new** id. The AI companion broker does this for you: after a restart,
   `GET /session` returns the new `sessionId` with the old one under `previousSessionIds`.
   Re-import the exported graph into the new session (`import graph from {name}`) **before**
   handing the id to the humans, so the model syncs back to them on `session subscribe`.

## Generate deterministically {#deterministic}

1. **Use the grammar as source of truth** — [`command-reference.md`](command-reference.md) for the
   rules, [`minigraph-commands.json`](minigraph-commands.json) to look up a command's exact syntax,
   params, and allowed values. Do not infer syntax from a single example.
2. **Validate before sending** — check each command against this list (the engine's
   [invariants](command-reference.md#invariants)):

> **Pre-send checklist**
> - [ ] The root node is named `root`; the end node is named `end`.
> - [ ] The root node's properties include `name={graph-id}` and `created={current timestamp}` —
>       export authorization and content-uniqueness (see the recipe's best practice).
> - [ ] Node names are **lowercase letters, digits and hyphen** (types: descriptive labels, conventionally Capitalized).
> - [ ] Each node has **0 or 1** skill (`skill={route}`); the skill's required properties are present
>       (see the [skill→property matrix](command-reference.md#skill-matrix)).
> - [ ] Every node *in the traversal path* connects to ≥1 node (or `export` fails).
> - [ ] **No node is left unconnected.** Config nodes (`Dictionary`/`Provider`) are referenced by
>       name (`dictionary[]=`, `provider=`) and not traversed — wire them under a `graph.island`
>       (`root -[contains]-> island -[data]-> dictionary -[provider]-> provider`): the island is
>       the graph's entity-relationship knowledge layer
>       ([required convention](command-reference.md#island)).
> - [ ] **Static reference data is a node, not code.** A decision table (a rule by state, a rate by
>       band) is a skill-less node; a `graph.data.mapper` decision node resolves it with
>       `f:lookup({table-node}, {value}, text({default}))` (the common case), `f:rangeLookup` when the rules are bands
>       (`platinum=25000..`, `gold=10000..25000` - the upper bound excluded; ISO-8601 time windows as text - the [range table](skills-reference.md#range-table); `f:minRange`/`f:maxRange` read a band's bounds, typed by the notation; quote text bounds, `'0000'..'1000'`, for zero-padded codes or case-sensitive text),
>       or a `graph.task` hands the whole table to
>       a generic function (`input[]={table-node} -> table`). A value per key (a population by state)
>       is a [keyed table](skills-reference.md#keyed-table) read with a dynamic key,
>       `{table-node}.{model.key}`. Never hard-code it as a ladder of
>       IF-THEN-ELSE in `graph.math` or inside a composable function: the table is more readable, and
>       the product owner certifies it on the graph ([static decision table](skills-reference.md#task)).
> - [ ] **A ternary computes its branch's value, in a `COMPUTE` as in a `DECIMAL`.**
>       `COMPUTE: fee -> {model.a} > {model.b} ? 100 : 50` stores `100` or `50`. A statement with a ternary is a
>       number statement: its comparison belongs in the ternary's test, a text value there must spell one number or
>       be written inside quotes, and a boolean result fails by name - store a boolean with `CONDITION`.
> - [ ] **Date arithmetic is a plugin, not code.** A due date or a day count on dates written as `YYYY-MM-DD` is
>       `f:addDays({date}, {days})` (a negative number of days goes back) or `f:daysBetween({from}, {to})` (whole days,
>       the earlier date excluded and the later one included, in either order) in a `graph.data.mapper`
>       ([dates](skills-reference.md#dates)). A period in calendar months or years is `f:addMonths({date}, {months})`
>       or `f:addYears({date}, {years})` (the day of the month is kept, and a day the resulting month lacks becomes
>       its last day) and `f:monthsBetween({from}, {to})` or `f:yearsBetween({from}, {to})` (the whole months or years
>       completed, in either order), never a number of days divided by 30 or 365; a monthly schedule adds 1, 2, 3
>       and so on months to its start date, never one month to the previous date. Never compute any of these in
>       `graph.math`, in a composable function or through epoch milliseconds (`f:parseDate` with `ms`), which brings
>       time zones back in; the request carries its dates as `YYYY-MM-DD` text, with no time and no time zone.
> - [ ] **Text in a number expression is a number, or it is in quotes.** In a `DECIMAL`, or a `COMPUTE` or `IF`
>       without a comparison, a text value must spell one number: a date, a code or an identifier there fails the
>       statement naming the selector (`Not a number: …`), where it used to be computed as arithmetic. To compare
>       such a value inside a `DECIMAL`, write its selector inside quotes in the ternary test -
>       `'{input.body.date}' >= '{model.cutoff}' ? {input.body.amount} : 0` - or compare it in a `CONDITION`, which
>       quotes text for you ([the dialect](skills-reference.md#math-dialect)). Quotes make a string, not a text
>       comparison: two strings that are both canonical numbers still compare as numbers (`'100.5' >= '99.5'` is
>       true), while a zero-padded code such as `'007'` compares as text.
> - [ ] **A credential is handled by design.** One in the graph's state is not the issue - the caller's
>       `Authorization` header is already there, as `input.header.authorization` - and one in the application log
>       is. Send it in a `header.` target, never in `query.` or `path_parameter.`: the fetcher logs each call's
>       URL. Map it to `output.` or to `model.` only on purpose: the first returns it to the caller, the second
>       is saved by a graph that suspends. Never log a request, a header or an input that carries one in a
>       composable function or a fetch feature. The two header logs show a credential header as `***` -
>       `Authorization`, `Proxy-Authorization`, `Cookie`, `Set-Cookie` and the names of
>       `fetcher.mask.extra.headers` - a best effort for the names they know
>       ([credentials](skills-reference.md#credentials);
>       [what the log holds](../observability.md#log-content)).
> - [ ] A `$` source is an **RFC 9535** JSONPath query, used only as a data mapping's source: no Jayway forms
>       (`in`, `=~`, `.length()`), and no JSONPath inside a `{reference}`
>       ([JSON Path](../event-script/syntax.md#json-path)).
> - [ ] Multi-line commands (`create`/`update`/`instantiate`) are sent as one block; multi-line
>       *values* use `'''…'''`.
> - [ ] `instantiate graph` precedes `run`/`execute`/`inspect`.
> - [ ] `{…}` in a syntax line is a **placeholder** — substitute the value and do **not**
>       type the braces (`inspect output.body`, not `inspect {output.body}`; `execute fetcher`,
>       not `execute {node}`).
> - [ ] Exactly **one** command per POST.

## Canonical build recipe {#recipe}

A reliable order for building a graph:

1. **Plan** the nodes and the connections (root → … → end) before issuing commands. Composing
   by delegation? **Discover the valid targets first**: `list graphs` (deployed graph models,
   with each root's purpose) and `list flows` (Event Script flows), then
   `describe graph {graph-id}` for the chosen model's **contract view** (its `input.*` /
   `output.*` data surface) — read-only commands, so no out-of-band brief and no trial
   execution are needed for `extension=` targets.
2. **Create nodes:** `create node root` (type `Root`), the active/skill nodes, and `create node end`
   (type `End`, usually with `graph.data.mapper` to shape `output.body`).
   A mapper can also set the **HTTP response status**: map an int to `output.status`
   (e.g. `int(400) -> output.status` in a refusal node) — a graph is not limited to
   `200` + an error flag in the body. A non-2xx status routes through the exception path;
   see [workflow-suspension.md](workflow-suspension.md) for that pattern.
   **Best practice — give the root node these two properties at creation time:**
   ```
   name={graph-id}          # the id you will export/deploy as
   created={ISO timestamp}  # e.g. 2026-09-03T18:55:00Z — the current time
   ```
   `name=` is what authorizes `export graph as {graph-id}` to overwrite an existing file —
   without it the export is refused (or, in older engines, silently skipped); `created=` makes
   every build's model content-unique, so a re-export is always recognized as a new graph and
   always saved. Set both up front and export friction disappears.
3. **Connect** them so traversal flows root → end, with no orphans.
4. **Wire the knowledge layer:** whenever the graph has `Dictionary`/`Provider` or data-entity
   nodes, an `Island` (`skill=graph.island`) is **required** — connect
   `root -[contains]-> island -[data]-> dictionary -[provider]-> provider`; **no node is left
   unconnected**. A **static decision table** is such a data node — a skill-less node holding the
   table that a `graph.task` maps whole into a generic function — and is wired under the island too
   ([pattern](skills-reference.md#task)). For a graph with none, an island with data-entity nodes
   documenting the domain is **encouraged** ([convention](command-reference.md#island)).
5. **Instantiate** with mock input: `instantiate graph` + `{constant} -> input.body.{key}` lines.
6. **Run and inspect:** `run` (or `execute {node}`), then `inspect output.body`; iterate.
   (`{node}` is a placeholder — you write e.g. `execute fetcher`, `inspect output.body`.)
7. **Export & deploy:** export is file-based — it writes `/tmp/graph/{name}.json`. **Delete any
   stale file of that name first** (`rm -f /tmp/graph/{name}.json`): an export onto an existing
   file can report `ok: true` while writing **nothing** (overwriting requires `name={name}` on
   the root node, and exporting as an already-deployed graph id never writes). Then
   `export graph as {name}` and **verify the file now exists with fresh content** — never trust
   the success line alone. (With the root-node `name=`/`created=` best practice from step 2 the
   export overwrites cleanly; the delete-and-verify here is defense in depth.) Deploy the JSON
   into your project's `resources/graph/`, list the id in `graphs.yaml`, rebuild, restart, then
   call `POST /api/graph/{name}` — that is the production path; for a prototype or a demo,
   [deploy from an external manifest without a rebuild](#deploy-without-rebuild), and for graphs
   that travel as one signed artifact, [pack them as a graph set](#deploy-without-rebuild).
8. **Dry-running the deployed model in a fresh session:** a Playground session opened after the
   restart starts **empty** — no root node — even though the graph is deployed. Run
   `import graph from {name}` first (it falls back to the deployed classpath model, `ok:true`),
   then `instantiate graph` and `run` as usual.

### Rapid prototyping — deploy without a rebuild {#deploy-without-rebuild}

The production path keeps the manifest and the models **inside the artifact** (`classpath:/graphs.yaml`,
`classpath:/graph`), so a deployment is a build. For a prototype or a live demo, the `CompileGraph`
gate also accepts a manifest and a model folder **outside the binary**: the manifest is an ordinary
property (`graph.model.automation`), so a `-D` runtime override sets it for one run, and the
manifest's `location` may be a `file:/` folder. Since 4.12.19 the property accepts a comma-separated
list of manifests, each carrying its own location, and when two manifests list the same graph id the
later manifest wins — so the bundled graphs stay deployed beside the prototype. Nothing in the
project changes — the same gate compiles the same JSON.

1. **Export** as usual — `export graph as {name}` writes `/tmp/graph/{name}.json` (the temp location).
2. **Stage** a deploy folder with its own manifest — the copy is the visible promotion step:
   ```bash
   mkdir -p /tmp/graph/deploy
   cp /tmp/graph/{name}.json /tmp/graph/deploy/
   cat > /tmp/graph/deploy/graphs.yaml <<'EOF'
   graphs:
     - '{name}'
   location: 'file:/tmp/graph/deploy'
   EOF
   ```
3. **Restart** the app with the manifest override — a `-D` **program argument** in the Rust port
   (after `--` under `cargo run`; a built binary takes the same arguments). Name the bundled
   manifest first and the deploy folder's second: the bundled graphs stay executable (a prototype
   can delegate to them through `graph.extension`, and they to it), and each manifest keeps its own
   `location`:
   ```bash
   cargo run -p minigraph-playground -- -Dgraph.model.automation='classpath:/graphs.yaml, file:/tmp/graph/deploy/graphs.yaml'
   ```
4. **Verify** the gate in the startup log, then in the Playground and over REST:
   ```
   Loading graph manifest file:/tmp/graph/deploy/graphs.yaml
   Deployed graph model folder - file:/tmp/graph/deploy
   Compiled graph {name}
   Graph models compiled: {bundled + 1}
   ```
   `list graphs` now shows `{name} - {root purpose}`, and `POST /api/graph/{name}` answers.

Two rules to read before relying on it:

- **Later manifest wins.** Only the ids the listed manifests name compile. When two manifests list
  the same graph id, the later manifest owns it: its copy replaces the earlier one, and if that copy
  is rejected by the gate the id answers 404 rather than silently serving the copy you meant to
  replace. The startup log says so — `Graph {name} from file:/tmp/graph/deploy replaces the copy
  from classpath:/graph`, then `Compiled graph {name}` or `Rejected graph {name} - {reason}`. A
  manifest that cannot be loaded is skipped with a warning, so a typo in the external path never
  takes the bundled graphs down.
- **A deployment through a manifest is still a restart.** `CompileGraph` runs once at startup; there
  is no runtime reload of a manifest. Export before the restart, and follow the broker choreography in
  [The AI companion broker](#hosting): the broker reconnects and reports a new session id;
  `import graph from {name}` into it, then re-invite the humans. A certified *set* can instead be
  deployed to the running engine, without a restart — [Hot deployment](#hot-deploy).

The same two manifests are how to **iterate on a graph that is already deployed** without a rebuild:
`import graph from {name}` (it falls back to the deployed copy), make the corrections, dry-run the
cases, `export graph as {name}`, stage the export in the deploy folder and list the id in its
manifest, restart with both manifests, and test the deployed behaviour with `curl` — the external
copy has replaced the bundled one — before bundling the updated JSON into the application.

**The packaged path (ADR-0027).** When the graphs travel as one artifact, pack them into a graph set
and deploy the set through the manifest's `sets` instead of loose files: the gate checks every graph
as it is packed, a set deploys all of its graphs or none, and one file is what a pipeline signs and
promotes.

1. **Pack** — in the Playground, the Tools menu's **Graph set packaging** panel (drop the
   `<graph-id>.json` files or add the current graph, name the set, *Pack and download*; `help package`
   describes it), or the command line:
   ```bash
   cargo run -p mercury-graph-packager -- pack --set {set} --manifest version=1.0.0 /tmp/graph/{name}.json
   ```
2. **Stage** the file with a manifest that names the set and an `unpack` folder the application can write,
   outside the Playground's temp folder (`location.graph.temp`, `/tmp/graph` by default):
   ```bash
   mkdir -p /tmp/graph/deploy && cp {set}.pack /tmp/graph/deploy/
   cat > /tmp/graph/deploy/graphs.yaml <<'EOF'
   location: 'file:/tmp/graph/deploy'
   sets:
     - '{set}'
   unpack: 'file:/tmp/unpack'
   EOF
   ```
3. **Restart** with both manifests as above and **verify** the set in the startup log:
   ```
   Deployed set {set} (version 1.0.0) from file:/tmp/graph/deploy/{set}.pack - 1 graphs into file:/tmp/unpack
   ```
   `list graphs` shows `{name} (set {set}, version 1.0.0)`, a duplicate of a bundled id is logged as an
   ERROR (the set's copy wins, as a later manifest's does), and `import graph from {name}` finds the
   unpacked copy. The loader's generated manifest, `/tmp/unpack/graphs.yaml`, records what
   deployed and which files it wrote.

The rules of a set — the entry names, the root-name agreement, the manifest fields, the command line
and the panel's inspect mode — are in the [canonical package format](../canonical-package-format.md#graph-sets);
`sets`, `unpack` and the generated manifest in the [configuration reference](../configuration-reference.md).

### Hot deployment — deploy without a restart {#hot-deploy}

A graph set can be deployed to a **running** engine, and removed by name, with no restart and no rebuild (RFC-0017 in
the Java repository's register; the twin of the Java engine's). It is the production step of the governance lifecycle —
dry-run, certify, stage, approve, production — and it is off by default: an engine turns it on with one switch,
`graph.hot.deploy`, and a field installation that has not adopted it sees no change.

| Folder | Key | Who writes | Executable |
|---|---|---|---|
| Bundled models (`classpath:/graph`, listed in `graphs.yaml`) | the manifest's `location` | the build | yes, through the gate at startup |
| Prototyping workspace (`/tmp/graph`, dev mode only) | `location.graph.temp` | `export graph as` | no |
| Hot deployment folder (`/tmp/deploy`) | `location.graph.deploy` | the deploy and undeploy entries | yes, through the gate at deploy time |

**The unit is a graph set, named after its main graph.** A hot-deployable set has exactly one main graph and zero or
more subgraphs, and the set name *is* the main graph's id — so the pack file, the record, the undeploy path and the
REST path are one string, and `graph_id` in the manifest, when present, must equal it. The main graph is served at
`POST /api/graph/{graph-id}`; the subgraphs are **private**: reached from the set's own graphs through `graph.extension`,
and 404 at the graph and OpenAPI endpoints and to another set's extension. A graph id is unique across the engine, so
a configured manifest owns its ids and one hot-deployed set owns an id — a set that carries a bundled graph's id, or an
id another hot-deployed set holds, is refused with 409 and the owner named. Reuse across sets is by reference to a set
of its own, never by containment; a composable function, by contrast, is reused by every graph that names its route.

**The entries** (behind `graph.hot.deploy`, the one switch for the three):

| Entry | Does |
|---|---|
| `POST /api/graph-set/deploy` | the `.pack` as `application/octet-stream`; an optional `X-Graph-Set-SHA256` header is the digest the field's ledger holds, and the engine refuses other bytes; the set is read strictly, staged, gated and registered all or none — a set is registered, replaced or removed as a unit, in one swap; the answer carries the set, its version, its digest, its graphs, what it replaced, and an advisory (never a refusal): the `task` routes the set names — known here, unknown, or remote through `server.url` — and the `graph.extension` targets outside the set — known, unknown, or another set's private subgraph |
| `POST /api/graph-set/undeploy/{graph-id}` | the set named by its main graph leaves the registry in one swap; its record is deleted first, then its files; a bundled graph is 404 — removing one is a rebuild |
| `GET /api/graph-set/deployed` | the deployed sets with a status per set: the folder's records, or with a [deployment store](#deployment-store) the store's |

With the switch off the entries are not served and answer 404, as any unknown path does. With the switch on and hot
deployment turned off for the run - a folder that is refused, a store that is not installed - the three answer 503 with
the reason.

A re-upload of the same set name replaces the set all or none; the same bytes again change nothing. The strict read
refuses a *malformed* package, not an altered one - bytes changed inside a string value still read as a well-formed set
and pass the gate - so send the digest: `X-Graph-Set-SHA256` is the check that the bytes are the ledger's. The folder holds,
per set, the package, one file per graph and the engine-written record `<id>.deployed.yaml`; the records are the
allowlist, so a package copied into the folder by hand is ignored with a WARN and the deploy entry is the only door at
run time, as the manifest is at startup. Every instance over the same folder converges **on demand**: a registry lookup
for a hot-deployed graph reads its set's record and reconciles the set when the record changed or is gone, a lookup for
an unknown id checks whether a record of that name exists, and a restart re-registers every recorded set — no poll, no
broadcast. Mount the folder as a persistent volume; real time is the volume's. That is the folder mode, which suits
local development and tests. **For production the recommendation is the [deployment store](#deployment-store)**, where
no instance mounts a shared volume.

**Two surfaces, both clients of the same entries.** In dev mode the Playground's **Tools → Graph set deployment** opens
the packaging panel's **Deploy** view (`help deploy`): pack and deploy the assembled set in one step or a dropped `.pack`, the package's SHA-256 computed in
the browser so the digest can go to the ledger from the same screen, an expected digest sent as the header, the
deployed sets listed with an undeploy behind a confirmation, and the switch named when the engine has it off.
For an engine without the Playground, the starter template's `scripts/deploy-graph-set.mjs` and
`scripts/undeploy-graph-set.mjs` — zero dependencies, `--engine`, `--file`, `--sha256`, `--header` for a gateway's
token, `--digest`, `--list`, `--graph`; the answer printed as the engine gives it; exit codes a pipeline can read.
With a deployment store the view names the store and has a Sync action, and the deploy script gains `--folder` and
`--sync` ([below](#deployment-store)).

**A task's provider on the node.** With no user-defined function in the engine, a hot-deployed graph that needs more
than `graph.math` and `graph.data.mapper` calls a custom composable function in a language-pack sidecar or container —
and the engine's Event-over-HTTP map is loaded once at startup, so a function it has never heard of could not be
reached without the restart this path removes. A node that consumes a `task` route (`graph.task`, `graph.suspend`,
`graph.resume`) therefore names its provider:

```
skill=graph.task
task=my.custom.function
server.url=${TARGET_UTIL_SERVER}/api/event
server.header[]=authorization: Bearer ${UTIL_TOKEN}
```

the provider named on the node wins over a local function and over the Event-over-HTTP map; a URL without a path gets
`/api/event`, and a URL with a path is used as written (an API gateway's own path reaches the target); `${...}` resolves
when the graph is registered, once per instance from its own environment; the skill's reachability check is skipped and
the provider's answer is the node's error - its 404 for a route it lacks, and 403 for a function it does not publish:
**the Event API serves public functions only, so the provider's function must be public** (a language pack's extension
publishes its functions; the engines' built-in functions and an application's `#[preload]` functions are private by
default); `for_each` calls one element at a time; the gate refuses the property on another
skill, and a URL that does not resolve to an absolute `http`/`https` URL — an unset variable leaves a path with no host.
The posture this serves: **keep user-defined functions out of the engine**, in sidecars reached through `server.url` or
the static map, so the engine's artifact stops changing when graphs do. The design rules, declared rather than enforced:
a **suspended** run resumes on the model current at resume time (a replaced set must keep its checkpoint aliases, an
undeployed set answers 404); an **asynchronous** extension that started before an undeploy finishes on the copy it took,
and a late `for_each` iteration can meet 404 and route to its handler.

### Hot deployment without a shared volume — the deployment store {#deployment-store}

Hot deployment as described above keeps the deployed sets in a folder, so every instance of the application mounts the
same one - in a cluster, a network file system. With `graph.hot.store=redis` and the `mercury-minigraph-deploy-redis` crate
linked into the application (*Rust port*: the Java engine finds its `minigraph-deploy-redis` extension on the
classpath; the design is RFC-0021 in the Java repository's register) the sets are held in Redis instead, every change is announced over Redis pub/sub, and each
instance's folder is its own working copy, which may be ephemeral. Nothing else changes: the unit, the gate, the
entries, the two surfaces and a task's provider on the node are the same.

**Which mode to use.** The folder is for local development and for tests: one engine and one folder, with nothing
else to run, which is why it is the default. **The deployment store is the recommendation for production.** It
follows the cloud-native principle that a pod's local storage is ephemeral: an instance's folder is a working copy
that it may lose, and the installation needs no network file system and no shared persistent volume.

| | The folder (`graph.hot.store=folder`, the default) | A deployment store (`graph.hot.store=redis`) |
|---|---|---|
| Recommended for | local development and tests | production |
| The durable copy | the hot folder, on a volume every instance mounts | two Redis hashes that never expire: the sets' records and their packages |
| How another instance learns of a change | at its next lookup, from the folder's record | from the event, which it confirms against the store |
| Read while a graph runs | the set's record, no more often than `graph.hot.throttle` | nothing |
| An instance that starts | re-registers every set the folder records | reads the store before it serves |
| The installation provides | a persistent volume | a Redis that persists |

**A change is committed to the store before it is served.** A deployment is staged and gated on the instance that takes
the upload, then written to the store with its event in one step, then registered; an undeployment removes the store's
record and package with its event, then unregisters. So a store that cannot be reached refuses the call and leaves
nothing behind, and no change is left unannounced. The store decides what an upload is - an `add`, an `update`, or the
bytes already deployed - and it refuses a set that holds a graph id another set owns (409), so one hot-deployed set owns
an id on every instance, also on one that has not heard of the owner yet. The refusal reads the same wherever it is
decided - by the store, or by the registry of an instance that runs the owner:
`graph id <id> is owned by set <owner> in redis graphset:{<namespace>}`.

**An instance follows the store.** The event names its operation - `add`, `update`, `delete` or `sync` - and an instance
confirms it against the store before anything moves, so an event that arrives twice, late or out of order ends in the
state the store describes. An instance subscribes until it is subscribed and reconciles whenever its subscription is
established: an instance's own reconcile loads and never removes - it loads what it lacks or runs at another version,
and it keeps a set the store holds no record of, because a deletion it missed and a store that lost the set look the
same. `delete` and `sync` are the two removals.

**The sync entry.** `POST /api/graph-set/sync` is the administrator's command, served when `graph.hot.store` names a
store: the call reaches one instance, which announces it, and a sync makes every instance equal to the store - each
loads as its own reconcile does and removes every hot-deployed set the store holds no record of. The answer is the
receiving instance's own result: what it loaded, replaced, removed and refused. **Read the list first:** with a store,
`GET /api/graph-set/deployed` answers the store's records - the same on every instance - followed by the sets this
instance alone still runs, marked `deployed on this instance only`, and that list is what a sync enforces.

**When Redis is not there:**

| Situation | What happens |
|---|---|
| A deploy, an undeploy, the list or a sync | refused, 503 with the reason, which names the configured host and port; nothing changed, and the call can be repeated |
| Redis stops while instances run | each keeps serving what it has; its subscriber tries again with a delay that doubles up to half a minute, and a reconcile follows the recovery |
| An instance starts while Redis is down | it starts and serves the graphs of its manifests |
| An unknown graph id on that instance | until an instance has read the store, an unknown graph id answers 503 and not 404 - a load balancer or a caller can try again - and 404 from then on, during a later outage too |

**Health.** The crate registers `graph.deployment.health`. It answers from the subscription's state and makes no
call to Redis, so it never waits on an outage, and it reports three conditions: an instance that is not subscribed, one
whose reconcile after the subscription has not finished, and one that differs from the store. Name it in
`optional.health.dependencies`, not the mandatory list: a Redis outage is then reported while `/health` stays 200, and
the orchestrator does not restart an instance that is still serving its graphs
([actuator guide](../actuators-and-http-client.md#graph-deployment-health)).

**The surfaces.** `scripts/deploy-graph-set.mjs --folder <dir>` deploys every `.pack` of a folder in name order, tries
all of them and exits 1 when any was refused; `--sync` posts the sync; `--list` reads the list. The Playground's Deploy
view names the store and has a Sync action behind a confirmation that shows the list. **Moving from the folder to a
store:** one upload per set through the gateway is enough, since whichever instance takes it writes the store - so
`--folder` over the certified packages, from the artifact store or from a copy of the hot folder taken before the volume
is removed, seeds the store in one run.

**Design rules, declared rather than enforced:**

1. **An instance that missed a `delete` keeps the set** until a sync or its own restart. Its reconcile cannot tell a
   deletion it missed from a store that lost the set, so it keeps the set and reports it; a sync is the remedy.
2. **A lost store instructs nothing.** A Redis that comes back empty removes no set from any instance. A sync against
   it removes every hot-deployed set from every instance, which is why the list is read first; recovery is the pipeline
   deploying the certified packages again.
3. **The window after a deploy.** With the folder, an instance that did not take the upload finds the record at its
   next request. With a store it answers 404 for a new set, or runs the previous version, until its event arrives -
   milliseconds in the ordinary case. A pipeline that deploys and at once calls the graph through a load balancer can
   meet it, and no call to the store is made on the request path to close it.
4. **This Redis is the system of record for the deployments.** It must persist, be replicated, and never evict a key
   without an expiry (an `allkeys-*` eviction policy does) - more than a cache or a store of suspended runs asks of
   the same Redis. Write access to the keys is the installation's perimeter, as write access to the volume is with
   the folder; on a Redis shared with other applications an access rule on the `graphset:` prefix is the
   installation's to set.
5. **A change published in the moment an instance's connection broke** reaches that instance at its reconnection for
   an `add` or an `update`, and at the next sync for a `delete`.
6. The rules of hot deployment above stand: a suspended run across a replace or an undeploy, and an asynchronous
   extension that started before one.

The keys - `graph.hot.store`, `graph.hot.namespace`, `graph.hot.redis.*` - are in the
[configuration reference](../configuration-reference.md).

### Declare the contract {#contract-schema}

A graph that will be called by others deserves a declared contract: an optional `schema` property on
the root node (the request) and on the end node (the response), in a closed subset of OpenAPI 3.0.
With it the engine validates every request at the root before anything runs, and
`GET /api/openapi/{graph-id}` answers an OpenAPI 3.0 document. The recipe confirms rather than types:

1. **Read what the model already says.** `describe graph` (the draft) or
   `GET /api/openapi/session/{sid}?view=contract` lists every `input.*` / `output.*` path the model
   references with the type the engine can prove and the nodes that use it (`usedBy`); after a
   dry run, `inspect input.body` and `inspect output.body` show the actual values, the only way to
   type a task's or a fetcher's result.
2. **Declare the request on the root.** Add the `schema.body` and `schema.header` lines to the root's
   properties with `update node` — the node's other properties re-sent, since `update node` replaces
   the definition:
   ```
   update node root
   with type Root
   with properties
   name={graph-id}
   purpose={one line}
   schema.body.type=object
   schema.body.required[]=amount
   schema.body.properties.amount.type=number
   schema.body.properties.amount.minimum=0
   schema.body.properties.currency.type=string
   schema.body.properties.currency.enum[]=USD
   schema.body.properties.currency.enum[]=EUR
   schema.header.required[]=X-Tenant
   schema.header.properties.X-Tenant.type=string
   ```
   Strict JSON types: a numeric string is not a number, and money is `type: string` with a `pattern`.
   The vocabulary is closed — an unknown keyword, a keyword that does not apply to the type or a
   malformed value is refused by the pre-run check and by the gate, naming the location
   (`node root - schema.body.properties.amount: unknown keyword 'min' - ...`).
3. **Dry-run the refusal and the pass.** `instantiate graph`, then `run` with no input: the console
   prints `Graph traversal aborted: Input validation failed - input.body.amount: required; ... (node
   root)`. Upload a body and the headers that satisfy the contract and `run` again: `Input validated
   by graph.schema.validator in N ms`, then the walk. A dry run validates exactly as a deployed run
   does.
4. **Describe the response on the end node** the same way (`schema.body`, `schema.header`); it is
   documentary and shapes the document's `200` response.
5. **Check and download.** `describe graph` now prints the types with `[declared]` where only the
   declaration knows a path, a `Declared schema:` line, and the document's URL; the contract view's
   `issues[]` names a declared path the model never reads or a read path the declaration lacks (a
   WARN at deploy, never a refusal). `GET /api/openapi/session/{sid}` saves the draft's document;
   after the deploy, `GET /api/openapi/{graph-id}` is the one to hand to a consumer or to paste into
   Swagger UI's explore bar.

A human does the same in the Playground's **Graph schema** panel (Tools menu), which fills the rows
from the same discovery and the last run and saves through the same `update node`. The whole lane -
the vocabulary, the gate messages, the 400 shape, the handler path and the API-playground round
trip - is [the graph contract](graph-contract.md).

## Worked example {#example}

Building the hello-world graph via the **synchronous** `/sync` endpoint, one command per request.
Each call returns `{ok, id, command, output}` plus `error`/`result` when non-null — check `ok` and
self-correct on failure:

```bash
SID="ws-384729-17"   # from the WebSocket welcome frame

curl -sS -X POST "http://{host}/api/companion/${SID}/sync" -H 'Content-Type: text/plain' \
  --data-binary $'create node root\nwith type Root\nwith properties\npurpose=demo'
# → {"ok":true,"id":"ws-384729-17","command":"create node root...","output":["> create node root...","node root created"]}
#   (no "error"/"result" keys on success — null fields are omitted)

curl -sS -X POST "http://{host}/api/companion/${SID}/sync" -H 'Content-Type: text/plain' \
  --data-binary $'create node end\nwith type End\nwith properties\nskill=graph.data.mapper\nmapping[]=text(hello world) -> output.body'

curl -sS -X POST "http://{host}/api/companion/${SID}/sync" -H 'Content-Type: text/plain' \
  --data-binary 'connect root to end with done'

curl -sS -X POST "http://{host}/api/companion/${SID}/sync" -H 'Content-Type: text/plain' \
  --data-binary 'instantiate graph'

curl -sS -X POST "http://{host}/api/companion/${SID}/sync" -H 'Content-Type: text/plain' \
  --data-binary 'run'
# → {"ok":true,...,"result":[{"output":{"body":"hello world"}}]}   # the run outcome, in-band
```

Because each response carries `ok`/`error`/`result`, an agent verifies and corrects **itself** — no
need to relay the WebSocket console. The same lines are still teed to the human's console, so a
watcher (and any `session subscribe`d session) follows along live.

## Scaffolding a project from the template {#scaffolding}

**Start from `templates/starter-graph`.** It is the copy-out starter for Layer 3 and it already
ships the whole `playground-enabled` surface below — the dev-mode endpoints, `app.env: dev`, the
home page route, and the AI companion broker — so a fresh project can be co-authored with an AI
agent from the first run. Copy the directory, rename the ids, replace the graph model, and you are
done; the manifest and route list here are then a **checklist for what you must not delete**, not
a trimming exercise.

If you instead derive from the fuller `examples/minigraph-playground` (which additionally
demonstrates LLM streaming and Event-over-HTTP), trim — **against this manifest, not against your
build passing** (`cargo test` and `curl` both stay green with Playground UI routes missing; only
the browser notices).

**Boilerplate manifest** — what a derived project keeps:

| File | Role | Trim? |
|---|---|---|
| `Cargo.toml` | Build; set your own package name | keep (edit ids) |
| `resources/application.yml` | App name, `rest.server.port`, `app.env: dev` for the Playground | keep (edit values) |
| `resources/rest.yaml` | REST routes | keep — trim **by profile, below** |
| `resources/graphs.yaml` | The CompileGraph deployment gate — list every graph id you serve (or the `sets` you deploy), and point `location:` at your own models | replace with yours |
| `resources/flows.yaml` + `resources/flows/graph-executor.yml` | Binds `POST /api/graph/{graph_id}` to the graph executor — the standard exposure flow | keep |
| `resources/flows/flow-11.yml` and its `flows.yaml` entry (the example only) | Tutorial 11's echo flow, the `graph.extension` target | drop unless used |
| Your `resources/graph/*.json` models | Deployed graph models | yours |
| `src/main.rs` | App entry point | keep (adapt) |
| `scripts/` (the AI companion broker + README) | Lets an AI agent **host** the Playground session — keep-alive, auto-reconnect, control API (see [the broker](#hosting)); the example points to the template's copy, so a project derived from the example copies `templates/starter-graph/scripts/` | keep |

(The template and the example carry the flows, as the Java ones do. The engine ships the same
`graph-executor` flow as its default, so the pair is not what makes graphs servable — it is
there so the configuration is visible in your project. An application's own `resources` win
over the engine's, so an edit to your copy is the one that takes effect.)

**`rest.yaml` — two named profiles.** The example's route list mixes three kinds of routes;
know which bar you are building to:

- **Example-specific (always safe to drop):** `mock.mdm.profile`, `mock.account.details` —
  they belong to the support-triage demo, not the platform.
- **Profile `headless-minimal`** — enough for CI, `curl`, and an agent-driven dry-run over
  `/sync`; the Playground **UI will not work**.
- **Profile `playground-enabled`** — headless-minimal **plus** the UI plumbing every example
  ships. If a human will ever open the Playground against your app — and in the
  [hosting topology](#hosting) they will — build to this profile.

**Copy-paste boilerplate** — the full `playground-enabled` route set; deleting the routes marked
`[playground-enabled]` leaves `headless-minimal`:

```yaml
rest:
  # ── headless-minimal ──────────────────────────────────────────────────────
  # Execute a deployed graph: POST /api/graph/{graph-id}
  - service: 'http.flow.adapter'
    methods: ['POST', 'GET']
    url: '/api/graph/{graph_id}'
    flow: 'graph-executor'
    timeout: 30s
    tracing: true

  # THE companion endpoint — an AI agent's build/edit channel (outcome in-band)
  - service: 'post.companion.command.sync'
    methods: ['POST']
    url: '/api/companion/{id}/sync'
    timeout: 40s
    tracing: true

  # Read the live session's graph model as JSON
  - service: 'get.live.graph'
    methods: ['GET']
    url: '/api/graph/session/{id}'
    timeout: 30s
    tracing: true

  # ── [playground-enabled] UI plumbing — required when a human opens the UI ─
  # The web application's entry page, also reached at "/": the same page in every environment
  - service: 'get.index.html'
    methods: ['GET']
    url: '/index.html'
    timeout: 10s

  # The route of a view returns the entry page too, so that a reload on the view opens it again
  - service: 'get.index.html'
    methods: ['GET']
    url: '/json-path'
    timeout: 10s

  # What the application is: the page shows the Playground when this reports dev mode.
  # Without this entry the page shows its home view, in dev mode too.
  - service: 'get.ui.config'
    methods: ['GET']
    url: '/api/ui/config'
    timeout: 10s

  # The Graph tab's model fetch after `describe graph` / `export graph`
  - service: 'show.graph.model'
    methods: ['GET']
    url: '/api/graph/model/{graph_id}/{sequence}'
    timeout: 30s
    tracing: true

  # Backs the console `upload` command: opens a UI dialog where the human
  # operator pastes a JSON string (the JSON-Path payload editor handshake)
  - service: 'upload.json.content'
    methods: ['POST']
    url: '/api/json/content/{id}'
    timeout: 30s
    tracing: true

  # Backs the console `upload mock data` command (mock-input upload dialog)
  - service: 'upload.mock.content'
    methods: ['POST']
    url: '/api/mock/{id}'
    timeout: 30s
    tracing: true

  # The OpenAPI 3.0 document of a deployed graph (RFC-0007): a YAML attachment, ?format=json,
  # ?view=contract for the derived contract; the second entry documents a session's draft
  - service: 'get.graph.openapi'
    methods: ['GET']
    url: '/api/openapi/{graph_id}'
    timeout: 30s
    tracing: true

  - service: 'get.graph.openapi'
    methods: ['GET']
    url: '/api/openapi/session/{sessionId}'
    timeout: 30s
    tracing: true

  # The UI's state-machine inspector
  - service: 'inspect.state.machine'
    methods: ['GET']
    url: '/api/inspect/{id}/{key}'
    timeout: 30s
    tracing: true
```

When in doubt, diff your trimmed `rest.yaml` against the example's.

## See also {#see-also}

- [MiniGraph command grammar](command-reference.md) + [`minigraph-commands.json`](minigraph-commands.json) — the source of truth.
- [Built-in skills reference](skills-reference.md) — per-skill properties and examples.
- [The graph contract](graph-contract.md) — the `schema` declaration, validation at the root, the OpenAPI document on demand and the Schema panel.
