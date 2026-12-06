- [x] **The tutorial mock's log line and the request-header log no longer carry an `Authorization` header's value
  (closed 2026-12-01).** `mock.account.details` logs whether the header is `present` or `absent` (Increment 226,
  #437, merge `651dc81a`). The API fetcher's `log-request-headers` saves `***` under the header's own name, and
  the guides state the maintainer's principle - a credential in a graph's state is not the issue, one in the
  application log is, the masking is a best effort (Increment 227, #438, merge `c6e5a051`). The Java changes are
  mercury-composable #702 and #703. **Lesson:** before calling a value a leak, ask where it leaves the run; the
  wider subject is [[log-credential-hardening]].
  - origin: 2026-12-01-025328
  → serves: vision-mercury
  <!-- id: mock-authorization-log-line | created: 2026-12-01 | last_used: 2026-12-01 | uses: 1 | tier: archive-candidate | origin: 2026-12-01-025328 -->
