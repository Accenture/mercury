---
title: Ask a Person on a Topic
summary: The guide of the ask-a-person protocol (ADR-0043 in the Java repository's ledger) - a graph publishes a
  question in one standard format to a Kafka topic with a signed resume link, gateways deliver it and send the
  reply to the graph's own endpoint, and the engine verifies the reply and publishes the answer. It covers this
  engine's ask-person extension crate, the hold path a graph wires and the Simple inbox, a sample gateway that
  writes each question as a file of commands, and names what is not built or not released yet.
layer: knowledge-graph
audience: [developer, architect, ai-agent]
keywords: [ask a person, human in the loop, question, answer, notification, ask.person, ask.answer, notify.person,
  resume link, resume token, hold path, checkpoint, gate, screening, gateway, Simple inbox, auto-pilot agent,
  Kafka topic, x-iteration-index, RFC-0022, ADR-0043, ADR-0039]
related:
  - guides/knowledge-graph/workflow-suspension.md
  - guides/minimalist-kafka.md
  - guides/configuration-reference.md
  - guides/reserved-names-and-headers.md
---

# Ask a Person on a Topic

> **At a glance**
>
> - **What** — a graph that must wait for a person publishes **one question in one standard format** to a Kafka
>   topic, with a **signed resume link**. A gateway - an inbox, a chat bridge, an agent that screens first - reads
>   the topic, delivers the question and sends the reply to the graph's own REST endpoint. The engine verifies the
>   reply, publishes the answer to a second topic, and the run continues.
> - **Why it matters** — the design that this one supersedes
>   ([Ask a Person](https://accenture.github.io/mercury-composable/guides/ask-a-person/), ADR-0039 of the Java
>   ledger) works, and its use showed what to streamline: there a language pack issues the link and knows of
>   suspend and resume, each channel is called in turn, and the reply passes through the pack. Here the engine
>   issues the link, delivery is one message that every gateway reads under its own consumer group, and the
>   reply is an ordinary request on the graph.
> - **The shape** — the engine asks and verifies; gateways deliver, collect and record; the graph knows no
>   gateway; possession of the token is the authority to answer; one suspension holds one question.
> - **Where** — accepted on 2026-12-25 as
>   [ADR-0043](https://accenture.github.io/mercury-composable/arch-decisions/ADR/#adr-0043) of the Java
>   repository's ledger, after its live drive on both engines with both gateways (raised there as RFC-0022; the
>   design record is that repository's `draft-design-specs/ask-a-person-protocol.md`, and the drive's record is
>   its test report
>   [Ask a person on a topic, the protocol](https://accenture.github.io/mercury-composable/test-reports/ask-person-protocol-live-drive/)).
>   Built in this repository, each the twin of the Java engine's: the crate `mercury-ask-person`
>   (`extensions/ask-person`), three reference graphs in `examples/minigraph-playground`, and the second
>   gateway, the [Simple inbox](#simple-inbox), a sample gateway among the extensions. Built in the language
>   packs: their Kafka extension and the backend of the first gateway, the Inbox dashboard. Its contracts are
>   two pages of the Java site, the
>   [Inbox Dashboard API](https://accenture.github.io/mercury-composable/guides/inbox-dashboard-api/) and the
>   [Inbox Store Contract](https://accenture.github.io/mercury-composable/guides/inbox-store-contract/).
>   The protocol's `comment` type, by which a comment that is written in one gateway shows in the others, is
>   built in both gateways: the Simple inbox of both engines and the Inbox dashboard of both packs.
>   **Not released yet.** The Inbox page is a module of the engines' web application, and an engine whose
>   [`inbox.ui.enabled`](configuration-reference.md#inbox-ui-enabled) is `true` offers it at `/inbox` and relays
>   its calls to the dashboard (RFC-0024 in the Java repository's register, which is open; the page's own
>   sign-in is not built). The current release
>   ships the path of *Ask a Person*, and its extensions stay in the language packs until they are retired.
> - **This page** — the twin of the Java engine's page of the same name. The protocol, the messages, the graph
>   models and the statuses of a reply are the same on both engines; a difference is in a note marked
>   *Rust port*.

## The flow

```mermaid
sequenceDiagram
    participant G as Graph (engine)
    participant Q as question topic
    participant W as Gateway
    participant P as Person
    participant N as notify topic
    G->>Q: question, with the resume link and its token
    G-->>G: suspend
    Q->>W: question
    W->>P: deliver
    P->>W: answer
    W->>G: POST the resume link: token header, answers, who answered
    G->>N: answer (after the token and the answers are verified)
    G-->>W: 2xx and what the graph stages next, or the refusal's status and reason
    G->>N: notification of the outcome
```

Three functions of the opt-in `ask-person` extension crate (`mercury-ask-person`) do the engine's part, each
reached from a graph with `graph.task`: `ask.person` before the graph suspends, `ask.answer` where a resumed run
continues, and `notify.person` for an outcome. The extension links no Kafka client: it publishes through the
route that `ask.publish.route` names, by default `simple.kafka.notification` of the
[Minimalist Kafka library](minimalist-kafka.md), which the application adds as a dependency of its own. The keys
are in the [configuration reference](configuration-reference.md#ask-person), and the crate's `README.md` holds
each function's inputs, outputs and refusals.

> *Rust port:* the functions register when an application links the crate, where the Java engine registers them
> from the jar on the classpath. An application names the crate in its manifest and references it from
> `main.rs`, for example `use ask_person as _;`, so that the linker keeps the crate's registration inventory.

## The question, the reply and the answer

A question is one JSON object: the common fields (`spec: ask-person/1`, `type`, `id`, `time`, `graph_id`,
`correlation_id`, `node`), the author's `description` and `summary`, the `items` to answer, the `screening`, the
expiry and the `resume` object. The Kafka record's headers repeat `type`, `spec` and `graph_id`, so a consumer
routes without parsing the value.

```json
{
  "spec": "ask-person/1", "type": "question", "id": "3f914f386df34555a12b4a6d3ecf7865",
  "time": "2026-12-23T23:48:11.419Z", "graph_id": "contract-review", "correlation_id": "contract101", "node": "ask",
  "description": "Contract review: a clause needs the owner's decision",
  "summary": "Clause 14 of contract C-2041 differs from the template",
  "items": [
    {"id": "wording", "kind": "choice", "prompt": "Which wording applies?",
     "options": [{"value": "template", "label": "Keep the template"},
                 {"value": "supplier", "label": "Accept the supplier's wording"}]},
    {"id": "note", "kind": "text", "prompt": "What should the supplier be told?"}
  ],
  "screening": "both", "expires_at": "2026-12-25T23:48:11Z",
  "resume": {"method": "POST", "url": "http://127.0.0.1:8085/api/graph/contract-review",
             "headers": {"X-Correlation-Id": "contract101", "X-Resume-Token": "v1.eyJjIjoi..."}}
}
```

- **An item** has an `id`, a `prompt` and a `kind`: `yes_no` is answered `true` or `false`, `choice` with the
  `value` of one of its `options`, `text` with a string.
- **`screening`** says who may answer and is set when the graph is designed: `human` (the default), `ai` - an
  auto-pilot agent screens first - or `both`. The engine applies one rule: an answer of kind `ai` is refused for a
  question screened `human`.
- **The reply** is the `resume` object's request, sent as given, with a body of one answer for each item and the
  gateway's statement of who answered:

```bash
curl -s -X POST 'http://127.0.0.1:8085/api/graph/contract-review' \
  -H 'content-type: application/json' \
  -H 'X-Correlation-Id: contract101' -H 'X-Resume-Token: v1.eyJjIjoi...' \
  -d '{"answers": [{"id": "wording", "value": "supplier"}, {"id": "note", "value": "Accepted as drafted"}],
       "answered_by": {"kind": "human", "id": "jane.doe", "via": "simple-inbox"}}'
```

| The reply's status | Meaning for a gateway |
| --- | --- |
| 2xx | the engine accepted the answer; the body is what the graph stages next - a further wait, or the run's result |
| 400, 401, 403, 410, 503 | refused; `message` holds the reason and the question is as it was (410: its token has expired) |
| 409 | `type` is `already-answered`: nothing waits for this transaction, another reply was first |

A gateway does not mark a question answered on a 2xx. It waits for the `answer` message on the notify topic,
which every gateway reads. The token is opaque to a gateway, and whoever may read the question topic may answer.

## The hold path on a graph

The reference shape, in the engine's existing vocabulary. `contract-review` in `examples/minigraph-playground` is
a deterministic graph that asks; `order-assistant-next` and `plan-assistant-next` are the two agent-loop graphs
on this hold path, beside the shipped ones until the earlier hold path is retired.

```mermaid
flowchart LR
    root(["root"]) --> resume
    resume -->|"no record"| gate{"gate"}
    gate -->|"no token: a new run"| work["the graph's work"]
    gate -->|"token: nothing waits"| answered["answered (409)"]
    work --> ask["ask<br>(ask.person)"]
    ask -.->|failed| askfailed["ask-failed<br>(the run stops)"]
    ask --> hold["hold<br>(checkpoint)"]
    hold -->|pause| suspend[["suspend"]]
    hold -->|"a resumed run<br>starts here"| answer["answer<br>(ask.answer)"]
    answer --> settle{"settle"}
    settle -->|accepted| next["the graph continues"]
    settle -->|"no token"| hold
    answer -.->|refused| refused{"refused"}
    refused --> hold
```

**1. Ask, then hold, then suspend.** `ask` gives `ask.person` the transaction, the author's texts, what must be
answered and the suspend node's own `ttl`, and keeps the whole result in the model, where `answer` reads it after
the resume. The result holds the question without its resume link, so the token is never in the model. A question
that cannot be published is a wait that nobody can answer: the node's handler stops the run with the error and
nothing is suspended.

```text
create node ask
with type Task
with properties
skill=graph.task
task=ask.person
ttl=15s
exception=ask-failed
input='''
model.cid -> correlation_id
text(Contract review: a clause needs the owner's decision) -> description
text(Clause {model.clause} of contract {model.contract} differs from the template) -> summary
model.supplier_wording -> details
f:json(clause-question.items) -> items
text(both) -> screening
text(2d) -> ttl
'''
output[]=result -> model.ask
```

A deterministic node maps `items` from a dataset node under the island, as above. An agent-loop graph maps
`model.agent.approval.calls -> calls` instead, and `ask.person` makes one item for each call that waits: a yes or
no for a marked write, with the call's name, route and input as the item's context, and a choice or a text for an
ask row. `hold` is a checkpoint that stages the reply to the caller and pauses:

```text
create node hold
with type Checkpoint
with properties
skill=graph.data.mapper
mapping='''
text(waiting) -> output.body.type
model.ask.question_id -> output.body.question_id
model.ask.expires_at -> output.body.expires_at
model.cid -> output.body.cid
model.run -> output.body.run
'''
```

`hold` writes neither a status nor a message, for the sake of step 3.

**2. The gate.** A resume is an ordinary request on the graph, so a reply that finds no suspended record would
start the graph from its beginning. The resume node's fresh path therefore tests one thing, the token header:

```text
create node gate
with type Decision
with properties
skill=graph.math
statement='''
MAPPING: text(={input.header.x-resume-token}) -> model.token_probe
IF: {model.token_probe} == '=null'
THEN: check-input
ELSE: answered
'''
```

`answered` stages status 409 and `type: already-answered`. A request without the header is a new run.

**3. Answer, settle, and a refusal that holds again.** A resumed run continues at `answer`, which gives
`ask.answer` the question from the model and the reply from the request:

```text
create node answer
with type Task
with properties
skill=graph.task
task=ask.answer
ttl=15s
exception=refused
input='''
model.ask.question -> question
model.cid -> correlation_id
input.header.x-resume-token -> token
input.body.answers -> answers
input.body.answered_by -> answered_by
model.ask.notify_topic -> notify_topic
'''
output[]=result -> model.answer
```

An agent-loop graph adds `model.ask.calls -> calls` and maps the result's `decisions` into the loop node, in
place of the request's own. `settle` routes on the result, and `refused` is the handler of a refusal:

```text
create node settle
with type Decision
with properties
skill=graph.math
statement='''
RESET: hold, answer, settle
MAPPING: text(={model.answer.accepted}) -> model.accepted_probe
IF: {model.accepted_probe} == '=true'
THEN: apply
ELSE: hold
'''

create node refused
with type Decision
with properties
skill=graph.math
statement='''
RESET: hold, answer, settle, refused
MAPPING: error.code -> output.status
MAPPING: error.message -> output.body.message
NEXT: hold
'''
```

- **A request without a token is not a reply.** `ask.answer` returns `accepted: false` and publishes nothing, and
  `settle` goes back to `hold`: the caller's retry or poll gets the same wait.
- **A refusal holds again.** `refused` stages the refusal's status and reason, then `hold` adds the question's id
  and pauses again. The sender gets the refusal's status with `message`, and the question is as it was.
- **The resets are what make a second reply possible.** A node runs once in a run and the marks survive a
  suspension, so the nodes of the hold path are reset before the run pauses again.

**4. After the answer.** The graph continues with `model.answer`: the `answers` in the order of the items, who
answered and when. `notify.person` reports an outcome on the notify topic; give that node a handler of its own,
so that a broker that is down never stops a run for a notification. The reference graphs report only when a
question was asked.

## Design rules

- **One question for each suspension.** `ask.person` refuses a request that is one iteration of a `for_each`,
  with status 400 and before anything is published - the node's own `for_each`, and a node of a subgraph that a
  parent's `for_each` runs. It knows by the [`x-iteration-index`](reserved-names-and-headers.md#x-graph-id) header
  of the graph context. Several things to ask in one wait are the items of one question.
- **One ask node before one hold.** Two ask nodes before one hold publish two questions and keep one; neither the
  function nor the gate sees that shape.
- **The suspend node and `ask.person` take the same `ttl`,** so the token expires when the first suspension does.
  A hold after a refusal suspends again for a fresh period while the token keeps its expiry.
- **A failed agent loop does not ask again.** The loop runs an approved call before the next model turn, so a
  failure after an accepted answer may follow a write that ran, and asking again could run it twice. The
  reference graphs end the run with the error and report it.
- **The signing text stays out of the files.** `ask.token.key: ${ASK_TOKEN_KEY}` reads it from the environment.

## The Simple inbox {#simple-inbox}

`extensions/simple-inbox` is a sample gateway that keeps no store: an application on the
[Minimalist Kafka library](minimalist-kafka.md) whose flow adapter binds both topics, under its own consumer
group, to one function that writes Markdown files into a folder. It is a working gateway - the inbox that an
auto-pilot AI agent and a person screen together - and the sample to start from for a gateway of your own. The
Java engine ships the same gateway, and the two write the same file for the same message.

- **A question becomes a file,** named by the message's local time and the graph:
  `20261222-083020-001-contract-review.md`. It holds the summary, the description and the details, the facts of
  the question and of each item, and one `curl` command for each way to answer it - yes and no, each option, a
  text to fill in. A question of several items has one command with a placeholder for each, since one reply
  answers them all.
- **An answer marks the file.** The file's fourth line carries the state - `open`, `answered` or `expired`. The
  answer message changes it and adds who answered and when, whichever gateway collected the answer. Nothing else
  in the file is touched, so a comment stays.
- **A notification becomes a file of its own,** and a question whose expiry has passed is marked expired.
- **A comment travels.** A line that a person or an agent adds under the file's comments heading is published
  to the notify topic, and a comment of another gateway becomes a line of the file
  ([below](#simple-inbox-comments)).
- **The application never deletes a file,** and the folder is not a record: an installation that wants one runs
  the Inbox dashboard.

The file of the question that `contract-review` asks, with its token cut short:

````markdown
# Clause 14 of contract C-2041 differs from the template

- Question `42d2265d94d343838854367296e7e2ea` of graph `contract-review`, case `contract101`
- Screening: `both` - Expires: 2026-12-26 17:40:11 -08:00 - State: open

Contract review: a clause needs the owner's decision

The liability is limited to the contract value.

## Facts

```json
{
  "clause": 14,
  "contract": "C-2041"
}
```

## Which wording applies?

Item `wording`: answer with the value of one option.

- `template` - Keep the template
- `supplier` - Accept the supplier's wording

## What should the supplier be told?

Item `note`: answer with a text.

## Reply

One reply answers every item. Replace each placeholder, then run the command:

```bash
curl -s -X POST 'http://127.0.0.1:8085/api/graph/contract-review' -H 'content-type: application/json' \
  -H 'X-Correlation-Id: contract101' \
  -H 'X-Resume-Token: v1.eyJjIjoi...' \
  -d '{"answers":[{"id":"wording","value":"OPTION-VALUE"},{"id":"note","value":"YOUR-TEXT"}],"answered_by":{"kind":"human","id":"YOUR-ID","via":"simple-inbox"}}'
```

## Comments

Add a comment as a line of its own: `- YYYY-MM-DD HH:MM name: text`; an agent signs as `name (ai)`. Begin the text with `@ai` or `@human` to hand the question over. The inbox sends a comment to the other gateways.

- 2026-12-22 08:41 autopilot (ai): @human the knowledge base holds no earlier decision on a liability limit
- 2026-12-22 09:10 [inbox-dashboard] jane.doe (human): @ai Legal agreed to the supplier's wording last year
````

> **The file holds the resume token,** since its commands send the reply: whoever can read the folder can answer.
> Give the folder to the person and the agent who screen it, and to nobody else. The application's log never
> holds a message. The Inbox dashboard is the gateway that keeps the token to itself and signs people in.

**An agent and a person screen it together.** The framework ships no agent. Any agent that reads a folder,
queries its knowledge base and runs a command can take the role of the protocol's auto-pilot, and the Simple inbox
is its interface. Its rules:

- It picks up a question only when the `screening` is `ai` or `both`.
- It answers with `kind` set to `ai` and its own name as the `id`.
- When its knowledge base does not hold the answer, it does not guess. It adds a comment to the file that says
  what is missing and begins with `@human`, which hands the question to a person.
- A person hands a question to the agent with a comment that begins with `@ai`. For a question screened `human`
  the agent adds what it finds as a comment, and the person answers.
- It signs its comments as `name (ai)`.

### A comment travels {#simple-inbox-comments}

A comment is a message of the protocol's fourth type, `comment`, which a gateway publishes to the notify topic.
It answers nothing: it carries no token, the engine does not read it, and the graph stays suspended until an
answer arrives. Every gateway reads the notify topic, so a comment that is written in one gateway shows in every
gateway that takes comments. Both gateways do. The Simple inbox does in both engines. The Inbox dashboard does
in both packs: it publishes the comments that people write in it, keeps the comments of every gateway, and
assigns a question to whoever its latest comment with a `refer_to` names (on the Java site, the
[Inbox Dashboard API](https://accenture.github.io/mercury-composable/guides/inbox-dashboard-api/#comments-and-follow-up)).

```json
{
  "spec": "ask-person/1", "type": "comment",
  "id": "4761e644610803344902f17589bb63b9", "time": "2026-12-22T07:41:00.000Z",
  "graph_id": "contract-review", "correlation_id": "contract101",
  "question_id": "7f3a9c2e5b1d4f60a8c3e7d2b9f41a06",
  "text": "@human the knowledge base holds no earlier decision on a liability limit",
  "by": {"kind": "ai", "id": "autopilot", "via": "simple-inbox"},
  "refer_to": "human"
}
```

In the Simple inbox a comment is a line of its own below the file's last `## Comments` heading:

- **A line that a person or an agent writes** has the form `- YYYY-MM-DD HH:MM name: text`, with the time in the
  machine's local time. A line without a kind is a person's, and an agent signs as `name (ai)`. A text that
  begins with `@` and a name asks that one to follow up, and the name is the comment's `refer_to`: `@ai` and
  `@human` hand the question over, and `@jane.doe` asks a person by name.
- **The sweep publishes it.** Every 30 seconds the application reads the comments of the open questions and
  publishes the ones it has not published, to the topic of
  [`simple.inbox.comment.topic`](configuration-reference.md#simple-inbox), which is the notify topic unless it is
  set. A comment's id is computed from the question and the line, so the same line is the same comment whenever
  it is published, and a gateway that has seen it changes nothing.
- **A comment of another gateway becomes a line,** in the form `- YYYY-MM-DD HH:MM [gateway] name (kind): text`.
  The application never publishes a line whose name begins with a bracket, so a comment does not go round.

Design rules for comments in a file, each declared and not engineered:

- A comment is read while its question is open. One that is added after the question was answered or has
  expired, and after a sweep has found no new comment in the file, stays in the file.
- A line that is not in the form above is not published, and nothing says so.
- A line that is changed after it was published is published as another comment.
- The application publishes to one topic. An installation with several notify topics names the one that every
  gateway reads.

The crate's `README.md` holds the file's layout, what the application does with each message, its
configuration keys ([`simple.inbox.folder`](configuration-reference.md#simple-inbox) and
`simple.inbox.comment.topic`) and its limits.

## Running the reference graphs

The Simple inbox is the gateway to run them with. A run needs a broker and Redis; the helpers of the Java
repository (mercury-composable) serve both.

```bash
java -jar helpers/redis-standalone/target/redis-standalone-<version>.jar            # 127.0.0.1:6379
java -jar helpers/kafka-standalone/target/kafka-standalone-<version>-exec.jar       # 127.0.0.1:9092
export ASK_TOKEN_KEY='a long random text'
cargo run -p minigraph-playground -- -Dkafka.producer.enabled=true
cargo run -p simple-inbox                                                            # /tmp/questions/inbox
curl -s -X POST http://127.0.0.1:8085/api/graph/contract-review -H 'content-type: application/json' \
  -H 'x-correlation-id: contract101' \
  -d '{"contract": "C-2041", "clause": 14, "supplier_wording": "The liability is limited to the contract value."}'
```

The reply is `{"type": "waiting", "question_id": ..., "expires_at": ...}`, the question is on the topic
`ask-person`, and the Simple inbox has written its file into `/tmp/questions/inbox`. The file's command, with
its placeholders replaced, sends the reply: the graph answers with its decision, the file's state line turns
to `answered`, and the graph's notification is a second file. The same command again is answered 409. Without
the Simple inbox, read the question from the topic with any Kafka client and send its `resume` request with
`curl`. The Playground's producer is off by default, so that the application starts without a broker;
without `-Dkafka.producer.enabled=true` the request is answered 503, "the question could not be published". The
example's `tests/ask_protocol_graphs.rs` runs the three graphs without a broker
(`cargo test -p minigraph-playground --test ask_protocol_graphs`): the stand-in of
`tests/common/ask_publisher.rs` is bound to `ask.publish.route` and records what is published.

> *Rust port:* create the two topics before the Simple inbox starts. A consumer that subscribed before its topic
> existed is given the topic only when its group next assigns partitions. On a broker that creates a topic at
> its first publish, as the local `kafka-standalone` does, the first file of each topic therefore appears
> seconds after its message was published - one to five in the runs of the build - and every later one within
> about 10 ms. The Java gateway does not show it: the Java client has such a broker create a subscribed topic
> at the subscription, and this engine's client does not.

## See also

- [Workflow Suspension](knowledge-graph/workflow-suspension.md) — the checkpoint, the resume node and the gate.
- [Minimalist Kafka](minimalist-kafka.md) — `simple.kafka.notification`, the default publisher.
- [Reserved names and headers](reserved-names-and-headers.md) — the three routes and the graph context headers.
- The Java engine's [Ask a Person on a Topic](https://accenture.github.io/mercury-composable/guides/ask-a-person-protocol/) — the canon this page twins.
- [Ask a Person](https://accenture.github.io/mercury-composable/guides/ask-a-person/) — on the Java site: the design that this one supersedes (ADR-0039 of the Java ledger), which the current release ships, and the two ways the agent loop waits.
- [Inbox Dashboard API](https://accenture.github.io/mercury-composable/guides/inbox-dashboard-api/) — on the Java site: the calls of the first gateway, for a page and for an installation's own dashboard.
- [Inbox Store Contract](https://accenture.github.io/mercury-composable/guides/inbox-store-contract/) — on the Java site: the record that gateway keeps: every message, a question's state, the comments.
