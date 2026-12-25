- [ ] **The ask-a-person protocol - this repository's share of the build of RFC-0022 of the Java repository's
  register (the maintainer, 2026-12-23, in the Java repository: "Please proceed with the build of RFC-0022",
  then "Start the Rust twin").** The proposal is decided: the maintainer accepted it on 2026-12-25, after the
  live drive, as ADR-0043 of the Java ledger, which supersedes that ledger's ADR-0039 (mercury-composable #773,
  squash `527cceb91`). It is not released yet; the current release ships ADR-0039's hold path, and the shipped
  `order-assistant` and `plan-assistant` stay as they are until the retirement step. The
  build has nine steps over four repositories, one pull request for each change; the Java half of the first
  two is mercury-composable #764 and #765.
  - **Increment 254, #471, merge `62f67928`, MERGED 2026-12-24, the engine side (step 3):** the crate `mercury-ask-person` with `ask.person`, `ask.answer`
    and `notify.person`; the contract's vector file, the Java repository's byte for byte; `x-iteration-index` in
    the graph context of `graph.task`; `contract-review`, `order-assistant-next` and `plan-assistant-next` in
    the Playground example, the Java example's files byte for byte.
  - **Increment 256, #473, merge `88c8c062`, MERGED 2026-12-25, the Simple inbox (step 6):** `extensions/simple-inbox`, the crate `simple-inbox`, not
    published - a sample gateway among the extensions and not an example, on the maintainer's word in the Java
    repository (the Java spec's R19); the twin of mercury-composable #770. Its vector file,
    `simple-inbox-vectors.json`, is the Java repository's byte for byte, 33 cases. The port settled which
    text is blank, when a details text is shown and the order of keys, and both engines took the rules.
  - **Step 7, the live drive, 2026-12-25 (the maintainer, in the Java repository: "Start step 7", then for
    the assistants "Drive them first").** This engine's part ran from `main` at `abfea949`, the Playground
    example and the `simple-inbox` crate beside each pack's Inbox dashboard, on one broker with its topics
    created first. Two controls (the producer off 503, no signing text 500), then nine steps and 131 checks
    with each pack, all hold, as with the Java engine: the same statuses and the same reasons. Then the two
    assistants on a model through each pack's LLM helper, four steps and 75 checks with each pack, all hold;
    with the helper stopped the engine answers 500 and publishes nothing. No change was made to this engine
    for the drive, and its graphs came from a folder (`graph.model.automation`, a manifest with a `file:`
    location), the Java example's files. The record is the Java repository's
    `docs/test-reports/ask-person-protocol-live-drive.md`, on its `main` since 2026-12-25
    (mercury-composable #772, squash `1c8b82d68`); this repository holds no copy.
  - **Increment 258, #475, merge `2d3531f2`, MERGED 2026-12-25, the texts name the decision (2026-12-25; the maintainer, in the Java repository: "Do the
    Rust twin").** 26 statements in 18 files said that RFC-0022 is open or that the graphs wait for the live
    drive: the root README, the configuration reference, the reserved names, the READMEs of the two
    extensions and of the example, the crate documentation, two manifests' descriptions and the comments of
    the configuration. Each names ADR-0043 with its ledger, since this ledger has numbers of its own and
    gains no entry. The graph models are unchanged. **And the site gains the guide** *Ask a Person on a
    Topic*, on his word ("yes please add the "ask a person on a topic guide" for Rust and open the PR with
    it"): the Java page's text with twelve differences, each for a reason of the rule for the guides,
    wired into the navigation, the index page, `docs/llms.txt` and the snapshot's `files.list`.
  - **Left here, in the build's order:** the retirement of ADR-0039's
    hold path, where the `-next` graphs take the shipped names, with the guides and the release's upgrade notes
    (step 9). The packs' `minimalist-kafka` and the Inbox dashboard (steps 4 and 5) and the dashboard's half
    of the `comment` type (step 8) are the packs'.
  - **The first delivery, measured (2026-12-25).** In the increment's run the first question and the first
    answer reached the gateway 3.2 and 3.1 seconds after they were published, the Java gateway's in under a
    tenth of a second. The maintainer named the experiment in the Java repository: a new topic first, then a
    consumer that subscribes, then the time from a message's publication to its reception. With the topic
    created first a plain librdkafka client received the first message after 14 ms and this gateway wrote
    its first question after 23 ms. **It is not the gateway: in the increment's run the topics did not exist
    when it subscribed.** The Java Playground's first publish created each, and under the consumer group
    protocol a member is given the partition of a topic created after its subscription at its next heartbeat,
    every five seconds - 1.2, 4.5 and 2.8 seconds with a plain client, 1.1 with the gateway again. The Java
    client's consumer has the broker create a subscribed topic at once (`allow.auto.create.topics`, on by
    default there and off in librdkafka), so the Java gateway's topics existed before its first question. The
    maintainer: "Generally in the field installations, Kafka topics are created administively ahead of
    application startup." Nothing is changed in the engine. Under the classic protocol the wait was 4.0
    seconds in one run, from another cause: the broker holds a new group's first rebalance for three
    seconds. **Written up on his word ("Write it up") as Increment 257, #474, merge `f5ed7bec`, MERGED 2026-12-25:** the crate's README says that the
    topics are created before the gateway starts, and the CHANGELOG's item has it as a READ.
  - **Step 8, the `comment` type: the contract and the Simple inbox's half, Increment 259, #476, merge `bc73762c`, MERGED 2026-12-25.** On
    the maintainer's word in the Java repository ("start step 8 please"), built with the Java change from the
    same two vector files. A gateway, not the engine, publishes a comment to the notify topic; it names its
    question, its `text`, who wrote it and optionally `refer_to`; it resumes no graph. The maintainer
    confirmed that flow and agreed the build's two defaults ("I agree with your design"; R20 of the Java
    spec): a gateway publishes to the notify topic that its configuration names, and the Simple inbox
    publishes the comments of its files by its sweep. Here: `MessageCheck` knows a comment; `comment.rs`
    reads a line of a file as a message and writes a message as a line; the sweep hands over what it has not
    published and `InboxSweep` publishes it to the topic of `simple.inbox.comment.topic`. The port passed the
    55 cases on its first run, the six planted drifts failed the same cases as in Java, and it ran beside
    the Java Playground on a local broker. Raised on the maintainer's word ("Open both PRs"), from the
    branch `feat/ask-person-comment`; the Java change is mercury-composable #774, squash `80371b7bf`. Left of the step: the
    Inbox dashboard's half in the two language packs.
  - **Step 8, the dashboard's half is built in the packs; the texts here say so, Increment 260, #477, merge `e40f153c`, MERGED 2026-12-25.**
    On the maintainer's word in the Java repository ("Start the packs") the Inbox dashboard of both packs
    takes the `comment` type: it publishes the comments that people write in it, keeps the comments of every
    gateway and assigns a question to whoever its latest comment with a `refer_to` names (mercury-python
    #125, merge `b0a6a17`, and mercury-nodejs #179, merge `0dc234d`; the Java pages are mercury-composable
    #775, squash `c6149f71c`; all MERGED 2026-12-25). Nothing changed in a crate here.
    Three sentences said that the half is not built - two passages of the guide and one of the Simple
    inbox's README - and say what is. The guide links the section *Comments and follow-up* of the Inbox
    Dashboard API on the Java site. It was merged after the packs' two. Not run with this engine: its Simple
    inbox beside a dashboard.
  - **Rules that hold for the rest:** a case is added to the vector file in the Java repository, by its
    generator, and the file is copied here - never edited here; a graph of the hold path is changed in the Java
    example and copied; the crate links no Kafka client and publishes through the route that
    `ask.publish.route` names; no log line and no refusal holds the token, a text of the question, an answer or
    a person's id; the signing text is never a literal in a source file - a test draws it at random and gives
    it through `overrides`.
  - **Decided in the port and stated in the crate's README:** `ask.resume.url` is read as text, as an
    Event-over-HTTP target is; a `ttl` that is neither text nor a number is quoted as its JSON; the HMAC is
    `ring`'s, so an application's tree gains no crate.
  - **The guide is on this site since Increment 258.** A change to the Java page is taken here as a diff
    of the Java text, with the twelve differences kept; the pages it stands beside on the Java site -
    the earlier design's page and the dashboard's two contract pages - are linked there and not copied.
  → serves: vision-mercury
  <!-- id: ask-person-protocol-twin | created: 2026-12-24 | last_used: 2026-12-25 | uses: 7 | tier: working | origin: 2026-12-24-004207 -->
