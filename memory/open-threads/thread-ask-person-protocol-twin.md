- [ ] **The ask-a-person protocol - this repository's share of the build of RFC-0022 of the Java repository's
  register (the maintainer, 2026-12-23, in the Java repository: "Please proceed with the build of RFC-0022",
  then "Start the Rust twin").** The proposal is open: its decision follows the live drive, and until then the
  released hold path is ADR-0039's and the shipped `order-assistant` and `plan-assistant` stay as they are. The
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
  - **Left here, in the build's order:** this engine's part of
    the live drive, controls first, beside the Java engine and through both packs (step 7), whose record is the
    Java repository's test report - the drive also looks into the Simple inbox's first delivery, about three
    seconds here against under a tenth of a second in Java (the maintainer, 2026-12-25: "let's investigate
    during the live drive after code complete"); the `comment` type in the Simple inbox (step 8); the retirement of ADR-0039's
    hold path, where the `-next` graphs take the shipped names, with the guides and the release's upgrade notes
    (step 9). The packs' `minimalist-kafka` and the Inbox dashboard (steps 4 and 5) are the packs'.
  - **Rules that hold for the rest:** a case is added to the vector file in the Java repository, by its
    generator, and the file is copied here - never edited here; a graph of the hold path is changed in the Java
    example and copied; the crate links no Kafka client and publishes through the route that
    `ask.publish.route` names; no log line and no refusal holds the token, a text of the question, an answer or
    a person's id; the signing text is never a literal in a source file - a test draws it at random and gives
    it through `overrides`.
  - **Decided in the port and stated in the crate's README:** `ask.resume.url` is read as text, as an
    Event-over-HTTP target is; a `ttl` that is neither text nor a number is quoted as its JSON; the HMAC is
    `ring`'s, so an application's tree gains no crate.
  - **Not copied:** the Java draft guide `ask-a-person-protocol.md`. The pages it stands beside are not on
    this site; whether this site gets the page is asked when the guide leaves its draft state (step 9).
  → serves: vision-mercury
  <!-- id: ask-person-protocol-twin | created: 2026-12-24 | last_used: 2026-12-25 | uses: 2 | tier: working | origin: 2026-12-24-004207 -->
