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
//! Hot deploy and undeploy of graph sets (RFC-0017 in the Java repository's register; Java
//! `HotDeployment`): a certified set deployed to a running engine, registered through the
//! deployment gate, and removed by name — without a restart.
//!
//! The hot folder (`location.graph.deploy`, default `file:/tmp/deploy`) holds, per set, the
//! package `<id>.pack`, one unpacked `<graph-id>.json` per graph, and one engine-written record
//! `<id>.deployed.yaml` — the set's deployment record and its revision marker in one. A
//! hot-deployable set has exactly one main graph and is named after it, so the set name is the
//! main graph's id and one string is the handle everywhere. One switch, off by default, governs
//! it: `graph.hot.deploy` lets a set be deployed and removed, and makes the engine read the folder
//! at startup and on demand. Through 4.12.33 a second switch, `graph.hot.undeploy`, governed the
//! removal; it is retired and decides nothing.
//!
//! - a configured manifest owns its ids: a set that holds a bundled id is refused rather than
//!   shadowing it; one hot set owns an id; a re-upload of the same set name replaces the set all
//!   or none;
//! - the registry is replaced in one swap per deployment, so a run never sees half a set;
//! - the records are the allowlist: a package copied into the folder by hand is ignored with a
//!   warning;
//! - every other instance converges on demand: a registry lookup for a hot-deployed id reads the
//!   set's record and reconciles that set when the record changed or is gone, and a lookup for
//!   an unknown id checks whether a record of that name exists — no poll, no broadcast, no
//!   global file.
//!
//! The REST entries that call [`deploy`], [`undeploy`] and [`list`] are in `rest.rs`; this module
//! is the engine side they share with startup.
//!
//! A [`DeploymentStore`] may take the folder's place as the durable copy (RFC-0021 in the Java
//! repository's register). The folder then is this instance's own working copy: the store's
//! record decides what is deployed, a deployment is committed to the store between the gate and
//! the swap, another instance learns of a change from the store's announcement, and no lookup
//! reads a record. `graph.hot.store` selects the durable copy: `folder`, the default, or `redis`,
//! the store an extension installs. The engine ships no store; without one, everything above
//! holds as written.
use std::collections::{BTreeMap, BTreeSet, HashMap};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex, OnceLock, RwLock};

use platform_core::{AppConfigReader, AppError, ConfigReader, ConfigValue};
use rmpv::Value;

use crate::deployment_store::{CommitError, DeploymentStore, Unavailable};
use crate::graph_set::{self, Contents, GraphSetError};
use crate::graphs::{self, DeployedSet};
use crate::{graph_set_loader, model_gate};

pub const DEPLOY_KEY: &str = "graph.hot.deploy";
/// The second switch through 4.12.33 - the one switch above governs deploy, undeploy and the list.
pub const RETIRED_UNDEPLOY_KEY: &str = "graph.hot.undeploy";
pub const STORE_KEY: &str = "graph.hot.store";
pub const FOLDER_STORE: &str = "folder";
pub const REDIS_STORE: &str = "redis";
/// The crate that installs the Redis store (the Java extension `minigraph-deploy-redis`).
const REDIS_EXTENSION: &str = "mercury-minigraph-deploy-redis";
pub const LOCATION_KEY: &str = "location.graph.deploy";
pub const THROTTLE_KEY: &str = "graph.hot.throttle";
/// The throttle's name through 4.12.33. It lay under the deploy switch, and in a configuration file
/// it replaced the switch's value: names are hierarchical, so a key holds a value or other keys,
/// never both.
pub const RETIRED_THROTTLE_KEY: &str = "graph.hot.deploy.throttle";
pub const DEFAULT_LOCATION: &str = "file:/tmp/deploy";
pub const RECORD_EXTENSION: &str = ".deployed.yaml";
const JSON_EXT: &str = ".json";
const FILE: &str = "file:";
const FILE_PREFIX: &str = "file:/";
const STAGING_PREFIX: &str = ".staging-";
const DEFAULT_TEMP_DIR: &str = "/tmp/graph";
const NOT_DEPLOYED: &str = "not deployed - ";
const DEPLOYED: &str = "deployed";
const NOT_REGISTERED: &str = "not registered on this instance";
const ONLY_HERE: &str = "deployed on this instance only - the store holds no record of it";
const OFF_FOR_THIS_RUN: &str = "Hot deployment is OFF for this run - ";
const PLEASE_REMOVE: &str = "; please remove the key";
const CANNOT_WRITE: &str = "Unable to write the hot deployment folder - ";
const STORE_UNREACHABLE: &str = "the deployment store cannot be reached - ";
const SET_FIELD: &str = graph_set::SET;
const VERSION_FIELD: &str = "version";
const SHA256_FIELD: &str = "sha256";
const DEPLOYED_AT_FIELD: &str = "deployed_at";
const GRAPHS_FIELD: &str = "graphs";
const FILES_FIELD: &str = "files";

/// The configuration of hot deployment for this run.
#[derive(Clone)]
struct Settings {
    /// The folder as configured (`file:/...`).
    location: String,
    /// The folder as a path, or `None` when hot deployment is off.
    folder: Option<PathBuf>,
    /// The least time between two record reads for one set, 0 for every lookup.
    throttle_ms: i64,
    /// The deployment store, or `None` when the folder is the durable copy.
    store: Option<Arc<dyn DeploymentStore>>,
    /// Why the engine turned hot deployment off for this run though the switch is on.
    problem: Option<String>,
}

impl Settings {
    fn off() -> Self {
        Settings {
            location: DEFAULT_LOCATION.to_string(),
            folder: None,
            throttle_ms: 0,
            store: None,
            problem: None,
        }
    }

    fn off_because(problem: String) -> Self {
        Settings {
            problem: Some(problem),
            ..Settings::off()
        }
    }

    fn enabled(&self) -> bool {
        self.folder.is_some()
    }

    fn off_reason(&self) -> String {
        let off = format!("hot deployment is off on this engine ({DEPLOY_KEY})");
        match &self.problem {
            Some(problem) => format!("{off} - {problem}"),
            None => off,
        }
    }

    fn stored(&self) -> bool {
        self.store.is_some()
    }
}

fn settings() -> &'static RwLock<Settings> {
    static SETTINGS: OnceLock<RwLock<Settings>> = OnceLock::new();
    SETTINGS.get_or_init(|| RwLock::new(Settings::off()))
}

fn current_settings() -> Settings {
    settings()
        .read()
        .expect("hot deployment settings poisoned")
        .clone()
}

fn put_settings(next: Settings) {
    *settings()
        .write()
        .expect("hot deployment settings poisoned") = next;
}

/// The durable copy when it is not the folder (RFC-0021): installed by an extension, `None` for
/// the folder mode.
fn store_slot() -> &'static RwLock<Option<Arc<dyn DeploymentStore>>> {
    static STORE: OnceLock<RwLock<Option<Arc<dyn DeploymentStore>>>> = OnceLock::new();
    STORE.get_or_init(|| RwLock::new(None))
}

fn installed_store() -> Option<Arc<dyn DeploymentStore>> {
    store_slot()
        .read()
        .expect("deployment store poisoned")
        .clone()
}

/// Store mode: true once this instance has read the store - an unknown graph id answers 503 until
/// then.
static SYNCED: AtomicBool = AtomicBool::new(false);

/// A set registered from the hot folder on this instance.
#[derive(Clone, Debug)]
struct Installed {
    sha256: String,
    version: String,
    graphs: Vec<String>,
    deployed_at: String,
    /// The record as read when the set was registered, for the cheap "unchanged" check.
    record_bytes: Vec<u8>,
}

/// What this instance knows of the folder's sets; deploy, undeploy and every reconcile serialize
/// on its lock, and a lookup reads it without holding it longer than a map lookup.
#[derive(Default)]
struct State {
    by_set: HashMap<String, Installed>,
    last_check: HashMap<String, i64>,
}

fn state() -> &'static Mutex<State> {
    static STATE: OnceLock<Mutex<State>> = OnceLock::new();
    STATE.get_or_init(|| Mutex::new(State::default()))
}

/// What this instance tells of its differences: the sets a record names that it refused to
/// register, each with the reason, and - store mode - the sets it runs that the store held no
/// record of when it was last read. Written under the state lock and read without it, so a health
/// check never waits for a deployment or a reconcile (the Java maps are concurrent ones).
#[derive(Default)]
struct Report {
    refusals: BTreeMap<String, String>,
    unrecorded: BTreeSet<String>,
}

fn report() -> &'static RwLock<Report> {
    static REPORT: OnceLock<RwLock<Report>> = OnceLock::new();
    REPORT.get_or_init(|| RwLock::new(Report::default()))
}

fn with_report<T>(change: impl FnOnce(&mut Report) -> T) -> T {
    change(&mut report().write().expect("hot deployment report poisoned"))
}

fn refusal_of(set_name: &str) -> Option<String> {
    report()
        .read()
        .expect("hot deployment report poisoned")
        .refusals
        .get(set_name)
        .cloned()
}

fn forget_refusal(set_name: &str) {
    with_report(|report| report.refusals.remove(set_name));
}

fn is_unrecorded(set_name: &str) -> bool {
    report()
        .read()
        .expect("hot deployment report poisoned")
        .unrecorded
        .contains(set_name)
}

fn forget_unrecorded(set_name: &str) {
    with_report(|report| report.unrecorded.remove(set_name));
}

/// A set's record as read from `<id>.deployed.yaml`.
#[derive(Clone, Debug)]
struct DeployRecord {
    set: String,
    version: String,
    sha256: String,
    deployed_at: String,
    graphs: Vec<String>,
    files: Vec<String>,
}

/// The answer of a deploy or an undeploy.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct Deployment {
    /// The set name, which is its main graph's id.
    pub set: String,
    /// The set's version field, empty when the set has none.
    pub version: String,
    /// The package's digest.
    pub sha256: String,
    /// The graph ids the set holds (deploy) or held (undeploy).
    pub graphs: Vec<String>,
    /// The record's time.
    pub deployed_at: String,
    /// The previous version and digest when the set was already deployed.
    pub replaced: Option<(String, String)>,
    /// False when the same bytes were already deployed and nothing moved.
    pub changed: bool,
}

/// One row of the list of deployed sets.
#[derive(Clone, Debug, PartialEq, Eq)]
pub struct SetStatus {
    pub set: String,
    pub version: String,
    pub sha256: String,
    pub deployed_at: String,
    pub graphs: Vec<String>,
    /// `deployed`, or `not deployed - ` and the reason on this instance.
    pub status: String,
}

/// What one pass over the deployment store did on this instance.
#[derive(Clone, Debug, Default, PartialEq, Eq)]
pub struct SyncResult {
    /// The sets registered that this instance did not run.
    pub loaded: Vec<String>,
    /// The sets whose registered version was replaced by the store's.
    pub replaced: Vec<String>,
    /// The sets removed because the store holds no record of them - only a `sync` removes.
    pub removed: Vec<String>,
    /// The sets the store holds that this instance did not register, each with its reason.
    pub refused: BTreeMap<String, String>,
    /// The sets this instance runs and keeps although the store holds no record of them.
    pub unknown: Vec<String>,
}

fn refused(status: i32, message: impl Into<String>) -> AppError {
    AppError::new(status, message)
}

/// Configure from the application's properties: the switch, the durable copy, the folder and the
/// throttle. The switch on makes the folder live: it must be a writable `file:/` folder outside
/// the Playground's temporary folder. A folder that cannot be used, or a durable copy that is not
/// there, turns hot deployment off for this run, with an error.
pub fn configure() {
    let config = AppConfigReader::get_instance();
    configure_from(&|key| config.get(key));
}

/// Configure from a configuration - the application's own, or a test's that sets the keys in a
/// file.
pub fn configure_from(get: &dyn Fn(&str) -> Option<ConfigValue>) {
    let stated = Stated::read(get);
    if let Some(retired) = &stated.retired {
        log::warn!("{retired}");
    }
    let installed = installed_store();
    if stated.on && stated.store_mode.eq_ignore_ascii_case(FOLDER_STORE) {
        if let Some(store) = &installed {
            log::warn!(
                "A deployment store is installed ({}) and {STORE_KEY} is {FOLDER_STORE} - the folder \
                 is the durable copy",
                store.describe()
            );
        }
    }
    let no_store = if stated.on {
        store_problem(&stated.store_mode, installed.is_some())
    } else {
        None
    };
    let store = if stated.store_mode.eq_ignore_ascii_case(REDIS_STORE) {
        installed
    } else {
        None
    };
    apply(
        stated.on,
        &stated.location,
        stated.throttle_ms,
        store,
        no_store,
    );
}

/// What a configuration states for hot deployment: the switch, the durable copy, the folder and
/// the throttle. Read through a lookup, so a test can state the keys in a configuration file of
/// its own.
#[derive(Debug, PartialEq, Eq)]
struct Stated {
    on: bool,
    location: String,
    throttle_ms: i64,
    /// The durable copy `graph.hot.store` names - `folder` when the key is not set.
    store_mode: String,
    /// The line for the log when the retired second switch is still set.
    retired: Option<String>,
}

impl Stated {
    fn read(get: &dyn Fn(&str) -> Option<ConfigValue>) -> Self {
        let location = get(LOCATION_KEY)
            .map(|value| value.to_display_string())
            .unwrap_or_else(|| DEFAULT_LOCATION.to_string());
        let on = switch_on(get, DEPLOY_KEY);
        Stated {
            on,
            location: location.trim().to_string(),
            throttle_ms: throttle_of(get),
            store_mode: store_mode(get),
            retired: retired_switch(get, on),
        }
    }
}

/// `graph.hot.undeploy` was the second switch through 4.12.33. The one switch governs deploy,
/// undeploy and the list, so the retired key decides nothing; a configuration that still sets it
/// is told so, with what that changes for this run. Returns the line for the log, or `None` when
/// the retired key is not set.
fn retired_switch(get: &dyn Fn(&str) -> Option<ConfigValue>, on: bool) -> Option<String> {
    let value = get(RETIRED_UNDEPLOY_KEY)?;
    let undeploy = value
        .to_display_string()
        .trim()
        .eq_ignore_ascii_case("true");
    let retired = format!(
        "{RETIRED_UNDEPLOY_KEY} is retired - {DEPLOY_KEY} is the one switch for deploy and undeploy"
    );
    Some(if on && !undeploy {
        format!("{retired}, so the undeploy entry is served{PLEASE_REMOVE}")
    } else if !on && undeploy {
        format!(
            "{retired}, and it is off: no hot-deployed set is served and none can be \
             removed{PLEASE_REMOVE}"
        )
    } else {
        format!("{retired}{PLEASE_REMOVE}")
    })
}

fn store_mode(get: &dyn Fn(&str) -> Option<ConfigValue>) -> String {
    get(STORE_KEY)
        .map(|value| value.to_display_string().trim().to_string())
        .filter(|mode| !mode.is_empty())
        .unwrap_or_else(|| FOLDER_STORE.to_string())
}

/// The durable copy is the folder, or the store an extension installs. The engine ships no store,
/// so the store's name without its extension is a configuration that cannot run. Returns why the
/// durable copy that `graph.hot.store` names cannot be used, or `None` when it can.
fn store_problem(mode: &str, installed: bool) -> Option<String> {
    if mode.eq_ignore_ascii_case(FOLDER_STORE) {
        return None;
    }
    if !mode.eq_ignore_ascii_case(REDIS_STORE) {
        return Some(format!(
            "{STORE_KEY} is {FOLDER_STORE} or {REDIS_STORE}, not {mode}"
        ));
    }
    (!installed).then(|| {
        format!(
            "{STORE_KEY}={REDIS_STORE} needs the {REDIS_EXTENSION} crate linked into the application, \
             which installs the deployment store"
        )
    })
}

fn switch_on(get: &dyn Fn(&str) -> Option<ConfigValue>, key: &str) -> bool {
    let value = get(key);
    if let Some(hidden) = hidden_switch(value.as_ref(), key) {
        log::error!("{hidden}");
        return false;
    }
    value.is_some_and(|value| {
        value
            .to_display_string()
            .trim()
            .eq_ignore_ascii_case("true")
    })
}

/// Configuration names are hierarchical: a key holds a value or other keys, never both. A key that
/// a configuration file sets under a switch replaces the switch's value with a map, and the switch
/// reads as off. Returns what hides the switch's value, for the log, or `None` when nothing does.
fn hidden_switch(value: Option<&ConfigValue>, key: &str) -> Option<String> {
    let Some(ConfigValue::Map(under)) = value else {
        return None;
    };
    let names: Vec<String> = under.keys().map(|name| format!("{key}.{name}")).collect();
    let renamed = if names.iter().any(|name| name == RETIRED_THROTTLE_KEY) {
        format!(" - {RETIRED_THROTTLE_KEY} is renamed {THROTTLE_KEY}")
    } else {
        String::new()
    };
    Some(format!(
        "{key} is OFF for this run - its value is hidden by {}: a configuration key holds a value \
         or other keys, never both{renamed}",
        names.join(", ")
    ))
}

fn throttle_of(get: &dyn Fn(&str) -> Option<ConfigValue>) -> i64 {
    let value = get(THROTTLE_KEY).or_else(|| {
        // the retired name is read where it can still be given: as a runtime argument
        let retired = get(RETIRED_THROTTLE_KEY);
        if retired.is_some() {
            log::warn!(
                "{RETIRED_THROTTLE_KEY} is renamed {THROTTLE_KEY} - please use the new name"
            );
        }
        retired
    });
    value.map_or(0, |value| {
        value
            .to_display_string()
            .trim()
            .parse::<i64>()
            .unwrap_or(0)
            .max(0)
    })
}

/// Configure explicitly (the test seam of [`configure`]), with the installed store, if any, as the
/// durable copy; a new configuration forgets every set this instance had registered from the
/// previous folder.
pub fn configure_with(on: bool, location: &str, throttle_ms: i64) {
    apply(on, location, throttle_ms, installed_store(), None);
}

fn apply(
    on: bool,
    location: &str,
    throttle_ms: i64,
    store: Option<Arc<dyn DeploymentStore>>,
    no_store: Option<String>,
) {
    let mut st = state().lock().expect("hot deployment state poisoned");
    st.by_set.clear();
    st.last_check.clear();
    with_report(|report| *report = Report::default());
    SYNCED.store(false, Ordering::SeqCst);
    graphs::set_pending(None);
    if !on {
        put_settings(Settings::off());
        graphs::set_refresh(None);
        return;
    }
    if let Some(problem) = no_store.or_else(|| check_folder(location)) {
        log::error!("{OFF_FOR_THIS_RUN}{problem}");
        put_settings(Settings::off_because(problem));
        graphs::set_refresh(None);
        return;
    }
    let described = store.as_ref().map(|store| store.describe());
    put_settings(Settings {
        location: location.to_string(),
        folder: Some(graph_set_loader::folder_of(location)),
        throttle_ms,
        store,
        problem: None,
    });
    match described {
        None => {
            graphs::set_refresh(Some(check));
            log::info!("Hot deployment folder ({LOCATION_KEY}) - {location}");
        }
        Some(store) => {
            // the store announces every change, so a lookup reads no record; until this instance
            // has read the store, its registry is not complete and an unknown id is not yet a 404
            graphs::set_refresh(None);
            graphs::set_pending(Some(pending_reason));
            log::info!("Hot deployment store {store} - working copy ({LOCATION_KEY}) {location}");
        }
    }
}

/// Return to the application's own configuration, forgetting every set a test registered from
/// another folder.
pub fn reset() {
    configure();
}

fn check_folder(location: &str) -> Option<String> {
    if !location.starts_with(FILE_PREFIX) {
        return Some(format!(
            "{LOCATION_KEY} must be a file:/ folder the application can write, not {location}"
        ));
    }
    let folder = graph_set_loader::folder_of(location);
    let temp = graph_set_loader::folder_of(
        &AppConfigReader::get_instance().get_property_or("location.graph.temp", DEFAULT_TEMP_DIR),
    );
    if folder.starts_with(&temp) || temp.starts_with(&folder) {
        return Some(format!(
            "{LOCATION_KEY} must not be the Playground's temporary folder (location.graph.temp), \
             inside it or above it"
        ));
    }
    if let Err(e) = std::fs::create_dir_all(&folder) {
        return Some(format!("cannot write in {location} - {e}"));
    }
    let probe = folder.join(format!(".probe-{}", uuid::Uuid::new_v4().simple()));
    match std::fs::write(&probe, b"") {
        Ok(()) => {
            let _ = std::fs::remove_file(&probe);
            None
        }
        Err(e) => Some(format!("cannot write in {location} - {e}")),
    }
}

/// True when the switch is on and the folder and the durable copy are usable: a set may be deployed
/// and undeployed through this instance.
pub fn is_enabled() -> bool {
    current_settings().enabled()
}

/// The hot folder as a path, or `None` when hot deployment is off.
pub fn folder() -> Option<PathBuf> {
    current_settings().folder
}

/// The hot folder as configured (`file:/...`).
pub fn location() -> String {
    current_settings().location
}

/// Install the deployment store that takes the folder's place as the durable copy, or remove it
/// with `None` (RFC-0021). An extension calls this before the graph models are compiled; the next
/// configuration reads it.
pub fn set_store(store: Option<Arc<dyn DeploymentStore>>) {
    *store_slot().write().expect("deployment store poisoned") = store;
}

/// What the deployment store is, or `None` when the folder is the durable copy.
pub fn store_description() -> Option<String> {
    current_settings().store.map(|store| store.describe())
}

/// The sets a record names that this instance refused to register, each with the reason - a set
/// the gate refuses here, or a record without its package.
pub fn refusals() -> BTreeMap<String, String> {
    report()
        .read()
        .expect("hot deployment report poisoned")
        .refusals
        .clone()
}

/// With a deployment store, the sets this instance runs that the store held no record of when
/// this instance last read it: kept by the instance's own reconcile, removed by a sync.
pub fn only_here() -> Vec<String> {
    report()
        .read()
        .expect("hot deployment report poisoned")
        .unrecorded
        .iter()
        .cloned()
        .collect()
}

fn pending_reason() -> Option<String> {
    let s = current_settings();
    let store = s.store.as_ref()?;
    if SYNCED.load(Ordering::SeqCst) {
        return None;
    }
    Some(format!(
        "this instance has not yet read its deployment store ({}) - its hot-deployed graphs are not \
         registered yet, retry",
        store.describe()
    ))
}

/// Whether a graph is a private subgraph of a hot-deployed set — any graph of such a set but its
/// main graph. A private subgraph is reached from its own set through `graph.extension` and from
/// nowhere else.
pub fn is_private_subgraph(graph_id: &str) -> bool {
    let s = current_settings();
    if !s.enabled() || graphs::graph_location(graph_id).as_deref() != Some(s.location.as_str()) {
        return false;
    }
    graphs::graph_set(graph_id).is_some_and(|set| set.name != graph_id)
}

/// Read the folder at startup, after the configured manifests: every set a record names is
/// registered through the gate, a package no record names is noted, and a folder that another
/// manifest unpacks into is refused.
pub fn reconcile_all() {
    let s = current_settings();
    let Some(folder) = s.folder.clone() else {
        return;
    };
    if graph_set_loader::meets_unpack_folder(&folder) {
        let problem = format!(
            "{LOCATION_KEY} {} is a manifest's 'unpack' folder, inside one or above one",
            s.location
        );
        log::error!("{OFF_FOR_THIS_RUN}{problem}");
        put_settings(Settings::off_because(problem));
        graphs::set_refresh(None);
        return;
    }
    graphs::add_deployed_location(&s.location);
    if s.stored() {
        start_from_store(&s, &folder);
        return;
    }
    let mut st = state().lock().expect("hot deployment state poisoned");
    remove_staging(&folder);
    let sets = recorded_sets(&folder);
    for id in &sets {
        reconcile(&mut st, &s, id);
    }
    for stray in stray_packages(&folder, &sets) {
        log::warn!(
            "Package {stray} in {} has no record and is ignored - a deployment goes through the deploy endpoint",
            s.location
        );
    }
    log::info!(
        "Hot deployment folder {} - {} deployed",
        s.location,
        count(st.by_set.len())
    );
}

/// The refresh hook: a lookup for a hot-deployed id reads its set's record and reconciles the set
/// when the record changed or is gone; a lookup for an unknown id checks whether a record of that
/// name exists and loads the set if it does. A manifest's id costs nothing.
pub fn check(graph_id: &str, location: Option<&str>) {
    let s = current_settings();
    let Some(folder) = s.folder.as_ref() else {
        return;
    };
    match location {
        None => {
            if model_gate::is_valid_graph_id(graph_id)
                && record_path(folder, graph_id).is_file()
                && !throttled(&s, graph_id)
            {
                let mut st = state().lock().expect("hot deployment state poisoned");
                reconcile(&mut st, &s, graph_id);
            }
        }
        Some(loc) if loc == s.location => {
            let Some(set) = graphs::graph_set(graph_id) else {
                return;
            };
            if throttled(&s, &set.name) {
                return;
            }
            let on_disk = read_bytes(&record_path(folder, &set.name));
            let mut st = state().lock().expect("hot deployment state poisoned");
            let unchanged = st.by_set.get(&set.name).is_some_and(|installed| {
                on_disk.as_deref() == Some(installed.record_bytes.as_slice())
            });
            if !unchanged {
                reconcile(&mut st, &s, &set.name);
            }
        }
        Some(_) => {}
    }
}

fn now_millis() -> i64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis() as i64)
        .unwrap_or(0)
}

fn throttled(s: &Settings, set_name: &str) -> bool {
    if s.throttle_ms <= 0 {
        return false;
    }
    let now = now_millis();
    let mut st = state().lock().expect("hot deployment state poisoned");
    if let Some(last) = st.last_check.get(set_name) {
        if now - last < s.throttle_ms {
            return true;
        }
    }
    st.last_check.insert(set_name.to_string(), now);
    false
}

/// Bring one set to the state its record describes — the caller holds the state lock.
fn reconcile(st: &mut State, s: &Settings, set_name: &str) {
    let Some(folder) = s.folder.as_ref() else {
        return;
    };
    let record_file = record_path(folder, set_name);
    let Some(record_bytes) = read_bytes(&record_file) else {
        if st.by_set.contains_key(set_name) {
            unregister(st, set_name, s);
            log::info!("Set {set_name} undeployed elsewhere - its record is gone");
        }
        forget_refusal(set_name);
        return;
    };
    if st
        .by_set
        .get(set_name)
        .is_some_and(|installed| installed.record_bytes == record_bytes)
    {
        return;
    }
    let Some(agreed) = agreed_record(st, s, set_name, &record_file, record_bytes) else {
        return;
    };
    if let Some(installed) = st.by_set.get(set_name) {
        if installed.sha256 == agreed.sha256 {
            // the record was rewritten with the same digest - nothing to load
            let refreshed = Installed {
                deployed_at: agreed.record.deployed_at.clone(),
                record_bytes: agreed.record_bytes.clone(),
                ..installed.clone()
            };
            st.by_set.insert(set_name.to_string(), refreshed);
            return;
        }
    }
    let outcome = read_set(Some(set_name), &agreed.pack_bytes)
        .and_then(|contents| check_ownership(set_name, &contents, s).map(|_| contents))
        .and_then(|contents| install(st, set_name, &contents, &agreed, s));
    if let Err(e) = outcome {
        refuse(set_name, e.message());
    }
}

/// A record and a package that agree on the digest.
struct Agreed {
    record: DeployRecord,
    record_bytes: Vec<u8>,
    pack_bytes: Vec<u8>,
    sha256: String,
}

fn agreed_record(
    st: &mut State,
    s: &Settings,
    set_name: &str,
    record_file: &Path,
    first_bytes: Vec<u8>,
) -> Option<Agreed> {
    let attempt = agreement(s, set_name, record_file, Some(first_bytes))
        // a deploy may have moved the package before its record: once more, from the file
        .or_else(|| agreement(s, set_name, record_file, read_bytes(record_file)));
    if attempt.is_none() {
        if st.by_set.contains_key(set_name) {
            unregister(st, set_name, s);
        }
        refuse(set_name, "the package does not match its record");
    }
    attempt
}

fn agreement(
    s: &Settings,
    set_name: &str,
    record_file: &Path,
    record_bytes: Option<Vec<u8>>,
) -> Option<Agreed> {
    let record_bytes = record_bytes?;
    let record = parse_record(record_file)?;
    if record.set != set_name || record.sha256.is_empty() {
        return None;
    }
    let folder = s.folder.as_ref()?;
    let pack_bytes = read_bytes(&folder.join(format!("{set_name}{}", graph_set::EXTENSION)))?;
    let sha256 = graph_set_loader::sha256_hex(&pack_bytes);
    (sha256 == record.sha256).then_some(Agreed {
        record,
        record_bytes,
        pack_bytes,
        sha256,
    })
}

fn refuse(set_name: &str, reason: &str) {
    with_report(|report| {
        report
            .refusals
            .insert(set_name.to_string(), reason.to_string())
    });
    log::error!("Set {set_name} {NOT_DEPLOYED}{reason}");
}

fn unregister(st: &mut State, set_name: &str, s: &Settings) {
    let ids = graphs::graphs_of_set(set_name, &s.location);
    graphs::replace_graphs(&ids, Vec::new(), &s.location, None);
    st.by_set.remove(set_name);
}

/// Deploy a set from the bytes of its package: the strict read, the main-graph rule, the
/// ownership rule, the files staged and gated, then one swap of the registry and the record
/// written last. The error carries the HTTP status (400, 409, 500, 503) and every reason.
pub fn deploy(bytes: &[u8], expected_sha256: Option<&str>) -> Result<Deployment, AppError> {
    let s = current_settings();
    if !s.enabled() {
        return Err(refused(503, s.off_reason()));
    }
    if bytes.is_empty() {
        return Err(refused(
            400,
            "The request body is the graph set (.pack) to deploy, sent as application/octet-stream",
        ));
    }
    let sha256 = graph_set_loader::sha256_hex(bytes);
    if let Some(expected) = expected_sha256 {
        if !expected.trim().eq_ignore_ascii_case(&sha256) {
            return Err(refused(
                400,
                format!("SHA-256 does not match - the body's digest is {sha256}"),
            ));
        }
    }
    let contents = read_set(None, bytes)?;
    let set_name = contents
        .manifest_field(SET_FIELD)
        .unwrap_or_default()
        .to_string();
    let folder = s.folder.clone().expect("enabled settings have a folder");
    let mut st = state().lock().expect("hot deployment state poisoned");
    check_ownership(&set_name, &contents, &s)?;
    if s.stored() {
        return deploy_through_store(&mut st, &s, &set_name, &contents, bytes, &sha256);
    }
    if let Some(installed) = st.by_set.get(&set_name) {
        if installed.sha256 == sha256 {
            return Ok(Deployment {
                set: set_name,
                version: installed.version.clone(),
                sha256,
                graphs: installed.graphs.clone(),
                deployed_at: installed.deployed_at.clone(),
                replaced: None,
                changed: false,
            });
        }
    }
    let version = contents
        .manifest_field(VERSION_FIELD)
        .unwrap_or_default()
        .to_string();
    let ids: Vec<String> = contents.graphs.iter().map(|(id, _)| id.clone()).collect();
    let deployed_at = now_iso();
    let record = DeployRecord {
        set: set_name.clone(),
        version: version.clone(),
        sha256: sha256.clone(),
        deployed_at: deployed_at.clone(),
        graphs: ids.clone(),
        files: files_of(&set_name, &ids),
    };
    let record_bytes = record_text(&record).into_bytes();
    let agreed = Agreed {
        record,
        record_bytes: record_bytes.clone(),
        pack_bytes: bytes.to_vec(),
        sha256: sha256.clone(),
    };
    let replaced = st
        .by_set
        .get(&set_name)
        .map(|installed| (installed.version.clone(), installed.sha256.clone()));
    install(&mut st, &set_name, &contents, &agreed, &s)?;
    write_atomically(&record_path(&folder, &set_name), &record_bytes, &folder)
        .map_err(|e| refused(500, format!("{CANNOT_WRITE}{e}")))?;
    log::info!(
        "Deployed set {set_name}{} - {} into {} (SHA-256 {sha256})",
        version_note(&version),
        graph_count(ids.len()),
        s.location
    );
    Ok(Deployment {
        set: set_name,
        version,
        sha256,
        graphs: ids,
        deployed_at,
        replaced,
        changed: true,
    })
}

/// Undeploy a set by its main graph's id: its graphs leave the registry in one swap, the record
/// is deleted first and then the files it named. 404 when the folder holds no such set.
pub fn undeploy(graph_id: &str) -> Result<Deployment, AppError> {
    let s = current_settings();
    if !s.enabled() {
        return Err(refused(503, s.off_reason()));
    }
    if !model_gate::is_valid_graph_id(graph_id) {
        return Err(refused(
            400,
            "a set name uses letters, digits, '_' and '-' only",
        ));
    }
    let folder = s.folder.clone().expect("enabled settings have a folder");
    let mut st = state().lock().expect("hot deployment state poisoned");
    if s.stored() {
        return undeploy_through_store(&mut st, &s, graph_id);
    }
    let record_file = record_path(&folder, graph_id);
    let Some(record) = parse_record(&record_file) else {
        return Err(refused(
            404,
            format!("set {graph_id} is not deployed in {}", s.location),
        ));
    };
    let graphs_here = graphs::graphs_of_set(graph_id, &s.location);
    unregister(&mut st, graph_id, &s);
    forget_refusal(graph_id);
    std::fs::remove_file(&record_file)
        .map_err(|e| refused(500, format!("Unable to remove the set's files - {e}")))?;
    for name in &record.files {
        delete_own_file(&folder, name)
            .map_err(|e| refused(500, format!("Unable to remove the set's files - {e}")))?;
    }
    log::info!(
        "Undeployed set {graph_id} - {} from {}",
        graph_count(graphs_here.len()),
        s.location
    );
    let ids = if graphs_here.is_empty() {
        record.graphs.clone()
    } else {
        graphs_here
    };
    Ok(Deployment {
        set: graph_id.to_string(),
        version: record.version,
        sha256: record.sha256,
        graphs: ids,
        deployed_at: record.deployed_at,
        replaced: None,
        changed: true,
    })
}

/// The deployed sets as the folder records them, each reconciled first, with its status on this
/// instance, by set name. With a deployment store the rows are the store's records - the same on
/// every instance, and what a `sync` enforces - each with its status here, and after them the
/// sets this instance alone runs.
///
/// 503 when hot deployment is off, with the reason a deployment gets, or when the deployment store
/// cannot be reached - an empty list would read as an engine that has nothing deployed.
pub fn list() -> Result<Vec<SetStatus>, AppError> {
    let s = current_settings();
    let Some(folder) = s.folder.clone() else {
        return Err(refused(503, s.off_reason()));
    };
    if s.stored() {
        return list_from_store(&s, &folder);
    }
    let mut result = Vec::new();
    let mut st = state().lock().expect("hot deployment state poisoned");
    for set_name in recorded_sets(&folder) {
        reconcile(&mut st, &s, &set_name);
        if let Some(record) = parse_record(&record_path(&folder, &set_name)) {
            let status = if st.by_set.contains_key(&set_name) {
                DEPLOYED.to_string()
            } else {
                format!(
                    "{NOT_DEPLOYED}{}",
                    refusal_of(&set_name).unwrap_or_else(|| NOT_REGISTERED.to_string())
                )
            };
            result.push(SetStatus {
                set: set_name,
                version: record.version,
                sha256: record.sha256,
                deployed_at: record.deployed_at,
                graphs: record.graphs,
                status,
            });
        }
    }
    Ok(result)
}

// ---------------------------------------------------------------------------------------------
// With a deployment store (RFC-0021): the store is the durable copy and the folder this
// instance's working copy. A set is loaded by writing the store's package and record into the
// folder and running the folder's own reconcile, so the gate, the ownership rule and the one swap
// are those of the folder mode.
// ---------------------------------------------------------------------------------------------

/// What bringing one set to the store's record did on this instance (Java `Loaded`).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
enum FromStore {
    Current,
    Loaded,
    Replaced,
    Refused,
}

fn store_of(s: &Settings) -> &Arc<dyn DeploymentStore> {
    s.store.as_ref().expect("store mode has a store")
}

/// Start-up with a store: the working copy of a previous run is cleared, and the store is read
/// once. When it cannot be reached the instance starts without its hot-deployed sets - the graphs
/// of its manifests are served, and an unknown graph id answers 503 until
/// [`reconcile_with_store`] has read the store.
fn start_from_store(s: &Settings, folder: &Path) {
    let store = store_of(s).describe();
    let mut st = state().lock().expect("hot deployment state poisoned");
    clear_working_copy(folder);
    match sync_under_lock(&mut st, s, false) {
        Ok(_) => log::info!(
            "Hot deployment store {store} - {} deployed",
            count(st.by_set.len())
        ),
        Err(e) => log::error!(
            "Hot deployment store {store} cannot be reached - {e}. This instance starts without its \
             hot-deployed sets; an unknown graph id answers 503 until the store is read"
        ),
    }
}

/// This instance's own reconcile: every set the store holds that this instance lacks, or runs at
/// another digest, is loaded as a unit. It never removes - a set this instance runs that the store
/// does not hold is kept and reported, since a deletion this instance missed and a store that lost
/// the set look the same. A store's implementation calls this whenever its subscription is
/// established. An error means the store cannot be reached, and nothing changed.
pub fn reconcile_with_store() -> Result<SyncResult, Unavailable> {
    let s = current_settings();
    if !s.enabled() || !s.stored() {
        return Ok(SyncResult::default());
    }
    let mut st = state().lock().expect("hot deployment state poisoned");
    sync_under_lock(&mut st, &s, false)
}

/// The administrator's command: `sync` is announced to every instance, and this instance makes
/// itself equal to the store - it loads as its own reconcile does, and it removes every
/// hot-deployed set the store does not hold. 503 when hot deployment is off, has no store, or the
/// store cannot be reached.
pub fn sync() -> Result<SyncResult, AppError> {
    let s = current_settings();
    if !s.enabled() {
        return Err(refused(503, s.off_reason()));
    }
    let Some(store) = s.store.clone() else {
        return Err(refused(
            503,
            "this engine has no deployment store - sync makes an instance equal to one",
        ));
    };
    let mut st = state().lock().expect("hot deployment state poisoned");
    store
        .announce_sync()
        .and_then(|_| sync_under_lock(&mut st, &s, true))
        .map_err(|e| refused(503, format!("{STORE_UNREACHABLE}{e}")))
}

/// An announcement from the store, confirmed against the store before anything moves - so an
/// event that arrives twice, late, or from anything else that can publish ends in the state the
/// store describes. `add` and `update` load the digest the store holds now; `delete` removes the
/// set only when the store holds no record of it; `sync` makes this instance equal to the store.
/// The set name is read for every operation but `sync`.
pub fn on_event(op: &str, set_name: &str) {
    let s = current_settings();
    if !s.enabled() || !s.stored() {
        return;
    }
    let mut st = state().lock().expect("hot deployment state poisoned");
    let applied = match op {
        "add" | "update" => confirm_load(&mut st, &s, set_name),
        "delete" => confirm_removal(&mut st, &s, set_name),
        "sync" => sync_under_lock(&mut st, &s, true).map(|_| ()),
        _ => {
            log::warn!("Deployment event '{op}' is not known and is ignored");
            Ok(())
        }
    };
    if let Err(e) = applied {
        log::warn!(
            "Deployment event {op} not applied - {STORE_UNREACHABLE}{e}; this instance reconciles \
             when it reaches the store"
        );
    }
}

fn confirm_load(st: &mut State, s: &Settings, set_name: &str) -> Result<(), Unavailable> {
    if !model_gate::is_valid_graph_id(set_name) {
        return Ok(());
    }
    if let Some(record_text) = store_of(s).record_of(set_name)? {
        load_from_store(st, s, set_name, &record_text)?;
    }
    Ok(())
}

fn confirm_removal(st: &mut State, s: &Settings, set_name: &str) -> Result<(), Unavailable> {
    // a new deployment of that name may have overtaken the event: the store decides
    let gone =
        model_gate::is_valid_graph_id(set_name) && store_of(s).record_of(set_name)?.is_none();
    if gone && (st.by_set.contains_key(set_name) || refusal_of(set_name).is_some()) {
        remove_local(st, s, set_name);
        log::info!(
            "Set {set_name} undeployed - announced by {}",
            store_of(s).describe()
        );
    }
    Ok(())
}

/// One pass over the store - the caller holds the lock. `remove` is true for a sync, which removes
/// what the store does not hold, and false for a reconcile.
fn sync_under_lock(st: &mut State, s: &Settings, remove: bool) -> Result<SyncResult, Unavailable> {
    let store = store_of(s);
    let records = store.records()?;
    let mut result = SyncResult::default();
    for (set_name, record_text) in &records {
        if !model_gate::is_valid_graph_id(set_name) {
            log::warn!("Deployment store entry '{set_name}' is no set name and is ignored");
            continue;
        }
        match load_from_store(st, s, set_name, record_text)? {
            FromStore::Loaded => result.loaded.push(set_name.clone()),
            FromStore::Replaced => result.replaced.push(set_name.clone()),
            FromStore::Refused => {
                let reason = refusal_of(set_name).unwrap_or_else(|| NOT_REGISTERED.to_string());
                result.refused.insert(set_name.clone(), reason);
            }
            // this instance runs what the store holds
            FromStore::Current => {}
        }
    }
    let running: BTreeSet<String> = st.by_set.keys().cloned().collect();
    for set_name in running {
        if records.contains_key(&set_name) {
            continue;
        }
        if remove {
            remove_local(st, s, &set_name);
            log::info!(
                "Set {set_name} removed by sync - {} holds no record of it",
                store.describe()
            );
            result.removed.push(set_name);
        } else {
            log::warn!(
                "Set {set_name} runs on this instance and {} holds no record of it - it is kept; a \
                 sync removes it",
                store.describe()
            );
            result.unknown.push(set_name);
        }
    }
    with_report(|report| {
        report
            .refusals
            .retain(|set_name, _| records.contains_key(set_name));
        report.unrecorded = result.unknown.iter().cloned().collect();
    });
    SYNCED.store(true, Ordering::SeqCst);
    Ok(result)
}

/// Bring one set to the record the store holds - the caller holds the lock. The store's package
/// and record become the working copy's, and the folder's reconcile registers them through the
/// gate.
fn load_from_store(
    st: &mut State,
    s: &Settings,
    set_name: &str,
    record_text: &str,
) -> Result<FromStore, Unavailable> {
    let record_bytes = record_text.as_bytes();
    // the store holds a record of the set, whatever this instance makes of it
    forget_unrecorded(set_name);
    let before = st.by_set.contains_key(set_name);
    let current = |st: &State| {
        st.by_set
            .get(set_name)
            .is_some_and(|installed| installed.record_bytes == record_bytes)
    };
    if current(st) {
        return Ok(FromStore::Current);
    }
    let Some(pack) = store_of(s).pack_of(set_name)? else {
        refuse(
            set_name,
            "the store holds the set's record and not its package",
        );
        return Ok(FromStore::Refused);
    };
    let folder = s.folder.as_ref().expect("enabled settings have a folder");
    let written = write_atomically(
        &folder.join(format!("{set_name}{}", graph_set::EXTENSION)),
        &pack,
        folder,
    )
    .and_then(|_| write_atomically(&record_path(folder, set_name), record_bytes, folder));
    if let Err(e) = written {
        refuse(set_name, &format!("{CANNOT_WRITE}{e}"));
        return Ok(FromStore::Refused);
    }
    reconcile(st, s, set_name);
    if !current(st) {
        with_report(|report| {
            report
                .refusals
                .entry(set_name.to_string())
                .or_insert_with(|| NOT_REGISTERED.to_string());
        });
        return Ok(FromStore::Refused);
    }
    Ok(if before {
        FromStore::Replaced
    } else {
        FromStore::Loaded
    })
}

/// A deployment with a store: the files are staged and gated here, the store takes the package
/// and the record and announces the change, and only then do the files move into place and the
/// registry swap. A store that cannot be reached is 503 and nothing changed, here or on any other
/// instance; an instance that swapped first and then could not write would serve a set no other
/// instance has.
fn deploy_through_store(
    st: &mut State,
    s: &Settings,
    set_name: &str,
    contents: &Contents,
    bytes: &[u8],
    sha256: &str,
) -> Result<Deployment, AppError> {
    let store = store_of(s);
    let folder = s.folder.clone().expect("enabled settings have a folder");
    let version = contents
        .manifest_field(VERSION_FIELD)
        .unwrap_or_default()
        .to_string();
    let ids: Vec<String> = contents.graphs.iter().map(|(id, _)| id.clone()).collect();
    let deployed_at = now_iso();
    let mine = DeployRecord {
        set: set_name.to_string(),
        version: version.clone(),
        sha256: sha256.to_string(),
        deployed_at: deployed_at.clone(),
        graphs: ids.clone(),
        files: files_of(set_name, &ids),
    };
    let mine_text = record_text(&mine);
    let staged = stage(set_name, contents, bytes, s)?;
    let held_text = match store.commit(set_name, sha256, &mine_text, bytes, &ids) {
        Ok(held_text) => held_text,
        Err(CommitError::Unavailable(e)) => {
            discard(&staged.staging);
            return Err(refused(503, format!("{STORE_UNREACHABLE}{e}")));
        }
        Err(CommitError::Conflict(owners)) => {
            // this instance's registry did not hold the owner yet: the store is where every
            // upload passes
            discard(&staged.staging);
            return Err(refused(409, owned_elsewhere(&owners, &store.describe())));
        }
    };
    forget_unrecorded(set_name);
    // the store's record decides 'changed' and 'replaced' - this instance's view may be an event
    // behind
    let held = held_text
        .as_deref()
        .and_then(|text| record_of_text(&folder, text));
    let same = held.as_ref().filter(|held| held.sha256 == sha256).cloned();
    let runs_it = st
        .by_set
        .get(set_name)
        .is_some_and(|installed| installed.sha256 == sha256);
    if same.is_some() && runs_it {
        discard(&staged.staging);
    } else {
        let (vouched, text) = match (&same, &held_text) {
            (Some(held), Some(held_text)) => (held.clone(), held_text.clone()),
            _ => (mine, mine_text),
        };
        let record_bytes = text.into_bytes();
        let agreed = Agreed {
            record: vouched,
            record_bytes: record_bytes.clone(),
            pack_bytes: bytes.to_vec(),
            sha256: sha256.to_string(),
        };
        swap(st, set_name, contents, staged, &agreed, s)?;
        write_atomically(&record_path(&folder, set_name), &record_bytes, &folder)
            .map_err(|e| refused(500, format!("{CANNOT_WRITE}{e}")))?;
    }
    if let Some(held) = same {
        return Ok(Deployment {
            set: set_name.to_string(),
            version: held.version,
            sha256: sha256.to_string(),
            graphs: held.graphs,
            deployed_at: held.deployed_at,
            replaced: None,
            changed: false,
        });
    }
    log::info!(
        "Deployed set {set_name}{} - {} through {} (SHA-256 {sha256})",
        version_note(&version),
        graph_count(ids.len()),
        store.describe()
    );
    Ok(Deployment {
        set: set_name.to_string(),
        version,
        sha256: sha256.to_string(),
        graphs: ids,
        deployed_at,
        replaced: held.map(|held| (held.version, held.sha256)),
        changed: true,
    })
}

fn owned_elsewhere(owners: &BTreeMap<String, String>, store: &str) -> String {
    owners
        .iter()
        .map(|(id, owner)| format!("graph id {id} is owned by set {owner} in {store}"))
        .collect::<Vec<_>>()
        .join("; ")
}

/// An undeployment with a store: the store removes the record and the package and announces it,
/// then this instance unregisters the set and removes its working copy. No marker of the deletion
/// stays in the store.
fn undeploy_through_store(
    st: &mut State,
    s: &Settings,
    set_name: &str,
) -> Result<Deployment, AppError> {
    let store = store_of(s);
    let folder = s.folder.clone().expect("enabled settings have a folder");
    let removed_text = store
        .remove(set_name)
        .map_err(|e| refused(503, format!("{STORE_UNREACHABLE}{e}")))?;
    let Some(removed_text) = removed_text else {
        return Err(refused(
            404,
            format!("set {set_name} is not deployed in {}", store.describe()),
        ));
    };
    let removed = record_of_text(&folder, &removed_text);
    let graphs_here = graphs::graphs_of_set(set_name, &s.location);
    remove_local(st, s, set_name);
    log::info!(
        "Undeployed set {set_name} - {} through {}",
        graph_count(graphs_here.len()),
        store.describe()
    );
    let Some(removed) = removed else {
        return Ok(Deployment {
            set: set_name.to_string(),
            version: String::new(),
            sha256: String::new(),
            graphs: graphs_here,
            deployed_at: String::new(),
            replaced: None,
            changed: true,
        });
    };
    let ids = if graphs_here.is_empty() {
        removed.graphs
    } else {
        graphs_here
    };
    Ok(Deployment {
        set: set_name.to_string(),
        version: removed.version,
        sha256: removed.sha256,
        graphs: ids,
        deployed_at: removed.deployed_at,
        replaced: None,
        changed: true,
    })
}

fn list_from_store(s: &Settings, folder: &Path) -> Result<Vec<SetStatus>, AppError> {
    let records = store_of(s)
        .records()
        .map_err(|e| refused(503, format!("{STORE_UNREACHABLE}{e}")))?;
    let mut result = Vec::new();
    let st = state().lock().expect("hot deployment state poisoned");
    for (set_name, record_text) in &records {
        if let Some(stored) = record_of_text(folder, record_text) {
            let status = status_here(&st, set_name, &stored.sha256);
            result.push(SetStatus {
                set: set_name.clone(),
                version: stored.version,
                sha256: stored.sha256,
                deployed_at: stored.deployed_at,
                graphs: stored.graphs,
                status,
            });
        }
    }
    let running: BTreeSet<&String> = st.by_set.keys().collect();
    for set_name in running {
        if records.contains_key(set_name) {
            continue;
        }
        let installed = &st.by_set[set_name];
        result.push(SetStatus {
            set: set_name.clone(),
            version: installed.version.clone(),
            sha256: installed.sha256.clone(),
            deployed_at: installed.deployed_at.clone(),
            graphs: installed.graphs.clone(),
            status: ONLY_HERE.to_string(),
        });
    }
    Ok(result)
}

fn status_here(st: &State, set_name: &str, sha256: &str) -> String {
    let installed = st.by_set.get(set_name);
    if installed.is_some_and(|installed| installed.sha256 == sha256) {
        return DEPLOYED.to_string();
    }
    let reason = refusal_of(set_name).unwrap_or_else(|| match installed {
        Some(installed) => format!(
            "this instance runs another version (SHA-256 {})",
            installed.sha256
        ),
        None => NOT_REGISTERED.to_string(),
    });
    format!("{NOT_DEPLOYED}{reason}")
}

/// Remove a set from this instance - the registry in one swap, then its working copy. The caller
/// holds the lock.
fn remove_local(st: &mut State, s: &Settings, set_name: &str) {
    unregister(st, set_name, s);
    with_report(|report| {
        report.refusals.remove(set_name);
        report.unrecorded.remove(set_name);
    });
    if let Some(folder) = s.folder.as_ref() {
        remove_files(folder, set_name);
    }
}

fn remove_files(folder: &Path, set_name: &str) {
    let record_file = record_path(folder, set_name);
    let record = parse_record(&record_file);
    let removed = remove_if_there(&record_file).and_then(|_| {
        record
            .iter()
            .flat_map(|record| record.files.iter())
            .try_for_each(|name| delete_own_file(folder, name))
    });
    if let Err(e) = removed {
        log::warn!("Unable to remove the files of set {set_name} - {e}");
    }
}

fn remove_if_there(file: &Path) -> std::io::Result<()> {
    match std::fs::remove_file(file) {
        Err(e) if e.kind() != std::io::ErrorKind::NotFound => Err(e),
        _ => Ok(()),
    }
}

/// With a store the folder is a working copy: what a previous run of this instance left is removed
/// before the store is read, so nothing is served that the store did not vouch for in this run.
fn clear_working_copy(folder: &Path) {
    remove_staging(folder);
    for set_name in recorded_sets(folder) {
        remove_files(folder, &set_name);
    }
}

/// A record given as text - the store's - read as the folder's records are, or `None` when it
/// cannot be read.
fn record_of_text(folder: &Path, record_text: &str) -> Option<DeployRecord> {
    let temp = folder.join(format!(".record-{}.yaml", uuid::Uuid::new_v4().simple()));
    let record = match std::fs::write(&temp, record_text) {
        Ok(()) => parse_record(&temp),
        Err(e) => {
            log::error!("Unable to read a deployment record of the store - {e}");
            None
        }
    };
    if let Err(e) = remove_if_there(&temp) {
        log::warn!("Unable to remove {} - {e}", temp.display());
    }
    record
}

fn read_set(expected_name: Option<&str>, bytes: &[u8]) -> Result<Contents, AppError> {
    let contents = match graph_set::read(bytes) {
        Ok(contents) => contents,
        Err(GraphSetError::Refused(reasons)) => return Err(refused(400, reasons.join("; "))),
        Err(GraphSetError::Format(message)) => {
            return Err(refused(400, format!("Not a graph set - {message}")))
        }
    };
    let set_name = contents.manifest_field(SET_FIELD).unwrap_or_default();
    if !model_gate::is_valid_graph_id(set_name) {
        return Err(refused(
            400,
            format!(
                "manifest field '{SET_FIELD}' - a set name uses letters, digits, '_' and '-' only"
            ),
        ));
    }
    if let Some(expected) = expected_name {
        if expected != set_name {
            return Err(refused(
                400,
                format!("the package is set '{set_name}', not '{expected}'"),
            ));
        }
    }
    // a hot-deployable set has exactly one main graph and is named after it (D14)
    if contents.graph(set_name).is_none() {
        return Err(refused(
            400,
            format!(
                "a hot-deployable set is named after its main graph - the set holds no graph '{set_name}'"
            ),
        ));
    }
    if let Some(entry_point) = contents.manifest_field(graph_set::GRAPH_ID) {
        if entry_point != set_name {
            return Err(refused(
                400,
                format!(
                    "manifest field '{}' is '{entry_point}' - it must name the main graph, which is the set name '{set_name}'",
                    graph_set::GRAPH_ID
                ),
            ));
        }
    }
    Ok(contents)
}

/// A configured manifest owns its ids, and one hot set owns an id (D4): a graph the set holds may
/// be new, or owned by this set's previous version in the hot folder, and nothing else.
fn check_ownership(set_name: &str, contents: &Contents, s: &Settings) -> Result<(), AppError> {
    let mut reasons = Vec::new();
    for (id, _) in &contents.graphs {
        let Some(owner) = graphs::graph_location(id) else {
            continue;
        };
        let set = graphs::graph_set(id);
        let own_version =
            owner == s.location && set.as_ref().is_some_and(|set| set.name == set_name);
        if !own_version {
            reasons.push(format!(
                "graph id {id} is owned by {}",
                owner_in_words(&owner, set.as_ref(), s)
            ));
        }
    }
    if reasons.is_empty() {
        Ok(())
    } else {
        Err(refused(409, reasons.join("; ")))
    }
}

/// The owner of a graph id, for a refusal. With a deployment store a hot-deployed set is named as
/// the store's own refusal names it ([`owned_elsewhere`]), so that one refusal reads the same on
/// an instance that has heard of the owner and on one that has not: the instance's folder is a
/// working copy that an operator does not know by name. A set that this instance's last reconcile
/// found without a record in the store is not said to be in the store. A manifest's graph, and
/// every owner while the folder is the durable copy, are named as before.
fn owner_in_words(owner: &str, set: Option<&DeployedSet>, s: &Settings) -> String {
    match (set, s.store.as_ref()) {
        (Some(set), Some(store)) if owner == s.location => {
            if is_unrecorded(&set.name) {
                format!("set {}, {ONLY_HERE}", set.name)
            } else {
                format!("set {} in {}", set.name, store.describe())
            }
        }
        _ => graph_set_loader::describe(owner, set),
    }
}

/// Stage the set's files in a folder of their own, gate them there, then move them into place
/// and swap the registry - all or none. The record is the caller's to write (a deploy) or to
/// leave alone (a reconcile).
fn install(
    st: &mut State,
    set_name: &str,
    contents: &Contents,
    agreed: &Agreed,
    s: &Settings,
) -> Result<(), AppError> {
    let staged = stage(set_name, contents, &agreed.pack_bytes, s)?;
    swap(st, set_name, contents, staged, agreed, s)
}

/// A set's files, staged in a folder of their own and passed by the gate - nothing is in place
/// yet.
struct Staged {
    staging: PathBuf,
    models: Vec<(String, Value)>,
    ids: Vec<String>,
}

/// The first half of an installation: the files are staged and gated. A set the gate refuses
/// leaves nothing.
fn stage(
    set_name: &str,
    contents: &Contents,
    pack: &[u8],
    s: &Settings,
) -> Result<Staged, AppError> {
    let folder = s.folder.clone().expect("enabled settings have a folder");
    let staging = folder.join(format!("{STAGING_PREFIX}{}", uuid::Uuid::new_v4().simple()));
    let staged = stage_in(set_name, contents, pack, &staging);
    if staged.is_err() {
        discard(&staging);
    }
    staged
}

fn stage_in(
    set_name: &str,
    contents: &Contents,
    pack: &[u8],
    staging: &Path,
) -> Result<Staged, AppError> {
    let io = |e: std::io::Error| refused(500, format!("{CANNOT_WRITE}{e}"));
    std::fs::create_dir_all(staging).map_err(io)?;
    std::fs::write(
        staging.join(format!("{set_name}{}", graph_set::EXTENSION)),
        pack,
    )
    .map_err(io)?;
    for (id, model) in &contents.graphs {
        std::fs::write(
            staging.join(format!("{id}{JSON_EXT}")),
            graph_set::to_json(model),
        )
        .map_err(io)?;
    }
    let ids: Vec<String> = contents.graphs.iter().map(|(id, _)| id.clone()).collect();
    let (models, failures) = graph_set_loader::gate(&format!("{FILE}{}", staging.display()), &ids);
    if !failures.is_empty() {
        return Err(refused(400, failures.join("; ")));
    }
    Ok(Staged {
        staging: staging.to_path_buf(),
        models,
        ids,
    })
}

/// The second half: the staged files move into place and the registry swaps once. With a
/// deployment store the commit lies between the two halves.
fn swap(
    st: &mut State,
    set_name: &str,
    contents: &Contents,
    staged: Staged,
    agreed: &Agreed,
    s: &Settings,
) -> Result<(), AppError> {
    let folder = s.folder.clone().expect("enabled settings have a folder");
    let staging = staged.staging.clone();
    let result = swap_staged(st, set_name, contents, staged, agreed, s, &folder);
    discard(&staging);
    result
}

fn swap_staged(
    st: &mut State,
    set_name: &str,
    contents: &Contents,
    staged: Staged,
    agreed: &Agreed,
    s: &Settings,
    folder: &Path,
) -> Result<(), AppError> {
    let io = |e: std::io::Error| refused(500, format!("{CANNOT_WRITE}{e}"));
    for entry in std::fs::read_dir(&staged.staging).map_err(io)? {
        let entry = entry.map_err(io)?;
        std::fs::rename(entry.path(), folder.join(entry.file_name())).map_err(io)?;
    }
    let previous = graphs::graphs_of_set(set_name, &s.location);
    let version = agreed.record.version.clone();
    graphs::replace_graphs(
        &previous,
        staged.models,
        &s.location,
        Some(DeployedSet {
            name: set_name.to_string(),
            version: version.clone(),
        }),
    );
    for id in &previous {
        if contents.graph(id).is_none() {
            delete_own_file(folder, &format!("{id}{JSON_EXT}")).map_err(io)?;
        }
    }
    st.by_set.insert(
        set_name.to_string(),
        Installed {
            sha256: agreed.sha256.clone(),
            version,
            graphs: staged.ids,
            deployed_at: agreed.record.deployed_at.clone(),
            record_bytes: agreed.record_bytes.clone(),
        },
    );
    forget_refusal(set_name);
    st.last_check.insert(set_name.to_string(), now_millis());
    Ok(())
}

fn discard(staging: &Path) {
    let _ = std::fs::remove_dir_all(staging);
}

fn files_of(set_name: &str, ids: &[String]) -> Vec<String> {
    let mut files = vec![format!("{set_name}{}", graph_set::EXTENSION)];
    files.extend(ids.iter().map(|id| format!("{id}{JSON_EXT}")));
    files
}

fn version_note(version: &str) -> String {
    if version.is_empty() {
        String::new()
    } else {
        format!(" (version {version})")
    }
}

/// A name becomes a path only when it is a set's package or a graph's file, inside the folder.
fn delete_own_file(folder: &Path, name: &str) -> std::io::Result<()> {
    let stem = name.rsplit_once('.').map(|(stem, _)| stem).unwrap_or(name);
    let valid = model_gate::is_valid_graph_id(stem)
        && (name.ends_with(JSON_EXT) || name.ends_with(graph_set::EXTENSION));
    if valid {
        let file = folder.join(name);
        if file.parent() == Some(folder) && file.exists() {
            std::fs::remove_file(file)?;
        }
    }
    Ok(())
}

fn recorded_sets(folder: &Path) -> BTreeSet<String> {
    let mut result = BTreeSet::new();
    if let Ok(entries) = std::fs::read_dir(folder) {
        for entry in entries.flatten() {
            let name = entry.file_name().to_string_lossy().to_string();
            if let Some(set_name) = name.strip_suffix(RECORD_EXTENSION) {
                if entry.path().is_file() && model_gate::is_valid_graph_id(set_name) {
                    result.insert(set_name.to_string());
                }
            }
        }
    } else {
        log::error!(
            "Unable to read the hot deployment folder {}",
            folder.display()
        );
    }
    result
}

fn stray_packages(folder: &Path, recorded: &BTreeSet<String>) -> Vec<String> {
    let mut result = Vec::new();
    if let Ok(entries) = std::fs::read_dir(folder) {
        for entry in entries.flatten() {
            let name = entry.file_name().to_string_lossy().to_string();
            if let Some(set_name) = name.strip_suffix(graph_set::EXTENSION) {
                if !recorded.contains(set_name) {
                    result.push(name);
                }
            }
        }
    }
    result
}

fn remove_staging(folder: &Path) {
    if let Ok(entries) = std::fs::read_dir(folder) {
        for entry in entries.flatten() {
            let name = entry.file_name().to_string_lossy().to_string();
            if entry.path().is_dir() && name.starts_with(STAGING_PREFIX) {
                let _ = std::fs::remove_dir_all(entry.path());
            }
        }
    }
}

pub(crate) fn record_path(folder: &Path, set_name: &str) -> PathBuf {
    folder.join(format!("{set_name}{RECORD_EXTENSION}"))
}

fn read_bytes(file: &Path) -> Option<Vec<u8>> {
    file.is_file().then(|| std::fs::read(file).ok()).flatten()
}

fn now_iso() -> String {
    jiff::Timestamp::now()
        .strftime("%Y-%m-%dT%H:%M:%S%.3fZ")
        .to_string()
}

/// The record's text: one set, written by the engine and read by every instance.
fn record_text(record: &DeployRecord) -> String {
    let mut text = String::from(
        "# Written by the hot-deploy functions - rewritten at every change of this set; do not edit\n",
    );
    text.push_str(&format!("{SET_FIELD}: {}\n", quoted(&record.set)));
    text.push_str(&format!("{VERSION_FIELD}: {}\n", quoted(&record.version)));
    text.push_str(&format!("{SHA256_FIELD}: {}\n", quoted(&record.sha256)));
    text.push_str(&format!(
        "{DEPLOYED_AT_FIELD}: {}\n",
        quoted(&record.deployed_at)
    ));
    append_list(&mut text, GRAPHS_FIELD, &record.graphs);
    append_list(&mut text, FILES_FIELD, &record.files);
    text
}

fn append_list(text: &mut String, field: &str, values: &[String]) {
    if values.is_empty() {
        text.push_str(&format!("{field}: []\n"));
    } else {
        text.push_str(&format!("{field}:\n"));
        for value in values {
            text.push_str(&format!("  - {}\n", quoted(value)));
        }
    }
}

fn quoted(text: &str) -> String {
    format!("'{}'", text.replace('\'', "''"))
}

/// A set's record as the file holds it, or `None` when there is none or it cannot be read.
fn parse_record(file: &Path) -> Option<DeployRecord> {
    if !file.is_file() {
        return None;
    }
    let reader = match ConfigReader::load(&format!("{FILE}{}", file.display())) {
        Ok(reader) => reader,
        Err(e) => {
            log::error!(
                "Unable to read the deployment record {} - {e}",
                file.display()
            );
            return None;
        }
    };
    Some(DeployRecord {
        set: reader.get_property_or(SET_FIELD, ""),
        version: reader.get_property_or(VERSION_FIELD, ""),
        sha256: reader.get_property_or(SHA256_FIELD, ""),
        deployed_at: reader.get_property_or(DEPLOYED_AT_FIELD, ""),
        graphs: strings(&reader, GRAPHS_FIELD),
        files: strings(&reader, FILES_FIELD),
    })
}

fn strings(reader: &ConfigReader, field: &str) -> Vec<String> {
    let mut result = Vec::new();
    if let Some(ConfigValue::List(list)) = reader.get(field) {
        for i in 0..list.len() {
            if let Some(value) = reader.get_property(&format!("{field}[{i}]")) {
                result.push(value);
            }
        }
    }
    result
}

fn write_atomically(target: &Path, bytes: &[u8], folder: &Path) -> std::io::Result<()> {
    let temp = folder.join(format!(".record-{}.tmp", uuid::Uuid::new_v4().simple()));
    std::fs::write(&temp, bytes)?;
    std::fs::rename(&temp, target)
}

fn count(n: usize) -> String {
    format!("{n} set{}", if n == 1 { "" } else { "s" })
}

fn graph_count(n: usize) -> String {
    format!("{n} graph{}", if n == 1 { "" } else { "s" })
}

#[cfg(test)]
mod tests {
    use super::*;

    const NEVER_BOTH: &str = "a configuration key holds a value or other keys, never both";
    const RETIRED: &str =
        "graph.hot.undeploy is retired - graph.hot.deploy is the one switch for deploy and undeploy";

    /// A configuration file of the test's own, read as the engine reads one. Configuration names are
    /// hierarchical, so a key that a file sets under a switch replaces the switch's value with a map.
    /// Through 4.12.33 the throttle lay under the deploy switch; the integration tests configure hot
    /// deployment through [`configure_with`], which reads no key at all.
    fn file_with(name: &str, extension: &str, text: &str) -> ConfigReader {
        // under the process's own temporary folder, which is removed when the process exits
        let file = test_support::temp_path(&format!("hot-deploy-config-{name}.{extension}"));
        std::fs::write(&file, text).expect("the test's configuration file is written");
        let reader = ConfigReader::load(&format!("file:{}", file.display()))
            .expect("the test's configuration file is read");
        let _ = std::fs::remove_file(&file);
        reader
    }

    fn stated(config: &ConfigReader) -> Stated {
        Stated::read(&|key| config.get(key))
    }

    fn hidden(config: &ConfigReader, key: &str) -> Option<String> {
        hidden_switch(config.get(key).as_ref(), key)
    }

    #[test]
    fn the_throttle_set_beside_the_switch_leaves_hot_deploy_on() {
        // the file names the throttle by the engine's own constant, so this fails for any name
        // under the switch
        let config = file_with(
            "beside",
            "properties",
            &format!(
                "{DEPLOY_KEY}=true\n{THROTTLE_KEY}=500\n\
                 {LOCATION_KEY}=file:/tmp/hot-deploy-config-test\n"
            ),
        );
        assert_eq!(hidden(&config, DEPLOY_KEY), None);
        assert_eq!(
            stated(&config),
            Stated {
                on: true,
                location: "file:/tmp/hot-deploy-config-test".to_string(),
                throttle_ms: 500,
                store_mode: FOLDER_STORE.to_string(),
                retired: None,
            }
        );
    }

    #[test]
    fn the_same_keys_in_a_yaml_file() {
        let config = file_with(
            "yaml",
            "yml",
            &format!("{DEPLOY_KEY}: true\n{THROTTLE_KEY}: 500\n"),
        );
        assert_eq!(hidden(&config, DEPLOY_KEY), None);
        assert_eq!(
            stated(&config),
            Stated {
                on: true,
                location: DEFAULT_LOCATION.to_string(),
                throttle_ms: 500,
                store_mode: FOLDER_STORE.to_string(),
                retired: None,
            }
        );
    }

    #[test]
    fn the_one_switch_is_read_as_it_is_set() {
        let on = file_with("on", "properties", &format!("{DEPLOY_KEY}=true\n"));
        assert_eq!(hidden(&on, DEPLOY_KEY), None);
        let read = stated(&on);
        assert!(read.on);
        assert_eq!(read.retired, None, "the retired switch is not set");
        assert_eq!(read.throttle_ms, 0);
        let off = file_with("off", "properties", &format!("{DEPLOY_KEY}=false\n"));
        assert!(!stated(&off).on);
        let unset = file_with("unset", "properties", "some.other.key=1\n");
        assert!(!stated(&unset).on);
    }

    #[test]
    fn the_retired_undeploy_switch_off_no_longer_stops_an_undeploy() {
        let config = file_with(
            "retired-off",
            "properties",
            &format!("{DEPLOY_KEY}=true\n{RETIRED_UNDEPLOY_KEY}=false\n"),
        );
        let read = stated(&config);
        assert!(read.on);
        assert_eq!(
            read.retired,
            Some(format!(
                "{RETIRED}, so the undeploy entry is served; please remove the key"
            ))
        );
    }

    #[test]
    fn the_retired_undeploy_switch_on_no_longer_turns_hot_deployment_on() {
        for text in [
            format!("{RETIRED_UNDEPLOY_KEY}=true\n"),
            format!("{DEPLOY_KEY}=false\n{RETIRED_UNDEPLOY_KEY}=true\n"),
        ] {
            let config = file_with("retired-on", "properties", &text);
            let read = stated(&config);
            assert!(!read.on, "{text}");
            assert_eq!(
                read.retired,
                Some(format!(
                    "{RETIRED}, and it is off: no hot-deployed set is served and none can be \
                     removed; please remove the key"
                )),
                "{text}"
            );
        }
    }

    #[test]
    fn the_retired_undeploy_switch_that_changes_nothing_is_still_reported() {
        let reported = Some(format!("{RETIRED}; please remove the key"));
        for text in [
            format!("{DEPLOY_KEY}=true\n{RETIRED_UNDEPLOY_KEY}=true\n"),
            format!("{DEPLOY_KEY}=false\n{RETIRED_UNDEPLOY_KEY}=false\n"),
        ] {
            let config = file_with("retired-same", "properties", &text);
            assert_eq!(stated(&config).retired, reported, "{text}");
        }
    }

    #[test]
    fn the_retired_throttle_name_in_a_file_hides_the_switch_and_is_reported() {
        let reported = format!(
            "{DEPLOY_KEY} is OFF for this run - its value is hidden by {RETIRED_THROTTLE_KEY}: \
             {NEVER_BOTH} - {RETIRED_THROTTLE_KEY} is renamed {THROTTLE_KEY}"
        );
        for (extension, text) in [
            (
                "properties",
                format!("{DEPLOY_KEY}=true\n{RETIRED_THROTTLE_KEY}=500\n"),
            ),
            (
                "yml",
                format!("{DEPLOY_KEY}: true\n{RETIRED_THROTTLE_KEY}: 500\n"),
            ),
        ] {
            let config = file_with("retired", extension, &text);
            // the line names the switch, the key that hides it, and the name to use
            assert_eq!(hidden(&config, DEPLOY_KEY), Some(reported.clone()));
            assert!(!stated(&config).on, "{extension}");
        }
    }

    #[test]
    fn any_key_under_the_switch_is_reported_by_name() {
        let config = file_with(
            "any",
            "properties",
            &format!("{DEPLOY_KEY}=true\n{DEPLOY_KEY}.confirm=yes\n{DEPLOY_KEY}.audit=on\n"),
        );
        assert_eq!(
            hidden(&config, DEPLOY_KEY),
            Some(format!(
                "{DEPLOY_KEY} is OFF for this run - its value is hidden by {DEPLOY_KEY}.audit, \
                 {DEPLOY_KEY}.confirm: {NEVER_BOTH}"
            ))
        );
        assert!(!stated(&config).on);
    }

    #[test]
    fn the_sibling_keys_leave_the_switch_as_it_is_set() {
        // the throttle and the durable copy are named beside the switch, never under it
        let config = file_with(
            "siblings",
            "properties",
            &format!("{DEPLOY_KEY}=true\n{THROTTLE_KEY}=100\n{STORE_KEY}={REDIS_STORE}\n"),
        );
        assert_eq!(hidden(&config, DEPLOY_KEY), None);
        let read = stated(&config);
        assert!(read.on);
        assert_eq!(read.throttle_ms, 100);
        assert_eq!(read.store_mode, REDIS_STORE);
        for key in [THROTTLE_KEY, STORE_KEY, RETIRED_UNDEPLOY_KEY] {
            assert!(
                !key.starts_with(&format!("{DEPLOY_KEY}.")),
                "{key} lies under the switch"
            );
        }
    }

    #[test]
    fn the_retired_throttle_name_is_still_read_as_a_runtime_argument() {
        // a runtime argument is read by its whole name before the files, so it never hid the switch
        let config = file_with("argument", "properties", &format!("{DEPLOY_KEY}=true\n"));
        let read = Stated::read(&|key| {
            if key == RETIRED_THROTTLE_KEY {
                Some(ConfigValue::Text("250".to_string()))
            } else {
                config.get(key)
            }
        });
        assert!(read.on);
        assert_eq!(read.throttle_ms, 250);
    }

    #[test]
    fn the_new_name_wins_over_the_retired_one() {
        let config = file_with(
            "wins",
            "properties",
            &format!("{DEPLOY_KEY}=true\n{THROTTLE_KEY}=100\n"),
        );
        let read = Stated::read(&|key| {
            if key == RETIRED_THROTTLE_KEY {
                Some(ConfigValue::Text("250".to_string()))
            } else {
                config.get(key)
            }
        });
        assert_eq!(read.throttle_ms, 100);
    }

    #[test]
    fn the_folder_is_the_durable_copy_by_default() {
        let unset = file_with("store-unset", "properties", &format!("{DEPLOY_KEY}=true\n"));
        assert_eq!(stated(&unset).store_mode, FOLDER_STORE);
        let empty = file_with(
            "store-empty",
            "properties",
            &format!("{DEPLOY_KEY}=true\n{STORE_KEY}=\n"),
        );
        assert_eq!(stated(&empty).store_mode, FOLDER_STORE);
        // the folder needs no store, and one that is installed all the same is not a problem
        assert_eq!(store_problem(FOLDER_STORE, false), None);
        assert_eq!(store_problem("Folder", true), None);
    }

    #[test]
    fn the_store_without_its_extension_says_why() {
        assert_eq!(
            store_problem(REDIS_STORE, false),
            Some(format!(
                "{STORE_KEY}=redis needs the mercury-minigraph-deploy-redis crate linked into the \
                 application, which installs the deployment store"
            ))
        );
        // the value is read as an optional service's condition is: without regard to case
        assert_eq!(store_problem("Redis", true), None);
        assert_eq!(store_problem(REDIS_STORE, true), None);
    }

    #[test]
    fn a_store_the_engine_does_not_know_is_named() {
        assert_eq!(
            store_problem("nfs", true),
            Some(format!("{STORE_KEY} is folder or redis, not nfs"))
        );
    }

    #[test]
    fn the_reason_for_off_follows_the_switch() {
        assert_eq!(
            Settings::off().off_reason(),
            format!("hot deployment is off on this engine ({DEPLOY_KEY})")
        );
        assert_eq!(
            Settings::off_because("the folder is read-only".to_string()).off_reason(),
            format!(
                "hot deployment is off on this engine ({DEPLOY_KEY}) - the folder is read-only"
            )
        );
    }
}
