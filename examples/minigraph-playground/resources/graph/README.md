# The graph models of the Playground example

`tutorial-1` travels with the engine crate; tutorials 2 to 14 are the graph set `resources/graph/tutorials.pack`; the
JSON models in this folder are the AI demo graphs, the same models the Java example ships
(`examples/minigraph-playground` of mercury-composable), compiled unchanged by this engine.

## The AI demo graphs

All of them reach the LLM helper app of a language pack (mercury-nodejs on port 8087, or mercury-python on port 8086)
through the declarative Event-over-HTTP map in `event-over-http.yaml`, so the engine holds no credential and no
provider SDK. Run one helper with `ANTHROPIC_API_KEY` in its environment (its README has the command), then start this
application: `cargo run -p minigraph-playground` from this example's folder, with `-Dllm.peer.port=8086` after `--` for
the Python helper. In the test scope the same route names resolve to a scripted model (`tests/common/agent_doubles.rs`),
so the graphs are tested without tokens (`cargo test -p minigraph-playground --test agent_graphs`).

### `support-triage` - one AI node, the graph decides

The model classifies a request into an enumerated category (`llm.chat` through `graph.task`), and the graph routes on
the verdict. The AI agent orchestration concept's experiment E0.

### `order-assistant` - an agent loop with a supervised write

A customer-support assistant built on the agent loop of RFC-0011 (`llm.run`, the `extensions/agent-loop` crate):

- **The tool catalog is graph data.** The `order-tools` node under the island holds three rows, each mapping an API-safe
  name to a composable route: `order_lookup` (`demo.order.lookup`), `shipment_status` (`demo.shipment.status`) and
  `issue_refund` (`demo.refund.issue`, marked `write: true`). The three functions live in `src/order_book.rs` and read an
  in-memory order book: ORD-1001 was delivered, ORD-1002 and ORD-1004 were lost by the carrier, ORD-1003 is in transit.
  The model sees the descriptions written on the graph, never the routes.
- **The loop node `assist`** sends each model turn to `llm.chat` and each tool call to its route, in the default `write`
  mode: a marked write waits for a person. It carries `progress=Investigating the order`, so a watched run gets the
  loop's events (`run.start`, `turn.start`, `tool.start`, `tool.end`, `turn.end`, `approval.wait`, `run.end`).
- **The graph decides on the status.** `done` goes to `respond` (the answer, the call log, the usage and the model);
  `approval` goes to `notify`, then to the `advise` checkpoint, which stages the waiting calls with their arguments and
  pauses the run with `graph.suspend` on the Redis state store (`v1.redis.persist.model`, the `minigraph-state-redis`
  crate); a refusal or a cap goes to `stopped` (HTTP 422).
- **A person is told (RFC-0014).** `notify` calls `person.ask`, a function of a language pack's `extensions/ask-person`
  (port 8091 in both packs), with the graph's name and description, the correlation id, the turn, the waiting calls and
  the suspension's `ttl`; the function issues a signed ticket, builds the resume link and sends one message event to the
  installation's channels - the agent-question app, a chat, mail - and the graph knows no channel. The advice to the
  caller carries the `link`, `expires_at` and what was `delivered`; a pack that is down never fails the hold
  (`notify-failed`: the advice shows the waiting calls without a link, and `notify_error` says why). Only a fresh
  approval notifies; a re-advice re-stages the advice and never re-delivers. After the decision, `acknowledge` sends an
  advice before the loop reruns, and `report-answer` or `report-stop` sends the outcome - notifications with nothing to
  decide. The resume node's fresh path has a `gate`: a request with decisions, or with a turn, and nothing waiting is
  answered `nothing-waiting` with HTTP 410 and never starts a conversation.
- **A resumed run lands on `decide`.** A request without decisions, or for another turn than the one that waits,
  re-advises and pauses again. A request with the decisions for this turn resets the loop node and runs it again with the
  conversation, the turn and the approval block kept in the model - the loop runs the calls it showed, never calls taken
  from the request. A decision the loop refuses (an unknown call id, a call decided twice) raises a 400 that the `failed`
  handler and `triage-failure` turn back into an advice, so the transaction is not lost.

The protocol, with one correlation id per transaction (Redis must be running - a container on port 6379, or
`redis.host`/`redis.port` overrides):

```bash
# 1. the question - the model checks the order and the shipment, then asks for the refund: the write waits
curl -s -X POST http://127.0.0.1:8085/api/graph/order-assistant \
  -H 'content-type: application/json' -H 'x-correlation-id: order-1002-case' \
  -d '{"question": "My order ORD-1002 never arrived. Can you help?"}'
```

```json
{"type": "approval", "turn": 2, "run": "fresh",
 "calls": [{"id": "toolu_01...", "name": "issue_refund", "route": "demo.refund.issue", "wait": true,
            "input": {"order_id": "ORD-1002", "amount": 174.0, "reason": "Shipment lost in transit"}}],
 "answered": [{"name": "order_lookup", "status": "ok"}, {"name": "shipment_status", "status": "ok"}],
 "link": "http://127.0.0.1:8091/ask/v1.eyJj...", "expires_at": "2026-11-21T09:12:04.118Z",
 "delivered": [{"route": "agent.question.inbox", "ok": true, "status": 200}],
 "message": "A tool call waits for a supervisor's decision. ...", "cid": "order-1002-case"}
```

The person's channels got the same wait with the same link; opening the link shows it in a browser, and the submit sends
the decision below through the pack's reply endpoint. A decision that arrives after the suspension expired, or a second
decision for a case already decided, is answered `{"type": "nothing-waiting"}` with HTTP 410 - as is the reply page's
re-advice of a dead wait, since it carries the turn.

```bash
# 2. the supervisor decides - the same correlation id, the advised turn, one decision per waiting call
curl -s -X POST http://127.0.0.1:8085/api/graph/order-assistant \
  -H 'content-type: application/json' -H 'x-correlation-id: order-1002-case' \
  -d '{"turn": 2, "decisions": [{"id": "toolu_01...", "approved": true, "note": "Carrier confirmed the loss"}]}'
```

`"approved": false` with a note sends the note back to the model as the call's error, and the model answers with it. A
delivered order needs no approval: the answer comes back in one request.

Run the pack's main flow for the person's side (the LLM helper and Redis as above):

```bash
export ASK_TICKET_KEY='a long random secret'
node dist/src/cli.js extensions/ask-person/ask-person.mjs -Dask.ticket.key='${ASK_TICKET_KEY}' \
  -Dask.graphs='order-assistant=http://127.0.0.1:8085/api/graph/order-assistant,plan-assistant=http://127.0.0.1:8085/api/graph/plan-assistant'
```

The Python pack's command is `mercury-serve extensions/ask-person/ask_person.py` with the same arguments; both listen on
port 8091, and `-Dask.peer.host` / `-Dask.peer.port` of this application select another peer. Without the pack the graphs
still run: the advice shows the waiting calls, `notify_error` names the failure, and the decision is sent as above. In
the test scope a stand-in serves `person.ask` (`tests/common/agent_doubles.rs`), and `tests/ask_person_unreachable.rs`
maps the route to a peer that is not running. The message, the ticket and the reply are the engines' page
[Ask a Person](https://accenture.github.io/mercury-composable/guides/ask-a-person/).

To watch a run, POST the question to `/api/stream/graph/order-assistant` with `accept: text/event-stream`, or start the
application with `-Dgraph.websocket.enabled=true` and open `ws://127.0.0.1:8085/ws/graph-run/order-assistant`: the first
text frame `{"header": {"X-Correlation-Id": "..."}, "body": {"question": "..."}}` starts the run, and each event comes
back as a frame before the result closes the session.

### `plan-assistant` - a question for the owner, the ask row

The question shape of RFC-0014 on the same hold path. The catalog holds one row, `ask_owner`, marked `ask: true` and
bound to no route: a question for a person. The model drafts two or three plans for the task and asks the owner which to
follow; the call waits like a marked write - told through `person.ask` with `kind: question`, staged at the checkpoint,
suspended - and the owner's answer comes back into the same conversation as the call's result, so the model writes the
plan for the option the owner picked. The input schema of the row shapes the question and the options; the decision is
`{"id": ..., "answer": ...}` - one of the options, or the owner's own words.

```bash
curl -s -X POST http://127.0.0.1:8085/api/graph/plan-assistant \
  -H 'content-type: application/json' -H 'x-correlation-id: release-42' \
  -d '{"task": "Ship the payment-service migration"}'
# -> {"type": "approval", "turn": 1, "calls": [{"id": "toolu_01...", "name": "ask_owner", "ask": true, "wait": true,
#     "input": {"question": "Which plan should ... follow?", "options": ["A: ...", "B: ...", "C: ..."]}}], "link": "..."}
curl -s -X POST http://127.0.0.1:8085/api/graph/plan-assistant \
  -H 'content-type: application/json' -H 'x-correlation-id: release-42' \
  -d '{"turn": 1, "decisions": [{"id": "toolu_01...", "answer": "B: two releases, the data migration first"}]}'
# -> {"type": "answer", "turn": 2, "message": "Plan for ... - the owner chose B ...", "calls": [{"name": "ask_owner", "status": "answered"}]}
```

`tests/agent_graphs.rs` runs it token-free on the scripted model and the `person.ask` stand-in: the question asked, the
owner told, a resume without an answer re-advising without telling the channels again, the answer written into the plan,
and the acknowledgement and the outcome delivered as advices.

### `contract-review`, `order-assistant-next` and `plan-assistant-next` - ask a person on a topic

Three graphs on the hold path of ADR-0043 in the Java repository's ledger (raised there as RFC-0022): the graph
publishes one question to a Kafka topic with a signed resume link, suspends, and takes the reply on its own
endpoint, where `ask.answer` verifies it. They stand beside `order-assistant` and `plan-assistant` until the earlier
hold path is retired, and were driven live on this engine on 2026-12-25. The models are the Java example's, byte
for byte, and the guide is `docs/guides/ask-a-person-protocol.md`.
The functions are the `extensions/ask-person` crate's.

- **`contract-review`** is deterministic - no model. A clause that differs from the template goes to the
  contract's owner as one question with two items, a choice and a text, mapped from a dataset node. It is the
  smallest graph that asks.
- **`order-assistant-next`** is the order assistant: the refund, a marked write, becomes one yes-or-no item whose
  context holds the call. The question is screened `human`, so an answer of kind `ai` is refused.
- **`plan-assistant-next`** is the planning assistant: the model's question for the owner becomes one choice
  item, its options as values and labels. The question is screened `both`.

The hold path is the same in the three: `ask` (`ask.person`), the `hold` checkpoint, `suspend`; a resumed run
continues at `answer` (`ask.answer`), and `settle` routes on its result. The `gate` on the resume node's fresh path
answers 409 `already-answered` to a reply that finds nothing waiting. A refused reply gets the refusal's status and
reason and the run holds again. An accepted answer is published to the notify topic before the graph continues,
and the outcome follows as a notification. A loop that fails after an accepted answer ends the run and is
reported: these graphs do not ask again, because the loop runs an approved call before the next model turn.

The Simple inbox (`extensions/simple-inbox`, `cargo run -p simple-inbox`) reads the topics and writes each
question as a file whose commands send the reply of step 2. Without it a run is driven by hand, as below. It
needs Redis, a broker and the signing text:

```bash
# Redis and a broker: the helpers of the Java repository (mercury-composable) serve both
java -jar helpers/redis-standalone/target/redis-standalone-<version>.jar            # 127.0.0.1:6379
java -jar helpers/kafka-standalone/target/kafka-standalone-<version>-exec.jar       # 127.0.0.1:9092
export ASK_TOKEN_KEY='a long random text'
cargo run -p minigraph-playground -- -Dkafka.producer.enabled=true

# 1. the clause - the graph asks and suspends
curl -s -X POST http://127.0.0.1:8085/api/graph/contract-review -H 'content-type: application/json' \
  -H 'x-correlation-id: contract101' \
  -d '{"contract": "C-2041", "clause": 14, "supplier_wording": "The liability is limited to the contract value."}'
# -> {"type": "waiting", "question_id": "3f91...", "expires_at": "2026-12-25T23:48:11Z", "cid": "contract101", "run": "fresh"}

# 2. read the question from the topic "ask-person" with any Kafka client: its "resume" object is the request that
#    answers it - the URL, the X-Correlation-Id header and the X-Resume-Token header
curl -s -X POST http://127.0.0.1:8085/api/graph/contract-review -H 'content-type: application/json' \
  -H 'x-correlation-id: contract101' -H 'x-resume-token: v1.eyJjIjoi...' \
  -d '{"answers": [{"id": "wording", "value": "supplier"}, {"id": "note", "value": "Accepted as drafted"}],
       "answered_by": {"kind": "human", "id": "jane.doe", "via": "curl"}}'
# -> {"type": "decided", "wording": "supplier", "note": "Accepted as drafted", "answered_by": {...}, "run": "resume"}
```

The topic `notify-person` then holds the answer and the notification. The same reply sent again is answered 409.
The application's Kafka producer is off by default (`kafka.producer.enabled=false`), so that it starts without a
broker; without the switch the first request is answered 503, "the question could not be published to topic
'ask-person'". The two assistants are driven the same way, with the LLM helper as for the shipped graphs.

`tests/ask_protocol_graphs.rs` runs the three graphs without a broker
(`cargo test -p minigraph-playground --test ask_protocol_graphs`): the stand-in of `tests/common/ask_publisher.rs`
is bound to `ask.publish.route` and records what is published, and the test plays the gateway.

### `diagram-assistant` - an MCP server's tool in the catalog

The same agent loop with one tool that reaches an MCP server: the catalog row `render_diagram` maps to `diagram.render`,
a function of this application (`src/diagram.rs`) that calls `mermaid.render` - a function of the **MCP binding** of a
language pack, bound in the binding's code to the tool of a Mermaid MCP server reached over streamable HTTP, the digest of
the tool's input schema pinned next to it (`mcp/mermaid-servers.yml` in the resources folder is a copy of the server entry
the binding's own default file carries) - and keeps the rendered image out of band: the server answers the verdict with
the SVG, the function stores the SVG as `/tmp/rendered_diagrams/<reference>.svg` (`diagram.store.folder`) beside
`<reference>.html`, a page that inlines it for a browser, and returns the verdict, the code and the reference, never the
image. The model drafts a Mermaid diagram from the description, validates it through the tool, fixes it if the server
says it is invalid, and answers with the validated code and the reference. The graph names routes, the binding names the
server, and the engine stays MCP-free (ADR-0033).

```bash
# 1. the MCP binding of a language pack, on port 8089 (Node.js) or 8088 (Python); its default server file names
#    the Mermaid server and its own function mermaid.render binds the tool
node dist/src/cli.js extensions/mcp-binding/mcp-binding.mjs
# 2. the LLM helper, as for the other graphs; then this application (-Dmcp.peer.port=8088 for the Python binding)
# 3. a description
curl -s -X POST http://127.0.0.1:8085/api/graph/diagram-assistant \
  -H 'content-type: application/json' \
  -d '{"question": "Draw a flowchart of a refund approval: request, review, approve or reject."}'
```

The answer carries the validated Mermaid code in a fenced block, the reference of the stored image, the call log
(`render_diagram` → `diagram.render`, `ok`) and the usage. Watched over `/api/stream/graph/diagram-assistant`, the run
shows `tool.start` and `tool.end` for the route like any other tool. In the test scope a stand-in serves
`mermaid.render` and the scripted `llm.chat` drafts and validates, so the graph and the storing function are tested
without a token, a network or an MCP server.

### `site-notes`, `document-ingest` and `document-query` - the built-in agent tools

Three graphs on the essential built-in tools of ADR-0036 (RFC-0013), served by a language pack's `extensions/agent-tools`
(mercury-nodejs on port 8090, or mercury-python on port 8089; `-Dtools.peer.port=8089` selects the Python one). Each
catalog row is a copy of the row the extension publishes (`extensions/agent-tools/catalog/*.json`, or `describe`), and
the sandboxes are the pack's configuration, never an argument of a call. Run the extension with the sandboxes the demos
need:

```bash
node dist/src/cli.js extensions/agent-tools/agent-tools.mjs \
  -Dtools.file.root=<a copy of this example's corpus folder> \
  -Dtools.web.allow=accenture.github.io \
  -Dtools.graph.uri=bolt://127.0.0.1:7687 -Dtools.graph.write=true
```

(`GRAPH_PASSWORD` in its environment for the database; `extensions/agent-tools/dev/graph-up.sh` of either pack starts
Neo4j Community on Colima.) The LLM helper and Redis run as for `order-assistant`; the peer overrides are `-D` arguments
of this application: `cargo run -p minigraph-playground -- -Dllm.peer.port=8086 -Dmcp.peer.port=8088 -Dtools.peer.port=8089`
selects the Python pack for all three. In the test scope the tool routes resolve to a stand-in with the tools' shapes
and refusals, and the model turns to the scripted model, so `tests/agent_graphs.rs` runs the three graphs without
tokens, a network or a database.

- **`site-notes` - a read of the outside and a supervised write.** `POST /api/graph/site-notes` with
  `{"section": "https://accenture.github.io/mercury-composable/guides/", "topic": "Configuration keys"}`. The
  `research` node crawls the section (`web_crawl`, a read, unasked), then asks to write `notes/<topic>.md` into the
  workspace with `file_write` - a marked write, so under the node's default mode the run pauses at the `advise`
  checkpoint with the write's path and content, exactly as `order-assistant` pauses for a refund. The person approves
  with the same correlation id (`{"turn": 3, "decisions": [{"id": "...", "approved": true}]}`, the turn being the
  advice's), the loop runs the write it showed, and the answer names the file. A refused write goes back to the model
  as the call's error.
- **`document-ingest` - extract once.** `POST /api/graph/document-ingest` with `{"document": "supplier-agreement.md"}`
  (a name in the corpus, the pack's workspace). The `ingest` node reads the document with `file_extract` and merges the
  parties, obligations, rules and deadlines it finds into the knowledge graph with `graph_ingest`: one node per fact,
  keyed and labelled by convention, every node and relationship stamped with the document as its `source`. The node
  declares **`mode: auto`**, so the marked write runs without a person approving each batch - the product owner's
  decision, written on the graph and visible in its certification. Running it twice changes nothing.
- **`document-query` - query many.** `POST /api/graph/document-query` with `{"question": "Which deadlines do the
  policies set?"}`. The `answer` node reads the schema (`graph_schema`), runs read-only queries (`graph_query`) and
  answers with the facts and their sources. No file is read: the documents were read once.

The synthetic corpus in `corpus/` (two agreements and two policies of fictional companies, written for the demo) is the
workspace of the pack; the tests read it through the stand-in. The built-in tools' contract is the engines' page
[Built-in Agent Tools](https://accenture.github.io/mercury-composable/guides/agent-tools/), and the recipes for binding
existing MCP servers the page [Tools from MCP Servers](https://accenture.github.io/mercury-composable/guides/tools-from-mcp-servers/).
