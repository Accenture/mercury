# Changelog

## Release notes

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

The full increment-by-increment record lives in [`docs/INCREMENTS.md`](docs/INCREMENTS.md);
the design rationale in [`draft-design-specs/`](draft-design-specs/).

---
## Unreleased

Each change merged to `main` after v4.12.33 is listed here; it moves under its release heading when the version is cut.

### Added

1. **Hot deployment can keep its sets in a deployment store in place of a shared folder - the engine's half
   (Increment 248; RFC-0021 in the Java repository's register).** The twin of mercury-composable #747, #748,
   the engine parts of #749 and #750, and #753. In the folder mode of hot deployment every instance of an
   application mounts one hot folder. A store takes the folder's place as the durable copy, and the folder is
   then each instance's own working copy. The engine ships no store: the Redis store is an extension's, and it
   is the next increment. This increment is what the engine does with one.
   - **The seam.** `knowledge_graph::deployment_store::DeploymentStore`: the store's records and packages, a
     commit and a removal that announce themselves, and the `sync` announcement. An extension installs its store
     with `hot_deployment::set_store` before the graph models are compiled, hands every announcement to
     `hot_deployment::on_event`, and calls `hot_deployment::reconcile_with_store` whenever its subscription is
     established. *Rust port:* the trait's calls block, as the Java interface's do on a virtual thread; the
     deploy, undeploy, list and sync entries run on the runtime's blocking pool, with or without a store.
   - **`graph.hot.store`** names the durable copy: `folder`, the default, or `redis`. With `redis` and no
     store installed, or with any other value, hot deployment is off for the run, with an ERROR at startup and
     the reason in every answer.
   - **A deployment is committed before it is served.** The set is staged and gated on the instance that took
     the upload, then committed to the store, which announces it, and only then registered in one swap. A store
     that cannot be reached refuses the call with 503 and leaves nothing, here or on another instance. An
     undeployment is the store's removal, then this instance's. The store's record decides whether an upload
     changed anything and what it replaced.
   - **An instance follows the store.** An announcement names its operation - `add`, `update`, `delete` or
     `sync` - and is confirmed against the store before anything moves. An instance's own reconcile loads what
     it lacks or runs at another version, and it never removes; `delete` and `sync` are the two removals. A
     lookup reads nothing from the store. Until an instance has read its store for the first time an unknown
     graph id answers 503, and 404 from then on; a graph of a manifest is served throughout. At its start an
     instance clears the working copy of a previous run.
   - **The sync entry.** `POST /api/graph-set/sync` (`sync.graph.sets`, registered when `graph.hot.store` names
     a store): the instance announces `sync` and makes itself equal to the store, and the answer is its own
     result. The list entry names the store, lists the store's records with their status on this instance, and
     after them the sets that this instance alone runs.
   - **One hot-deployed set owns a graph id on every instance,** and the refusal has one text wherever it is
     decided - by the store's commit, or by the registry of an instance that runs the owner:
     `graph id <id> is owned by set <owner> in <store>`. A set that the instance's last reconcile found without
     a record in the store is named as `deployed on this instance only`, not as the store's. A manifest's
     graph, and every owner in the folder mode, are named as before.
   - **Tests.** `tests/hot_deployment_store.rs`, fifteen steps over a store double, the twin of the Java
     `HotDeploymentStoreTest`. Six rules were broken in turn - the owner named with the folder, a sync that
     removes nothing, no 503 before the store is read, a delete taken without asking the store, an empty list
     when hot deployment is off, a set served before its commit - and each failed a suite.
   - No behaviour change for an engine without a store, apart from the two items under *Changed*.
2. **The Redis deployment store, `mercury-minigraph-deploy-redis` - hot deployment without a shared volume
   (Increment 249; RFC-0021 in the Java repository's register).** The twin of the Java extension of
   mercury-composable #749 and of the guides of #751. A new crate, linked into a graph application and selected
   with `graph.hot.store=redis`: Redis then holds the durable copy of the hot-deployed sets, every change is
   announced over Redis pub/sub, and an instance's hot folder is its own working copy, which may be ephemeral.
   - **The store.** Two hashes that never expire for the sets' records and packages and a third for the
     ownership of graph ids, in one hash slot of a Redis Cluster, and one channel:
     `graphset:{<namespace>}:records`, `:packs`, `:owners` and `:events`. A deployment or an undeployment is one
     script, which writes or removes the package and the record and publishes the event, so no change is left
     unannounced; the script reads the store's record first, so the store decides whether an upload is an
     `add`, an `update` or the bytes already deployed, and refuses a graph id another set owns. The keys, the
     channel, the events and the two scripts are the Java extension's, character for character, so the Java and
     the Rust instances of one application can share a store.
   - **The subscription.** An instance subscribes until it is subscribed - at its start and after a connection
     that dropped, with a delay that doubles up to half a minute - and reconciles whenever the subscription is
     established. A Redis that is not there at the start does not stop the application.
   - **`graph.deployment.health`** answers from the subscription's state and makes no call to Redis: 503 with
     the reason for an instance that is not subscribed, one whose reconcile has not finished and one that
     differs from the store. Name it in `optional.health.dependencies`. The subscription's state is one value
     that the function reads once, so a 503 always carries its reason (Increment 253, the twin of
     mercury-composable #760): with the state in three fields, 1,405 of 1.38 million reads that found the
     instance unhealthy while its connection was dropped 200 times found no reason, and the function then
     answered `the reconcile is not finished` whatever the cause. A reconcile that ends after its subscription
     was lost, or after a later one was established, changes nothing: it had marked the instance reconciled
     before the reconcile of the live subscription had finished.
   - **Configuration.** `graph.hot.namespace`, the scope of the keys and the channel, the application's name
     unless set; `graph.hot.redis.*`, the connection, each key falling back to its `redis.*` form and read when
     a connection is opened.
   - *Rust port:* the engine's store calls block and the `redis` crate is asynchronous, so the store runs its
     Redis work on a runtime of its own, one thread, and a call waits for the answer there; the `redis` crate
     does not subscribe again after its connection drops, so the subscriber opens a new connection itself.
   - **Guides and claims.** The AI agent guide's section *Hot deployment without a shared volume*, with the
     design rules that are declared rather than enforced; the actuator guide's `graph.deployment.health`; the
     configuration reference's `graph.hot.namespace` and `graph.hot.redis.*`. Eleven claims join the registry,
     each pinned by a test of this repository: the one switch and its 503, the eight of the deployment store
     and the health function's. The getting-started guide and the README name the crate: the workspace
     publishes fifteen crates from the next release on.
   - **Tests.** The store's contract, the subscriber and an end-to-end suite with the engine, 12 tests. The test
     double runs no Lua, so it answers the two scripts through a twin that the suites register; with
     `MERCURY_TEST_REDIS=host:port` the same suites run against that server, where the scripts themselves
     answer, and they pass on Redis 7.4. The double gained hashes, the hook for a script twin, and a relay
     outage that ends; its relay now stores a link's handle under the lock it spawns the link under.
   - No behaviour change for an application that does not link the crate, and none for one that links it and
     leaves `graph.hot.store` at `folder`. Until this increment `graph.hot.store=redis` turned hot deployment
     off for the run, since no store existed for this engine.
3. **`mercury-ask-person`, a new opt-in crate: the engine side of the ask-a-person protocol (Increment 254;
   RFC-0022 in the Java repository's register, which is open).** The twin of the Java `extensions/ask-person`
   of mercury-composable #764. A graph that must wait for a person publishes one question in one standard
   format, `ask-person/1`, to a topic, with a signed resume link; a gateway delivers it and sends the reply to
   the graph's own endpoint; the engine verifies the reply and publishes the answer. The crate holds the
   engine's three functions, each reached with `graph.task`. Until the proposal is decided, after its live
   drive, the released hold path is ADR-0039's.
   - `ask.person` checks a node's input, gives the question an id, issues the resume token and publishes one
     `question` message. The items are the node's own, or derived from the agent loop's calls that wait. It
     fails with 503 when the question could not be published.
   - `ask.answer` verifies a reply - the token's signature, its graph and transaction, its expiry, its question,
     who answered, the screening rule, every item answered once with a value that fits its kind - and publishes
     the `answer` message before it returns. For the agent loop it also returns the decisions in the shape
     `llm.run` takes. A request without a token is not a reply and publishes nothing.
   - `notify.person` publishes one `notification` message.
   - The token is `v1.<payload>.<mac>`, an HMAC-SHA256 under `ask.token.key` over the canonical JSON of the
     graph, the transaction, the question and the expiry. `ask.token.previous-key` verifies during a rotation.
   - The crate links no Kafka client: it publishes through the route that `ask.publish.route` names, by default
     `simple.kafka.notification` of `mercury-minimalist-kafka`. The other keys are `ask.resume.url`,
     `ask.topic.question` and `ask.topic.notify`; the configuration reference lists the six.
   - One question for each suspension: `ask.person` refuses a request that is one iteration of a `for_each`,
     with 400 and before anything is published (item 4).
   - No log line and no refusal holds the token, a text of the question, an answer or a person's id.
   - *Rust port:* the HMAC is `ring`'s, which the engine's TLS stack already links, so the crate adds no crate
     to an application's tree; `ask.resume.url` is read as text, as an Event-over-HTTP target is, where Java
     parses it as a URI. The crate's README states both.

   The contract is the vector file `ask-person-vectors.json`, 105 cases, the Java repository's file byte for
   byte: the token issued and verified, the three functions with what each publishes and returns or the status
   and reason of its refusal, and what a consumer does with a message. Every case passed on the first run of
   this implementation; three expectations of the file changed in turn, and a verification that accepts every
   signature, each failed. 27 tests: 9 over the vector file with a recorder as the publisher, 17 in the modules
   and one through the platform, with seven scenarios, where every key is read from a configuration file and a
   token signed with the previous text is accepted. On crates.io from the release after 4.12.33. **Upgrade
   note:** none - an application that does not link the crate is unchanged.
4. **A task request that is one iteration of a `for_each` carries `x-iteration-index` (Increment 254).** The
   twin of the engine change of mercury-composable #764. The graph context that `graph.task` sets on every
   request - `x-graph-id` and `x-node` - gains a third header for a request that is one of several: the
   position of the element, from zero, on a node with its own `for_each`, and the position of the run on a node
   of a subgraph that a parent's `graph.extension` node runs for each element (the value of
   `model.iteration_index`). When both apply, the node's own element is the value. Any other request carries no
   such header, and the engine leaves out a value that the node's input mapping gave it, so the header's
   presence says that the request is an iteration. A function could not tell before; `ask.person` needs to
   (item 3). `graph_context_states_an_iteration` in `tests/graph_runtime.rs` holds the four cases of the Java
   `GraphContextIterationTest`; without the header the case of the node's own fan-out failed, and without the
   rule for an author's own mapping that case did. The headers guide and the skills reference describe it.
   **Upgrade note:** none for a function that reads no such header. READ: a function behind a `for_each`
   receives one more header, and a function that forwards all its headers forwards it; a node whose input
   mapping set a header of this name no longer sends that value.
5. **Three reference graphs on the hold path of RFC-0022 in the Playground example (Increment 254).** The twin
   of mercury-composable #765. The models are the Java example's, byte for byte, and stand beside
   `order-assistant` and `plan-assistant` until the protocol is proven by its live drive:
   - `contract-review` is a deterministic graph that asks: a contract clause goes to its owner as one question
     with two items, a choice and a text, mapped from a dataset node.
   - `order-assistant-next` and `plan-assistant-next` are the two agent-loop graphs on the new hold path. The
     refund, a marked write, becomes a yes-or-no item screened `human`; the model's question for the owner
     becomes a choice screened `both`.
   - The hold path is the same in the three: `ask` (`ask.person`), the `hold` checkpoint and `suspend`; a
     resumed run continues at `answer` (`ask.answer`) and `settle` routes on its result; the `gate` answers 409
     `already-answered` to a reply that finds nothing waiting; a refused reply gets the refusal's status with
     the reason in `message` and the run holds again; the outcome is a notification, for a run that asked.
   - A loop that fails after an accepted answer ends the run and is reported. These graphs do not ask again, as
     ADR-0039's did: the loop runs an approved call before the next model turn, so asking again could run a
     write twice.
   - The example links `mercury-ask-person` and `mercury-minimalist-kafka`. Its Kafka producer is off
     (`kafka.producer.enabled: false`), so the application starts without a broker; until it is on,
     `ask.person` answers 503 and the three graphs stop with that error.

   `tests/ask_protocol_graphs.rs` runs the twelve scenarios of the Java `ContractReviewTest`,
   `OrderAssistantNextTest` and `PlanAssistantNextTest`, with a recorder bound to `ask.publish.route`; three
   rules of the graphs were broken in turn on this engine - an open gate, a refusal without its status, a
   report for a run that asked nobody - and each failed its scenario. The guide of the hold path is the Java
   repository's draft, `docs/guides/ask-a-person-protocol.md`; this repository's reference is the crate's
   README and the example's `resources/graph/README.md`. **Upgrade note:** none. READ, for an application
   copied from the example: it links two more crates, `mercury-minimalist-kafka` among them, whose Kafka
   client is built with the application.

6. **`extensions/simple-inbox`: the Simple inbox, a sample gateway of the ask-a-person protocol (Increment 256;
   the sixth step of the build of RFC-0022, which is open).** The twin of the Java `extensions/simple-inbox`:
   an application on `mercury-minimalist-kafka` that keeps no store. Its flow adapter binds the question topic
   and the notify topic, under the consumer group `simple-inbox`, to the function `simple.inbox.intake`, which
   writes a folder of Markdown files (`simple.inbox.folder`, by default `/tmp/questions/inbox`). A question
   becomes a file named by the message's local time and the graph, with one `curl` command for each way to
   answer it - yes and no, each option, a text to fill in, or one command with a placeholder for each item of
   a question of several. The answer message marks the file's state line and adds who answered and when,
   whichever gateway collected the answer; a notification becomes a file of its own; a timer marks an open
   question whose expiry has passed. It is the inbox that an auto-pilot AI agent and a person screen
   together, and the sample to start from for a gateway of one's own; on the maintainer's word it is an
   application among the extensions and not an example. A message cannot write a command that runs anything
   but the reply: every word is quoted for the shell, and a resume link that would not fit on a line of the
   command is refused. It refuses what the Inbox dashboard of the language packs refuses, with status 400,
   and the flow adapter retries a refusal and writes it to the dead-letter topic `simple-inbox-dlq`. Its log
   names a message's type, outcome and file and never holds the message. The contract is the vector file
   `simple-inbox-vectors.json`, 33 cases, the Java repository's file byte for byte: what the folder holds
   after a run of messages, sweeps, restarts and a person's own changes. It passed the 31 cases of the file
   as first written on its first run, and four planted drifts each failed their case; the port then added
   two cases - which text is blank, and the order of keys - that failed in both engines until each took the
   rule. Run on a local broker beside the Java engine's
   Playground example: a question's file, the file's own command answered 200, the file marked from the
   answer message, the notification's file, the same command again answered 409, no token in a log, a
   question asked while the gateway was down written after its start, and two refused records on the
   dead-letter topic. It is not published to crates.io: it is run with `cargo run -p simple-inbox`. The
   reference is the crate's README; the configuration reference gains `simple.inbox.folder`. **Upgrade
   note:** none - a new application that nothing depends on. READ: a question's file holds its resume token,
   so whoever can read the folder can answer; the folder is given to the person and the agent who screen it.
   READ: create the two topics before the gateway starts - on a broker that creates a topic at its first
   publish, the first message of each topic reaches a gateway that subscribed earlier seconds late, one to
   five in the runs of the build, since its group assigns the new topic's partition only then (Increment
   257).

7. **A comment travels: the protocol's `comment` type, its contract and the Simple inbox's half (Increment 259;
   the eighth step of the build of ADR-0043 in the Java repository's ledger).** The twin of the Java change,
   mercury-composable #774. A comment is the fourth message type of the format `ask-person/1`. A gateway, not
   the engine, publishes it to the notify topic, so that a comment or a hand-over that is written in one gateway
   shows in the others. It names its question, its `text`, who wrote it (`by`, in the shape of an answer's
   `answered_by`) and optionally `refer_to`, the name of whoever is asked to follow up. It answers nothing: it
   carries no token, the engine does not read it, and the graph stays suspended. `ask-person-vectors.json`
   states what a consumer does with a comment - 109 cases, the Java repository's file byte for byte - and
   `MessageCheck` of `mercury-ask-person` says what a comment needs; the crate exports `COMMENT`, and
   `ask.person`, `ask.answer` and `notify.person` are unchanged. In the Simple inbox a person or an agent writes
   a comment as a line of its own under a file's comments heading, `- YYYY-MM-DD HH:MM name: text`, and an agent
   signs as `name (ai)`; a text that begins with `@` and a name asks that one to follow up, so `@ai` and
   `@human` hand the question over. The sweep reads the comments of the open questions every 30 seconds and
   publishes the ones it has not published through `simple.kafka.notification` to the topic of the new key
   `simple.inbox.comment.topic`, the notify topic by default. A comment's id is computed from the question and
   the line, so the file is all that the gateway needs: after a restart the same line is the same comment. A
   comment of another gateway becomes one line of its question's file,
   `- YYYY-MM-DD HH:MM [gateway] name (kind): text`, and a line whose name begins with a bracket is never
   published. The maintainer confirmed the event flow and agreed where a comment goes and that the sweep
   publishes, which the Java repository's design spec records as R20. `simple-inbox-vectors.json` holds 55
   cases, 22 of them new, the Java repository's file byte for byte: the port passed them on its first run, and
   the six drifts that were planted in the Java module failed the same cases here. The SHA-256 of an id is
   `ring`'s, which the workspace links already, and a comment line's time is read in the machine's zone by the
   zone library the crate has. Run on a local broker beside the Java engine's Playground example: a hand-over
   written into a file was on the notify topic at the next sweep, a comment of another gateway sent twice became
   one line, nothing was published twice, a comment written just before the reply was published after the
   answer, and the log held neither a token nor a comment's text. The guide, the configuration reference and the
   crate's README state it. **Not built in this change:** the Inbox dashboard's half in the two language packs.
   **Upgrade note:** none for a released version - the protocol is not released. READ: the hint under a file's
   comments heading has changed; a sweep now reads the file of every open question; the Simple inbox publishes
   to the notify topic, so its Kafka principal needs the right to write there; `InboxSweep::over` and
   `SimpleInbox::sweep` answer with the comments beside the expired files, for code that calls them itself.
8. **The bundle holds the Inbox page, the web application's second module. No engine offers it yet (Increment
   262; the second step of the build of RFC-0024 in the Java repository's register, the twin of
   mercury-composable #778).** The page of the ask-a-person protocol's Inbox dashboard: the questions that wait,
   a question with the control for each of its items, the comments of every gateway, the history and the
   transcripts. It is written in the Java repository, against the Inbox Dashboard API that the language packs
   serve, and deployed here by that repository's `npm run release:all`. An engine shows it once it relays the
   page's calls to the dashboard, which is the next step of that build; until then `get.ui.config` names no
   inbox among its modules, the page registers none, and nothing that a user sees changes.
   - **The files.** A chunk of its own, `inbox-<hash>.js` of about 35 kB with its stylesheet, which needs React
     and the router and nothing of the Playground. The entry, the router's chunk and the Playground's chunk
     have new names: the shell gained a request and a stream helper, and the Playground lists the page's other
     views at the foot of its Tools menu. The help mirror and the notices file are unchanged.
   - **No source of a crate changed.**
   - **Checked.** The deployed files equal a fresh build of the Java branch, file for file.
     `tests/home_page.rs`: every asset that the entry page names is in the bundle, and none is the
     Playground's. The suites of the engine crate and the Playground example. The page itself was checked in
     the Java repository: its tests on a stand-in for the dashboard, and a browser against the Node.js pack's
     dashboard beside the Java engine.
   - **Upgrade note:** none.

9. **An engine offers the Inbox page: the relay and the stream relay, behind `inbox.ui.enabled` (Increment 263;
   the third step of the build of RFC-0024 in the Java repository's register, the twin of
   mercury-composable #779).** The Inbox dashboard runs in a language pack, and an entry of `rest.yaml` cannot
   name a function of another process. With
   [`inbox.ui.enabled: true`](docs/guides/configuration-reference.md#inbox-ui-enabled) the engine crate relays
   the page's calls to the dashboard, names `inbox` among the modules of `GET /api/ui/config` - in development
   mode and outside it - and the web application shows the page at `/inbox`. The switch is off by default.
   - **The relay** (`relay.inbox.config`, `.messages`, `.message`, `.answer`, `.comment`, `.transcripts` and
     `.transcript`) is one function under seven routes, each the dashboard's route behind `relay.`. It sends the
     request as REST automation built it to that route, which the Event-over-HTTP map leads to the dashboard,
     and returns the reply's status, headers and body as they came. It reads no header and holds no data: the
     dashboard resolves who is at the page from each request.
   - **The stream relay** (`relay.inbox.events`) is an interceptor behind the `stream: true` entry of
     `GET /api/inbox/events`. It sends the request on with the caller's reply address, so the dashboard's events
     reach the browser as Server-Sent Events through the engine.
   - **A route that the map does not name answers 503** with the route to configure, and the engine writes one
     warning at start-up that lists such routes. With the switch off the functions do not register, their
     entries are skipped at start-up, and the calls answer 404.
   - **The Playground example carries all of it:** eight entries under `/api/inbox/` with their response
     headers (`header_inbox`, and `header_stream` for the stream) in `rest.yaml`, two entries that return the
     page for `/inbox` and below, the dashboard's eight routes in `event-over-http.yaml` (`inbox.peer.host`,
     `inbox.peer.port`), and the switch, off, in `application.yml`. The starter template and the
     distributed-cache example are unchanged.
   - **Checked.** `tests/inbox_relay.rs`, a test binary of its own in lock-step with the Java `InboxRelayTest`,
     through the HTTP edge on stand-ins for the dashboard; eleven planted defects were each caught. With the
     dashboard of each language pack behind this engine - its inbox in memory, nobody signing in - fifteen
     calls of the API answered the same on the direct path and through the relay, and the stream replayed the
     record. In a browser, the page served by this engine listed the questions, received one by the stream,
     sent an answer, and opened a question again after a reload; outside development the page fetched no file
     of the Playground.
   - **Declared.** The page has no sign-in of its own until a later step, so it works with a dashboard that
     asks nobody to sign in. A refusal's JSON has the engine's key order, since the engine's REST automation
     writes it. A dashboard that is down answers a relayed call with 500 and the message of the engine's HTTP
     client, which holds the dashboard's address, as every Event-over-HTTP call does for a peer that is down.
   - **Upgrade note:** none for an application that does not want the page. One that does copies the entries,
     the map and the switch from the Playground example, and runs the Inbox dashboard of a language pack.

### Changed

1. **One switch, `graph.hot.deploy`, governs hot deploy and undeploy - `graph.hot.undeploy` is retired
   (Increment 248; the twin of mercury-composable #748).** Hot deployment had two switches: `graph.hot.deploy`
   registered the deploy entry, `graph.hot.undeploy` the undeploy entry, and either of them registered the list
   entry and made the engine read the hot folder. `graph.hot.deploy` now registers the three entries and makes
   the engine read the folder at startup and on demand. `graph.hot.undeploy` decides nothing: a configuration
   that sets it gets a WARN at startup that names the one switch and says what the run does. With the switch on
   and hot deployment turned off for the run - a folder that is refused, a durable copy that is not there - a
   deploy and an undeploy answer 503 as before, and the message now gives the reason after the key:
   `hot deployment is off on this engine (graph.hot.deploy) - <reason>`, where it read `hot deploy is off on
   this engine (graph.hot.deploy)` and `hot undeploy is off on this engine (graph.hot.undeploy)`. The shipped
   `application.yml` of the Playground example and of the graph starter template no longer carry the retired
   key, and their `rest.yaml` holds the sync entry. The Playground bundle and its help pages are deployed from
   the Java repository's `main` and are byte for byte the Java engine's, source maps apart: the Deploy view
   names one key, names the store and has a Sync action behind a confirmation. The starter template's scripts
   are the Java repository's: `deploy-graph-set.mjs --folder <dir>` deploys every package of a folder,
   `--sync` posts the sync, and both scripts read a 503 by the engine's words.
   **Upgrade note - ACTION:** remove `graph.hot.undeploy` from the configuration. Two settings change what the
   engine does. With `graph.hot.deploy=true` and `graph.hot.undeploy=false` the undeploy entry is now served:
   an installation that wants deployments and no removals refuses the undeploy path at its gateway. With
   `graph.hot.deploy=false` and `graph.hot.undeploy=true` hot deployment is now off: the hot folder is not read,
   so the sets it holds are not served (404) and none can be removed. An installation that kept this setting as
   a frozen release with a way to remove a set turns `graph.hot.deploy` on and refuses the deploy path at its
   gateway. With both `true` or both `false` nothing changes. A caller that matched the text of the 503 reads
   the new text.
2. **`GET /api/graph-set/deployed` answers 503 with the reason when the switch is on and hot deployment is off
   for the run (Increment 248; the twin of the engine change in mercury-composable #750).** With a hot folder
   that is refused, or with `graph.hot.store` naming a store that is not installed, a deploy and an undeploy
   answered 503 while the list answered 200 with no sets - an answer that read as an engine with nothing
   deployed. The list now answers as the other entries do.
   **Upgrade note - READ:** a caller that reads the list of an engine in that state gets 503 where it got an
   empty list. An engine whose hot deployment works, and one whose switch is off (404), answer as before.
3. **The graph state store runs on a Redis Cluster - `mercury-minigraph-state-redis` connects through
   `mercury-redis-connection` (Increment 252; the twin of mercury-composable #757).** The suspend and resume
   state store had a client of its own, for a regular Redis only: pointed at a node of a Redis Cluster, the
   first record whose key belongs to another node was refused (`Moved: 9361 127.0.0.1:17001`, with a
   standalone client forced onto a cluster node). It now connects through the shared crate, as the cache and
   the deployment store do: `redis.cluster.detect=auto`, the default, asks the server which one it is, and
   otherwise `redis.cluster.mode` decides. Every operation of the store is one command on one key, so on a
   cluster the client sends it to the node that owns the key's slot and the records of a graph are spread
   over the shards. The record's key and its bytes are unchanged, so a mixed fleet - Java and Rust, old and
   new - and the records written before the upgrade are unaffected. The consume-once fallback for a server
   older than Redis 6.2 is one script that pairs `GET` with `DEL`, the Java store's text, in place of a
   `MULTI/EXEC` transaction; the guarantee is the same. The store's statuses and texts are unchanged. Run on
   Redis 7.4.12 in containers: `redis_state_store_topology.rs`, forty records under both consume strategies,
   on the test double, on the primary of a pair with a replica and on a cluster of three masters with a
   replica each; a failover of the pair with the open connections dropped (no failed command, where the
   store's own client failed one with `broken pipe`); a manual failover of a cluster shard (no failed
   command); a cluster master stopped (one command timed out, every write accepted after 6.9 seconds); in
   each, every record suspended before the failover resumed after it. **Upgrade note:** the store now reads
   `redis.username` and the three `redis.cluster.*` keys, which it ignored, and `redis.heartbeat.ms` applies
   to its connection: an application whose `redis.*` keys name a cluster for its cache now has its state
   store on that cluster too, which is the purpose. With `redis.cluster.detect=auto` the store sends one
   `INFO cluster` at its first connection. A Redis ACL user of the store on a server older than 6.2 must be
   allowed `EVAL`, where it needed `MULTI` and `EXEC`. An application that depends on
   `mercury-minigraph-state-redis` gets `mercury-redis-connection` with it.
4. **The Playground UI is a shell and modules: one entry page in every environment, the Playground loaded on
   demand, a home view outside development, and the two legacy WebSocket consoles retired (Increment 261; the
   first step of the build of RFC-0024 in the Java repository's register; the twin of mercury-composable #777).** Until
   now the engine chose between two pages on the server: the Playground's when `app.env` is `dev`, and a plain
   service page otherwise. The web application, which is built in the Java repository and deployed here, was
   one piece, so a page that showed it fetched all of it.
   - **The shell asks the engine what the application is.** A new function, `get.ui.config`, bound to
     `GET /api/ui/config`, exists in every environment and answers with `dev` (true when `app.env` is `dev`),
     the application's `name`, the `panel_name` (`playground.panel.name`, in development mode alone) and the
     `modules` on offer (`playground`, in development mode alone). The page calls it once at its start and
     registers its modules from the answer. An answer that does not come is read as no development mode and
     no module. The answer is a courtesy to the page and no gate: every Playground service stays absent
     outside development, as before.
   - **The Playground is the first module, in development mode alone.** Its two playgrounds keep their
     addresses, `/` and `/json-path`, and nothing that a developer sees there changes. Its code is a chunk of
     its own, and its connection manager is inside it, so a page outside development opens no WebSocket.
   - **Outside development the page shows a home view:** the application's name and the links to `/info`,
     `/info/lib`, `/info/routes`, `/health` and `/env`. It takes the plain service page's place.
   - **One entry page.** `get.index.html` serves `resources/template/webapp.html` in every environment and
     writes nothing into it: `knowledge_graph::rest::ENTRY_PAGE`. `PLAYGROUND_PAGE`, `PLAIN_PAGE`,
     `PANEL_NAME_TAG` and `with_panel_name` are gone, with `template/playground.html`, `template/index.html`
     and the crate's `public/index.html`. The page has the same place in both engines: in the Java engine
     three jars carry a `public/index.html`, so the entry page cannot have that name there.
   - **A reload on a view returns the page.** The shipped `rest.yaml` files bind `get.index.html` to
     `/json-path` as well.
   - **The two legacy WebSocket consoles are retired** (the maintainer's ruling on RFC-0024): the pages
     `ws-graph.html` and `ws-json.html`, the function `get.ws.html`, its `/api/ws/{id}` entry and the two
     links in the Quick Links menu. The Playground's own WebSocket paths are unchanged.
   - **The bundle** is the Java repository's, deployed by its `npm run release:all`: a page outside
     development loads five files of about 239 kB together, where every page loaded about 1,265 kB.
   - **Checked.** `tests/home_page.rs` and `rest::tests`; the suites of the engine crate, the two examples
     whose `rest.yaml` changed and the starter template; clippy over the workspace. In a browser, in
     development mode and with `app.env=prod`: the files a page fetches, the config call, the home view, a
     reload on `/json-path`, and a renamed panel whose name holds markup, shown as text.

   **Upgrade notes.**
   - **ACTION - add the config entry.** An application with a `rest.yaml` of its own adds the entry for
     `get.ui.config` at `/api/ui/config`. Without it the page shows the home view in development mode too,
     and the Playground does not appear.
   - **ACTION - `GET /api/ws/graph` and `GET /api/ws/json` are gone** and answer 404. Remove the
     `get.ws.html` entry from a `rest.yaml`; one left in place is skipped at start-up with a warning.
   - Add the entry that binds `get.index.html` to `/json-path` to have a reload there return the page.
   - Outside development `get.index.html` serves the web application's entry page where it served the plain
     page. The page fetches its files from `/assets/` and calls `/api/ui/config`; the Playground's chunks are
     files of the bundle, as its assets were, and are not fetched.
   - The engine crate carries no `public/index.html`. An application that does not route `get.index.html`
     and has no `resources/public/index.html` of its own answers 404 at `/`, where it showed the plain page.
   - Code that used `knowledge_graph::rest::PLAYGROUND_PAGE`, `PLAIN_PAGE`, `PANEL_NAME_TAG`,
     `with_panel_name` or `get_ws_html` no longer compiles: the page is `ENTRY_PAGE`, and the panel name is
     the `panel_name` of `ui_config`.

### Fixed

1. **A key set under `graph.hot.deploy` in a configuration file turned hot deploy off - the throttle is renamed
   `graph.hot.throttle`.** Configuration names are hierarchical: the reader builds one tree from every file, so a
   key holds a value or other keys, never both. The throttle of the hot folder was named
   `graph.hot.deploy.throttle`, under the deploy switch. Set in `application.properties` or `application.yml`
   beside `graph.hot.deploy: true`, it replaced the switch's value with a group: the switch read as off, the
   deploy entry was not served, and no line said why. The Playground example's `application.yml` carried the key
   under the switch, commented out, and the configuration reference recommended it for a network volume. In
   4.12.31 to 4.12.33. The key is now `graph.hot.throttle`, beside the switch. A key set under
   `graph.hot.deploy` or `graph.hot.undeploy` is reported at startup with an ERROR that names the switch and the
   key, and the old name is still read where it never had the effect, as a `-D` runtime argument, with a WARN.
   No test had set the key from a file; seven tests of `hot_deployment.rs` do, in a properties file and in a
   YAML file, and with the old name back under the switch three of them fail. The configuration reference
   states the rule for every key (*Naming a key*), and the Playground's help page names the new key. The twin
   of mercury-composable #743, with the same key, the same lines in the log and the same bundle.
   **Upgrade note - ACTION:** an installation that sets `graph.hot.deploy.throttle` renames it
   `graph.hot.throttle`. In a configuration file the old name turns hot deploy off, as before, and now with an
   ERROR in the log; as a runtime argument it keeps working, with a WARN. An installation that never set the
   throttle changes nothing.
2. **The Playground bundle is built with Vite 8.4.4, the version the webapp's lock file names (Increment 247).**
   The twin of mercury-composable #746. A security update of the bundler in the Java repository, where the
   webapp's source lives, moved its lock file from Vite 8.3.5 to 8.4.4 - for GHSA-p4f5-76q4-ffq7, critical, in
   Vite's development server when it is exposed to a network - and rebuilt no bundle file. The advisory is in
   a development tool: nothing of the development server is compiled into the files this engine serves. The
   bundle is rebuilt from the lock file, with Rolldown 1.5.1 in place of 1.2.15, and deployed here with
   `npm run release:rust`: the seven JavaScript chunks, the application's stylesheet and the entry page change;
   the two vendor stylesheets and the notices file are unchanged. The copy is byte for byte the Java engine's,
   source maps apart. In a Chromium browser, served by the Java engine, the rebuilt and the previous bundle
   give the same page at every step of one scenario. No behaviour change. **Upgrade note:** none; an
   installation that copies the bundle's files out of the binary's resources copies the new file names.
3. **The store of sync-over-async runs on a Redis Cluster (Increment 252).** The rendezvous store built a
   standalone connection whatever the two `soa.redis.cluster.*` keys said, while the configuration reference
   lists them among its keys and the Java store follows them. On a cluster of three masters 288 of 400 steps
   of the store failed with `Moved`. It now builds its connection as the cache does, from the two keys. Every
   command of the store is on one key, but the cleanup's `DEL` of the route and the queue, which the cluster
   client sends to the node of each key; the wake-up `PUBLISH` reaches a subscriber on any node through the
   cluster bus. On the same cluster: 400 of 400 steps, and 40 of 40 wake-ups received; on a regular Redis
   the same. **Upgrade note:** an application whose `soa.redis.*` keys, or the plain `redis.*` keys they fall
   back to, name a Redis Cluster now has its store there, which is the purpose. An application on a regular
   Redis changes nothing.
4. **A regular Redis that fails over by a role swap is followed - the shared connection is opened again on a
   `READONLY` reply and the refused operation is sent once more (Increment 252; the twin of
   mercury-composable #758 and #759).** A regular Redis with replicas fails over by promoting a replica, and
   a managed service then moves its primary endpoint. Where the old primary stays up as a replica and the
   connection to it stays open - a planned failover - every write on that connection was refused with
   `READONLY You can't write against a read only replica`, for as long as the application ran: nothing drops
   and nothing times out, and the client reconnects only after a lost connection. Found by a live probe on a
   primary with a replica behind a relay that plays the endpoint: 30 of 30 writes of the state store refused
   over 15 seconds, and a suspended workflow could not resume. `mercury-redis-connection` now opens the
   managed connection again on that reply, through the endpoint, and sends the refused operation once more.
   The server refused it before running it, so it is never applied twice, which is why the rule holds for an
   operation that is not idempotent, where the retry after a lost connection does not. The refusal has four
   forms, each asked of a server (Redis 7.4.12 and 6.2.11): the reply to a plain write; the reply to a
   script at its first write, which a server older than Redis 7 wraps in the script's error; a write queued
   in an atomic block, which the server then discards at `EXEC` and the `redis` crate reports as an aborted
   transaction; and an `EXEC` that names the reason. A plain batch of several commands is refused command by
   command, so it is sent again only when it is idempotent - the cache's `MPUT`; otherwise the connection is
   opened again and the caller sees the refusal. A connection younger than one second is kept, so a server
   that stays read-only costs one reconnect a second and not one per command. The refusal is classified 503
   `Redis unavailable - READONLY ...`, where it was 500. With the rule, on the same pair: the state store's
   writes 30 of 30 accepted and every suspended record resumed; the queue push of sync-over-async, an atomic
   block, 36 of 36 accepted with the queue holding 36, where 28 of 28 after the swap answered 500 with the
   block not recognised. A failover that drops the connection was followed before and is unchanged.
   `read_only_failover.rs` pins the rule on two test doubles behind a relay that can be led to the other
   one, eight tests; `cache.rs` pins the cache's 503. The test double now takes the role of a read-only
   replica (`REPLICAOF`), refuses a queued write and discards its block as a server does, and answers a
   refused script by its version. **Upgrade note - READ:** a write that a read-only replica refuses replies
   503 where it replied 500 with the server's text, and is sent again once: an application that pointed a
   writing client at a replica on purpose gets the 503 and one reconnect a second.
5. **The health probe of an application that only produces takes the template's
   `enable.ssl.certificate.verification` (Increment 255; the twin of mercury-python #122 and mercury-nodejs
   #177).** `kafka.health` of `mercury-minimalist-kafka` builds its probe from the consumer's template, and
   from the producer's when the application only produces. From the producer's template it takes how the
   cluster is reached and nothing else, by the names of the keys: `bootstrap.servers`, `client.id`, and the
   keys that begin with `security.`, `sasl.` and `ssl.`. The switch for the verification of the server's
   certificate begins with none of them. A producer whose template switched the verification off reached its
   cluster while the probe verified, so `/health` reported a working cluster as down. In 4.12.12 to 4.12.33.
   The probe now takes the switch. An application with a consumer was not affected: its probe takes the
   consumer's whole template. The filter is a function of its own, and
   `the_probe_of_a_producer_keeps_the_certificate_switch` holds what it keeps and what it leaves out.
   **Upgrade note:** no action.

6. **A header that a `rest.yaml` section adds is sent once, however its name is written (Increment 264).** A
   `headers` section's `add` kept a name as it was written, while the maps that a response is built from hold
   lowercase names. A name written with capitals was therefore a second key beside a header that was already
   there, and both went out: `Cache-Control: no-cache, no-store` in a section gave a Server-Sent Events stream
   two `cache-control` headers, the section's and the stream's own default `no-cache`, and a header that a
   function set went out beside the section's. The guide has said that header names are matched without
   regard to case. In 4.9.0 to 4.12.33. The loader now holds an added name in lower case, as the Java engine's
   loader does, so the section's value takes the place of the default and of the function's. Seen on the
   relayed stream of the Inbox page in the live run of Increment 263. A header goes out under a lowercase
   name in any case, so nothing else that a client sees changes. `an_added_header_is_held_under_its_lowercase_name`
   holds the loader; two tests of a streamed response and the relay's test hold the wire, and each fails with
   the name kept as written. **Upgrade note:** no action for a function that reads a request header through
   `AsyncHttpRequest::header`, which matches without regard to case. One that read the raw header map for a
   name which a section's `request.add` wrote with capitals finds the name in lower case.

7. **The bundle: the Inbox page counts what is unread the same after a reload (Increment 264; the twin of
   mercury-composable #780).** The page counted the unread messages among the rows it held, and a view
   reads the list it shows and no more: after a reload on a question's page the count was empty until the
   inbox or the history had been opened. A device that was here before now reads the Inbox Dashboard API's
   replay from its baseline once the stream is ready. The fix is written in the Java repository and deployed
   here by its `npm run release:all`: the Inbox's chunk is `inbox-BVRZ6G_T.js`, and the entry and the
   Playground's chunk are the earlier ones under new names, `index-C8k3Fxbj.js` and `playground-dvbyKKyR.js`.
   The deployed files equal a fresh build of the Java branch, file for file. **Upgrade note:** none.

8. **An error that the REST edge answers for an entry carries the entry's CORS headers (Increment 265).** An
   entry with a `cors` block answered its 200, and an error that its function gave, with the block's
   `headers` lines, and an error that the edge itself answered - the 408 of the entry's timeout, the 401 of a
   refused authentication - without them. A browser does not show a page on another origin the status or the
   body of a response that lacks them, so the page saw a network error where the engine had said what went
   wrong. In 4.9.0 to 4.12.33. The Java engine puts the CORS headers on the response before it looks for the
   service and writes every later error to that response (`HttpRouter.routeRequest`); this engine built such
   an error with its content type alone. The error now carries the `headers` lines of the entry's `cors` block
   and no other header of the entry - no echo of the correlation id and no header that the entry's `headers`
   section adds - as the Java engine's does, read on a running one. An entry without a `cors` block, the 404
   of an unknown URL, the 405 of a wrong method and the preflight answer as they did. Found by an outside
   contributor's report against the Python pack (mercury-python #129); the packs are fixed by mercury-python
   #130 and mercury-nodejs #181. `an_edge_error_carries_the_cors_headers_of_its_entry` holds the timeout, the
   timeout of a streaming entry and the refused authentication, and fails without the change.
   **Upgrade note:** no action.

### Security

1. **A draft's OpenAPI document is saved under a file name that follows the rule for a graph id (Increment 244;
   the twin of mercury-composable #735).** For a session's draft, `GET /api/openapi/session/{sessionId}` wrote
   the root node's `name` into the `Content-Disposition` header as it was typed, and the Playground's Schema
   panel saved the document under whatever the header held up to a `"` or `;`. A member of a session could
   therefore choose the name and the extension of the file that another member saved: a draft named
   `notes.html";` was offered as `notes.html`. The engine now writes the name by the rule for a graph id -
   letters, digits, `-` and `_` are kept and every other run of characters becomes one hyphen - and the panel,
   in the bundle deployed with this change, applies the same rule to the header's name and writes the `.yaml`
   extension itself. A deployed graph's document is unchanged: its id already follows the rule. This is a
   dev-mode route. **Upgrade note:** a draft whose name holds a space or another character outside the rule is
   saved under a different file name than before - `My Draft` as `My-Draft.yaml` - and the document's title
   keeps the name as it was typed.

### Documentation

1. **The ADR ledger lists only the decisions in force; the superseded entry moves to
   `docs/arch-decisions/ARCHIVE.md` (Increment 245; the twin of mercury-composable #742).** ADR-0002, superseded
   by ADR-0019, moved from `ADR.md` to a new `ARCHIVE.md` beside it, whole. The ledger now holds 19 entries, all
   in force. The link between the two files is repaired in both directions: ADR-0002's `Superseded by` link
   points into the ledger, and the `Supersedes:` link of ADR-0019 points into the archive. The two accepted
   entries that a later ADR amends stay. This is the ledger rule of agent-memory v4.43.0, which that upgrade left
   open here. **The AI contract snapshot carries the archive.** The ledger is packaged into the snapshot, whose
   build fails on a relative link to a page it does not carry, so `ARCHIVE.md` is added to
   `resources/skill/files.list` and to `snapshot_test.rs`'s fixed list, and to the site navigation. The snapshot
   holds one more file. No decision text changed, and no behaviour changed.
2. **The guides recommend the deployment store for production and the folder for local development and tests
   (Increment 250; the twin of the guide texts of mercury-composable #755).** The folder mode, the default,
   needs one engine and one folder and nothing else. The deployment store follows the cloud-native principle
   that a pod's local storage is ephemeral: an instance's folder is a working copy that it may lose, and the
   installation needs no network file system and no shared persistent volume. The recommendation is the
   maintainer's, stated in the Java repository with the promotion of RFC-0021 to its ADR-0042. It is in the AI
   agent guide's sections on hot deployment and on the deployment store, with a row in the comparison of the
   two modes; in the configuration reference under `graph.hot.store` and `location.graph.deploy`; in the
   first-graph guide; in the crate's README, which names the ADR; in the root README and the getting-started
   guide, where the crate is listed; and in the starter scripts' README, which is the Java repository's file.
   The default stays `folder`, and no behaviour changes.
3. **One Test Reports page in place of the reports' navigation entries (Increment 251).** The left panel of the
   site's Reference tab listed the test reports one by one, twelve entries. It now has one entry, Test Reports:
   a page that lists the 13 reports in three groups - interoperability between the runtimes, AI agents and the
   AI companion, observability - each under a heading of its own with its date, what it covers and a link, so
   the page's table of contents is the list of reports. The report on the canonical package, which the
   navigation never listed, is on it, and the page points to the Java repository's page for the runs that are
   recorded there. A report's own page keeps the Reference tab and the left panel, with Test Reports
   highlighted and a link back to the list, through a build hook (`scripts/site_navigation.py`, the Java
   repository's file) and one rule in the site's stylesheet. A new check, `scripts/check-test-reports.py`, runs
   in the `docs` workflow and fails when a report has no entry on the page. No report's address changes.
4. **The texts name the decision of the ask-a-person protocol in place of an open proposal, and the site gains
   the guide *Ask a Person on a Topic* (Increment 258; the twin of the texts of mercury-composable #773).** The
   maintainer accepted RFC-0022 in the Java repository after
   the protocol's live drive on both engines: it is ADR-0043 of that repository's ledger, and it supersedes that
   ledger's ADR-0039. This repository's ledger gains no entry. The root README, the configuration reference, the
   reserved names, the READMEs of `extensions/ask-person`, `extensions/simple-inbox` and the Playground example,
   the crate documentation of the two extensions, the `description` of their manifests and the comments of the
   example's and the Simple inbox's configuration said that RFC-0022 is open; they name the decision, with its
   ledger. The crate's README says that the protocol is accepted and not released yet, and that ADR-0039's
   extensions stay in the language packs until they are retired. The example's READMEs say that its three
   graphs on the new hold path were driven live on this engine on 2026-12-25. **The guide**
   (`docs/guides/ask-a-person-protocol.md`, under *Layer 3* of the site) is the twin of the Java engine's page:
   the flow, the question, the reply and the answer, the hold path a graph wires, the design rules, the Simple
   inbox with the rules by which an agent and a person screen it, and how to run the reference graphs. Its text
   is the Java page's; what differs is this engine's - the crate and how an application links it, the YAML key,
   the run commands, the test, and a note that the topics are created before the Simple inbox starts. Pages
   that this site does not have are linked on the Java site. The page is in `docs/llms.txt` and in the AI
   contract snapshot, which holds one more file, and the READMEs of the two crates and of the example's graphs
   point to it. The graph models are unchanged, and no behaviour changes.
5. **The guide *Ask a Person on a Topic* and the Simple inbox's README say that the Inbox dashboard takes
   comments (Increment 260; the twin of the texts of mercury-composable #775).** The dashboard's half of the
   protocol's `comment` type is built in the two language packs (mercury-python #125, mercury-nodejs #179), so
   three sentences that said it is not built say what is: the type is built in both gateways, the Simple inbox
   of both engines and the Inbox dashboard of both packs. The dashboard publishes the comments that people
   write in it, keeps the comments of every gateway, and assigns a question to whoever its latest comment with
   a `refer_to` names. The guide links the section *Comments and follow-up* of the Inbox Dashboard API on the
   Java site. No behaviour changes.

---
## Version 4.12.33, 12/10/2026

The lock-step twin of Java 4.12.33, in three themes. **Credentials and personal data in the application log
(ADR-0040 in the Java repository's ledger, raised as RFC-0019):** the engine masks what its own lines write, as a
best effort, by the rules that the Java engine and the two language packs share. The trace path of an inbound
request holds no query string (Security 2); a URL written to a log line or a trace annotation passes through
`util::mask_url` (Added 1, Security 3); the API fetcher's header logs mask four credential headers (Security 4); a
refusal names the key and not the value, and three lines write no payload (Security 5 and 6); the trace record is
written whatever the log level says (Changed 1); the new crate `mercury-log-masking` is an elective filter for an
application's own lines, on a public `PlatformLogger` (Added 2); and the observability guide says what the log
holds, what the engine masks and what it leaves as it is (Documentation 1 and 2). **Publishing to Kafka:**
`simple.kafka.notification` answers on delivery and holds no worker for a broker's acknowledgement, through
`PostOffice::answer_later` (Changed 2, Added 3); the shipped producer template asks for an idempotent producer that
sends without a wait, and the library replaces a producer that the Kafka client has stopped (Changed 3); and the
`minimalist-kafka` guide says how a bulk sender is paced and how the producer is tuned (Documentation 3). **The
HTTP client's trace:** the answer of `async.http.request` carries the client's annotations and says how long the
call took (Fixed 1 and 2). Two lockfile bumps: `pin-project-lite` 0.2.19 and `serde_json` 1.0.157 (Security 1 and
7). Three parts of the Java release have no counterpart here: the dispatch mailbox that no longer holds the event
loop - in this engine a full mailbox makes the sender await - the live invocation observers, and a SonarQube round
on Java code. The workspace publishes fourteen crates from this release on: `mercury-log-masking` is the new one,
and the getting-started guide counts it (Documentation 4). The Python and Node.js language packs release 4.12.33
too, from 4.12.31, with their half of ADR-0040.

**Upgrade notes - ACTION:** an Event-over-HTTP target, or a `server.url`, that holds a user id and a password is
refused: take them out of the URL, and send an access token or an API key in the entry's `headers` or in
`server.header[]` (Security 5). **READ:** an application on the bundled producer template gets an idempotent
producer that sends without the client's 5 ms wait, and a cluster that refuses the producer its id stops it at the
first record: set `KAFKA_ENABLE_IDEMPOTENCE=false` there, and `KAFKA_LINGER_MS=5` with it (Changed 3); a sender that
relied on five records in flight bounds its own requests (Changed 2); a trace path holds no query string, and a URL
in a line or an annotation holds neither a query string nor a user id, so a dashboard query, an alert or a test
that matched one is to be read again (Security 2 and 3), as is a log search that matched the reason of
`Graph traversal aborted:` (Security 6); a graph that read the value of a `Cookie`, `Set-Cookie` or
`Proxy-Authorization` header from the fetcher's header logs gets `***` (Security 4); an installation that runs at
`warn` or above gets one record for each function of a traced request (Changed 1); the record of
`async.http.request` gains `annotations.destination` and `exec_time` (Fixed 1 and 2); Cargo moves `serde_json` in
an application's lockfile to 1.0.157 or later, and an application that pins an older one lifts the pin (Security
7). Each entry carries its own note.

### Added

1. **`util::mask_url` prepares a URL for a log line or a trace annotation (Increment 230; RFC-0019 in
   mercury-composable, the first step of its build).** A user id and password are written as `***`
   (`https://***@host/path`), and the query string and a fragment are left out. The function works on the text and
   not through a URI parser, so a `redis://`, `mongodb://` or `jdbc:` URL is read as an `https://` one is, and it is
   public, for the application that writes a connection URL in a line of its own. It is a best effort for the shapes
   the rule recognises: a path is written as it is, a password with an unencoded `/`, `?` or `#` ends the authority
   early, as RFC 3986 reads it, a text without `://` has no authority for the rule, and a text that holds a list of
   URLs is split by its caller (Increment 231). `mask-url-vectors.json` holds the rule and those limits in 36
   vectors, byte for byte the same in the Java engine. The engine's own lines pass through the function
   (Security 2 and 3). **Upgrade note:** none.
2. **`mercury-log-masking`, an elective filter for the application log, and a public `PlatformLogger` (Increment
   237; RFC-0019 in mercury-composable).** The engine's logger, `platform_core::logging::PlatformLogger`, is public
   with `from_config()`, which builds it as `logging::init()` does, and `max_level()`: an application that installs
   a logger of its own before the engine starts, with the engine's inside, has it for the whole process, and
   `init()` leaves it in place. The new crate `mercury-log-masking` (`extensions/log-masking`) is that wrapper,
   with rules: `log_masking::install()` reads the application's `log-masking.yaml` and applies its rules to a
   line's message - a text, or each text value of a message that is a JSON object, the trace record among them,
   which keeps its shape and its keys - before the engine's logger writes it. A rule is a name, a regular
   expression and a replacement (`***` by default), and it replaces what its pattern matches or, with a capture
   group, its first group only, so `password=sample-word` is written `password=***`. A text longer than
   `masking.max.length` (8192 characters by default) is cut at that length and marked. A rule file that is not
   there, or a pattern that does not compile, is an error of `install()` that names the key at fault and, returned
   from `main`, stops the start. It is a best effort that an installation extends or replaces, and not a detector
   of credentials or of personal data: it masks what its rules match and does not reach the `context` block of the
   JSON formats or a line that does not pass through the logger. `log-masking-vectors.json` holds the rules in 27
   texts, 6 structured messages and 15 refused rule files, byte for byte the same in the Java engine's module. See
   [Log Masking](docs/guides/log-masking.md). **Upgrade note:** none - nothing is masked until an application calls
   `install()`, and `logging::init()` behaves as it did.
3. **`PostOffice::answer_later` hands a function's answer to its worker as a future (Increment 241, ADR-0020).** A worker runs
   one function at a time and answers the caller when the function returns, so a function that waits for something
   outside the engine - a broker's acknowledgement - held its worker for the wait. Such a function now hands the rest
   of its work to its worker as a future and returns: the worker gives the future a task of its own and takes its next
   event, and the caller is answered when the future ends, with its envelope or with its error, as it would have been
   had the function returned that result itself. The answer carries the correlation id, the execution's span and
   annotations, and the time until the future ended; the trace record of a call that is no request-response is written
   at that moment; and the future runs inside the execution's trace. The value that the function returns after the
   call is not sent, and a function that returns an error is answered with that error at once, the future dropped. The
   future comes back as the `Err` value where no worker can take it - outside a function's call, and for a second
   future in one call. What is pending is then bounded by the function and no longer by its workers. The Java engine
   has no such call: there a function of this kind is an event interceptor that answers from a callback.
   `simple.kafka.notification` uses it (Changed 2). See `answer_later` in the API overview; the decision is ADR-0020,
   which amends ADR-0019. **Upgrade note:** none.

### Changed

1. **The trace record is written whatever the log level says (Increment 236; RFC-0019 in mercury-composable).**
   `distributed.tracing` writes one record to the log for each function of a traced request. The record was an
   `info` line, so `log.level=warn`, or `RUST_LOG=warn`, dropped it before the logger saw it. The telemetry function
   now hands the record straight to the installed logger, with the target `distributed.tracing`
   (`logging::TRACE_RECORD_TARGET`), and the engine's logger writes a record with that target at any level, `off`
   included. The `tracing` flag of a REST entry decides whether a request is traced. The record is the line it was
   in the three formats, and the process's maximum level stays as configured, so every other line costs what it
   cost. A logger that an application installs in place of the engine's is handed the record and decides for
   itself. **Upgrade note:** read - an installation that runs at `warn` or above gets one record for each function
   of a traced request, and turns tracing off in the REST entry to leave them out.
2. **`simple.kafka.notification` no longer holds a worker for a broker's acknowledgement: it answers on delivery
   (Increment 241; the twin of the Java engine's change).** The function awaited the delivery of its record inside its
   call, and a worker has one event in flight, so the function's five workers published five records for each round of
   acknowledgements, whatever the Kafka client could batch - for a caller with a reply address and for one without.
   The function now hands the record to the Kafka client (`KafkaRequestPublisher::hand_over`) and the wait for the
   delivery to its worker as a future (Added 3): its worker takes the next event, and a caller that gave a reply
   address is answered when the delivery is known. What that caller receives is not changed: an empty body with status
   200 when the broker has acknowledged the record, or the failure with its status, which a flow's exception handler
   receives; the answer's execution time and the function's trace record hold the time until the delivery was known,
   as before. A failed delivery is logged once, whoever the caller is, as before. The records in flight are bounded by
   the Kafka client's queue (`queue.buffering.max.messages` and `queue.buffering.max.kbytes`; a worker asks again for
   room for ten seconds at most) and no longer by the number of workers. Measured on a development machine against one
   broker, records of 1 KB, six partitions, `acks=all`, the client's default `linger.ms`, five workers, a release
   build, in records a second before and after: a burst of events that each carry a reply address, as a flow sends
   them, 702 and 56,374 (three runs, 56,057 to 56,819); a sender that keeps 64 requests in flight and waits for each
   answer, 726 and 9,473; one that keeps 500 in flight, 710 and 46,282; one request at a time, 142 and 144, which the
   client's `linger.ms` decides. Every caller was answered, and a burst of 400,000 events, four times the client's
   queue, went through without a failure. A record that the client refuses, an input error and a producer that is
   switched off are answered by the worker at once, as before. A direct call of the function, which has no worker,
   still waits for the acknowledgement. `KafkaRequestPublisher` gains `hand_over`, which returns a `Delivery` whose
   `acknowledged()` resolves on the broker's acknowledgement; `publish` and `publish_keyed` are the two together, as
   they were. Unlike the Java function, this one is not an event interceptor: its worker builds the answer. See *When
   the caller is answered* in the `minimalist-kafka` guide. **Upgrade note:** read - (1) a flow or a function that
   publishes through the route needs no change. (2) A sender that relied on five records in flight at a time is no
   longer paced by the workers: it bounds its own requests in flight, and the client's queue bounds the rest.
3. **The shipped producer template asks for an idempotent producer that sends without a wait, and the library
   replaces a producer that the Kafka client has stopped (Increment 243).** `kafka-producer.yml` sets
   `enable.idempotence: '${KAFKA_ENABLE_IDEMPOTENCE:true}'` and `linger.ms: '${KAFKA_LINGER_MS:0}'`. With the
   first, a request that the client sends again cannot write a
   record twice or out of order within a partition, which is what the Java client does by default and this client
   does not. An idempotent producer of this client keeps that promise by stopping when it can no longer keep it:
   when the broker answers the request expected next with a sequence error, the client raises a fatal error and
   refuses every later record, where the Java client takes a new producer id and continues. So the publisher that
   the library builds replaces a stopped producer. The publish that finds it stopped builds a new one from the
   template, puts it in its place and is sent through it. The record that met the error fails, and so does a
   record that was still in the client's queue; a record in flight is waited for, for 30 seconds at most; the
   next record is published under a new producer id; the log has one line at error level with the client's
   reason. A producer that stops again within a minute of having been put in place is not replaced until the
   minute has passed, so a cluster that refuses every idempotent producer costs one client a minute and not one
   for each publish. `KafkaRequestPublisher` gains `replaceable(producer, rebuild)` and
   `replace_at_most_every(interval)`, with the type `ProducerFactory` and the constant `REPLACE_INTERVAL`;
   `new(producer)` is unchanged and keeps a stopped producer. Measured against one broker with the default
   `linger.ms`, idempotence cost less than a tenth of the rate (64 awaited requests in flight: 8,680 records a
   second against 9,424). With `linger.ms: 0` the idempotent producer was the faster one for senders that wait
   for their answers (64 in flight: 98,710 against 16,920), because the client keeps at most five requests in
   flight to a broker and sends what has arrived meanwhile together. The client's 5 ms wait then only delays
   each round - 64 in flight published 8,680 with it - so the template sets `linger.ms: 0`, on the maintainer's
   word, and the guide's table is measured with the shipped template. See *Tuning the producer* in the
   `minimalist-kafka` guide. **Upgrade note:**
   read - (1) an application on the bundled template gets an idempotent producer that sends without the
   client's 5 ms wait: at most five requests in flight to a broker, and the cluster must allow the application
   to produce idempotently. A cluster that refuses the producer its id (`ClusterAuthorizationFailed`) stops it
   at the first record: set `KAFKA_ENABLE_IDEMPOTENCE=false` there, and `KAFKA_LINGER_MS=5` with it, which
   together are the behaviour of 4.12.32. (2) An application with a
   producer template of its own is unchanged, and not idempotent unless that template has the line; a template
   that sets `acks` to `1` or `0` must not add it, since the client then refuses to build the producer. (3) An
   application that builds its own `KafkaRequestPublisher` with `new` is unchanged.

### Fixed

1. **The answer of the HTTP client carries the client's annotations (Increment 232).** `async.http.request` is an
   event interceptor that answers its caller itself, so the worker attached no annotations to that answer as it does
   to the answer that a function returns. The trace record of a request-response call to the client, which is
   written from the answer, held no `destination` annotation; that record exists where an application has taken the
   client off `skip.rpc.tracing`, whose default lists it. The client's answer now carries the annotations of its
   execution, for a response and for a failure. The span was there already, since this engine stamps it when the
   answer is sent, and a function that the client answers through a reply route was already the child of the
   client's span. The twin of the Java engine's fix, which had to add the span too. With the default configuration
   no record is added. **Upgrade note:** read - where `skip.rpc.tracing` does not list `async.http.request`, the
   client's record gains `annotations.destination`.
2. **The answer of the HTTP client says how long the call took (Increment 233).** `async.http.request` answers its
   caller itself and set no execution time on that answer, so the record of a request-response call held no
   `exec_time`, and `exec_time()` of the answer was `None`. The answer now carries the time from the request the
   client received to the answer it had; a relayed envelope keeps the execution time of the function that wrote it.
   A call with a reply route was right already: the client's worker awaits the exchange, so the record it writes
   holds the exchange's time, and for a progressive stream the time until the stream's head. The twin of the Java
   engine's fix, which also had to move its reply-route record to the moment the client has its answer.
   **Upgrade note:** read - where `skip.rpc.tracing` does not list `async.http.request`, the client's record gains
   `exec_time`; a caller that reads `exec_time()` of the client's answer reads the exchange's time where it read
   `None`.

### Security

1. **pin-project-lite 0.2.19 (Increment 229).** The lockfile held `pin-project-lite` 0.2.17. On 2026-12-02 its author
   released 0.2.19 and yanked 0.2.7 to 0.2.18, because the macro accepted four forms that it should have rejected;
   one of them lets a type break the drop guarantee of pinned data. No advisory named the yanked versions that day.
   `cargo publish` of 4.12.32 printed a warning about the lockfile's entry. No crate of this workspace uses the
   macro. It reaches the workspace through eleven third-party crates, `tokio`, `hyper`, `futures-util` and `redis`
   among them, and none of them uses a form that 0.2.19 rejects - the workspace builds and its tests pass against
   it - so the bug did not reach a build of this workspace. The thirteen crates of 4.12.32 were published as
   tagged: they do not name the library, and an application that depends on them resolves it itself, never from
   the lockfile inside a crate. The lockfile moves that one crate, version and checksum alone. **Upgrade note:**
   none - a lockfile bump; an application whose own lockfile holds a yanked `pin-project-lite` updates it itself
   (`cargo update -p pin-project-lite`).
2. **The trace path of an inbound HTTP request holds no query string (Increment 231; RFC-0019 in
   mercury-composable).** The REST edge built the trace path from the method, the URI path and the query string as
   the caller sent it. Whatever a caller put into a query parameter - an API key, a token, a signed URL's
   signature, a name or an e-mail address as a search term - was therefore written as the `path` of every trace
   record of the request, travelled as `my_trace_path` to every function, stood in the `context` block of each line
   under the JSON log formats, left the process as the `path` span attribute when forwarding is on, and reached the
   `trace_path` column of the transcript audit store. The trace path is now the method and the URI path,
   `GET /api/profile/100`, which is also the text an operator searches by on a dashboard. The request is not
   changed: a function reads its query parameters as before. A path parameter is part of the path and is written,
   and a trace path that an application sets itself stays the application's own value. **Upgrade note:**
   `my_trace_path`, the `path` of a trace record, `trace_path` in the log context, the exported span attribute and
   the audit store's column show `GET /api/profile/100` where they showed `GET /api/profile/100?name=value`. A
   dashboard query or an alert that matched a query string in a trace path matches no more.
3. **A URL that the engine writes to a log line or a trace annotation passes through `util::mask_url`
   (Increment 231; RFC-0019).** A user id and password are written as `***`, and the query string and a fragment
   are left out. The sites: the API fetcher's INFO line and its `url` annotation, for a single call and for
   `for_each`, where the names of the parameters stay because the line writes them by themselves; the HTTP
   client's `destination` annotation, which was cut at the last `?` and kept a fragment; the `server.url`
   annotation of `graph.task` and of the state skills; an Event-over-HTTP target, in the line at start-up and in
   the lines on a failure; the Schema Registry URL in the schema codec's line and the OTLP endpoint in the
   forwarder's line; and the lines that the Playground's two WebSocket functions write when a session opens, which
   leave the query string out. The schema codec's line was the one place found where a supported configuration -
   the registry's basic credentials, which this client takes from the registry URL by default - put a password into
   the log. Every call goes to its URL as configured; only the written text changes. This is a best effort for
   the shapes the rule recognises, with the limits of Added 1, and not a promise that a line holds no credential:
   a path is written as it is, and the error text that follows a target in a failure line is the HTTP client's or
   the peer's own - the client cannot reach a host that is written with a user id and a password, and its error
   text names them. **Upgrade note:** a log search, an alert or a test that matched a query string or a user id in
   one of these lines or annotations is to be read again. The fetcher's `for each` line now names the host, as its
   single-call line does: `GET http://host/path, for each ["names"], parallel=2, ttl=30000`.
4. **The API fetcher's two header logs mask four credential headers, and `fetcher.mask.extra.headers` adds names
   (Increment 234; RFC-0019).** `log-request-headers` saved `***` for an `Authorization` header alone, and
   `log-response-headers` saved every response header as it was, a cookie that a provider sets among them. Both save
   a provider's headers into the fetcher node's `header` section, which any later node can read and map to the
   response. Both now write `***` in place of the value of `Authorization`, `Proxy-Authorization`, `Cookie` and
   `Set-Cookie`, in any case, and the entry keeps the header's name, so the log shows that the header was there.
   The new parameter `fetcher.mask.extra.headers` adds names to those four: a comma-separated list, each name
   trimmed, an empty item ignored, a name compared as a whole name. No parameter takes one of the four out. The
   rule is `features::HeaderMask` in `crates/knowledge-graph`, which a fetch feature of an application's own may
   use. What the fetcher sends and what it reads are not changed. This is a best effort for the names the rule
   knows: a credential in a header of another name is logged as it is. **Upgrade note:** read - a graph that read
   the value of a `Cookie`, `Set-Cookie` or `Proxy-Authorization` header from `{node}.header.request.*` or
   `{node}.header.response.*` gets `***`; a graph that carries a provider's session cookie to a later call uses a
   fetch feature of its own in place of the generic one.
5. **A refusal names the key and not the value (Increment 235; RFC-0019).** A text that refused a configured value
   or a request repeated that value, with whatever it held. Six refusals changed. A refused `server.url` of a
   task-consuming node, written when the gate refuses a graph, is quoted through `util::mask_url`. A malformed
   `server.header[]` entry is named by its position, `'server.header[1]' is not 'name: value'`; an entry that lacked
   its colon was quoted with its value. A provider URL that is not `http` or `https` (`HostUri::parse`) and a relay
   target in `rest.yaml`, which this engine refuses, are quoted through `util::mask_url`. A target host with a user
   id and a password is refused by the HTTP client before the call, with status 400 and
   `Target host must not contain a user id or a password`; the client could not connect to such a host before
   either, and the error text of that failure repeated the user id and the password. An Event-over-HTTP target with
   a user id and a password is refused before the call, for a route of `yaml.event.over.http`, for an endpoint that
   a function names and for a node's `server.url`: `send` and `request` return status 400 and
   `Event-over-HTTP target must not contain a user id or a password - send an access token or an API key in a request header`.
   Such a call failed in the HTTP client before, and a `send` wrote a line and returned no error. **Upgrade note:**
   ACTION - an Event-over-HTTP target, or a `server.url`, that holds a user id and a password: take them out of the
   URL, and send an access token or an API key in the entry's `headers` or in `server.header[]`; a `send` to such a
   route returns an error where it returned none. Read - a test, an alert or a handler that matched one of these
   texts is to be read again.
6. **Three lines write what an operator needs and not a payload (Increment 235; RFC-0019).**
   `Graph traversal aborted:` in the record of `graph.traversal.log` holds the status and the error text,
   `status=409, error=the order is closed`. A structured error body, a provider's for one, is named by its kind and
   size, `status=422, error body not written (a map of 2 keys)`, where the record wrote the body; the caller
   receives the body as before, and the Playground's console is not changed. The line that the graph's exception
   handler writes for a failing node, where the application runs with `app.env=dev`, the default, follows the same
   rule: an error text is written, the engine's own error keeps its text and its target,
   `rc=409, error=the order is closed, target=v1.get.profile`, and any other structured error body is named,
   `rc=422, error body not written (a map of 3 keys)`, where the line wrote it in full. An event of an unknown type
   in the Playground's two WebSocket functions, which run in dev mode, is written as
   `Invalid event - unknown type {type}`, where the line wrote the event's headers. **Upgrade note:** read - a log
   search that matched the reason of `Graph traversal aborted:` or the `error=` of the exception handler's line in
   the application log is to be read again.
7. **serde_json 1.0.157 (Increment 240).** The lockfile held `serde_json` 1.0.150. Two RustSec advisories dated
   2026-12-06 name it, and both are fixed in 1.0.157. RUSTSEC-2026-0650: a text that nests the key the library
   uses for a `RawValue`, parsed as a `Value`, gets past the nesting limit of 128 and overflows the stack, a
   denial of service. RUSTSEC-2026-0649: a `RawValue` deserialized from a `Map` was not checked to be one JSON
   value. The advisories state no feature condition; in the library's source the affected code is compiled only
   with its `raw_value` feature. This workspace does not turn the feature on, on any target platform, and no
   crate of it names `RawValue`, so the code was not in a build of this workspace: the reproduction that the first
   advisory gives parses as an ordinary object under the workspace's features, and overflows the stack with
   1.0.150 only when `raw_value` is on. An application is another matter: it resolves the library itself, never
   from the lockfile inside a crate, and Cargo builds one `serde_json` with the features of all its dependents,
   so where an application turns `raw_value` on, itself or through another dependency, the engine's parsing of a
   JSON request body runs the affected code. Two things change. The lockfile moves that one crate, version and
   checksum alone. And every manifest of the workspace that names the library - the crates, the examples and the
   starter templates - declares `serde_json = "1.0.157"` where it declared `"1"`, so from the next release an
   application that depends on the engine's crates resolves 1.0.157 or later. **Upgrade note:** read - when an
   application takes the next release, Cargo moves `serde_json` in its lockfile to 1.0.157 or later, and an
   application that pins an older `serde_json` lifts the pin. An application that stays on 4.12.32 and turns
   `raw_value` on updates its own lockfile (`cargo update -p serde_json`).

### Documentation

1. **The observability guide says what the log holds, what the engine masks, and what it leaves as it is
   (Increment 238; RFC-0019 in mercury-composable).** A new section, *What the log holds, and what the engine
   masks*, has one table of what is written where - the trace path, a URL, the fetcher's header logs, a refusal,
   a failing graph, the trace record, an error - and the list of what is declared and not masked: where a
   credential travels, a path, a payload, an error text, the application's own values, the `debug` level and the
   libraries' own lines. Two notes say what the Java page has and this engine has no line for. The gaps are
   closed on their pages: what the `path` of a trace record holds (the observability guide, the reserved names,
   the event envelope reference), what `log.level=debug` turns on (the configuration reference), and what the
   schema codec writes when it starts (the `minimalist-kafka` guide). *Credentials - security by design* in the
   skills reference and the checklists of the function and graph agent guides point to the section, and eight
   claims of the claims registry pin its statements to this release's tests. The claims check no longer takes a
   `/*` inside a text for the start of a comment, which had hidden 70 test functions in three files from it.
   **Upgrade note:** none - documentation only; the upgrade notes of the behaviour are those of Security 2 to 6,
   Changed 1 and Added 2 above.
2. **The log section of the observability guide names its decision (Increment 239).** RFC-0019 was promoted to
   ADR-0040 in mercury-composable on 2026-12-06, and *What the log holds, and what the engine masks* says where
   the decision and its alternatives are recorded. The promotion followed a live drive in which this engine ran
   twice, the release 4.12.32 as the control and then the current build: the control wrote a request's query
   string into its trace records and into the exported span, and a provider's URL as configured, and the build
   wrote neither. The record is the Java repository's test report `log-content-live-drive.md`.
   **Upgrade note:** none - documentation only.
3. **The `minimalist-kafka` guide says how a bulk sender is paced and how the producer is tuned (Increment 242).**
   The twin of the Java guide's two sections (mercury-composable #728), after the answer on delivery of Changed 2.
   *Bulk publishing and flow control*: the answer is the flow control, so whoever waits for it is paced by the
   broker - a task of a flow, an inbound binding, which runs one flow at a time, a function that calls
   `po.request` - and a function that calls `po.send` or `FlowExecutor::launch` in a loop is not. A sender of a
   batch asks for the answers and bounds what it has in flight; the sample awaits a window with `join_all` on the
   function's own task, inside its trace. On this engine `po.send` waits for a full mailbox, which paces a sender
   by the route's queue and not by the broker: a loop handed 400,000 events over in 3 seconds and they were
   published in 7. *Tuning the producer*: the settings are lines of `kafka-producer.yml` with librdkafka's keys and
   defaults, and the shipped values and the defaults are the recommended values. A sender that waits for its
   answers pays the client's 5 ms `linger.ms` in every round -
   one record at a time, 135 records a second against 6,358 with `linger.ms: 0` on a development machine; 64
   requests in flight, 8,680 against 98,710 - so the shipped template sets `0` (the figures are those of the
   shipped, idempotent template, Changed 3; a producer that is not idempotent published 47,698 with 500
   requests in flight and `5`, against 18,675 with `0`, and keeps `5`). The section says where this client
   differs from the Java client: `batch.size` and
   `message.timeout.ms` have other defaults, `buffer.memory` and `max.block.ms` are no settings of this client,
   so a template that carries one stops the library's start, and an idempotent producer of this client can stop
   where the Java client continues (Changed 3 says what the library does about it). **Upgrade note:** none -
   documentation only.
4. **The getting-started guide counts the fourteen published crates.** *Use from crates.io* said that thirteen
   library crates publish under `mercury-`prefixed package names. `mercury-log-masking` (Added 2) is the
   fourteenth, published for the first time with this release. **Upgrade note:** none - documentation only.
---
## Version 4.12.32, 12/2/2026

The lock-step twin of Java 4.12.32: it carries the three changes of that release that the two engines share. **A
credential and the log:** the tutorial mock `mock.account.details` writes whether an `Authorization` header arrived
and never its value (Security 1), and the API fetcher's `log-request-headers` feature saves `***` in place of that
value, with the guides saying how a credential is handled by design (Security 2). RFC-0019 in the Java repository's
register surveys what both engines write to the application log and proposes the next steps; it changes no code. **The
knowledge graph:** a synchronous `graph.extension` target runs under the node's deadline plus one second, so the
node's own timeout always reports first (Fixed 1). Two parts of the Java release have no counterpart here:
`commons-codec` 1.23.0, a Java library that the field's Snyk gate rejected at the version Spring Boot manages, and two
Sonar findings in Java code.

**Upgrade notes - READ:** a graph that reads `{node}.header.request.authorization` gets `***` (Security 2); a
synchronous `graph.extension` target sees a `model.ttl` one second above the calling node's deadline, and a handler
that tested the message for `Flow timeout` tests `error.code` for `408` (Fixed 1). Each entry carries its own note.

### Fixed

1. **A synchronous `graph.extension` target runs under the node's deadline plus one second, so the node's own
   timeout always reports first (Increment 228; the twin of the Java engine's change, mercury-composable #705).**
   The skill gave the target's flow - a sub-graph or a `flow://` target, for a single call and for each element of a
   `for_each` - exactly the deadline it waited for the answer itself. Two timers of one value raced: usually the
   node's wait ended first with `Timeout for N ms`, but the target's flow could end first and answer
   `Flow timeout for N ms`. Both were a `408`, and which message a run carried depended on scheduling; a CI run of
   the Java engine failed a test on it on 2026-12-01. A flow's timeout has to be larger than the timeout of the task
   that waits for it, so the target's flow now gets the node's deadline plus a margin of one second: the node's wait
   always expires first, and a call or an element that does not answer in time is the node's `408` with
   `Timeout for N ms`. The target's run ends by its own timeout one second later, and its late answer is dropped.
   **Upgrade note:** a synchronous target sees a `model.ttl` one second above the calling node's deadline. A handler
   that tested the message for `Flow timeout` tests `error.code` for `408` instead. An asynchronous node
   (`async=true`) is unchanged.

### Security

1. **The tutorial mock `mock.account.details` no longer writes the `Authorization` header's value to the log
   (Increment 226; the twin of the Java engine's change, mercury-composable #702).** The mock behind tutorial 6's data
   provider (`POST /api/account/details`, registered with `app.env=dev` only) logged the request's parameters and the
   header's value at INFO. The shipped tutorial sends no such header, but its help page tells an installation to
   insert one in a pre-processing step, and a developer who tried that against the mock wrote the token into the
   application log. The line now says whether the header is `present` or `absent`. **Upgrade note:** none - the mock
   answers as before, and only the text of its log line changed.
2. **The API fetcher's `log-request-headers` feature saves `***` in place of an `Authorization` header's value, and
   the guides say how a credential is handled by design (Increment 227; the twin of the Java engine's change,
   mercury-composable #703).** The feature copies the headers of a provider's request into the fetcher node's
   `header.request` section, to show what a pre-processing feature inserted. Declared after an auth feature -
   tutorial 6 lists it after the `oauth2-bearer` placeholder - it copied the bearer token too, and in a test a mapper
   node returned that section, token included, in the graph's response. The section now lists the header under the
   name the auth feature gave it, whatever its case, with `***` as its value; the request is sent unchanged and
   every other header is logged as before. This is a best effort for one header, not a guarantee: a credential in a
   graph's state is not the issue, a credential in the application log is, and handling it is a design decision of
   the application. *Credentials - security by design* in the skills reference gives the facts for that decision:
   what the fetcher logs for a call (the URL with its path and query string, never a header or a body), what an
   `output.` mapping and a suspended graph's `model.` namespace do with a value, and that a fetch feature is optional
   and may be replaced by one of your own. The AI agent guide's checklist, the command reference, the
   `#[fetch_feature]` notes and three help pages carry the rule, and the Playground bundle is rebuilt.
   **Upgrade note:** a graph that reads `{node}.header.request.authorization` gets `***`. A call that needs the token
   declares the installation's auth feature on its own provider; the log is not a source of it.

---
## Version 4.12.31, 11/30/2026

The lock-step twin of Java 4.12.31: it carries the changes of that release that the two engines share, and its own.
**`graph.math` and the fan-out:** a `DECIMAL` result has a precision limit (Changed 1), a text value in a number
expression is one number (Fixed 6), a `COMPUTE` with a ternary computes its branch's value (Fixed 7), four date plugins
count in calendar months and years (Added 3), and a failing element of a `for_each` fan-out always fails its node
(Fixed 2). **Hot deployment:** a certified graph set is deployed to a running engine and removed by name, behind two
switches that are off by default, and a task node may name its function's provider (Added 4, Documentation 4).
**Agents:** `graph.task` carries the graph's id and the node's name to the function it calls (Added 1), and the
Playground example runs the Java example's six agent graphs, two of which tell a person about a wait (Added 2).
**This engine's own:** a flow reads the request's cookies and session values (Fixed 1), `redis.timeout.ms` is the one
deadline of a Redis command (Fixed 4 and 5), a `rest.yaml` flag written as the text `true` is on (Fixed 8), an error
body names its `target` once and a missing reply reads `Timeout for N ms` (Fixed 3), jiff replaces chrono (Changed 3),
and two advisories are closed in the lockfile (Security 1 and 2). The Playground bundle carries the license notices of
the packages compiled into it (Fixed 9) and is rebuilt with React Router 8.5.1, which closes three advisories published
while this release was prepared (Security 3), and the guides recommend YAML 1.2.2 for every YAML file
(Documentation 6). Three parts of the Java release have no counterpart here: its Spring Boot 4.2.0 round, its
mini-scheduler change, and the license statements of its poms and jars.

**Upgrade notes - READ:** a `DECIMAL` result with more than 6 decimal places is rounded to 6 unless its node sets
`precision` (Changed 1); a graph that computed with text that is not one number fails at that statement (Fixed 6), and
one that read the result of a `COMPUTE` ternary as a boolean reads a number (Fixed 7); a `for_each` node reports a
failing element that a later success could mask before (Fixed 2); a `rest.yaml` entry that wrote `tracing` or `stream`
as the text `true` has the flag on (Fixed 8); a Redis command slower than 500 ms and within `redis.timeout.ms`
succeeds, and the texts of a timeout changed (Fixed 3, 4 and 5); a runtime argument that held a literal `${...}` is
resolved (Changed 2); a mapping of the whole `input.cookie` or `input.session` answers a map (Fixed 1). Each entry
carries its own note.

### Added

1. **`graph.task` sets `x-graph-id` and `x-node` on every request, and `llm.run` copies both onto each `llm.chat` turn
   (Increment 204; RFC-0012 section 8, ruling R5; the twin of the Java engine's change of the same day).** The graph's id
   and the node's alias, set after the node's input mapping so they always carry the engine's values. A function that
   does not read them is unaffected; one that records what it did for a transaction gets the graph and the node without
   the author mapping anything - the language packs' LLM helper writes both onto the conversation row of its transcript
   audit store (mercury-python #59, mercury-nodejs #126). `llm_run_platform.rs` pins the copy onto the turns,
   `graph_runtime.rs` reads the two headers back in the demo task. **Upgrade note:** none.

2. **The Playground example ships the Java example's six agent graphs, and two of them tell a person about a wait
   (Increments 205 and 225).** `order-assistant`, `plan-assistant`, `diagram-assistant`, `site-notes`,
   `document-ingest` and `document-query` in `examples/minigraph-playground/resources/graph/` are the Java
   Playground's models of this release byte for byte, compiled by this engine as they are. The example gains the
   order book's three tools (`src/order_book.rs`), `diagram.render` in front of the pack's MCP-bound
   `mermaid.render` with the image stored out of band (`src/diagram.rs`), the `agent-loop` crate as a dependency so
   `llm.run` registers, the peer map's `mermaid.render`, twelve built-in tool routes and `person.ask`, the
   watched-run entry `POST /api/stream/graph/{graph_id}`, the synthetic corpus and the token-free end-to-end test
   `tests/agent_graphs.rs`. **The hold path (RFC-0014; the twin of mercury-composable #654 and #657):**
   `order-assistant` calls `person.ask`, a function of a language pack's `extensions/ask-person`, before it
   suspends, and its advice carries the resume link, the expiry and what was delivered; a re-advice never tells the
   channels again; a request with decisions, or with a turn, that finds nothing waiting is answered
   `nothing-waiting` with HTTP 410 and never starts a conversation; a decided run sends an acknowledgement and then
   the outcome as advices; a decision the loop refuses tells the person again, with the reason; and a pack that is
   down never fails the hold or the decided run. `plan-assistant` is the question shape: the model asks the owner
   through `ask_owner`, a catalog row marked `ask: true` with no route, and carries on with the answer as the
   call's result. The engine needed no change: the loop has held an ask row since Increment 198, and both models
   compile as they are. **Tested and driven:** `tests/agent_graphs.rs` runs the six graphs token-free with a
   stand-in for `person.ask`, the twin of the Java example's tests, and `tests/ask_person_unreachable.rs` runs the
   two graphs that ask a person with the route mapped to a peer that is not running. Five graphs were first driven
   live on this engine on 2026-11-18 (`docs/test-reports/agent-graphs-live-drive.md`); before this release all of
   them, with the hold path and `plan-assistant`, were driven live on both engines through both language packs on
   Claude Haiku 4.5, the packs' own applications on the person's side
   (`docs/test-reports/release-4-12-31-live-drive.md`). **Upgrade note:** none for the engine. A copy of the
   example's `order-assistant` that received `decisions` or a `turn` with nothing waiting for the correlation id
   answered 400 for the missing question, or started a conversation; it answers HTTP 410 now. Without the
   ask-person pack the two graphs run as before, and the advice carries `notify_error`.

3. **`f:addMonths`, `f:monthsBetween`, `f:addYears` and `f:yearsBetween` - calendar-month and calendar-year arithmetic
   beside `f:addDays` (Increment 210; the twin of the Java engine's plugins, mercury-composable #667, part of its issue
   #664).** A month is not a fixed number of days, so a rule stated in months or years (a renewal date 12 months after a
   start date, the whole months a payment is overdue, an age in whole years) had to be a calendar algorithm written out
   in `graph.math` statements. `f:addMonths(date, months)` and `f:addYears(date, years)` return the date that many
   calendar months or years later (earlier for a negative number): `f:addMonths(text(2027-03-15), int(12))` is
   `2028-03-15`.
   `f:monthsBetween(from, to)` and `f:yearsBetween(from, to)` return the whole months or years completed between two
   dates as an integer; the order of the arguments does not matter and the answer is never negative. They give the Java
   engine's answers, which are `java.time`'s, and three rules decide a date or a count at the end of a month. A day the
   resulting month lacks becomes that month's last day (`2027-01-31` and one month give `2027-02-28`, `2028-02-29` and
   one year give `2029-02-28`) and no other date moves (`2027-02-28` and one month give `2027-03-28`), so a monthly
   schedule adds 1, 2, 3 and so on months to its start date. A month is complete when the day of the month is reached,
   and a year when the month and day are (`2026-06-01` to `2027-05-31` is 11 whole months). After an addition that
   ended on a shorter month the count is therefore one short of the number added (`2028-02-29` and 12 months give
   `2029-02-28`, 11 whole months and no whole year later). Dates, the whole-number count and the refusals are those of
   `f:addDays`; a count is bounded by the widest writable span, 119,999 months or 9,999 years. Pinned by the
   engine-neutral `date-plugin-vectors.json` (175 vectors, 110 of them new, byte-identical with the Java repository's),
   the in-module tests and the graph fixture `unit-test-date-arithmetic-2`; the graph contract types the results
   (`string`, `integer`). Both engines carry the four plugins. **Upgrade note:** none - four new plugins.

4. **Hot deploy and undeploy of graph sets, and a task's provider on the node (Increment 214; the twin of the Java
   engine's RFC-0017, mercury-composable #673, #675, #676 and #677).** A certified graph set is deployed to a running
   engine without a restart: `POST /api/graph-set/deploy` takes the `.pack` as `application/octet-stream` (an optional
   `X-Graph-Set-SHA256` header is the digest the caller expects, checked against the bytes), reads it strictly, requires
   the set to be named after its one main graph (`graph_id`, when present, must agree), refuses a graph id a manifest
   or another set owns (409), stages the files in the hot folder and runs the deployment gate on each graph, then
   registers the set all or none in one swap of the registry and writes the set's record `<id>.deployed.yaml` last; the
   same bytes again change nothing. `POST /api/graph-set/undeploy/{graph-id}` removes the set named by its main graph
   (404 for one the folder lacks; the record deleted first, then its files). `GET /api/graph-set/deployed` lists the
   folder's records with a status per set. The deploy answer carries an advisory, never a refusal: the `task` routes the
   set names (known here, unknown, or remote through `server.url`) and the `graph.extension` targets outside the set
   (known, unknown, or another set's private subgraph). A hot-deployed set's subgraphs are private:
   `/api/graph/{graph-id}` and `/api/openapi/{graph-id}` answer 404 for one, and a `graph.extension` from another set is
   refused; the set's own graphs reach them. Every instance over the same folder converges on demand: a registry lookup
   for a hot-deployed id reads the set's record and reconciles the set when the record changed or is gone, a lookup for
   an unknown id checks whether a record of that name exists, and a restart re-registers every recorded set from the
   bytes its digest vouches for - no poll, no broadcast; a package copied into the folder by hand is ignored with a
   warning. Three keys: `graph.hot.deploy` and `graph.hot.undeploy` (both default `false`; either on reads the folder
   and registers the list entry) and `location.graph.deploy` (default `file:/tmp/deploy`, a `file:/` folder the
   application can write, outside the Playground's temp folder and every manifest's `unpack` folder; mount it as a
   persistent volume to survive a restart); `graph.hot.deploy.throttle` (ms, default `0`) is the least time between two
   record reads for one set. With it, a node that consumes `task` - `graph.task`, `graph.suspend`, `graph.resume` - may
   name its function's provider: `server.url`, the provider's Event-over-HTTP endpoint with `${...}` substitution and
   `/api/event` supplied when the URL has no path, and `server.header[]`, `name: value` transport headers such as a
   gateway's token; the property wins over a local function and the static map, the skill's reachability check is
   skipped and the provider's 404 is the node's error, `for_each` calls one element at a time under its concurrency
   window, and the gate refuses the graph unless the URL is absolute after resolution or the property sits on another
   skill. The engine side is `hot_deployment.rs` (the records, the reconcile, deploy, undeploy and list), the registry
   `graphs.rs` rewritten as one immutable snapshot with a refresh hook on every lookup, `task_server.rs`, and the three
   functions behind their switches; the three entries are in the test, the example's and the starter template's
   `rest.yaml`. Two surfaces, both clients of the same entries: in dev mode the Playground's packaging panel gains a
   **Deploy** view (`help deploy`; the bundle `index-Bq3Wgo4j`, built from the Java repository's webapp) - pack and
   deploy the assembled set in one step or a dropped `.pack`, the package's SHA-256 computed in the browser so it can go
   to the ledger, an expected digest sent as the header, the deployed sets listed with an undeploy behind a confirmation,
   the two switches named when the engine has them off - and for an engine without the Playground the starter template's
   `scripts/deploy-graph-set.mjs` and `scripts/undeploy-graph-set.mjs` (the Java template's files, byte for byte; zero
   dependencies; `--engine`, `--file`, `--sha256`, `--header`, `--digest`, `--list`, `--graph`; exit 0, 1 on a refusal,
   2 on a usage error). Guides: the configuration reference's four keys, the AI agent guide's *Hot deployment* section,
   `server.url` in the skills and command references, the first-graph tutorial, the reserved headers, three claims.
   Tests: `tests/hot_deployment.rs` (the twins of the Java `HotDeploymentTest` and `HotDeployEndpointTest`), the three
   `server.url` fixtures in `graph_runtime.rs` against the stub peer, the two refused fixtures in `compiler.rs`.
   **Upgrade note:** none - both switches are off, so an engine behaves exactly as before until an installation turns
   one on; a manifest whose `unpack` folder is the hot folder, inside it or above it has its sets skipped with an ERROR
   once a switch is on; a graph with `server.url` on a skill that consumes no `task`, or with a URL that does not
   resolve to an absolute `http`/`https` URL, is now rejected by the gate - no graph in this repository carried the
   property before this change.

### Changed

1. **A `DECIMAL` result carries at most a configured number of decimal places: `big.decimal.precision` (default 6) for
   the application and `precision=` on a `graph.math` node for that node (Increment 202; the twin of mercury-composable
   #637, the Java engine's ADR-0034).** A field installation computes with inputs from several sources, each with its
   own number of decimal places, and needed one rounding policy; before, a result kept whatever scale the arithmetic
   produced, 34 significant digits for a non-terminating quotient, unless every statement said `round()`. A result with
   more decimal places than the limit is rounded `HALF_UP` to it; one with fewer keeps its computed scale, so the limit
   never pads. The limit applies to each statement's result, never to the arithmetic inside the expression, and an
   `EXECUTE`'d module takes the calling node's limit, as its results land on the caller. `precision` is a whole number
   from 0 to 1000, checked by CompileGraph at deploy (a malformed value rejects the graph); a malformed
   `big.decimal.precision` fails the first `DECIMAL` statement naming the key. `DecimalEvaluator::evaluate` stays
   unbounded and the shared conformance vectors are unchanged; the limit is `evaluate_with_limit`. The Playground bundle
   and help are redeployed from the Java repo with the rule. **Upgrade note - READ:** a `DECIMAL` result that had more
   than 6 decimal places - a non-terminating quotient, a product of long-scale operands, or an explicit `round()` to
   more than 6 places - is now rounded `HALF_UP` to 6 unless its node sets `precision`. A graph that relied on those
   digits sets `precision` on the node, or the application raises `big.decimal.precision` (up to 1000). Results within
   6 places, and the `f:decimal*` plugins of Event Script, are unchanged.

2. **A runtime argument's value is resolved with the same `${ENV_VAR:default}` substitution as a file value
   (Increment 203; the twin of the Java engine's change of the same day).** `ConfigReader::get` returned a
   `-Dkey=value` as written, so a key moved from `application.yml` to a runtime argument silently lost its substitution
   and a credential had to travel on the command line in clear. Now an override's value - an environment variable with
   a default, or a reference to another configuration key - is resolved the way a file value is, at read time, so
   `-Dkey='${ENV_VAR}'` keeps the secret out of the process list and container `args` arrays, which do no shell
   expansion. **Upgrade note:** a runtime argument that relied on a literal `${...}` is now resolved, as a file value
   always was; an unresolved reference without a default is no value, as in a file.

3. **jiff replaces chrono, chrono-tz and iana-time-zone (Increment 207).** The event-script date and time plugins (`now`,
   `dateTime`, `parseDate`, `parseDateTime`, `addDays`, `daysBetween`) and the engine's timestamps now use `jiff` 1,
   after RustSec listed `chrono` and `chrono-tz` as unmaintained; the three crates leave the lockfile. Same Java
   `DateTimeFormatter` pattern coverage, same outputs, with two refinements toward Java: a parsed local time inside a
   daylight-saving gap moves forward by the gap instead of failing (`LocalDateTime.atZone` semantics), and `f:dateTime()`
   on a system whose zone has no IANA name prints the offset alone instead of failing. Zones come from the system's
   zoneinfo, with a bundled copy for a container without one. **Upgrade note:** none - the plugins' arguments and results
   are unchanged; only the wording after `unable to parse date -` / `unable to parse datetime -` is jiff's.

4. **The unused `async-channel` dependency leaves `mercury-platform-core` (Increment 208).** cargo 1.100 reports a
   dependency that is declared but never used, and this one was: the per-route queue has been the manager-worker
   dispatch on `tokio::sync::mpsc` since Increment 3. The lockfile loses `async-channel` and `concurrent-queue`.
   ADR-0019 supersedes ADR-0002 to record the event bus as built, and the platform-core design spec states the current
   design. **Upgrade note:** none - no source or behaviour change.

5. **The Node.js helper scripts name Node.js 26 LTS, and the workflows' actions leave Node 20 (Increment 209).** The
   READMEs and script headers that said "Node.js 18+" (`hello-world`, `kafka-demo`, `sync-over-async-demo` and
   `api-playground`) name Node.js 26 LTS as the version to use and keep 18 as the minimum; Node 18 and 20 have reached
   end of life. The AI companion broker keeps "Node.js >= 22". In CI, `actions/checkout` and `actions/setup-python` move
   to v7 and `rustsec/audit-check` is pinned to the commit that declares the Node 24 runtime, since GitHub's runners
   have retired Node 20 for actions and Node 24 is the newest runtime an action can declare. **Upgrade note:** none -
   documentation and CI only; no script changes behaviour.

6. **The copyright line of `LICENSE` names Accenture Technology, the holder every source header names.** It said
   Accenture. Accenture is the organization and Accenture Technology its technology arm; the five repositories of
   the Mercury family changed the line together. **Upgrade note:** none.

### Fixed

1. **A flow reads the request's cookies and session values (Increment 211).** The HTTP flow adapter did not pass them:
   `input.cookie.<name>` and `input.session.<key>` resolved null in a flow, and in a graph run through the adapter,
   where the Java engine supplies both. The HTTP edge already parsed the `Cookie` header and kept the reply headers of
   an endpoint's authentication function as session values; the adapter now copies both into the flow input dataset
   under the Java keys `cookie` and `session`. Each is always a map, empty when the request has no cookie or its
   endpoint no authentication function, as on the Java engine. `input.stream` and `input.filename` still resolve null:
   this engine's HTTP edge has no upload stream and no multipart upload. Pinned through the real HTTP edge by the flow
   fixture `input-cookie-session`. **Upgrade note:** a mapping of the whole `input.cookie` or `input.session` answered
   nothing before and answers a map now, an empty one when the request has none.
2. **A failing element of a `for_each` fan-out fails the node with its own status: a later success no longer masks
   it (Increment 216; the twin of the Java engine's mercury-composable #682, from a field report).** `graph.extension`,
   `graph.task` and `graph.api.fetcher` wrote the node's status from every response of a batch while the node's error
   stayed, so the status was the last element's. When a success followed the failing element in list order, a run
   without `exception=` stopped at the node but answered HTTP 200 with the error as its body, and a handler was
   entered with `error.code` 200. This engine already kept a batch's responses in request order and answered 408 for
   an element that did not reply, so here the masking needed a success after the failure, where the Java engine's was
   random. The node now carries the status and error of the first failing element in list order; the batch that holds
   it runs to its end and no further batch starts; the `output[]` mappings are skipped on failure, as the pages say; and
   a failed element of a fetcher maps nothing, where it mapped the previous element's response again. A fetcher with
   several `dictionary[]` items, called one after the other, stops at the first that fails, with and without
   `for_each`, and `{node}.target` names that item. A warning names the failing element and how many did not start,
   in the Java engine's words. `stage_fan_out_responses` in `common.rs` holds the rule for the extension and the task;
   the cases are `one_failing_element_fails_a_fan_out` in `graph_runtime.rs`, on the Java fixtures
   `unit-test-foreach-*` copied byte for byte, and they failed before the change. The command reference, the skills
   reference, the mirrored help pages and the bundle (`index-DZzhipVf.js`) state the rule, with four claims pinned.
   **Upgrade note:** a graph whose `for_each` node meets a failing element may answer differently, because the failure
   is now always reported: without a handler the run aborts with the element's status where it could answer 200, a
   handler reads the element's status in `error.code`, and the elements of later batches are not called. A graph that
   needs the remaining elements to run after a failure lets each element handle its own: run it in a sub-graph whose
   `exception=` handler answers with the element's outcome, and inspect the results after the node.
3. **Two differences from the Java engine rectified: an error body names its `target` once, and a call that does not
   answer reads `Timeout for N ms` (Increment 217; both seen while porting Increment 216).** `get_error_map` put the
   failing node's `target` first and then every entry of an error map, so when the error named its own `target` - the
   body of a subgraph that failed, reached through `graph.extension` - the answer carried the key twice, where the Java
   method fills a map and the error's entry replaces the node's. An entry of the error map now replaces one already
   set: the key appears once and is the error's own, the function that failed. And `PostOffice::request` reported a
   missing reply as `Request timeout for N ms`, where the Java engine's inboxes say `Timeout for N ms`, the text this
   engine's HTTP client and REST edge already used; it now says the same, in `{node}.error` and so in a handler's
   `error.message`. Two unit tests in `common.rs` pin the error map, and the fan-out cases assert the single `target`
   and the Java test's own text. **Upgrade note:** code that matched the text `Request timeout for` matches `Timeout
   for` now; a reader of an error body that took the first `target` of two reads the error's own, as a JSON parser
   that keeps the last key always did.
4. **`redis.timeout.ms` is the one deadline of a Redis command: the `redis` crate's own 500 ms response timeout no
   longer answers first (Increment 218).** `mercury-redis-connection` and `mercury-minigraph-state-redis` built
   their connections with the `redis` crate's defaults, which time a response out after 500 ms and a connection
   attempt after one second. A reply slower than 500 ms therefore failed with 408 `Redis request timed out - timed
   out` (500 `Redis error - timed out` from the state store) although the configured timeout was 5000 ms, where the
   Java engine gives the setting to Lettuce as the command timeout. Every connection is now built with the
   configured value for both of the crate's timeouts - the managed connection, the single connection of the health
   probe and of the cluster probe, the cluster client, the manager a consumer takes from `RedisConfig::manager`, and
   the state store's own - through `RedisConfig::connection_config` and `manager_config`. Two timers then cover one
   command, this engine's and the crate's, and either may answer at the deadline, so both report the one failure:
   `Redis request timed out after N ms` (408; 500 from the state store, as before) and `connect timed out after N
   ms`. Found from a red `rust` run on `main`, where a bounce test's `GET` once waited past 500 ms on a runner.
   Pinned by `configured_timeout.rs` (four tests through a relay that holds replies back, `BounceProxy::delay_replies`
   in the test double) and a thirteenth step of the state store's contract test; each failed before the change.
   **Upgrade note:** a Redis command that takes longer than 500 ms and less than `redis.timeout.ms` now succeeds
   where it failed; one that exceeds the configured time fails at that time, with the text above where it read
   `Redis request timed out - timed out`. An application that relied on the 500 ms answer sets `redis.timeout.ms`
   (or `soa.redis.timeout.ms`) to the time it wants.
5. **A Redis command without an answer in time reads `Redis request timed out after N ms`, whichever timer reports
   it (Increment 219).** N is the timeout the command ran under, in milliseconds: `redis.timeout.ms` for the cache and
   the state store. The one failure had three wordings. `Redis request timed out - timed out` appended the `redis`
   crate's own text, which says only `timed out`, when the crate's timer reported it; `Redis request timed out after
   5000ms`, without a space, came from this engine's timer; and the raw failure of `RedisBackend::attempt` displayed
   as `Redis command timed out after 5000 ms`. Since item 4 both timers run for the configured time and either may
   answer, so the text must not depend on which did. `mercury-redis-connection` now builds it in one place,
   `command_timeout`, and `mercury-minigraph-state-redis` writes the same words for its 500. It says `timed out
   after`, as the Java engine's 408 does with Lettuce's `Command timed out after N second(s)`; the unit is each
   client library's own, a difference the maintainer accepted. The crate's error does not carry its deadline, where
   Lettuce's message does, so `classify_command_error` and `CommandError::classify` take the deadline as a second
   argument. Pinned by `the_crates_own_timeout_is_classified_in_the_same_words` in `configured_timeout.rs` (a manager
   used directly, so only the crate's timer runs), by the classification test in `backend.rs`, and by a fourteenth
   step of the state store's contract test; each failed before the change on the old text. The distributed-cache
   guide quotes the text and names the Java engine's beside it. **Upgrade note:** the text still begins `Redis
   request timed out after`, and a space now separates the number from `ms` (`5000 ms`, where it read `5000ms`), so
   an exact match needs the space; code that matched `Redis request timed out - ` matches `Redis request timed out
   after` now. A caller of `classify_command_error` or `CommandError::classify` passes the deadline, for example
   `backend.timeout()`. The statuses are unchanged: 408, and 500 from the state store.

6. **A text value in a `graph.math` number expression is one number, never more expression (Increment 220; the twin
   of the Java engine's mercury-composable #683, from a field report).** A `{selector}` is rendered into the statement
   before it is parsed, and in a number expression - a `DECIMAL`, or a `COMPUTE` or `IF` without a comparison or
   boolean operator - a text value was inserted as written, so the evaluator read it as part of the expression. A
   date written as ISO text computed as a subtraction (`2025-07-15` gave `2003`), a later date compared as the
   earlier one inside a `DECIMAL` ternary test, `2*3` gave `6`, `max(1,2)` gave `2`, a value carrying `>` turned a
   `COMPUTE` into a boolean, and a value with a comma changed the number of a function's arguments - each without an
   error. A boolean expression (`CONDITION`, or an `IF` or `COMPUTE` with a comparison) quoted text and was correct.
   Now each value is checked where it lands, as a JSONPath source already is: in a number expression a text value is
   the one number it spells, in any form the dialect reads as a number literal (`100.25`, `-5`, `.5`, `1e3`, `007`),
   and any other text fails the statement with HTTP 400 naming the selector and not the value
   (`Not a number: input.body.date in '...'`); inside quotes the author wrote
   (`'{input.body.date}' >= '{policy.start}'`) a value is the text of that literal, with its quotes and backslashes
   escaped, in every statement; next to a `.` a text value must be a name or digits; and whether a `COMPUTE` yields a
   number or a boolean is decided by the statement as written. `true`, `false` and `null` as text keep their meaning.
   The rendering is `math::expression_source`, used by `COMPUTE`, `DECIMAL`, `CONDITION` and `IF`; `RESET`, `DELAY`,
   jump targets and `MAPPING` sources are unchanged. The words of the two refusals are the Java engine's. Covered by
   eleven unit tests of the module, the Java test's cases one for one, and by
   `text_value_statements_match_java_semantics` in `graph_runtime.rs` over the Java engine's five fixtures, copied
   byte for byte; it failed against the unchanged statement code. Three sentences of the skills reference are pinned
   to it in the claims registry; the skills reference, the command catalog and the `graph-math` help page state the
   rule, and the Playground bundle is the Java engine's (`npm run release:rust`). **Upgrade note - READ:** a graph
   that computed with a text value that is not one number now fails at that statement instead of answering a
   number: a date, a code or an identifier in arithmetic, an empty string, or text holding an expression such as
   `1/3`. Send a number, or text that spells one; compare text inside quotes or in a `CONDITION`; and assert a
   caller's types with `f:validate`. Text that spells a number computes as before.

7. **A `COMPUTE` with a ternary computes its branch's value, as a `DECIMAL` does (Increment 221; the twin of the Java
   engine's mercury-composable #686, the maintainer's ruling of 2026-11-27).** A `COMPUTE` whose text carried a
   comparison or boolean operator was a boolean statement whatever else it held, and a number it computed was read
   as its truth: `COMPUTE: fee -> {a} > {b} ? 100 : 50` stored `true` for either branch, without an error, while the
   same expression in a `DECIMAL` stored `100` or `50`. Now a statement that carries a ternary - a question mark
   outside a string literal - is a number statement in a `COMPUTE` as it is in a `DECIMAL`: it stores the branch's
   value; the comparison belongs in the ternary's test; a text value must spell one number or be written inside
   quotes (Fixed 6); and a boolean result fails by name (`Boolean result where a number was expected`), a boolean
   being stored with `CONDITION`. A `COMPUTE` with a comparison and no ternary stays a boolean statement. The test
   is `expression_source::has_ternary`. Covered by `compute_ternary_matches_java_semantics` in `graph_runtime.rs`
   over the Java engine's three fixtures `unit-test-compute-ternary*`, copied byte for byte, which failed against
   the unchanged statement code, and by a unit test of the ternary test; one sentence of the skills reference is
   pinned in the claims registry; the skills reference, the command reference, the command catalog, the AI agent
   guide's checklist and the `graph-math` help page state the rule, and the Playground bundle is the Java engine's
   (`npm run release:rust`). **Upgrade note - READ:** a graph that read the result of a `COMPUTE` with a comparison
   inside a ternary as a boolean now reads a number. An `IF` over that result alone takes the same branch as before
   for a zero and a non-zero value; a response carries the number where it carried `true` or `false`; a comparison
   of the result with `true` fails by name. A ternary whose branches are booleans moves to a `CONDITION`. A text
   value in such a ternary's test that is not a number is written inside quotes.

8. **A flag of a `rest.yaml` entry is on for the text `true` as well as for the boolean, as the Java engine reads it
   (Increment 222; the maintainer's ruling of 2026-11-29).** `tracing` and `stream` were on only for the YAML boolean
   `true`. A quoted value (`tracing: "true"`, `'TRUE'`) left the flag off without a word, and so did a reference
   (`tracing: ${TRACING:true}`): a `${...}` reference is resolved when the file is loaded and what it resolves to is
   always text, so a flag could not be set from an environment variable or a configuration key at all. The Java
   engine is the reference implementation, and its `RoutingEntry` reads a flag as text (`getProperty`) and compares
   it with `true` ignoring letter case; the two language packs now read the text the same way in their REST
   automation. This engine does too, in one helper, `parse_flag` in `routing.rs`: a flag is on for the boolean
   `true` and for the text `true` in any letter case, and off for everything else - `false`, the text `yes`, `on`
   or `1`, a number, text with spaces around `true`, an empty value, a missing key - without an error or a warning,
   as in Java (a language pack refuses a value that is neither `true` nor `false` at start; an engine does not).
   `tracing` and `stream` are the only flags this engine reads from an entry: `upload` and `trust_all_cert` belong
   to multipart upload and the HTTP relay, which are not ported. Covered by four unit tests in `routing.rs`, each
   value written for `tracing` and for `stream`; the two for the text and for a resolved reference failed before
   the change. The REST automation guide states the rule. **Upgrade note:** an entry that writes `tracing` or
   `stream` as the text `true` - in quotes, or through a reference that resolves to `true` - had the flag off and
   has it on now: its endpoint starts a trace, or answers as a stream. To keep a flag off, write `false` or leave
   the key out. An entry written with the boolean is unchanged.

9. **The Playground's web bundle ships the license notices of the open-source packages compiled into it (Increment
   223; the twin of the Java change).** The bundle that this engine serves from
   `crates/knowledge-graph/resources/public/assets/` is built in the Java repository's webapp and compiles in 92
   npm packages of other parties - React, React Flow, react-markdown, react-router and what they bring in - under
   the MIT, ISC and BSD 3-Clause licenses, each of which asks for its copyright and permission notice to accompany
   every copy. The minified chunks carried none. The webapp build now writes them to `THIRD-PARTY-LICENSES.md`
   beside the chunks, one entry per package with its version, its license and the license text, and the deploy
   brings the file here: it is committed with the bundle and packaged with the `mercury-knowledge-graph` crate. No
   chunk and no page changed. `the_bundle_ships_its_license_notices` in `tests/home_page.rs` holds the bundle to
   its notices file; the Java repository, where the bundle's source maps are tracked, checks that every package
   has its entry. The README credits the packages and the browser-tab icon. **Upgrade note:** none - an
   application that copies the bundle's files out of the crate copies `THIRD-PARTY-LICENSES.md` with them.

### Security

1. **libz-sys 1.1.33 (Increment 206).** The `audit` gate failed on 2026-11-18 on RUSTSEC-2026-0544 (CVE-2026-85091), published
   on 2026-11-11 against `libz-sys` 1.1.31 and patched in 1.1.33: a heap buffer overflow in the bundled zlib. `libz-sys`
   reaches the workspace through `rdkafka-sys` (`minimalist-kafka` and the two Kafka examples). The lockfile moves that one
   crate. **Upgrade note:** none - a lockfile bump; an application that builds `mercury-minimalist-kafka` with its own
   lockfile updates `libz-sys` itself (`cargo update -p libz-sys`).

2. **url 2.5.9 (Increment 209).** The weekly `audit` run of 2026-11-23 failed on RUSTSEC-2026-0592 (GHSA-hrj5-67jp-wqp9),
   published on 2026-11-20 against `url` 2.5.8 and patched in 2.5.9: a stack overflow in `Url::origin()` on nested `blob:`
   URLs. `url` reaches the workspace through `redis` (the four Redis extensions), which parses the configured Redis
   address with it and never calls `Url::origin()`. The lockfile moves `url` and `form_urlencoded` (1.2.3, which the new
   `url` requires). **Upgrade note:** none - a lockfile bump; an application that builds a Redis extension with its own
   lockfile updates `url` itself (`cargo update -p url`).

3. **The Playground bundle is rebuilt with React Router 8.5.1 (Increment 224; the twin of mercury-composable
   #698).** Three advisories reached the Playground webapp in the Java repository on 2026-12-01. It locked React Router 8.3.0
   and compiled it into the bundle this repository deploys: GHSA-2rq8-3rm6-2w8f (high: a denial of service through
   unbounded route-manifest path expansion while a server renders a document), GHSA-qhgm-jj2j-75wj (high: prototype
   pollution through the vendored turbo-stream deserializer) and GHSA-mjj8-rxh9-q8f5 (medium: cross-site scripting
   through the attributes of a meta refresh); 8.5.1 fixes all three. The first and the third are in the router's
   server rendering, the second in its decoding of framework data. The Playground uses the client-side router alone,
   defines no loader, fetches no route data and renders nothing on a server. The bundle here is the Java
   repository's rebuild byte for byte: the router chunk, the index chunk that imports it and the entry page change,
   every other file is the previous build, and the notices file names React Router 8.5.1. This repository holds no
   lock file for the webapp, so no scanner reported it here; the bundle is what it ships.
   **Upgrade note:** none.

### Documentation

1. **The flow schema reference and the command reference follow the Java pages (Increment 210).** This repository's
   guides follow the Java repository's text, and a difference needs a reason stated where it is. The flow schema
   reference was a terse page with no data-mapping tables and no plugin catalog; it is now the Java page: every field,
   the execution types with examples, the namespace and constant tables, the HTTP input dataset and the plugin
   catalog, the six date plugins included. A note marked *Rust port* says where this engine differs: a flow does not
   receive upload streams or file names (cookies and session values arrive with Increment 211, under `Fixed`), there
   is no stack trace and no PoJo class name, and the compiler ignores a field that does not belong to an execution
   type. The command reference's constants, source forms and statements are definition lists as in the Java page, and
   it gains the root `purpose` rule of the deployment gate and the note that `inspect` returns a subtree. No behaviour
   changes.

2. **Stale statements corrected and anchors repaired across the guides (Increment 212).** A review of every guide page
   against its Java counterpart found sentences that were true when written and that the engine no longer matches.
   Corrected, each against the source: a duplicate route is reloaded with a warning and does not stop the application
   (four pages); `register` creates a public function and `register_private` a private one; Event over HTTP is
   ported; the Kafka flow adapter and its header keys are part of this engine through `minimalist-kafka` (four
   pages, with the three `kafka.*` rows of the observability table and the routes `simple.kafka.notification`,
   `sync.prepare` and `sync.await`); the Playground ships fourteen tutorials; `session reset` clears the draft
   graph; the envelope uses the standard wire format shared with the Java engine; REST automation adds six default
   endpoints; the Java engine bounds its Kafka producer close; thirteen crates are published. Repaired: the heading
   ids of the registration metadata contract, with its string length row, which the flow schema reference links;
   the `#log-context` anchor of the observability guide; and the links between the syntax guide, the flow grammar,
   the skills reference and the flow schema reference. No behaviour changes.

3. **`transaction.journal.recorder` is marked as not served by this engine (Increment 213).** The observability guide
   and the reserved names page describe the route as receiving request and response journals. Journaling is not
   ported, so this engine never produces a journal and nothing is delivered to the route. Both pages keep the
   description and gain a note marked *Rust port*: the feature is a legacy requirement that predates the knowledge
   graph, and a transaction audit here is a task added to the flow or a node with a composable function added to the
   graph. No behaviour changes.

4. **Hot deployment driven live with the Java engine on one folder, and the guides corrected from the drive (Increment
   215; the twin of the Java repository's RFC-0017 WP5 record).** The Java repository's
   `docs/test-reports/hot-deploy-live-drive.md` records this engine and the Java engine over one hot folder: a set
   deployed on one served by the other at its next lookup, replaced three times, undeployed from either side, restored by
   a restart, a task reaching a language-pack sidecar through `server.url`, the negative controls first. Three
   corrections, mirrored here: a switch that is off leaves the function unregistered and REST automation skips its entry,
   so the URL answers 404 (the 503 the guides promised is a switch on with the folder refused - the configuration
   reference, the AI agent guide, `help deploy`, the scripts' README and the scripts' hints); bytes altered inside a
   well-formed package pass the strict read, so the digest header is the check (the AI agent guide); the provider named
   by `server.url` must publish the function, since the Event API serves public functions only and a private one answers
   403 (the skills reference and the AI agent guide). The Playground bundle gains the Tools menu's **Graph set
   deployment**, which opens the packaging panel straight in its Deploy view (the webapp is one source for both engines).
   **Upgrade note:** none - documentation, the scripts' messages and a menu entry.

5. **The AI agent guide's checklist carries the rule for text in a number expression, in step with the Java engine's
   guide.** The skills reference and the `graph-math` help page state it since Increment 220; the checklist, the page
   an AI author reads first, did not. Its new item: in a `DECIMAL`, or a `COMPUTE` or `IF` without a comparison, a
   text value must spell one number, and a date, a code or an identifier is compared by writing its selector inside
   quotes or in a `CONDITION`. It also says what quotes do: they make a string, so two strings that are both
   canonical numbers still compare as numbers, while a zero-padded code compares as text. Pinned in the claims
   registry to `text_value_statements_match_java_semantics`, which gains the two cases. **Upgrade note:** none -
   documentation and a test.

6. **The guides recommend YAML 1.2.2 for every YAML file, without the additional syntax of YAML 1.1 (the
   maintainer's ruling of 2026-11-29; the twin of mercury-composable #690).** This engine reads YAML 1.2; the Java
   engine's reader (SnakeYAML) is a YAML 1.1 reader and also takes `yes`, `no`, `on` and `off` as booleans, `010`
   as octal 8, `16_000` as 16000, `1:30` as 90, an unquoted date as a moment in its JVM's time zone, and the merge
   key. So a file that uses those forms reads one way in a Java application and another way here. The
   Configuration Reference gains *Writing a YAML file: YAML 1.2.2*, with what to write and what not to write, and
   what this engine makes of each form as measured through `ConfigReader`: `yes` and `on` are text, a number with
   a leading zero is text, `0o10` is 8, `0b101` is 5, `16_000` and `1:30` are text, a date is text, `<<` is an
   ordinary key, and `1.0` reads back as the text `1`. The AI developer guide's invariants, the Event Script AI
   agent guide's pre-write checklist, the flow catalog's invariants, the REST automation guide and `llms.txt`
   carry the rule, so that an AI assistant meets it before it writes a file. No reader changes. **Upgrade
   note:** none - documentation.

7. **The README says where the legacy Java versions are.** This repository held the Java Mercury, 1.x to 3.x,
   before it became the home of the Rust version. Its release branches are gone; each of those releases is a tag
   and a GitHub release, `v1.12.8` to `v3.0.19`, and the README's note names that range. **Upgrade note:** none.

---
## Version 4.12.30, 11/5/2026

The lock-step twin of Java 4.12.30, catching up from 4.12.27 with every common feature the Java engine shipped since. Java
4.12.28 and 4.12.29 were Java only because their headline work was the mini-scheduler, which this engine does not have, so
this port takes no number for them. The agent loop `llm.run` arrives in the new opt-in crate `mercury-agent-loop`, the
thirteenth published crate (Added 3); a graph run gains an asynchronous `graph.extension` (Added 2) and progress events for
a caller that watches it, with the WebSocket entry `/ws/graph-run/{graph_id}` (Added 4); the Playground panel takes its name
from `playground.panel.name` and the Playground bundle and help are redeployed (Added 5); the AI companion broker, renamed
from the Playground session broker and kept once in the starter template, can subscribe to a session a human opened first
(Added 6, Changed 4); an aborted flow whose caller cannot be told is recorded in the log (Changed 2). **Upgrade notes:**
CompileGraph refuses a blank `progress` and an input mapping to `header.x-return-path`, and `graph.progress.*`,
`graph.run.socket.reply` and, once an application links `mercury-agent-loop`, `llm.run` are reserved route names (Added 3
and 4). A command or a note that names `scripts/playground-session-broker.mjs` names `scripts/ai-companion-broker.mjs`, run
from `templates/starter-graph` (Changed 4).

### Added

1. **The envelope golden vector `standard-trace-context` (Increment 195).** The Java engine added it in mercury-composable
   #213 (2026-07-21) after this engine's conformance review found that no vector carried `span_id`, the field that parents a
   trace across languages; this repository's copy of `vectors.json` was never re-synced. The file is now byte-identical with
   the Java engine's and the language packs' copies, seven vectors, and `envelope_wire_format` decodes and round-trips six
   standard ones (the compact vector stays skipped). The codec passed the new vector unchanged. **Upgrade note:** none - a
   test fixture; no shipped behaviour changes.
2. **An asynchronous `graph.extension` (Increment 197).** `async=true` starts the target, a deployed graph or a flow,
   and continues to the next node at once, so a graph whose work runs longer than a caller waits can answer with an
   advice (an HTTP 202) while the target runs. The target inherits the business correlation id and runs under its own
   TTL, or the node's `ttl` when it declares one; nothing comes back, so the deployment gate refuses an `output[]` on
   the node, and refuses `async` on any other skill. `exception=` covers only a failure to start: a target that does
   not exist, or an input the target graph's root `schema` refuses, checked before the run starts. With `for_each` the
   node starts one run per element, `concurrency` bounding how many are active, and checks every element's input
   before any run starts. The end of each run is logged with its status. The twin of mercury-composable #609.
   **Upgrade note:** none; a node without `async` runs as before.
3. **The agent loop, `llm.run`, in the new opt-in crate `mercury-agent-loop` (Increment 198).** A graph node calls
   `llm.run` with `graph.task`, giving it a tool catalog held on the graph, a prompt and its settings. The loop sends
   each model turn to `llm.chat`, served by the LLM helper of mercury-python or mercury-nodejs
   (`extensions/llm-helper`, with a transcript store configured), and calls the route each tool's name maps to. Before
   the first turn it checks the whole catalog and that every route is served, so a bad catalog fails before a token is
   spent. It validates each input against the row's schema (a closed JSON Schema subset), applies the node's mode to
   each tool call (`write`, the default, holds a tool marked `write: true` for a person; `auto` runs every call;
   `manual` holds every call; `unattended` refuses a marked write), lets a row with `ask: true` and no route put a
   question to a person, resumes from the approval block with one decision per waiting call, and stops at
   `max_turns`, at its `timeout`, at a refusal or at a cut-off turn. It answers with an envelope a decision node routes
   on. When its caller names a return route in `x-return-path`, it sends its progress events there. Settings and their
   global defaults: `llm.run.max.turns` (10), `llm.run.result.limit` (65536), `llm.run.transcript.ttl` (7d),
   `llm.run.transcript.retention` (0) and `llm.run.timeout` (25s). The shared vector file `llm-run-vectors.json` (105
   loop cases, 29 schema cases) is byte-identical with the Java engine's. `PostOffice::send_untraced` in platform-core
   is now public, the send a progress event uses. The twin of mercury-composable #605 and #606. **Upgrade note:** none;
   nothing changes until an application links the crate, and `llm.run` is a reserved route name once it does.
4. **Progress events from a graph run, and the WebSocket entry `/ws/graph-run/{graph_id}` (Increment 199).** A caller
   that watches a run gets progress events while it goes on, then one terminal event, `result` or `error`: on a REST
   endpoint with `stream: true` as server-sent events (a run that sends none still answers single-shot), on the new
   WebSocket entry `/ws/graph-run/{graph_id}` as text frames (off by default, `graph.websocket.enabled`;
   `graph.websocket.ttl`, 30m), or, for any other entry, to the route its `x-return-path` header names when
   `return.path.routes` declares it (a prefix entry ends with `*`; a bare `*` is refused at startup). A node opts in
   with `progress=<text>`: the engine sends `node.start`, a `graph.task` function gets the node's relay route as
   `x-return-path`, and a synchronous subgraph returns its events through it, so `llm.run`'s events reach the caller.
   Events carry names, routes, counts and statuses only, and are not traced. A stream the engine opens allows the
   flow's TTL plus 5 seconds of idle, so the run's own terminal event always arrives first. A plain REST request is
   unchanged, and an inbound HTTP `x-return-path` header has no effect. `examples/kafka-demo` adds
   `kafka.progress.publisher`, a return route that publishes each event to a Kafka topic, one run per partition. The
   twin of mercury-composable #611. **Upgrade note:** CompileGraph refuses a blank `progress` and an input mapping to
   `header.x-return-path`; `graph.progress.*` and `graph.run.socket.reply` are reserved route names.
5. **`playground.panel.name` renames the Minigraph Playground panel (Increment 200).** Set it in `application.yml` or at
   launch, for example `-Dplayground.panel.name='My Awesome Dev Dashboard'`, and the heading in the panel's top-left
   corner reads that name; without it, or with a blank value, it reads `Minigraph Playground`. `get.index.html` writes
   the name, escaped for HTML, into the Playground page's panel-name tag in dev mode; the browser tab and the JSON-Path
   playground keep their titles. The Playground bundle and help pages are redeployed from the Java repository
   (`index-CXcJLB42.js`), so the help now covers `async=true` and `progress`. The twin of mercury-composable #617.
   **Upgrade note:** none; without the property the panel reads as before.
6. **The AI companion broker can subscribe to a session a human opened first (Increment 201).** `POST /subscribe` with
   `{"sessionId": "ws-..."}` makes the broker's own session a subscriber of that primary session, as `session subscribe`
   typed in a browser would; the companion endpoint still refuses topology commands. The broker's session then holds a
   copy of the shared draft, and when the human's session closes, the engine frees it as a primary that keeps the
   work-in-progress, so the agent hands its id over and the human recovers the work by subscribing to it. `GET /session`
   now also reports `subscribedTo` and `subscribers`, read from the engine's own topology lines. The twin of
   mercury-composable #618. **Upgrade note:** none; the other calls are unchanged.

### Changed

1. **The Playground's LLM relay names the helpers' new folder (Increment 194).** Both language packs moved their LLM helper
   from `examples/llm-helper/` to `extensions/llm-helper/` (mercury-python #46, mercury-nodejs #114), so the 503 that
   `/api/llm/stream` answers when no helper is mapped now reads "start the LLM helper (extensions/llm-helper of
   mercury-python or mercury-nodejs)". The Playground README and the commented start commands in its
   `event-over-http.yaml` follow. The lock-step twin of mercury-composable #601. **Upgrade note:** none - the route, its
   status and the rest of the message are unchanged.
2. **An aborted flow whose caller cannot be told is recorded in the log (Increment 196).** A flow launched with no
   callback, or whose callback route is no longer served, has nobody to tell when it aborts. The executor already
   ended such a flow, but recorded nothing; it now logs `Flow <id>:<instance> aborted with status <status> - <reason>`,
   followed by `. Unable to tell <route> - <cause>` when the callback route is gone. The twin of mercury-composable
   #610, where the same abort had left the flow open. **Upgrade note:** none; one error line per such abort.
3. **A single-shot reply that reaches a streaming HTTP response whose head is already sent is logged as such
   (Increment 199).** The warning reads "Single-shot reply to ... dropped - its streaming response has already
   started", Java's text, where it read as an invalid stream signal; a graph run whose flow timed out after it had
   streamed progress does this on every such timeout. What the client receives is unchanged. The twin of
   mercury-composable #611's Changed item. **Upgrade note:** none.
4. **The Playground session broker is the AI companion broker, and only the starter template carries it (Increment
   201).** `scripts/playground-session-broker.mjs` is now `scripts/ai-companion-broker.mjs`, named for what it is rather
   than for a word that also means a Kafka or message broker. The `minigraph-playground` and `distributed-cache-example`
   examples no longer carry copies: their `scripts/README.md` runs the template's
   (`node ../../templates/starter-graph/scripts/ai-companion-broker.mjs --target ...`), and the distributed-cache
   example's points the broker at its own port, 8305, since it serves the Playground in dev mode (its README said it
   did not). The twin of mercury-composable #618. **Upgrade note:** a command or a note that names the old file names
   the new one; a project copied from the template earlier keeps its own copy, which works as before.

### Documentation

1. **The LLM helper certification report's reproduce commands start the helpers from `extensions/llm-helper/`
   (Increment 194).** The report's environment rows, which record the drive of 2026-10-01, keep the folder the helpers lived
   in then.
2. **How to start a human-AI collaboration (Increment 201).** The AI agent guide's new *Start a collaboration*: the
   human starts the application in a terminal to see its log, the agent starts a persistent WebSocket connection with
   the AI companion broker and hands over `session subscribe {id}`, and the two collaborate with the agent holding the
   primary session, which never times out; a tab the browser throttles in the background is closed at the idle timeout
   (`websocket.idle.timeout`, 60 seconds) and recovers by subscribing again. A second path covers a session the human
   opened first. The session grammar and *Playground and companion* state what the topology does to the draft. The
   configuration reference's `websocket.idle.timeout` drops its note that the Java engine counts minutes: both count
   seconds. The twin of mercury-composable #618.

---
## Version 4.12.27, 10/30/2026

The lock-step twin of Java 4.12.27. A dead-letter copy keeps its record's key (Fixed 1), a failed Schema Registry request is
retried as Confluent's client retries one (Changed 1), and the schema caches follow the Confluent client's, which retires
`schema.registry.cache.ttl` (Changed 2). One RustSec lockfile bump is included: `libz-sys` (Security 1). The Java release's
dependency changes (Tomcat 11.0.27, Spring Boot 4.1.2 and the library round) and the mini-scheduler's job time zone have no
counterpart in this engine. **Upgrade notes:** a lookup against a registry that never answers now fails after four attempts,
and `max.retries: 0` keeps the single attempt (Changed 1). With `schema.registry.cache.ttl` unset, a newly registered `latest`
schema version is picked up within 60 seconds instead of 30 minutes; a value still set is passed on as `latest.cache.ttl.sec`,
with a warning (Changed 2). A dead-letter reprocessor reads the original key from the record (Fixed 1).

### Security

1. **libz-sys 1.1.31 (Increment 192).** The `audit` gate failed on 2026-10-30 on RUSTSEC-2026-0418 (GHSA-8p3x-q3q3-q3v5),
   published on 2026-10-28 against `libz-sys` 1.1.29 and patched in 1.1.31: its build script logs the compiler command it
   probes with, and with `cc` 1.6.0 or later that command carries the whole build environment, so any secret in it lands in
   the build script's output under `target/`. `libz-sys` reaches the workspace through `rdkafka-sys` (`minimalist-kafka` and
   the two Kafka examples). The locked `cc` is 1.2.67, so this workspace's builds were not exposed. The lockfile moves that one
   crate. **Upgrade note:** none - a lockfile bump; an application that builds `mercury-minimalist-kafka` with its own lockfile
   and `cc` 1.6.0 or later updates `libz-sys` itself (`cargo update -p libz-sys`).

### Changed

1. **A failed Schema Registry request is retried, as the Java engine's Confluent client retries one (Increment 191).** The
   registry client made one attempt per lookup, so a registry that was briefly unreachable dead-lettered the next record of every
   schema id due a lookup, and failed a publish with a `subject` header. A request answered 408, 429, 500, 502, 503 or 504, or
   failed by the network, is now tried again up to `max.retries` times; before retry `n` (from 0) the client waits a random time
   from 1 ms to `min(retries.wait.ms × 2^n, retries.max.wait.ms)`, the policy of Confluent's `RetryExecutor`, with its keys and
   defaults (3, 1000 and 20000) in `schema-registry.yml`. A not-found id and a refused credential still fail at once. **Upgrade
   note:** a lookup against a registry that never answers now fails after four attempts and at most seven seconds of waiting, each
   attempt still bounded by its 10-second timeout; `max.retries: 0` in `schema-registry.yml` keeps the single attempt.

2. **The schema caches follow the Confluent client's, and `schema.registry.cache.ttl` is retired (Increment 193).** The
   twin of the Java engine's change (mercury-composable #598), which found that the Java codec's own cache in front of
   Confluent's registry client saved no registry request: that client keeps every schema fetched by id for the life of
   the process and caches a subject's `latest` version for `latest.cache.ttl.sec` (60 seconds). This engine has no
   Confluent client, so its caches now do what that client does: a schema by id is cached for the life of the process
   (bounded to 1000 ids) instead of 30 minutes after each fetch, and `latest` for `latest.cache.ttl.sec` in
   `schema-registry.yml` (default 60; 0 = not cached). The pinned-version cache is unchanged. **Upgrade note:** with
   neither key set, a newly registered `latest` version is picked up within 60 seconds instead of 30 minutes, and a
   registry outage can affect only a schema id's first lookup after a start. An application that sets
   `schema.registry.cache.ttl` (or `schema.registry.consumer.cache.ttl`) keeps its value for `latest`: it is passed on
   as `latest.cache.ttl.sec`, with a warning at startup, unless the template sets that key; move it to
   `schema-registry.yml` as `latest.cache.ttl.sec` (seconds).

### Fixed

1. **The dead-letter copy keeps the record key (Increment 191).** The twin of the Java engine's fix (mercury-composable #597). The
   flow adapter wrote a failed record to its `dlq-topic` without its key, so a reprocessor lost the key and a keyed record landed
   on a random dead-letter partition. `KafkaRequestPublisher::publish_keyed` takes the key, and the dead-letter write passes the
   original record's key bytes. **Upgrade note:** none - a keyed record's dead-letter copy now lands on the partition its key
   hashes to (murmur2, as the Java producer hashes it).

### Documentation

1. **The Minimalist Kafka guide catches up with the Java guide's application-builder corrections (Increment 191).**
   `simple.kafka.notification` publishes without a key, so per-entity ordering takes an explicit `partition` header (the guide had
   implied keyed publishes); the dead-letter copy keeps the key; and a registry outage dead-letters a record once the client's
   retries are spent - for the first record of each schema id after a start (Changed 2) - so every `schema.enabled` binding
   should have a `dlq-topic`. The configuration reference, the bundled
   `schema-registry.yml` and the port spec (§7 item 13) list the retry keys.

---
## Version 4.12.26, 10/26/2026

The lock-step twin of Java 4.12.26, catching up from 4.12.24 (Java 4.12.25 closed the findings of the field's Sonar gate and had
no counterpart here). A JSONPath outside RFC 9535 is refused instead of answered with null, and a substituted value can no longer
change a query's structure (Changed 5 to 7, RFC-0010). Flows and graphs gain the date plugins `f:addDays` and `f:daysBetween`
(Added 4), the companion endpoint reports every refusal by the engine's own flag (Fixed 2), and the Playground gains mock model
variables, a PNG export, a favicon and the graph-set worked example. Three RustSec lockfile bumps are included: `rustls`,
`rustls-webpki` and `tokio` (Security 1 to 3). The Java release's dependency changes and its live invocation observers for an APM
agent have no counterpart in this engine. **Upgrade notes:** read Changed 5 and 6 before upgrading - a flow or a graph whose `$`
path is not RFC 9535 now fails at startup, and a value that carried query syntax into a `$` path now fails the mapping. Changed 1
and Fixed 2 concern the dev-mode Playground and its companion driver only.

### Security

1. **rustls 0.23.46 (Increment 180).** The `audit` gate failed on 2026-10-16 on four RustSec advisories against `rustls` 0.23.45,
   published on 2026-10-14 and all patched in 0.23.46: RUSTSEC-2026-0346 (`Debug` impls for client session values expose TLS
   secrets), RUSTSEC-2026-0347 (buffered application data sent to the outer server after an ECH rejection), RUSTSEC-2026-0348
   (Brotli certificate decompression can allocate up to 1 GiB before authentication) and RUSTSEC-2026-0349 (an unauthenticated
   ServerHello can downgrade later connections to classical key exchange). The lockfile moves that one crate; its dependents are
   `tokio-rustls` (the platform's HTTP client) and `redis` (the four Redis extensions). The workspace builds and its tests pass
   unchanged. **Upgrade note:** none - a lockfile bump, no API change.
2. **rustls-webpki 0.103.16 (Increment 182).** The `audit` gate failed on 2026-10-21 on RUSTSEC-2026-0382 against `rustls-webpki`
   0.103.15, published on 2026-10-20 and patched in 0.103.16: certificate verification may accept distrusted intermediates. The
   lockfile moves that one crate; it sits behind `rustls` 0.23.46, whose dependents are `tokio-rustls` (the platform's HTTP client)
   and `redis` (the four Redis extensions). The workspace builds and its tests pass unchanged. **Upgrade note:** none - a lockfile
   bump, no API change.
3. **tokio 1.54.1 (Increment 190).** The weekly `audit` run of 2026-10-26 reported RUSTSEC-2026-0386 against `tokio` 1.52.3,
   published on 2026-10-13 and filed as *unsound*, not as a vulnerability: `AsyncFd::new` and three related constructors accept
   any file descriptor without proof of ownership, so a descriptor closed and reused while an `AsyncFd` is alive can lead to a
   use-after-free. No code in the workspace or its locked dependencies calls those constructors. The 1.52 line has no patched
   release; 1.54.1 is patched. The lockfile moves that one crate, the runtime under every crate of the workspace. The workspace
   builds and its tests pass unchanged. **Upgrade note:** none - a lockfile bump, no API change.

### Added

1. **The Playground's dry run mocks model variables (`POST /api/mock/{id}?namespace=model`; Increment 181).** The twin of the Java
   engine's change. A deployed graph's model is partly set before the first node - `model.cid` from the request's correlation-ID
   header - and a dry run has no request, so the console's `instantiate graph` lines were the only way to set a model variable. The
   mock upload gains a third namespace: a JSON object whose keys are model paths (`tier`, `limits.daily`, `items[0]`) sets each as
   `model.{key}` and leaves the others in place, with the console line "Mock data loaded into 'model' namespace", in every member's
   instance of a collaborative session. A key with an empty path segment, a bad index or a null value is refused (HTTP 400). The
   regenerated bundle's Upload form gains **Model variables** rows - a name, a type (text, number, boolean or JSON) and the value -
   posted after the headers, and its labels read **JSON payload (input body)** and **Input header (optional)**; `help upload` is
   mirrored from the Java repository. **Upgrade note:** none - a new namespace.
2. **The Playground exports the graph as a PNG image (Increment 183).** The Graph tab's toolbar gains an **Export PNG** button that
   saves the whole graph, not only the part the viewport shows, at zoom 1 with a solid background and 2 image pixels per graph
   pixel, as `<graph-id>.png`; the minimap, the zoom controls and the selection outline stay out of the image, and the node cards
   are drawn without their shadow, which Safari paints as a solid grey block. There is no SVG
   export: the renderer's SVG keeps the node cards as HTML inside `foreignObject`, which vector editors and office suites show as a
   blank image. The change is in the Java repo's webapp (mercury-composable #571, with the npm dependency `html-to-image` 1.11.11,
   MIT); this repo receives the regenerated bundle, which carries both #570 and #571: `index-CWNizJaH.js` became
   `index-Dhz_Pqc_.js` and `index-DaTDFwQo.css` became `index-BH572KKk.css`; the vendor chunks and the 44 help pages are
   unchanged. **Upgrade note:** none - a new toolbar action in the dev-mode Playground.
3. **The Playground engine has a favicon - the Mercury atom.** `resources/public/favicon.ico` holds 16, 32 and 48 px images of the white
   atom that the documentation site and the API playground use, on the API playground's deep purple. It is the same file as the Java
   engine's; every Playground page load used to answer `/favicon.ico` with 404. **Upgrade note:** none.
4. **`f:addDays` and `f:daysBetween` - calendar-date arithmetic in a flow or a knowledge graph (Increment 189).** The twin of the
   Java engine's plugins (mercury-composable #591): `f:addDays(date, days)` returns the date a whole number of days later (earlier
   for a negative number), `f:addDays(text(2027-01-15), int(15))` being `2027-01-30`, and `f:daysBetween(from, to)` the whole days
   between two dates as an integer, the earlier date excluded and the later one included, in either order: 2027-04-10 to
   2027-05-11 gives 31, the same date twice 0. A date is an ISO-8601 calendar date written exactly as `YYYY-MM-DD`, with no time
   and no time zone. A date of another shape, a day the calendar lacks (`2027-02-30`), a fractional number of days, a null
   argument and a result outside the years 0000 to 9999 are refused with the Java engine's messages. Pinned by the shared
   `date-plugin-vectors.json` (65 vectors, byte-identical with the Java repository) and the graph fixture
   `unit-test-date-arithmetic-1`; the graph contract types the results (`string`, `integer`). The mirrored help page arrives with
   the regenerated bundle: `index-D5Sx-GL2.js` became `index-MYdzjeK5.js`. **Upgrade note:** none - two new plugins.

### Changed

1. **The Playground processes mock headers as a request's headers (Increment 181).** A header uploaded through
   `POST /api/mock/{id}?namespace=header` was stored as written. It is now processed as the HTTP edge and the deployed walker process
   a request's: every name in lower case (two names that differ only by case are refused), CR and LF removed from a value, the
   business correlation-ID header (`http.correlation.id.header`, X-Correlation-Id by default) setting `model.cid` - and, when the
   upload has none, the header carrying the instance's `model.cid` - and `x-iteration-index` setting `model.iteration_index`. The
   console names each derived value. **Upgrade note:** a dry run that read a mock header back under its written case now sees the
   lower-case name; a graph reading one header by name is unaffected.
2. **The Playground's graph view widens a node whose text would wrap heavily (Increment 183).** Every node was 240 px wide, so a
   node with long mapping lines or a long description grew into a tall, narrow column. A node now starts at 240 px and widens in
   40 px steps, up to 480 px, while its property values would wrap onto more than 1.5 lines per row on average; every node in a
   layout column takes the width of the column's widest node, and thumbnail mode keeps every card at 240 px. The change is in the
   Java repo's webapp (mercury-composable #570); this repo receives the regenerated bundle (see Added 2). **Upgrade note:** none -
   a layout change in the dev-mode Playground only.
3. **The Playground's command input states its keys once.** The input box's placeholder repeated the hint printed below it; it now reads
   "Enter command", and the hint below uses symbols: "⏎ to send · ⇧⏎ for new line · ↑↓ for history". The change is in the Java repo's
   webapp (mercury-composable #571); this repo receives the regenerated bundle (see Added 2). **Upgrade note:** none.
4. **The Playground bundle is rebuilt with Vite 8.3.5 (Rolldown 1.2.15; Increment 184).** The Java repo's webapp moved from Vite 8.1.5
   to close five Vite dev-server advisories (mercury-composable #572). The new Rolldown emits a different bundle - every JavaScript
   chunk changes, the CommonJS interop helper among them - so this repo receives the rebuilt files, byte-identical with the Java
   repo's: `index-Dhz_Pqc_.js` becomes `index-CrqpNrFx.js`, and the vendor and runtime chunks get new hashes. The stylesheet, the
   favicon and the 44 help pages are unchanged. **Upgrade note:** none - in Chrome and Firefox the rebuilt bundle behaves the same.
5. **A JSONPath outside RFC 9535 is refused, not answered with null (RFC-0010 WP3; Increment 185).** The twin of the Java engine's
   change, which replaces Jayway with an in-house RFC 9535 engine. This engine already evaluated `$` paths with `serde_json_path`,
   an RFC 9535 implementation, so the two engines now accept the same queries, give the same answers and refuse the same way.
   - **At evaluation.** A `$` path the parser refuses used to answer a silent null, the same as a missing value. It now fails the
     mapping by name, as `reason at position N of 'path'`, and the Playground's JSON-Path console prints that reason.
   - **At deployment.** The flow compiler drops a task whose `$` source is not RFC 9535, as it does for any invalid mapping entry,
     with an ERROR that names the standard; CompileGraph, the graph-set packager and the Playground's `run` reject such a graph.
     The check covers a data mapping's source, a simple plugin's `$` argument and a data dictionary's default value. A reference in
     the path (`{model.key}`, `[model.i]`, `{namespace.key}`) is checked by where it lands; its value is still substituted first.
   - **A `{reference}` never holds a JSONPath query** in a knowledge graph: `{$.input.body.amount}` in a `graph.math` expression or
     a mapping source is refused.
   - **A simple plugin's `$` argument reaches the plugin whole.** The argument splitter cut it at a comma inside its brackets or a
     string literal; it now ends a `$` argument at the first comma outside them, and every other argument splits as before.
   - **Evidence.** The JSONPath Compliance Test Suite (`cts.json`, 715 cases, byte-identical with the Java engine's) runs against
     `serde_json_path`: every answer is the standard's and the 249 invalid queries are refused. Its normalized paths omit RFC 9535's
     escapes in 16 name-selector cases, which the engine never reads (pinned by name). The shared `jsonpath-source-vectors.json` (49
     vectors) and the parser and graph fixtures are byte-identical with the Java engine's, except one graph that differs where the
     two engines' tutorials differ (`graph.math` for `graph.js`).

   **Upgrade note (READ):** a flow or a graph whose `$` path this engine answered with null, because the path is not RFC 9535, now
   fails at startup: the flow loses that task and the graph answers 404. Jayway-only syntax (`in`, `=~`, `.length()` and the like)
   was always null here; the standard's forms replace it (`@.code == 'a' || @.code == 'b'`, `match(@.code, 'a|b')`,
   `length(@.tags)`). A `{$...}` reference is refused: map the value to a model variable first.
6. **A value substituted into a JSONPath cannot change the query's structure (RFC-0010 WP4; Increment 186).** The twin of the Java
   engine's change. A reference in a `$` path is still replaced before the query is parsed, and its value is now checked where it
   lands: in a name a key path (names joined by dots, each optionally with `[n]` indexes, as in `items[0].name`), in an index an
   integer, inside a string literal the author wrote its text escaped for that literal (its quote, its backslash and its control
   characters), and bare in a filter a number, a boolean or null as written and text as a string literal - Event Script keeping text
   that is already one literal (`10`, `true`, `'abc'`) as written, as it always has. A list or a map is never substituted. A value
   that fails its check fails the mapping by name (`Cannot substitute {model.key} into '$.input.body.{model.key}' - '*' is not a key
   path`). A simple plugin's `$` argument gets the same checks. The 39 substitution vectors in the shared
   `jsonpath-source-vectors.json` give the same queries and messages on both engines. **Upgrade note (READ):** a value that carried
   query syntax into a `$` path - a wildcard, a filter, `..` or a quote - now fails the mapping instead of changing the query; in a
   knowledge graph, a text value inside a literal the author quoted (`'{model.team}'`) is no longer quoted a second time, so that
   form now works.
7. **The guides describe RFC 9535 JSONPath (RFC-0010 WP5; Increment 187).** The Event Script syntax guide's JSON Path section states
   the grammar, the result shape, the refusal before a flow or a graph runs, a replacement for each Jayway-only form (which this
   engine answered with null) and the checks on a substituted value; the flow grammar, the knowledge graph's command reference, the
   commands catalog and the AI agent guide's pre-send checklist follow it. Seven claims pin the behaviour against this engine's
   tests: `json-path-result-shape` and `mapping-source-dynamic-variables` are updated, and five are new. The result-shape test is
   now `json_path_source_takes_the_mercury_shape`. The Playground bundle is redeployed from the Java repo with its help
   (`help graph-data-mapper`, `help tutorial 8`): `index-CrqpNrFx.js` became `index-D5Sx-GL2.js`, the vendor chunks, the stylesheet
   and the other 42 help pages are unchanged, and every deployed file is byte-identical with the Java repo's. **Upgrade note:** none.
8. **The Playground example deploys tutorials 2 to 14 as a graph set, and an import from a deployed model prints one line less
   (#387, the twin of the Java engine's #567).** The example is now the worked example of graph sets: `tutorial-1` and
   `support-triage` stay loose graphs, and tutorials 2 to 14 deploy as the set `tutorials` (`resources/graph/tutorials.pack`,
   version 1.0, byte-identical with the Java example's), unpacked into `file:/tmp/unpack`. When `import graph` falls back to a
   deployed graph model, the Playground no longer adds "Please export an updated version and re-import to instantiate an instance
   model" after "Found deployed graph model in {location}": the next line, "Graph model imported as draft", already says what
   happened, and the five tutorial help pages that quote the output follow. The unpack examples in `help package`, the
   starter-graph template's commented manifest and the AI agent guide used a folder under `/tmp/graph`, which the graph-set loader
   refuses because it is the Playground's temporary folder (`location.graph.temp`); they now use `file:/tmp/unpack` and state the
   rule, and the configuration reference's refusal sentence names a folder inside the temporary folder too. The help pages and the
   bundle are deployed from the Java repo. **Upgrade note:** none - an example's deploy layout, one line of dev-mode output and the
   docs.

### Fixed

1. **A text value with a backslash keeps it in a knowledge graph's quoted expression (Increment 186).** In a `graph.math` expression
   (`IF`, `CONDITION`, `COMPUTE`), a `{reference}` to a text value is quoted as a string literal, and the quoting escaped the quote but
   not the backslash. The expression lexer reads a backslash as an escape, so `C:\temp` became a tab and a value that ended with `\`
   escaped the closing quote and failed the statement. The backslash is now escaped first; the Java engine has the same fix.
   **Upgrade note:** none - an expression that compared such a value read the wrong text or failed.
2. **The companion endpoint reports every refusal as a failure, by the engine's own flag (Increment 188).** The twin of the Java
   engine's fix (mercury-composable #586). The synchronous companion endpoint (`POST /api/companion/{id}/sync`) decided `ok` by
   matching each console line against a list of error words, so a refusal worded otherwise came back `ok: true` and a driver that
   trusted `ok` believed the command had worked: `create node` on a node the model already holds (`node {name} already exists`), an
   `import graph` that the importer refused after resetting the draft, `import node` of a node the file does not hold, an `export`
   refused for its root's name, a `delete connection` between nodes that are not connected, and `list` with an unknown kind. The
   word list also failed commands that had worked: `help run`, `help schema` and seven tutorials answered `ok: false` for prose
   that mentions an abort or a "not found". The command service now sends each refusal with an error status, as the traveler
   already sent a traversal's abort, and the endpoint reports the first such line as its `error`, or the dispatch's own failure.
   `import node` from a file that does not exist, and `session` with an unknown argument, now say so instead of printing nothing.
   The WebSocket console shows the same lines. **Upgrade note:** a driver that sent `create node` to replace a node now sees the
   failure it always was; `update node` replaces a node.

---
## Version 4.12.24, 10/12/2026

The lock-step twin of Java 4.12.24: the range plugins' bounds and refinements that landed after the 4.12.23 tag (Increments 177 to
179). The Java release also answers a finding of the field's Snyk gate - Google Guava resolving to an old version through Confluent's
serializers in `minimalist-kafka` - which this engine has no equivalent of, so its content is item 1 alone. **Upgrade note:** an
application with a range table reads item 1's upgrade note; no other action.

### Added

1. **`f:minRange` and `f:maxRange` - the bounds of a range, typed by the notation; quoted text bounds; `f:rangeLookup` checks every
   band when it reads a table and refuses a value that is not a number or text (Increments 177 to 179; the twins of the Java
   plugins).** A band of a range table is one range written as text (`min..max`, the upper bound excluded; `min..` or `..max` leaves
   an end open), and until now a flow or a graph could place a value in a band but not read the band's bounds back.
   `f:minRange(range, default)` and `f:maxRange(range, default)` return the lower or upper bound, typed by the notation: a number
   written without a decimal point, within the 64-bit range, is an integer, any other number is its exact decimal as text (`2500.50`
   - the high-precision rule of `DECIMAL`, where a float would round it; `f:double` converts it when a floating-point output value is
   wanted), a text bound is text as written, and an open end answers the optional default, or Nil when there is none, so the
   null-source rule leaves a mapping target unset. A Nil range - the band a lookup did not choose, read back through a dynamic key -
   answers Nil, never the default: the default belongs to an open end, a bound the author placed, while a missing band has no
   bounds, so the read-back pattern below survives a miss with its targets unset. A bound is now one of three kinds: a canonical
   number, quoted text in single or double quotes (`'0020'`, `"2026-11-15"` - compared as written and case-sensitively, the quotes
   keeping a zero-padded code or a case-sensitive band as text; a quoted bound may hold the separator and the other quote character,
   `"O'Brien"`, never its own) or unquoted text, compared without case as before. The three plugins read the notation through one
   parser (`Range::parse`), so a range is refused by one of them exactly when the others refuse it: malformed (a second `..` outside
   quotes, or a quoted bound holding its own quote character, included), given as a list, mixing kinds, or empty - `3..3` holds
   nothing, because the upper bound is excluded. `f:rangeLookup` checks every band when it reads the table, whatever the value (a
   Nil value included), where it used to check a band only when the walk reached it; the value placed must be a number or text - a
   boolean, a list or a map is refused by name on every table, where a list used to compare as its text and differ by engine; and
   text orders by Unicode code point on both engines (this engine always did; the Java engine ordered UTF-16 units, which disagree
   above U+FFFF). Text compares as written, so a value must be shaped like the bounds - dates and times in ISO-8601 order and
   zero-padded, one UTC offset and one precision throughout - which the guides now state. In a knowledge graph a dynamic key reads
   the band the lookup chose - `f:maxRange(loyalty-tiers.{model.tier}) -> model.tier_to` - and a `graph.math` node computes with it
   (`DECIMAL: to_next_tier -> {model.tier_to} - {input.body.annual_spend}`). Pinned by the shared `range-bounds-vectors.json` (62
   vectors, byte-identical with the Java repository) and `range-lookup-vectors.json` (55), the fixture `unit-test-range-bounds-1` (a
   miss included) and the unit tests. Docs: the syntax guide's plugin table, *Range table lookup* and *The bounds of a band*, the
   skills reference's *Range tables*, the command reference, the AI agent guide and the mirrored `help graph-data-mapper` (bundle
   redeployed). Shaped by two independent reviews: of the first cut (a list band read as text, zero-padded codes, decimal precision)
   and of the merged result (the read-back pattern aborting on a miss, text order above U+FFFF, the quoted upper bound read to the
   last character, a list value compared as text). **Upgrade note:** four things a v4.12.23 table could hold are refused now - an
   empty, mixed or list band anywhere in the table (it used to be checked only when a run reached it), a text band with a second
   `..` (`a..b..c` was read as `a` up to `b..c`), a list band in a text table (it matched silently as its text) and a list, map or
   boolean value (likewise); a text bound that begins with a quote character is now a quoted bound, compared with case. Fix the band
   or the value; no other action.

---
## Version 4.12.23, 10/11/2026

The lock-step twin of Java 4.12.23 (Increment 175): the API playground. The graph contract of 4.12.22 gave every graph an OpenAPI 3.0
document on demand; this release adds the tool that makes it useful - a Mercury-branded Swagger UI page, `extensions/api-playground`,
that loads a graph's document from a MiniGraph application in one dialog, from a URL, from a dropped file or from its own specs
folder, and deploys the loaded document into that folder. The guide page that documents the contract renders its front matter
correctly again, and a test now guards every documentation page's front matter. A field request closes the round: `f:rangeLookup`,
the band-matching twin of `f:lookup` (item 2). **No upgrade action** for applications; a developer
who runs the playground fetches the Swagger UI assets once with the script in its README.

### Added

1. **The API playground, the twin of the Java `extensions/api-playground` (Increment 175).** A new application crate
   `extensions/api-playground` (`cargo run -p api-playground`, port 8200): Swagger UI in a Mercury-branded page, served by REST
   automation as static content from `resources/public` beside three endpoints - `GET /api/specs` lists the specs documents the application
   offers (the files of the specs folder `api.playground.specs` and the sample document `demo.yaml`; a folder file wins over the sample document),
   `GET /api/specs/{filename}` serves one as `application/yaml` or `application/json`, and `PUT /api/specs/{filename}` deploys a document
   into the folder (409 for an existing name unless `?overwrite=true`). The page - `index.html`, stylesheet and script mirrored
   byte-for-byte from the Java repository, the reference - offers a **URL** field (and `?url=`), a **MiniGraph** dialog (host, port 8085,
   graph ID or session ID → `GET /api/openapi/...` of a MiniGraph application in dev mode, the values remembered in the browser), a
   **Specs** list, **Browse** or drag-and-drop of a yaml or json file, and **Deploy**, which asks before an existing file is replaced.
   The Swagger UI assets are third-party code fetched into the ignored `resources/public/swagger-ui` folder by
   `scripts/fetch-swagger-ui.py` or `.js` (the latest GitHub release; `--version` pins one; the target is emptied first), never
   committed; the application refuses to start without them, with the instruction in its message. The configuration reference gains
   `api.playground.specs`; the graph contract guide's round trip describes the dialog. No upgrade action.

2. **`f:rangeLookup` - a decision table of bands, for eligibility rules, tiers and time windows (Increment 176; the twin of the
   Java plugin).** `f:lookup` answers which rule lists a value; `f:rangeLookup(table, value, default)` answers which band contains it.
   The table has the decision-table shape, but each band field is ONE range written as text: `min..max` runs from `min` inclusive up
   to but excluding `max`, and an omitted end is open, so adjacent bands tile a scale with no gap and no overlap
   (`gold=10000..25000`, `silver=2500..10000`; the top band `platinum=25000..`). The table decides how values compare: when every
   bound is a number the value must be a number or a numeric string and is compared exactly as a decimal (`true` or `abc` fails by
   name); when the bounds are text, values compare as text without case, which is how ISO-8601 dates and times
   (`same_day=00:00..16:00`) and alphabetic bands work; a table mixing the two is refused. A null value, or a miss, takes the optional
   default. The contract knows the plugin's result as a string. Pinned by 37 shared vectors (`range-lookup-vectors.json`,
   byte-identical in the Java repository), a unit test, and the graph fixture `unit-test-range-lookup-1` on both engines; documented
   in the Event Script syntax guide, the skills reference (*Range tables*), the AI agent guide and the mirrored `help
   graph-data-mapper` (bundle redeployed). No upgrade action.

### Fixed

3. **The graph contract guide page's front matter renders again, and a test guards every page's.** The published page
   `guides/knowledge-graph/graph-contract/` showed its title, summary, audience and keywords as body text: one colon-space inside the
   unquoted YAML `summary` scalar made the front matter unparseable, and MkDocs keeps unparseable front matter in the document while
   `mkdocs build --strict` says nothing. The summary is rephrased, and the contract provider's snapshot tests gain
   `every_documentation_page_front_matter_parses`: a page that opens with `---` must close the block and the block must parse as a
   YAML map (the Java twin also requires a block with a title under `docs/guides`; this tree never adopted metadata throughout). No
   upgrade action.

---
## Version 4.12.22, 10/9/2026

The lock-step twin of Java 4.12.22 (Increments 170 to 174): the graph contract. A graph model may carry its contract as a `schema`
property on the root node (the request: `schema.body` and `schema.header`) and on the end node (the response), in a closed OpenAPI
3.0 vocabulary the gate enforces (ADR-0029 in the Java repository's ledger): the `contract` module discovers the data surface the
model reads and writes, the declaration wins, a dev-mode `GET /api/openapi/{graph_id}` answers the OpenAPI 3.0 document on demand,
a root `schema` turns on input validation at the root as a step the engine assumes (`graph.schema.validator`, HTTP 400 with every
violation), the Playground's new **Schema panel** edits the contract as rows and its Upload step takes mock request headers, and the
lane is documented with five claims pinned on this engine's own tests. Both engines are pinned by the shared, byte-identical vector
files `graph-contract-vectors.json` and `graph-schema-vectors.json`. The Java engine's mini-scheduler change of the same release has
no twin here (this port has no scheduler). **Upgrade action: read item 3.** A deployed graph whose root already carries a `schema`
property is validated from this release on and refused at the gate when the property is not the contract's shape, and `regex`
joins the knowledge-graph crate's dependencies; everything else is opt-in - a graph without `schema` runs as before, and an
application that wants the OpenAPI endpoint adds its two `rest.yaml` entries. Publication: the twelve crates at 4.12.22 on crates.io
(`cargo publish --workspace` from the tag).

### Added

1. **The Playground's mock upload takes request headers (Increment 170).** `POST /api/mock/{id}?namespace=header` loads a JSON
   object of text values as the instance's `input.header` (the names kept as given; the graph reads headers case-insensitively,
   as a real request's), travelling like a command to every member of a collaborative session with the console line `Mock data
   loaded into 'input.header' namespace`; the default `namespace=body` is the existing endpoint; another namespace, or a header
   payload that is not an object of text values, answers HTTP 400. The Upload panel of the regenerated bundle gains an optional
   **Headers** row editor and posts the rows after the body, its hints list the input header names the graph references, the
   Upload tooltip counts both, and the `upload mock data` reply names both endpoints; `help upload` is mirrored from the Java
   repository. Pinned by `mock_header_upload_loads_every_member_instance`, the twin of the Java test. No upgrade action.
2. **A graph's OpenAPI 3.0 document on demand, and the contract behind it (RFC-0007, WP1; Increment 171).** The twin of the
   Java engine's change: `GET /api/openapi/{graph_id}` answers a minimal OpenAPI 3.0 document of a deployed graph as a YAML
   attachment (`?format=json` for JSON inline; `?view=contract` for the derived contract with its evidence), and
   `GET /api/openapi/session/{sessionId}` the same for a session's draft; both dev-mode, in the `rest.yaml` copies. The contract
   is derived by the new `contract` module in three tiers (the path scan, direct evidence, one hop through a typed variable or
   an extension target's declared output) and merged with the optional `schema` property of the root node (`schema.body`,
   `schema.header`) and of the end node, the declaration winning and the gaps flagged; `describe graph {id}` prints each path's
   type, the staged status codes, what is declared and the document's URL. Query parameters are not part of the graph API, so
   they are neither declared nor derived. Pinned by the shared vector file `graph-contract-vectors.json` (six cases,
   byte-identical with the Java repository). No upgrade action: a Layer 3 application that wants the endpoint adds the two
   `rest.yaml` entries.
3. **Input validation by declaration at the root of a graph (RFC-0007, WP2; Increment 172).** The twin of the Java engine's
   change: when a root node carries a `schema` property, the engine validates the request before anything runs - `input.body`
   against `schema.body` and `input.header` against `schema.header`, header names case-insensitively - as the first step at the
   root of every run, a step the engine assumes with nothing written into the node. It invokes the new built-in function
   `graph.schema.validator` (`schema::validate_request`) with `{body, header, schema}` the way a task node invokes a function: a bad
   request answers HTTP 400 with every violation in one message (`Input validation failed - input.body.amount: expected number, got
   string; input.header.X-Api-Key: required`, ten violations and the rest counted), a root `exception=` handler takes over a failed
   validation with the generic exception context, the root's own skill runs only after a successful validation, the traversal log
   and the dry run's console say `Input validated by graph.schema.validator in N ms`, and the application property
   `graph.schema.validator` names a substitute. The vocabulary is a closed OpenAPI 3.0 subset (`type`, `properties`, `required`,
   `items`, `enum`, `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum`, `minLength`, `maxLength`, `pattern`,
   `minItems`, `maxItems`, `nullable`, `additionalProperties`; `title`, `description`, `example` and `format` documentary): the
   gate refuses any other keyword, a keyword that cannot apply to the declared type and a malformed schema, naming the location,
   on the end node too, and warns at deploy and pack time about a mismatch between the declaration and the model's data surface.
   Types are strict JSON types (an integral float is an integer), a number or boolean header validates the parsed text, a
   `pattern` is searched with the regex crate's Unicode-aware classes and must stay in the subset common to both engines (a
   textual check refuses lookaround, atomic groups, backreferences and possessive quantifiers), and the values the Playground
   grammar stores as text are read as the schema expects. Pinned by the shared vector file `graph-schema-vectors.json` (56 compile,
   29 validate and 2 report cases, byte-identical with the Java repository; `tests/graph_schema.rs`) and the runtime scenarios
   `input_validation_at_the_root` and `dry_run_validates_the_input_at_the_root`. **Upgrade note:** a deployed graph whose root
   already carries a `schema` property is validated from this release on, and refused at the gate when the property is not the
   contract's shape; `regex` joins the crate's dependencies.
4. **The Playground's Schema panel: the graph contract as rows (RFC-0007, WP3; Increment 173).** A webapp change deployed from
   the Java repository, the Playground's one source: the Tools menu gains **Graph schema**, and the root and end node editors a
   link to it - a panel in the console's slot with an **Input** tab (the root node's `schema`, the request) and an **Output** tab
   (the end node's, the response), each a body section with one row per path and a header section with one row per header name:
   path or name, type, required, description, example, and a chip saying where the row came from (`declared`, `discovered`,
   `from last run`, `new`). The rows are pre-filled from this engine's contract view of the draft
   (`GET /api/openapi/session/{sessionId}?view=contract`, Increment 171), **Fill from last run** types them from the instance's
   actual values through the inspect endpoint, **Save** writes the declaration through one `update node` command (the node's
   other properties re-sent, the `schema.*` rows replaced) so every member of a collaborative session sees it, and **Download
   YAML** saves the draft's OpenAPI document. What the gate or the node grammar would refuse is flagged in place; the keywords
   the panel does not edit (`enum`, `minimum`, `pattern`, …) are shown as a chip and carried through Save unchanged. The bundle
   `index-l_GIA_Pq.js` / `index-CwsEO400.css` and `template/playground.html` replace `index-0Gyz0OwM.js` / `index-CgeA9_-N.css`;
   the help mirror is unchanged. No upgrade action: no engine change, no new route.

5. **The graph contract is documented (RFC-0007, WP4; Increment 174).** A new guide page, *The graph contract*
   (`docs/guides/knowledge-graph/graph-contract.md`, adapted from the Java repository's): the `schema` declaration on the root and
   end nodes and its two parts, the closed vocabulary with the gate's messages, discovery and `describe graph`, the OpenAPI
   document on demand and its routes, input validation at the root (the assumed step, the 400 shape, the handler path, the
   `graph.schema.validator` property), the Schema panel, the round trip through Swagger UI, and the design rules. `help schema`
   mirrored from the Java repository and compiled into the regenerated bundle (`index-JgM0hGON.js` replaces `index-l_GIA_Pq.js`,
   the stylesheet unchanged); the command grammar's `describe graph` section and a seventh invariant; the AI agent guide's recipe
   *Declare the contract*; the Playground guide's Tools sentence; the overview's section list; `graph.schema.validator` in the
   configuration reference; the page in the docs nav and `llms.txt`. Five claims pin the prose on this engine's tests:
   `graph-schema-closed-vocabulary`, `graph-input-validation-at-root`, `graph-openapi-on-demand`,
   `graph-contract-declaration-wins` and `graph-schema-dry-run-parity`. No upgrade action.

---
## Version 4.12.21, 10/7/2026

The lock-step twin of Java 4.12.21 (Increments 148 to 169): graph sets, and a hardened MsgPack decoder. A graph set is one or
more graph models packed as one deterministic `<set>.pack` (ADR-0027 in the Java repository): `tools/graph-packager` packs,
unpacks and inspects it from the command line, the deployment manifest deploys it all or none through `sets` and an `unpack`
folder, the Playground packs and reads one on the engine from its new **Graph set packaging** panel, and the lane is documented
with five pinned claims. The decoders of both engines are pinned by shared, byte-identical vectors and read alike: at most 64
nested levels, hostile headers refused, exactly one value per payload, empty input as an empty map. The Playground also imports
and downloads graph files, runs in three explicit steps, has one webapp source (the Java repository, which deploys the bundle
and the help pages here), and points its AI nodes at the LLM helper app. **Upgrade action: read items 1, 7, 11, 24 and 26.**
A payload nested deeper than 64 levels, or followed by extra bytes, is refused with HTTP 400 at the Event API; empty input now
decodes as an empty map; and an application that wants the new Playground features lists the `import.graph.content`,
`pack.graph.set` and `unpack.graph.set` routes in its `rest.yaml`. Publication: the twelve crates at 4.12.21 on crates.io
(`cargo publish --workspace` from the tag).


### Added

1. **The MiniGraph Playground imports a graph model from a file, downloads one as `<graph-id>.json`, and names its raw tab "Raw"
   (Increment 155).** The engine gains the dev-mode endpoint `POST /api/graph/import/{id}` (`import.graph.content`,
   `commands::import_content`): the body is validated - a JSON object whose only top-level sections are `nodes` (mandatory) and
   `connections` (optional), then the importer's own checks (a node needs its alias and types) - and the model travels like a command,
   replacing the draft of every member of a shared session (`commands::handle_import`, the shape of the mock upload); the playground
   example, the starter template and the cache example list the route in `rest.yaml` beside `upload.mock.content`. The Playground
   bundle deployed from the Java repo brings the **Import Graph** button (toolbar and empty canvas), the `.json` file drop on the
   canvas (the UI asks before replacing a loaded graph), the **Download** button beside Copy (the root node's name in the file becomes
   the graph id, as `export graph as` does) and the Raw tab. A model the importer rejects now reports `Graph model not imported -
   <reason>` on the console instead of leaving an empty draft silently (also for `import graph from`). Upgrade note: an application
   that wants the Import Graph button adds the `import.graph.content` route to its `rest.yaml`.

2. **The starter template and the playground example carry their flows (Increment 149).** `templates/starter-graph` gains
   `resources/flows.yaml` and `flows/graph-executor.yml`; `examples/minigraph-playground` gains `resources/flows.yaml`,
   `flows/graph-executor.yml` and `flows/flow-11.yml`. The flow files are byte-identical with the Java twins'. The engine already
   shipped the same flows as its defaults, so nothing changes at run time: the application's own `resources` win over the engine's,
   and with the copies deleted the same tests pass. They are there so the configuration is visible in your project, as in Java.
3. **Tutorial 13 is deployed in the playground example.** The manifest left it out behind a comment that it needs `v1.hello.task`, a
   function retired in Increment 83 when tutorial 13 became an `async.http.request` client of the app's own dev mock endpoint. The
   comment is gone and all fourteen tutorials plus `support-triage` compile (15 graphs):
   `curl -X POST http://127.0.0.1:8085/api/graph/tutorial-13 -H 'content-type: application/json' -d '{"person_id": 100}'`.
   `examples/minigraph-playground/tests/tutorials.rs` runs tutorials 13 and 11 through the example's own configuration and keeps the
   sample flow files equal to the engine's defaults.

4. **The graph packager packs, unpacks and inspects graph sets from the command line (Increments 158 and 159, RFC-0005,
   ADR-0027).** The new
   `tools/graph-packager` crate (`mercury-graph-packager`, binary `graph-packager`, `publish = false`) is the twin of the Java
   engine's `helpers/graph-packager`, a thin front over `platform_core::canonical_packager` (ADR-0026). `pack --set <name>` packs
   graph JSON files, a folder, or exactly the graphs a deployment manifest lists (`--from-manifest graphs.yaml`) into `<name>.pack`,
   with caller manifest fields such as `--manifest version=1.0.0`, and prints the SHA-256 for a signer; `unpack` writes the graphs
   back as readable JSON in canonical key order; `inspect [--json]` reports the manifest, the graphs and the digest. Before anything is
   written, every graph passes the deployment gate's own checks - the compiler's checks are now one shared function,
   `knowledge_graph::model_gate::validate`, with no change in behavior - and its id follows the file-name rule and agrees with the root
   node's name (`knowledge_graph::graph_set` holds the set rules); a set that breaks a rule is refused with every reason (exit code 1,
   and 2 for an I/O or format error). The same graphs and fields always give the same bytes in both engines - the interop report
   gains the comparison - and a `${...}` reference stays unresolved for the environment the set is deployed to. A set holds one
   graph or more: packing a graph alone is how one graph is signed, and both engines' tests pin such a set to the same bytes. A
   graph holds no null property: `"key": null` is filtered out when a set is packed, whatever `serializer.null.transport` says,
   while `"key": ""` is a value and is kept. Deploying a `.pack` file through `graphs.yaml` is the next step of ADR-0027 (the Java
   engine's decision ledger, where RFC-0005 was promoted). Upgrade note: none.

5. **A deployment manifest deploys packaged graph sets (Increment 161, ADR-0027).** Beside its `graphs`, a manifest in
   `graph.model.automation` may list `sets`, packages read from its `location` as `<set>.pack`, and name an `unpack` folder: a
   `file:/` folder the application can write (`classpath:` is refused, as are the Playground's temporary folder and a folder
   another manifest uses). At startup `knowledge_graph::graph_set_loader` reads each set strictly, checks its names, and unpacks
   its graphs into `<unpack>/<graph-id>.json`, where they pass the deployment gate like any deployed graph; a set registers all
   of its graphs or none. A manifest's sets compile right after its own graphs, a later graph still owns a duplicate id, and a
   duplicate that involves a set is logged as an ERROR. A generated manifest, `<unpack>/graphs.yaml`, records what deployed and
   which files the loader wrote, so the next start removes a graph that a new version of a set no longer holds; the loader
   deletes no other file. `list graphs` shows a set graph's set and version, and `import graph from` finds an unpacked graph.
   The messages are the Java engine's, word for word. Upgrade note: none; a manifest without `sets` deploys as before.

6. **Shared hostile-header vectors pin both engines' MsgPack decoders (Increment 163).**
   `tests/resources/msgpack-hostile-header-vectors.json`, byte-identical with the Java engine's copy, holds 22 inputs a decoder
   must refuse - a str, bin or ext length or an array or map count beyond the bytes that remain (the `map 32` shape of
   CVE-2026-90473 among them), fixed-width values cut short, the never-used byte `0xc1`, nesting beyond the shared 64-level
   bound - and 9 controls that must decode to exactly their value, so a decoder that refuses everything fails too.
   `msgpack_hostile_header_vectors` runs them through `serializer::from_msgpack`, `EventEnvelope::from_bytes` and
   `canonical_packager::decode`; the Java engine runs the same file through its three decoders. They found one gap: `rmpv`
   reads the never-used byte `0xc1` as nil, so the canonical decoder accepted it; it now walks the markers before decoding and
   refuses `0xc1` and any header that promises more than the input holds, at the header and without allocating, as the Java
   reader does. The claim `msgpack-hostile-header` states the rule in the envelope reference. Upgrade note: a `.pack` file
   holding `0xc1`, which no encoder writes, is now refused.

7. **The engine packs and reads graph sets over REST (Increment 166, ADR-0027).** Two dev-mode endpoints, `POST /api/graph-set/pack`
   (`pack.graph.set`, `rest::pack_graph_set`) and `POST /api/graph-set/unpack` (`unpack.graph.set`, `rest::unpack_graph_set`), listed in
   the playground example's, the cache example's and the starter template's `rest.yaml` beside `import.graph.content`, so the
   Playground's "Graph set packaging" panel packs on the engine and never carries a packager of its own. `pack` takes
   `{"manifest": {"set": "<name>", ...}, "graphs": {"<graph-id>": <model>, ...}}` - `manifest.set` names the set and its file, every
   other manifest field is caller text, and `format` and `format_version` are the packager's - runs the import validation and then
   the deployment gate's checks on every model, as the graph packager's `pack` command does, and answers the package as a download
   named `<set>.pack`: the same bytes the command line and the Java engine write for the same graphs and fields. A set that breaks a
   rule is refused with every reason (HTTP 400, `Set not packed - <graph-id>: <reason>; ...`). `unpack` takes the package bytes
   (`application/octet-stream`) and answers `{"manifest": {...}, "graphs": {"<graph-id>": <model>, ...}}`, the manifest as the
   package holds it; bytes that are not a canonical package, or a set that breaks a rule, are refused (`Not a graph set - <reason>`).
   Messages word for word with the Java engine's. Upgrade note: an application that wants the panel adds the two routes to its
   `rest.yaml`; nothing else changes.

8. **The MiniGraph Playground packs graph sets and reads them back (Increment 168, ADR-0027).** The Tools menu gains
   **Graph set packaging**, a panel in the console's slot: drop several `<graph-id>.json` files at once (or browse for them), add
   the current graph, and name the set; optional manifest fields such as `version` and `description` travel as text, and
   `graph_id` names the set's entry-point graph. **Pack and download** has the engine pack the set through
   `POST /api/graph-set/pack`, where the deployment gate checks every graph before anything is written, and saves `<set>.pack`
   through the browser's "save as" dialog (Chromium) or into the download folder. A duplicate id or a root node named
   differently from its graph id is flagged in place before packing, and a graph the gate refuses is reported as the engine
   states it. A `.pack` dropped on the panel is read back through `POST /api/graph-set/unpack` and shown - its manifest and its
   graphs - and each graph can be imported as the session's draft (the UI asks before replacing a loaded graph) or the whole
   set loaded into the editor to pack it again. The bundle is deployed from the Java repository, the Playground's one source.
   Upgrade note: an application that wants the panel lists the `pack.graph.set` and `unpack.graph.set` routes in its
   `rest.yaml`, as the playground example and the starter template do.

### Changed

9. **The MiniGraph Playground's AI nodes point at the LLM helper app (Increment 148).** `llm.chat` (the `support-triage` graph) and
   `llm.stream` (the `/api/llm/stream` relay) are functions in the new LLM helper of the Python and Node.js packs
   (`examples/llm-helper`, on the Anthropic SDK), not in their demo apps; the ports and the route map are unchanged, so nothing
   to reconfigure. The relay's "not configured" 503 now names the helper and its credential. The engine is unchanged and holds
   no credential: only the helper does. The `support-triage` graph now asks for 2000 tokens where it asked for 512, and the
   stream example for 2000 where it asked for 300: the helper's default model, Opus 5.5, thinks before it answers and its
   thinking tokens count against `max_tokens`, so a tight budget can end with no text.

10. **The Playground webapp has one source, the Java repo, which deploys the bundle and the help pages here (Increment 152).**
   `crates/knowledge-graph/webapp/` is retired. `npm run release:rust` in the Java repo's
   `system/minigraph-playground-engine/webapp` builds once and deploys the hashed assets to `resources/public/assets/`, the entry
   page to `resources/template/playground.html` and a mirror of the help pages to `resources/help/`: the help is compiled into the
   bundle and read by this engine for the console `help` command, so both copies come from the Java repo. The help pages are one
   consolidated set now, with this repo's rewrite as the base, the Java-only content kept, engine-neutral wording and the engine
   differences stated in place (`graph.js` is deprecated in Java and not registered here). One claim of this repo's `help session`
   was wrong and is corrected: `session reset` starts an empty draft graph. The bundle also brings the three Java fixes this copy
   was behind: the console opens at one third of the width, `describe skill {built-in}` opens the skill's page in the help panel,
   and a subscribed session can instantiate and run the graph (mercury-composable #493 and #495). `Cargo.toml` no longer excludes
   `webapp/`; the crate ships the bundle, the entry page and the 42 help pages, and no source map.

11. **A MsgPack payload holds exactly one value: bytes after the top-level container are refused (Increment 165).**
   `serializer::from_msgpack` - the envelope and the Event API's format check - decoded the first value and ignored what
   followed, as rmp-serde does, so `80 c1` (an empty map, then the format byte the specification never uses) decoded as an empty
   map while `canonical_packager::decode` refused the same bytes. The Java engine had the same standing gap, found by an
   independent correctness review of its new codec, and closed it as the reference implementation; this engine follows. The
   decoder now proves the end of the input after the value and refuses whatever follows, well-formed or not, as `Unexpected
   bytes after the value at offset N` (HTTP 400 at the Event API), so two different byte strings never decode to the same
   value; the hot path keeps its zero-copy reader and its messages. The shared vector file gains the two inputs (`80 c1`, and
   `80 c0` to show the rule is about what follows the value, not about an invalid byte; 24 rejects now), byte-identical with the
   Java engine's copy, and the claim `msgpack-exactly-one-value` states the rule in the envelope reference. Upgrade note: a
   producer that appends bytes after a serialized envelope - none is known; every transport of the engine delivers exact byte
   arrays - now gets a decoding error instead of a silent decode of the value alone.

### Documentation

12. **The LLM helper certification report** (`docs/test-reports/llm-helper-certification.md`, byte-identical to the Java engine's):
   Rust and Java, each in front of the Python and the Node.js helper, driven through a streaming service, an Event Script flow
   and two graphs with real Claude calls. It shows that every token batch the helper forwards reaches the engine edge as its own
   frame, that the cadence of progressive rendering is the API's and differs by model (Haiku streams continuously, Opus in bursts
   about every 600 ms), and that the error contract holds on the real SDKs.
13. The AI agent guide's boilerplate manifest no longer says the Rust template has no `flows.yaml` to carry over; the template's and
   the example's file tables list the flows files.
14. The `graph.task` example in *Composing the layers* runs the built-in `no.op` instead of `v1.hello.task`, the demo function
   Increment 83 retired, and the dev-mock row of *Reserved names and headers* no longer lists it. (The Playground's
   `help update` example follows in item 7.)
15. The Playground's `help update` example runs `no.op` too, and the webapp bundle is regenerated from the help sources. The committed
   bundle was stale: it lacked the `graph.math` help of Increments 141, 143 and 145 (`CONDITION`, the expression dialect, `DECIMAL`),
   which now shows in the Playground.

16. **The graph-set lane is documented (Increment 169, ADR-0027 WP6).** The configuration reference describes `sets`, `unpack`
   and the loader's generated manifest under `graph.model.automation`; the canonical package format gains a *Graph sets* section
   (the file, the entries, the manifest fields, the command line, the Playground panel, the deployment, the detached signature);
   the AI agent guide's rapid-prototyping recipe gains the packaged path and the first-graph walkthrough points to it; the starter
   template's manifest shows the keys in comments; the Playground's new `help package` topic (mirrored from the Java repository
   with the regenerated bundle) explains the panel, the command line and the deployment; and five claims pin the loader's rules
   on both engines - all or none, the ERROR for a duplicate that involves a set, the writable `unpack` folder of its own, a
   crafted entry name refused before any file is written, and the next start's cleanup.

### Fixed

17. **CI on Rust 1.99 (PR #344).** `Cargo.lock` moves `async-trait` from 0.1.89 to 0.1.92. Clippy 1.99's `double_must_use` flagged the
   `#[must_use]` that 0.1.89 puts on every async trait method, which failed the Clippy step on every branch of a workflow that floats on
   `stable`. Lockfile only: no crate changed, and nothing reaches the published crates.
18. **Pasting a workspace-clipboard node into the MiniGraph Playground keeps scalar properties scalar (Increment 153).** The paste
   rebuilt the node with `key[]=value` for every property, and the engine appends on the `[]` signature, so a pasted node's `skill`
   and every other scalar arrived as a one-element list (`"skill": ["graph.math"]`). The paste now writes the node the way the
   engine's own `edit node` prints it: `key=value` for a scalar, one `key[]=element` line per list element, `path.key=value` for a
   nested map and `'''` around a multiline value, through the same conversion and command builder as the node editor and undo; a
   node the grammar cannot carry is reported as "Paste failed" instead of being sent. The fix is in the Java repo's webapp
   (mercury-composable #497); this repo receives the regenerated bundle (`index-lxX8FQ68` became `index-CN-KsNrA`; the other chunks
   and the 42 help pages are unchanged).
19. **A mock-data upload reaches every member of a collaborative MiniGraph Playground session, and the Playground's run controls
   are three steps (Increment 154).** `POST /api/mock/{id}` loaded the payload into the uploader's instance only, so another member's
   replayed `run` executed without it and aborted. The upload now travels like a command (`commands::handle_upload`): the primary
   loads it and replays it into every subscriber's instance, a subscriber's upload goes through the primary, and every member's
   console prints `Mock data loaded into 'input.body' namespace`; a session without a graph instance is still refused. The
   regenerated bundle (`index-CN-KsNrA` became `index-Bg13jQpc`) brings the Java webapp's three-step controls — Instantiate,
   Upload (optional, opens the form for your own session only) and Run — drops the multi-select hint, and shows the console's
   connection rows with the local time as `HH:MM:SS`; `help upload` and `help session` describe the shared upload
   (mercury-composable #498).
20. **A knowledge-graph mapping source inserts its `{namespace.key}` values verbatim (Increment 156).** A mapping source may embed a
   reference that resolves before the source is read: a key segment (`census-2020.{model.state}`, the read of a keyed table), a list
   index (`input.body.items[{model.i}]`), or text in a constant or a plugin argument. When the source text contained `!`, `<`, `>`,
   `==`, `&&` or `||`, every text value was quoted as if the source were a boolean expression: `text(Hello {input.body.name}!)` gave
   `Hello 'Peter'!`. Now nothing is quoted (`common::substitute_mapping_source`, at the six mapping call sites); a JSONPath filter
   still quotes a text value, because it must read as a string literal in the query. The guides document the dynamic key (the
   grammar's "Dynamic keys and values in a source", the skills reference's keyed table, the data-mapper help in the regenerated
   bundle) and the plugin table states that `int`, `long`, `float` and `double` give `-1` for a null or non-numeric value
   (mercury-composable #503). READ: a mapping that relied on the quotes now gets the bare value.
21. **A `$.` JSONPath query takes Jayway's result shape, the Java engine's (Increment 157).** `MultiLevelMap::get_element`
   shaped a JSONPath result by the number of matches: one match gave the bare value, none gave nothing. Jayway shapes it by the
   kind of path, and so does this engine now. A definite path (child member names and single indexes only) yields the value, or
   nothing when it is absent. An indefinite path (a filter, a wildcard, a deep scan `..`, a slice or a union) always yields a
   list: `$.input.body.people[?(@.team == 'red')].name` with one match is `["Paul"]`, with none `[]`. The exception, as in Jayway:
   a missing member name before the path's first indefinite step (`$.input.body.missing[*]`) yields nothing, so the null-source
   rule applies. This holds in Event Script flows and knowledge graphs alike. The Event Script syntax page states the rule, the claim
   `json-path-result-shape` pins it with the shared fixture `unit-test-jsonpath-1`, and the Java engine pins the same fixture
   (mercury-composable #504). READ: a filter or wildcard that matches one node now gives a one-element list instead of the bare
   value, and one that matches nothing gives an empty list instead of no value; a mapping that expected the bare value reads the
   first element (`f:getFirst`, which takes a non-empty list).

22. **A deployed graph is read as the Java engine reads it (Increment 158).** The Java configuration reader normalizes a graph by
    flattening and rebuilding it, so a null, an empty map and an empty list - and a map or list they leave empty - disappear, and
    inside a list such an element keeps its place as null when an element with a value follows it and is dropped at the end. This
    engine's reader kept them: a graph holding `"key": null` was refused with `value cannot be null`, a mapping list ending in null
    failed the gate (`missing '->' in 'null'`), and an empty `{}` or `[]` property was deployed where Java deploys nothing. The
    compiler's graph read (`compiler::load_raw_graph`, which `instantiate graph` shares) now applies `model_gate::normalize_graph`,
    pinned by `graph-read-normalization-vectors.json`, byte-identical with the Java engine's; `"key": ""` is a value and is kept.
    Upgrade note: a graph rejected for a null property, or for a null at the end of a mapping list, now deploys; a mapping that
    read an empty `{}` or `[]` property now reads nothing, as on Java.

23. **A graph imported into the MiniGraph Playground drops its null properties (Increment 158).** The draft import - the Import
    Graph button and file drop (`POST /api/graph/import/{id}`), its replay to a shared session, and `import graph from` - filters a
    `"key": null` out before it imports the model, instead of refusing it with `value cannot be null`. It no longer depends on
    `serializer.null.transport`, which decides only whether the event transport keeps a null. An empty string is a value and is
    kept. Upgrade note: none.

24. **A MsgPack payload nested deeper than 64 maps and lists is refused (Increment 160).** The envelope decoder and the Event
    API's format check decoded with `rmp_serde::from_slice`, whose depth limit is 1,024 levels. A release build reached that limit at
    1,023, but a debug build's 2 MiB thread stack overflowed first, at about 550 nested arrays, and in Rust a stack overflow aborts
    the process. `platform_core::serializer::from_msgpack` now decodes with the nesting bounded at 64 levels (`serializer::MAX_DEPTH`,
    the outermost container being level 1; the Java engine's `MsgPack.MAX_DEPTH` and the canonical packager's bound) and refuses
    deeper nesting with `Nesting deeper than 64 levels`, which the Event API answers with HTTP 400. The distributed-cache example's
    `unpack` decodes through it too. Upgrade note: an event body may nest at most 63 levels inside its envelope.

25. **The elastic queue's holding folder is removed at a graceful exit (Increment 162).** `elastic_queue::shutdown_cleanup`, the
    twin of the Java engine's JVM shutdown hook that the lifecycle's graceful exit runs, purged the overflow segment files and the
    `RUNNING` marker but left the per-instance folder `<app>-<origin>` under `transient.data.store`. It now removes the folder once
    it is empty. With `running.in.cloud=true` the folder is the configured store itself, so it stays, as does a folder that holds
    files of another kind; a process that never opened the store has nothing to clean. A test binary never reaches the lifecycle's
    exit, so the starter templates' tests run the cleanup themselves when they end. The Java engine's shutdown hook does the same.
    Upgrade note: none.

---

26. **Empty MsgPack input decodes as an empty map and an empty envelope, as the Java engine reads it (Increment 164).**
    `serializer::from_msgpack` read empty bytes as a decoding error, while the Java engine's `MsgPack.unpack` returns an empty map
    and `new EventEnvelope(new byte[0])` an empty envelope; Java is the reference implementation, so this engine now reads empty
    input the same way - `EventEnvelope::from_bytes(&[])` is an empty envelope with a fresh id, and a standard envelope that omits a
    key now decodes with that key at its default, as on Java (`EventEnvelope` gained a struct-level serde default; its `id` had
    none) - while `canonical_packager::decode` keeps refusing
    it, as the Java canonical decoder does. The shared vector file gains the case as a control the event codec accepts and the
    canonical decoder rejects; the claim `msgpack-empty-input` states the rule. Upgrade note: an empty Event API body is answered
    with `400 Missing routing path`, as on the Java engine, instead of a decoding error.
## Version 4.12.20, 10/1/2026

The lock-step twin of Java 4.12.20 (Increments 143 to 147): exact decimal arithmetic for money and rates, and a deterministic
package format. `graph.math` gains a `DECIMAL` statement and Event Script gains seven `f:decimal*` plugins, one specification and
one set of shared vectors with the Java engine; `platform_core::canonical_packager` turns a set of maps into one byte array whose
bytes depend only on its content, proven byte for byte against Java by a shared, byte-identical vector file. **Upgrade action:
read the two items under *Changed*.** A numeric-looking string now compares as a number, and `round` of a negative exact half
moves away from zero; a graph that never says `DECIMAL` is affected by both. Publication: the twelve crates at 4.12.20 on
crates.io (`cargo publish --workspace` from the tag).

### Added

- **`DECIMAL` statement for `graph.math` — the high-precision `COMPUTE` (Increment 145; the Java engine's #471; RFC-0001,
  ADR-0025).** `DECIMAL: var -> expression` computes in exact decimal arithmetic and stores a canonical decimal string at
  `{node}.result.{var}` (plain notation, the computed scale kept, a zero of any scale written `"0"`), so the value survives
  `graph.suspend`/`graph.resume` and every event hop unchanged. `+ - *` are exact, `/` is the exact quotient when it
  terminates and otherwise 34 significant digits half-even, `%` and `**`/`pow` with a whole-number exponent (-999 to 999),
  and `round(x, scale, mode)` always names its mode (`HALF_UP`, `HALF_EVEN`, `HALF_DOWN`, `UP`, `DOWN`, `CEILING`,
  `FLOOR`). What cannot be exact (`sqrt`, `log`, trigonometry, `random()`, `PI`, `E`) and a boolean result fail by name. An
  operand may be a string or a JSON number; a number is taken through the shortest decimal text it prints as, so send money
  as strings. `COMPUTE` is untouched. It shares the `event_script::decimal` core with the plugins and runs the same 151
  shared conformance vectors as the Java engine. **Upgrade action:** none for the statement itself; read the numeric-string
  comparison item under *Changed*.
- **`f:decimalAdd`, `f:decimalSubtract`, `f:decimalMultiply`, `f:decimalDiv`, `f:decimalMod`, `f:decimalRound` and
  `f:decimalCompare` simple plugins (Increment 144; the Java engine's #475; RFC-0001 item 8, ADR-0025).** Exact decimal
  arithmetic for flows and mapper nodes: a canonical decimal string result, scales propagated (`+ -` the larger, `*` the
  sum), `/` exact when it terminates and otherwise 34 digits half-even, and `decimalRound(x, scale, mode)` with an explicit
  mode only. An operand is a whole number, a canonical-number string or a float (through its shortest decimal text); a
  boolean, a `null` and a non-canonical string are errors. The `f:add` family is unchanged. The core is one public module,
  `event_script::decimal`, which the `DECIMAL:` statement of `graph.math` will share. **Upgrade action:** none — new
  plugin names only.
- **`canonical_packager`, a deterministic MsgPack packager (Increment 147; the Java engine's #481, RFC-0002, ADR-0026).**
  `platform_core::canonical_packager`, beside `serializer`: the same content always gives the same bytes, in both
  engines. Every map is written with its keys sorted at every depth in UTF-8 byte order (done by the packager itself);
  a package is `{manifest, maps}` with `format` and `format_version` written by the packager, caller-defined string
  manifest fields (by convention `graph_id`) and the maps keyed by entry name in sorted order. The canonical profile:
  nulls kept, smallest integers (signed 64-bit only; larger values are written as text by the caller), finite float64
  only (an `f32` is widened through its shortest decimal text; NaN and Infinity are rejected), shortest str and bin headers, exact numbers as strings (written by the
  caller: plain notation, a zero of any scale `"0"`), nothing else. `unpack` returns ordered maps and, by default,
  re-encodes the content and rejects bytes that are not canonical; the decoder rejects non-text and duplicate keys,
  extension types, trailing bytes and nesting beyond 64. Integrity is not part of it: a hash or a signature, and the
  algorithm, are the user application's decision. **Byte-for-byte compatibility with Java** is pinned by
  `canonical-package-vectors.json`, byte-identical in both repositories, whose expected bytes come from an independent
  encoder written from the specification: 73 values, 6 packages with SHA-256, 25 rejection cases and a seeded
  60-document differential corpus all pass here as they do in Java. **Upgrade action:** none — a new module.

### Changed

- **A canonical numeric string compares as a number in `== != < <= > >=` (Increment 145; the Java engine's #471).** Every
  value is rendered into the statement text before it is parsed, so a substituted string was indistinguishable from one the
  author typed; a string in plain numeric notation now compares as a number (`'200' == 200`,
  `{price.result.rounded} > 100`), exactly: two distinct 20-digit ids never collapse into equal numbers. **Upgrade
  action:** read if a graph compares numeric-looking strings and relied on the string comparison (`'9.5' > '10.25'` was
  true, `'1.0' == '1'` was false, and `'1' == 1` failed).
- **`graph.math` `round` is half up, away from zero, the same as `f:round` (Increment 145; the Java engine's #472).** The
  dialect used Java's `Math.round` rule (half toward positive infinity), so `round(-2.5)` was `-2` while `f:round` gave
  `-3`. It now rounds through the shared decimal core: `round(-2.5)` is `-3`; positive halves and non-halves are unchanged.
  **Upgrade action:** read if a graph rounds a negative value that is exactly x.5 — the result moves away from zero.

### Documentation

- **The DECIMAL guide gains the money loop, the transaction patterns and the compatibility correction (the Java engine's
  #480).** The command reference adds an engine-verified `DECIMAL` twin of the line-totals example (the `COMPUTE` version
  accumulates in double; money uses the twin), the skills reference adds *Transaction patterns* (the zero rule, the remainder's
  sign, the decimal plugins in a mapping, the input rules), and the DECIMAL intro no longer says a graph that never says
  `DECIMAL` behaves exactly as before: the numeric-string comparison and `round` half-up reach it. The in-Playground help and
  `minigraph-commands.json` carry the same.
- **The `graph.math` expression dialect is documented as a closed set and pinned (Increment 143; the Java engine's #467).** The
  skills reference lists every operator, the eighteen functions and the two constants, the command grammar no longer says "no
  function calls", and the in-Playground help and `minigraph-commands.json` carry the same catalog; a claim and a test
  (`tests/expression_dialect.rs`) fail the build if the evaluator and the documentation drift apart in either direction.
- **The packager is documented: a language-neutral spec and the Rust API.** The new guide page *Canonical Package Format* is
  self-contained (the package structure, the canonical profile, key ordering by UTF-8 bytes, the strict read and its rejections,
  a worked example whose bytes a test pins, and the shared vector file that proves Java and Rust write identical bytes), and the
  API overview gains *Deterministic packaging: `canonical_packager`*. Both are in `llms.txt` and the AI contract's inventory.

### Build

- **Test-only (Increment 146).** The bounce-recovery tests wait for the connection to heal instead of assuming the caller's
  immediate retry lands: after a failed non-idempotent command the `redis` crate's manager arms its reconnect, and the next
  command can still meet the dead link. `retry_until_healed` (25 ms spacing, 5 s bound) replaces the single retry in
  `sync-over-async` and `redis-connection`; no crate that ships is touched.

---
## Version 4.12.19, 9/25/2026

The lock-step twin of Java 4.12.19 (Increment 142): `graph.model.automation` accepts a comma-separated list of graph
manifests, each with its own `location`, and the later manifest wins — the rapid-prototyping deploy lane completed on both
engines. Upgrade action: none unless a graph id is listed in two manifests — read the *Added* item. Publication: the twelve
crates at 4.12.19 on crates.io (`cargo publish --workspace` from the tag).

**Lock-step notes.** Java 4.12.19 is the same single item (#465); it lands here as Increment 142 (#332). The recipe's
override is a `-D` program argument in the Rust port (`cargo run -p minigraph-playground -- -Dgraph.model.automation=…`),
not a JVM flag.

### Added

- **`graph.model.automation` accepts a comma-separated list of manifests; the later manifest wins** (#332, Increment
  142; the Java engine's #465). The `yaml.flow.automation` convention: `compile_graphs` splits the property,
  `compile_manifest` loads each manifest with its own `location`, and a manifest that fails to load is skipped with a
  warning so the others still compile (`Loading graph manifest …` and `Deployed graph model folder - …` per manifest).
  When two manifests list the same graph id, the later manifest owns it: its copy replaces the earlier one (`Graph {id}
  from {B} replaces the copy from {A}`), and a rejected later copy leaves the id not executable (404) rather than silently
  serving the copy the operator meant to replace. `graphs.rs` records each graph's source location; `list graphs`
  enumerates every location, and the `import graph from` fallback searches the compiled-from location first, then all,
  naming the location it found. Entries are manifests, never bare folders — the manifest is the gate's allowlist.
  **Upgrade action:** none for a single manifest — it behaves exactly as before. Read if a graph id is listed in two
  manifests: the later one now wins, and its rejection makes the id answer 404.

### Documentation

- **Rapid prototyping — deploy without a rebuild** (#332). The AI agent guide gains `#deploy-without-rebuild` — export,
  stage `/tmp/graph/deploy/` with its own `graphs.yaml`, restart with the `-D` program argument naming both manifests,
  verify the gate in the log, then `curl` — with the two rules to read (later manifest wins; a deployment is still a
  restart), the broker's new-session-id choreography after a restart, and the loop for iterating on a graph that is
  already deployed (`import graph from` the deployed copy, correct, dry-run, export, stage, restart with both manifests,
  `curl`, then bundle). The same recipe in the first-graph walkthrough, the Playground guide's restart callout, the
  configuration reference (`graph.model.automation`: comma-sep manifest paths) and `llms.txt`; claim
  `graph-manifest-list-later-wins` pins the rule to `compiler::later_manifest_wins_for_a_duplicate_graph_id`.
  **Upgrade action:** none.

---
## Version 4.12.18, 9/25/2026

The lock-step twin of Java 4.12.18 (Increment 141): graph.math is typed and finite — a boolean is never a number, an
unknown function and an overflow fail by name, and `CONDITION` is the declared boolean statement — closing a field page
of nine "wrong answer" behaviours on both engines. This release also carries Increment 140, merged after 4.12.17: two
timing-sensitive tests hardened (test-only). Upgrade action: read the *Changed* item — a graph that relied on a boolean
computing as 1/0 or on an overflowed `Infinity` propagating now fails at that statement with a named message.
Publication: the twelve crates at 4.12.18 on crates.io (`cargo publish --workspace` from the tag).

**Lock-step notes.** Java 4.12.18's graph.math item lands here as Increment 141 (#330). Java's other item — the
Jackson, Netty and MsgPack dependency bumps for the field's Snyk gate — is Java-specific with no analogue here
(`cargo audit` is green on this tree). Increment 140 is Rust-only.

### Changed

- **graph.math: a boolean is never a number; an unknown function, an overflow and a division by zero fail by name**
  (#330, Increment 141; the Java engine's #462). `as_number` coerced `Value::Bool` to 1/0 in arithmetic, `<`/`>`
  comparisons and function arguments while equality type-checked — three outcomes for the same JSON `true`, and in the
  field a boolean threshold negated into a number produced a large overcharge with no error. Now one uniform rejection,
  mapped back to the selector that supplied it by `name_offending_selectors` (the generalized `name_null_identifier`):
  `Boolean operand: model.flag (true) in '{model.flag} + 1' - a boolean is not a number; store a boolean with CONDITION
  or assert the type with f:validate`; `eval_number` rejects a boolean *result* instead of storing 1.0. A misspelled or
  unsupported function reports its name (`Unknown function: mn`; a callee that is a value, `'PI' is not a function`)
  instead of the generic "Attempting to call a non-function". Every unary, binary and function result passes `finite()` —
  `Arithmetic overflow in '*' (result Infinity)`, `Division by zero or arithmetic overflow in '/' (result Infinity)`,
  `Arithmetic result is not a number (NaN) in '/'` — instead of `Infinity` traveling on to fail a later node as
  `Unknown identifier: Infinity`. A function argument now passes the same typed check as an operand, so a string
  argument reads `Expected number in argument of sqrt(), got String(4)` (was `Cannot coerce string to number`). Arithmetic
  stays IEEE double by design: exact-decimal money belongs in a small composable function on `graph.task` with a decimal
  crate; the math package does not grow. **Upgrade action:** a graph that relied on `true`/`false` computing as 1/0 in a
  `COMPUTE`, on a boolean `COMPUTE` result storing 1.0, or on an overflowed `Infinity` propagating now fails at that
  statement with a named message; a graph whose numbers are numbers is unaffected.

### Added

- **`CONDITION: var -> expr` — the declared boolean statement in graph.math** (#330, Increment 141). Substituted in a
  logical context whatever operators it carries (`CONDITION: ok -> {model.a} < {model.b}`, `CONDITION: same ->
  {model.flag}`), evaluated with `eval_boolean`, stored as a boolean at `{node}.result.{var}`; an `IF` may test it
  directly. The compile gate counts it as a statement and both gate messages list it. `COMPUTE` keeps its documented
  behaviour — an expression with a comparison or boolean operator yields a boolean — now stated in the guide, the
  command reference, the command JSON and the in-Playground `help graph-math`. **Upgrade action:** none.

### Documentation

- **The rulings that were documentation, not engine** (#330). A `run` on the same Playground instance keeps `model.*` —
  a `MAPPING` onto `model.x[]` appends to the list the previous run built — and `instantiate graph` (alias `start`) is
  the reset; a deployed graph gets a fresh instance per request. A taken `IF` inside a `for_each` body ends the whole
  walk, so per-row rules are arithmetic gates and the `IF` follows the loop. The end node is the terminus: its mappings
  run last, so the last writer to an `output.*` key wins. The `for_each` rules gain the append/reseed bullet, and the
  guide's *Numbers and booleans* rules state the numeric model; claim `math-boolean-operand-rejected` pins them to
  `graph_runtime`.

### Build

- **Two timing-sensitive tests hardened** (#329, Increment 140; test-only, no shipped code). `BounceProxy::bounce()` /
  `refuse()` are `async` and return once the severing has happened (an aborted relay task is awaited, the acceptor's
  exit too), so a command written before the runtime polled those tasks can no longer travel the old link during an
  "outage"; the `kafka_shutdown` stranded record is enqueued synchronously with `FutureProducer::send_result` and its
  precondition asserted before the close. Both had failed once each on CI runners around the 4.12.17 release and never
  locally.

---
## Version 4.12.17, 9/24/2026

The lock-step twin of Java 4.12.17 (Increment 139): the Kafka flow adapter can carry its own Schema Registry identity,
so an installation whose Confluent registry grants access per direction — a produce identity pool and a consume
identity pool — serves both directions from one service. This release also carries two Rust-only items merged since
4.12.16: the unmaintained `serde_yaml` retired for `yaml_serde` (Increment 137) and `cargo audit` in the CI gates,
whose first run moved three transitive crates past a TLS advisory (Increment 138). Upgrade action: none — the opt-in
is by presence of one key, the public API is unchanged, and the lock refresh stays within declared ranges.
Publication: the twelve crates at 4.12.17 on crates.io (`cargo publish --workspace` from the tag).

**Lock-step notes.** Java 4.12.17's feature lands here as Increment 139 (#327). Java's twin-kafka item has no analogue
(twin-kafka is not ported); Increments 137 and 138 are Rust-only, with no Java analogue.

### Added

- **A separate Schema Registry identity for the consumer side — `schema.registry.consumer.properties`** (#327,
  Increment 139; the Java engine's #458/#460). The bootstrap built one `SchemaCodec` per process, shared by
  `simple.kafka.notification` (produce) and every schema-enabled flow-adapter binding (consume), so both directions
  carried one registry identity. `SchemaCodec::for_consumer(config, url, key_prefix, producer)` returns the producer's
  codec unless the key names a registry client template, in which case a second codec is built by `for_registry`
  under `schema.registry.consumer`: the same `schema.registry.url` (a consumer decodes messages whose ids were minted
  by the registry its producers use), that template, its own caches (`schema.registry.consumer.cache.ttl`). Presence
  is the opt-in and a blank value counts as unset, so the `${ENV_VAR:}` idiom switches it per environment;
  `schema.registry.url` stays the feature switch; the bootstrap hands the flow adapter the resolved codec and the
  producer keeps `schema.registry.*`. One delta from Java, stated in the guide: this engine has no serde layer and no
  CSFLE, so the Java `schema.registry.consumer.serde.*` override route has no analogue (reported as ignored like any
  serde key) — the consume identity, typically the producer's OAuth client with a different
  `bearer.auth.identity.pool.id`, lives in the consumer template and the codec sends it on every registry call. The
  guide gained *A separate registry identity for the consumer side*, the configuration reference its entry, the
  `schema-registry.yml` template a note, and the sync-over-async demo a commented sample (`application.yml` +
  `schema-registry-consumer.yml`). **Upgrade action:** none unless you opt in.

### Changed

- **`serde_yaml` retired for `yaml_serde`, the YAML Organization's maintained continuation** (#325, Increment 137).
  `serde_yaml` 0.9.34 carries its author's `+deprecated` marker (archived 2024) and was a direct dependency of
  `platform-core` and `ai-contract-provider`, so every Mercury crate pulled it in. The two manifests now declare
  `serde_yaml = { package = "yaml_serde", version = "0.10" }` — Cargo's package renaming keeps every
  `use serde_yaml::` import unchanged — and the lock swaps exactly four packages: `serde_yaml` and `unsafe-libyaml`
  out, `yaml_serde` 0.10.7 and `libyaml-rs` 0.3.0 in. **Upgrade action:** none — the public API is unchanged and
  parsing behaviour is that of the same libyaml lineage; an application that pins `serde_yaml` itself now sees two
  YAML crates in its tree until it follows.

### Build

- **`cargo audit` joins the CI gates** (#326, Increment 138). The `rust` workflow's new `audit` job runs the RustSec
  advisory check against `Cargo.lock` on every push to main and every pull request, and alone on a weekly schedule
  (Mondays 06:00 UTC); a vulnerability fails the job, unmaintained/unsound/yanked advisories are annotated as
  warnings. Its first run found `rustls` 0.23.42 under RUSTSEC-2026-0285 (TLS 1.3 handshake messages accepted across
  encryption-level boundaries; fixed in 0.23.45) and the `event-listener` 5.4.1 unsoundness note; `cargo update`
  moved the lock within declared ranges to `rustls` 0.23.45, `rustls-webpki` 0.103.15 and `event-listener` 5.4.2, and
  the re-audit is clean (320 crate dependencies). README's *Verify the workspace* block and CONTRIBUTING's checklist
  gain `cargo audit`. **Upgrade action:** none — a library's lock does not ship; an application resolves its own
  `rustls` and should hold ≥ 0.23.45.

---
## Version 4.12.16, 9/23/2026

The lock-step twin of Java 4.12.16 (Increment 136): the null-source mapping rule is now the same in Layer 2 and
Layer 3, a graph.math failure names the variable it could not resolve, and every dry-run abort carries its reason.
Upgrade action: read the *Changed* items; nothing to configure. Publication: the twelve crates at 4.12.16 on
crates.io (`cargo publish --workspace` from the tag).

**Lock-step notes.** Java 4.12.16's three engine items land here as twins (#323, Increment 136). Java's two other
items — the embedded-Redis OpenSSL build prerequisite and the JaCoCo bump — are Java build-time notes with no
analogue here.

### Changed

- **A null mapping source clears a `model.*` target and leaves any other target untouched** (#323, Increment 136;
  mercury-composable #453). Until 4.12.15 the engine removed any target whose source resolved to null.
  `common::apply_null_source` now applies Event Script's rule at the mapping entry, `for_each`, the `model.*` half of
  fetcher and task parameters (a parameter from a null source is not supplied, as before) and the fetcher/task/
  extension output mapping, which used to skip a null result even for a `model.*` target: a `model.*` target is
  removed (set to null when the source key exists with a null value or the target is indexed); an `output.*` or
  node-alias target is left as it was. The command reference, the command JSON, the data-mapper help and the claim
  `null-source-removes-target` state the rule. **Upgrade action:** read — a null source no longer removes an
  `output.*` or node-alias target; an output mapping to `model.*` with a null result now clears the variable; a
  default for a model variable comes from the source side (`f:defaultValue(...)` or a plugin's own default),
  never from default-then-overlay.
- **A graph.math COMPUTE or IF over an unresolved variable names it** (#323, Increment 136). A `{selector}` is
  rendered as the text `null` before the math package sees the expression, so the failure could only read
  `Unknown identifier: null`. `assert_variables_resolved` names every unresolved selector before evaluation —
  `Unknown identifier: model.threshold or model.factor (unresolved variable in …)` — and `name_null_identifier`
  pinpoints the culprit when the evaluator itself meets `null`. RESET, DELAY, jump targets and MAPPING keep the
  documented `null` rendering. **Upgrade action:** none.
- **Every dry-run abort carries its reason** (#323, Increment 136; mercury-composable #454). The traveler's terminal
  follows the executor's log record — `Graph traversal aborted: <reason>` — on every failure path: a node's thrown
  error (naming the node), a node's staged error, the run deadline (`timed out after N ms`), a failure before the
  walk starts, the pre-run gate (`Unable to run - …`). The synchronous companion drains on the prefix; the Playground
  web app classifies the terminal by prefix (bundle rebuilt); `help run` states the shape. **Upgrade action:** read —
  a script or companion that matched the bare `Graph traversal aborted` line by equality must match the prefix.

---
## Version 4.12.15, 9/22/2026

The lock-step round after the four-runtime certification: the same number on both engines and on the python and
node language packs. On this engine the release closes the two rulings of the pre-release backlog survey — the
Layer 3 starter runs dev mode and the home page outside dev is a plain page (P10), and the Redis foundation
retries intelligently after a restart — and carries the Kafka graceful-shutdown contract, the Playground E0 twin
and the connected edge spans. Upgrade action: read the *Changed* items; the one new key, `redis.heartbeat.ms`,
has a working default. Publication: the twelve crates at 4.12.15 on crates.io (`cargo publish --workspace` from
the tag).

**Lock-step notes.** Java 4.12.15's three items land here as twins: the connected edge spans (#315), the Kafka
shutdown contract (#312, #313) and the plain home page (#319). This engine's own items with no Java analogue: the
restart-aware Redis retry (Lettuce requeues unwritten commands across a reconnect, so the Java foundation needs
none), the Layer 3 starter's dev mode (the Java starter has had it since 4.12.9) and the Playground E0 twin (the
Java Playground has carried the support-triage graph since experiment E0).

### Added

- **The restart-aware Redis retry in the shared foundation** (`extensions/redis-connection`, #320, Increment 135).
  `redis-rs`'s `ConnectionManager` arms its reconnect when a command fails but returns that command's error, so
  the first command after a Redis restart failed with `broken pipe` and the second healed. Every `RedisBackend`
  now carries a `ConnectionLifecycle` (healthy/lost, with drops, retries and recoveries counters; a loss and a
  recovery each logged once) and a heartbeat monitor — `redis.heartbeat.ms` (per prefix, falling back to
  `redis.*`; default 1000; `0` disables; standalone connections), a `PING` per interval whose failure makes the
  manager reconnect ahead of the next command, so a command issued after it — a non-idempotent `RPUSH` included —
  succeeds on its first attempt. A command that fails while the connection was believed healthy is the restart
  itself: an idempotent one (`query_idempotent`, `query_pipeline_idempotent`) is retried exactly once on the
  fresh connection; a command issued while the connection is known down makes one deadline-bounded attempt,
  never two; a non-idempotent command is never replayed (on RESP2 the crate reports `broken pipe` both for a
  command it never sent and for one whose reply was lost, so non-delivery cannot be proven). The distributed
  cache marks `GET`/`MGET`/`SETEX`/`MPUT`/`DEL`/`LLEN` idempotent; the sync-over-async store runs on the
  foundation (`ReturnRouteStore::connect`), keeping its own status mapping and its unreplayed append, pop and
  publish (design D7). Guides: configuration reference (`redis.heartbeat.ms`), distributed cache (*Redis
  restarts*); the polyglot return-route report's note 3 is closed.
- **The Layer 3 starter runs dev mode** (`templates/starter-graph`, #319, Increment 134 — P10 closed the Java
  way): `app.env: dev`, the `get.index.html` home-page route and the dev-mode Playground and companion routes the
  Java starter ships, with the README's *Dev mode is on* section and the broker README pointing at the starter's
  own port; the AI agent guide's scaffolding section now starts from the template.
- **The Playground E0 twin** (`examples/minigraph-playground`, #314, Increment 132): the support-triage graph and
  the `llm.stream.relay` to a python or node AI node, rendering the provider's tokens progressively out this
  engine's HTTP edge — driven in the four-runtime certification (Scenarios 8 and 9 of
  `docs/test-reports/otel-dynatrace-certification.md`, which also gained Scenarios 6 and 7: #311, #316–#318).

### Changed

- **A traced HTTP request is one connected span tree whose root is the edge's round-trip span** (#315,
  Increment 133). REST automation mints a span at receipt and records `service=http.request` when the response
  completes — buffered, streamed, error or idle timeout — with the round trip as `exec_time`; the first function
  and the auth service parent onto it; the Event-over-HTTP relay's client leg parents onto its sender (the route
  is no longer zero-traced: `skip.rpc.tracing` suppresses only the caller-side RPC `round_trip` record, the Java
  semantics); a stream is traced at its head and its tail, never per token, with the terminal's record annotated
  `frames`. The forwarder maps SERVER iff `service == http.request`; every function execution is INTERNAL.
  **Upgrade action:** read — one more span per traced request; a dashboard keyed on `kind=SERVER` moves to the
  `http.request` record; the first function is INTERNAL. Guides: observability (*The edge's round-trip span*),
  http-streaming (*Tracing a stream*, #321).
- **The home page outside dev mode is a plain page** (#319). The Playground web app's `index.html` was the
  knowledge-graph crate's static `resources/public/index.html`, so any Layer 3 application served the Playground
  at `/` in every environment. It is now `resources/template/playground.html`, served by `get.index.html` only
  when `app.env=dev`; the static `public/index.html` and the routed page for any other `app.env` — an absent one
  included (the function used to default to dev) — are the plain "MiniGraph Service" page. **Upgrade action:**
  read — an application that never routed `get.index.html` now gets the plain page at `/` in dev mode too (add
  the route; the AI guide's `playground-enabled` profile always listed it); an application with no `app.env` gets
  the plain page where it used to get the Playground; the webapp's `npm run release` writes the assets to
  `public/assets/` and the entry page to `template/playground.html`.
- **minimalist-kafka's graceful shutdown is a contract** (#312, #313, Increments 130–131): a flow consumer's
  close is an explicit LeaveGroup observed at the broker (pinned against the mock cluster), and the producer
  flushes within the 10 s grace after the consumers — what the grace cannot deliver is reported, never awaited
  without bound. No upgrade action.

## Version 4.12.14, 9/21/2026

The lock-step release — one number on both engines. The port moves from 4.12.12 to the Java engine's
4.12.14 (its 4.12.13 items were already here or have no analogue), carrying the completed
minimalist-kafka port, the OpenTelemetry trace forwarder (the last Java extension this port had
deferred) and the two items that waited on the Kafka port: the sync-over-async facade tasks and the
first crates.io publication of five crates — `mercury-minimalist-kafka`, `mercury-sync-over-async`,
`mercury-opentelemetry-forwarder`, `mercury-redis-connection` and `mercury-distributed-cache`. The
4.12.12 release was GitHub-only, so the seven older crates move from 4.12.7 on the registry straight to
4.12.14; all twelve were published on 2026-09-22 (`mercury-sync-over-async` from `d8336296`, one
manifest-keyword fix past the tag — #309 — after crates.io rejected a 21-character keyword; the source
is otherwise the tagged one). No upgrade action for existing applications beyond the log-context note
below; the new modules are opt-in crates.
Behaviour changes to read: the application log context's default keys are snake_case with an automatic
`timestamp`; CompileGraph rejects a `task` route without its skill (and the reverse); `input.header.*`
mappings find a Kafka header in any casing.

**Lock-step notes.** The Java 4.12.13 items land here as: the per-iteration `for_each` suspend keys, the
cache guard, the Redis failure classification, the decision-table recipe, the `lookup` plugin, the
null-source rule and the guide parity round (already in 4.12.12); the snake_case log-context keys (this
release); the `hello.rpc` idiom (`greeting.api` on this engine); the OpenTelemetry forwarder and its
`otel.forwarding` switch (Java 4.12.11, ported in this release). Java-only, no analogue: the cause-chain
status rule (`AppError` carries its status with no wrapper class to hide it), the Redis connection reset
on timeout (redis-rs reconnects on the first command), BouncyCastle, the ADR/RFC packaging (this repo's
ledger is already packaged). Java 4.12.14's one change — `group.protocol=auto` as the bundled template
default — shipped here at 4.12.12+ (mercury #302). Still open, needing a ruling: dev mode in the Layer 3
starter template (Java 4.12.9 #397) — this port's starter runs the production shape.

### Added

- **The OpenTelemetry trace forwarder** — `extensions/opentelemetry-forwarder`, crate
  `mercury-opentelemetry-forwarder` (the Java `opentelemetry-forwarder` twin; Increment 129, mercury #307).
  A `distributed.trace.forwarder` that maps every completed span's telemetry dataset to an OTLP span with
  the engine's exact W3C trace/span/parent ids and exports it over OTLP/HTTP (`application/x-protobuf`)
  to a collector or straight to Dynatrace / Splunk with the API token in a request header. **Opt-in:**
  linking the crate registers nothing; `otel.forwarding=true` (or `-Dotel.forwarding=true` at launch)
  turns it on — the Java `@OptionalService` shape, pinned by the `hello-flow` example, which now carries
  the crate with the switch off. No OpenTelemetry SDK: the crate writes the frozen OTLP v1 protobuf
  itself and sends it through the platform's `async.http.request` client, so it adds no dependency.
  The Java exporter's retry policy (5 attempts, 1 s × 1.5 on transport failures and 408/429/502/503/504)
  and failure diagnostics (status, bounded body, 404/401/403 hints) carried over; the credential header
  is re-read on every export (a runtime override is the late-credential path). Declared deltas:
  `otel.exporter.otlp.compression` honours only `none`, `otel.exporter.otlp.connect.timeout` has no
  effect (`http.client.connection.timeout` governs), the instrumentation scope is
  `mercury-opentelemetry-forwarder`. Certified live against Dynatrace with the A-B-A credential
  experiment (`docs/test-reports/otel-dynatrace-certification.md`).
- **minimalist-kafka port complete — K3, K4 and K5** (`crates/minimalist-kafka`, mercury #299, #300,
  #302 and the K5 branches; Increment 127; design `draft-design-specs/minimalist-kafka-port.md`, the
  Java module and its guide the canon). The inbound completions: second-level routing (`flows` rules to
  `flow://` or `task://` targets, validated against the live registries), `topic-pattern`, partition
  pinning, `auto-commit` with `max-poll-records` as the client's prefetch depth, per-binding header
  overrides, `serializer: 'json'`, `ttl`, the derived `max.poll.interval.ms`, optimistic
  `group.protocol=auto`. The `kafka-demo` twin and the live Java⇄Rust interop drive
  (`docs/test-reports/minimalist-kafka-interop.md`). **The Schema Registry** (Q2 re-scoped in): the
  Confluent wire format for JSON Schema and Avro on this engine's own codec (`apache-avro`, `jsonschema`)
  — subject-driven produce, decode by embedded id on a `schema.enabled` binding, the positive-only schema
  caches, the interpreted `schema-registry.yml` template (OAuth 2.0 client credentials, static token, SASL
  inheritance, basic auth); CSFLE, data-contract rules, schema references and Protobuf refused with a 501,
  never degraded. The guide twin `docs/guides/minimalist-kafka.md` with its "Differences from the Java
  engine" table, packaged in the AI contract.
- **sync-over-async facade tasks** (`mercury-sync-over-async`: `sync.prepare`, `sync.await`, `soa.reply`,
  transport-neutral, the Java contracts) and the extension's own auto-start; the `sync-over-async-demo`
  mirrored from Java (facade/backend roles with the raw, JSON Schema and Avro legs next to the streaming
  roles). Driven live with the Java demo on one broker, one Redis and one registry: every leg on Rust alone,
  both cross-engine pairings with the Confluent frames decoded both ways, a mixed backend group, the Java
  facade delivering replies to the waiting Rust facade through the Redis return route.
- **The CompileGraph task↔skill gate** (Java 4.12.12): a `task` route without a `skill`, a `task` under a
  skill that never calls one, or `graph.task` / `graph.suspend` / `graph.resume` without a `task` is rejected
  at deploy by node name (Increment 128).
- **Application lifecycle**: `Platform::keep_running` for headless applications and the `SIGTERM` stop
  (Increment 126, mercury #300, #301).

### Changed

- **Application log context — snake_case keys and an automatic UTC timestamp** (Java 4.12.13 #414): the
  default template emits `cid`, `trace_id`, `trace_path`, `span_id`, `parent_span_id`, `service`,
  `timestamp`; a template that maps `$utc` to no key gets it added; `update_context` refuses the reserved
  names in both spellings and never shadows a template key. **Upgrade note:** a query keyed on
  `context.traceId` moves to `trace_id`, or keeps the old names on the left side of its own
  `app-log-context.yaml`.
- **`input.header.*` mappings fall back to a case-insensitive scan** when the lowercased lookup misses
  (Java 4.12.12) — a Kafka producer's `Content-Type` header is addressable; the HTTP path pays nothing.
- **Both engines ship `group.protocol=auto`** in the bundled consumer template (mercury #302,
  mercury-composable #436).

### Fixed

- The `kafka.health` outage test holds its port for the whole test (a bind-and-drop port was reused by a
  neighbouring mock cluster) — mercury #302.

## Version 4.12.12, 9/20/2026

The catch-up release. Every port is tagged at the Java number it caught up to — a version
identifies content, not a cadence — so this port moves from 4.12.7 to the Java engine's current
4.12.12. Since 4.12.7 it gained the sync-over-async streaming return route, the distributed cache
on a shared Redis foundation, per-iteration suspend/resume under `for_each`, two REST parity fixes
for production mode, the decision-table recipe with the `lookup` simple plugin, and the first two
gates of the minimalist-kafka port. No upgrade action for existing applications; the new modules
are opt-in crates. Behaviour changes to read: a Redis command timeout on the cache path is now
408 and an unreachable Redis 503 (previously 500), a REST entry whose service is not registered
no longer answers as a live URL, and `/` is served by the `/index.html` entry when one exists.

**Lock-step notes.** Five items here are also on the Java engine's main after its 4.12.12 and ship
there in its next release (mercury-composable #426–#432): the Layer 1 cache guard, the Redis
failure classification, the decision-table recipe, the `lookup` plugin and the null-source mapping
rule. The Java-only items of 4.12.8–4.12.12 have no analogue in this port: the Kafka health-check
classloader fixes (JVM classloading), the Berkeley DB elastic-queue retirement (a store this port
never had), the OpenTelemetry forwarding switch (this port has no OTel exporter yet — a deferred
item) and the benchmark log. Not yet ported, tracked for the next lock-step round: the CompileGraph
task↔skill gate (a `task` route without a `skill`, or a `graph.task` node without a `task`,
rejected at deploy), the case-insensitive fallback for `input.header.*` against Kafka headers in
their original casing, and dev mode in the Layer 3 starter template (this port's starter runs the
production shape and authors in the `minigraph-playground` app alongside). Crates.io publication
of the new crates stays held until minimalist-kafka K5; this is a GitHub release.

### Added

- **Streaming return route — sync-over-async ported** (`extensions/sync-over-async`, R1–R4,
  PRs #263–#271; design `draft-design-specs/sync-over-async-port.md`). Cross-pod progressive
  rendering with Redis alone: a UI pod opens a streaming rendezvous keyed by a business
  correlation id, any pod posts ordered segments through the responder, and the UI pod renders
  them out its SSE edge — the `stream: true` REST endpoint, the facade and the SSE bridge, with
  `soa.redis.health` as the health check. Wire-format parity with the Java engine is normative:
  the cross-pod dry-run ran live against `redis-standalone` with chaos (producer killed, UI pod
  killed, suppressed wake-ups, short-TTL orphans), and the polyglot dry-run — Rust producer to a
  Java UI pod and the reverse on one Redis — met the acceptance gate on 2026-09-13. After a Redis
  bounce the store retries its idempotent commands once, so both engines heal a server restart
  equivalently (redis-rs reconnects asynchronously where Lettuce requeues).
- **Distributed cache, lock-step with Java 4.12.9** (Increment 119, PR #285). The shared Redis
  client foundation `extensions/redis-connection` (standalone or clustered behind one seam,
  `redis.*` and `soa.redis.*` prefixes with the un-prefixed fallback, the health probe), the
  `extensions/distributed-cache` composable function `v1.cache.redis` with the same action names
  as Java and `redis.health`, `Platform::on_shutdown` (hooks run once, newest first, isolated), the
  `extensions/redis-test-double` development double, and `examples/distributed-cache-example` —
  one cache across all three layers. **Certified against the Java engine** (Increment 120): five
  live interop drives over a shared `redis-standalone`, ending at 122 of 122 checks, recorded in
  `docs/test-reports/distributed-cache-interop.md` and packaged in the AI contract.
- **Per-iteration suspend/resume under `for_each`** (Increment 118, PR #284, lock-step with
  Java #418): each iteration of a suspending subgraph suspends under its own store record, with
  the positional-consistency design rules stated in the workflow-suspension guide.
- **minimalist-kafka port, gates K1 and K2** (`crates/minimalist-kafka`, PRs #272–#274; design
  `draft-design-specs/minimalist-kafka-port.md`, approved with rulings Q1–Q5). The outbound half —
  `simple.kafka.notification`, `kafka.health`, externalized client templates, the Java-compatible
  murmur2 partitioner — and the inbound flow-adapter core: literal-topic bindings, consumer groups,
  commit-after-process, retry with a confirmed dead-letter queue, opt-out flags and start-up
  guards, on `rdkafka` and tested against its `MockCluster`. K3 (second-level routing, topic
  patterns, partition pinning, auto-commit mapping), K4 (the kafka-demo) and K5 follow; the crate
  is not yet published.
- **The `lookup` simple plugin** (Increment 124, PR #294): `f:lookup(table, value[, default])`
  returns the rule of a static decision table that lists the value — `keys` names the rules in
  priority order, each rule lists its values, both as lists or as JSON arrays written as text, the
  table itself as a map or JSON text; text comparison, case-insensitive; the optional third
  argument on a miss. The common case of a decision table therefore needs no composable function:
  a `graph.data.mapper` decision node maps the rule out in one entry. Catalogued for Event Script
  with a Layer 2 worked example.
- **A typed function may return an `EventEnvelope`** to set the reply's status and headers
  (Java parity; the typed adapter previously nested the whole envelope inside the reply body).

### Changed

- **A static decision table is graph data, not function code** (Increment 123, PR #293). The
  graph.task skill reference, the Playground help and the AI-agent checklist show the pattern: a
  skill-less `DecisionTable` node whose values are JSON arrays written as text, handed whole to a
  generic function by one input entry (`state-rules -> table`) or resolved by `f:lookup`; the
  product owner certifies the table on the graph and a new table is a new graph version, never a
  code change; one table replaces a ladder of IF-THEN-ELSE. Pinned by `unit-test-task-9` and
  `unit-test-lookup-1`, byte-identical with the Java fixtures.
- **A null mapping source removes the target** (PR #295). The namespaces rule now matches the
  engine: a source that resolves to null removes the target key (an indexed target is set to
  null), so a default comes from the source side — `f:defaultValue`, or a plugin default such as
  `f:lookup(table, value, text(unknown))` — never from default-then-overlay. Event Script differs and
  is stated as such: a null source applies only to `model.*` targets. Registered as claim
  `null-source-removes-target` against the probe test.
- **Host Playground sessions with the shipped broker, not a hand-rolled client** (PR #276): the
  AI agent guide leads with `scripts/playground-session-broker.mjs`, and the starter-graph
  template ships the broker too, targeting the Playground app run alongside.
- **Cargo dependencies: declare what your code names, plus your top layer's engine crate**
  (PR #291): the starter-graph template and the Playground example drop the direct
  `mercury-event-script` dependency, which `mercury-knowledge-graph` brings along; the README and
  the getting-started guide state the rule.
- Housekeeping: the Playground console assertions poll for the reply instead of racing a fixed
  sleep (PR #290); the Redis auth test fixture generates its credential per run — no literals
  (PR #275, the Snyk Code round); the local Java helper jars are ignored by git (PR #267).

### Fixed

- **Redis failures classified on the cache path** (Increment 121, PR #289): a command timeout is
  408, an unreachable Redis (refused, dropped, I/O or cluster error) is 503 `Redis unavailable`,
  and only a server answer stays 500 — in `RedisBackend::query` and `query_pipeline`, so every
  consumer of the foundation's command path inherits it; a refused or timed-out connect is 503.
  Proven by the fifth interop drive: no outage probe on any layer of either engine answers 500.
- **Layer 1 of the cache example surfaces a cache failure, never a miss** (Increment 120,
  PR #286, found by the interop): the example checked only the reply body, so with Redis down a
  GET read as "not found" and a POST would have acknowledged a store; a `checked()` guard now
  rethrows any reply of status 400 or above.
- **REST parity for production mode** (Increment 122, PR #292): a `rest.yaml` entry whose service
  is not registered is skipped at load with the Java warning `Skip [GET] /api/x - Service x not
  available`, and `/` falls back to the `/index.html` entry before static content is considered —
  so an application's home page follows `app.env` on both paths, the React Playground in dev and
  the plain page otherwise.

---
## Version 4.12.7, 9/11/2026

A documentation-and-templates release, lock-step with the Java engine's v4.12.7 (whose
headline fix — the simple-plugin allowlist gate scanning method bodies — is Java-only:
this port has no runtime plugin loading). No engine behavior change.

### Added

- **Three-layer starter templates** under `templates/` (Increment 116) —
  `starter-function`, `starter-flow` and `starter-graph` (a zero-code knowledge-graph
  service behind the CompileGraph gate, "compiled or 404" tested): copy-out crates with
  explicit metadata and path+version dual dependencies — a copy deletes the `path` keys
  and the pinned versions resolve from crates.io. The Layer 2 flow YAML and the Layer 3
  graph model are byte-identical to the Java engine's templates.
- **AI developer guide** (`guides/ai-developer-guide.md`, Increment 117) — the
  cross-layer "read this first if you are an AI agent" orientation: the mental model,
  the fresh-agent entry-point playbook (a greenfield project; AI-enabling an existing
  repository), brownfield orientation, the layer-choice tree, per-layer authoring
  snippets and port-honest invariants. Wired into the Foundations nav, `llms.txt` and
  the packaged AI contract.
- **The Mercury Family page** (`docs/mercury-family.md`) with a home-page hero button
  and an Orientation nav entry, following agent-memory's promotion into the family at
  github.com/Accenture/mercury-go.

### Changed

- The Methodology guide is synthesized around Intent-Driven Development — IDD leads,
  then the knowledge-graph path, the composable design principles and the event-driven
  core.
- Documentation site polish: two-column home page with default-size hero buttons and a
  relaxed layered-ascent table; story-deck slide 7 states its essence in plain language;
  the Orientation nav label simplified to "White Paper".

---
## Version 4.12.6, 9/10/2026

### Added

- **`f:camelCase` and `f:snakeCase` key-normalization simple plugins** (lock-step with
  the Java engine, Increment 115): legacy systems — often XML-to-JSON transformations —
  deliver the same logical key as `MyExampleKey`, `My_Example_key`, or `my_example_Key`.
  The plugins segmentize each key (underscore/hyphen/dot separators; case transitions
  with the acronym rule — `myXMLKey` becomes `myXmlKey` / `my_xml_key`) and re-case
  recursively through nested maps and lists; values are never touched, and normalization
  is idempotent. Beyond legacy cleanup they do impedance matching between key
  conventions. Identical algorithm, error messages, and shared flow fixture.
- **Stepwise traversal logging for deployed graph execution** (field request,
  Increments 111 and 114): the production `graph.executor` emits the dry-run traveler's
  trail as INFO structured records (`{id, text, graph}`, where `id` is the run's trace
  id, falling back to the flow instance id) so OTel dashboards can join app logs with
  exported spans; json/compact formats embed the record as indexable key-values. Gated
  by `graph.traversal.log` (default `true`). The executor runs zero-traced, so the
  app-log-context block never accompanies these lines — the record's `id` key is the
  correlation surface.

### Fixed

- The temp graph-model endpoint (`GET /api/graph/model/{graph_id}/{sequence}`) answered
  400 for a nonexistent or housekeeping-expired draft — a missing resource now answers
  **404** as if it is not there (the deployed-graph "compiled or 404" precedent,
  Increment 112). The `{sequence}` is documented as an artificial cache-buster,
  deliberately not resource identity.

### Changed

- **Playground webapp lock-step** (Increments 110 and 113, wholesale mirrors of the
  Java repo's arcs): the UX modernization (Help panel, draggable minimap island, graph
  run controls, in-place left-slot panels for node authoring and mock graph input,
  JSON-Path as a payload-only tool, frontend-only undo — Java PR #341 with
  maintainer-guided rounds), and the UI's switch to the **live session graph**
  (`GET /api/graph/session/{id}`) as its single graph source — no `describe graph`
  round-trip or temp-file link for the view; `describe graph` / `export graph` stay
  human-operator console commands. Bundle rebuilt; the webapp also carries the Java
  repo's vendor-router chunk fix and nanoid audit bump.

---
## Version 4.12.5, 9/9/2026

### Added

- **Route pool lifecycle logging** (lock-step with the Java engine, Increment 108):
  registering a route pool logs one INFO — "Route pool {prefix} with {count} instances
  started as async tasks" — and releasing logs "Route pool {prefix} stopped".
  `register_route_pool` now requires at least 2 lanes with the same error message as the
  Java engine, and direct updates to a pool member are tolerated silently (the per-touch
  warnings are removed).

### Changed

- MiniGraph Playground graph view tuning (webapp lock-step; community contribution in
  the Java repo, PR #339): a freshly loaded graph fills more of the panel (fit padding
  0.25 → 0.1), the zoom ceiling rises from 2.5 to 4, and the zoom/pinch behaviors are
  pinned explicitly. Bundle rebuilt. The webapp also carries the Java engine's
  dev-dependency refresh (js-yaml 4.3.2, vitest 4.1.11 — test tooling only).
- The Java engine's field fix for null operands in `f:concat`/`f:text` restores parity
  with this engine's existing behavior (null renders as "null" text) — now pinned by
  tests on both sides so the shared semantics cannot drift (Increment 109).

---
## Version 4.12.4, 9/8/2026

### Added

- The `eq` and `ne` simple plugins accept **optional `ignoreCase` / `ignoreType`
  modifiers** in argument positions 3 and 4: `text(ignoreCase)` compares two strings
  case-insensitively; `text(ignoreType)` compares the text forms of the two values,
  allowing the relaxed comparison of numbers and booleans — `"123" == 123`,
  `"123.456" == 123.456` and `"true" == true`; both together compare the text forms
  case-insensitively. Lock-step with the Java engine, including error messages
  (Increment 107).
- **MiniGraph Playground UI overhaul** (webapp lock-step, Increment 106): an in-place
  "magnified node" editor for creating and editing nodes (the pop-up dialogs are gone —
  zero modals), console hide/restore, thumbnail/expanded node modes, an overlap-free
  content-sized graph layout, Neo4j-style connection authoring (halo-ring drag or
  click-to-connect, anchored relation popover), selectable edges with per-relation
  right-click deletion planned as direction-correct compounds, frontend undo
  (Ctrl/Cmd+Z and per-toast Undo via compensating console commands), and panel-aware
  graph auto-fit. Verified live against this engine: the compounds and undo pacing ride
  the engine-identical console messages unchanged.
- **Claims-fixture gate** (ADR-0018, the Java ADR-0023 twin; Increment 105): 20
  documentation behavior claims registered in `docs/guides/claims-registry.json`, each
  pinned to a named engine test; `scripts/check-doc-claims.py` verifies sentence and pin
  in both the docs and rust workflows. Landed with the sibling sweep of the AI-grammar
  coverage-study findings, each item re-verified against this engine before editing.

### Changed

- **`eq` and `ne` compare exactly two values**, consistent with `gt`/`lt`. The previous
  open-ended chained form (three or more plain values, all equal to the first) is
  removed — a 3rd/4th argument must now be a modifier. Breaking only for flows that
  used the chained form; the two-value form is unchanged.
- Documentation: the white paper and deck are finalized as **the Mercury Story**
  (`docs/mercury-story.md` + the self-contained HTML deck, retitled Intent-Driven
  Development) with the cross-engine benchmark study — the deck owns this engine's
  measurements first-person and cross-references the Java economics.

---
## Version 4.12.3, 9/4/2026

### Added

- **The Mercury Story** — the white paper (`docs/ai-grammar-methodology.md`, the Rust edition of
  the shared product story) and the presentation deck (`docs/presentations/ai-grammar-story.html`,
  self-contained HTML served by the docs site), featured front and center on the documentation
  home page with hero buttons. The origin, the three-layer ascent, governed nondeterminism, and
  the **AI grammar methodology** — with this repository named as the founding proof point
  (AI-enabled before its first line of code). Grounded in 19 verified industry and academic
  references.
- `docs/llms.txt` gains the **reference tier** (macros, registration metadata contract, API
  overview, EventEnvelope, reserved names, configuration, actuators/HTTP client, event over
  HTTP) plus `rest.yaml` authoring, the flow schema reference, and workflow suspension — so an
  agent needing an exact name, key, or contract no longer falls back to reading `crates/`. The
  map stays a curated agent map by design (not a full site map); measured cost ~900 added tokens
  routing to ~46k tokens of source-verified reference.
- **Link-integrity guard for the agent map**: `scripts/check-llms-links.py` runs first in the
  docs workflow — every markdown link resolves from `docs/`, every backticked repo path from the
  repo root. Also fixed the map's header, which claimed paths were repo-root-relative and made
  all 22 links unfollowable for a literal reader.

### Changed

- Docs toolchain unpinned: `pip install mkdocs-material` at CI time (matching the Java engine,
  the reference implementation); `docs-requirements.txt` removed and the design spec brought in
  line.

### Fixed

- The Playground `export graph` overwrite guard no longer rejects a graph whose root
  node has no `name` property (it compared "null" against the target filename). The
  root name is validated only when declared - a declared, mismatching name still
  rejects the overwrite; a missing or blank name is accepted and the export assigns
  the target id as the root name, exactly like the no-root path. Lock-step with the
  Java engine; found by the ai-enabled-repo-demo rehearsal loop.

---
## Version 4.12.2, 9/2/2026

### Added

- New `json` simple plugin (lock-step with the Java engine) - `f:json(text([])) ->
  my_empty_list` parses JSON text (a constant or a model variable) into a live map or
  list in one data-mapping statement:
  `f:json(text({"hello": [1, 2, {"nested": "demo"}]})) -> my_nested_dataset`. Closes the
  field feedback gap where creating a simple dataset required a composable function.
  Engine difference documented: this parser is strict (no unquoted keys or trailing
  commas) while the Java engine's is lenient - portable flows use strict JSON.

### Breaking

- The fire-and-forget AI companion endpoint `POST /api/companion/{id}` is RETIRED
  (lock-step with the Java engine, its ADR-0021) - the bare URL now answers 404. Use the
  synchronous `POST /api/companion/{id}/sync`, unchanged, which returns the command
  outcome in-band and tees output to the session console. Driven by a field AI-agent
  exercise: the async form hid errors and forced sleep-padded drivers.

### Documentation

- AI-grammar feedback round: the companion guides document /sync as the only endpoint;
  "restart ends the session - export first" and "404 means the session is gone" warnings.
  (graph.js needed no action here - this port never carried it and its guides already
  say so; the Java engine formally deprecated it, ADR-0022.)

---
## Version 4.12.1, 9/1/2026

The first public-registry release: the seven library crates publish to crates.io
under mercury-prefixed package names, with lib (code-facing) names unchanged.
Functionally a small follow-up to v4.12.0 (reply-lane rotation + the route pool
registration API shipped after the tag).

### Added

- Route pool registration API `register_route_pool` / `release_route_pool` - a set of
  private singleton routes `{prefix}.{n}` (strict FIFO lanes sharing one stateless
  function) with registry-level identity, symmetric release, reload semantics and
  range-checked integrity warnings for individual member updates. The streaming
  reply-lane pool now registers through it (lock-step with the Java engine's
  `registerRoutePool`, Java ADR-0020 / this repo's ADR-0017).

### Changed

- The public constant `ASYNC_HTTP_RESPONSE_STREAM_PREFIX` (dotted lane-name prefix) is
  replaced by `ASYNC_HTTP_RESPONSE_STREAM_POOL` (the un-dotted pool base) - lane route
  names on the wire and in telemetry are unchanged.
- Streaming reply-lane checkout now rotates through the pool (FIFO round-robin)
  instead of re-picking the most recently released lane (LIFO): the first stream
  takes `async.http.response.stream.0`, the next `.1`, and so on, with a released
  lane rejoining at the tail - predictable lane selection in telemetry and maximal
  rest before a lane is reused (lock-step with the Java engine).
- Library package names are mercury-prefixed for crates.io publication:
  `mercury-platform-core`, `mercury-platform-macros`, `mercury-event-script`,
  `mercury-event-script-macros`, `mercury-knowledge-graph`,
  `mercury-knowledge-graph-macros`, `mercury-minigraph-state-redis`. The lib
  (code-facing) names are unchanged, so source code and `use` paths are unaffected;
  an application consuming these crates by path updates only its Cargo.toml
  dependency keys. Application/example members are fenced with `publish = false`,
  and the workspace `repository` metadata now points at this repository.

---
## Version 4.12.0, 8/30/2026

The progressive-rendering milestone: token/event streaming end to end - HTTP edge,
HTTP client, and Event-over-HTTP peers - with full OpenTelemetry lineage and
business-correlation continuity across all four runtimes (Java and Rust engines,
Python and Node.js language packs at the same version). Useful on its own, and
the foundation for the AI SDLC (agent, MCP and tool adapters as wrapper-side
functions with complete observability).

### Added

1. **HTTP response streaming** - a function can stream an HTTP response progressively
   (token segments, progress events) by sending a sequence of events to the caller's
   reply route until an end-of-transmission signal, using the reserved envelope header
   `x-event-stream: data | eof | exception` (internal protocol - the wire carries only
   standard HTTP). Server-Sent Events framing for `text/event-stream` (typed events via
   `x-event-name`, terminal `done` event with trailing metadata, in-band `error` events,
   configurable keep-alive pings via `event.stream.keep.alive`); chunked transfer with
   JSON Lines for other content types. Declare a streaming endpoint with `stream: true`
   in rest.yaml - the request checks out a dedicated ordered reply lane
   (`async.http.response.stream.{n}`) from a pool of 500 for its lifetime: per-request
   strict FIFO with cross-request concurrency, and HTTP-503 back-pressure when the pool
   is exhausted. New `EventStreamWriter` producer API; idle timeouts fail streams
   in-band; client disconnects drop late segments as no-ops. A runnable demo ships in
   examples/hello-world (`GET /api/hello/sse` plus the `scripts/sse-client.mjs`
   progressive-rendering client). Engine-identical with the Java engine's feature
   (Java PR #299). See the HTTP Response Streaming guide (ADR-0015).

2. **Progressive SSE consumption in the HTTP client** - `async.http.request` can
   consume a `text/event-stream` response progressively (an LLM provider's token
   stream, another engine's streaming endpoint, any SSE API), relaying one
   `x-event-stream: data` envelope per upstream event to the caller's reply route,
   then `eof` - the same streaming protocol the HTTP edge consumes, which makes an
   SSE-to-SSE relay a pure configuration exercise. Activation is explicit: the
   request must declare `Accept: text/event-stream`, the response must be SSE, and
   the request must carry a reply route; anything else keeps the buffered single-shot
   behavior. For streams, the request timeout acts as the idle allowance between
   reads (keep-alive comments reset it); idle expiry and mid-stream disconnects fail
   the stream in-band. Engine-identical with the Java engine's feature
   (Java PR #300). See the HTTP Response Streaming guide (ADR-0016).

3. **Event-over-HTTP peer streaming (envelope mode)** - a remote streaming function
   reached through `/api/event` can stream its segments back to the caller's reply
   route on the same HTTP call. The caller opts in per event: a send with a
   `reply_to` and the `accept: text/event-stream` event header; the `x-ttl` event
   header (ms, default 60s) is the idle allowance between stream events on both
   hops. On the wire, the peer answers with SSE in a hybrid dialect - control
   signals (the head, the eof/exception terminals, and any segment that cannot
   round-trip as plain text) ride base64-encoded serialized envelopes under the
   reserved SSE event name `envelope`, while text segments ride raw frames - so
   segment types and terminal metadata survive the hop exactly, and token relays
   stay near-zero overhead. Compatibility is explicit: a non-streaming target
   answers byte-identical to the classic callback reply; a streaming function
   invoked without the opt-in (RPC, or no accept header) receives
   `406 Streaming function requires a caller that accepts text/event-stream`;
   server-side lane exhaustion answers the same 503 back-pressure as a local
   streaming endpoint (plain RPC traffic never consumes a lane). The consuming
   client guards the dialect (a missing envelope head or a transport end without a
   terminal fail in-band), and every in-band exception body now carries the
   standard error key-values (type/status/message). Engine-identical with the Java
   engine's feature (Java PR #301). See the HTTP Response Streaming guide (ADR-0016).

### Changed

1. The `/info/routes` actuator endpoint renders pool-style route families compactly:
   routes differing only by a trailing numeric suffix, with uniform instances and
   contiguous numbering, collapse into one display entry (e.g. the 500 streaming reply
   lanes appear as `"async.http.response.stream.0 - 499": 1`), and the rendered routing
   view is cached for 10 minutes. Display-only - the routing table is unchanged.
   (Java engine parity.)

2. Polyglot Functions documentation chapter (`guides/polyglot-functions.md`) - writing
   composable functions in Python and Node.js with the official Event-over-HTTP wrappers
   (docs: accenture.github.io/mercury-python and accenture.github.io/mercury-nodejs),
   with the zero-code demo extended to the wrapper demo apps. ADR-0014 (Proposed) records
   the peers-not-subprocesses design; the interop test report gains the polyglot wrapper
   round (2026-08-22 acceptance drives).

### Changed

1. Documentation home page unified on the Java reference presentation (the layered-ascent
   table) and the docs site renamed "Composable for Rust" for family consistency with
   Composable for Java / Python / Node.js; engine and wrapper documentation now
   cross-link. The navigation gains the Java site's "Operate & integrate" tab
   (Observability, Event over HTTP, Polyglot Functions) and an Orientation tab, so the
   tab row reads identically across the two engines' documentation sites.

4. **Engine-to-wrapper streaming demo and interop test report.** The hello-world
   example gains `GET /api/hello/remote` (`hello.remote.relay`): a streaming endpoint
   whose function forwards its caller's reply lane into an event-over-http mapped
   remote streaming function (the Python/Node.js demo apps' `hello.tokens`),
   rendering a remote peer's tokens progressively out this application's HTTP edge
   with zero imperative streaming code; a sample `resources/event-over-http.yaml`
   ships with the example (auto-loaded). `hello.sse` is now public, so wrapper
   clients can consume it over `/api/event`. A permanent interop test report
   (`docs/test-reports/progressive-rendering-interop.md`, packaged with the AI
   contract provider) records the live ten-combination cross-runtime matrix, the
   OpenTelemetry span-lineage and business-correlation-id verification, and a
   captured end-to-end telemetry + application-log-context example.

---
## Version 4.11.11, 8/23/2026

### Added

1. `graph.task` accepts a task route declared as a declarative Event-over-HTTP target
   (`yaml.event.over.http`) - a knowledge graph can invoke remote engine instances and
   polyglot (python/node.js) function hosts as graph tasks. Lock-step with the Java
   engine (which also adds a `PostOffice.getEventHttpTarget(route)` API).

---
## Version 4.11.10, 8/21/2026

### Added

1. **Event Script `f:setConfig` plugin — set or override a configuration parameter at
   run-time (lock-step with the Java engine).** The new built-in simple plugin stores a
   key-value pair in the process override registry (this port's analog of a Java system
   property), which takes precedence over the base configuration on every subsequent read.
   Typical use: a start-up flow hydrates secrets from a cloud secret manager before dependent
   components consume them. The key must be a non-empty string; the value can be any object
   and is converted to text. Invalid input returns false without side effect.

2. **`system/ai-contract-provider` — a standalone composable app serving Mercury's
   version-matched operational contract for AI discovery (lock-step with the Java engine's
   `system/ai-contract-provider`).** Read-only REST endpoints on port 8999
   (`/api/discovery`, `/api/contracts`, `/api/contracts/{id}`, `/api/skill`,
   `/api/references?path=...`, `/api/manifest`), each wired `rest.yaml` →
   `http.flow.adapter` → Event Script flow → function — the flow YAML files are
   byte-identical to the Java app's. `--export <directory>` writes the offline
   `mercury-platform` Agent Skill (SKILL.md, the packaged documentation closure including
   `references/llms.txt`, the installed contract inventory, per-file SHA-256 manifest
   written last as the completion marker); two exports of the same build are byte-identical,
   and the exporter never overwrites an existing snapshot. Contract behavior anchors are
   fully-qualified Rust paths resolved at compile time by the anchor test, and the snapshot
   is embedded at build time from `files.list`, so neither the catalog nor the packaged
   inventory can drift from the tree. The repo also gains `system/AGENTS.md` (the consumer
   starting point, same path convention as the Java repo) and the root `AGENTS.md`
   contributor/consumer fork.

---
## Version 4.11.9, 8/11/2026

### Changed

1. **A dry-run graph whose root node has no `name` is scoped as `untitled` instead of being
   rejected.** v4.11.8 required a suspend/resume model to carry a root `name` before the playground
   would instantiate it, because the fallback identity was a per-instantiation handle that no later
   run could read. What the state store actually needs is an identity that is *stable across
   instantiations*, not one derived from the model name — so an unnamed draft now falls back to the
   stable constant `untitled` and simply works: it suspends and resumes like any named model,
   sharing the `graph:untitled:{cid}` scope. Naming the root node (which the export path does
   automatically, keeping it in sync with the graph's file/deployment id) still gives a draft its
   own scope and remains the recommendation for anything you intend to deploy.

---
## Version 4.11.8, 8/10/2026

> Version 4.11.7 was a Java-only release (the Kafka flow adapter's `group.protocol=auto`),
> so this engine steps from 4.11.6 directly to 4.11.8 to stay in version lock-step.

### Fixed

1. **Dry-run suspend/resume: a suspended workflow now resumes across `instantiate graph`
   commands.** The graph-scoped store contract introduced in v4.11.6 keys records by
   `graph:{graph_id}:{cid}`, but the playground dry-run lane stamped each instantiation with an
   ephemeral `playground-{uuid}` handle — so a suspension was persisted under a key no later
   instantiation could ever read, and every resume silently restarted fresh (surfaced by a
   tutorial-14 regression drive: the manager-approval step rejected with "Transaction not
   found"). The dry-run instance now carries the model's stable identity — the root node's
   `name` property, which the export path keeps in sync with the graph's file/deployment id —
   matching the production executor's scope, so a dry-run suspension is resumable in a later
   instantiation. A suspend/resume model whose root has no name is REJECTED at instantiation
   with a teaching message (a silent ephemeral fallback would break the resume mechanism
   invisibly); a nameless draft without suspension keeps a unique playground handle. The
   production executor lane (`POST /api/graph/{graph-id}`) was never affected.

---
## Version 4.11.6, 8/10/2026

### Changed

1. **BREAKING: the suspend/resume state-store contract is scoped by graph + cid.** The
   persistence envelope gains a `graph` field (`{cid, graph, node, ttl, model, seen,
   run}`), the retrieve body becomes `{cid, graph}`, and the Redis store keys records
   `graph:{graph_id}:{cid}` (formerly `graph:state:{cid}`) — so the same business
   correlation ID suspends independently in each domain's graph and in each subgraph, and
   a resume only ever sees records written by its own graph. **Upgrade note:** records
   persisted under the old key are not visible after the upgrade — a resume behaves as a
   fresh transaction (the same observable behavior as an expired record). Let suspended
   workflows complete before upgrading, or accept the fresh start; custom store
   implementations must adopt the `graph` field (the shipped stores reject a request
   without it). (ADR-0012)

### Added

1. **Generic exception context for `exception=` handlers — one handler can serve every
   node.** When a failed node routes to its exception handler, the engine now stages
   `error.source` (the failing node's alias), `error.code`, `error.message`, and
   `error.stack` (when the failure carries one — this engine has no native stack-trace
   transport, so the key appears on cross-engine records only) in the state machine —
   the same `error.code/message/stack` vocabulary as Event Script's flow exception
   handlers, plus `source` — so one island-anchored handler node serves the whole graph
   without naming any failing node in its data mapping. `graph.api.fetcher`,
   `graph.task` (including `task=async.http.request`), `graph.extension` and the
   suspend/resume store calls all route through the same staging. The per-node record
   (`{node}.status`/`{node}.error`) is unchanged, so existing handlers keep working.
   The `error` namespace is inspectable in a dry-run session via `inspect error` — the
   node alias `error` has always been reserved by the graph model. The context also
   **reports recovery**: when the failing `error.source` is later retried successfully,
   `error.code` becomes 200 with the source kept and the failure details removed (the
   source match keeps parallel branches safe) — empty means nothing failed,
   `{source, code: 200}` means recovered, a full context means an outstanding failure.
   (ADR-0013)

2. **The orchestrator pattern: a parent graph delegates independently resumable subgraph
   paths.** `graph.extension` now stamps the caller's business correlation ID
   (`model.cid`) on the delegated call — both graph and `flow://` targets — exactly
   as an Event Script sub-flow launch already did. A delegated subgraph that suspends
   persists its record under the shared business correlation ID scoped by its own graph
   ID, so re-invoking the parent (or the subgraph directly) with the same correlation ID
   resumes it. Documented in the workflow-suspension guide with the reference model pair
   `unit-test-orchestrator` / `unit-test-sub-suspend`. (ADR-0012)

3. **Dynamic variables now resolve in every statement command — completing the generic
   error handler.** `NEXT:` and `THEN:`/`ELSE:` jump targets, `RESET:` list entries and
   `DELAY:` values in `graph.math` statements resolve `{namespace.key}` references at
   execution time, so a generic handler can retry *whichever node routed to it*:
   `RESET: {error.source}, error-handler` + `NEXT: {error.source}` (and pace with a
   computed `DELAY: {model.backoff}`). Previously only `MAPPING`/`COMPUTE` expressions and
   `IF` conditions substituted. An unresolved variable renders `null`: a `RESET:` entry is
   a safe no-op, a `DELAY:` is skipped, and a jump target fails the run loudly.
   tutorial-12's error-handler and clear-exception nodes now teach the generic idiom.

---
## Version 4.11.5, 8/9/2026

### Added

1. **The async HTTP client sends a default `Accept: */*` when the caller gives none**
   (maintainer ruling — best practice and Java parity: the Java engine's reactor-netty
   client does this implicitly). The REST edge negotiates the response content-type from
   the Accept header, so without the default the same request decoded JSON on the Java
   engine and returned raw bytes here. An explicit accept is never overridden; pinned by
   a wire-echo test for both cases.

### Fixed

1. **`graph.task` input mapping now supports `model.{key}` staging targets, restoring Event
   Script parity for dynamic variables** (lock-step mirror of the Java reference engine's
   PR #267). An `input[]` entry whose RHS starts with `model.` stages a variable in the
   graph's state machine — instead of silently landing in the request body under a literal
   `model` key — so a later entry can reference it as a dynamic variable, e.g.
   `input.body.person_id -> model.person_id` followed by
   `text(/api/mdm/profile/{model.person_id}) -> url`. This matches the `graph.api.fetcher`
   and `graph.extension` input mappings, which already supported it. Engine-managed model
   metadata remains immutable: the CompileGraph gate and the playground pre-run check reject
   a reserved target at validation time, and the new runtime path calls the same shared
   guard.

### Changed

1. **The suspend/resume documentation now teaches two suspension patterns — the checkpoint
   node and the decision node — named after the node that pauses.** The workflow-suspension
   guide opens with the two situations the feature serves — waiting for another system (a
   long batch job that calls back on completion, fully automatic) and waiting for a person
   (an approval, missing information requested by email) — and describes each pattern in
   plain language with a small diagram: a checkpoint does its work and pauses (never
   re-executed on resume; a decision may sit in front of it when the pause is conditional),
   while a decision chooses — continue, branch, or pause — and re-decides against the new
   input on every resume. The former *edge mode* / *jump mode* names remain in the ADRs and
   are noted once as engineering aliases. tutorial-14 help, the `graph.suspend` skill help
   and the AI grammar (`minigraph-commands.json`) tell the same story; behavior is
   unchanged.

2. **tutorial-13 now invokes the platform's AsyncHttpClient (`async.http.request`) instead of
   a throwaway demo function.** The `graph.task` tutorial becomes a worked example of an HTTP
   client by configuration: the input mapping stages `model.person_id` from the request body,
   resolves it as a dynamic variable inside the `url`, uses `${rest.server.port:8080}`
   environment/config substitution in the `host` — resolved when the model is loaded (at
   deployment compile and at `instantiate graph` for a dry-run) while the authored and
   exported model keeps the placeholder — and sets the HTTP timeout explicitly with
   `text(5000) -> headers.x-ttl` (milliseconds): the graph's ttl bounds only the event call
   to the function, so the `X-TTL` request header is the sanctioned way to give the HTTP
   operation its own budget, and it propagates the deadline on the wire. The tutorial also
   declares `headers.accept` explicitly as best practice — the probe that surfaced the
   client-default divergence resolved by the new default Accept above. The `v1.hello.task`
   demo mock is removed; the tutorial help, `graph.task` skill help, skills reference, the
   AI grammar (`minigraph-commands.json`) and the HTTP-client guide are updated to teach the
   staging, substitution and X-TTL idioms.

---
## Version 4.11.4, 8/7/2026

> Versions 4.11.2 and 4.11.3 were Java-only releases (the Kafka client/dependency
> surface this port does not carry); this port's version tracks the Java line.

### Changed

1. **Suspension is a destination: edge-mode checkpoints and jump-mode decisions replace the
   `suspend=true` property (ADR-0011; mirrors the Java reference engine's ADR-0012 in
   lock-step).** A suspension point is now declared by **how a node reaches the reserved
   `suspend` node**, discriminated purely by graph shape. **Edge mode** — a working node with a
   drawn edge to `suspend` redirects there when its skill completes; the edge is the
   declaration, a continuation edge is mandatory (compiler-enforced, shape-only — no statement
   inspection), and a resumed run continues along it without re-executing the node: byte-for-
   byte the prior suspensible behavior, so **every valid earlier model deploys and behaves
   identically unmodified** (the prior gate already required the checkpoint edge). **Jump
   mode** — a `graph.math` decision returns `suspend` from its IF-THEN-ELSE and is
   **re-executed against the new request input on every resume**, so it re-decides each time:
   "keep waiting on an invalid decision" is now one jump with no auxiliary wait nodes and no
   `RESET` bookkeeping (this replaces the wait-loop mechanics described in the entry below;
   tutorial-14 is remodeled accordingly and its `await-decision` node is gone). The retired
   `suspend=true` property is accepted and **ignored** for one deprecation window with a
   compiler WARN. New compiler rules teach the grammar: a routing-skill node must not draw an
   edge to `suspend` (a decision jumps instead), and the `suspend` node cannot be an exception
   handler (`exception=suspend` rejected). A jump-only `suspend` node is anchored behind an
   island (`root → island → suspend`) to satisfy the no-orphan rule — an island's outgoing
   edges are never traversed. Also fixes a latent divergence: the documentation always said a
   plain edge into `suspend` is a suspension point, but the walker previously fanned out
   (checkpoint and continuation in parallel); the walker now honors the documented contract.
   The persisted record contract and the store put/get contract are unchanged — records
   written by earlier releases resume correctly. The graph model, gate rules, teaching errors
   and AI-catalog suspend entries are identical to the Java engine's; covered by engine tests
   for both modes, the deprecation-compat shapes, the new gate rules and a jump-mode wait loop
   across consecutive suspensions.

2. **tutorial-14's manager approval step is now a real decision with three outcomes** (mirrored
   from the Java reference engine, same-day). The purchase workflow's store manager can approve —
   the graph suspends for the delivery department as before — or **reject with a reason**: a
   `graph.math` decision at the manager's resumption point routes an explicit rejection to a
   terminal node that reports the reason together with the original order, and the workflow ends
   (the record was consumed on resume, so a later request under the same correlation ID is a
   fresh 404). **Anything else — a missing or unrecognized decision — re-suspends** through a
   wait node whose continuation loops back to the decision, so an invalid request (or a replay
   against a leftover record) can never end a long-running workflow by accident; the loop uses
   `RESET` to clear both loop nodes' seen marks on every pass, since seen marks survive
   suspension and a seen node never re-executes. The graph model is byte-identical to the Java
   engine's; the end-to-end suite covers all three outcomes including loop stability across two
   suspensions; the tutorial help and the workflow-suspension guide walk every path. The
   decide-before-you-suspend rule, the suspensible node's capability envelope, and the wait-loop
   RESET pattern are stated everywhere an author learns the grammar — the guide's design rules,
   the tutorial help, the AI grammar (`minigraph-commands.json` and the `graph.suspend` skill
   help) — and the validator/runtime error for `suspend=true` on a routing skill now explains
   the why and the fix instead of only the restriction (same wording as the Java engine).

---
## Version 4.11.1, 8/1/2026

### Added

1. **Task-level TTL override for catchable sub-flow timeouts.** A new optional `ttl` on
   a sub-flow task (`process: 'flow://...'`, duration syntax, must be less than
   `flow.ttl`, compile-validated with whole-flow rejection) overrides the default TTL
   propagation at the invocation site: a SHORTER child deadline makes the sub-flow time
   out FIRST, so its 408 is catchable by the task-level or flow-level exception handler —
   enabling budgeted retries within the parent's remaining budget. A runtime WARN flags a
   task ttl (plus any delay) that is not less than the effective flow ttl. Lock-step twin
   of the Java v4.11.1 feature.

### Fixed

1. **The `delay` task parameter now defers a sub-flow launch (previously a silent
   no-op).** `delay` was accepted with full validation on a `flow://` task but discarded
   at dispatch — the sub-flow always launched immediately. It now defers the launch
   exactly as it defers a function task; the child's TTL timer starts on delivery, and a
   pending deferred dispatch (sub-flow or function) is cancelled at flow teardown so it
   cannot fire after the flow has ended. *Migration note: a flow that carried a
   (hitherto ignored) `delay` on a sub-flow task will now actually delay.*

2. **Graph state store works on Redis servers older than 6.2 (field report).** The
   suspend/resume Redis store consumed records with `GETDEL`, a Redis 6.2+ command —
   unavailable on older managed enterprise servers and on the community Windows binary
   (5.0.14) bundled by the Java repo's `redis-standalone` helper, where a resume failed
   with `ERR unknown command GETDEL`. The consume strategy is now **version-aware**: the
   store reads the server version from `INFO server` once per connection (stated in the
   startup log) and uses native `GETDEL` on 6.2+ or an equally atomic `MULTI/EXEC`
   `GET`+`DEL` transaction on older servers — the at-most-once resume guarantee holds on
   both paths, and an undetectable version selects the transactional fallback, which
   works everywhere. Lock-step twin of the Java engine's v4.11.1 fix.

---
## Version 4.11.0, 7/30/2026

### Added

1. **`ManagedCache`** — the Java `org.platformlambda.core.util.ManagedCache` ported
   (`platform_core::ManagedCache` / `CacheValue`; design record
   `draft-design-specs/managed-cache-port.md`, maintainer-gated): a named, self-expiring
   (expire-after-write, 1 s floor), size-bounded (default 2000) in-memory cache with a
   process-wide registry and a lifecycle-wired 10-minute housekeeper. Engine: moka
   (Caffeine's Rust lineage), wrapped as an internal detail and built with
   **deterministic LRU eviction** (`EvictionPolicy::lru`, maintainer ruling) — a
   documented divergence from Java Caffeine's approximate W-TinyLFU (which also carries
   deliberate HashDoS randomness; a refactoring note was handed to the Java team).
   Java's `SimpleCache` is deliberately NOT ported: one cache type — any Java
   `SimpleCache` site maps onto a `ManagedCache` instance.
2. **`/health` per-dependency info cache** (Java parity, previously deferred): the
   `type=info` lookup is now cached 5 s per dependency (`health.info`, map bodies only —
   Java `isServiceUnhealthy` semantics); `type=health` still runs on every probe and the
   `/health` result itself is never cached.

3. **Workflow suspension for the Active Knowledge Graph (suspend/resume), in lock-step
   with the Java engine.** A graph run can suspend at a human checkpoint — approval,
   intervention, inbox notification — and resume later with the same business
   correlation ID, without re-executing completed steps. A long-running business process
   becomes a sequence of short runs; nothing stays in memory between them.
   - New skills **`graph.suspend`** / **`graph.resume`** (supersets of `graph.task`: the
     `task` property names a pluggable state-store function; envelope assembly and
     restoration are fully encapsulated — no node data mapping). The node alias
     **`suspend`** is reserved (the `root`/`end` pattern — traversal jumps to it by
     name); a skilled node marked with the new reserved property **`suspend=true`**
     routes there after executing. `graph.resume` records the run condition in
     **`model.run`** (`resume` | `fresh`) so the graph's own logic decides how a
     fresh-or-expired request is handled — the engine deliberately does not distinguish
     absent from expired. `model.run` joins the read-only flow-metadata family
     (`model.cid`/`instance`/`flow`/`ttl`/`trace`): the flow compiler and the runtime
     dynamic-target guard reject any data mapping that overwrites it. The suspend node's
     **`ttl`** is mandatory with no default (duration syntax, e.g. `2d`).
   - Traversal bookkeeping is persisted and restored, so a `graph.join` after resume
     still sees branches completed before suspension. Reserved model keys never persist
     — nor restore: a forged store record cannot overwrite the current run's identity.
   - New optional extension crate **`extensions/minigraph-state-redis`**:
     `v1.redis.persist.model` (SETEX, native expiry) and `v1.redis.retrieve.model`
     (atomic GETDEL consume, Redis 6.2+) register automatically when an application
     links the crate (the minigraph-playground example app now does); lazy connection
     (`redis` crate `ConnectionManager` — the Lettuce analog), `redis.*` config keys
     shared with the Java sync-over-async family. Any composable function honoring the
     documented store contract can replace it.
   - New tutorial **`tutorial-14`** (a purchase workflow with THREE human checkpoints —
     order, approval, delivery release — as four short runs, copied verbatim from the
     Java engine) with an end-to-end test driving the real Redis client wire path —
     including input validation: a later-stage request without a suspended record is
     rejected with HTTP 404 (a null-safe presence check via `{var}` substitution inside
     a `text()` constant) — and every stage reply carries the `run` flag. The
     **Workflow Suspension** guide chapter (incl. the state-store contract),
     skills-reference entries, `help.md` + `help tutorial 14.md` Playground pages.
   - **Business correlation-id fidelity in graph telemetry and logs**: the graph walkers
     stamp the engine's business-cid tag from the graph's `model.cid` on every skill
     invocation (walkers are event interceptors, so PostOffice does not auto-propagate
     it), and the suspend/resume skills annotate their trace spans with `cid` — the
     application log context's `cid` on a traced store/skill line is always the business
     ID, never internal routing metadata.
   - **Declarative response status**: a graph can stage its HTTP status
     (e.g. `int(404) -> output.status`); `graph.executor` applies it to the graph's
     reply at completion.

### Changed

1. **CompileGraph is now the deployment gate for graph models (CompileFlows parity).**
   A deployed graph model is executable at `POST /api/graph/{graph-id}` only when it is
   listed in the graph manifest (`graph.model.automation`, e.g. `classpath:/graphs.yaml`)
   AND passes the CompileGraph quality gate at startup. A graph that fails the gate, or
   is not listed, answers **HTTP-404** as if the model does not exist — the lazy,
   per-request loading of deployed models is removed, so an unvalidated JSON file in the
   deployed folder can no longer be executed. This mirrors CompileFlows, where an invalid
   flow never becomes executable. The playground dry-run workspace
   (`location.graph.temp`) is a separate surface and is unaffected. Completing the
   CompileFlows symmetry, the manifest now carries the location of its own models:
   the optional **`location`** entry in `graphs.yaml` (default `classpath:/graph`)
   replaces the `location.graph.deployed` application property, exactly like the
   `location` entry in `flows.yaml` — the default preserves existing deployed-folder
   layouts, and a leftover `location.graph.deployed` property logs an obsolete-key
   warning at startup.
   With the gate mandatory, the graph executor no longer re-validates gate-guaranteed
   rules per request (root/end existence, the suspend-node contract) — data-driven
   runtime guards (store-record contents, dynamic jump targets, loop detection) remain.
   The two lanes are now explicit: production = models → CompileGraph → deployed graphs
   → graph executor; dry-run = drafts in the temp workspace → UI CLI validation at node
   create/update → graph traveler with full runtime validation. The gate's whole-graph
   rules are modularized (`model_validator`) and reused by the playground's `run`
   command as a pre-run quality check: draft authoring still allows partial models,
   but the moment the author asks to run, the suspend/resume contract must hold —
   a violation reports `Unable to run - <reason>` before traversal starts.
   **Migration:** applications that relied on lazy loading must set
   `graph.model.automation` and list their deployed graph IDs in the manifest — the
   shipped example already does; set the manifest's `location` only if your deployed
   folder is not `classpath:/graph`.

### Fixed

1. **WS duplicate-command suppression window is now ANCHORED like Java's** (knowledge
   graph): the previous stand-in re-put on every duplicate — a sliding window under
   which a continuous duplicate stream never let a command through; migrated to the Java
   `last.ws.message` 1 s `ManagedCache` (no re-put on duplicate, one command per ~1 s,
   Java's `Duplicated message` debug log — emitted once, at the comparison, like Java),
   and the dedup memory is now bounded and self-expiring (entries previously survived
   session close forever).
2. **`/info` `up_time` renders exactly like Java's `Utility.elapsedTime`**: zero
   components are omitted ("2 minutes", not "2 minutes 0 seconds"), Java's strict
   boundary quirks are kept (exactly 1 minute → "60 seconds"), and a sub-second value
   renders "N ms". The same shared formatter renders the `ManagedCache` create log, so
   that new Java-parity log line is exact from day one.

---
## Version 4.10.6, 7/26/2026

Feature release. Version number re-aligned with the Java repo's 4.10.6 (whose contents —
a Sonar-remediation patch — differ by design). Two arcs: the **annotation→macro
consistency P2 leftovers already on main** (yaml.preload.override, the
registration-metadata contract with golden conformance vectors, Unicode-scalar string
plugins) and the **typed-AsyncHttpRequest arc** (typed HTTP functions with no engine
special case, the single-source request dataset, pretty-printed JSON responses, the
/info/routes actuator with ops-tunable worker instances) — merged as PR #183 after six
review rounds on one commit.

### Added

1. **The engine dogfoods its extension points (annotation→macro consistency, in lock-step
   with the Java reference).** All 46 built-in mapping plugins are now `#[simple_plugin]`
   declarations and both built-in fetch features are `#[fetch_feature]` declarations —
   discovered through the same link-time inventory as user code, exactly like Java's 47
   `@SimplePlugin` and 2 `@FetchFeature` classes. The hard-wired
   `builtin_registrations()` / `register_builtins()` seedings are gone, and the loaders
   assert the registered counts at startup so a linker-elision regression fails the boot
   loudly. Behavior is identical: same names, same bodies, same error messages (the
   existing suites prove it). `#[simple_plugin]` now accepts the positional string form
   (`#[simple_plugin("getFirst")]`), mirroring `#[fetch_feature]`'s grammar — the string
   is the registered name, `name = "..."` remains an equivalent alias, and omitting both
   keeps the camelCase-of-fn-name derivation.
2. **Marker stacking is order-insensitive, matching Java annotation semantics.**
   `#[zero_tracing]` and `#[event_interceptor]` are now real attribute macros using the
   `#[optional_service]` self-reattachment pattern: written above or below `#[preload]`,
   the behavior is identical (previously they were consumed only when written below — an
   order requirement Java does not have). The inline-args form
   (`#[preload(..., zero_tracing, interceptor)]`) is unchanged; a marker with no primary
   attribute on the item is a compile error with a helpful message.
3. **Compile-fail guards for the macro surfaces** (`tests/ui`, trybuild): eleven fixtures
   across the three runtime crates pin every deliberate macro compile error — unknown
   parameters, missing required names/routes, empty route segments and conditions, and
   markers with no primary attribute — so error messages are part of the tested contract.
4. **`#[fetch_feature]` accepts a stacked `#[optional_service("condition")]` marker**
   (Java `@OptionalService` parity, same grammar as on the platform macros): a declared
   feature loads only when the configuration condition holds, logged as
   `Skip optional FetchFeature - {name}` otherwise. `#[simple_plugin]` deliberately takes
   no such marker — plugins are Event Script capabilities (flow vocabulary), never
   conditionally on/off.

5. **`yaml.preload.override` is ported (P2 of the annotation→macro consistency arc, D4).**
   The Java operational surface with identical semantics: config files named by the key
   rename, fan out, or re-tune the `instances` of any `#[preload]` route at deploy time
   without recompiling — `original` / `routes` / optional `instances` / optional
   `keep-original`, comma-separated locations with missing files logged and skipped,
   multi-file merge (route-set union; the first file to set `instances` wins), applied at
   boot between inventory collection and registration (after `env_instances` resolution,
   Java's order). An override entry matches when ANY of a function's declared
   comma-separated routes appears as an `original`, and the declared list is replaced by
   the override's sorted route set. Seven-scenario regression suite mirrors Java's
   `PreloadOverrideTest`.
6. **The registration-metadata contract, with golden conformance vectors (P2/D5).** The
   cross-language contract behind `#[preload]` and its family is now a spec page
   (`docs/guides/registration-metadata-contract.md`, adapted from the Java reference) with
   **golden vectors shared verbatim** between repositories
   (`registration-vectors/{core,plugin,feature}.json`, byte-identical to the Java copies)
   and three conformance suites that declare the same fixture set through the Rust macro
   carrier and assert declared metadata + boot-resolved registration against the golden
   entries — including env-instances resolution, marker order-freedom, name derivation
   (`fn vector_derived` and Java's `class VectorDerived` register the same
   "vectorDerived") and optional-service gating. ADR-0008 records the decision (the twin
   of the Java ledger's ADR-0009).

7. **Typed `AsyncHttpRequest` functions** (field gap report — the Rust port could not type
   a function's input as `AsyncHttpRequest`): the request model now implements
   `Serialize` / `Deserialize` as thin delegates onto its own map-shape builder/parser,
   so `#[preload(..., typed)]` + `TypedFunction<AsyncHttpRequest, O>` flows through the
   ordinary typed adapter with no engine special case (Java, by contrast, special-cases
   the class inside `WorkerHandler.getMapBody`) — the template rule for Python/Node
   ports: a request class constructible from the request map makes typed signatures just
   work. `from_value` now parses the full SERVER-side dataset (`ip`, `https`, `timeout`,
   raw `query`) with round-trip integrity, and the accessor surface reaches Java parity
   (`path_parameter`, `query_parameter`/`query_parameters`, `cookie`, `session_info`,
   `remote_ip`, `is_secure`, `query_string`, `body_as` — with full fluent-builder
   symmetry: `set_remote_ip`, `set_secure`, `set_query_string`, `set_cookie`,
   `set_session_info`, `set_query_parameter_values`, `set_route_timeout_seconds`). The
   REST automation server now constructs the request dataset THROUGH the struct at both
   assembly sites (the main dispatch and the static-content filter), so the wire shape
   has exactly one definition — `AsyncHttpRequest::to_value()` — and server↔struct drift
   is impossible by construction. The hello-world `greeting.api` is rewritten in the
   typed form as the living example.

8. **The `/info/routes` actuator is ported** (`routes.actuator.service`, a default
   rest.yaml endpoint like its siblings): the app block plus the local routing table
   split by visibility — `routing.public` / `routing.private`, route → instance count,
   sorted for deterministic output. Java's optional `journal` / `route_substitution` /
   mesh `network` blocks are omitted when empty, and those subsystems do not exist in
   this port, so the response is `{app, routing}`. Only `/info/lib` remains deferred
   (a Rust binary has no runtime dependency manifest). The endpoint's first payoff: the
   actuator family now runs 5 workers each (rule of thumb) with ONE ops knob —
   `worker.instances.actuator.services`, the same key as the Java engine — and the
   hello-world demo sizes its I/O-shaped fixtures accordingly (`event.api.auth` 30 with
   `worker.instances.event.api.auth` — a real deployment verifies bearer tokens against
   an OAuth2 authority; `http.request.filter` 20 with
   `worker.instances.http.request.filter`), so operations teams can fine-tune in QA/Perf
   before promoting to production.

### Fixed

1. **One conflict policy across every registry** (matching the Java engine's actual
   `Platform.register` behavior): explicit registration wins over declarative, and a
   duplicate name warns + last-wins — simple plugins
   (`Reloading SimplePlugin {name} - please check duplicated plugin name`, including a
   user plugin shadowing a built-in), fetch features
   (`Reloading FetchFeature {name} - please check duplicated feature name`, previously
   first-wins on the declarative path), and websocket services (previously silent
   replace). Preload routes already warned + reloaded.
2. **Two stale doc claims corrected**: `#[preload]` DOES accept a comma-separated route
   list (aliases are compile-validated and used in production), and the public/private
   function distinction IS ported (private by default; a private function is not
   reachable through `/api/event`).

### Changed

1. **JSON response bodies render pretty-printed** (presentation parity with the Java
   engine, whose `async.http.response` writes through SimpleMapper's default —
   pretty-printing — mapper): one shared render rule for every JSON response the REST
   automation server writes, function responses and the `/info` / `/health` / `/env`
   actuators alike (2-space indentation; the HTML `<pre>` shell wraps the same pretty
   text). The Event-over-HTTP `/api/event` path is unaffected — it responds with a
   MsgPack envelope, not rendered JSON.
2. **The `length` and `substring` string plugins use Unicode scalar values** (maintainer
   ruling, superseding the earlier UTF-16 retrofit): indexes and counts address whole
   characters (code points) — modern ports use Unicode-native semantics, and Java's
   UTF-16 code units are a JVM legacy that must not propagate to future Python/Node/Go
   ports. Identical for English/Chinese/BMP text (`f:length` of `你好` is 2 in both
   engines, never the UTF-8 byte count 6); emoji and other supplementary-plane
   characters count 1 here, 2 in Java. This also retires the retrofit's
   surrogate-split micro-divergence: with scalar indexing there is no lossy case at all
   (Rust strings cannot hold unpaired surrogates, so exact Java parity was structurally
   impossible). Out-of-bounds semantics and error messages unchanged.

---
## Version 4.10.5, 7/24/2026

Security patch in lock-step with the Java engine's v4.10.5.

### Security

1. **Playground webapp migrated to react-router 8.3.0
   ([dependabot #16](https://github.com/Accenture/mercury/security/dependabot/16)).**
   Remediates the React Router **RSC Mode CSRF Bypass** advisory (follow-up to
   CVE-2026-22030; affected `>= 7.12.0, < 8.3.0`). The webapp depended on
   `react-router-dom` ^7.18.1, which ends at 7.18.1 and pins the vulnerable
   `react-router` exactly — v8 consolidated everything into the single `react-router`
   package, so the migration swaps the dependency and updates the import specifiers in
   the four source files that referenced `react-router-dom`. Validation: `npm audit`
   clean (0 vulnerabilities), all 124 webapp tests pass, and the served bundle in
   `crates/knowledge-graph/resources/public` was rebuilt and redeployed via
   `npm run release`.

---
## Version 4.10.4, 7/24/2026

Patch release in lock-step with the Java engine's v4.10.4. Two arcs, one drive: the
**configurable traceparent carrier** (standards-first — the optional
`http.traceparent.header` name exists for backward compatibility with legacy systems
only, and the standard `traceparent` always wins inbound) and the **interop hygiene
round** (clean delivered envelope view, wire alignment of the outbound `/api/event`
request, x-ttl ingress parity), validated end to end by the `ce_traceparent` four-way
interop drive with **all eight echoes identical**
([test report](docs/test-reports/event-over-http-interop.md)).

### Fixed

1. **The delivered envelope view is scrubbed of engine metadata (interop hygiene round).**
   The pre-release `ce_traceparent` interop drive's four-combination matrix (see
   `docs/test-reports/event-over-http-interop.md`) found that a peer-transported or
   edge-merged `my_*` / `x-event-api` header could surface in a function's input
   **envelope** header view (the injected input copy was already clean). The worker now
   scrubs the five engine keys from the delivered envelope for non-interceptor functions —
   whatever a peer transported can never masquerade as application data — while the legacy
   `my_correlation_id` compat carrier remains honored into the injected view before the
   scrub, and event interceptors keep raw transport fidelity. Two regressions added
   (entry-side twins of the exit sanitization), mirrored from the Java reference.
2. **The programmatic Event-over-HTTP demo no longer copies its injected metadata onto the
   outgoing event.** The hello-flow `EventOverHttpRpc` task forwards business headers only —
   the injected `my_*` view describes the local function's own context and is never
   transported.
3. **Wire hygiene of the outbound `/api/event` request, aligned to the Java reference.**
   The engine's trace stamps (`x-trace-id`, `traceparent`, a custom
   `http.traceparent.header` name) now use insert semantics — one value each on the wire,
   never duplicated with the transport leg's own copies; the HTTP-level correlation-id
   header is no longer stamped on the engine's Event-over-HTTP transport leg (the business
   cid rides inside the envelope on the `my_cid` tag, exactly like Java); the request
   carries `accept: */*` and `x-small-payload-as-bytes: true` (Java's header set); and
   REST automation announces the resolved correlation-id / trace-id / traceparent header
   names at startup with the Java engine's wording.
4. **The endpoint timeout rides the request dataset as the `x-ttl` header (Java parity).**
   Java's `AsyncHttpRequest.setTimeoutSeconds` stores the REST endpoint timeout AS the
   `x-ttl` header (milliseconds), so a flow's `input.header` view naturally carries the
   key; the Rust ingress modeled the timeout outside the header map, making the two
   engines' echoed header sets differ. REST automation now stamps the endpoint timeout
   under `x-ttl` on the request dataset — a caller-sent value wins (Java copies inbound
   headers after the stamp), which is exactly how the Event-over-HTTP client's own TTL
   rides through the `/api/event` endpoint.

### Added

1. **Configurable traceparent header name (field request).** A new header-name key completes
   the observability impedance-matching surface: `http.traceparent.header` (default
   `traceparent`), plus a per-entry `traceparent.header` override in a rest.yaml endpoint.
   An escape hatch for an intermediary (e.g. an API-gateway header allow-list) that strips
   the standard W3C header: outbound calls (async HTTP client and Event-over-HTTP) stamp the
   same W3C value under **both** names, and inbound resolution (REST automation) honors the
   **standard `traceparent` first** — the custom name is read only when the standard header
   is absent, because a well-formed standard traceparent means the caller already speaks
   W3C/OTel and a residual proprietary header is safely ignored. Unlike the trace-id
   conflation workaround, the
   full W3C context (trace-id, parent span-id, flags) crosses the intermediary, so
   cross-application **span parenting** survives. Default behavior unchanged (`traceparent`).
   **The standard W3C/OpenTelemetry `traceparent` remains the project's position** — the
   optional key is for backward compatibility with legacy systems only, and departure from
   the standard is discouraged (a renamed carrier is invisible to OTel-compliant tooling);
   treat a custom name as a temporary bridge and plan the migration back to the standard
   header. Mirrors the Java engine's feature of
   the same name in lock-step (identical config keys and precedence; the Java engine's
   `kafka.traceparent.header` / `secondary.kafka.traceparent.header` twins have no Rust
   surface — the Kafka service mesh is not ported).

---
## Version 4.10.3, 7/23/2026

Patch release for **field deployment**, in lock-step with the Java engine's v4.10.3 —
releases are immutable, so the post-4.10.2 fixes roll up into a new patch. No engine
behavior changes: demo hygiene and refreshed playground webapp dependencies.

### Changed

1. **The demo echo displays the clean envelope-header view
   ([#175](https://github.com/Accenture/mercury/pull/175)).** The hello-world echo now
   reflects the function's ENVELOPE headers (the transported view) rather than the
   injected input copy — making the demo a live proof that the reserved `my_*` metadata
   never rides the wire: the injected keys are visible in the function (and documented),
   but the echoed transport view is clean. The hello-flow example adopts
   `log.format=json`, so a side-by-side java/rust demo run reads identically in both
   terminals (presentation parity down to the demo experience).
2. **Playground webapp dependencies refreshed from npm
   ([#174](https://github.com/Accenture/mercury/pull/174)).** Fresh resolution of the
   knowledge-graph Playground webapp lockfile within the declared semver ranges
   (including the dependabot react-router advisory bump,
   [#173](https://github.com/Accenture/mercury/pull/173)): `npm audit` clean, package
   registry and integrity checksums verified. Webapp-only — no Rust crate dependency
   changes.

---
## Version 4.10.2, 7/23/2026

Patch release: **the metadata contract, hardened in lock-step with the Java engine**. A
composable function has exactly three inputs — headers, body and instance; the headers
are a **copy** of the envelope headers with read-only metadata **injected by the worker
at entry and sanitized at exit** — metadata is never transported in the event itself.
The business correlation-id rides an engine-managed envelope tag (`my_cid`) and is echoed
on every HTTP response, and the RPC reply path is aligned with the Java design: a
**single reserved `temporary.inbox` route** keyed by correlation id — the `inbox.*`
namespace belongs to applications — registered with deterministic essential-service
sequencing, with the mesh-era `route@origin` syntax never generated. Re-verified live in
all four direction combinations at an **empty trace-signature diff** — the full battery
(functionality, correlation echo, injected-metadata parity, authentication, signature) is
recorded in the [Interop Test Report](docs/test-reports/event-over-http-interop.md).
The release also mirrors the team-contributed Event Script **collection plugins**
(`isEmpty`, `getFirst`, `getLast` — flows are engine-portable, so plugins must exist on
both engines). Metadata/reply-path changes in PR
[#171](https://github.com/Accenture/mercury/pull/171).

### Added

1. **The HTTP response echoes the business correlation-id
   ([#171](https://github.com/Accenture/mercury/pull/171)).** REST automation returns the
   request's correlation-id (inbound or edge-generated) on the response under the
   configured header name (default `X-Correlation-Id`), so an edge caller can correlate
   without parsing the body. A response header of the same name set by the function takes
   precedence. The edge also stamps the resolved value onto the request dataset headers,
   so the function, the flow engine (`model.cid`) and the response all see the SAME id.

2. **Collection plugins for Event Script: `isEmpty`, `getFirst`, `getLast`.** Contributed
   to the Java engine in mercury-composable
   [PR #220](https://github.com/Accenture/mercury-composable/pull/220) and mirrored here
   for flow portability — Event Script flows are engine-portable YAML, so
   `f:isEmpty(...)` behaves identically on both engines, including error text (which
   reads the same in aggregated logs). `isEmpty`: a single Collection/Map/String/array —
   true when it has no elements (use `isNull`/`notNull` for null checks; null or an
   unsupported type is an error). `getFirst`/`getLast`: a single non-empty List — its
   first/last element.

3. **The `inbox.*` route namespace belongs to applications
   ([#171](https://github.com/Accenture/mercury/pull/171)).** RPC replies now resolve
   through the ONE reserved reply-listener route, `temporary.inbox` (Java `TemporaryInbox`
   parity: private, zero-tracing, 500 instances, registered by the essential-service step
   at the highest startup priority and present on every platform from construction), keyed
   by correlation id — no per-request pseudo-route and no reserved prefix. A workflow
   application is free to register routes like `inbox.approval` (a human-operator staging
   area); they are reachable and traced like any user function. The worker's RPC-served
   detection now uses the reserved `rpc` envelope tag (Java `EventEmitter.RPC`) instead of
   a reply-address prefix. Per Eric's ruling, the legacy `route@origin` addressing syntax
   (meaningful only under the Kafka service mesh) is never generated; an inbound `@origin`
   suffix is parsed away.

### Fixed

1. **Protected metadata is never transported in the event
   ([#171](https://github.com/Accenture/mercury/pull/171)).** The business correlation-id
   now rides an engine-managed envelope tag (`tags` wire field — wire-compatible with the
   Java engine) instead of a `my_correlation_id` envelope header, and the worker injects
   the `my_*` read-only keys (`my_route`, `my_trace_id`, `my_trace_path`,
   `my_correlation_id`) into the function's input header copy at delivery — this port now
   injects the same four keys as the Java engine, so the echo demos are replicas. At exit
   the worker sanitizes a returned envelope's headers symmetrically: the `my_*` keys and
   the engine-internal `x-event-api` relay guard never leave a function as response
   headers, and neither reaches a function's view on the way in (tags are engine-visible
   only). A callee still honors the legacy header from a pre-4.10.2 peer (injected, then
   stripped), but no longer sends it — business-cid continuity in mixed fleets requires
   both sides on this version, the same upgrade-together posture as the wire format.

---
## Version 4.10.1, 7/23/2026

Patch release: **telemetry presentation parity with the Java reference engine**. Field
installations stay polyglot — DevSecOps teams aggregate both engines' telemetry and logs
in one place — so the trace-record topology and log presentation of this port must be an
**exact structural replica** of the Java engine's. After this release they are: the
normalized-signature diff is **empty in all four direction combinations** (java→java,
rust→rust, java→rust, rust→java; both calling patterns, incl. authentication). The
`/api/event` edge is a visible span aligned with the Java reference, the application log
context appears only on lines with a real request trace, the declarative demo endpoint is
renamed for symmetry, the new `event.api.auth` demo shows endpoint protection with
session-info forwarding, and the full interop story — evidence, defects, fixes, and the
learnings kept as a playbook for future language ports — is deposited in this repo's docs
as the [Interop Test Report](docs/test-reports/event-over-http-interop.md). All changes
in PR [#169](https://github.com/Accenture/mercury/pull/169).

### Added

1. **Event-over-HTTP authentication demo
   ([#169](https://github.com/Accenture/mercury/pull/169)).** The hello-world example overrides the default
   `/api/event` endpoint with a demo authentication service (`event.api.auth`) that
   validates the caller's `authorization` header against a shared secret resolved from
   the environment (`demo.peer.token: ${DEMO_PEER_TOKEN:demo}` on both peers — no
   hard-coded credential). The hello-flow example presents the token declaratively (a
   `headers` block in `event-over-http.yaml`) and programmatically (the request API's
   security headers), and session info injected by the auth service rides to the target
   function as read-only headers — REST automation now forwards auth-verdict headers as
   the request's `session` map (Java parity). The echo also forwards to a new
   `hello.pojo` function so span propagation is visible in the trace (lambda-example
   parity).

### Changed

1. **The declarative demo endpoint is renamed for symmetry with its programmatic twin
   ([#169](https://github.com/Accenture/mercury/pull/169)):**
   `/api/event/http/demo` → `/api/event/http/declarative` and flow id
   `event-over-http-demo` → `event-over-http-declarative` in the hello-flow example.
2. **REST automation dispatches the endpoint service as a CALLBACK
   ([#169](https://github.com/Accenture/mercury/pull/169))** (Java `HttpRouter`
   parity): the event carries `reply_to = async.http.response` and its `cid` is the HTTP
   context id, while the business correlation-id rides the `my_correlation_id` envelope
   header (the worker's trace bracket prefers it, so `po.my_correlation_id()` is
   unchanged). The endpoint service's worker now self-records its span — the first leg
   of every trace is a real span record — and the response leg (`async.http.response`)
   is itself a visible function span parenting onto the replying function's span. The
   telemetry topology of a two-app Event-over-HTTP call is now an exact structural
   replica of the Java engine's — verified record-for-record against the Java reference
   signature (both patterns, incl. the deliberate cross-pattern asymmetry of the
   caller-side response leg).

### Fixed

1. **The application log context no longer leaks onto context-less lines
   ([#169](https://github.com/Accenture/mercury/pull/169)).** The
   `context` block appears ONLY on log lines emitted inside a traced function execution
   with a real request trace (Java parity: the log context registers per worker
   execution in lockstep with the trace bracket). Telemetry records and framework/system
   lines carry no context block at all — previously they carried a partial block with
   constants and a timestamp.
2. **Reserved `my_*` metadata is stripped from HTTP response headers
   ([#169](https://github.com/Accenture/mercury/pull/169))** (Java
   `copyResponseHeaders` protected-metadata parity): `my_route`, `my_trace_id`,
   `my_trace_path` and `my_correlation_id` never reach the wire.
3. **The Event-over-HTTP client returns a non-envelope response as-is
   ([#169](https://github.com/Accenture/mercury/pull/169))** (e.g. an
   authentication-layer 401 in the REST error shape) with its HTTP status, instead of
   failing with "Invalid event-over-http response" (Java `handleFutureResponse` parity).

---
## Version 4.10.0, 7/22/2026

Feature release: cross-language Event-over-HTTP interoperability with the canonical
[Java implementation](https://github.com/Accenture/mercury-composable) (its v4.10.0
shipped the same day — one version, two languages). The language-neutral wire format, the
`/api/event` service and client, declarative routing, a ready-to-run demo pair covering
both calling patterns, application log context on by default, and RPC span-lineage
telemetry. Validated by live bidirectional Java ⇄ Rust interop drives — see the
[Interop Test Report](https://accenture.github.io/mercury-composable/test-reports/event-over-http-interop/)
on the Java docs site.

### Added

1. **Language-neutral event envelope wire format
   ([#166](https://github.com/Accenture/mercury/pull/166)).** The envelope's MsgPack
   map with descriptive string keys is now a cross-language contract shared verbatim
   with the Java engine (normative spec: the Java repo's
   [Event Envelope Wire Format](https://accenture.github.io/mercury-composable/guides/event-envelope-wire-format/)
   reference), proven by golden conformance vectors kept byte-identical in both repos.
   Decoders treat an absent and a nil field alike and ignore unknown keys; the v1
   service accepts the **standard** format only — a legacy Java *compact* envelope
   (single-character keys) is rejected with a clear 400 (Java 4.10+ defaults to
   standard).
2. **Event over HTTP: the `/api/event` service + client
   ([#166](https://github.com/Accenture/mercury/pull/166)).** `POST /api/event` ships in
   the default `rest.yaml` (merged like the actuators — zero configuration): RPC and
   async dispatch with `x-ttl`/`x-async` semantics, 403 for private targets, in-band
   404/400/408, and trace propagation via `x-trace-id` + W3C `traceparent`. Preloaded
   functions are now **private by default** with the `is_private = false` opt-out (Java
   `@PreLoad` parity) and every engine internal is registered private — an application
   instance is a closed world unless a function is deliberately published. The
   `event_over_http` client posts a serialized envelope to a peer and returns the reply.
3. **Declarative Event over HTTP — `yaml.event.over.http`
   ([#166](https://github.com/Accenture/mercury/pull/166)).** Routes listed in
   `event-over-http.yaml` (with optional per-target security headers and `${...}`
   substitution) forward transparently: `po.request` returns the peer's reply,
   `po.send` with a `reply_to` runs the callback dance, a plain `po.send` is
   drop-n-forget with the 202 ack, and `send_later` honors the map. The `x-event-api`
   marker is the recursion guard — a forwarded event crosses the wire exactly once.
4. **Comma-separated route aliases in `#[preload]`
   ([#167](https://github.com/Accenture/mercury/pull/167))** — Java `@PreLoad` parity:
   `route = "hello.world, hello.declarative"` registers the same function object under
   every listed name with the same instance count and visibility. Empty segments are a
   compile error.
5. **Application log context is now on by default
   ([#167](https://github.com/Accenture/mercury/pull/167)).** platform-core ships a
   built-in `default-log-context.yaml` (embedded at compile time) so the structured JSON
   formats (`log.format=json` or `compact`) stamp the standard trace context (`cid`,
   `traceId`, `tracePath`, `spanId`, `parentSpanId`, `service`, `timestamp`) into every
   log line a traced function emits — no setup required. An application can replace the
   template with its own `app-log-context.yaml`, or opt out with the new
   `app.log.context=false` key. Applications already providing an `app-log-context.yaml`
   are unaffected. Plain-text logging (`log.format=text`, the default) is unaffected.
6. **RPC telemetry records — exactly one record per span
   ([#167](https://github.com/Accenture/mercury/pull/167)).** The caller now emits the
   `round_trip` trace record for each traced RPC response (Java `InboxBase.recordTrace`
   parity) while the worker suppresses its own record for an RPC-served execution whose
   reply reached the caller (Java `WorkerHandler.sendTracingInfo` gate) — so each span
   reports once, with full lineage: `parent_span_id` (the caller's span, unconditional)
   and `span_id` (the callee's span, adopted only from a **direct responder**; a relayed
   reply — e.g. a flow answering on behalf of the flow-adapter route — keeps the parent
   but omits the span, Java `spanIdFromResponder` parity). Callback-style invocations
   keep self-recording. The callee's trace annotations now ride the reply envelope (also
   on the Event-over-HTTP wire) and fold into the span's single record; the RPC reply
   itself carries the measured `round_trip` value. The programmatic `event_over_http`
   client stamps the calling function's trace context (incl. its span) onto the wire
   envelope, so remote functions parent onto the caller's span in both the declarative
   and the programmatic pattern.
7. **Event-over-HTTP demo endpoints in `hello-flow` — both patterns
   ([#167](https://github.com/Accenture/mercury/pull/167))** (the structural parallel of
   the Java composable-example, now on port **8100**): `/api/event/http/demo`
   (declarative — the flow's task is the foreign route `hello.declarative`, resolved
   through `event-over-http.yaml`) and `/api/event/http/programmatic` (the task passes
   the peer's `/api/event` URL directly to the request API). The `hello-world` echo
   registers the `hello.declarative` alias and is interchangeable with the Java
   lambda-example — same port 8085, same routes — so the demo doubles as a
   cross-language interop demo with zero configuration changes; see the walk-through in
   the [Event over HTTP](docs/guides/event-over-http.md) guide.

### Fixed

1. **HTTP client read timeout no longer truncates a sub-second TTL to 1 second
   ([#166](https://github.com/Accenture/mercury/pull/166)).**
   `AsyncHttpRequest::timeout_seconds()` rounds the TTL up, the response-timeout site
   adds a one-second wire grace, and the `event_over_http` client waits 100 ms beyond
   the remote TTL — so a peer that spends its whole TTL still delivers its in-band 408
   instead of losing to a local transport abort.
2. **The `hello-world` echo no longer drops MsgPack-binary bodies
   ([#166](https://github.com/Accenture/mercury/pull/166))** — it reflects the raw
   value instead of taking a JSON detour (JSON has no byte type; found by the
   cross-language interop matrix).
3. **A zero-traced hop no longer leaks a nested reply's span id
   ([#167](https://github.com/Accenture/mercury/pull/167))** as its own on the
   response envelope (Java parity: its reply carries no span).

---
## Version 4.9.0, 7/20/2026

**Graduation release — and the adoption of the canonical version line.** The version jumps
from 0.1.0 to **4.9.0** to track `mercury-composable` (Java), with which this engine is
behavior-synced: the companion REST contract is byte-identical, the graph/flow DSLs are
shared, and every engine fix since the port began landed in both implementations
(mercury-composable PRs #187–#204, released there as 4.9.0 the same day). One version, two
languages.

Everything since 0.1.0, in brief (increments 30–49 — the full record in
[`docs/INCREMENTS.md`](docs/INCREMENTS.md)):

### Added

1. **The synchronous AI-companion endpoint** `POST /api/companion/{id}/sync` (ADR-0008) —
   command outcomes in-band (`{ok, output, error, result}`, whole-traversal capture, WS tee
   for real-time human+AI collaboration), with a truthful contract: whole-output-aware `ok`
   classification, no silent dedup for RPC callers, `Syntax:` usage hints classify as
   failures.
2. **Discovery + contract commands**: `list graphs` / `list flows` / `describe graph
   {graph-id}` — self-service delegation (list → contract → delegate) with the root
   `purpose` enforced at compile as living documentation.
3. **Outbound HTTPS for the async HTTP client** (rustls + OS trust store, per-request
   `trust_all_cert`) — field-validated end-to-end against a live CA chain. Redirects are
   deliberately not followed (backend design; documented decision record in
   `draft-design-specs/platform-core-port.md` §5j).
4. **Numeric promotion + `f:round`** for the simple-plugin arithmetic family.
5. **The battle-tested AI-agent documentation**: hardened by 25 fresh-agent exercises
   across both engines (the last thirteen passing with zero documentation lookups) and
   kept in lock-step with the Java repo (back-port #203 there).
6. **The human documentation site** — 20 pages, published at
   [accenture.github.io/mercury](https://accenture.github.io/mercury/) (automated via
   `mkdocs gh-deploy` on pushes to main).
7. **Rust CI quality gates** — fmt + clippy (zero warnings) + the full workspace test
   suite on every PR.

### Fixed

1. **Join barrier: only valid completions count** — success-only completion marks cleared
   by `RESET`, and chained joins judged by recorded outcome (latent data-loss bugs found by
   probe, fixed in both engines).
2. **Companion `session` limited to the read-only status query** (topology subcommands are
   a WebSocket-session privilege).
3. **HTTP-boundary content-type dispatch** mirrors the Java `handlePayload` rules exactly.
4. Spring-named configuration keys retired: `app.profiles.active` / `application.name`.

**Verified:** 206 workspace tests green, `clippy` zero warnings, `fmt` clean — enforced in
CI from this release on.

---
## Version 0.1.0, 7/18/2026

The first end-to-end port of `mercury-composable` (Java, canonical v4.8.6) to Rust: the three
foundational layers, ported bottom-up (foundation → UI) across 29 verified increments and
validated against the canonical Java fixture suite. **This is the first port ready for manual
end-to-end testing** — 181 workspace tests green, `clippy` clean, `fmt` clean.

Out of scope by design: the Kafka service mesh (`minimalist-kafka`, `twin-kafka`, connectors)
and Spring (`rest-spring-3/-4`). `graph.js` is deliberately **retired** — an interpreter running
arbitrary user code is an attack surface the port does not carry; `graph.math` (typed, bounded)
and `graph.task` (reviewed, compiled functions) cover its use cases.

### Added

**platform-core (layer 1) — the actor-model event bus and operable runtime**

1. **Configuration management, event bus, and reactive back-pressure** — the `-D`/YAML config
   reader, the route-addressed event bus (functions coupled only by route name + `EventEnvelope`),
   and the FIFO ElasticQueue with manager–worker back-pressure (disk spill under overload).
2. **Application lifecycle and annotation macros** — `#[preload]` / `#[before_application]` /
   `#[main_application]` / `#[zero_tracing]` with link-time `inventory` registration (the Java
   classpath-scan analog), plus the one-line `auto_start_main!()` entry point.
3. **Observability** — OpenTelemetry-style distributed tracing, business correlation-id, and
   app-log-context (three-format logger).
4. **REST automation and operability** — `rest.yaml` as the router on a hyper HTTP edge,
   actuators (`/info`, `/env`, `/health`, `/livenessprobe`), and the static-content protocol
   (SHA-256 etag / HTTP-304, no-cache pages, the `static-content.filter` request interceptor).
5. **RPC inbox, HTTP client, and WebSocket server** — the lightweight RPC inbox (`AsyncInbox`
   parity), the async HTTP client (`async.http.request`), and the WebSocket server on the HTTP
   upgrade path with the declarative `#[websocket_service]` macro.

**event-script (layer 2) — the composable-flow engine**

6. **Flow model, compiler, and data-mapping engine** — the full `CompileFlows` port (all Java
   fixtures reused verbatim) and the runtime MultiLevelMap mapping engine over `rmpv::Value`
   (direct composite-key access primary; JSON-Path `$.…` for complex queries).
7. **The complete flow runtime** — sequential / response / decision / sink, parallel and
   fork/join (pipe-map barrier), pipelines with for/while loops and break/continue, `flow://`
   sub-flows with shared parent state, and the external state machine — plus TTL abort, metrics,
   and the flow-summary span.
8. **Plugins, HTTP, and resilience** — all 42 built-in plugins with the `#[simple_plugin]` macro,
   the HTTP flow adapter, the resilience handler, and the event-script mock.

**active knowledge graph (layer 3) — the MiniGraph Playground**

9. **MiniGraph and the graph toolchain** — the MiniGraph property graph (a platform-core
   built-in), the math expression engine, and the graph compiler + registry (13 tutorial
   fixtures compiled verbatim; the engine crate ships its own bundled resources).
10. **The graph runtime and core skills** — the executor state machine (composite `{flow}@{node}`
    correlation, decision routing, loop detection) and the core skills `graph.data.mapper`,
    `graph.math`, `graph.task`, `graph.join`, `graph.island`, `graph.api.fetcher`,
    `graph.extension`, plus the declarative `#[fetch_feature]` macro (OAuth 2.0 bearer
    injection). `graph.js` is retired.
11. **The Playground** — the command grammar (`GraphCommandService` port), the graph traveler,
    the WebSocket UI (`/ws/graph`, `/ws/json`), the AI-companion REST hop
    (`POST /api/companion/{id}`), and dev-gating (`app.env=dev`); the React webapp
    (`@xyflow/react`) served as static content by REST automation.

**Examples**

12. `examples/hello-world` (layer 1), `examples/hello-flow` (layer 2 — a YAML flow over HTTP),
    and `examples/minigraph-playground` (layer 3 — the runnable Playground app at
    `http://127.0.0.1:8100/`).
