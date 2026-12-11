/*

   Copyright 2018-2026 Accenture Technology

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.

*/

//! A producer that the Kafka client has stopped is replaced
//! (`KafkaRequestPublisher::replaceable`).
//!
//! An idempotent producer of this client stops when the broker's answer shows
//! that the two disagree on what was written: the client raises a fatal error
//! and refuses every later record. The shipped producer template asks for an
//! idempotent producer, so the publisher that the library builds replaces a
//! stopped producer and sends the record that found it stopped through the
//! new one.
//!
//! The broker is librdkafka's in-process mock cluster, which answers one
//! produce request with an error on demand. Two cases are controls: they pin
//! what the client does without the replacement, so a client that changes its
//! behavior fails them and says that the replacement has lost its reason.

use std::collections::HashMap;
use std::ffi::CString;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use minimalist_kafka::KafkaRequestPublisher;
use platform_core::AppError;
use rdkafka::config::ClientConfig;
use rdkafka::mocking::MockCluster;
use rdkafka::producer::{DefaultProducerContext, FutureProducer, Producer};
use rdkafka::types::{RDKafkaApiKey, RDKafkaRespErr};

const TOPIC: &str = "t-recovery";
/// The mock cluster's one broker.
const BROKER: i32 = 1;

type Cluster = MockCluster<'static, DefaultProducerContext>;

fn cluster() -> &'static Cluster {
    let cluster: &'static Cluster = Box::leak(Box::new(MockCluster::new(1).expect("mock cluster")));
    cluster.create_topic(TOPIC, 1, 1).expect("topic");
    cluster
}

fn producer(servers: &str, idempotent: bool) -> FutureProducer {
    ClientConfig::new()
        .set("bootstrap.servers", servers)
        .set("acks", "all")
        .set("message.timeout.ms", "8000")
        .set(
            "enable.idempotence",
            if idempotent { "true" } else { "false" },
        )
        .create()
        .expect("producer")
}

/// The producers that a publisher was given and has built, in order.
#[derive(Clone, Default)]
struct Built(Arc<Mutex<Vec<FutureProducer>>>);

impl Built {
    fn count(&self) -> usize {
        self.0.lock().expect("built mutex").len()
    }

    fn latest(&self) -> FutureProducer {
        self.0
            .lock()
            .expect("built mutex")
            .last()
            .expect("a producer")
            .clone()
    }

    fn add(&self, producer: &FutureProducer) {
        self.0.lock().expect("built mutex").push(producer.clone());
    }
}

/// A publisher as the library builds it: an idempotent producer, and the way
/// to build the next one.
fn replaceable(cluster: &Cluster) -> (KafkaRequestPublisher, Built) {
    let built = Built::default();
    let servers = cluster.bootstrap_servers();
    let first = producer(&servers, true);
    built.add(&first);
    let record = built.clone();
    let publisher = KafkaRequestPublisher::replaceable(
        first,
        Box::new(move || {
            let next = producer(&servers, true);
            record.add(&next);
            Ok(next)
        }),
    );
    (publisher, built)
}

async fn publish(publisher: &KafkaRequestPublisher) -> Result<(), AppError> {
    publisher
        .publish(TOPIC, None, HashMap::new(), Some(b"record".to_vec()))
        .await
}

/// The broker answers the next produce request with a sequence error that an
/// idempotent client cannot explain.
fn answer_out_of_order(cluster: &Cluster) {
    cluster.request_errors(
        RDKafkaApiKey::Produce,
        &[RDKafkaRespErr::RD_KAFKA_RESP_ERR_OUT_OF_ORDER_SEQUENCE_NUMBER],
    );
}

/// Stop a producer with the client's own hook for a fatal error.
fn stop(producer: &FutureProducer) {
    let reason = CString::new("stopped by the test").expect("reason");
    // SAFETY: the pointer is the live client of `producer`, which outlives the
    // call, and the reason is a NUL-terminated string that the client copies.
    unsafe {
        rdkafka::bindings::rd_kafka_test_fatal_error(
            producer.client().native_ptr(),
            RDKafkaRespErr::RD_KAFKA_RESP_ERR_OUT_OF_ORDER_SEQUENCE_NUMBER,
            reason.as_ptr(),
        );
    }
    assert!(
        producer.client().fatal_error().is_some(),
        "the client did not take the fatal error"
    );
}

/// The broker's sequence error fails its record and stops the producer. The
/// next record finds it stopped, a new producer takes its place, and the
/// record is published through it; nothing after that fails.
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn a_stopped_producer_is_replaced_and_the_next_record_is_published() {
    let cluster = cluster();
    let (publisher, built) = replaceable(cluster);
    for _ in 0..3 {
        publish(&publisher).await.expect("delivered");
    }
    let first = built.latest();

    answer_out_of_order(cluster);
    let refused = publish(&publisher)
        .await
        .expect_err("the record that met the sequence error fails");
    cluster.clear_request_errors(RDKafkaApiKey::Produce);
    assert_eq!(500, refused.status());
    assert!(
        refused.message().contains("OutOfOrderSequenceNumber"),
        "the failure: {}",
        refused.message()
    );
    assert!(
        first.client().fatal_error().is_some(),
        "the client did not stop its producer"
    );
    assert_eq!(
        1,
        built.count(),
        "nothing is replaced before a record needs it"
    );

    publish(&publisher)
        .await
        .expect("the next record is published through a new producer");
    assert_eq!(
        2,
        built.count(),
        "one producer took the place of the stopped one"
    );
    assert!(built.latest().client().fatal_error().is_none());

    publish(&publisher).await.expect("delivered");
    assert_eq!(2, built.count(), "a producer that works is not replaced");
}

/// Control: a publisher without a way to build a producer keeps the stopped
/// one, and every later record is refused. This is what the replacement is
/// for.
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn without_a_way_to_build_one_the_producer_stays_stopped() {
    let cluster = cluster();
    let publisher = KafkaRequestPublisher::new(producer(&cluster.bootstrap_servers(), true));
    for _ in 0..3 {
        publish(&publisher).await.expect("delivered");
    }
    answer_out_of_order(cluster);
    publish(&publisher)
        .await
        .expect_err("the record that met the sequence error fails");
    cluster.clear_request_errors(RDKafkaApiKey::Produce);

    for _ in 0..2 {
        let refused = publish(&publisher)
            .await
            .expect_err("a stopped producer refuses every record");
        assert_eq!(500, refused.status());
        assert!(
            refused.message().contains("Fatal")
                && refused.message().contains("OutOfOrderSequenceNumber"),
            "the failure names the fatal error: {}",
            refused.message()
        );
    }
}

/// Control: a producer that is not idempotent does not stop on the same
/// answer. That record fails and the next is published, with no replacement.
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn a_producer_that_is_not_idempotent_does_not_stop() {
    let cluster = cluster();
    let plain = producer(&cluster.bootstrap_servers(), false);
    let publisher = KafkaRequestPublisher::new(plain.clone());
    for _ in 0..3 {
        publish(&publisher).await.expect("delivered");
    }
    answer_out_of_order(cluster);
    publish(&publisher)
        .await
        .expect_err("the record that met the error fails");
    cluster.clear_request_errors(RDKafkaApiKey::Produce);

    assert!(plain.client().fatal_error().is_none());
    publish(&publisher)
        .await
        .expect("the next record is published by the same producer");
}

/// A producer that stops again soon after it was put in place is not
/// replaced: its callers are answered with the error until the interval has
/// passed, and then the next record gets a new producer.
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn a_producer_that_stops_again_at_once_waits_for_the_interval() {
    let cluster = cluster();
    let (publisher, built) = replaceable(cluster);
    let publisher = publisher.replace_at_most_every(Duration::from_millis(1500));
    publish(&publisher).await.expect("delivered");

    stop(&built.latest());
    publish(&publisher)
        .await
        .expect("the first replacement is immediate");
    assert_eq!(2, built.count());

    stop(&built.latest());
    for _ in 0..3 {
        let refused = publish(&publisher)
            .await
            .expect_err("a producer that stopped at once is not replaced yet");
        assert_eq!(500, refused.status());
        assert!(
            refused.message().contains("Fatal"),
            "the failure: {}",
            refused.message()
        );
    }
    assert_eq!(
        2,
        built.count(),
        "no producer was built inside the interval"
    );

    tokio::time::sleep(Duration::from_millis(1600)).await;
    publish(&publisher)
        .await
        .expect("after the interval the next record gets a new producer");
    assert_eq!(3, built.count());
}

/// Many records find the producer stopped at the same moment: one of them
/// replaces it, and all of them are published.
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn many_callers_at_once_replace_it_once() {
    let cluster = cluster();
    let (publisher, built) = replaceable(cluster);
    let publisher = Arc::new(publisher);
    publish(&publisher).await.expect("delivered");

    stop(&built.latest());
    let delivered = Arc::new(AtomicUsize::new(0));
    let mut callers = Vec::new();
    for _ in 0..50 {
        let (publisher, delivered) = (publisher.clone(), delivered.clone());
        callers.push(tokio::spawn(async move {
            if publish(&publisher).await.is_ok() {
                delivered.fetch_add(1, Ordering::SeqCst);
            }
        }));
    }
    for caller in callers {
        caller.await.expect("caller");
    }
    assert_eq!(50, delivered.load(Ordering::SeqCst));
    assert_eq!(2, built.count(), "the stopped producer was replaced once");
}

/// The records that the stopped producer had in flight are not lost with it:
/// the producer is kept until the broker has answered for them.
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn the_records_in_flight_when_it_stopped_are_delivered() {
    let cluster = cluster();
    let (publisher, built) = replaceable(cluster);
    publish(&publisher).await.expect("delivered");

    // the broker holds its acknowledgements back, so the next records stay in flight
    cluster
        .broker_round_trip_time(BROKER, Duration::from_millis(1200))
        .expect("round-trip time");
    let mut in_flight = Vec::new();
    for _ in 0..2 {
        in_flight.push(
            publisher
                .hand_over(TOPIC, None, None, HashMap::new(), Some(b"record".to_vec()))
                .await
                .expect("handed over"),
        );
        // one produce request for each record
        tokio::time::sleep(Duration::from_millis(50)).await;
    }
    stop(&built.latest());
    let through_the_new_one = publisher
        .hand_over(TOPIC, None, None, HashMap::new(), Some(b"record".to_vec()))
        .await
        .expect("handed over to a new producer");
    assert_eq!(2, built.count());
    cluster
        .broker_round_trip_time(BROKER, Duration::ZERO)
        .expect("round-trip time");

    for delivery in in_flight {
        delivery
            .acknowledged()
            .await
            .expect("a record that was in flight is delivered by the producer that was replaced");
    }
    through_the_new_one.acknowledged().await.expect("delivered");
}
