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

//! Thread-safe wrapper around the shared Kafka producer (Java
//! `KafkaRequestPublisher`). Publishing has two steps. `hand_over` puts the
//! record into the client's queue and returns its [`Delivery`]; the client
//! sends the record with others, and `Delivery::acknowledged` resolves when
//! the broker has acknowledged it. `publish` is the two together, for a caller
//! that waits for the acknowledgement where it stands (the dead-letter
//! writer). `simple.kafka.notification` takes the steps apart, so its worker is
//! held for the first only (the Java publisher's delivery callback, carried by
//! a future). A failure is logged at the step that finds it, so a failed
//! publish is visible whoever the caller is.
//!
//! **A producer that the client has stopped is replaced.** An idempotent
//! producer keeps its promise - no record twice, none out of order on a retry -
//! by stopping when it can no longer keep it: the client raises a fatal error,
//! and every later record is refused. The Java client does not stop; it takes a
//! new producer id and continues. A publisher that was given a way to build a
//! producer ([`KafkaRequestPublisher::replaceable`]) does the same: the publish
//! that finds the producer stopped puts a new one in its place and is sent
//! through it. The records that the stopped producer had in its queue have
//! failed, each caller answered with the error; the ones it had in flight are
//! waited for. A producer that stops again soon after it was put in place is
//! not replaced until [`REPLACE_INTERVAL`] has passed, so a cluster that
//! refuses every producer costs one client a minute and not one for each
//! publish.

use std::collections::HashMap;
use std::sync::{Mutex, RwLock};
use std::time::{Duration, Instant};

use platform_core::AppError;
use rdkafka::error::{KafkaError, RDKafkaErrorCode};
use rdkafka::message::{Header, OwnedHeaders};
use rdkafka::producer::future_producer::DeliveryFuture;
use rdkafka::producer::{FutureProducer, FutureRecord, Producer};
use rdkafka::util::Timeout;

/// How long a send may wait for local queue capacity before failing —
/// librdkafka's own delivery timeouts govern the broker leg.
const ENQUEUE_TIMEOUT: Duration = Duration::from_secs(10);

/// How long a send waits before it asks again for room in a full queue (the
/// `rdkafka` crate's own interval).
const ENQUEUE_RETRY: Duration = Duration::from_millis(100);

/// The shortest time between two replacements of a producer that the client
/// has stopped ([`KafkaRequestPublisher::replaceable`]).
pub const REPLACE_INTERVAL: Duration = Duration::from_secs(60);

/// How long a producer that was replaced is kept for the records it still has
/// in flight, before it is dropped.
const RETIRE_GRACE: Duration = Duration::from_secs(30);

/// Builds the producer that takes the place of one the client has stopped.
pub type ProducerFactory = Box<dyn Fn() -> Result<FutureProducer, AppError> + Send + Sync>;

/// How a publisher replaces a producer that the client has stopped.
struct Recovery {
    rebuild: ProducerFactory,
    /// The shortest time between two replacements.
    interval: Duration,
    /// When the producer in use was put in place, `None` for the first one.
    /// The lock makes the replacement one caller's work at a time.
    replaced: Mutex<Option<Instant>>,
}

/// One record that the client has accepted: the broker's acknowledgement is
/// still to come ([`KafkaRequestPublisher::hand_over`]).
pub struct Delivery {
    topic: String,
    report: DeliveryFuture,
}

impl Delivery {
    /// Wait for the delivery of the record to be known: `Ok` when the broker
    /// has acknowledged it, the failure otherwise - logged here, once.
    pub async fn acknowledged(self) -> Result<(), AppError> {
        match self.report.await {
            Ok(Ok(_)) => Ok(()),
            Ok(Err((error, _))) => Err(failed(&self.topic, &error.to_string())),
            // the client was dropped with the record still in its queue
            Err(_) => Err(failed(&self.topic, "the producer was closed")),
        }
    }
}

/// What a caller is told when the producer has stopped: the client's own
/// error, and the fatal error behind it by its name.
fn stopped_text(producer: &FutureProducer) -> String {
    let error = KafkaError::MessageProduction(RDKafkaErrorCode::Fatal);
    match producer.client().fatal_error() {
        Some((code, _)) => format!("{error}: {code:?}"),
        None => error.to_string(),
    }
}

/// Keep a producer that was replaced until the records it has in flight are
/// answered for, then drop it. The client has purged its queue itself, and it
/// leaves the records in flight to be acknowledged.
fn retire(stopped: FutureProducer) {
    tokio::task::spawn_blocking(move || {
        if let Err(e) = stopped.flush(Timeout::After(RETIRE_GRACE)) {
            log::warn!(
                "Kafka producer that was replaced still had {} record(s) in flight after {} s - {e}",
                stopped.in_flight_count(),
                RETIRE_GRACE.as_secs()
            );
        }
    });
}

fn failed(topic: &str, error: &str) -> AppError {
    log::error!("Failed to publish to topic {topic}: {error}");
    AppError::new(500, format!("Failed to publish to topic {topic} - {error}"))
}

/// The shared producer handle used by `simple.kafka.notification` (and, from
/// K2, the dead-letter writer).
pub struct KafkaRequestPublisher {
    producer: RwLock<FutureProducer>,
    recovery: Option<Recovery>,
}

/// A [`KafkaRequestPublisher::flush`] that ran out of time: `undelivered`
/// records were still waiting for the broker when the grace ended.
#[derive(Debug)]
pub struct FlushIncomplete {
    pub undelivered: usize,
    pub cause: KafkaError,
}

impl std::fmt::Display for FlushIncomplete {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        write!(
            f,
            "{} message(s) undelivered - {}",
            self.undelivered, self.cause
        )
    }
}

impl std::error::Error for FlushIncomplete {}

impl KafkaRequestPublisher {
    /// A publisher for one producer. A producer that the client stops with a
    /// fatal error stays stopped; see [`replaceable`](Self::replaceable).
    pub fn new(producer: FutureProducer) -> Self {
        KafkaRequestPublisher {
            producer: RwLock::new(producer),
            recovery: None,
        }
    }

    /// A publisher that replaces its producer when the client has stopped it
    /// with a fatal error: `rebuild` builds the new one, as the first was
    /// built. The publish that finds the producer stopped puts the new one in
    /// place and is sent through it. A producer that stops within
    /// [`REPLACE_INTERVAL`] of having been put in place is not replaced until
    /// that time has passed, and its callers are answered with the error.
    pub fn replaceable(producer: FutureProducer, rebuild: ProducerFactory) -> Self {
        KafkaRequestPublisher {
            producer: RwLock::new(producer),
            recovery: Some(Recovery {
                rebuild,
                interval: REPLACE_INTERVAL,
                replaced: Mutex::new(None),
            }),
        }
    }

    /// The shortest time between two replacements, in place of
    /// [`REPLACE_INTERVAL`]. It changes nothing for a publisher that was not
    /// built with [`replaceable`](Self::replaceable).
    pub fn replace_at_most_every(mut self, interval: Duration) -> Self {
        if let Some(recovery) = self.recovery.as_mut() {
            recovery.interval = interval;
        }
        self
    }

    /// The producer in use. A clone is a handle on the same client.
    fn current(&self) -> FutureProducer {
        self.producer
            .read()
            .expect("kafka publisher poisoned")
            .clone()
    }

    /// The producer in use has refused a record because the client stopped it:
    /// put a new one in its place, or find the one that another caller has
    /// put there. `None` when the publisher has no way to build one, when the
    /// stopped producer was itself put in place too recently, or when the new
    /// one cannot be built; the caller then fails with the client's error.
    fn replace_stopped(&self) -> Option<FutureProducer> {
        let recovery = self.recovery.as_ref()?;
        let mut replaced = recovery.replaced.lock().expect("kafka publisher poisoned");
        let stopped = self.current();
        let Some((code, reason)) = stopped.client().fatal_error() else {
            // another caller has replaced it while this one waited for the lock
            return Some(stopped);
        };
        if replaced.is_some_and(|at| at.elapsed() < recovery.interval) {
            return None;
        }
        match (recovery.rebuild)() {
            Ok(fresh) => {
                log::error!(
                    "Kafka producer stopped by a fatal error ({code:?}: {reason}) - replaced by a new one"
                );
                *self.producer.write().expect("kafka publisher poisoned") = fresh.clone();
                *replaced = Some(Instant::now());
                retire(stopped);
                Some(fresh)
            }
            Err(e) => {
                log::error!(
                    "Kafka producer stopped by a fatal error ({code:?}: {reason}) and cannot be replaced - {}",
                    e.message()
                );
                None
            }
        }
    }

    /// Deliver every record accepted so far, waiting at most `timeout` for the
    /// broker's acknowledgements — the shutdown path (`runtime::close_publisher`).
    /// The wait runs through the client's linger (`linger.ms`, 5 ms by default):
    /// the crate's flush cannot cut a linger short, so a template with a long
    /// linger flushes no faster than that linger. A timeout reports how many
    /// records were still undelivered, so the caller can decide whether a
    /// stopping process waits any longer.
    pub fn flush(&self, timeout: Duration) -> Result<(), FlushIncomplete> {
        self.current()
            .flush(Timeout::After(timeout))
            .map_err(|cause| FlushIncomplete {
                undelivered: self.in_flight_count(),
                cause,
            })
    }

    /// Records accepted by [`publish`](Self::publish) whose delivery report has
    /// not arrived yet.
    pub fn in_flight_count(&self) -> usize {
        usize::try_from(self.current().in_flight_count()).unwrap_or(0)
    }

    /// Publish one record and await the broker acknowledgement
    /// ([`hand_over`](Self::hand_over), then the [`Delivery`]). `partition`
    /// `None` lets the configured partitioner choose (default
    /// `murmur2_random` — uniform random for these keyless records); a `None`
    /// body is a Kafka tombstone.
    pub async fn publish(
        &self,
        topic: &str,
        partition: Option<i32>,
        headers: HashMap<String, Vec<u8>>,
        body: Option<Vec<u8>>,
    ) -> Result<(), AppError> {
        self.publish_keyed(topic, partition, None, headers, body)
            .await
    }

    /// Publish one record with a key (Java `KafkaRequestPublisher.publishSync`
    /// with a key): the dead-letter write passes the original record's key, so
    /// a keyed record lands on the dead-letter partition its key hashes to
    /// (murmur2, as the Java producer hashes it) and a reprocessor reads the key
    /// where the producer put it. The key's bytes are copied as they arrived.
    pub async fn publish_keyed(
        &self,
        topic: &str,
        partition: Option<i32>,
        key: Option<&[u8]>,
        headers: HashMap<String, Vec<u8>>,
        body: Option<Vec<u8>>,
    ) -> Result<(), AppError> {
        self.hand_over(topic, partition, key, headers, body)
            .await?
            .acknowledged()
            .await
    }

    /// Hand one record to the client and return when the client has it: the
    /// record is in the client's queue, and the returned [`Delivery`] resolves
    /// when the broker has acknowledged it. A full queue is asked again for
    /// room, for ten seconds at most; a record that the client refuses fails
    /// here.
    pub async fn hand_over(
        &self,
        topic: &str,
        partition: Option<i32>,
        key: Option<&[u8]>,
        headers: HashMap<String, Vec<u8>>,
        body: Option<Vec<u8>>,
    ) -> Result<Delivery, AppError> {
        let mut record: FutureRecord<'_, [u8], Vec<u8>> = FutureRecord::to(topic);
        if let Some(chosen) = partition {
            record = record.partition(chosen);
        }
        if let Some(bytes) = key {
            record = record.key(bytes);
        }
        if let Some(payload) = &body {
            record = record.payload(payload);
        }
        let mut kafka_headers = OwnedHeaders::new();
        for (key, value) in &headers {
            kafka_headers = kafka_headers.insert(Header {
                key,
                value: Some(value),
            });
        }
        record = record.headers(kafka_headers);
        let started = Instant::now();
        let mut producer = self.current();
        let mut replaced = false;
        loop {
            match producer.send_result(record) {
                Ok(report) => {
                    return Ok(Delivery {
                        topic: topic.to_string(),
                        report,
                    })
                }
                Err((KafkaError::MessageProduction(RDKafkaErrorCode::QueueFull), refused))
                    if started.elapsed() < ENQUEUE_TIMEOUT =>
                {
                    record = refused;
                    tokio::time::sleep(ENQUEUE_RETRY).await;
                }
                // the client has stopped this producer: send through a new one, once
                Err((KafkaError::MessageProduction(RDKafkaErrorCode::Fatal), refused))
                    if !replaced =>
                {
                    let Some(fresh) = self.replace_stopped() else {
                        return Err(failed(topic, &stopped_text(&producer)));
                    };
                    producer = fresh;
                    record = refused;
                    replaced = true;
                }
                Err((error, _)) => return Err(failed(topic, &error.to_string())),
            }
        }
    }

    /// The topic's partition count from the producer's own metadata view (no
    /// admin client). Bounds an application-supplied partition number — an
    /// out-of-range explicit partition does not fail fast on send. A stale
    /// count is conservative: partition counts only ever grow.
    pub fn partition_count(&self, topic: &str, timeout: Duration) -> Result<usize, AppError> {
        let metadata = self
            .current()
            .client()
            .fetch_metadata(Some(topic), Timeout::After(timeout))
            .map_err(|e| {
                AppError::new(500, format!("Unable to fetch metadata for {topic} - {e}"))
            })?;
        Ok(metadata
            .topics()
            .first()
            .map(|t| t.partitions().len())
            .unwrap_or(0))
    }
}
