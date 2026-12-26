# Configuration Reference

Every configuration key the Rust port reads, with its type, default, and the crate that reads
it. All keys were enumerated from this repository's source (`AppConfigReader` /
`ConfigReader` lookups across `crates/*/src`), so each entry is guaranteed to exist in the
running code — nothing here is inherited from the Java documentation unverified.

Applications are configured through `resources/application.yml` (or the equivalent
`application.properties`). The configuration syntax is kept **verbatim** from the Java
original — `classpath:/` and `file:/` location prefixes, `${ENV_VAR:default}` environment
substitution, and dot/bracket composite keys — so configuration files port between the two
implementations unchanged, when their YAML is written as [recommended below](#yaml-1-2-2).

Resolution order for any key: `-Dkey=value` **runtime arguments** (the JVM `-D` analog,
passed after `--` on the cargo command line) win over configuration-file values, and the
files themselves merge in the manifest order described below. A runtime argument's value is
resolved with the same `${ENV_VAR:default}` substitution as a file value, so
`-Dkey='${ENV_VAR}'` keeps a credential out of the process list and resolves it inside the
application.

!!! note "Rust port"
    The Java configuration reference documents many keys that do not exist in this port and
    are therefore absent from this page: the Spring Boot integration keys (`spring.*`,
    `server.port`), TLS and server extras (`rest.server.ssl*`, `api.origin`, `hsts.feature`,
    `oversize.http.response.header`, `websocket.binary.size`, `websocket.server.port`),
    the service mesh / cloud connector and the `twin-kafka` (second cluster) keys, the scheduler,
    PostgreSQL, classpath scanning
    (`web.component.scan`, `modules.autostart`), threading
    (`kernel.thread.pool`, `deferred.commit.log`), event-script extras
    (`yaml.journal`, `yaml.multicast`),
    HTTP extras (`async.http.temp`, `stack.trace.transport.size`,
    `protect.info.endpoints`), and serialization extras (`snake.case.serialization`,
    `custom.content.types`, `mime.types`). If a key is not on this page, the Rust port
    does not read it.

## Naming a key: a value or other keys, never both {#key-names}

Configuration names are hierarchical. The reader builds one tree from every file - the dotted names of a
`.properties` file are set into the same nested structure as the keys of a YAML file - so a key holds a value or
it holds other keys, never both. A key that is set *under* a key that holds a value replaces that value:

| In a configuration file | What the application reads |
|:---|:---|
| `feature.x=true` | `feature.x` is `true` |
| `feature.x=true` and `feature.x.limit=5` | `feature.x` is the group that holds `limit`; the value `true` is gone |

Name the second key beside the first and not under it - `feature.x` and `feature.limit`. This holds for the keys
of this page and for the keys an application adds. A `-Dkey=value` runtime argument is read by its whole name
before the files, so `-Dfeature.x.limit=5` does not replace a `feature.x` that a file sets; do not rely on that
for a key a configuration file may also set.

## Writing a YAML file: YAML 1.2.2 {#yaml-1-2-2}

Write every YAML file of an application - `application.yml`, `rest.yaml`, `flows.yaml`, a flow, and any
other file a `yaml.*` key names - to the [YAML 1.2.2 specification](https://yaml.org/spec/1.2.2/), and
do not use the additional syntax of YAML 1.1. This is the recommendation for developers and for the AI
assistants that write configuration with them, the same in every Mercury runtime.

This engine reads YAML 1.2, and the Python and Node.js language packs do from their next release. The
Java engine's reader (SnakeYAML) is a YAML 1.1 reader and still accepts the older forms, which YAML 1.2
dropped to be compatible with JSON. So a file that uses them reads one way in a Java application and
another way here, and a configuration file ports between the two engines unchanged only when it is
written as this table says.

| Write | Do not write | Why |
|:---|:---|:---|
| `true`, `false` | `yes`, `no`, `on`, `off` | Booleans in YAML 1.1 only: the Java engine reads `yes` as `true`, this engine reads the text `yes` |
| `10` | `010`, `0o10` | A leading zero is octal in YAML 1.1, so the Java engine reads `010` as 8, and this engine keeps it as text; YAML 1.2 writes octal as `0o10`, which this engine reads as 8 and the Java engine as text |
| `16000` | `16_000` | An underscore in a number is YAML 1.1 only: text here, 16000 in the Java engine |
| `90` or `'1:30'` | `1:30` | Base 60 is YAML 1.1 only: text here, 90 in the Java engine |
| `5` | `0b101` | Binary is YAML 1.1 only: both engines read 5, a language pack reads text |
| `'2026-11-30'` | `2026-11-30` | An unquoted date is a date in YAML 1.1 only: text here, and in the Java engine a moment written in the time zone of its JVM |
| each key written out | the merge key `<<` | Not part of YAML 1.2: here `<<` is an ordinary key, and nothing is merged |

Put quotes around any text that could be read as something else: `'yes'`, `'on'`, `'NO'`, `'010'`,
`'1:30'`, `'null'`, `'~'`, and `'1.0'` when it is a version - a float with a whole value is written back
without its point here (`1.0` reads as the text `1`). A number in hexadecimal (`0x1F`), with a fraction
(`1.5`) or with an exponent (`1e3`), and `null` or `~` for no value, read the same in every runtime.

## Bootstrap: files, profiles, and overrides

### `app-config-reader.yml` (manifest)

| Type | Default |
|---|---|
| resource file | built-in |

The manifest that bootstraps `AppConfigReader` (`crates/platform-core`). Its `resources:`
list names the base configuration files, merged **in order** (later files override earlier
ones); `profiles:` gives the location prefix for profile overlays. An application copy in
its `resources/` folder overrides the built-in default:

```yaml
resources:
  - classpath:/bootstrap.properties
  - classpath:/bootstrap.yml
  - classpath:/application.properties
  - classpath:/application.yml

profiles: 'classpath:/application-'
```

#### `app.profiles.active`

| Type | Default |
|---|---|
| string (comma/space-separated) | — |

Active configuration profiles. For each profile `p`, the overlays
`application-p.properties` and `application-p.yml` are merged over the base configuration.
Resolution precedence (read by `crates/platform-core`): the `APP_PROFILES_ACTIVE`
environment variable → the `-Dapp.profiles.active=...` process override → this key in the
consolidated configuration.

!!! note "Rust port"
    Renamed from the Java original's `SPRING_PROFILES_ACTIVE` / `spring.profiles.active` —
    Spring is not ported, so the port uses the generic names outright (a rename, not an
    alias). The mechanism and precedence are unchanged, so profile overlay files
    themselves port without modification.

#### `yaml.preload.override`

| Type | Default |
|---|---|
| string (comma-separated locations) | — |

Optional list of override-file locations (`classpath:/...` or `file:/...`) that rename,
fan out, or re-tune the `instances` of any `#[preload]` route at deploy time — **without
recompiling** (the Java operational surface, ported with identical semantics). A missing
or malformed file is logged and skipped, so a deployment can chain optional locations.
Each file carries a top-level `preload` list; every entry names an `original` route
declared in a `#[preload]`, a `routes` replacement list, an optional `instances` count,
and an optional `keep-original: true` that adds the original back into the set:

```yaml
preload:
  - original: "hello.world"
    routes:
      - "hello.one"
      - "hello.two"
    instances: 20
    keep-original: true
```

Across multiple files the route sets for the same `original` are UNIONed and the first
file to set `instances` wins. Applied at boot between inventory collection and
registration; `env_instances` resolution happens first, then a matched override replaces
the route list (sorted) and — when its `instances` is positive — the resolved count,
logged as `Preload [original] as [routes], instances old to new`. Read by
`crates/platform-core` (AutoStart).

## Application identity

#### `application.name`

| Type | Default |
|---|---|
| string | `application` |

The application name (`Platform::name()`), shown in startup logs and the `/info` actuator
response. Read by `crates/platform-core`.

!!! note "Rust port"
    The Java `spring.application.name` fallback is retired along with the other Spring
    names; `application.name` is the only key consulted.

#### `info.app.version`

| Type | Default |
|---|---|
| string | the platform-core crate version |

Application version string shown in the `/info` actuator response. Read by
`crates/platform-core` (actuator).

#### `info.app.description`

| Type | Default |
|---|---|
| string | the application name |

Application description shown in the `/info` actuator response. Read by
`crates/platform-core` (actuator).

## Server and REST automation

#### `rest.automation`

| Type | Default |
|---|---|
| boolean | `false` |

Enables the REST automation engine: the HTTP server starts and serves the endpoints
declared in `rest.yaml`. Read by `crates/platform-core` (application lifecycle). The HTTP
server also starts when at least one `#[websocket_service]` is registered, even with this
key off.

#### `rest.server.port`

| Type | Default |
|---|---|
| int | `8085` |

Listening port of the REST automation server. `0` binds an ephemeral port (tests and
embedders recover the assigned port through `automation::server_address()`). Read by
`crates/platform-core`; also read by `crates/knowledge-graph` to render the websocket
workbench page URLs.

#### `yaml.rest.automation`

| Type | Default |
|---|---|
| string (location) | `classpath:/rest.yaml` |

Location of the REST endpoint configuration file. Read by `crates/platform-core`
(automation server) at HTTP server start.

!!! note "Rust port"
    A single location — the Java comma-separated multi-file merge is not ported. Static
    content is always served from the application's `resources/public` folder (the Java
    `static.html.folder` key is not ported), and the `static-content.filter` /
    `static-content.no-cache-pages` blocks are `rest.yaml` sections here, not application
    configuration keys.

#### `websocket.idle.timeout`

| Type | Default |
|---|---|
| int (seconds) | `60` |

Idle expiry for websocket connections, in seconds (floor 10). A connection with no traffic for
this long is closed with code 1003. Read by `crates/platform-core` (websocket server). The
Playground web UI pings every 20 seconds to stay inside it, and the AI companion broker does the
same; a browser that throttles a background tab stops the pings, so that tab's session closes here.

## HTTP client

#### `http.client.connection.timeout`

| Type | Default |
|---|---|
| int (milliseconds) | `5000` |

Connection timeout of the built-in async HTTP client (`async.http.request`). Read by
`crates/platform-core` (automation). The per-request time-to-live is separate — it travels
as the `x-ttl` header on the request event (default 30 seconds; see
[Reserved Names & Headers](reserved-names-and-headers.md)).

#### `yaml.event.over.http`

| Type | Default |
|---|---|
| text (config location) | `classpath:/event-over-http.yaml` |

Location of the optional **declarative Event-over-HTTP routing map**. Each `event.http[]`
entry in the file maps a route name to a peer's `/api/event` endpoint (with optional
per-target security headers such as `authorization`), and every `PostOffice`
`send`/`request` to that route is then forwarded over HTTP transparently — user code
cannot tell a remote route from a local one. An absent file simply disables the feature.
`${...}` references (environment variables, base configuration keys) resolve inside the
values. Read by `crates/platform-core` (automation) on first use. See the
[Event over HTTP guide](event-over-http.md#event-over-http-by-configuration) for the file
format and forwarding semantics.

## Tracing and observability

#### `http.trace.id.header`

| Type | Default |
|---|---|
| string (header name) | `X-Trace-Id` |

The HTTP header recognized inbound (when no W3C `traceparent` is present — a well-formed
`traceparent` always takes precedence) and emitted outbound by the async HTTP client as
the trace id. Read by `crates/platform-core` (REST automation server and HTTP client). A
`rest.yaml` endpoint entry may override the header name per endpoint with its optional
`trace.id.header` key.

#### `http.correlation.id.header`

| Type | Default |
|---|---|
| string (header name) | `X-Correlation-Id` |

The HTTP header carrying the **business correlation-id**. Captured at the REST automation
edge (a fresh dash-less UUID is generated when absent), exposed to the target function as
the read-only `my_correlation_id` request header, preserved by the flow engine, propagated
on every `PostOffice` send/RPC inside a traced request, and emitted by the async HTTP
client on downstream calls. Read by `crates/platform-core` (server and HTTP client) and
`crates/event-script` (flow adapter). A `rest.yaml` endpoint entry may override the header
name per endpoint with its optional `correlation.id.header` key.

#### `http.traceparent.header`

| Type | Default |
|---|---|
| string (header name) | `traceparent` |

The HTTP header name carrying the **W3C trace context** (the full `traceparent` value:
trace-id, parent span-id and flags). When customized, outbound HTTP calls (the async HTTP
client and Event-over-HTTP) stamp the same W3C value under **both** names. Inbound, the
**standard `traceparent` always wins** — the custom name is read only when the standard
header is absent: a well-formed standard traceparent means the caller already speaks
W3C/OTel, so a proprietary header alongside it is residual and safely ignored. Read by
`crates/platform-core` (REST automation server, HTTP client and Event-over-HTTP client).
Overridable per endpoint with `traceparent.header` in a `rest.yaml` entry.

> **Our position: use the standard.** `traceparent` is the W3C Trace Context header that
> OpenTelemetry and the wider observability ecosystem interoperate on, and the framework
> implements it as the default with zero configuration. This optional setting exists for
> **backward compatibility with legacy systems only** — an intermediary (typically an API
> gateway with a header allow-list) or an upstream convention that cannot be fixed promptly.
> **Departure from the standard is discouraged:** a renamed carrier is invisible to
> standards-compliant tooling (OpenTelemetry SDKs, service meshes, APM agents) and every
> participant must be configured alike. Treat a custom name as a temporary bridge, and plan
> the migration back to the standard header (e.g. fixing the gateway allow-list).

#### `skip.rpc.tracing`

| Type | Default |
|---|---|
| string (comma/space-separated routes) | `async.http.request` |

Route names whose RPC calls produce no caller-side `round_trip` trace record — an RPC to a
listed route folds into the calling function's span (the telemetry plumbing itself is always
excluded from recording). A callback-mode execution of a listed route — the Event-over-HTTP
stream relay's client leg — still records its own span, parented onto the sender. Read by
`crates/platform-core` (the caller-side RPC record).

#### `otel.forwarding` {#otel-forwarding}

| Type | Default |
|---|---|
| boolean | `false` |

**Master switch for OpenTelemetry trace forwarding.** Linking the `mercury-opentelemetry-forwarder`
crate registers nothing: the forwarder is `#[optional_service("otel.forwarding")]`, and the
`distributed.trace.forwarder` route exists only when this is `true`. Set it per environment in
`application.yml`, or at launch with the runtime override `-Dotel.forwarding=true`. Read by
`extensions/opentelemetry-forwarder`; see [Observability](observability.md#otel-forwarder).

#### `otel.exporter.otlp.endpoint`

| Type | Default |
|---|---|
| string (URL) | `http://localhost:4318/v1/traces` |

The OTLP/HTTP traces endpoint the forwarder exports spans to — the full URL including the
signal path (`.../v1/traces`; a vendor base URL alone answers 404, which the forwarder's
diagnostic says). Read by `extensions/opentelemetry-forwarder`.

#### `otel.exporter.otlp.timeout`

| Type | Default |
|---|---|
| int (ms) | `10000` |

Per-export timeout of the OTLP request. Read by `extensions/opentelemetry-forwarder`.

#### `otel.exporter.otlp.headers`

| Type | Default |
|---|---|
| string (comma-separated `key=value` or `key: value`) | — |

Request headers of every export — **where the backend credential goes** (`Authorization: Api-Token …`
for Dynatrace, `X-SF-Token: …` for Splunk). Source it from environment variables with **no default**
so no secret is hard-coded; an unset variable resolves to nothing, which parses to no headers. Each
pair is split on the first `=` or `:`; values are never logged. **Re-read on every export**, so a
credential published later as a runtime override takes effect without a restart. Read by
`extensions/opentelemetry-forwarder`.

#### `otel.service.name`

| Type | Default |
|---|---|
| string | `application.name`, else `mercury` |

The `service.name` resource attribute stamped on every exported span — how traces are grouped in
the backend. Read by `extensions/opentelemetry-forwarder`.

#### `otel.exporter.otlp.compression`

| Type | Default |
|---|---|
| string | `none` |

Accepted for parity with the Java module, which also offers `gzip`. This engine honours only
`none`: a `gzip` setting logs a warning at start-up and exports uncompressed (the payload is one
span per request). Read by `extensions/opentelemetry-forwarder`.

#### `otel.exporter.otlp.connect.timeout`

| Type | Default |
|---|---|
| int (ms) | — |

A Java-module key with **no effect on this engine** (a warning at start-up says so): the connect
phase of every export is governed by the platform HTTP client's `http.client.connection.timeout`.

## Logging

#### `log.format`

| Type | Default |
|---|---|
| `text` \| `json` \| `compact` | `text` |

Application log output format: `text` is a plain console line; `json` pretty-prints each
record; `compact` emits single-line jsonl records (no CR/LF within a record). Both JSON
forms carry the application log context block (on by default — see `app.log.context`).
Read by `crates/platform-core` (logging). Switch at launch with `-Dlog.format=json`.

#### `app.log.context`

| Type | Default |
|---|---|
| boolean | `true` |

Turns the [application log context](observability.md#log-context) on or
off. When on (the default), the structured JSON formats (`log.format=json` or `compact`)
stamp a `context` block — correlation id, trace/span ids, service name — into every log
line a traced function emits, using the built-in `default-log-context.yaml` template.
Provide your own `app-log-context.yaml` on the resource path to replace the template, or
set this key to `false` to opt out. Read by `crates/platform-core` (logging).

#### `log.level`

| Type | Default |
|---|---|
| `error` \| `warn` \| `info` \| `debug` \| `trace` \| `off` | `info` |

Process log level. The `RUST_LOG` environment variable, when set, wins over this key. Read
by `crates/platform-core` (logging).

The trace record that `distributed.tracing` writes for each function of a traced request
does not follow this level: it is written at any level, `off` included. The `tracing` flag
of a REST entry decides whether a request is traced.

`debug` and `trace` are development settings. They turn on the lines of every crate that
logs through the `log` facade, the HTTP, Kafka and Redis clients among them, and the engine
masks nothing in those lines. Keep the level at `info` or above wherever real credentials
or personal data are in use
([What the log holds, and what the engine masks](observability.md#log-content)).

!!! note "Rust port"
    A port addition — the Java original configures levels through log4j2 XML instead.

### `app-log-context.yaml` (optional resource file)

| Type | Default |
|---|---|
| resource file | absent (the built-in `default-log-context.yaml` applies) |

Replaces the built-in log-context template entirely. Its `context:` section maps an
output key of your choice to a reserved `$token` (`$cid`, `$traceId`, `$tracePath`,
`$spanId`, `$parentSpanId`, `$service`, `$utc` — resolved live per line), a
`${ENV:default}` substitution (resolved once at load), or a literal. Keys that resolve to
nothing are omitted. A template that maps `$utc` to no key gets it added as `timestamp`
(`utc` if `timestamp` is taken), so the block always carries a UTC time. Business
key-values added with `PostOffice::update_context` join the same block — the reserved names
in both spellings (`traceId` / `trace_id`, …) are refused, and a template key is never
shadowed. When this file is absent, the built-in default template (the seven standard
trace-context keys, in snake_case: `cid`, `trace_id`, `trace_path`, `span_id`,
`parent_span_id`, `service`, `timestamp`) applies — see `app.log.context` above to switch the
feature off. Read by `crates/platform-core` (logging).

## Actuators and health

#### `show.env.variables`

| Type | Default |
|---|---|
| string (comma-separated names) | — |

Environment variable names to expose through the `/env` actuator endpoint. Read by
`crates/platform-core` (actuator).

#### `show.application.properties`

| Type | Default |
|---|---|
| string (comma-separated keys) | — |

Application configuration keys to expose through the `/env` actuator endpoint. Read by
`crates/platform-core` (actuator).

#### `mandatory.health.dependencies`

| Type | Default |
|---|---|
| string (comma-separated routes) | — |

Route names of health-check functions that must all report healthy for `/health` to return
HTTP 200. Read by `crates/platform-core` (actuator).

#### `optional.health.dependencies`

| Type | Default |
|---|---|
| string (comma-separated routes) | — |

Route names of health-check functions whose failure is reported in the `/health` response
without failing it. Read by `crates/platform-core` (actuator).

## Performance and back-pressure

#### `worker.instances.actuator.services`

| Type | Default |
|---|---|
| int | `5` |

Worker-instance count for the whole actuator family (`/info`, `/info/routes`, `/env`,
`/health`, `/livenessprobe`). The default is a rule of thumb; operations teams fine-tune
it in QA/Perf environments before promoting to production, and `/info/routes` displays the
effective counts. The key name is shared with the Java engine (whose actuators are one
aliased class keyed by its primary route `actuator.services` — that route itself is not
ported), so one runbook line tunes both engines. A non-numeric value falls back to the
default (`env_instances` semantics). Read by `crates/platform-core` at boot.


#### `worker.instances.no.op`

| Type | Default |
|---|---|
| int | `500` |

Worker-instance count of the built-in `no.op` echo function. Read by `crates/platform-core`
(application lifecycle).

!!! note "Rust port"
    The Java generic `worker.instances.<route>` override pattern is not ported. A function's
    instance count is configuration-driven through the `env_instances` parameter of its own
    `#[preload]` attribute instead (see the [Macros Reference](macros-reference.md)).

#### `elastic.queue.dispatch.mailbox.size`

| Type | Default |
|---|---|
| int | `1024` |

Capacity of each route manager's inbound mailbox (floor 20). When it fills, senders await —
reactive back-pressure, not drops. Read by `crates/platform-core` (platform registry).

#### `elastic.queue.segment.size.bytes`

| Type | Default |
|---|---|
| int (bytes) | `16777216` |

Segment-file size of the elastic queue's disk spill (minimum 512). The first 20 events of a
burst are held in memory before spilling. Read by `crates/platform-core` (elastic queue).

#### `transient.data.store`

| Type | Default |
|---|---|
| string (path) | `/tmp/reactive` |

Base directory for the elastic-queue overflow buffer that absorbs event bursts when
consumers are slower than producers. Read by `crates/platform-core` (elastic queue).

#### `running.in.cloud`

| Type | Default |
|---|---|
| boolean | `false` |

When `false`, a per-instance subdirectory (`<application.name>-<origin>`) is created under
`transient.data.store`, removed at a graceful shutdown, and expired sibling stores are swept at
startup. When `true`, the path is used as-is (for ephemeral containers). Read by
`crates/platform-core` (elastic queue).

## Serialization

#### `serializer.null.transport`

| Type | Default |
|---|---|
| boolean | `false` |

Null handling at every boundary — the wire (JSON HTTP responses, websocket frames,
outbound HTTP request bodies, the MsgPack envelope encoder) **and every in-memory
event-bus hop**. Default `false`: null **map** key-values are omitted — absent means null,
and a receiving function sees the key absent regardless of delivery path. Set `true` when
a downstream must distinguish "key present with null value" from "key absent". Only map
key-values are affected — array elements (including nulls) are always kept so ordering is
preserved, and an empty `[]` or `{}` is a real value, never treated as null. Read once at
startup by `crates/platform-core` (serializer) and cached for the process lifetime.

!!! note "Port note"
    Since increment 58 the strip is applied deterministically on every hop, exactly like
    the Java engine (which serializes every bus message). Earlier Rust builds stripped
    only when back-pressure spilled an event to disk, so null visibility could vary with
    load — that nondeterminism is gone.

## Event Script (flow engine)

#### `yaml.flow.automation`

| Type | Default |
|---|---|
| string (location) | `classpath:/flows.yaml` |

Location of the flow manifest, compiled at startup by the flow compiler (a
before-application hook at sequence 5). The manifest lists the flow definition files and
where to find them:

```yaml
flows:
  - 'hello-flow.yml'

location: 'classpath:/flows/'
```

`location` inside the manifest defaults to `classpath:/flows/`. Read by
`crates/event-script` (compiler).

#### `max.model.array.size`

| Type | Default |
|---|---|
| int | `1000` |

Ceiling for a **dynamically resolved** array index on the right-hand side of a data
mapping (a `[model.x]` index) — a mapping whose resolved index exceeds it fails instead of
allocating an arbitrarily large state-machine array. Literal numeric indices are not
capped (same as the Java engine). Read once by `crates/event-script` (task executor).

!!! note "Port note"
    Added in increment 52 (parity remediation): the key existed in the Java engine from
    the start, and the syntax guide already described it — the Rust executor now enforces
    it.

## Kafka flow adapter and notification {#kafka-flow-adapter}

The opt-in `mercury-minimalist-kafka` crate — see the [Minimalist Kafka guide](minimalist-kafka.md).
Every key is read by `crates/minimalist-kafka`.

#### `yaml.kafka.flow.adapter`

| Type | Default |
|---|---|
| string (location) | — |

Location of the inbound adapter YAML (`kafka-flow-adapter.yaml`: the `consumer:` binding list).
Unset = no adapter consumer starts. The file's values support `${ENV_VAR:default}` substitution.

#### `kafka.producer.enabled`, `kafka.consumer.enabled`

| Type | Default |
|---|---|
| boolean | `true` |

Vetoes, not triggers: only the literal `false` switches a client off. A binding with `dlq-topic`
while the producer is off fails the deployment at startup; with the consumer off, `kafka.health`
probes through the producer template.

#### `kafka.producer.properties`, `kafka.consumer.properties`

| Type | Default |
|---|---|
| string (comma-separated locations) | `classpath:/kafka-producer.yml, classpath:/kafka-producer.properties` / the consumer twin |

The client templates: librdkafka parameter names (`bootstrap.servers`, `security.protocol`,
`sasl.*`, `ssl.*`, `acks`, `auto.offset.reset`, `group.protocol`), `${ENV_VAR:default}`
substitution. A single location is normal; a comma-separated list is a fallback chain. JVM-only keys
are ignored with a startup log line naming each one. The producer's own settings - `acks`, `linger.ms`,
`enable.idempotence` and the others - are lines of the producer template, with librdkafka's defaults:
[tuning the producer](minimalist-kafka.md#producer-tuning) gives what each decides and when to change one.

#### `kafka.dlq.timeout.ms`

| Type | Default |
|---|---|
| integer (milliseconds) | `10000` |

Confirm-write deadline for the dead-letter publish. Flow processing has no timeout knob — the flow's
own `ttl` is the deadline.

#### `kafka.flow.max.retries`, `kafka.flow.retry.backoff.ms`

| Type | Default |
|---|---|
| integer | `3` / `500` |

Retry attempts before dead-lettering, and the pause between attempts. Together with the slowest
reachable flow/task `ttl` they derive each binding's `max.poll.interval.ms`.

#### `kafka.correlation.id.header`, `kafka.trace.id.header`, `kafka.traceparent.header`

| Type | Default |
|---|---|
| string (header name) | `cid` / — / `traceparent` |

The record headers carrying the business correlation id, an optional legacy trace id, and the W3C
trace context — both directions. Each has a per-binding override in the adapter YAML
(`correlation.id.header`, `trace.id.header`, `traceparent.header`).

#### `kafka.health.timeout`, `kafka.health.startup.grace`

| Type | Default |
|---|---|
| duration | `5s` / `30s` |

The `kafka.health` probe's round-trip deadline, and how long `/health` reports the placeholder
status while the client warms up.

#### `schema.registry.url`

| Type | Default |
|---|---|
| string (URL) | — |

The Confluent Schema Registry; unset = schema features off (raw bytes on the wire). The feature
switch for `schema.enabled` bindings and the `subject` header of `simple.kafka.notification`.

#### `schema.registry.properties`

| Type | Default |
|---|---|
| string (comma-separated locations) | `classpath:/schema-registry.yml, classpath:/schema-registry.properties` |

The registry client template: authentication (`bearer.auth.*`, `basic.auth.*`), the Confluent
Cloud headers, the request retry (`max.retries`, `retries.wait.ms`, `retries.max.wait.ms`, default
3, 1000 and 20000) and the `latest` cache (`latest.cache.ttl.sec`, default 60), with the Confluent
client's keys, interpreted by name; unknown keys are logged as ignored.

#### `schema.registry.version.cache.ttl`

| Type | Default |
|---|---|
| duration | `10d` |

TTL of the pinned subject+version resolutions (positive results only, bounded to 3000 entries, cleared at
startup). A schema fetched by id is cached for the life of the process, and a subject's `latest` for
`latest.cache.ttl.sec` in the registry client template (60 seconds by default).

#### `schema.registry.cache.ttl`

| Type | Default |
|---|---|
| duration | — (retired) |

**Retired**, as on the Java engine: it timed the cache of schemas by id and of `latest`. A value an
application still sets is passed on as `latest.cache.ttl.sec` (in seconds, with a warning at startup) unless
the registry client template sets that key itself; set `latest.cache.ttl.sec` in `schema-registry.yml`
instead. The same holds for every prefix (`schema.registry.consumer.cache.ttl` included).

#### `schema.registry.serde.json.fail.invalid.schema`

| Type | Default |
|---|---|
| boolean | `false` |

Validate JSON documents against their registered schema on both produce and consume (Confluent's
`json.fail.invalid.schema`). Other `schema.registry.serde.*` keys have no analog here (CSFLE is not
supported) and are logged as unsupported.

#### `schema.registry.consumer.properties`

| Type | Default |
|---|---|
| string (comma-separated locations) | — (the flow adapter shares the producer's codec) |

Opt-in [separate Schema Registry identity for the consumer side](minimalist-kafka.md#schema-consumer-identity).
When it names a registry client template, the Kafka flow adapter decodes with its own codec built under the
`schema.registry.consumer` prefix — the same `schema.registry.url`, that template, its own caches
(`schema.registry.consumer.version.cache.ttl` for pinned versions) — for an installation that grants registry access per direction
(separate produce and consume identity pools). The consume identity lives in the template on this engine.
Unset or blank: unchanged, one shared codec; `schema.registry.url` remains the feature switch.

## Knowledge graph and Playground

#### `app.env`

| Type | Default |
|---|---|
| string | `dev` |

The environment gate for the Playground developer surface. The interactive services — the
command grammar, the graph traveler, the websocket UI, the AI-companion endpoints, uploads,
inspection, and the mock functions — are each declared with
`#[optional_service("app.env=dev")]` and register only when this key is `dev`. Any other
value (e.g. `${APP_ENV:dev}` resolved to `prod`) runs graphs only through
`POST /api/graph/{graph-id}`, and the web application shows its home view instead of the
Playground: the application reports the mode in its answer to `GET /api/ui/config`
(`get.ui.config`), and the entry page (`get.index.html`, `/template/webapp.html`) is the same in
every environment. An absent `app.env` is no development mode either, so a production deployment
never shows the Playground UI. Read by `crates/knowledge-graph`.

#### `playground.panel.name` {#playground-panel-name}

| Type | Default |
|---|---|
| string | none - the panel shows `Minigraph Playground` |

Renames the Minigraph Playground panel, the heading in its top-left corner. It applies in dev mode
(`app.env=dev`), where the web application shows the Playground; the browser tab's title and the
JSON-Path playground keep theirs. A blank value keeps the default. Set it in `application.yml` or at
launch, `-Dplayground.panel.name='My Awesome Dev Dashboard'`. The engine reports the name to the web
application in its answer to `GET /api/ui/config`, and the web application shows it, as text, in
place of its built-in title. Read by `crates/knowledge-graph` (`get.ui.config`).

#### `inbox.ui.enabled` {#inbox-ui-enabled}

| Type | Default |
|---|---|
| boolean | `false` |

Offers the Inbox page - the page of the [ask-a-person protocol](ask-a-person-protocol.md)'s Inbox
dashboard, at `/inbox` - in dev mode and outside it. With `true` the engine names `inbox` among the
modules of `GET /api/ui/config`, so that the web application shows the page, and registers the relay:
the functions `relay.inbox.*`, each declared with `#[optional_service("inbox.ui.enabled=true")]`,
which forward the page's calls under `/api/inbox/` to the dashboard's functions and return each reply
as it came. For any other value, and for none, the functions do not register, their `rest.yaml`
entries are skipped with a warning at start-up, and the calls answer 404.

The dashboard runs in a language pack, and the engine reaches each of its functions through
[`yaml.event.over.http`](#yamleventoverhttp): the routes `inbox.config`, `inbox.messages`,
`inbox.message`, `inbox.events`, `inbox.answer`, `inbox.comment`, `inbox.transcripts` and
`inbox.transcript`, each mapped to the dashboard's event endpoint. A route that the map does not name
answers 503 with the route's name, and a warning at start-up lists such routes. The application's
`rest.yaml` carries one entry for each call, with the dashboard's function behind `relay.` -
`relay.inbox.messages` for `GET /api/inbox/messages` - the `stream: true` entry of
`GET /api/inbox/events`, and two entries that bind `get.index.html` to `/inbox` and `/inbox/*`. The
Playground example (`examples/minigraph-playground`) has all of it. The relay reads no header: the
dashboard resolves who is at the page from each request
([Inbox Dashboard API](https://accenture.github.io/mercury-composable/guides/inbox-dashboard-api/)).
Read by `crates/knowledge-graph` (`get.ui.config` and the relay).

#### `big.decimal.precision` {#big-decimal-precision}

| Type | Default |
|---|---|
| integer (0 to 1000) | `6` |

The most decimal places a `graph.math` [`DECIMAL` statement](knowledge-graph/skills-reference.md#math-decimal)
result may carry when its node sets no `precision` of its own. A result with more decimal places is rounded
`HALF_UP` to the limit; one with fewer keeps its computed scale, so the setting never pads a result. The limit
applies to each statement's result, not to the arithmetic inside the expression (a non-terminating quotient
keeps its 34 significant digits until the statement ends). A node overrides it with `precision=<n>` in the
same range. The setting exists so that inputs from several sources, each with its own number of decimal
places, leave every result under one rounding policy (the Java engine's ADR-0034; the same rule on both
engines). A value outside the range or not a whole number fails the first `DECIMAL` statement with an error
naming the key. The `f:decimal*` plugins of Event Script are not affected; `f:decimalRound` states their
rounding. Read by `crates/knowledge-graph` (`graph.math`).

#### `graph.model.automation`

| Type | Default |
|---|---|
| string (comma-sep manifest paths) | — (unset = no deployed graphs) |

Location of the graph manifest — a `graphs:` list of graph ids plus an optional
`location` entry naming the deployed-graph folder (default `classpath:/graph`; `file:/`
or `classpath:/`, the flows.yaml convention). Since 4.12.19 the property accepts a
comma-separated list of manifests, each carrying its own location, and when two manifests
list the same graph id the later manifest wins — its copy replaces the earlier one, and if
that copy is rejected the id is not executable (a manifest that cannot be loaded is skipped
with a warning). The manifest is the **CompileGraph quality gate and the only door to
deployed execution**: a graph is executable at `POST /api/graph/{graph-id}` only when listed
AND passing the gate at startup — failed or unlisted graphs answer HTTP-404 as if they do not
exist. When unset or empty, a startup warning notes that no deployed graph models will be
executable (the Playground dry-run surface is unaffected). Set it for one run with the `-D`
program argument — `cargo run -p minigraph-playground -- -Dgraph.model.automation='classpath:/graphs.yaml, file:/tmp/graph/deploy/graphs.yaml'`
keeps the bundled graphs and deploys an exported graph from a `file:/` manifest beside them
without a rebuild (the [rapid-prototyping path](knowledge-graph/ai-agent-guide.md#deploy-without-rebuild)).
Read by `crates/knowledge-graph` (compiler).

**Packaged sets (ADR-0027).** Beside its `graphs`, a manifest may list `sets` — graph sets packed as
`<set>.pack` ([the canonical package](canonical-package-format.md#graph-sets)), read from the manifest's
`location` — and must then name an `unpack` folder: a `file:/` location the application can write, where the
loader writes every graph of a set as `<unpack>/<graph-id>.json` before the gate reads it. A `classpath:` value,
the Playground's temp folder (`location.graph.temp`) or a folder inside it, the hot deployment folder
(`location.graph.deploy`, below) or a folder inside or above it, and a folder another manifest already uses are refused:
`sets` need a writable `unpack` folder of their own, and without one the manifest's sets are skipped with an ERROR while
its loose graphs still compile. A graph set deployed to the running engine (hot deployment, `graph.hot.deploy`) is not
listed in any manifest: the hot folder's own records are its allowlist, and a configured manifest owns its ids and one
hot-deployed set owns an id — a set that carries a bundled graph's id, or an id another hot-deployed set holds, is
refused with 409 and the owner named.

```yaml
graphs:
  - 'tutorial-1'
location: 'classpath:/graph'          # where <graph-id>.json AND <set>.pack are read from

sets:
  - 'settlement'                      # <location>/settlement.pack
unpack: 'file:/opt/graphs/unpacked'   # required with sets: file:/ only, read-write, one manifest per folder
```

At startup each set is read strictly and its names are checked before any path is built — every entry is
`<graph-id>.json`, the root node is named after its id, an optional `graph_id` names one of the entries — so a set
with a crafted entry name is rejected before any file is written. Its graphs are then unpacked and pass the gate
like any deployed graph, and a set registers all of its graphs or none: one rejected graph leaves none of its set
executable, and the ERROR names every failure. A manifest's sets compile right after its own graphs, in the order
listed, and the precedence rule above holds across sets — a later copy in compile order owns a duplicate id, and
a duplicate that involves a set is logged as an ERROR (between loose manifests it stays a warning). The loader
writes a generated manifest, `<unpack>/graphs.yaml`, listing the graphs it deployed and every file it wrote, so
the next start removes a graph a new version of the set no longer holds and touches no other file; the generated
manifest is the implicit next entry of the automation list — logged at every start, never added to the property —
which is why `list graphs` shows a set's graphs with their set and version (`tutorial-1 (set settlement, version
1.0.0)`) and `import graph from <id>` finds the unpacked copy. The startup log reads `Deployed set settlement
(version 1.0.0) from file:/... - 2 graphs into file:/opt/graphs/unpacked`; a set that cannot be read (a missing
or non-canonical file) is skipped with an ERROR and the other sets still deploy. The graph packager and the
Playground's **Graph set packaging** panel write the file; a deployment is still a restart. Read by
`crates/knowledge-graph` (`graph_set_loader`).

> The former `location.graph.deployed` key is **retired** — the manifest carries the
> location of its own models. A leftover value logs an obsolete-key startup warning.

#### `graph.schema.validator` {#graph-schema-validator}

| Type | Default |
|---|---|
| string (route name) | `graph.schema.validator` |

The function both walkers call for the **assumed validation step** of [the graph
contract](knowledge-graph/graph-contract.md#validation): when a root node carries a `schema`
property, the executor and the Playground's traveler send `{body, header, schema}` to this route as
the first thing at the root on every run, before the root's own skill, and stage a failure under the
root as the standard task error path (HTTP 400 with every violation, or the root's `exception=`
handler). The default is the built-in validator of the closed OpenAPI 3.0 subset
(`schema::validate_request`); a substitute names another function with the same contract —
`{valid: true}` on success, a 400 whose error is the violation message on failure — for an
installation that wants a different vocabulary or an audit hook. Nothing is written into the graph
for the step, so a substitute applies to every graph of the application at once; set it for one run
with the `-D` program argument. Read by `crates/knowledge-graph`.

#### `location.graph.temp`

| Type | Default |
|---|---|
| string (path) | `/tmp/graph` |

The Playground draft-graph scratch folder. Must be on the local file system
(`classpath:` is rejected because of read/write requirements); a `file:` prefix is
accepted and stripped. Invalid values fall back to the default. Read by
`crates/knowledge-graph` (Playground commands).

#### `location.graph.deploy`

| Type | Default |
|---|---|
| string (`file:/` path) | `file:/tmp/deploy` |

The hot deployment folder (RFC-0017 in the Java repository's register): where a graph set deployed to the *running*
engine lives — per set, the package `<id>.pack`, one `<graph-id>.json` per graph, and the engine-written record
`<id>.deployed.yaml` (set, version, SHA-256, time, graphs, files). It must be a `file:/` folder the application can
write, outside the Playground's temp folder (`location.graph.temp`) and outside every manifest's `unpack` folder - a folder
that meets the temp folder, or that the application cannot write, turns hot deployment off for the run with an ERROR and
the entries answer 503, while one that meets a manifest's `unpack` folder refuses that manifest's sets at startup with an
ERROR, since the hot folder is configured first; mount
it as a persistent volume to survive a restart, since at startup the engine re-registers every set whose record the
folder holds, from the bytes the record's digest vouches for, through the same gate as a bundled graph. The records are
the allowlist: a package copied into the folder by hand is ignored with a WARN, so the deploy entry is the only door at
run time as the manifest is at startup. Read only when `graph.hot.deploy` is on. On a
developer's machine `/tmp` is cleared at reboot, so point the key at a folder under the home directory when a deployment
should outlive one. Read by `crates/knowledge-graph` (`hot_deployment`).

Every instance over the same folder converges on demand, with no poll: a registry lookup for a hot-deployed graph reads
its set's record and reconciles the set when the record changed or is gone, and a lookup for an unknown id checks whether
a record of that name exists — a set is registered, replaced or removed as a unit, in one swap, so a run never sees half
of it. Real time is the volume's: a network volume with attribute caching shows a change after its cache window.

A folder that every instance mounts is the folder mode, which suits local development and tests. For production the
recommendation is a deployment store (`graph.hot.store=redis`, below): this folder is then an instance's own working
copy, and no volume is mounted for it.

#### `graph.hot.deploy`

| Type | Default |
|---|---|
| boolean | `false` |

The one switch of hot deployment: on, a graph set may be deployed to the running engine and removed from it. It
registers three entries and makes the engine read the hot folder at startup and on demand:

- `POST /api/graph-set/deploy` — a certified graph set (`<set>.pack`, named after its one main graph) sent as
  `application/octet-stream`, an optional `X-Graph-Set-SHA256` header checked against the bytes, the set read strictly,
  every graph through the deployment gate, registered all or none in one swap;
- `POST /api/graph-set/undeploy/{graph-id}` — the set named by its main graph leaves the registry in one swap, its
  record is deleted first and then its files. A bundled graph is never undeployed this way (404): removing one is a
  rebuild;
- `GET /api/graph-set/deployed` — the deployed sets, with a status per set.

With a deployment store (`graph.hot.store`, below) a fourth entry is served, `POST /api/graph-set/sync`, which
makes every instance of the application equal to the store.

Off, the functions do not register, REST automation skips their entries at startup
(`Skip optional deploy.graph.set (condition: graph.hot.deploy=true)` in the log) and the URLs answer 404 as
any unknown path does, and the engine behaves exactly as before. 503 is the answer of a deploy, an undeploy and the
list when the switch is on but the engine turned hot deployment off for the run; the message names the key and the
reason - a folder that is refused (`location.graph.deploy`, above), or a durable copy that is not there
(`graph.hot.store`, below). One artifact ships; the installation decides per
environment (`-Dgraph.hot.deploy=true`). The Playground's packaging panel has a Deploy view for dev mode, and the starter
template's `scripts/deploy-graph-set.mjs` and `undeploy-graph-set.mjs` serve an engine without the Playground; with a
deployment store the view has a Sync action, and the deploy script's `--folder` seeds the store from a folder of
packages and its `--sync` posts the sync.

#### `graph.hot.undeploy`

**Retired.** Through 4.12.33 it was a second switch, which registered the undeploy entry. `graph.hot.deploy` is now
the one switch for deploy, undeploy and the list, and this key decides nothing. A configuration that still sets it
gets a WARN at startup that names the one switch and says what the run does:

| Settings through 4.12.33 | Now |
|---|---|
| deploy `true`, undeploy `true` | unchanged |
| deploy `true`, undeploy `false` | the undeploy entry is served |
| deploy `false`, undeploy `true` | hot deployment is off: no hot-deployed set is served, and none can be removed |
| both `false` | unchanged |

The third row was a frozen release with an emergency exit: nothing new entered, and a removal was one request away.
An installation that wants it turns `graph.hot.deploy` on and refuses the deploy path at its gateway. Remove the key
from the configuration in every case.

#### `graph.hot.store`

| Type | Default |
|---|---|
| string (`folder` or `redis`) | `folder` |

The durable copy of the hot-deployed sets, read when `graph.hot.deploy` is on. `folder` is the hot folder
(`location.graph.deploy`): every instance of the application mounts the same one, and a restart re-registers from it.
`redis` is a deployment store, which holds the sets' records and packages in place of the folder and announces every
change to the instances; the folder then is each instance's own working copy. The engine ships no store: one is
installed by an extension, `minigraph-deploy-redis` for this value. With `redis` and no such extension linked into
the application (*Rust port*: the crate `mercury-minigraph-deploy-redis`, where the Java engine finds the extension
on its classpath), or with any other value, the engine turns hot deployment off for the run with an ERROR that says
which, and a deploy, an undeploy and the list answer 503 with the same reason. The value is read without regard to
case.

**Which value to use.** `folder` is for local development and for tests: one engine and one folder, with nothing
else to run, which is why it is the default. **`redis` is the recommendation for production.** It follows the
cloud-native principle that a pod's local storage is ephemeral: the folder of `location.graph.deploy` is then an
instance's own working copy, which it may lose, and the installation needs no network file system and no shared
persistent volume.

**With `redis`** (the `mercury-minigraph-deploy-redis` crate, which builds on `mercury-redis-connection`):

- The store is two Redis hashes that never expire and a third for ownership, in one hash slot of a Redis Cluster:
  `graphset:{<namespace>}:records` (set name to the set's record), `graphset:{<namespace>}:packs` (set name to the
  package's bytes) and `graphset:{<namespace>}:owners` (graph id to the set that owns it). A deployment or an
  undeployment is one script: it writes or removes the package and the record and publishes the event, so no
  change is left unannounced.
- Every change is published on the channel `graphset:{<namespace>}:events` with its operation - `add`, `update`,
  `delete` or `sync` - and each instance confirms the operation against the store before it acts. An instance
  subscribes until it is subscribed, and reconciles whenever its subscription is established: it loads what it
  lacks or runs at another version, and it never removes. `delete` and `sync` are the two removals.
- A request for a graph reads nothing from the store. Until an instance has read the store for the first time,
  an unknown graph id answers 503 and not 404; a bundled graph is served throughout.
- When Redis cannot be reached, a deploy, an undeploy, the list and a sync answer 503 with the reason, and the
  instance keeps serving what it has.
- `POST /api/graph-set/sync` is the administrator's command: every instance loads as its own reconcile does and
  removes every hot-deployed set the store holds no record of. Read `GET /api/graph-set/deployed` first, since
  the list is what a sync enforces.
- The crate registers the health function `graph.deployment.health`. Name it in
  `optional.health.dependencies`, so that a Redis outage is reported and does not fail `/health`: it reports an
  instance that is not subscribed, one that has not finished the reconcile after its subscription, and one that
  differs from the store.
- The keys, the channel, the events and the two scripts are the Java extension's, so the Java and the Rust
  instances of one application can share a store.

This Redis is the system of record for the deployments: it must persist, and it must not evict a key that has no
expiry (an `allkeys-*` eviction policy does). The procedures, what happens when Redis is not there, and the design
rules that are declared rather than enforced are in the
[AI agent guide](knowledge-graph/ai-agent-guide.md#deployment-store); the health function's answers are in the
[actuator guide](actuators-and-http-client.md#graph-deployment-health).

#### `graph.hot.namespace`

| Type | Default |
|---|---|
| string | the application's name (`application.name`) |

The scope of the store's keys and channel, read with `graph.hot.store=redis`: the `<namespace>` of
`graphset:{<namespace>}:records`. The instances of one application share one namespace, and two graph applications
on one Redis do not deploy each other's sets. A name without a brace or a blank; with any other value no store is
installed, with an ERROR. (*Rust port*: the Java default also reads `spring.application.name`, which this engine
does not.)

#### `graph.hot.redis.*`

The connection of the deployment store, read with `graph.hot.store=redis`: `graph.hot.redis.host`,
`graph.hot.redis.port`, `graph.hot.redis.username`, `graph.hot.redis.password`, `graph.hot.redis.ssl`,
`graph.hot.redis.database`, `graph.hot.redis.timeout.ms`, `graph.hot.redis.cluster.detect`,
`graph.hot.redis.cluster.mode` and `graph.hot.redis.cluster.nodes` - the same keys, types and defaults as
[`soa.redis.*`](#soa-redis). Each key falls back to its un-prefixed `redis.*` form when it is absent, so an
application that already configures Redis configures nothing more. The settings are read when a connection is
opened, not when the application starts, so a credential that the application publishes after its start is used.
Read by `extensions/minigraph-deploy-redis`.

#### `graph.hot.throttle`

| Type | Default |
|---|---|
| integer (milliseconds) | `0` |

The least time between two reads of one set's record on the lookup path. At the default the record is read at every
lookup for a hot-deployed or unknown id (one small read; a manifest's graph pays nothing); on a volume where a metadata
read is a network round trip and a hot-deployed graph is busy, a few hundred milliseconds bounds the cost, at the price
of seeing another instance's change that much later.

Named `graph.hot.deploy.throttle` through 4.12.33. That name lay under the `graph.hot.deploy` switch, so in a
configuration file it replaced the switch's value and turned hot deploy off, with no line that said why
([*Naming a key*](#key-names)). A key set under the switch is now reported at startup with an ERROR that names the
switch and the key. The old name is still read where it never had that effect, as a runtime argument
(`-Dgraph.hot.deploy.throttle=...`), with a WARN.

#### `graph.traversal.log`

| Type | Default |
|---|---|
| boolean | `true` |

Stepwise traversal logging for deployed graph execution (`graph.executor`) — the same
trail the Playground dry-run narrates to its console, emitted as INFO **structured
records** (a JSON object as the log message). Each record carries three keys: `text` —
the traveler-style message (`Walk to {node}`, `Executed {node} with skill {skill} in
{time} ms`, `Graph traversal completed in {time} ms`, or `Graph traversal aborted:
{reason}`), `graph` — the graph id, and `id` — the run's **trace id** (fallback: the flow
instance id when tracing is off), so an OpenTelemetry dashboard can join these app-log
lines with the exported spans and metrics. The reason of an aborted traversal is the status
and the error text (`status=409, error=the order is closed`). A structured error body is a
payload, so the record names it by its kind and size (`status=422, error body not written
(a map of 2 keys)`); the caller receives it as before. With `log.format=json` or `compact` the
record embeds as a nested structure that log-analytics platforms (Dynatrace, Splunk, ...)
index as key-values; in plain `text` format the record prints as its compact JSON string.
Note that the executor deliberately runs zero-traced (the trace is captured once from the
initiating event, not re-spanned per node), so the app-log-context `context` block does
**not** accompany these lines in any format — the record's `id` key is the correlation
surface. On by default; set it to `false` (for example with the runtime override
`-Dgraph.traversal.log=false`) to reduce log volume on busy installations. Read by
`crates/knowledge-graph` (executor). Java parity: identical record keys and gate.

#### `fetcher.mask.extra.headers` {#fetcher-mask-extra-headers}

| Type | Default |
|---|---|
| string (comma-separated header names) | *(empty)* |

Header names that the API fetcher's two header logs mask beside the four they always mask. The built-in fetch
features `log-request-headers` and `log-response-headers` save a provider's request and response headers into the
fetcher node's `header` section, and write `***` in place of the value of `Authorization`, `Proxy-Authorization`,
`Cookie` and `Set-Cookie`. This parameter adds names to those four
(`fetcher.mask.extra.headers=X-Api-Key, X-Session-Token`): each name is trimmed, an empty item is ignored, and a
name is compared as a whole name, in any case. It takes none of the four out. The entry keeps the header's name, so
the log shows that the header was there. Read once, with the application configuration. A best effort for the names
it knows ([credentials](knowledge-graph/skills-reference.md#credentials)). Read by `crates/knowledge-graph`
(`features::HeaderMask`). Java parity: the same key, the same four names and the same reading of the list.

#### `graph.max.loop.interval`

| Type | Default |
|---|---|
| int (milliseconds) | `1000` |

The observation window of the graph traversal loop guard (floor 100). Together with
`graph.node.high.frequency`, it detects a runaway cycle: a node revisited too often within
the window aborts the traversal. Read by `crates/knowledge-graph`.

#### `graph.node.high.frequency`

| Type | Default |
|---|---|
| int (hits per window) | `10` |

How many visits to the same node within `graph.max.loop.interval` count as a runaway loop
(floor 2). Read by `crates/knowledge-graph`.

#### `return.path.routes` {#return-path-routes}

| Type | Default |
|---|---|
| string (comma-separated route names) | none |

The routes a caller may name as its `x-return-path` (RFC-0011): the graph engine sends a run's
progress events and its final result to a caller's route only when this list declares it. An entry
that ends with `*` matches a route prefix (`order.status.*` matches `order.status.kafka`, not
`order.status` itself or `order.statuses`); any other entry matches one route exactly - the rule
the Java engine's `invocation.observer.include` applies to route names. A bare `*`, a `*` anywhere
but at the end, and an entry whose fixed part is not a valid route name are refused at startup,
each logged by name, and declare nothing. Read by `crates/knowledge-graph` (the graph compiler
reads it once at startup). See [Progress events](knowledge-graph/skills-reference.md#progress).

```properties
return.path.routes=order.status.*, progress.relay, kafka.progress.publisher
```

#### `graph.websocket.enabled` {#graph-websocket-enabled}

| Type | Default |
|---|---|
| boolean | `false` |

Turns on the WebSocket entry for a watched graph run, `/ws/graph-run/{graph_id}`: the session's
first text frame (`{"header": {...}, "body": {...}}`) starts the run, and its progress events and
result come back as text frames before the session closes. Off by default, because a WebSocket
path is outside the REST automation and its authentication: an application that turns it on puts
it behind a gateway that authenticates the upgrade request. Read by `crates/knowledge-graph`.

#### `graph.websocket.ttl`

| Type | Default |
|---|---|
| duration | `30m` |

The TTL of a graph run started from the WebSocket entry. Read by `crates/knowledge-graph`.

#### `redis.*` — the shared Redis connection namespace {#redis}

| Key | Type | Default |
|---|---|---|
| `redis.host` | string | `127.0.0.1` |
| `redis.port` | int | `6379` |
| `redis.username` | string | — (blank = the default user; set for an ACL/RBAC user, e.g. `${REDIS_USERNAME:}`) |
| `redis.password` | string | — (blank = no auth; source from the environment, e.g. `${REDIS_PASSWORD:}`) |
| `redis.ssl` | boolean | `false` |
| `redis.database` | int | `0` (standalone only — a cluster is database 0) |
| `redis.timeout.ms` | long (ms) | `5000` |
| `redis.heartbeat.ms` | long (ms) | `1000` — the connection heartbeat of the standalone (managed) connection; `0` disables it. **Rust engine only** — a `PING` per interval that notices a lost connection and makes the client reconnect ahead of the next command, the lifecycle behind the restart-aware retry (Java's Lettuce requeues unwritten commands across a reconnect on its own) |
| `redis.cluster.detect` | `auto` \| other | `auto` — probe the seed at start-up (`INFO cluster`); anything else = decide by `redis.cluster.mode` |
| `redis.cluster.mode` | boolean | `false` — `true` = cluster client, `false` = standalone; also the fallback when auto-detection is inconclusive |
| `redis.cluster.nodes` | string | — (blank = `redis.host:redis.port`; else `host:port,host:port` seeds) |

The base namespace of the shared **`mercury-redis-connection`** foundation (`extensions/redis-connection`,
the Rust twin of the Java `redis-connection` module). It is read directly by the
[distributed cache](distributed-cache.md) (`redis.cache.*` below) and by the graph suspend/resume state
store (`extensions/minigraph-state-redis`, lazily on the first suspend/resume, so an application boots
normally without Redis; its worker counts are ops-tunable via `worker.instances.v1.redis.persist.model` /
`worker.instances.v1.redis.retrieve.model`), and it is the **per-key fallback** of sync-over-async's
`soa.redis.*` namespace below. The state store reads every key of the table, the username and the three
`cluster.*` keys included, so it runs on a regular Redis and on a Redis Cluster as the cache does.
Authentication is identical for standalone and cluster — a username selects RBAC (`AUTH user pass`), a bare
password the legacy form. Key names and defaults are the Java engine's.

#### `soa.redis.*` (the `sync-over-async` extension crate — crates.io: `mercury-sync-over-async`) {#soa-redis}

Sync-over-async's own copy of every `redis.*` key above — `soa.redis.host`, `soa.redis.port`,
`soa.redis.username`, `soa.redis.password`, `soa.redis.ssl`, `soa.redis.database`,
`soa.redis.timeout.ms`, `soa.redis.cluster.detect`, `soa.redis.cluster.mode`, `soa.redis.cluster.nodes` —
plus `soa.redis.health.timeout` (default `5s`) and `soa.redis.health.startup.grace` (default `30s`) for the
`soa.redis.health` probe. **Each key falls back to the un-prefixed `redis.*` form when absent** (the
`redis.health.*` keys for the two probe settings) — backward compatibility for deployments that predate the
namespace, and for applications running sync-over-async alone. When the distributed cache also runs, give
each module its own Redis and set the **whole** `soa.redis.*` connection set: because the fallback is per
key, a partial override inherits the cache's credentials. See
[Separate Redis clients, by design](distributed-cache.md#separation). The store runs on a regular Redis and
on a Redis Cluster, chosen by the two `cluster.*` keys as the cache's is. Read by
`extensions/sync-over-async`.

#### `redis.cache.*` (the `distributed-cache` extension crate — crates.io: `mercury-distributed-cache`) {#redis-cache}

| Key | Type | Default |
|---|---|---|
| `redis.cache.enabled` | boolean | `false` — the master switch: `true` registers `v1.cache.redis` and `redis.health` |
| `redis.cache.instances` | int | `20` — worker instances of `v1.cache.redis` (function concurrency), **not** a connection count |
| `redis.cache.default.ttl` | duration | `1h` — the TTL a `PUT` / `MPUT` / `LIST_PUSH` uses when it omits `ttl` |
| `redis.cache.key.prefix` | string | — (blank) — prepended to every key, stripped again from `MGET` results |
| `redis.health.timeout` | duration | `5s` — bounds the `redis.health` probe |
| `redis.health.startup.grace` | duration | `30s` — the probe's start-up placeholder window |

The cache connects through the plain `redis.*` namespace above, on **one shared multiplexed connection**
built lazily on the first call (a late-published credential is picked up on retry). See the
[Distributed Cache](distributed-cache.md) guide. Read by `extensions/distributed-cache`.

## Ask a person (`extensions/ask-person`) {#ask-person}

The opt-in `ask-person` extension crate (`mercury-ask-person`) is the engine side of the ask-a-person protocol
(ADR-0043 in the Java repository's ledger): a graph publishes a question for a person to a topic with a signed
resume link, and verifies the reply. Its three functions - `ask.person`, `ask.answer` and `notify.person` -
register when an application links the crate. The crate's `README.md` is its reference.

#### `ask.token.key`

| Type | Default |
|---|---|
| string | — |

The signing text of the resume token (HMAC-SHA256 under its UTF-8 bytes). **Required:** `ask.person` issues no
token without it and fails with a status 500 that names the key. Every engine instance of an installation shares
it. Keep it out of the configuration files: `ask.token.key: ${ASK_TOKEN_KEY}`.

#### `ask.token.previous-key`

| Type | Default |
|---|---|
| string | — |

A signing text that still verifies a token, for a rotation: move the current text here, set the new one in
`ask.token.key`, and remove this key once the questions issued under it have expired.

#### `ask.resume.url`

| Type | Default |
|---|---|
| string (URL) | `http://127.0.0.1:${rest.server.port}/api/graph/{graph_id}` |

The graph's REST endpoint as a gateway reaches it; `{graph_id}` is replaced by the graph that asks. It is the URL
of the resume link in a question. A URL that holds a user id and a password is refused.

#### `ask.topic.question`

| Type | Default |
|---|---|
| string | `ask-person` |

The topic that a question is published to when the node names none.

#### `ask.topic.notify`

| Type | Default |
|---|---|
| string | `notify-person` |

The topic that an answer and a notification are published to when the node names none.

#### `ask.publish.route`

| Type | Default |
|---|---|
| string (route) | `simple.kafka.notification` |

The function that publishes: it receives the topic in a `topic` header and the message as a JSON body, and
answers when the record is acknowledged. The default is the `mercury-minimalist-kafka` crate's function, which
the application adds as a dependency of its own. An installation without Kafka names a function with the same
contract. Read by `extensions/ask-person`.

## Simple inbox (`extensions/simple-inbox`) {#simple-inbox}

The Simple inbox is an application of this repository, not a crate: a sample gateway of the ask-a-person protocol
(ADR-0043 in the Java repository's ledger) that writes each question of the question topic as a Markdown file of
`curl` commands, marks it when the answer arrives, and publishes the comments that a person or an agent writes
into a file. Its topics, its consumer group and its dead-letter topic are in its
`resources/kafka-flow-adapter.yaml`. It is the twin of the Java `extensions/simple-inbox`, and the
crate's `README.md` is its reference.

### `simple.inbox.folder`

| Type | Default |
|---|---|
| string (path) | `/tmp/questions/inbox` |

Where the files go. The folder is created when it is not there. A question's file holds its resume token, so
whoever can read the folder can answer: give it to the person and the agent who screen it, and to nobody else.
Read by `extensions/simple-inbox`.

### `simple.inbox.comment.topic`

| Type | Default |
|---|---|
| string (topic) | `${ASK_TOPIC_NOTIFY:notify-person}` |

Where a comment goes. A person or an agent writes a comment as a line of a question's file, and the application
publishes it to this topic, so that the other gateways show it. The default is the notify topic that the
application reads. An installation with several notify topics names the one that every gateway reads. Read by
`extensions/simple-inbox`.

## API playground (`extensions/api-playground`) {#api-playground}

The API playground is an application of this repository, not a crate: Swagger UI in a
Mercury-branded page that loads a graph's OpenAPI document from a MiniGraph application (the
**MiniGraph** dialog), a URL, a dropped file or its own specs folder. It is the twin of the Java
`extensions/api-playground`. See the [graph contract](knowledge-graph/graph-contract.md#api-playground)
round trip.

#### `api.playground.specs` {#api-playground-specs}

| Type | Default |
|---|---|
| string (folder path) | `/tmp/api-playground` |

The specs folder: the specs documents (yaml, yml or json) the playground serves itself.
`GET /api/specs` lists the folder's files beside the sample document `demo.yaml`, the page's
**Specs** list offers them, `GET /api/specs/{filename}` serves one as `application/yaml` or
`application/json`, and the page's **Deploy** button writes the loaded document into the folder
through `PUT /api/specs/{filename}` (an existing name answers 409 unless `?overwrite=true`, so the
page asks first). The folder is created on the first Deploy; a `demo.yaml` in it replaces the
sample document. A file name must be a plain name - letters, digits, dot, dash and underscore.
When the property is unset, the sample document is the only one and Deploy answers 503. Read by
`extensions/api-playground`.

## Application-defined keys

Two framework mechanisms read keys whose **names the application chooses**, so any such key
in an example's `application.yml` is application configuration, not a framework key:

- **`env_instances`** — `#[preload(route = "...", env_instances = "my.pool.size")]` reads
  `my.pool.size` at startup for the worker count (the value may itself use
  `${SOME_ENV:default}` syntax); the literal `instances` is the fallback.
- **`#[optional_service("condition")]`** — the condition references any configuration key
  (`key=value`, `key`, `!key`); see the [Macros Reference](macros-reference.md).

---

*Adapted from the mercury-composable guide `docs/guides/configuration-reference.md`; keys/APIs enumerated from this repository's source.*
