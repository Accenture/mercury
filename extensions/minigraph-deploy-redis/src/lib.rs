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

//! The hot-deployed graph sets of a MiniGraph application held in Redis - Rust port of the Java
//! `extensions/minigraph-deploy-redis` module (RFC-0021 in the Java repository's register).
//!
//! In the folder mode of hot deployment every instance of an application mounts one hot folder.
//! With this crate linked into the application and `graph.hot.store=redis`, Redis holds the
//! durable copy of the deployed sets and an instance's hot folder is its own working copy:
//!
//! - [`RedisDeploymentStore`] is the engine's deployment store: two hashes for the records and
//!   the packages, a third for the ownership of graph ids, and one channel for the changes.
//! - [`DeploymentStoreSetup`] installs it before the engine compiles its graph models
//!   (`#[before_application]`, sequence 4; the engine reads its durable copy at sequence 6).
//!   Nothing connects there: the engine's first read opens the connection, and an application
//!   starts whether or not Redis is there.
//! - [`DeploymentSubscription`] starts the instance's subscription once the application is up.
//!   The subscription is what keeps the instance equal to the store from then on: an event for
//!   each change, and a reconcile whenever the subscription is established - which is also how an
//!   instance that started while Redis was down gets its sets when Redis returns.
//! - [`DeploymentHealth`] is the route `graph.deployment.health`.
//!
//! Configuration: `graph.hot.namespace` scopes the keys and the channel and is the application's
//! name unless it is set; the connection is read from `graph.hot.redis.*`, each key falling back
//! to its `redis.*` form. The crate linked into an application changes nothing by itself:
//! `graph.hot.store=redis` selects the store. Reference the crate from `main.rs` so that the
//! linker keeps its annotation inventory.
//!
//! The keys, the channel, the events and the scripts are the Java extension's, so the Java and
//! the Rust instances of one application can share a store.

mod health;
mod store;
mod subscriber;

use std::sync::{Arc, RwLock};

use async_trait::async_trait;
use knowledge_graph::deployment_store::{DeploymentStore, Unavailable};
use knowledge_graph::hot_deployment;
use platform_core::{
    before_application, main_application, AppConfigReader, AppError, EntryPoint, Platform,
};
use redis_connection::RedisConfig;

pub use health::{DeploymentHealth, HEALTH_ROUTE};
pub use store::{RedisDeploymentStore, COMMIT, REMOVE};
use subscriber::{DeploymentSubscriber, Target};

/// The scope of the store's keys and channel; the application's name unless it is set.
pub const NAMESPACE_KEY: &str = "graph.hot.namespace";
/// The connection settings of the store, each falling back to its `redis.*` form.
pub const REDIS_PREFIX: &str = "graph.hot.redis.";

// the store and the subscriber of this instance, between the entry points that start them and
// the health function that reports on them
static STORE: RwLock<Option<Arc<RedisDeploymentStore>>> = RwLock::new(None);
static SUBSCRIBER: RwLock<Option<Arc<DeploymentSubscriber>>> = RwLock::new(None);

pub(crate) fn store() -> Option<Arc<RedisDeploymentStore>> {
    STORE.read().expect("store").clone()
}

pub(crate) fn subscriber() -> Option<Arc<DeploymentSubscriber>> {
    SUBSCRIBER.read().expect("subscriber").clone()
}

/// Installs the Redis deployment store before the engine compiles its graph models (Java
/// `DeploymentStoreSetup`, `@BeforeApplication(sequence = 4)`).
#[before_application(sequence = 4)]
#[optional_service("graph.hot.store=redis")]
pub struct DeploymentStoreSetup;

#[async_trait]
impl EntryPoint for DeploymentStoreSetup {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        let namespace = AppConfigReader::get_instance()
            .get_property(NAMESPACE_KEY)
            .unwrap_or_else(Platform::name);
        let namespace = namespace.trim();
        if !RedisDeploymentStore::is_valid_namespace(namespace) {
            log::error!(
                "{NAMESPACE_KEY} '{namespace}' cannot scope the deployment store - a name without a \
                 brace or a blank; no store is installed"
            );
            return Ok(());
        }
        // the settings are read when a connection is opened: a credential may be published later
        let store = Arc::new(RedisDeploymentStore::new(
            || RedisConfig::from_prefix(REDIS_PREFIX),
            namespace,
            Platform::origin(),
        ));
        *STORE.write().expect("store") = Some(store.clone());
        log::info!("Deployment store installed - {}", store.describe());
        hot_deployment::set_store(Some(store));
        Ok(())
    }
}

/// Starts this instance's subscription to the deployment store once the application is up (Java
/// `DeploymentSubscription`, `@MainApplication`). The engine has read the store once by now.
#[main_application]
#[optional_service("graph.hot.store=redis")]
pub struct DeploymentSubscription;

#[async_trait]
impl EntryPoint for DeploymentSubscription {
    async fn start(&self, _args: &[String]) -> Result<(), AppError> {
        let Some(store) = store() else {
            return Ok(());
        };
        if !hot_deployment::is_enabled() {
            // the engine has hot deployment off for this run: nothing to follow
            return Ok(());
        }
        let engine = Arc::new(Engine {
            store: store.describe(),
        });
        let subscriber = Arc::new(DeploymentSubscriber::new(store.clone(), engine));
        *SUBSCRIBER.write().expect("subscriber") = Some(subscriber.clone());
        let closing = subscriber.clone();
        Platform::get_instance().on_shutdown(move || {
            closing.close();
            store.close();
        });
        subscriber.start();
        Ok(())
    }
}

/// The engine as the subscriber's target.
struct Engine {
    store: String,
}

impl Target for Engine {
    fn reconcile(&self) -> Result<(), Unavailable> {
        let pass = hot_deployment::reconcile_with_store()?;
        log::info!(
            "Reconciled with {} - {} loaded, {} replaced, {} refused, {} kept without a record",
            self.store,
            pass.loaded.len(),
            pass.replaced.len(),
            pass.refused.len(),
            pass.unknown.len()
        );
        Ok(())
    }

    fn event(&self, op: &str, set: &str, origin: &str) {
        log::info!("Deployment event {op} {set} from {origin}");
        hot_deployment::on_event(op, set);
    }
}
