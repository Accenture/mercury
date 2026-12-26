# minigraph-playground — the active knowledge graph (layer 3) workbench

The **MiniGraph Playground**: a browser workbench for building, running and
inspecting graphs whose nodes carry executable skills — traversing the graph
*is* running the application. Layer 3 (`knowledge-graph`) riding layer 2
(`event-script`) on layer 1 (`platform-core`).

Linking the `knowledge-graph` crate self-registers the whole engine through the
annotation inventory: the graph runtime + core skills (`#[preload]`), the
graph/flow compilers (`#[before_application]`), and — because this app runs with
`app.env=dev` — the dev-gated `PlaygroundLoader`, which registers the command
service, the websocket UI (`/ws/graph`, `/ws/json`) and the companion REST
endpoints. `main()` is still one line.

The React webapp is single-sourced in the Java repo (`mercury-composable`,
`system/minigraph-playground-engine/webapp/`): `npm run release:rust` there deploys
its compiled bundle and the help pages into `crates/knowledge-graph/resources/`,
where they travel with the engine crate, and REST automation serves the bundle as
static content at `/`.

## Run it

```bash
cargo run -p minigraph-playground
# then open http://127.0.0.1:8085/ in a browser
```

The startup log shows the layered boot: the graph/flow compilers → preloaded
skills → `Playground loaded (app.env=dev)` → REST automation on port **8085**.

## Test drive

**In the browser** — open `http://127.0.0.1:8085/`. Build a graph on the canvas,
run it, and inspect the state machine; the workbench talks to the engine over
`/ws/graph`.

**The websocket command grammar** (what the canvas drives) — any WebSocket
client works; the session's `.out` stream echoes results:

```text
connect  ws://127.0.0.1:8085/ws/graph/playground
< session ws-100001-1 started
          Companion endpoint: /api/companion/ws-100001-1
> create node root
< node root created
> help connect
< Connect two nodes together …          (served from the engine's help/*.md)
```

**The AI-companion REST hop** — an agent POSTs a text command to the session and
the output streams to that session's WebSocket console (the field use case):

```bash
curl -X POST 'http://127.0.0.1:8085/api/companion/ws-100001-1' \
     -H 'content-type: text/plain' -d 'list nodes'
# {"status":"accepted","type":"companion", …}   ← output streams to the WS console
```

**Deploy-and-run a graph over HTTP** — a graph exported from the Playground runs
through the `graph-executor` flow:

```bash
curl -X POST 'http://127.0.0.1:8085/api/graph/{graph-id}' -H 'content-type: application/json' -d '{...}'
```

All fourteen tutorials and `support-triage` are deployed in this app (`resources/graphs.yaml`): tutorial 1 and
`support-triage` as loose graphs, tutorials 2 to 14 as the graph set `tutorials`. Tutorial 13,
for one, fetches a profile from the app's own dev mock endpoint:

```bash
curl -X POST 'http://127.0.0.1:8085/api/graph/tutorial-13' -H 'content-type: application/json' -d '{"person_id": 100}'
```

**Production note** — the Playground is dev-only. Set `app.env` to anything but
`dev` and the workbench (command service, websocket UI, companion endpoints)
does not register; deployed graphs still run through `POST /api/graph/{graph-id}`.

## AI-token streaming and the support-triage graph (experiment E0)

Two pieces of the agent-orchestration experiment ride in this Playground, both reaching an AI node
that is a plain function on a polyglot wrapper host — the engine stays LLM-free:

- **`support-triage`** (`resources/graph/support-triage.json`): bounded-agency triage — the
  `llm.chat` node classifies a request into an enumerated category and the *graph* decides the
  route. `POST /api/graph/support-triage` with `{"text": "..."}`.
- **`POST /api/llm/stream`**: the `llm.stream.relay` function forwards its reply lane into the
  event-over-http mapped `llm.stream` node, and the model's real token batches re-render
  progressively out this application's edge as SSE.

Both routes live on the LLM helper app — `resources/event-over-http.yaml` points them at the Node.js
helper (mercury-nodejs `extensions/llm-helper`, port 8087) by default; `-Dllm.peer.port=8086` selects the
Python helper (mercury-python `extensions/llm-helper`). Start one with `ANTHROPIC_API_KEY` exported in its
environment, then:

```bash
curl -N -H 'accept: text/event-stream' -H 'content-type: application/json' \
  -d '{"prompt":"Write two sentences about event-driven design","params":{"max_tokens":2000}}' \
  http://127.0.0.1:8085/api/llm/stream
```

The helper's default model is Claude Opus 5.5. It thinks before it answers, and its thinking tokens count against
`max_tokens`, so give a call a generous budget: this example and the `support-triage` graph ask for 2000, the helper's
own default is 16000, and a budget of a few hundred can end with no text, which the helper reports as
`422 LLM reply is empty`. For a smoother token trickle than Opus's bursts, start the helper with
`-Dllm.model=claude-haiku-4-5` (see its README).

Without a mapped peer the relay answers a 503 that names the missing configuration. With
`otel.forwarding=true` on the engine and the wrapper host, one distributed trace spans the edge,
the relay and the AI node (see the OpenTelemetry certification report).

## The AI demo graphs: an agent loop, a question for a person, an MCP server's tool, the built-in tools

Beside `support-triage`, this example ships the agent graphs of the Java Playground, compiled unchanged by this engine:
`order-assistant` (an agent loop on `llm.run` whose one write, a refund, waits for a supervisor through suspend and
resume on Redis), `plan-assistant` (a question for the owner through the ask row - the model drafts the plans and asks
which to follow), `diagram-assistant` (the loop's one tool reaches a Mermaid MCP server through `diagram.render`, a
function of this example in front of the pack's MCP binding, with the rendered image stored out of band) and the three
graphs on the built-in agent tools of ADR-0036 - `site-notes` (a crawl of a documentation section, then a supervised write
of the notes into the pack's workspace), `document-ingest` (a document of the synthetic corpus in `corpus/` extracted into
the agent's knowledge graph by a node that declares `mode: auto`) and `document-query` (the graph read, the sources cited).
`order-assistant` and `plan-assistant` tell a person about the wait through `person.ask` before they suspend (RFC-0014),
and the advice carries the resume link. The example's own tool functions are `src/order_book.rs` and `src/diagram.rs`; the
loop comes from the `agent-loop` extension crate this example links. `resources/graph/README.md` has the setup and the
protocols; the token-free end-to-end test is `tests/agent_graphs.rs`
(`cargo test -p minigraph-playground --test agent_graphs`), with a scripted model, stand-ins for the tool routes, the
Mermaid binding and `person.ask`, and the RESP2 Redis double of `tests/common/`. `tests/ask_person_unreachable.rs` runs
the two graphs that ask a person with `person.ask` mapped to a peer that is not running. Three more graphs -
`contract-review`, `order-assistant-next` and `plan-assistant-next` - ask a person on a Kafka topic, the hold path of
ADR-0043 in the Java repository's ledger; they stand beside the shipped ones until the earlier hold path is retired,
and `tests/ask_protocol_graphs.rs` runs them with a recorder in the broker's place. They were driven live on this
engine on 2026-12-25 (the Java repository's `docs/test-reports/ask-person-protocol-live-drive.md`).

The peers are the language packs' extensions, reached through `resources/event-over-http.yaml`: the LLM helper (8087
Node.js, 8086 Python), the MCP binding (8089 Node.js, 8088 Python), the agent tools (8090 Node.js, 8089 Python) and ask a
person (8091 in both packs, `-Dask.peer.port`). The `-D` arguments after `--` select them, for example the Python pack for
the first three:

```bash
cargo run -p minigraph-playground -- -Dllm.peer.port=8086 -Dmcp.peer.port=8088 -Dtools.peer.port=8089
```

Without the Playground a run is one request, `POST /api/graph/<graph>`, or `POST /api/stream/graph/<graph>` with
`accept: text/event-stream` to watch the loop's events before the result.

## The Inbox page

The web application's second module is the page of the ask-a-person protocol's Inbox dashboard: the questions that
`contract-review`, `order-assistant-next` and `plan-assistant-next` ask, their answers and their comments. The
dashboard runs in a language pack (`extensions/inbox-dashboard` of mercury-python or mercury-nodejs, port 8093), and
this application relays the page's calls to it. The page is off by default:

1. Start the dashboard beside the broker, as its README says, for example
   `KAFKA_BOOTSTRAP_SERVERS=127.0.0.1:9092 mercury-serve extensions/inbox-dashboard/inbox_dashboard.py`.
2. Start this application with `-Dinbox.ui.enabled=true` after `--`, and with what the graphs of the hold path need
   (`resources/graph/README.md`).
3. Open `http://127.0.0.1:8085/inbox`. In dev mode the Playground's Tools menu lists the Inbox as well; with another
   `app.env` the home view does.

`resources/rest.yaml` binds each call under `/api/inbox/` to the relay - the dashboard's function behind `relay.` -
and `resources/event-over-http.yaml` maps the dashboard's eight routes; `-Dinbox.peer.host` and `-Dinbox.peer.port`
select another dashboard. The dashboard decides who is at the page, and the relay passes each request as it came. The
page has no sign-in of its own yet, so it works with a dashboard that runs with `inbox.auth=none`, where it sends the
name that a person types (RFC-0024 in the Java repository's register). `crates/knowledge-graph/tests/inbox_relay.rs`
runs the relay through the HTTP edge on stand-ins for the dashboard.

## Where things live

| File | Role |
|---|---|
| `src/main.rs` | the one-line main; links the engine's, the state store's and the agent loop's inventories |
| `src/lib.rs`, `src/order_book.rs`, `src/diagram.rs` | the example's own functions: the streaming relay, the order book's three tools, `diagram.render` |
| `resources/application.yml` | app name, `app.env=dev`, port, temp folder |
| `resources/rest.yaml` | the Playground/companion endpoint bindings |
| `resources/graphs.yaml` | the deployment manifest: `tutorial-1`, `support-triage`, the six agent graphs and the set `tutorials` (compiled or 404); the set unpacks into `/tmp/unpack` |
| `resources/event-over-http.yaml` | the peer map: `llm.chat`, `llm.stream`, `mermaid.render`, the twelve built-in tool routes and `person.ask` on the language packs |
| `resources/flows.yaml` | the flows this app deploys: `graph-executor` and `flow-11` |
| `resources/flows/graph-executor.yml` | the standard exposure flow behind `POST /api/graph/{graph-id}` |
| `resources/flows/flow-11.yml` | the echo flow that tutorial 11's `graph.extension` node calls (`flow://flow-11`) |
| `resources/graph/support-triage.json` | the E0 triage graph; tutorial 1's model travels with the engine crate |
| `resources/graph/order-assistant.json`, `plan-assistant.json`, `diagram-assistant.json`, `site-notes.json`, `document-ingest.json`, `document-query.json` | the agent demo graphs, the Java example's models unchanged (`resources/graph/README.md`) |
| `resources/mcp/mermaid-servers.yml` | a copy of the MCP binding's server entry for the Mermaid server behind `mermaid.render` |
| `corpus/` | the synthetic corpus of the document graphs: two agreements and two policies of fictional companies |
| `tests/agent_graphs.rs`, `tests/common/` | the token-free end-to-end test of the six agent graphs; the scripted model, the stand-ins for the tools and for `person.ask`, and the RESP2 Redis double |
| `tests/ask_person_unreachable.rs` | `order-assistant` and `plan-assistant` with `person.ask` mapped to a peer that is not running: the hold stands and the decided run ends with its answer |
| `resources/graph/contract-review.json`, `order-assistant-next.json`, `plan-assistant-next.json` | the three graphs on the hold path of ADR-0043 in the Java repository's ledger, the Java example's models unchanged: a question on a topic with a signed resume link, through the `ask-person` extension crate (`resources/graph/README.md`) |
| `tests/ask_protocol_graphs.rs`, `tests/common/ask_publisher.rs` | the token-free end-to-end test of those three graphs; the stand-in for the publisher, with the scripted model and the Redis double |
| `resources/graph/tutorials.pack` | the graph set `tutorials` (version 1.0): tutorials 2 to 14, packed by the graph packager |
| `../../crates/knowledge-graph/resources/public/` | the served bundle, deployed from the Java repo's webapp (`npm run release:rust`) |
| `../../crates/knowledge-graph/resources/help/` | the `describe`/help markdown, mirrored from the Java repo by the same command |
