- [ ] **A Redis reconnect test leaves a command unanswered on the Linux runner, about once in a hundred runs
  (2026-12-18, at #465's first run; first seen on `main` on 2026-11-27).** A third time on 2026-12-24, in a
  second test (the last item). The first test is
  `extensions/redis-connection/tests/bounce_recovery.rs::idempotent_command_heals_across_a_bounce_with_one_retry`:
  a `SETEX`, the relay's links severed, then a `GET` that is expected to fail once and heal on its retry. Of the
  last 200 runs of the `rust` workflow two failed on it, and no other run failed on a test of this crate.
  - **The evidence of 2026-12-18.** `Redis request timed out after 5000 ms`, 5.004 s after the test binary
    started. So within the first milliseconds a command, or the reconnect it waits for, got neither an answer
    nor an error for the whole deadline. On 2026-11-27 the same test failed at the `redis` crate's 500 ms
    default, which was read as a slow runner, and Increment 218 made the configured timeout the crate's; with
    5000 ms the same test still times out, so it is a hang and not slowness.
  - **Not the pull request's.** #465 changes no file of `mercury-redis-connection`, of the test double or of
    `Cargo.lock`; its own suites passed on that runner before this binary ran; the re-run passed.
  - **Read and found sound, by reading only:** the relay's `bounce` (the aborted task is awaited, so both ends
    of a link are closed when it returns), the double's reader (a frame split over two reads is kept), the
    crate's pipeline (a closed link fails the waiting command, whichever of them the driver meets first) and
    its manager (the retry waits for the reconnect it armed).
  - **Not reproduced.** 2,000 runs of the test alone, 150 at a time, on macOS today, and 1,160 runs on
    2026-11-27: no failure. The runner is Linux, and no Linux toolchain is on the development machine.
  - **Two ways on, neither begun; the maintainer chose the re-run:** a run on Linux, which needs a toolchain
    image downloaded; or a test double and a test that say, when the test fails, which attempt timed out,
    whether the relay accepted a second link and which commands the double saw, so that the next failure
    names the step.
  - A second window was seen by reading and is not this failure: the acceptor stored a link's handle after
    it spawned the relay, so a `bounce` in between severed nothing, and the test would then fail on its count of
    drops, not on a timeout. Closed in Increment 249: the acceptor spawns the link and stores its handle under
    one lock. The failure above is not explained by it and stays open.
  - **Increment 252 touched the two parts this test stands on, and does not explain the failure:** the
    relay's target can be moved (`BounceProxy::retarget`), and the backend holds its managed connection in a
    slot that a `READONLY` reply replaces. The test passes as before on macOS.
  - **A third occurrence, the first in a second test (2026-12-24, at #472's first run).**
    `extensions/sync-over-async/tests/store_bounce_recovery.rs::idempotent_operations_heal_across_a_server_bounce`
    failed at line 106, `queue_length heals`, with the store's 500 `Redis command timed out`; the test binary
    ran 5.04 s against a command timeout of 5,000 ms. The store stands on this crate's `RedisBackend` and on
    the same relay, so the hang is not one test's. What it adds: the call that hung followed the third
    `bounce` of one connection, and the calls after the first two (`save_route`, `get_route`) healed within
    milliseconds; the foundation's own bounce test and the binary's two other tests passed in that run. #472
    changes no file of either crate, of the test double or of `Cargo.lock`. Not reproduced: 3,020 runs of
    the test alone on macOS, up to 50 at a time, none failed, and in the 1,000 that were timed inside the
    test the longest took 0.03 s. The maintainer chose the re-run again ("Re-run it"), and the second
    attempt passed. The two ways on stand as they were.
  → serves: vision-mercury
  <!-- id: redis-bounce-test-unanswered-command | created: 2026-12-18 | last_used: 2026-12-24 | uses: 4 | tier: working | origin: 2026-12-18-161829 -->
