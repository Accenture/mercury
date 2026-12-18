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

//! The health of this instance's hot deployment against its store - Rust port of the Java
//! `DeploymentHealth` - for the application's health endpoint: name the route in
//! `optional.health.dependencies`, so that a Redis outage is reported and the container platform
//! does not restart an instance that still serves what it has.
//!
//! It answers from what the subscription already knows and makes no call to Redis of its own. An
//! instance is healthy when it is subscribed and the reconcile that followed the subscription has
//! finished - from the subscription alone it would be healthy before it has its sets - and when
//! it does not differ from the store: a set it runs that the store held no record of, or a set
//! the store holds that it refused, is reported, and is the administrator's cue to read the list
//! entry and to issue a sync.

use std::collections::HashMap;

use async_trait::async_trait;
use knowledge_graph::deployment_store::DeploymentStore;
use knowledge_graph::hot_deployment;
use platform_core::{preload, AppError, ComposableFunction, EventEnvelope};
use rmpv::Value;

/// The health function's route.
pub const HEALTH_ROUTE: &str = "graph.deployment.health";
const TYPE: &str = "type";
const STATUS: &str = "status";

/// `graph.deployment.health` - registered when `graph.hot.store=redis`.
#[preload(route = "graph.deployment.health", instances = 5)]
#[optional_service("graph.hot.store=redis")]
pub struct DeploymentHealth;

#[async_trait]
impl ComposableFunction for DeploymentHealth {
    async fn handle_event(
        &self,
        headers: HashMap<String, String>,
        _input: EventEnvelope,
        _instance: usize,
    ) -> Result<EventEnvelope, AppError> {
        let store = crate::store();
        match headers.get(TYPE).map(String::as_str) {
            Some("info") => {
                let href = match &store {
                    Some(store) => store.describe(),
                    None => "not installed".to_string(),
                };
                Ok(answer(vec![
                    ("service", "graph.deployment".to_string()),
                    ("href", href),
                ]))
            }
            Some("health") => health(store.map(|store| store.describe())),
            _ => Err(AppError::new(400, "type must be info or health")),
        }
    }
}

fn health(store: Option<String>) -> Result<EventEnvelope, AppError> {
    let Some(subscriber) = crate::subscriber() else {
        // the engine has hot deployment off for this run, or the application is still starting
        let status = if hot_deployment::is_enabled() {
            "starting"
        } else {
            "hot deployment is off"
        };
        return Ok(answer(vec![(STATUS, status.to_string())]));
    };
    // one read: the subscriber holds what it knows as one value, and the problem is there exactly
    // while the instance is not subscribed or not reconciled
    if let Some(problem) = subscriber.problem() {
        return Err(AppError::new(503, problem));
    }
    let store = store.unwrap_or_default();
    let refused = hot_deployment::refusals();
    let only_here = hot_deployment::only_here();
    if !refused.is_empty() || !only_here.is_empty() {
        let refused: Vec<String> = refused.keys().cloned().collect();
        return Err(AppError::new(
            503,
            format!(
                "this instance differs from {store} - refused [{}], running without a record in the \
                 store [{}]; read GET /api/graph-set/deployed, then POST /api/graph-set/sync",
                refused.join(", "),
                only_here.join(", ")
            ),
        ));
    }
    Ok(answer(vec![
        (STATUS, "subscribed and reconciled".to_string()),
        ("store", store),
    ]))
}

fn answer(entries: Vec<(&str, String)>) -> EventEnvelope {
    EventEnvelope::new().set_raw_body(Value::Map(
        entries
            .into_iter()
            .map(|(key, value)| (Value::from(key), Value::from(value)))
            .collect(),
    ))
}
