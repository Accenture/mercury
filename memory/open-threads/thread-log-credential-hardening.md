- [ ] **Credentials and PII in the application log - a sprint of its own (the maintainer, 2026-12-01: "This is a
  bigger security subject that needs a separate sprint").** The lead record is the Java repository's thread of the
  same name; the principle is on this repository's pages too (*Credentials - security by design* in the skills
  reference, Increment 227). **For this engine, read from the code and not changed:** the API fetcher writes each
  call's method and target URL at INFO and annotates the trace with it, path and query string included
  (`crates/knowledge-graph/src/fetcher.rs`); `log-request-headers` masks `Authorization` alone; the HTTP client
  has no debug dump of a request. The maintainer adds that a logged URL must mask a user id and password encoded
  in it. **Next:** the maintainer opens the sprint; this engine follows the ruling taken for the Java engine.
  - origin: 2026-12-01-025328
  → serves: vision-mercury
  <!-- id: log-credential-hardening | created: 2026-12-01 | last_used: 2026-12-01 | uses: 1 | tier: working | origin: 2026-12-01-025328 -->
