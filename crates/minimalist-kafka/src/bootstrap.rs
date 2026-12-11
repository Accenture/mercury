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

//! Autoloads the Kafka building blocks at startup (Java `KafkaFlowAutoStart`).
//! Runs as a main-application entry point — after the platform has registered
//! every composable function — collected automatically from this library by
//! the application's `auto_start_main!()` (the Java classpath-scan parity).
//!
//! Builds the Schema Registry codec when `schema.registry.url` is set, the
//! shared producer (`simple.kafka.notification`), then starts the inbound
//! flow adapter from `yaml.kafka.flow.adapter` — one consumer per validated
//! binding, each with its own group id, delivery-mode overlay and derived poll
//! interval on top of the consumer template.

use std::sync::Arc;

use async_trait::async_trait;
use platform_core::{main_application, AppConfigReader, AppError, EntryPoint, Platform};
use rdkafka::producer::FutureProducer;

use std::time::Duration;

use platform_core::ConfigReader;

use crate::adapter;
use crate::client_config::{self, CONSUMER_ENABLED, PRODUCER_ENABLED};
use crate::consumer::{KafkaFlowConsumer, RetryPolicy};
use crate::publisher::KafkaRequestPublisher;
use crate::schema::{self, SchemaCodec};
use crate::{notification, runtime};

const ADAPTER_CONFIG: &str = "yaml.kafka.flow.adapter";
const DLQ_TIMEOUT: &str = "kafka.dlq.timeout.ms";
const MAX_RETRIES: &str = "kafka.flow.max.retries";
const RETRY_BACKOFF: &str = "kafka.flow.retry.backoff.ms";

/// The library's startup hook: sequence 20 keeps it after a typical
/// application's own entry point (default 10) — order is not load-bearing,
/// but a deterministic one keeps startup logs stable.
#[main_application(sequence = 20)]
#[derive(Default)]
pub struct KafkaAutoStart;

#[async_trait]
impl EntryPoint for KafkaAutoStart {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        let config = AppConfigReader::get_instance();
        let producer_enabled = client_config::producer_enabled();
        let consumer_enabled = client_config::consumer_enabled();
        if !producer_enabled && !consumer_enabled {
            // a legitimate "Kafka off in this profile" switch - stated loudly
            log::warn!("Kafka is inert - both {PRODUCER_ENABLED} and {CONSUMER_ENABLED} are false");
        }
        // the Schema Registry codec (Java parity: built once, shared by the
        // producer and every schema-enabled binding); None keeps raw bytes
        let producer_codec = SchemaCodec::from_config(config)?;
        match &producer_codec {
            Some(codec) => runtime::set_schema_codec(codec.clone()),
            None => log::info!(
                "{} not set; schema features off (raw bytes on the wire)",
                schema::REGISTRY_URL
            ),
        }
        // the consume side may carry its own registry identity
        // (schema.registry.consumer.properties - Java resolveConsumerSchemaCodec);
        // unset or blank, the flow adapter shares the producer's codec
        let consumer_codec = SchemaCodec::for_consumer(
            config,
            config.get_property(schema::REGISTRY_URL).as_deref(),
            schema::DEFAULT_KEY_PREFIX,
            producer_codec,
        )?;
        if producer_enabled {
            // a producer that the client stops with a fatal error is replaced by
            // one built the same way (an idempotent producer can stop)
            runtime::set_publisher(Arc::new(KafkaRequestPublisher::replaceable(
                build_producer()?,
                Box::new(build_producer),
            )));
            // released on Ctrl-C/SIGTERM: a bounded flush delivers what callers
            // enqueued, then the handle is forgotten. Registered here, before the
            // flow adapter registers its consumer stop, so - hooks running newest
            // first - the consumers stop before the producer flushes (the Java
            // KafkaRuntime.shutdown() order)
            Platform::get_instance().on_shutdown(|| {
                runtime::close_publisher();
            });
            log::info!(
                "Kafka producer started - [{}] is available",
                notification::ROUTE
            );
        } else {
            log::info!(
                "{PRODUCER_ENABLED}=false; Kafka producer not started - [{}] is unavailable",
                notification::ROUTE
            );
        }
        if !consumer_enabled {
            log::info!("{CONSUMER_ENABLED}=false; Kafka flow adapter not started");
        } else if let Some(adapter_location) = config.get_property(ADAPTER_CONFIG) {
            start_flow_adapter(&adapter_location, consumer_codec).await?;
        } else {
            log::info!("{ADAPTER_CONFIG} not set; Kafka flow adapter not started");
        }
        Ok(())
    }
}

/// The shared producer, from the producer template. Called at start, and
/// again when the publisher replaces a producer that the client has stopped.
fn build_producer() -> Result<FutureProducer, AppError> {
    client_config::producer_client_config()?
        .create()
        .map_err(|e| AppError::new(500, format!("Unable to build Kafka producer - {e}")))
}

/// Start one consumer per validated binding (the Java `KafkaFlowAdapter`
/// start): parse + validate the YAML (fail-fast), enforce the
/// dead-letter-needs-producer guard, build each binding's consumer from the
/// template with its delivery-mode overlay, and launch the poll loops.
/// `schema_codec` is the consume side's codec — the producer's, or its own
/// when `schema.registry.consumer.properties` is set.
async fn start_flow_adapter(
    adapter_location: &str,
    schema_codec: Option<Arc<SchemaCodec>>,
) -> Result<(), AppError> {
    let config = AppConfigReader::get_instance();
    let reader = ConfigReader::load(adapter_location).map_err(|e| {
        AppError::new(
            500,
            format!("Unable to read {ADAPTER_CONFIG} at {adapter_location} - {e}"),
        )
    })?;
    let bindings = adapter::parse_bindings(&reader)?;
    // a schema.enabled binding without a registry would fail every record:
    // the contradiction fails the deployment, naming the binding
    adapter::reject_schema_without_registry(
        &bindings,
        schema_codec.is_some(),
        schema::REGISTRY_URL,
    )?;
    let publisher = runtime::publisher();
    if publisher.is_none() {
        // no producer to dead-letter through: a binding's dlq-topic would
        // silently drop messages - the contradiction fails the deployment
        adapter::reject_dead_letter_without_producer(&bindings, PRODUCER_ENABLED)?;
    }
    let dlq_timeout = Duration::from_millis(
        config
            .get_property_or(DLQ_TIMEOUT, "10000")
            .trim()
            .parse()
            .unwrap_or(10_000),
    );
    let retry_policy = RetryPolicy {
        max_retries: config
            .get_property_or(MAX_RETRIES, "3")
            .trim()
            .parse()
            .unwrap_or(3),
        backoff_ms: config
            .get_property_or(RETRY_BACKOFF, "500")
            .trim()
            .parse()
            .unwrap_or(500),
        dead_letter_publisher: publisher,
    };
    let platform = Platform::get_instance();
    let mut consumers = Vec::with_capacity(bindings.len());
    for binding in bindings {
        // the template + the binding's group id + its delivery-mode overlay
        // (the one place that decides the commit contract) + the poll interval
        // derived from its retry envelope + the group.protocol resolution
        let mut consumer_config = client_config::consumer_client_config()?;
        consumer_config.set("group.id", &binding.group_id);
        client_config::apply_delivery_mode(&mut consumer_config, &binding);
        client_config::apply_poll_interval(
            &mut consumer_config,
            &binding,
            retry_policy.max_retries,
            retry_policy.backoff_ms,
        );
        let optimistic = client_config::resolve_group_protocol(&mut consumer_config);
        // only a schema.enabled binding decodes (Java: schemaEnabled ? codec : null)
        let codec = if binding.schema_enabled {
            schema_codec.clone()
        } else {
            None
        };
        consumers.push(KafkaFlowConsumer::start(
            platform.clone(),
            consumer_config,
            binding,
            retry_policy.clone(),
            dlq_timeout,
            optimistic,
            codec,
        )?);
    }
    let started = consumers.len();
    runtime::set_flow_consumers(consumers);
    log::info!("Kafka flow adapter started from {adapter_location} ({started} binding(s))");
    // the consumers are this process's reason to exist (a headless app has no
    // HTTP server holding it open - the Java module's kernel threads are
    // non-daemon; here the platform is told explicitly), and on Ctrl-C or
    // SIGTERM they finish their in-flight record and leave the group before
    // the process goes on shutting down
    platform.keep_running(&format!("Kafka flow adapter ({started} binding(s))"));
    platform.on_shutdown(|| {
        runtime::stop_flow_consumers();
    });
    Ok(())
}
