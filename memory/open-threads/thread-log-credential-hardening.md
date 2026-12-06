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
  **Found at that build, and closed by Increment 235:** the HTTP client could not connect to a host that is
  written with a user id and a password, and the error text of that failure named them; it followed the masked
  target in an Event-over-HTTP failure line. The maintainer agreed with the spec's 3.5 (2026-12-04), and the
  client refuses such a target before the call, with status 400.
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
  **WP4, the refusals and three small lines, Increment 235:** a refused `server.url`, provider URL and relay
  target pass through `util::mask_url`, a `server.header[]` entry is named by its position, a target host with
  a user id and a password is refused by its fault, and an Event-over-HTTP target with them is rejected with a
  text that says where a credential travels (the maintainer, 2026-12-04); the record of an aborted traversal
  holds the status and the error text and names a structured body by kind and size, and so does the line of
  the graph's exception handler (the maintainer, the same day); an event of an unknown type is named by its
  type. Built test first on the branch `feat/refusals-and-small-lines`, one commit, `108c2d85`. #447, merge
  `6d2ff1ef`, MERGED 2026-12-05; the Java half is mercury-composable #718, squash `3ca927c5e`, merged the same
  day. The client's refusal of a target host with a user id and a password was asked again for
  an outbound request to a third-party service and kept (the maintainer, 2026-12-04: "Keep the refusal since
  the existing code does not support it anyway"). Record: 2026-12-05-031332.md.
  **WP5, the trace record whatever the level says, Increment 236:** the telemetry function hands the record
  straight to the installed logger with the target `distributed.tracing` (`logging::TRACE_RECORD_TARGET`,
  public), and `PlatformLogger::enabled` answers yes for that target at any level, `off` included; the maximum
  level stays as configured. Built test first on the branch `feat/trace-record-any-level`, one commit,
  `825797aa`; the Java half is `0838773d2` on a branch of the same name. Probed with `examples/hello-world` at
  the level off. #448, merge `c996108c`, MERGED 2026-12-05; the Java half is mercury-composable #719, squash
  `458a1f310`, merged the same day. Record: 2026-12-05-043421.md.
  **WP6, the logger's elective filter, Increment 237:** `PlatformLogger` is public, with `from_config()` and
  `max_level()`, for an application to wrap; the crate `mercury-log-masking` (`extensions/log-masking`) is the
  worked wrapper - `MaskingRules` reads a `log-masking.yaml`, `MaskingLogger` wraps any `log::Log`, and
  `install()` puts it around the engine's logger and returns an error for a rule file that cannot be used.
  The rules, the sample file and `log-masking-vectors.json` are the Java module's, byte for byte; a guide,
  `docs/guides/log-masking.md`, listed in the contract provider's file list. Declared and not reached: the
  `context` block of a JSON line. Built test first on the branch `feat/log-masking`, one commit, `125101c2`;
  the Java half is `7c4425521` on a branch of the same name. #449, merge `73f75960`, MERGED 2026-12-06; the
  Java half is mercury-composable #720, squash `81b59b1aa`, merged the same day. Record: 2026-12-06-042637.md.
  **WP7, the pages, Increment 238:** the section *What the log holds, and what the engine masks*
  (`#log-content`) of the observability guide - a table of what is written where, eight rows, and the list of
  what is declared and not masked, with two notes for what the Java page has and this engine has no line for;
  the trace path, the level and the codec's start-up line said on their pages; pointers from *Credentials -
  security by design* and two checklists; eight claims in the registry (78), three of which failed first. The
  claims check sees 70 test functions that a `/*` inside a text had hidden from it. Documentation and its
  gate, no engine code. One commit on the branch `docs/log-content-pages`, `1e82d9ba`. #450, merge `10e120c2`,
  MERGED 2026-12-06; the Java half is mercury-composable #721, squash `cd1930f94`, merged the same day. Record:
  2026-12-06-054256.md.
  **Next:** the further work package, the packs, which is no work of this repository.
  - origin: 2026-12-01-025328
  → serves: vision-mercury
  <!-- id: log-credential-hardening | created: 2026-12-01 | last_used: 2026-12-06 | uses: 10 | tier: working | origin: 2026-12-01-025328 -->
