- [ ] **`simple.kafka.notification` answers on delivery, the twin of mercury-composable #727 (raised 2026-12-11;
  the maintainer, to the question whether this engine needs the same treatment and then whether to build it:
  "Yes, build it").** Built on the branch `feat/kafka-notification-answers-on-delivery`, Increment 241, one
  commit (`391a05f7`), pushed and opened as mercury #454 on the maintainer's word (2026-12-11, "Yes, open it");
  MERGED 2026-12-11 with ADR-0020 as its second commit (merge `16ba5ff2`). The thread stays open for the guide's
  twin and the template question below.
  - **What it is.** The function hands its record to the Kafka client (`KafkaRequestPublisher::hand_over`) and
    the wait for the delivery to its worker as a future, `PostOffice::answer_later`, a new call of the engine. The
    worker takes its next event; the future's task concludes the call with the worker's own code
    (`Execution::conclude`), so the answer and the trace record are what they were.
  - **Why not an event interceptor, as in Java.** An interceptor in another crate cannot build a worker's answer
    (no public setter for a reply's execution time and annotations), and the record of a call that is no
    request-response would be written at hand-over. Both follow from [[inv-telemetry-presentation-parity]].
  - **Measured,** records a second against one broker, before and after with five workers: a burst with a reply
    address 702 and 56,374; 500 awaited requests in flight 710 and 46,282; 64 in flight 726 and 9,473. Twenty
    workers add nothing. The unchanged function with 1,000 workers reaches the same rate (60,515 and 48,005).
  - **The mechanism, answered 2026-12-11.** The question put to the maintainer was whether to open the pull
    request with the engine call, the other answer on offer being a larger pool and no engine change; he
    answered "Yes, open it". The two sides as they were put. For the larger pool: it is one line, it is how this
    engine already runs its HTTP client (500 workers that
    each await an exchange), ADR-0019 stays as written, and during a broker outage the backlog waits on disk in the
    route's queue with at most a pool's worth of records in the client. For the engine call: the pool stays at five
    as the Java function has, no installation needs a setting, and the page reads as the Java page does; its backlog
    during an outage is the client's queue, 100,000 records or 1 GB by default. One more reason for the engine
    call, reasoned and not measured: a worker held for each record caps the rate at the pool's size for each
    round of acknowledgements, so a broker slower than the local one lowers it.
  - **The decision is ADR-0020 (2026-12-11).** To the question whether to write an ADR that amends ADR-0019,
    as a second commit of the pull request, the maintainer answered "Yes, write it". Written and pushed
    (`312c614c`): ADR-0019 is marked as amended and stands otherwise. It formalizes
    [[answer-later-frees-the-worker-rust]], written in continuity with the merge. The pull request's description names the entry, edited on the
    maintainer's word ("Yes, update it").
  - **The guide's twin of mercury-composable #728 (Increment 242, 2026-12-11).** On the maintainer's word
    ("Yes, start it"): *Bulk publishing and flow control* and *Tuning the producer* in the guide, with this
    client's keys, defaults and figures. One commit, `c7564a6f`, pushed and opened as mercury #455 on the
    maintainer's word ("Yes, open it"); MERGED 2026-12-11 (merge `e19af8b3`). Log: 2026-12-11-021031.
  - **The shipped producer template and `enable.idempotence` (2026-12-11).** To the question whether the
    template sets `true`, as a change of its own, the maintainer answered "Yes, build it". An experiment on
    the client's mock cluster, done first as promised, argued against a bare flip: with `true`, an
    `OUT_OF_ORDER_SEQUENCE_NUMBER` for the request expected next raises the client's fatal error and every
    later publish fails until a restart, with `kafka.health` still up; with `false` that record fails and
    the next is published; the Java producer resets its producer id and continues. NOT built. The guide on
    the local docs branch states the cost. Log: 2026-12-11-022434.
  - **Built with recovery (Increment 243, 2026-12-11).** The two ways were put to the maintainer: "Yes, with
    recovery". The template sets `enable.idempotence` (`KAFKA_ENABLE_IDEMPOTENCE`, default `true`), and the
    publisher that the library builds replaces a producer that the client has stopped
    (`KafkaRequestPublisher::replaceable`), not more often than once a minute. Six cases on the mock cluster,
    two of them controls. One commit on the local branch `feat/kafka-producer-idempotent-by-default`, on top
    of #455's head. NOT pushed. Log: 2026-12-11-024712.
  - **The template sends without a wait (2026-12-11).** Measured with the shipped, idempotent template,
    `linger.ms: 0` is the faster setting for every sender that waits for its answers (64 in flight: 98,710
    records a second against 8,680) and the same for a burst. The maintainer: "agree to set linger.ms=0 in
    the template". Built into the same commit of the feature branch (`013deaa8`), with
    `KAFKA_LINGER_MS` for an installation that switches idempotence off.
  - **Open.** The feature branch is local, on top of #455's head: it needs a rebase onto `main`, and its
    push and pull request wait for the maintainer's word.
  - origin: 2026-12-11-014042
  → serves: vision-mercury
  <!-- id: kafka-notification-answer-on-delivery | created: 2026-12-11 | last_used: 2026-12-11 | uses: 1 | tier: working | origin: 2026-12-11-014042 -->
