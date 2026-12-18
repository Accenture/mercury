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
//! The durable copy of the hot-deployed graph sets, when it is not the hot folder (RFC-0021 in
//! the Java repository's register; Java `com.accenture.minigraph.start.DeploymentStore`).
//!
//! In the folder mode of ADR-0038 the hot folder is the durable copy and every instance shares
//! it. A store takes that place: it holds, per set, the set's record - the text of
//! `<id>.deployed.yaml` - and the package's bytes, and it announces every change to the
//! instances of the application. The hot folder then is each instance's own working copy.
//! [`crate::hot_deployment`] keeps the procedure: a set is loaded through the gate and registered
//! as a unit; the store decides what is deployed.
//!
//! An implementation is installed with [`crate::hot_deployment::set_store`] before the graph
//! models are compiled, and it calls [`crate::hot_deployment::on_event`] for each announcement it
//! receives and [`crate::hot_deployment::reconcile_with_store`] whenever its subscription is
//! established. The engine itself ships none: a store is an extension's.
//!
//! *Rust port:* the calls block, as the Java interface's do on a virtual thread. The engine's
//! REST entries run them on the runtime's blocking pool, and an implementation calls
//! `on_event` and `reconcile_with_store` from a thread that may block.
use std::collections::BTreeMap;
use std::fmt;

/// The store cannot be reached, with the reason for the caller's answer and the log.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Unavailable(pub String);

impl Unavailable {
    pub fn new(reason: impl Into<String>) -> Self {
        Unavailable(reason.into())
    }

    /// The reason, for the caller's answer and the log - never a credential.
    pub fn reason(&self) -> &str {
        &self.0
    }
}

impl fmt::Display for Unavailable {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.0)
    }
}

impl std::error::Error for Unavailable {}

/// Why a commit wrote nothing.
#[derive(Clone, Debug, PartialEq, Eq)]
pub enum CommitError {
    /// The store cannot be reached - nothing was written.
    Unavailable(Unavailable),
    /// Graph ids of the set are owned by other sets in the store, the owning set by graph id -
    /// nothing was written.
    Conflict(BTreeMap<String, String>),
}

impl From<Unavailable> for CommitError {
    fn from(unavailable: Unavailable) -> Self {
        CommitError::Unavailable(unavailable)
    }
}

impl fmt::Display for CommitError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            CommitError::Unavailable(unavailable) => unavailable.fmt(f),
            CommitError::Conflict(owners) => {
                write!(f, "graph ids owned by another set - {owners:?}")
            }
        }
    }
}

impl std::error::Error for CommitError {}

/// The durable copy of the hot-deployed graph sets (Java `DeploymentStore`).
pub trait DeploymentStore: Send + Sync {
    /// What the store is, for a log line and the list entry - never a credential.
    fn describe(&self) -> String;

    /// The record of every set the store holds, by set name.
    fn records(&self) -> Result<BTreeMap<String, String>, Unavailable>;

    /// The set's record, or `None` when the store holds none.
    fn record_of(&self, set: &str) -> Result<Option<String>, Unavailable>;

    /// The set's package, or `None` when the store holds none.
    fn pack_of(&self, set: &str) -> Result<Option<Vec<u8>>, Unavailable>;

    /// The commit of a deployment, in one step: unless the store's record of the set names this
    /// digest already, write the package and the record and announce the change - `add` for a set
    /// the store did not hold, `update` for one it did. A reader never finds a record without its
    /// package.
    ///
    /// The commit is also where one hot-deployed set owns a graph id on every instance: an
    /// instance checks ownership against its own registry, which may be an announcement behind,
    /// so two sets that hold the same id could be uploaded to two instances at one moment. The
    /// store keeps the owner of each graph id and refuses a set that holds an id another set owns.
    ///
    /// Returns the record the store held before, or `None` when it held none; a record of the
    /// same digest means that nothing was written and nothing announced.
    fn commit(
        &self,
        set: &str,
        sha256: &str,
        record_text: &str,
        pack: &[u8],
        graphs: &[String],
    ) -> Result<Option<String>, CommitError>;

    /// Remove a set, in one step: the record and the package go and `delete` is announced. No
    /// marker of the deletion stays in the store. Returns the record that was removed, or `None`
    /// when the store held none and nothing was announced.
    fn remove(&self, set: &str) -> Result<Option<String>, Unavailable>;

    /// Announce `sync`: every instance makes itself equal to the store.
    fn announce_sync(&self) -> Result<(), Unavailable>;
}
