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
  - WP2, the trace path at the edge and the rule at its sites, Increment 231, test first: the trace path is the
    method and the path, and the fetcher's line and annotation, the client's `destination`, `server.url`, an
    Event-over-HTTP target, the schema codec's line and the forwarder's line pass through `mask_url`. #443,
    merge `d015b5f5` over the commit `039d5e1f`, MERGED 2026-12-05; the Java half is mercury-composable #714,
    squash `888a5f0f8`, merged the same day. Record: 2026-12-04-232153.md.
  **Found at that build, and open:** the HTTP client cannot connect to a host that is written with a user id and
  a password, and the error text of that failure names them; it follows the masked target in an Event-over-HTTP
  failure line. The Java repository's spec proposes a refusal before the call, and the maintainer has not ruled.
  **Found at the Java build, checked here and fixed on the maintainer's word (2026-12-04), Increment 232:** the
  HTTP client answers its caller itself, so the worker attached no annotations to that answer, and the record of
  a request-response call held no `destination` annotation; the span was there already. The answer carries the
  annotations now, through `TraceState::reply_annotations`, which the worker uses too. The record exists only
  where the client is off `skip.rpc.tracing`. Test first, on the branch `fix/http-client-answer-trace-context`,
  stacked on the WP2 branch and rebased onto `main` after its merge. #444, merge `e82c555e` over the commit
  `9cbee4af`, MERGED 2026-12-05; the Java half is mercury-composable #715, squash `3d0441731`, merged the same
  day. Record: 2026-12-05-000652.md.
  **After it, on the maintainer's ruling (2026-12-04), Increment 233:** `exec_time` of the HTTP client is the
  time from the request it received to the answer it had. The record of a request-response call held none here,
  since the client set no execution time on its own answer; the reply-route record was right already. #445,
  merge `fafc7ffb` over `bb391a7a`, MERGED 2026-12-05; the Java half is mercury-composable #716, squash
  `34cb8a3ed`, merged the same day. A change of its own, no part of
  this sprint. Record: 2026-12-05-004040.md.
  **WP3, the header rule, Increment 234:** `features::HeaderMask` holds `Authorization`, `Proxy-Authorization`,
  `Cookie` and `Set-Cookie` and the names of `fetcher.mask.extra.headers`, read when the engine loads its
  features, and both header logs write through it; the pages say so, and the help pages and the bundle came
  from the Java repository's release. Built test first on the branch `feat/fetcher-header-rule`, one commit,
  `619bade9`. #446, merge `94a37573`, MERGED 2026-12-05; the Java half is mercury-composable #717, squash
  `9f4ad25d1`, merged the same day. The maintainer confirmed that `Set-Cookie` is one of the always-masked
  base. Record: 2026-12-05-022950.md.
  **Next:** WP4 on the maintainer's word; then the further work packages.
  - origin: 2026-12-01-025328
  → serves: vision-mercury
  <!-- id: log-credential-hardening | created: 2026-12-01 | last_used: 2026-12-05 | uses: 6 | tier: working | origin: 2026-12-01-025328 -->
