# Simple inbox - a sample gateway of the ask-a-person protocol

A gateway of RFC-0022, which is open, that keeps no store. It is an application that reads the question topic and
the notify topic of the ask-a-person protocol and writes what it reads into a folder:

- **a question becomes a Markdown file** with one `curl` command for each way to answer it;
- **an answer marks that file** as answered, with who answered and when, whichever gateway collected it;
- **a notification becomes a file** of its own;
- **a question whose expiry has passed is marked** expired.

It is a working gateway, and the smallest one: **the inbox that an auto-pilot AI agent and a person screen
together.** Any agent that can read a folder and run a command can answer the questions that a graph marked for
it, and hand the others to the person with a comment in the file. It is also the sample to start from for a
gateway of your own - a chat, mail, a ticketing system - since it does everything the protocol asks of a gateway
in a few modules.

It is the twin of the Java `extensions/simple-inbox`, and an application of this repository: it is run, not added
as a dependency, and it is not published to crates.io.

```
  a graph (engine)  --(ask-person)----->  simple-inbox  -->  20261222-083020-001-contract-review.md
      ask.person                           |  flow adapter: both topics, group simple-inbox
                                           |  -> task://simple.inbox.intake
      ask.answer    --(notify-person)-->   |                 the file's state line: open -> answered
      notify.person --(notify-person)-->   +---------------> 20261222-090240-120-contract-review-notification.md

  a person or an agent copies a command from the file and runs it:
      curl -X POST <the graph's endpoint> -H 'X-Correlation-Id: ...' -H 'X-Resume-Token: ...' -d '{"answers": ...}'
```

> **A question's file holds its resume token**, since its commands send the reply: whoever can read the folder
> can answer. Give the folder to the person and the agent who screen it, and to nobody else. The application's log
> never holds a message. The Inbox dashboard of the language packs is the gateway that keeps the token to itself
> and signs people in.

The design is section 13 of `draft-design-specs/ask-a-person-protocol.md` in the Java repository
(mercury-composable), and the draft guide is
[Ask a Person on a Topic](https://accenture.github.io/mercury-composable/guides/ask-a-person-protocol/). The Java
engine ships the same gateway, and both write the same file for the same message: they run one vector file.

## Run it

It needs a broker and an engine that asks. The MiniGraph Playground example ships three graphs that do
(`contract-review` asks without a model); its `graph/README.md` says what they need.

```bash
# the broker and the engine's state store: the helpers of the Java repository serve both
java -jar helpers/kafka-standalone/target/kafka-standalone-<version>-exec.jar        # 127.0.0.1:9092
java -jar helpers/redis-standalone/target/redis-standalone-<version>.jar             # 127.0.0.1:6379

# the engine: the Playground example, with its Kafka producer on and a signing text
export ASK_TOKEN_KEY='a long random text'
cargo run -p minigraph-playground -- -Dkafka.producer.enabled=true

# this gateway
cargo run -p simple-inbox
```

The gateway reads the same topics whichever engine asks: it runs beside the Java engine as well.

Ask a question, then look into the folder:

```bash
curl -s -X POST http://127.0.0.1:8085/api/graph/contract-review -H 'content-type: application/json' \
  -H 'x-correlation-id: contract101' \
  -d '{"contract": "C-2041", "clause": 14, "supplier_wording": "The liability is limited to the contract value."}'
# -> {"type": "waiting", "question_id": "42d2...", "expires_at": "2026-12-27T01:40:11Z", ...}

ls /tmp/questions/inbox
# -> 20261224-174011-629-contract-review.md
```

Open the file, copy its command, replace the placeholders and run it. The graph answers with what it stages next,
here its decision. A moment later the file's state line says `answered`, because the engine published the answer
to the notify topic, and the graph's notification is a second file. The same command again is answered 409: nothing
waits any more.

The application opens no port. Stop it and start it again, and it reads its folder and catches up with what the
topics received in between.

## A question's file

```markdown
# Clause 14 differs from the template

- Question `7f3a9c2e5b1d4f60a8c3e7d2b9f41a06` of graph `contract-review`, case `contract101`
- Screening: `both` - Expires: 2026-12-24 08:30:20 +01:00 - State: open

Contract review: a clause needs the owner's decision

## Which wording applies?

Keep the template:

    curl -s -X POST 'https://graphs.example.com/api/graph/contract-review' -H 'content-type: application/json' \
      -H 'X-Correlation-Id: contract101' \
      -H 'X-Resume-Token: v1.eyJjIjoi...' \
      -d '{"answers":[{"id":"a1","value":"1"}],"answered_by":{"kind":"human","id":"YOUR-ID","via":"simple-inbox"}}'

Accept the supplier's wording:

    curl ... -d '{"answers":[{"id":"a1","value":"2"}],"answered_by":{...}}'

## Comments

Add a comment as a line of its own: `- YYYY-MM-DD HH:MM name: text`. Begin the text with `@ai` or `@human` to hand
the question over.
```

In the file each command is a `bash` block.

- **The name** is the message's time, local and to the millisecond, and the graph:
  `20261222-083020-001-contract-review.md`. Of the graph's id only letters, digits, the hyphen and the underscore
  are kept. A name that exists gets a counter, `-2`, `-3`. A notification's name ends in `-notification`.
- **The first four lines are the application's.** The fourth carries the state: `open`, `answered` or `expired`.
  An answer changes that line and adds one below it - `Answered by ... through ... at ...` - and touches nothing
  else, so a comment that a person or an agent added stays. A state line that a person changed is left alone.
- **The times** are the machine's local times with their offset.
- **The facts** of a question, and those of one item - for a marked write of the agent loop, the call that waits -
  are a JSON block with its keys sorted.
- **One item** has a command for each answer: yes and no, each option, or a text with the placeholder
  `YOUR-TEXT`. **Several items** share one command under `## Reply`, with a placeholder for each -
  `TRUE-OR-FALSE`, `"OPTION-VALUE"`, `"YOUR-TEXT"` - since one reply answers them all.
- **`YOUR-ID`** is who answers.
- **Every word of a command is quoted** for a POSIX shell, and a resume link whose URL or headers would not fit on
  a line of the command is refused, so a message cannot write a command that runs anything but the reply.

## An agent and a person screen it together

The framework ships no agent. An agent with a knowledge base takes the role of the protocol's auto-pilot when it
follows these rules, and the folder is all it needs:

- It picks up a question only when the file's `Screening` is `ai` or `both`, and only while its `State` is `open`.
- It answers with a command of the file, with `"kind":"ai"` in place of `"kind":"human"` and its own name in
  place of `YOUR-ID`. The engine refuses an answer of kind `ai` for a question screened `human`.
- When its knowledge base does not hold the answer, it does not guess. It adds a comment under `## Comments` that
  says what is missing and begins with `@human`, which hands the question to the person.
- The person hands a question to the agent with a comment that begins with `@ai` and gives the context. For a
  question screened `human` the agent adds what it finds as a comment, and the person answers.
- A reply that the engine accepts is answered 2xx; the file is marked a moment later, when the answer message
  arrives. Any other status leaves the question as it was, and the body holds the reason.

A comment stays in its file: the protocol's `comment` type, by which a comment reaches the other gateways, is a
later step of the build.

## What it does with a message

| The message | What happens |
| --- | --- |
| a question | a file; `expired` at once when its expiry has passed, `answered` when its answer came first |
| an answer | its question's file is marked; without a file it is kept until the question arrives |
| a notification | a file |
| a message whose file exists | nothing: a redelivery repeats the id |
| a second answer to a question | nothing: the first to arrive stands |
| a type it does not know | ignored, as version 1 of the format says |
| another version of the format, a message it cannot write | refused with status 400: retried, then the dead-letter topic |

Every 30 seconds it marks the open questions whose expiry has passed; nobody announces an expiry.

## Configuration

| Key | Default | Meaning |
| --- | --- | --- |
| `simple.inbox.folder` | `${SIMPLE_INBOX_FOLDER:/tmp/questions/inbox}` | where the files go; created when it is not there |

The key is in `resources/application.yml`. `resources/kafka-flow-adapter.yaml` binds the two topics to
`simple.inbox.intake`:

| Environment | Default | Meaning |
| --- | --- | --- |
| `ASK_TOPIC_QUESTION` | `ask-person` | the question topic, the engine's `ask.topic.question` |
| `ASK_TOPIC_NOTIFY` | `notify-person` | the notify topic, the engine's `ask.topic.notify` |
| `SIMPLE_INBOX_GROUP` | `simple-inbox` | the consumer group; a gateway has its own, so it gets every message |
| `KAFKA_BOOTSTRAP_SERVERS` | `127.0.0.1:9092` | the broker, as for every application on `mercury-minimalist-kafka` |

The dead-letter topic is `simple-inbox-dlq`. The standalone broker creates a topic at its first use; elsewhere the
three topics are provisioned. The Kafka client's own settings - TLS, SASL - are those of
[Minimalist Kafka](../../docs/guides/minimalist-kafka.md).

## What to know

- **The folder is not a record.** The application never deletes a file, and a person may archive or delete one.
  An installation that wants a record of every question and answer runs the Inbox dashboard, beside this gateway
  or in its place: every gateway reads every message, and the first reply wins.
- **What it remembers lasts until it stops:** where each message's file is, read from the folder once when it
  starts, and at most 1,000 answers that arrived before their questions. A question whose answer was kept before a
  restart is written as open; a reply to it is answered 409 by the engine.
- **One instance for a folder.** Two instances that write one folder are not coordinated.
- **A file is replaced whole** when its state changes. An editor that holds the file open may write its own copy
  back over the mark.
- **Line ends.** The application writes line feeds. A file saved with other line ends is not recognised and is
  left alone.
- **A refusal is retried** by the flow adapter before it is dead-lettered, as every failure is.
- **Create the topics before the gateway starts.** A consumer that subscribed before its topic existed is given
  the topic only when its group next assigns partitions. On a broker that creates a topic at its first
  publish, as the local `kafka-standalone` does, the first message of each topic therefore reaches the gateway
  seconds after it was published - one to five in the runs of the build - and every later one within about
  10 ms. The Java gateway does not show it: the Java client has such a broker create a subscribed topic at the
  subscription, and this engine's client does not. With the topics created first, as in a production cluster,
  the first message arrives as fast as the rest.

## The code, for a gateway of your own

| Module | What it holds |
| --- | --- |
| `message.rs` | what this gateway accepts, ignores and refuses, on top of the message check of `mercury-ask-person` |
| `page.rs`, `text.rs` | the page of a question and of a notification, the reply as a command, and how a time is read and written |
| `inbox.rs` | the folder: a message's file, the mark of an answer and of an expiry, what is remembered |
| `functions.rs` | the two functions: the target of both topics, and the timer's |
| `resources/kafka-flow-adapter.yaml` | the two bindings under the gateway's own consumer group |

A gateway for another medium keeps the reading and the bindings and replaces the page and the folder: it renders
a question in its medium and sends the `resume` request when the person acts there.

## The tests

```bash
cargo test -p simple-inbox
```

`tests/simple_inbox_vectors.rs` runs `tests/resources/vectors/simple-inbox-vectors.json`: each case is a run of
messages, sweeps, restarts and a person's own changes in an empty folder, and the folder must then hold the
case's files byte for byte. The file is the Java repository's, byte for byte; its
`scripts/generate-simple-inbox-vectors.py` writes it from an implementation of its own. A change to what the
gateway writes is first a case in that file, in both repositories.
