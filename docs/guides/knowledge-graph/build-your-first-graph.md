# Build Your First Graph

A hands-on walkthrough: build a tiny service that returns a message, enhance it to echo its
input, then deploy it and call it over REST — **no application code, only a graph model**.
You will use the MiniGraph Playground and one skill, `graph.data.mapper`, in about ten
minutes. New to the idea? Read [Knowledge Graph as Application](index.md) first.

## Open the Playground

```bash
cargo run -p minigraph-playground
```

Open <http://127.0.0.1:8085> in a browser. The **console** on the left is where you type
commands (Enter sends; paste a multi-line block, or use Shift+Enter for new lines); the
**Graph** tab on the right renders the model live as you build it. The console's
welcome message shows your session id — you will meet it again in
[Playground & AI Companion](playground-and-companion.md).

!!! note "Rust port"
    The shipped `minigraph-playground` example runs on port **8085**, as the Java guide's
    examples do. Like the Java original, the Playground is dev-only — it registers only
    when `app.env=dev`.

## Step 1 — a root and an end

Every graph has a **root** (entry) and an **end** (exit) — those names are reserved. Create
the root first, entering the whole block as one command:

```
create node root
with type Root
with properties
purpose=My first graph
```

```
> create node root...
Graph with 1 node described in /api/graph/model/ws-100001-1/165-1
```

A single node named `root` appears in the Graph tab. Now create the end node and give it a
**skill** — `graph.data.mapper` — so it actually does something. The `mapping[]` entry copies
the constant `hello world` into `output.body`, the response payload (the `[]` suffix means
`mapping` is a list; each `mapping[]=` line appends one entry):

```
create node end
with type End
with properties
skill=graph.data.mapper
mapping[]=text(hello world) -> output.body
```

Connect them so traversal can flow root → end (the label, here `done`, names the
connection):

```
connect root to end with done
```

```
> connect root to end with done
node root connected to end
Graph with 2 nodes described in /api/graph/model/ws-100001-1/551-3
```

## Step 2 — instantiate and run

A graph *model* doesn't run directly — `instantiate graph` creates a runnable instance from
it, and `run` traverses that instance:

```
instantiate graph
```

```
run
```

```
> instantiate graph
Graph instance created. Loaded 0 mock entries, model.ttl = 30000 ms
> run
Walk to root
Walk to end
Executed end with skill graph.data.mapper in 1.7 ms
{
  "output": {
    "body": "hello world"
  }
}
Graph traversal completed in 9 ms
```

That is a complete, working active knowledge graph: a root, an active node carrying a skill,
and an end — behavior expressed entirely as a model.

## Step 3 — inspect the state machine

After a run, `inspect` reads any value from the instance's state machine — a whole namespace
or a composite key:

```
inspect output
inspect output.body
```

The console prints the value stored at that key. `inspect` works on everything the run
touched — `input.*`, `model.*`, a node's properties, or a skill's `{node}.result` — which
makes it the primary debugging tool as graphs grow. See the
[namespaces](command-reference.md#namespaces) for the full addressing scheme.

## Step 4 — make it echo the input

A real service reacts to input. `update node` has the same shape as `create node` and
replaces the node's definition — map the *request* body to the *response* body instead of a
constant:

```
update node end
with type End
with properties
skill=graph.data.mapper
mapping[]=input.body -> output.body
```

This time, **dry-run** with mock input: `instantiate graph` accepts seed lines, here placing
the constant `it works` into `input.body.message`:

```
instantiate graph
text(it works) -> input.body.message
```

```
run
```

```
> instantiate graph
Graph instance created. Loaded 1 mock entry, model.ttl = 30000 ms
> run
Walk to root
Walk to end
Executed end with skill graph.data.mapper in 0.4 ms
{
  "output": {
    "body": {
      "message": "it works"
    }
  }
}
Graph traversal completed in 2 ms
```

A dry run needs no live dependencies — it is how you validate a model before deploying it.

## Step 5 — export the model

Export the graph to JSON so it can be deployed. The engine writes it to the temp graph
location and stamps the graph's name onto the root node (this prevents accidentally
overwriting a different model later):

```
export graph as my-first-graph
```

```
> export graph as my-first-graph
Graph exported to /tmp/graph/my-first-graph.json
Described in /api/graph/model/my-first-graph/436-4
```

Export does not check connectivity — nor does the CompileGraph deployment gate (it
re-validates structure, mapping syntax, and the root/end rules, not orphans) — but the
authoring convention is **no node left unconnected** (wire configuration nodes under an
island; see [the invariants](command-reference.md#invariants)).

## Step 6 — deploy it and call it over REST

Deployment is a file copy plus a manifest entry. The relevant configuration keys:

```yaml
# temp working location (must be file:/ — read/write)
location.graph.temp: file:/tmp/graph
# the graph manifest - the quality gate and the only door to deployed execution
graph.model.automation: classpath:/graphs.yaml
```

Copy the model into the deployed-graph folder **and list its ID in the manifest**
(`graphs.yaml`), then restart the app.

> **Export before you restart.** Restarting ends every Playground session, and the working
> graph lives in the session — anything not exported with `export graph as {name}` is lost.
> The export in the previous step is what makes this restart safe.


```bash
cp /tmp/graph/my-first-graph.json resources/graph/
```

```yaml
graphs:
  - 'my-first-graph'

location: 'classpath:/graph'
```

Like `flows.yaml`, the manifest carries the location of its own models: the optional
`location` entry points at the deployed-graph folder (`file:/` or `classpath:/` — it is
read-only) and defaults to `classpath:/graph`, so most projects can omit it.

**Rapid prototyping — deploy without a rebuild.** The manifest is an ordinary property, so a `-D`
runtime override (a program argument in the Rust port) sets it for one run, and `location` accepts a
`file:/` folder. Stage the export in a folder with its own manifest and restart with the override —
the project itself is untouched:

```bash
mkdir -p /tmp/graph/deploy && cp /tmp/graph/my-first-graph.json /tmp/graph/deploy/
printf "graphs:\n  - 'my-first-graph'\nlocation: 'file:/tmp/graph/deploy'\n" > /tmp/graph/deploy/graphs.yaml
cargo run -p minigraph-playground -- -Dgraph.model.automation='classpath:/graphs.yaml, file:/tmp/graph/deploy/graphs.yaml'
```

Since 4.12.19 the property takes a comma-separated list of manifests, each with its own `location`,
so the bundled graphs stay deployed beside the prototype; when both list the same id the later
manifest wins. Only listed ids are executable, and a deployment through a manifest is still a restart —
`CompileGraph` runs once at startup. The full recipe, with the log lines to verify and the session choreography for
a hosted Playground, is in the [AI agent guide](ai-agent-guide.md#deploy-without-rebuild).

**Hot deployment — no restart at all.** A certified graph set can also be deployed to the *running* engine: turn on
`graph.hot.deploy`, pack the graph into a set named after it, and post it to `POST /api/graph-set/deploy` — from the
Playground's Deploy view in dev mode, or with the starter template's `scripts/deploy-graph-set.mjs`. The set registers
through the same gate, all or none, and `POST /api/graph-set/undeploy/{graph-id}` removes it by name. The rules and the
entries are in the [AI agent guide](ai-agent-guide.md#hot-deploy) and the [configuration reference](../configuration-reference.md).
The folder is for local development and for tests. In production the recommendation is to hold the deployed sets
in Redis, so that no instance mounts a shared volume ([the deployment store](ai-agent-guide.md#deployment-store)).

**Packaged sets.** Graphs that belong together can travel as one file: the graph packager, or the
Playground's **Graph set packaging** panel, packs them into `<set>.pack` — checked by the same gate as
they are packed — and the manifest deploys the set all or none through `sets` and an `unpack` folder.
See the [canonical package format](../canonical-package-format.md#graph-sets) and the
[configuration reference](../configuration-reference.md).

At startup, `CompileGraph` validates every manifest graph once — structure, the root node's
`purpose`, data-mapping syntax, and the suspend/resume contract — and only graphs that pass
become executable. A graph that fails the gate, or is not listed, answers **HTTP-404** as if
it does not exist, exactly like an invalid flow under `CompileFlows`. The startup log tells
you why a graph was rejected (`Rejected graph <id> - <reason>`).

A deployed graph is reachable at the generic endpoint `POST /api/graph/{graph-id}`, where the
id is the name you exported:

```bash
curl -X POST http://127.0.0.1:8085/api/graph/my-first-graph \
  -H "Content-Type: application/json" \
  -d '{"message": "it is a wonderful day"}'
```

```json
{"message": "it is a wonderful day"}
```

The graph is not invoked directly — an Event Script flow (`graph-executor`) wraps it, which
is how it gets a REST endpoint without coupling execution to the protocol. You can see the
whole chain in the application's telemetry log; [Composing the Layers](composing-the-layers.md#exposure)
walks through the wiring.

## Where to go next

**The fourteen in-app tutorials.** The Playground ships a complete, progressive course —
type `help tutorial 1` through `help tutorial 14` in the console. They take you from the
hello-world graph you just built (tutorial 1) and deployment (2), through data dictionaries,
providers, and the API fetcher (3), decisions with `graph.math` (4), parallel processing
with a join barrier (5), iterative fetching with `for_each` (6), data mapping in depth (7),
JSON-Path retrieval (8), reusable modules (9), graph extension (10), flow extension (11),
and custom error handling (12), to invoking a composable function with `graph.task` (13)
and a workflow that suspends at human checkpoints (14).

**Discovery.** Every tutorial also ships as a deployed graph model, so `list graphs` shows
them alongside your own — each with its root node's `purpose`, so the listing reads as living
documentation:

```
> list graphs
Deployed graph models - extension={graph-id} targets:
my-first-graph - My first graph
tutorial-1 - Tutorial one to return a 'hello world' message
...
Total 14 graph models
```

**The reference material.** `help {command}` prints the shipped help for every command used
here (`help create`, `help connect`, `help instantiate`, `help run`, `help export`), and the
[command grammar](command-reference.md) states the full language precisely. When you want an
AI agent to build the next graph *for* you, hand it the
[AI agent guide](ai-agent-guide.md) — and read
[Playground & AI Companion](playground-and-companion.md) to see how you both work on the same
live model.

---

*Adapted from the mercury-composable guide `knowledge-graph/build-your-first-graph.md`; behavior verified against this repository's engine-verified AI documentation.*
