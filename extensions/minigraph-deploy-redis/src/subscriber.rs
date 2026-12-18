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

//! An instance's subscription to the changes of the deployment store - Rust port of the Java
//! `DeploymentSubscriber`.
//!
//! It subscribes until it is subscribed: a Redis that is not there is tried again with a delay
//! that doubles up to half a minute, at the start and after a connection that dropped. Whenever
//! the subscription is established the instance reconciles: it subscribes first and reads the
//! store second, so a change between the two is not lost. An event is confirmed against the store
//! by the engine before anything moves.
//!
//! The subscription runs on the store's runtime and does nothing there but receive: a reconcile
//! and each event are handed to one worker thread, which keeps them in the order they arrived and
//! is free to block in the engine's calls.
//!
//! *Rust port:* the `redis` crate does not subscribe again after its connection drops, as Lettuce
//! does, so this subscriber opens a new connection itself, at once and then with the same
//! doubling delay.

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::mpsc::{Receiver, Sender};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use futures_util::StreamExt;
use knowledge_graph::deployment_store::{DeploymentStore, Unavailable};

use crate::store::RedisDeploymentStore;

const FIRST_DELAY: Duration = Duration::from_millis(1000);
const LONGEST_DELAY: Duration = Duration::from_millis(30000);
const NOT_STARTED: &str = "the subscription is not started";
const CLOSED: &str = "the subscription is closed";

/// What the subscriber drives: the engine, or a test's recorder.
pub(crate) trait Target: Send + Sync + 'static {
    /// The subscription is established: load what the store holds. An error means that the store
    /// cannot be read - the subscriber tries again.
    fn reconcile(&self) -> Result<(), Unavailable>;

    /// `op` is add, update, delete or sync; `set` is the set, for every operation but sync;
    /// `origin` is the instance that published the event. A part the event lacks is empty.
    fn event(&self, op: &str, set: &str, origin: &str);
}

enum Work {
    /// The reconcile that follows the subscription of this count.
    Reconcile(u64),
    Event(Vec<u8>),
}

/// What the instance knows of its subscription, held as one value: a reader sees the parts
/// together, so an instance that is not subscribed or not reconciled always has its reason.
#[derive(Clone)]
struct Status {
    /// The count of the subscriptions so far: a reconcile that was started for an earlier one
    /// changes nothing when it ends.
    subscription: u64,
    /// True while the channel is subscribed on a live connection.
    subscribed: bool,
    /// True once the reconcile that follows this subscription has finished.
    reconciled: bool,
    /// Why the instance is not subscribed or not reconciled; `None` exactly when it is both.
    problem: Option<String>,
}

impl Status {
    /// True while the given subscription is the one that is established.
    fn is_live(&self, given: u64) -> bool {
        self.subscribed && self.subscription == given
    }
}

struct State {
    store: Arc<RedisDeploymentStore>,
    target: Arc<dyn Target>,
    closed: AtomicBool,
    status: Mutex<Status>,
}

/// The subscription of one instance. It lives as long as the application and is closed at its
/// shutdown.
pub(crate) struct DeploymentSubscriber {
    state: Arc<State>,
    work: Mutex<Option<Sender<Work>>>,
    following: Mutex<Option<tokio::task::JoinHandle<()>>>,
}

impl DeploymentSubscriber {
    pub(crate) fn new(store: Arc<RedisDeploymentStore>, target: Arc<dyn Target>) -> Self {
        DeploymentSubscriber {
            state: Arc::new(State {
                store,
                target,
                closed: AtomicBool::new(false),
                status: Mutex::new(Status {
                    subscription: 0,
                    subscribed: false,
                    reconciled: false,
                    problem: Some(NOT_STARTED.to_string()),
                }),
            }),
            work: Mutex::new(None),
            following: Mutex::new(None),
        }
    }

    /// Subscribe in the background, so an application starts whether or not Redis is there.
    pub(crate) fn start(&self) {
        let (work, queued) = std::sync::mpsc::channel();
        let state = self.state.clone();
        let worker = std::thread::Builder::new()
            .name("graph-deploy-events".to_string())
            .spawn(move || state.work_through(queued));
        if let Err(e) = worker {
            log::error!("Deployment events cannot be handled - no worker thread: {e}");
            return;
        }
        let following = self
            .state
            .store
            .spawn(follow(self.state.clone(), work.clone()));
        *self.work.lock().expect("work") = Some(work);
        *self.following.lock().expect("following") = following;
    }

    /// True while the channel is subscribed on a live connection.
    #[cfg(test)]
    pub(crate) fn is_subscribed(&self) -> bool {
        self.state.status().subscribed
    }

    /// True once the reconcile that follows the latest subscription has finished.
    #[cfg(test)]
    pub(crate) fn is_reconciled(&self) -> bool {
        self.state.status().reconciled
    }

    /// Why the instance is not subscribed or not reconciled; `None` when it is both. The one
    /// read that says whether the instance is healthy: the answer and its reason are one value.
    pub(crate) fn problem(&self) -> Option<String> {
        self.state.status().problem
    }

    pub(crate) fn close(&self) {
        if !self.state.closed.swap(true, Ordering::SeqCst) {
            self.state.lost(CLOSED);
            if let Some(following) = self.following.lock().expect("following").take() {
                following.abort();
            }
            // the worker ends when the last sender is gone: this one, and the task's with its abort
            self.work.lock().expect("work").take();
        }
    }
}

impl Drop for DeploymentSubscriber {
    fn drop(&mut self) {
        self.close();
    }
}

impl State {
    fn closed(&self) -> bool {
        self.closed.load(Ordering::SeqCst)
    }

    /// What the instance knows now, as one value.
    fn status(&self) -> Status {
        self.status.lock().expect("status").clone()
    }

    fn lost(&self, how: &str) {
        let problem = format!("not subscribed to {} - {how}", self.store.describe());
        let mut status = self.status.lock().expect("status");
        status.subscribed = false;
        status.reconciled = false;
        status.problem = Some(problem);
    }

    /// A subscription is established: its count, for the reconcile that follows it.
    fn established(&self) -> u64 {
        let problem = format!(
            "subscribed to {}, and the reconcile that follows is not finished",
            self.store.describe()
        );
        let mut status = self.status.lock().expect("status");
        status.subscription += 1;
        status.subscribed = true;
        status.reconciled = false;
        status.problem = Some(problem);
        status.subscription
    }

    /// What a reconcile found, kept only while the subscription that it follows is the live one:
    /// a reconcile that ends after its subscription was lost, or after a later one was
    /// established, changes nothing.
    fn found(&self, subscription: u64, reconciled: bool, problem: Option<String>) {
        let mut status = self.status.lock().expect("status");
        if status.is_live(subscription) {
            status.reconciled = reconciled;
            status.problem = problem;
        }
    }

    /// The worker: a reconcile and each event, in the order they arrived.
    fn work_through(&self, queued: Receiver<Work>) {
        while let Ok(work) = queued.recv() {
            if self.closed() {
                return;
            }
            match work {
                Work::Reconcile(subscription) => self.reconcile(subscription),
                Work::Event(message) => self.handle(&message),
            }
        }
    }

    fn reconcile(&self, subscription: u64) {
        let mut delay = FIRST_DELAY;
        while !self.closed() && self.status().is_live(subscription) {
            match self.target.reconcile() {
                Ok(()) => {
                    self.found(subscription, true, None);
                    return;
                }
                Err(e) => {
                    let store = self.store.describe();
                    self.found(
                        subscription,
                        false,
                        Some(format!("subscribed to {store} and not reconciled - {e}")),
                    );
                    log::warn!(
                        "Deployment store {store} is subscribed and cannot be read - {e}; trying again"
                    );
                    self.pause(delay);
                    delay = (delay * 2).min(LONGEST_DELAY);
                }
            }
        }
    }

    fn handle(&self, message: &[u8]) {
        let event = match serde_json::from_slice::<serde_json::Value>(message) {
            Ok(serde_json::Value::Object(event)) => event,
            Ok(_) => return self.ignored("it is not a JSON object"),
            Err(e) => return self.ignored(&e.to_string()),
        };
        let part = |name: &str| match event.get(name) {
            None | Some(serde_json::Value::Null) => String::new(),
            Some(serde_json::Value::String(text)) => text.clone(),
            Some(other) => other.to_string(),
        };
        self.target
            .event(&part("op"), &part("set"), &part("origin"));
    }

    fn ignored(&self, why: &str) {
        log::warn!(
            "Deployment event ignored - it is not an event of {}: {why}",
            self.store.describe()
        );
    }

    /// Wait on the worker thread, in steps, so that a close ends the wait.
    fn pause(&self, delay: Duration) {
        let step = Duration::from_millis(50);
        let mut waited = Duration::ZERO;
        while waited < delay && !self.closed() {
            std::thread::sleep(step);
            waited += step;
        }
    }
}

/// The subscription itself, on the store's runtime: subscribe until subscribed, tell the worker
/// to reconcile, pass every message on, and begin again when the connection drops.
async fn follow(state: Arc<State>, work: Sender<Work>) {
    let store = state.store.describe();
    let mut delay = FIRST_DELAY;
    let mut reported = false;
    while !state.closed() {
        let mut pubsub = match subscribe(&state).await {
            Ok(pubsub) => pubsub,
            Err(reason) => {
                state.lost(&reason);
                if !reported {
                    reported = true;
                    log::warn!(
                        "Deployment store {store} cannot be reached - {reason}. This instance serves \
                         what it has and tries again until it is subscribed"
                    );
                }
                tokio::time::sleep(delay).await;
                delay = (delay * 2).min(LONGEST_DELAY);
                continue;
            }
        };
        delay = FIRST_DELAY;
        reported = false;
        let subscription = state.established();
        log::info!("Subscribed to {} - reconciling", state.store.channel());
        if work.send(Work::Reconcile(subscription)).is_err() {
            return;
        }
        {
            let mut messages = pubsub.on_message();
            while let Some(message) = messages.next().await {
                if work
                    .send(Work::Event(message.get_payload_bytes().to_vec()))
                    .is_err()
                {
                    return;
                }
            }
        }
        if state.closed() {
            return;
        }
        state.lost("the connection dropped");
        log::warn!(
            "Subscription to {store} dropped - this instance serves what it has; it subscribes \
             again, and a reconcile follows"
        );
    }
}

/// A connection of the subscription's own, subscribed to the store's channel - within the
/// configured timeout, from settings that are read now.
async fn subscribe(state: &State) -> Result<redis::aio::PubSub, String> {
    let settings = state.store.settings();
    let client = settings
        .client()
        .map_err(|e| state.store.reason_of(e.message()))?;
    let channel = state.store.channel().to_string();
    let subscribing = async move {
        let mut pubsub = client.get_async_pubsub().await?;
        pubsub.subscribe(channel).await?;
        Ok::<_, redis::RedisError>(pubsub)
    };
    match tokio::time::timeout(settings.timeout(), subscribing).await {
        Ok(Ok(pubsub)) => Ok(pubsub),
        Ok(Err(e)) => Err(state.store.reason_of(&e.to_string())),
        Err(_) => Err(state.store.reason_of(&format!(
            "no answer within {} ms",
            settings.timeout().as_millis()
        ))),
    }
}

#[cfg(test)]
mod tests {
    //! The twin of the two subscriber tests of the Java `RedisDeploymentStoreTest`, over a
    //! recorder in the engine's place: the subscriber is told every event in order and reconciles
    //! at every subscription; it tries again until Redis is there, and after it came back.

    use std::sync::atomic::{AtomicU16, AtomicUsize};

    use redis_connection::RedisConfig;
    use redis_test_double::{start_resp_double, BounceProxy};

    use super::*;

    const WAIT: Duration = Duration::from_secs(10);

    #[derive(Default)]
    struct Recorder {
        reconciles: AtomicUsize,
        events: Mutex<Vec<String>>,
        unreadable: AtomicBool,
    }

    impl Recorder {
        fn reconciles(&self) -> usize {
            self.reconciles.load(Ordering::SeqCst)
        }

        fn events(&self) -> Vec<String> {
            self.events.lock().expect("events").clone()
        }
    }

    impl Target for Recorder {
        fn reconcile(&self) -> Result<(), Unavailable> {
            if self.unreadable.load(Ordering::SeqCst) {
                return Err(Unavailable::new("the store of this test cannot be read"));
            }
            self.reconciles.fetch_add(1, Ordering::SeqCst);
            Ok(())
        }

        fn event(&self, op: &str, set: &str, origin: &str) {
            self.events
                .lock()
                .expect("events")
                .push(format!("{op}|{set}|{origin}"));
        }
    }

    /// A target whose every reconcile waits until the test lets it end.
    struct Held {
        entered: AtomicUsize,
        end: Mutex<Receiver<()>>,
    }

    impl Target for Held {
        fn reconcile(&self) -> Result<(), Unavailable> {
            self.entered.fetch_add(1, Ordering::SeqCst);
            // a test that is over has dropped its sender, which ends the wait too
            let _ = self.end.lock().expect("end").recv();
            Ok(())
        }

        fn event(&self, _op: &str, _set: &str, _origin: &str) {
            // the test that holds a reconcile publishes no event
        }
    }

    fn settings(port: u16) -> RedisConfig {
        RedisConfig::new("127.0.0.1", port, "", false, 0, 2000).with_heartbeat(0)
    }

    async fn until(condition: impl Fn() -> bool) -> bool {
        let started = std::time::Instant::now();
        while started.elapsed() < WAIT {
            if condition() {
                return true;
            }
            tokio::time::sleep(Duration::from_millis(25)).await;
        }
        condition()
    }

    async fn publish(port: u16, channel: &str, message: &str) {
        let mut client = redis::Client::open(format!("redis://127.0.0.1:{port}/"))
            .expect("a client")
            .get_multiplexed_async_connection()
            .await
            .expect("a connection");
        let _: i64 = redis::cmd("PUBLISH")
            .arg(channel)
            .arg(message)
            .query_async(&mut client)
            .await
            .expect("published");
    }

    #[tokio::test(flavor = "multi_thread", worker_threads = 2)]
    async fn a_subscriber_is_told_every_event_and_reconciles_at_every_subscription() {
        let (redis_port, _store, _journal) = start_resp_double("7.4.0").await;
        let proxy = BounceProxy::start(redis_port).await;
        let port = proxy.port();
        let store = Arc::new(RedisDeploymentStore::new(
            move || settings(port),
            "unit-subscriber",
            "here",
        ));
        let recorder = Arc::new(Recorder::default());
        let subscriber = DeploymentSubscriber::new(store.clone(), recorder.clone());
        assert_eq!(Some(NOT_STARTED.to_string()), subscriber.problem());

        subscriber.start();
        assert!(
            until(|| subscriber.is_reconciled()).await,
            "{:?}",
            subscriber.problem()
        );
        assert!(subscriber.is_subscribed());
        assert_eq!(None, subscriber.problem());
        assert_eq!(1, recorder.reconciles());

        for message in [
            r#"{"op":"add","set":"alpha","sha256":"d1","origin":"other"}"#,
            r#"{"op":"update","set":"alpha","sha256":"d2","origin":"other"}"#,
            "not an event",
            r#"["a","list"]"#,
            r#"{"op":"delete","set":"alpha","origin":"other"}"#,
            r#"{"op":"sync","origin":"other"}"#,
        ] {
            publish(redis_port, store.channel(), message).await;
        }
        assert!(
            until(|| recorder.events().len() == 4).await,
            "{:?}",
            recorder.events()
        );
        assert_eq!(
            vec![
                "add|alpha|other",
                "update|alpha|other",
                "delete|alpha|other",
                "sync||other"
            ],
            recorder.events()
        );

        // the connection drops and returns: subscribed again, and a reconcile follows
        proxy.bounce().await;
        assert!(
            until(|| recorder.reconciles() == 2 && subscriber.is_reconciled()).await,
            "{:?}",
            subscriber.problem()
        );
        publish(
            redis_port,
            store.channel(),
            r#"{"op":"add","set":"beta","origin":"other"}"#,
        )
        .await;
        assert!(
            until(|| recorder.events().len() == 5).await,
            "{:?}",
            recorder.events()
        );

        subscriber.close();
        assert!(!subscriber.is_subscribed());
        store.close();
    }

    #[tokio::test(flavor = "multi_thread", worker_threads = 2)]
    async fn a_reconcile_that_ends_after_its_subscription_was_lost_changes_nothing() {
        let (redis_port, _store, _journal) = start_resp_double("7.4.0").await;
        let proxy = BounceProxy::start(redis_port).await;
        let port = proxy.port();
        let store = Arc::new(RedisDeploymentStore::new(
            move || settings(port),
            "unit-held",
            "here",
        ));
        let (end, ended) = std::sync::mpsc::channel();
        let held = Arc::new(Held {
            entered: AtomicUsize::new(0),
            end: Mutex::new(ended),
        });
        let subscriber = DeploymentSubscriber::new(store.clone(), held.clone());
        let entered = |count: usize| {
            let held = held.clone();
            move || held.entered.load(Ordering::SeqCst) == count
        };

        subscriber.start();
        assert!(until(entered(1)).await, "the first reconcile");
        // the connection drops while that reconcile runs: not subscribed, and it says why
        proxy.outage().await;
        assert!(until(|| !subscriber.is_subscribed()).await);
        let problem = subscriber.problem().unwrap_or_default();
        assert!(
            problem.starts_with("not subscribed to redis graphset:{unit-held} - "),
            "{problem}"
        );
        // it returns, so a second reconcile waits behind the first, which now ends
        proxy.restore();
        assert!(until(|| subscriber.is_subscribed()).await);
        end.send(()).expect("the first reconcile ends");
        assert!(until(entered(2)).await, "the second reconcile");
        // the first reconcile followed a subscription that is gone, so it changed nothing: the
        // instance is not reconciled until the reconcile of the live subscription has finished,
        // and it still says why
        assert!(!subscriber.is_reconciled());
        assert_eq!(
            Some(
                "subscribed to redis graphset:{unit-held}, and the reconcile that follows is not \
                 finished"
                    .to_string()
            ),
            subscriber.problem()
        );
        end.send(()).expect("the second reconcile ends");
        assert!(
            until(|| subscriber.is_reconciled()).await,
            "{:?}",
            subscriber.problem()
        );
        assert_eq!(None, subscriber.problem());

        // a subscriber that is closed is not subscribed, and says so
        subscriber.close();
        assert!(!subscriber.is_subscribed());
        assert_eq!(
            Some(
                "not subscribed to redis graphset:{unit-held} - the subscription is closed"
                    .to_string()
            ),
            subscriber.problem()
        );
        store.close();
    }

    #[tokio::test(flavor = "multi_thread", worker_threads = 2)]
    async fn a_subscriber_tries_again_until_redis_is_there_and_after_it_came_back() {
        // a port nothing listens on: bound, read and given up
        let closed = std::net::TcpListener::bind("127.0.0.1:0")
            .expect("a port")
            .local_addr()
            .expect("its address")
            .port();
        let port = Arc::new(AtomicU16::new(closed));
        let read = port.clone();
        let store = Arc::new(RedisDeploymentStore::new(
            move || settings(read.load(Ordering::SeqCst)),
            "unit-retry",
            "here",
        ));
        let recorder = Arc::new(Recorder::default());
        let subscriber = DeploymentSubscriber::new(store.clone(), recorder.clone());
        let not_subscribed = "not subscribed to redis graphset:{unit-retry} - ";
        let starts = |text: &'static str| {
            let subscriber = &subscriber;
            move || subscriber.problem().is_some_and(|p| p.starts_with(text))
        };

        // Redis is not there: the instance says so, with the Redis it was told to use
        subscriber.start();
        let named = format!("{not_subscribed}Redis at 127.0.0.1:{closed} - ");
        assert!(
            until(|| subscriber.problem().is_some_and(|p| p.starts_with(&named))).await,
            "{:?}",
            subscriber.problem()
        );
        assert!(!subscriber.is_subscribed());
        assert_eq!(0, recorder.reconciles());

        // Redis is there: the next attempt reads the settings again, subscribes and reconciles
        let (redis_port, _store, _journal) = start_resp_double("7.4.0").await;
        let proxy = BounceProxy::start(redis_port).await;
        port.store(proxy.port(), Ordering::SeqCst);
        assert!(
            until(|| subscriber.is_reconciled()).await,
            "{:?}",
            subscriber.problem()
        );
        assert_eq!(None, subscriber.problem());
        assert_eq!(1, recorder.reconciles());

        // an outage while the instance runs
        proxy.outage().await;
        assert!(
            until(starts(not_subscribed)).await,
            "{:?}",
            subscriber.problem()
        );
        assert!(until(|| !subscriber.is_subscribed() && !subscriber.is_reconciled()).await);

        // Redis returns and the store cannot be read yet: subscribed, not reconciled, and said so
        recorder.unreadable.store(true, Ordering::SeqCst);
        proxy.restore();
        let not_reconciled = "subscribed to redis graphset:{unit-retry} and not reconciled - ";
        assert!(
            until(starts(not_reconciled)).await,
            "{:?}",
            subscriber.problem()
        );
        assert!(subscriber.is_subscribed());
        assert!(!subscriber.is_reconciled());

        recorder.unreadable.store(false, Ordering::SeqCst);
        assert!(
            until(|| subscriber.is_reconciled()).await,
            "{:?}",
            subscriber.problem()
        );
        assert_eq!(None, subscriber.problem());
        assert_eq!(2, recorder.reconciles());

        subscriber.close();
        store.close();
    }
}
