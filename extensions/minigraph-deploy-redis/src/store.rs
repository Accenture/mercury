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

//! The deployment store of hot deployment in Redis - Rust port of the Java `RedisDeploymentStore`
//! (`org.platformlambda.graph.deploy.redis`): the hot-deployed graph sets of one application, held
//! in place of a hot folder that every instance mounts.
//!
//! ```text
//! graphset:{namespace}:records   hash      set name -> the set's record, the text of its deployed.yaml
//! graphset:{namespace}:packs     hash      set name -> the package's bytes
//! graphset:{namespace}:owners    hash      graph id -> the set that owns it
//! graphset:{namespace}:events    channel   {"op": "add|update|delete|sync", "set": ..., "sha256": ..., "origin": ...}
//! ```
//!
//! No key expires. The braces are a hash tag, so the three hashes are in one slot of a Redis
//! Cluster, as a script over them needs. A change is one script: it writes the package and the
//! record and publishes the event, or removes both and publishes, so a reader never finds a record
//! without its package and no change is left unannounced because an instance stopped between the
//! write and the publish. The script reads the store's record first, so the store - not the view
//! of the instance that took the upload, which may be an event behind - decides whether an upload
//! is an `add`, an `update` or the bytes already deployed, and whether a graph id of the set is
//! owned by another set.
//!
//! The keys, the channel, the events and the two scripts are the Java extension's, so an
//! application's Java and Rust instances can share one store.
//!
//! The connection is opened at the first command, from a configuration that is read then and not
//! before: an application may publish the Redis credential after its functions are loaded. A
//! Redis that cannot be reached is [`Unavailable`] with the reason, and the next command tries
//! again.
//!
//! *Rust port:* the engine's [`DeploymentStore`] calls block, and the Redis client is
//! asynchronous. The store therefore runs its Redis work on a small runtime of its own, one
//! thread, and a call waits for the answer there: a call may come from the engine's start, from a
//! thread of the blocking pool behind a REST entry or from the subscriber's worker, and none of
//! them can drive a future of the application's runtime to its end. The Java store calls Lettuce
//! from a virtual thread.

use std::collections::BTreeMap;
use std::future::Future;
use std::sync::{Arc, Mutex};

use knowledge_graph::deployment_store::{CommitError, DeploymentStore, Unavailable};
use redis::FromRedisValue;
use redis_connection::{RedisBackend, RedisConfig, Replay};

const CONFLICT: &[u8] = b"conflict";
const NOT_CONFIGURED: &str = "not configured";

/// KEYS: records, packs, owners. ARGV: set, digest, record, package, origin, channel, then the
/// graph ids. Returns `{'conflict', id, owner, ...}`, `{'same', record}`, `{'add'}` or
/// `{'update', record}`. The text is the Java extension's, character for character.
pub const COMMIT: &str = r#"local records, packs, owners = KEYS[1], KEYS[2], KEYS[3]
local set, digest = ARGV[1], ARGV[2]
local taken = {}
for i = 7, #ARGV do
  local owner = redis.call('HGET', owners, ARGV[i])
  if owner and owner ~= set then
    taken[#taken + 1] = ARGV[i]
    taken[#taken + 1] = owner
  end
end
if #taken > 0 then
  table.insert(taken, 1, 'conflict')
  return taken
end
local held = redis.call('HGET', records, set)
if held and string.find(held, digest, 1, true) then
  return {'same', held}
end
local all = redis.call('HGETALL', owners)
for i = 1, #all, 2 do
  if all[i + 1] == set then
    redis.call('HDEL', owners, all[i])
  end
end
for i = 7, #ARGV do
  redis.call('HSET', owners, ARGV[i], set)
end
redis.call('HSET', packs, set, ARGV[4])
redis.call('HSET', records, set, ARGV[3])
local op = held and 'update' or 'add'
redis.call('PUBLISH', ARGV[6], cjson.encode({op = op, set = set, sha256 = digest, origin = ARGV[5]}))
if held then
  return {op, held}
end
return {op}
"#;

/// KEYS: records, packs, owners. ARGV: set, origin, channel. Returns the record that was removed,
/// or nil. The text is the Java extension's, character for character.
pub const REMOVE: &str = r#"local records, packs, owners = KEYS[1], KEYS[2], KEYS[3]
local set = ARGV[1]
local held = redis.call('HGET', records, set)
if not held then
  return false
end
redis.call('HDEL', records, set)
redis.call('HDEL', packs, set)
local all = redis.call('HGETALL', owners)
for i = 1, #all, 2 do
  if all[i + 1] == set then
    redis.call('HDEL', owners, all[i])
  end
end
redis.call('PUBLISH', ARGV[3], cjson.encode({op = 'delete', set = set, origin = ARGV[2]}))
return held
"#;

type Settings = Arc<dyn Fn() -> RedisConfig + Send + Sync>;

/// The deployment store in Redis. One per application, installed with
/// `knowledge_graph::hot_deployment::set_store` before the graph models are compiled.
pub struct RedisDeploymentStore {
    shared: Arc<Shared>,
    io: Io,
}

struct Shared {
    settings: Settings,
    namespace: String,
    origin: String,
    records: String,
    packs: String,
    owners: String,
    channel: String,
    endpoint: Mutex<String>,
    backend: tokio::sync::Mutex<Option<RedisBackend>>,
}

impl RedisDeploymentStore {
    /// `settings` are the connection settings, read each time a connection is opened;
    /// `namespace` is the scope of the keys and the channel - the application's name unless
    /// configured; `origin` is this instance, named in the events it publishes.
    pub fn new(
        settings: impl Fn() -> RedisConfig + Send + Sync + 'static,
        namespace: &str,
        origin: &str,
    ) -> Self {
        let scope = format!("graphset:{{{namespace}}}:");
        RedisDeploymentStore {
            shared: Arc::new(Shared {
                settings: Arc::new(settings),
                namespace: namespace.to_string(),
                origin: origin.to_string(),
                records: format!("{scope}records"),
                packs: format!("{scope}packs"),
                owners: format!("{scope}owners"),
                channel: format!("{scope}events"),
                endpoint: Mutex::new(NOT_CONFIGURED.to_string()),
                backend: tokio::sync::Mutex::new(None),
            }),
            io: Io::start(),
        }
    }

    /// A namespace becomes a hash tag, so it holds no brace and no white space.
    pub fn is_valid_namespace(namespace: &str) -> bool {
        !namespace.is_empty()
            && !namespace
                .chars()
                .any(|c| c == '{' || c == '}' || c.is_whitespace())
    }

    /// The channel the changes are announced on.
    pub fn channel(&self) -> &str {
        &self.shared.channel
    }

    /// Close the connection and end the store's runtime; a call after this is [`Unavailable`].
    pub fn close(&self) {
        self.io.close();
    }

    /// The connection settings as they are now, for a connection of the subscriber's own.
    pub(crate) fn settings(&self) -> RedisConfig {
        self.shared.settings_now()
    }

    /// Run a task of the subscriber's on the store's runtime; `None` once the store is closed.
    pub(crate) fn spawn(
        &self,
        task: impl Future<Output = ()> + Send + 'static,
    ) -> Option<tokio::task::JoinHandle<()>> {
        self.io.handle().map(|handle| handle.spawn(task))
    }

    /// The Redis this store was told to use and the cause, for an answer and a log line: the
    /// host and the port as configured, and the cause's own words - never the connection's
    /// credential.
    pub(crate) fn reason_of(&self, cause: &str) -> String {
        self.shared.reason_of(cause)
    }

    fn reach<T>(&self, replay: Replay, command: redis::Cmd) -> Result<T, Unavailable>
    where
        T: FromRedisValue + Send + 'static,
    {
        let shared = self.shared.clone();
        let outcome = self.io.run(async move {
            let backend = shared.backend().await?;
            let ask = || {
                let mut connection = backend.connection();
                let command = command.clone();
                async move { command.query_async::<T>(&mut connection).await }
            };
            backend
                .attempt(replay, ask)
                .await
                .map_err(|failure| shared.reason_of(&failure.to_string()))
        });
        match outcome {
            Some(Ok(value)) => Ok(value),
            Some(Err(reason)) => Err(Unavailable::new(reason)),
            None => Err(Unavailable::new(format!("{} is closed", self.describe()))),
        }
    }
}

impl Shared {
    fn settings_now(&self) -> RedisConfig {
        let settings = (self.settings)();
        *self.endpoint.lock().expect("endpoint") = settings.endpoint();
        settings
    }

    /// The connection, opened at the first command and kept; a failed attempt leaves none, so the
    /// next command reads the settings again.
    async fn backend(&self) -> Result<RedisBackend, String> {
        let mut held = self.backend.lock().await;
        if let Some(backend) = held.as_ref() {
            return Ok(backend.clone());
        }
        let settings = self.settings_now();
        match RedisBackend::connect(&settings).await {
            Ok(backend) => {
                *held = Some(backend.clone());
                Ok(backend)
            }
            Err(failure) => Err(self.reason_of(&failure.to_string())),
        }
    }

    fn reason_of(&self, cause: &str) -> String {
        let endpoint = self.endpoint.lock().expect("endpoint").clone();
        let cause = cause.trim();
        format!(
            "Redis at {endpoint} - {}",
            if cause.is_empty() { "no answer" } else { cause }
        )
    }
}

impl DeploymentStore for RedisDeploymentStore {
    fn describe(&self) -> String {
        format!("redis graphset:{{{}}}", self.shared.namespace)
    }

    fn records(&self) -> Result<BTreeMap<String, String>, Unavailable> {
        let mut command = redis::cmd("HGETALL");
        command.arg(&self.shared.records);
        self.reach(Replay::Idempotent, command)
    }

    fn record_of(&self, set: &str) -> Result<Option<String>, Unavailable> {
        let mut command = redis::cmd("HGET");
        command.arg(&self.shared.records).arg(set);
        self.reach(Replay::Idempotent, command)
    }

    fn pack_of(&self, set: &str) -> Result<Option<Vec<u8>>, Unavailable> {
        let mut command = redis::cmd("HGET");
        command.arg(&self.shared.packs).arg(set);
        self.reach(Replay::Idempotent, command)
    }

    fn commit(
        &self,
        set: &str,
        sha256: &str,
        record_text: &str,
        pack: &[u8],
        graphs: &[String],
    ) -> Result<Option<String>, CommitError> {
        let shared = &self.shared;
        let mut command = redis::cmd("EVAL");
        command
            .arg(COMMIT)
            .arg(3)
            .arg(&shared.records)
            .arg(&shared.packs)
            .arg(&shared.owners)
            .arg(set)
            .arg(sha256)
            .arg(record_text)
            .arg(pack)
            .arg(&shared.origin)
            .arg(&shared.channel);
        for id in graphs {
            command.arg(id);
        }
        let reply: Vec<Vec<u8>> = self.reach(Replay::NotIdempotent, command)?;
        if reply.first().map(Vec::as_slice) == Some(CONFLICT) {
            let taken = reply[1..]
                .as_chunks::<2>()
                .0
                .iter()
                .map(|[id, owner]| (text(id), text(owner)))
                .collect();
            return Err(CommitError::Conflict(taken));
        }
        Ok(reply.get(1).map(|held| text(held)))
    }

    fn remove(&self, set: &str) -> Result<Option<String>, Unavailable> {
        let shared = &self.shared;
        let mut command = redis::cmd("EVAL");
        command
            .arg(REMOVE)
            .arg(3)
            .arg(&shared.records)
            .arg(&shared.packs)
            .arg(&shared.owners)
            .arg(set)
            .arg(&shared.origin)
            .arg(&shared.channel);
        let removed: Option<Vec<u8>> = self.reach(Replay::NotIdempotent, command)?;
        Ok(removed.map(|held| text(&held)))
    }

    fn announce_sync(&self) -> Result<(), Unavailable> {
        let event = format!(r#"{{"op":"sync","origin":"{}"}}"#, self.shared.origin);
        let mut command = redis::cmd("PUBLISH");
        command.arg(&self.shared.channel).arg(event);
        self.reach::<i64>(Replay::NotIdempotent, command)
            .map(|_| ())
    }
}

fn text(bytes: &[u8]) -> String {
    String::from_utf8_lossy(bytes).into_owned()
}

/// The store's own runtime: one thread that runs the Redis client, so that a blocking call of the
/// engine can wait for its answer from any thread.
struct Io {
    runtime: Mutex<Option<tokio::runtime::Runtime>>,
}

impl Io {
    fn start() -> Io {
        let runtime = tokio::runtime::Builder::new_multi_thread()
            .worker_threads(1)
            .thread_name("graph-deploy-redis")
            .enable_all()
            .build()
            .expect("the deployment store's runtime starts");
        Io {
            runtime: Mutex::new(Some(runtime)),
        }
    }

    fn handle(&self) -> Option<tokio::runtime::Handle> {
        self.runtime
            .lock()
            .expect("runtime")
            .as_ref()
            .map(|runtime| runtime.handle().clone())
    }

    /// Run the work on the store's runtime and wait for its answer; `None` once closed.
    fn run<T: Send + 'static>(&self, work: impl Future<Output = T> + Send + 'static) -> Option<T> {
        let handle = self.handle()?;
        let (answer, answered) = std::sync::mpsc::sync_channel(1);
        handle.spawn(async move {
            let _ = answer.send(work.await);
        });
        answered.recv().ok()
    }

    /// Not a drop of the runtime where it stands: a close may be called from an asynchronous
    /// context, where a runtime may not wait for its threads.
    fn close(&self) {
        if let Some(runtime) = self.runtime.lock().expect("runtime").take() {
            runtime.shutdown_background();
        }
    }
}

impl Drop for Io {
    fn drop(&mut self) {
        self.close();
    }
}
