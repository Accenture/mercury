- [ ] **Credentials and PII in the application log - a sprint of its own (the maintainer, 2026-12-01: "This is a
  bigger security subject that needs a separate sprint").** The lead record is the Java repository's thread of the
  same name; the principle is on this repository's pages too (*Credentials - security by design* in the skills
  reference, Increment 227).
  **Ruled (the maintainer, 2026-12-04; RFC-0019 in mercury-composable and its design spec,
  `draft-design-specs/log-credentials-and-pii-masking.md` there).** For this engine:
  - the trace path of an inbound request is the method and the URI path - the query string and a fragment are left
    out (`automation/server.rs`);
  - a URL the engine writes to a log line or a trace annotation masks a user id and password and leaves the query
    string out, by one public function and a vector file shared with the Java engine and the packs;
  - the fetcher's two header logs always mask `Authorization`, `Proxy-Authorization`, `Cookie` and `Set-Cookie`,
    and `fetcher.mask.extra.headers` adds names;
  - the trace record is written whatever `log.level` says, without a parameter, through the installed logger;
  - `PlatformLogger` becomes public for an application to wrap, and an extension crate, `log-masking`, is the
    worked wrapper with its patterns in a configuration file.
  **The build, by work package (the spec's section 7):**
  - WP1, the URL function and its vectors: `util::mask_url` and `mask-url-vectors.json`, Increment 230, test
    first. #442, merge `2e72fba6` over the commit `0eb38c46`, MERGED 2026-12-04; the Java half is
    mercury-composable #713, squash `b0116431c`, merged the same day. No line of the engine passes through the
    function yet. Record: 2026-12-04-222343.md.
  **Next:** WP2, on the maintainer's word: the trace path at the edge and the rule at its sites (the fetcher's
  line and annotations, the client's `destination`, `server.url`, the start-up lines).
  - origin: 2026-12-01-025328
  → serves: vision-mercury
  <!-- id: log-credential-hardening | created: 2026-12-01 | last_used: 2026-12-04 | uses: 2 | tier: working | origin: 2026-12-01-025328 -->
