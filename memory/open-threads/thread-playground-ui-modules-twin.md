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
  - **Left:** this repository's share of the later steps - the relay and the stream relay behind
    `inbox.ui.enabled` (step 3), with which the engine names the inbox among its modules and binds
    `get.index.html` to `/inbox` and below; the bundle of each step that changes the web application; the
    live drive on this engine (step 5) and the guides (step 6).
  → serves: vision-mercury
  <!-- id: playground-ui-modules-twin | created: 2026-12-25 | last_used: 2026-12-26 | uses: 2 | tier: working | origin: 2026-12-25-235650 -->
