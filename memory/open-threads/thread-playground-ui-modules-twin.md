- [ ] **The Playground UI from modules - this repository's share of the build of RFC-0024 of the Java
  repository's register (the maintainer, 2026-12-25, in the Java repository: "Start the build of
  RFC-0024").** The proposal is open there; its design record is that repository's
  `draft-design-specs/playground-ui-modules.md`, whose section 12 is the build plan of six steps and whose
  section 18 holds the build's notes. The web application is the Java repository's; this repository takes the
  bundle by its `npm run release:all` and builds the engine's functions.
  - **Increment 261, step 1, the shell with the Playground as its first module (built 2026-12-25; #478,
    merge `7ecd091b`, MERGED 2026-12-26; the twin of mercury-composable #777, squash `26e669db4`):** `get.ui.config` at
    `GET /api/ui/config` in every environment; one entry page, `template/webapp.html`, served by
    `get.index.html` and bound to `/json-path` as well; the plain page, the crate's `public/index.html` and
    the two legacy WebSocket consoles with `get.ws.html` removed. Checked by the crate's tests and in a
    browser in both modes. Its log is 2026-12-25-235650.md.
  - **Increment 262, step 2, the bundle that holds the Inbox module (deployed 2026-12-26; #479, merge
    `969bcf29`, MERGED the same day; the twin of mercury-composable #778, squash `a769103ca`):** the Inbox
    page's chunk `inbox-p3jb71Bt.js` with its stylesheet, and the entry, the router's chunk and the
    Playground's chunk under new names. No source of a crate changed, `get.ui.config` names no inbox, and
    a user sees nothing new. Checked against a fresh build of the Java branch and by the engine crate's
    tests. Its log is 2026-12-26-011129.md.
  - **Increment 263, step 3, the relay and the stream relay behind `inbox.ui.enabled` (built 2026-12-26;
    #480, merge `60bf3c01`, MERGED the same day; the twin of mercury-composable #779, squash `a851b8b79`):** `inbox_relay`, one function under seven
    routes - the dashboard's route behind `relay.` - sends a call under `/api/inbox/` as REST automation
    built it to the dashboard's function over the Event-over-HTTP map and returns the reply as it came;
    `inbox_stream_relay`, an interceptor behind the `stream: true` entry, sends `GET /api/inbox/events` on
    with the caller's reply address. With the switch on `get.ui.config` names the inbox in every mode, and
    the Playground example binds `get.index.html` to `/inbox` and below. Checked by `tests/inbox_relay.rs`,
    by eleven planted defects, and by a run with each pack's dashboard behind this engine: fifteen calls of
    the API answered the same on both paths, and the page served by this engine listed, received by the
    stream, answered and reloaded. Its log is 2026-12-26-022649.md.
  - **Found in that run, and closed by Increment 264 (built 2026-12-26 on the maintainer's word, "a follow
    up small PR is good"; #481, merge `9a9ff9f5`, MERGED the same day; the twin of mercury-composable #780,
    squash `58f3affb2`):** a streamed response carried
    `cache-control` twice when a header section wrote the name with capitals - the stream head's default
    `no-cache` beside the section's value. The cause was the loader: it kept a section's added name as
    written, where the Java loader lowercases it and the response's maps hold lowercase names.
    `parse_transform` lowercases the name now. The same increment holds the bundle with the Inbox page's
    unread count after a reload, the Java repository's fix.
  - **Left:** this repository's share of the later steps - the bundle of each step that changes the web
    application; the live drive on this engine (step 5) and the guides (step 6).
  → serves: vision-mercury
  <!-- id: playground-ui-modules-twin | created: 2026-12-25 | last_used: 2026-12-26 | uses: 4 | tier: working | origin: 2026-12-25-235650 -->
