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

//! `simple.kafka.notification` answers on delivery: its worker is free once
//! the Kafka client has the record, and a caller that gave a reply address is
//! answered when the delivery is known (the twin of the Java engine's
//! `NotificationDeliveryTest`).
//!
//! The broker is librdkafka's in-process mock cluster. Its round-trip time
//! holds every acknowledgement back for as long as a case needs, so "the
//! record is with the client and nobody has been answered" is a state the
//! test can look at.

use std::collections::{HashMap, HashSet};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use async_trait::async_trait;
use minimalist_kafka::{runtime, KafkaRequestPublisher, SimpleKafkaNotification};
use platform_core::platform::FunctionOptions;
use platform_core::{trace, AppError, ComposableFunction, EventEnvelope, Platform, PostOffice};
use rdkafka::config::ClientConfig;
use rdkafka::mocking::MockCluster;
use rdkafka::producer::{DefaultProducerContext, FutureProducer};
use rdkafka::types::{RDKafkaApiKey, RDKafkaRespErr};

const TOPIC: &str = "t-delivery";
const ROUTE: &str = "delivery.test.notification";
const ANSWERS: &str = "delivery.test.answers";
/// The mock cluster's one broker.
const BROKER: i32 = 1;
/// How long the broker holds an acknowledgement back in the cases that look
/// at records in flight.
const HELD: Duration = Duration::from_millis(1500);
const WAIT: Duration = Duration::from_secs(10);

type Cluster = MockCluster<'static, DefaultProducerContext>;

/// Stands in for the caller's reply address: it keeps the answers it receives.
/// An event interceptor, so each answer arrives as the envelope that was sent.
struct Answers {
    received: Arc<Mutex<Vec<EventEnvelope>>>,
}

#[async_trait]
impl ComposableFunction for Answers {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        self.received.lock().expect("answers mutex").push(input);
        Ok(EventEnvelope::new())
    }
}

/// Keeps every dataset delivered to `distributed.tracing`.
struct TelemetryCapture {
    datasets: Arc<Mutex<Vec<serde_json::Value>>>,
}

#[async_trait]
impl ComposableFunction for TelemetryCapture {
    async fn handle_event(
        &self,
        _headers: HashMap<String, String>,
        input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        if let Ok(dataset) = input.body_as::<serde_json::Value>() {
            self.datasets.lock().expect("capture mutex").push(dataset);
        }
        Ok(EventEnvelope::new())
    }
}

struct Fixture {
    platform: Platform,
    publisher: Arc<KafkaRequestPublisher>,
    answers: Arc<Mutex<Vec<EventEnvelope>>>,
    datasets: Arc<Mutex<Vec<serde_json::Value>>>,
}

/// A platform of its own with the notification function on ONE worker, a
/// reply address that keeps its answers, and a capture at
/// `distributed.tracing`.
fn fixture(publisher: &Arc<KafkaRequestPublisher>) -> Fixture {
    let platform = Platform::new();
    let answers = Arc::new(Mutex::new(Vec::new()));
    let datasets = Arc::new(Mutex::new(Vec::new()));
    platform
        .register_private(ROUTE, Arc::new(SimpleKafkaNotification), 1)
        .expect("register the notification function");
    platform
        .register_with_options(
            ANSWERS,
            Arc::new(Answers {
                received: answers.clone(),
            }),
            5,
            FunctionOptions {
                zero_traced: false,
                interceptor: true,
                private: true,
            },
        )
        .expect("register the reply address");
    platform
        .register(
            "distributed.tracing",
            Arc::new(TelemetryCapture {
                datasets: datasets.clone(),
            }),
            1,
        )
        .expect("register the telemetry capture");
    Fixture {
        platform,
        publisher: publisher.clone(),
        answers,
        datasets,
    }
}

fn request(cid: &str) -> EventEnvelope {
    EventEnvelope::new()
        .set_to(ROUTE)
        .set_header("topic", TOPIC)
        .set_reply_to(ANSWERS)
        .set_correlation_id(cid)
        .set_raw_body(rmpv::Value::Binary(b"payload".to_vec()))
}

async fn wait_until(condition: impl Fn() -> bool, limit: Duration) -> bool {
    let deadline = tokio::time::Instant::now() + limit;
    while !condition() {
        if tokio::time::Instant::now() >= deadline {
            return false;
        }
        tokio::time::sleep(Duration::from_millis(10)).await;
    }
    true
}

fn records_of(fixture: &Fixture, trace_id: &str, service: &str) -> Vec<serde_json::Value> {
    fixture
        .datasets
        .lock()
        .expect("capture mutex")
        .iter()
        .filter(|d| d["trace"]["id"] == trace_id && d["trace"]["service"] == service)
        .cloned()
        .collect()
}

/// One mock cluster and one publisher for the file: the process-wide runtime
/// holds one publisher, and the cases run one after the other because each
/// sets the broker's behavior.
#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn the_notification_answers_on_delivery() {
    test_support::run_at_exit(platform_core::util::elastic_queue::shutdown_cleanup);
    let cluster: &'static Cluster = Box::leak(Box::new(MockCluster::new(1).expect("mock cluster")));
    cluster.create_topic(TOPIC, 1, 1).expect("topic");
    let producer: FutureProducer = ClientConfig::new()
        .set("bootstrap.servers", cluster.bootstrap_servers())
        .set("message.timeout.ms", "8000")
        .create()
        .expect("producer");
    let publisher = Arc::new(KafkaRequestPublisher::new(producer));
    runtime::set_publisher(publisher.clone());
    // the first record also fetches the topic's metadata: sent before any case holds the broker back
    publisher
        .publish(TOPIC, None, HashMap::new(), Some(b"warm-up".to_vec()))
        .await
        .expect("the warm-up record is acknowledged");

    the_worker_is_free_at_hand_over_and_the_caller_is_answered_on_delivery(cluster, &publisher)
        .await;
    a_failed_delivery_is_answered_with_its_error(cluster, &publisher).await;
    the_record_of_a_call_with_a_reply_address_is_written_on_delivery(cluster, &publisher).await;
    a_request_response_call_reads_the_time_until_delivery(cluster, &publisher).await;
}

/// One worker, two requests, and a broker that acknowledges nothing for a
/// while: both records are with the client, so the worker did not wait for
/// the first acknowledgement, and neither caller has an answer. Each caller
/// is answered when its record is acknowledged.
async fn the_worker_is_free_at_hand_over_and_the_caller_is_answered_on_delivery(
    cluster: &'static Cluster,
    publisher: &Arc<KafkaRequestPublisher>,
) {
    let fixture = fixture(publisher);
    let po = PostOffice::new(&fixture.platform);
    cluster
        .broker_round_trip_time(BROKER, HELD)
        .expect("hold the acknowledgements back");
    po.send(request("first")).await.expect("first request");
    po.send(request("second")).await.expect("second request");
    let both_handed_over = wait_until(
        || fixture.publisher.in_flight_count() == 2,
        HELD - Duration::from_millis(500),
    )
    .await;
    assert!(
        both_handed_over,
        "the one worker was held by the first record: {} in flight",
        fixture.publisher.in_flight_count()
    );
    assert!(
        fixture.answers.lock().expect("answers mutex").is_empty(),
        "a caller was answered before its record was acknowledged"
    );
    let answered = wait_until(
        || fixture.answers.lock().expect("answers mutex").len() == 2,
        WAIT,
    )
    .await;
    cluster
        .broker_round_trip_time(BROKER, Duration::ZERO)
        .expect("release the broker");
    assert!(answered, "the callers were not answered on delivery");
    let answers = fixture.answers.lock().expect("answers mutex").clone();
    let cids: HashSet<String> = answers
        .iter()
        .filter_map(|a| a.correlation_id().map(str::to_string))
        .collect();
    assert_eq!(
        HashSet::from(["first".to_string(), "second".to_string()]),
        cids
    );
    for answer in &answers {
        assert_eq!(200, answer.status());
        assert_eq!(Some(ROUTE), answer.from());
    }
}

/// A record that the broker refuses is answered with the failure.
async fn a_failed_delivery_is_answered_with_its_error(
    cluster: &'static Cluster,
    publisher: &Arc<KafkaRequestPublisher>,
) {
    let fixture = fixture(publisher);
    let po = PostOffice::new(&fixture.platform);
    // an error that the client does not retry
    cluster.request_errors(
        RDKafkaApiKey::Produce,
        &[RDKafkaRespErr::RD_KAFKA_RESP_ERR_MSG_SIZE_TOO_LARGE],
    );
    po.send(request("refused")).await.expect("request");
    let answered = wait_until(
        || fixture.answers.lock().expect("answers mutex").len() == 1,
        WAIT,
    )
    .await;
    cluster.clear_request_errors(RDKafkaApiKey::Produce);
    assert!(answered, "the caller was not told of the failed delivery");
    let answer = fixture.answers.lock().expect("answers mutex")[0].clone();
    assert_eq!(500, answer.status());
    assert_eq!(Some("refused"), answer.correlation_id());
    let message = answer.body_as::<String>().unwrap_or_default();
    assert!(
        message.contains("Failed to publish to topic t-delivery"),
        "the answer: {message}"
    );
}

/// A call that is no request-response, as a flow's task is: the function's
/// record is written once, when the delivery is known and with the time until
/// then, and the function that receives the answer is the child of its span.
async fn the_record_of_a_call_with_a_reply_address_is_written_on_delivery(
    cluster: &'static Cluster,
    publisher: &Arc<KafkaRequestPublisher>,
) {
    let fixture = fixture(publisher);
    let po = PostOffice::new(&fixture.platform);
    let held = Duration::from_millis(400);
    cluster
        .broker_round_trip_time(BROKER, held)
        .expect("hold the acknowledgement back");
    let trace_id = trace::new_trace_id();
    po.send(request("traced").set_trace(&trace_id, "TEST /kafka/delivery"))
        .await
        .expect("request");
    // the worker has returned and the record is in flight: no record of the function yet
    assert!(wait_until(|| fixture.publisher.in_flight_count() == 1, held / 2).await);
    assert!(
        records_of(&fixture, &trace_id, ROUTE).is_empty(),
        "the record was written before the delivery was known"
    );
    let recorded = wait_until(
        || {
            !records_of(&fixture, &trace_id, ROUTE).is_empty()
                && !records_of(&fixture, &trace_id, ANSWERS).is_empty()
        },
        WAIT,
    )
    .await;
    cluster
        .broker_round_trip_time(BROKER, Duration::ZERO)
        .expect("release the broker");
    assert!(recorded, "no record of the function and of its caller");
    tokio::time::sleep(Duration::from_millis(200)).await;
    let records = records_of(&fixture, &trace_id, ROUTE);
    assert_eq!(1, records.len(), "{records:?}");
    let record = &records[0];
    let exec_time = record["trace"]["exec_time"].as_f64().unwrap_or(-1.0);
    assert!(exec_time >= held.as_millis() as f64, "{record}");
    assert_eq!(serde_json::json!(true), record["trace"]["success"]);
    let received = &records_of(&fixture, &trace_id, ANSWERS)[0];
    assert_eq!(
        received["trace"]["parent_span_id"], record["trace"]["span_id"],
        "{received}"
    );
}

/// A request-response call: the answer says how long the delivery took.
async fn a_request_response_call_reads_the_time_until_delivery(
    cluster: &'static Cluster,
    publisher: &Arc<KafkaRequestPublisher>,
) {
    let fixture = fixture(publisher);
    let po = PostOffice::new(&fixture.platform);
    let held = Duration::from_millis(300);
    cluster
        .broker_round_trip_time(BROKER, held)
        .expect("hold the acknowledgement back");
    let response = po
        .request(
            EventEnvelope::new()
                .set_to(ROUTE)
                .set_header("topic", TOPIC)
                .set_raw_body(rmpv::Value::Binary(b"payload".to_vec())),
            WAIT,
        )
        .await;
    cluster
        .broker_round_trip_time(BROKER, Duration::ZERO)
        .expect("release the broker");
    let response = response.expect("the function answers");
    assert_eq!(200, response.status());
    assert!(
        response
            .exec_time()
            .is_some_and(|ms| f64::from(ms) >= held.as_millis() as f64),
        "answer: {:?}",
        response.exec_time()
    );
}
