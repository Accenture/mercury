//
// Copyright 2018-2026 Accenture Technology
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
//

//! **Schema Registry support** (Rust port of the Java
//! `org.platformlambda.mini.kafka.schema` package): the Confluent Schema
//! Registry wire format — `[magic 0x00][4-byte global schema id][payload]` —
//! for **JSON Schema** and **Avro** values, so the raw-`byte[]` building blocks
//! interoperate with existing Confluent client projects.
//!
//! - **Produce** is subject-driven: `simple.kafka.notification` resolves a
//!   `subject` (+ optional `version`, default `latest`) to a pre-registered
//!   global schema id and its type, then frames the body — a JSON document —
//!   with that id. The producer never registers a schema: schemas are governed
//!   artifacts registered out-of-band, and whoever registers owns the subject
//!   naming strategy.
//! - **Consume** decodes by embedded id: a `schema.enabled` binding reads the
//!   magic byte + id, looks up the registered schema's type, dispatches to the
//!   matching decoder and hands the flow a map body instead of bytes. A decode
//!   failure is a poison message and is dead-lettered at once (retrying cannot
//!   help) — a registry outage included, once the registry client's own
//!   retries are spent.
//!
//! **What the Java module delegates to Confluent's own serializers, this port
//! implements with the Apache Avro reference crate and a JSON Schema
//! validator** — there is no Confluent client library for Rust. The frame,
//! the subject/version resolution, the positive-results-only caches (a schema
//! by id for the life of the process, `latest` for `latest.cache.ttl.sec`, a
//! pinned version for `schema.registry.version.cache.ttl`) and the registry
//! client template (`schema-registry.yml`: OAuth 2.0 client credentials,
//! static bearer, basic auth, SASL inheritance, the Confluent client's
//! request retry) are the same. Stated deltas (port spec §7): the registry
//! template is **interpreted**, not passed
//! through verbatim — a key this client has no analog for is logged and
//! ignored; TLS trust comes from the OS trust store (the platform's HTTP
//! client); Confluent **CSFLE** (field-level encryption) and **schema
//! references** are refused with a clear error rather than silently served
//! in plaintext or half-resolved; **Protobuf** is recognized and refused, as
//! on Java (`SchemaType::Protobuf`).
//!
//! The codec is shared: unlike Confluent's serdes it is thread-safe, so one
//! `Arc<SchemaCodec>` serves every producer instance and every binding
//! consumer of the registry it was built for. A second registry (twin-kafka's
//! seam) builds a second codec under its own key prefix — global ids are only
//! unique within one registry, so the caches are prefixed too.

pub mod auth;
mod avro;
mod json;
pub mod registry;

use std::collections::BTreeMap;
use std::sync::Arc;

use platform_core::{AppConfigReader, AppError, ManagedCache};

use registry::{Parsed, RegisteredSchema, RegistryClient};

/// The feature switch: unset/blank = schema features off, the library keeps
/// its raw-bytes behaviour.
pub const REGISTRY_URL: &str = "schema.registry.url";
/// The default config-key and cache-name prefix (`schema.registry`).
pub const DEFAULT_KEY_PREFIX: &str = "schema.registry";
/// The reserved version alias that resolves to a subject's newest version.
pub const LATEST: &str = "latest";
/// The Confluent wire-format magic byte.
pub const MAGIC_BYTE: u8 = 0x0;
/// Magic byte + 4-byte big-endian global id.
pub const FRAME_HEADER_LEN: usize = 5;

/// The bound on each lookup cache, the capacity Confluent's
/// `CachedSchemaRegistryClient` caches up to (the Java module passes 1000).
const IDENTITY_MAP_CAPACITY: u64 = 1000;
/// "Never expires" for a `ManagedCache` (clamped to its 100-year ceiling): a
/// schema fetched by id is kept for the life of the process, as Confluent's
/// client keeps it.
const NO_EXPIRY_MS: u64 = u64::MAX;
/// Confluent's `latest.cache.ttl.sec` default, in seconds.
const DEFAULT_LATEST_CACHE_TTL_SEC: i64 = 60;
/// The retired `<prefix>.cache.ttl`: a value still set is passed on as
/// `latest.cache.ttl.sec` (Java `SchemaCodec.passRetiredCacheTtl`).
const RETIRED_CACHE_TTL: &str = ".cache.ttl";
/// A pinned subject + numeric version is immutable, so it can be cached
/// effectively forever; a long TTL plus a bounded item count keeps it fresh
/// enough while removing any unbounded-growth risk (Java parity).
const DEFAULT_VERSION_CACHE_TTL: &str = "10d";
const VERSION_CACHE_MAX_ITEMS: u64 = 3000;
/// The one Confluent serde setting with an analog in this client: validate
/// JSON payloads against their schema on both encode and decode (Confluent's
/// `json.fail.invalid.schema`, default false).
const STRICT_JSON_KEY: &str = "json.fail.invalid.schema";

/// The registered schema type — `schemaType` in the registry (Java
/// `SchemaType`). Protobuf is recognized so a misconfigured attempt fails
/// clearly, never silently.
#[derive(Clone, Copy, Debug, PartialEq, Eq, Hash)]
pub enum SchemaType {
    Json,
    Avro,
    Protobuf,
}

impl SchemaType {
    /// Parse the registry's `schemaType` field: Confluent omits it for Avro
    /// (the default) and includes `JSON` / `PROTOBUF` otherwise.
    pub fn from_registry(value: Option<&str>) -> Result<SchemaType, AppError> {
        match value.map(str::trim).filter(|v| !v.is_empty()) {
            None => Ok(SchemaType::Avro),
            Some(text) => Self::parse(text),
        }
    }

    /// Parse a type name case-insensitively (`JSON`, `AVRO`, `PROTOBUF`).
    pub fn parse(text: &str) -> Result<SchemaType, AppError> {
        match text.trim().to_ascii_uppercase().as_str() {
            "JSON" => Ok(SchemaType::Json),
            "AVRO" => Ok(SchemaType::Avro),
            "PROTOBUF" => Ok(SchemaType::Protobuf),
            other => Err(AppError::new(
                500,
                format!("Unknown schema type '{other}' (expected JSON, AVRO or PROTOBUF)"),
            )),
        }
    }

    /// The registry spelling.
    pub fn name(&self) -> &'static str {
        match self {
            SchemaType::Json => "JSON",
            SchemaType::Avro => "AVRO",
            SchemaType::Protobuf => "PROTOBUF",
        }
    }
}

impl std::fmt::Display for SchemaType {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(self.name())
    }
}

/// A `(subject, version)` resolved to its global schema id and type — the
/// producer-side convenience that lets a flow name a subject instead of
/// knowing the id (Java `ResolvedSchema`).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub struct ResolvedSchema {
    pub id: i32,
    pub schema_type: SchemaType,
}

/// Bridges the minimalist bytes transport to the Confluent wire format — see
/// the module documentation. Build one per registry with
/// [`SchemaCodec::from_config`] (the default `schema.registry.*` keys) or
/// [`SchemaCodec::for_registry`] (a caller-selected key prefix).
pub struct SchemaCodec {
    client: RegistryClient,
    registry_url: String,
    key_prefix: String,
}

impl SchemaCodec {
    /// Build the codec from application config, or `None` when
    /// `schema.registry.url` is unset/blank (schema features off).
    pub fn from_config(config: &AppConfigReader) -> Result<Option<Arc<SchemaCodec>>, AppError> {
        let url = config.get_property(REGISTRY_URL);
        Self::for_registry(config, url.as_deref(), DEFAULT_KEY_PREFIX)
    }

    /// Build a codec for a registry under a caller-selected key prefix — the
    /// reuse seam for a library whose second Kafka cluster has its own Schema
    /// Registry. Every key and cache name derives from the prefix (example
    /// `secondary.schema.registry`): the pinned-version cache TTL key
    /// `<prefix>.version.cache.ttl` (the retired `<prefix>.cache.ttl` is passed
    /// on as `latest.cache.ttl.sec`); serde pass-through prefix
    /// `<prefix>.serde.`; `ManagedCache` names `<prefix>` (by id),
    /// `<prefix>.latest` and `<prefix>.version`; the client template location key
    /// `<prefix>.properties` with the default
    /// `classpath:/<prefix-with-dashes>.yml`. Distinct cache names per prefix
    /// are a correctness requirement: global ids are only unique within one
    /// registry. `None` when `registry_url` is unset/blank.
    pub fn for_registry(
        config: &AppConfigReader,
        registry_url: Option<&str>,
        key_prefix: &str,
    ) -> Result<Option<Arc<SchemaCodec>>, AppError> {
        let Some(url) = registry_url.map(str::trim).filter(|u| !u.is_empty()) else {
            return Ok(None);
        };
        let version_ttl_ms = duration_ms(
            config,
            &format!("{key_prefix}.version.cache.ttl"),
            DEFAULT_VERSION_CACHE_TTL,
        )?;
        // the registry client template: authentication and the optional
        // installation headers, interpreted (Java passes it verbatim to the
        // Confluent client; this client names what it honours)
        let template = auth::load_template(config, key_prefix)?;
        let settings = auth::RegistrySettings::from_template(&template, url)?;
        let latest_ttl_sec =
            latest_cache_ttl_sec(config, key_prefix, settings.latest_cache_ttl_sec);
        // the caches of the Confluent client the Java module uses: every schema
        // fetched by id for the life of the process, a subject's latest version
        // for latest.cache.ttl.sec (0 = not cached), each bounded; plus the
        // pinned subject+version, which the Java module caches itself because
        // Confluent's client does not. All are rebuildable from the registry,
        // so they are cleared at startup - a stale entry left by an earlier run
        // in this process (another test, a restart-in-place) is never served
        let cache =
            ManagedCache::create_cache_with_limit(key_prefix, NO_EXPIRY_MS, IDENTITY_MAP_CAPACITY);
        cache.clear();
        let latest_cache = (latest_ttl_sec != 0).then(|| {
            // a negative TTL never expires, as in the Confluent client
            let ttl_ms =
                u64::try_from(latest_ttl_sec).map_or(NO_EXPIRY_MS, |s| s.saturating_mul(1000));
            let latest = ManagedCache::create_cache_with_limit(
                &format!("{key_prefix}.latest"),
                ttl_ms,
                IDENTITY_MAP_CAPACITY,
            );
            latest.clear();
            latest
        });
        let version_cache = ManagedCache::create_cache_with_limit(
            &format!("{key_prefix}.version"),
            version_ttl_ms,
            VERSION_CACHE_MAX_ITEMS,
        );
        version_cache.clear();
        // the serdes inherit the registry client template, then the
        // <prefix>.serde.* overrides apply on top (Java parity); the only
        // serde setting with an analog here is json.fail.invalid.schema
        let overrides = serde_overrides(config, &format!("{key_prefix}.serde."));
        let mut serde_config = template.clone();
        serde_config.extend(overrides.iter().map(|(k, v)| (k.clone(), v.clone())));
        let strict_json = serde_config
            .get(STRICT_JSON_KEY)
            .is_some_and(|v| v.trim().eq_ignore_ascii_case("true"));
        let unsupported: Vec<&String> = overrides
            .keys()
            .filter(|key| key.as_str() != STRICT_JSON_KEY)
            .collect();
        if !unsupported.is_empty() {
            log::warn!(
                "{key_prefix}.serde.* keys {unsupported:?} have no analog in this client and are \
                 ignored - Confluent serde settings such as CSFLE (client-side field level \
                 encryption) are not supported by this port; a schema carrying an ENCRYPT rule is \
                 refused, never served in plaintext"
            );
        }
        let auth_label = settings.auth_label();
        let max_retries = settings.retry.max_retries;
        let client = RegistryClient::new(settings, cache, latest_cache, version_cache, strict_json);
        // the registry URL as the line writes it: the client takes its basic credentials from
        // the URL by default, so a user id and password are written as *** and a query string
        // is left out (RFC-0019). The client is given the URL as configured.
        let registry = platform_core::util::mask_url(url);
        log::info!(
            "Schema codec ready (registry={registry}, prefix={key_prefix}, \
             latestCacheTtlSec={latest_ttl_sec}, types=[JSON, AVRO], strictJson={strict_json}, \
             csfle=unsupported, auth={auth_label}, maxRetries={max_retries})"
        );
        Ok(Some(Arc::new(SchemaCodec {
            client,
            registry_url: url.to_string(),
            key_prefix: key_prefix.to_string(),
        })))
    }

    /// The codec a consume side decodes with (Java `SchemaCodec.forConsumer`):
    /// the producer's own codec unless `<key_prefix>.consumer.properties` names
    /// a registry client template, in which case a second codec is built by
    /// [`SchemaCodec::for_registry`] under the `<key_prefix>.consumer` prefix —
    /// the same registry URL (a consumer decodes messages whose ids were minted
    /// by the registry its producers use), that template (the producer's file
    /// or a second one) and its own caches. Some Confluent installations grant
    /// a service's registry access per direction — separate produce and consume
    /// identity pools — so no single identity covers everything the service
    /// consumes; this is the seam that lets the two directions carry different
    /// identities. Presence is the opt-in: unset or blank (the `${ENV_VAR:}`
    /// idiom) returns `producer` unchanged, and the registry URL stays the
    /// feature switch (a missing/blank URL yields `None`, as for the producer).
    ///
    /// This port has no serde layer and no CSFLE, so the consume identity is
    /// carried by the template itself (the identity-pool header on every
    /// registry call); a `<key_prefix>.consumer.serde.*` key is reported as
    /// ignored like any other serde key.
    pub fn for_consumer(
        config: &AppConfigReader,
        registry_url: Option<&str>,
        key_prefix: &str,
        producer: Option<Arc<SchemaCodec>>,
    ) -> Result<Option<Arc<SchemaCodec>>, AppError> {
        let location_key = format!("{key_prefix}.consumer.properties");
        let location = config.get_property_or(&location_key, "");
        if location.trim().is_empty() {
            return Ok(producer);
        }
        let consumer_prefix = format!("{key_prefix}.consumer");
        let consumer = Self::for_registry(config, registry_url, &consumer_prefix)?;
        match &consumer {
            None => log::warn!(
                "{location_key} is set but {key_prefix}.url is not - schema features stay off"
            ),
            Some(_) => log::info!(
                "Consume side decodes with its own Schema Registry identity \
                 ({location_key}={location}, prefix {consumer_prefix})"
            ),
        }
        Ok(consumer)
    }

    /// Whether the bytes are Confluent-framed (magic byte + 4-byte id + payload).
    pub fn is_framed(data: &[u8]) -> bool {
        data.len() >= FRAME_HEADER_LEN && data[0] == MAGIC_BYTE
    }

    /// The global schema id embedded in a Confluent frame (see [`Self::is_framed`]).
    pub fn schema_id(data: &[u8]) -> i32 {
        i32::from_be_bytes([data[1], data[2], data[3], data[4]])
    }

    /// Frame a serialized payload with its global schema id.
    pub fn frame(schema_id: i32, payload: &[u8]) -> Vec<u8> {
        let mut framed = Vec::with_capacity(FRAME_HEADER_LEN + payload.len());
        framed.push(MAGIC_BYTE);
        framed.extend_from_slice(&schema_id.to_be_bytes());
        framed.extend_from_slice(payload);
        framed
    }

    /// The registry this codec was built for.
    pub fn registry_url(&self) -> &str {
        &self.registry_url
    }

    /// The `ManagedCache` name holding id→schema lookups; `<prefix>.latest`
    /// holds the `latest` resolutions and `<prefix>.version` the pinned-version
    /// resolutions.
    pub fn cache_name(&self) -> &str {
        &self.key_prefix
    }

    /// Whether JSON payloads are validated against their schema
    /// (`json.fail.invalid.schema=true`).
    pub fn strict_json(&self) -> bool {
        self.client.strict_json()
    }

    /// Resolve a `(subject, version)` to a global schema id and type — cached
    /// two-tier (see [`RegistryClient::resolve`]). `version` is `latest`
    /// (or blank) for the newest version, or a positive integer to pin one;
    /// anything else is a 400, an unresolvable subject/version a 500.
    pub async fn resolve(&self, subject: &str, version: &str) -> Result<ResolvedSchema, AppError> {
        self.client.resolve(subject, version).await
    }

    /// The registered schema for a global id (cached, positive results only).
    pub async fn schema_by_id(&self, id: i32) -> Result<Arc<RegisteredSchema>, AppError> {
        self.client.schema_by_id(id).await
    }

    /// Serialize a JSON value into the Confluent wire format for a resolved
    /// schema: the schema is fetched by id (never registered), the value is
    /// converted with the codec for the schema's registered type and framed
    /// with the id. The resolved type must match the registered one.
    pub async fn encode(
        &self,
        resolved: ResolvedSchema,
        value: &serde_json::Value,
    ) -> Result<Vec<u8>, AppError> {
        let schema = self.client.schema_by_id(resolved.id).await?;
        if schema.schema_type != resolved.schema_type {
            return Err(AppError::new(
                500,
                format!(
                    "schema id {} is {}, not {}",
                    resolved.id, schema.schema_type, resolved.schema_type
                ),
            ));
        }
        let payload = match schema.parsed() {
            Parsed::Json(json) => json.encode(value),
            Parsed::Avro(avro) => avro.encode(value),
            Parsed::Protobuf => Err(format!(
                "schema-type {} is not supported",
                SchemaType::Protobuf
            )),
        }
        .map_err(|m| {
            AppError::new(
                if matches!(schema.parsed(), Parsed::Protobuf) {
                    501
                } else {
                    400
                },
                format!(
                    "Unable to serialize with schema id {} ({}) - {m}",
                    resolved.id, schema.schema_type
                ),
            )
        })?;
        Ok(Self::frame(resolved.id, &payload))
    }

    /// Decode Confluent-framed bytes by their embedded id: look up the
    /// registered schema (and its type), dispatch to the matching decoder and
    /// return the value as a dynamic body — a map for a record/object, with
    /// Avro bytes kept binary. A payload that is not framed (including a
    /// tombstone) is a 400; an unresolvable id a 500; a Protobuf schema a 501.
    pub async fn decode(&self, topic: &str, data: Option<&[u8]>) -> Result<rmpv::Value, AppError> {
        let Some(data) = data.filter(|d| Self::is_framed(d)) else {
            return Err(AppError::new(
                400,
                format!("payload on '{topic}' is not Confluent schema-framed (missing magic byte)"),
            ));
        };
        let id = Self::schema_id(data);
        let schema = self.client.schema_by_id(id).await?;
        let payload = &data[FRAME_HEADER_LEN..];
        match schema.parsed() {
            Parsed::Json(json) => json.decode(payload),
            Parsed::Avro(avro) => avro.decode(payload),
            Parsed::Protobuf => {
                return Err(AppError::new(
                    501,
                    format!(
                        "schema id {id} on '{topic}' is {}, which is not supported",
                        SchemaType::Protobuf
                    ),
                ))
            }
        }
        .map_err(|m| {
            AppError::new(
                400,
                format!(
                    "Unable to decode '{topic}' payload with schema id {id} ({}) - {m}",
                    schema.schema_type
                ),
            )
        })
    }
}

/// A JSON view of a decoded dynamic body for the routing rules and tests:
/// maps, lists and scalars convert directly; binary (Avro `bytes`, `fixed`,
/// decimals) becomes a list of byte values, which has no other JSON form.
pub fn json_view(value: &rmpv::Value) -> serde_json::Value {
    match value {
        rmpv::Value::Nil => serde_json::Value::Null,
        rmpv::Value::Boolean(b) => serde_json::Value::Bool(*b),
        rmpv::Value::Integer(i) => i
            .as_i64()
            .map(serde_json::Value::from)
            .or_else(|| i.as_u64().map(serde_json::Value::from))
            .unwrap_or(serde_json::Value::Null),
        rmpv::Value::F32(f) => serde_json::Value::from(*f),
        rmpv::Value::F64(f) => serde_json::Value::from(*f),
        rmpv::Value::String(s) => serde_json::Value::from(s.as_str().unwrap_or_default()),
        rmpv::Value::Binary(bytes) => {
            serde_json::Value::Array(bytes.iter().map(|b| serde_json::Value::from(*b)).collect())
        }
        rmpv::Value::Array(items) => {
            serde_json::Value::Array(items.iter().map(json_view).collect())
        }
        rmpv::Value::Map(entries) => serde_json::Value::Object(
            entries
                .iter()
                .map(|(k, v)| {
                    let key = match k {
                        rmpv::Value::String(s) => s.as_str().unwrap_or_default().to_string(),
                        other => other.to_string(),
                    };
                    (key, json_view(v))
                })
                .collect(),
        ),
        rmpv::Value::Ext(_, bytes) => {
            serde_json::Value::Array(bytes.iter().map(|b| serde_json::Value::from(*b)).collect())
        }
    }
}

/// The `<prefix>.serde.*` pass-through properties, prefix stripped (Java
/// `SchemaCodec.extractSerdeConfig`).
fn serde_overrides(config: &AppConfigReader, serde_prefix: &str) -> BTreeMap<String, String> {
    config
        .get_composite_key_values()
        .iter()
        .filter_map(|(key, value)| {
            key.strip_prefix(serde_prefix)
                .map(|stripped| (stripped.to_string(), value.to_display_string()))
        })
        .collect()
}

/// A duration setting (`30m`, `10d`, `5000` ms) in milliseconds.
/// The `latest` cache TTL in seconds (Confluent's `latest.cache.ttl.sec`): the
/// registry template's own value, else the retired `<prefix>.cache.ttl` an
/// application still sets (Java `SchemaCodec.passRetiredCacheTtl` - what it
/// still decides is how soon a new `latest` version is picked up), else 60.
fn latest_cache_ttl_sec(
    config: &AppConfigReader,
    key_prefix: &str,
    from_template: Option<i64>,
) -> i64 {
    let retired_key = format!("{key_prefix}{RETIRED_CACHE_TTL}");
    let retired = config
        .get_property(&retired_key)
        .filter(|text| !text.trim().is_empty());
    match (from_template, retired) {
        (Some(seconds), Some(_)) => {
            log::warn!(
                "{retired_key} is retired and ignored - the registry client template sets {}",
                auth::LATEST_CACHE_TTL_SEC
            );
            seconds
        }
        (Some(seconds), None) => seconds,
        (None, Some(text)) => match retired_seconds(&text) {
            Some(seconds) => {
                log::warn!(
                    "{retired_key} is retired - passed to the registry client as {}={seconds}; set {} in \
                     the registry client template instead",
                    auth::LATEST_CACHE_TTL_SEC,
                    auth::LATEST_CACHE_TTL_SEC
                );
                seconds
            }
            None => {
                log::warn!(
                    "{retired_key} is retired, and '{text}' is not a duration - {} keeps its default",
                    auth::LATEST_CACHE_TTL_SEC
                );
                DEFAULT_LATEST_CACHE_TTL_SEC
            }
        },
        (None, None) => DEFAULT_LATEST_CACHE_TTL_SEC,
    }
}

/// A retired TTL's value in whole seconds: a duration such as `30m`, or zero
/// (`0`, `0s`), which leaves `latest` uncached, as Java passes it.
fn retired_seconds(text: &str) -> Option<i64> {
    let text = text.trim();
    let number =
        text.trim_end_matches(|c: char| matches!(c.to_ascii_lowercase(), 's' | 'm' | 'h' | 'd'));
    if !number.is_empty() && number.bytes().all(|b| b == b'0') && text.len() <= number.len() + 1 {
        return Some(0);
    }
    crate::adapter::parse_duration_ms(text).map(|ms| i64::try_from(ms / 1000).unwrap_or(i64::MAX))
}

fn duration_ms(config: &AppConfigReader, key: &str, default: &str) -> Result<u64, AppError> {
    let text = config.get_property_or(key, default);
    crate::adapter::parse_duration_ms(&text).ok_or_else(|| {
        AppError::new(
            500,
            format!("'{key}' must be a positive duration (e.g. '30m'), got '{text}'"),
        )
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_retired_ttl_is_read_in_whole_seconds_zero_included() {
        assert_eq!(Some(1800), retired_seconds("30m"));
        assert_eq!(Some(0), retired_seconds("0s"));
        assert_eq!(Some(0), retired_seconds(" 0 "));
        assert_eq!(None, retired_seconds("soon"));
        assert_eq!(None, retired_seconds("0ss"));
    }

    #[test]
    fn schema_type_parses_the_registry_spelling() {
        assert_eq!(SchemaType::Avro, SchemaType::from_registry(None).unwrap());
        assert_eq!(
            SchemaType::Avro,
            SchemaType::from_registry(Some("  ")).unwrap()
        );
        assert_eq!(
            SchemaType::Json,
            SchemaType::from_registry(Some("json")).unwrap()
        );
        assert_eq!(SchemaType::Protobuf, SchemaType::parse("Protobuf").unwrap());
        let unknown = SchemaType::parse("thrift").expect_err("rejected");
        assert!(unknown.message().contains("Unknown schema type 'THRIFT'"));
    }

    #[test]
    fn framing_round_trips_and_detects_unframed_bytes() {
        let framed = SchemaCodec::frame(258, b"{\"a\":1}");
        assert!(SchemaCodec::is_framed(&framed));
        assert_eq!(258, SchemaCodec::schema_id(&framed));
        assert_eq!(b"{\"a\":1}", &framed[FRAME_HEADER_LEN..]);
        assert!(!SchemaCodec::is_framed(b"{\"a\":1}"), "no magic byte");
        assert!(!SchemaCodec::is_framed(&[0, 0, 0]), "too short for an id");
        assert!(!SchemaCodec::is_framed(&[]));
    }
}
