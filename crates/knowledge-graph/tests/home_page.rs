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

//! The web application's entry page is one page in every environment (Java `GetIndexHtmlTest`):
//! `get.index.html` serves `template/webapp.html` of the bundle as it is, whatever `app.env`
//! says, and writes nothing into it. What differs by environment is what the application tells
//! the page - `get.ui.config`, `GET /api/ui/config` (Java `GetUiConfigTest`): development mode,
//! the Playground on offer and the name of the Minigraph panel, in development mode alone.
//! The bundle that the page loads carries the license notices of the npm packages compiled
//! into it (Java `BundleNoticesTest`).
//!
//! Its own test binary on purpose: it flips the process-wide `app.env` override.

use knowledge_graph::rest::{get_index_html, get_ui_config, ENTRY_PAGE, PANEL_NAME};
use platform_core::{overrides, EventEnvelope};

const REBUILD: &str = "run npm run release:rust in the Java repository's webapp";

fn resources() {
    platform_core::resources::append_resource_root(concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/resources"
    ));
}

async fn home_page() -> String {
    let page = get_index_html(EventEnvelope::new())
        .await
        .expect("home page");
    assert_eq!(
        page.headers().get("Content-Type").map(String::as_str),
        Some("text/html; charset=utf-8")
    );
    page.body().as_str().expect("html text").to_string()
}

async fn ui_config() -> serde_json::Value {
    let answer = get_ui_config(EventEnvelope::new())
        .await
        .expect("ui config");
    serde_json::to_value(answer.body()).expect("json")
}

fn deployed_page() -> String {
    std::fs::read_to_string(concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/resources/template/webapp.html"
    ))
    .unwrap_or_else(|_| panic!("no entry page - {REBUILD}"))
}

/// The assets that the entry page names in a `src` or an `href`.
fn assets_of(page: &str) -> Vec<String> {
    let mut assets = Vec::new();
    for marker in ["src=\"", "href=\""] {
        for part in page.split(marker).skip(1) {
            if let Some(asset) = part.split('"').next() {
                if asset.starts_with("/assets/") {
                    assets.push(asset.to_string());
                }
            }
        }
    }
    assets
}

#[tokio::test]
async fn one_page_in_every_environment_and_the_application_says_what_it_is() {
    resources();
    let deployed = deployed_page();
    for env in ["dev", "prod"] {
        overrides::set("app.env", env);
        assert_eq!(home_page().await, deployed, "app.env={env}");
    }
    // a panel name changes nothing in the page: the engine writes nothing into it
    overrides::set(PANEL_NAME, "  My Awesome Dev Dashboard ");
    assert_eq!(home_page().await, deployed);
    overrides::clear(PANEL_NAME);
    overrides::clear("app.env");
    assert_eq!(home_page().await, deployed, "no app.env");

    // What differs by environment is what the application tells the page. One test for both
    // halves: each flips the process-wide app.env override, so they must not run side by side.
    overrides::set("application.name", "my-app");
    // dev: development mode, the Playground on offer
    overrides::set("app.env", "dev");
    let config = ui_config().await;
    assert_eq!(config["dev"], true);
    assert_eq!(config["name"], "my-app");
    assert_eq!(config["panel_name"], "");
    assert_eq!(config["modules"], serde_json::json!(["playground"]));
    // playground.panel.name renames the Minigraph panel, in development mode alone
    overrides::set(PANEL_NAME, "  My Awesome Dev Dashboard ");
    assert_eq!(ui_config().await["panel_name"], "My Awesome Dev Dashboard");
    // any other environment, or none: no development mode, nothing on offer, no panel name
    overrides::set("app.env", "prod");
    let config = ui_config().await;
    assert_eq!(config["dev"], false);
    assert_eq!(config["name"], "my-app");
    assert_eq!(config["panel_name"], "");
    assert_eq!(config["modules"], serde_json::json!([]));
    overrides::clear("app.env");
    let config = ui_config().await;
    assert_eq!(config["dev"], false);
    assert_eq!(config["modules"], serde_json::json!([]));
    overrides::clear(PANEL_NAME);
    overrides::clear("application.name");
}

#[test]
fn the_entry_page_is_the_shell_and_carries_no_panel_name_tag() {
    let page = deployed_page();
    assert!(
        page.contains(r#"<div id="root"></div>"#),
        "the entry page has no root element - {REBUILD}"
    );
    assert!(
        page.contains(r#"<script type="module" crossorigin src="/assets/index-"#),
        "the entry page loads no entry chunk - {REBUILD}"
    );
    // the panel name comes from GET /api/ui/config
    assert!(
        !page.contains("playground-panel-name"),
        "the entry page still has a panel-name tag - {REBUILD}"
    );
}

#[test]
fn every_asset_of_the_entry_page_is_in_the_bundle_and_none_is_the_playgrounds() {
    resources();
    let assets = assets_of(&deployed_page());
    assert!(
        !assets.is_empty(),
        "the entry page names no asset - {REBUILD}"
    );
    for asset in &assets {
        assert!(
            platform_core::resources::resolve_classpath(&format!("/public{asset}")).is_some(),
            "{asset} is not in the bundle - {REBUILD}"
        );
        // The Playground is a chunk of its own that the shell loads in development mode. A
        // page outside development must fetch neither that chunk nor the libraries that only
        // the Playground uses.
        for playground_only in [
            "playground-",
            "vendor-xyflow-",
            "vendor-markdown-",
            "vendor-json-view-",
            "vendor-panels-",
        ] {
            assert!(
                !asset.starts_with(&format!("/assets/{playground_only}")),
                "the entry page loads {asset}, which belongs to the Playground"
            );
        }
    }
    assert!(assets
        .iter()
        .any(|a| a.starts_with("/assets/vendor-react-")));
    assert!(assets
        .iter()
        .any(|a| a.starts_with("/assets/vendor-router-")));
}

#[test]
fn the_entry_page_is_outside_the_static_folder_and_the_old_pages_are_gone() {
    resources();
    // the entry page is reachable only through get.index.html, under a name of its own ...
    assert!(ENTRY_PAGE.starts_with("/template/"));
    assert!(platform_core::resources::resolve_classpath(ENTRY_PAGE).is_some());
    // ... the crate carries no static index page, so an application that neither routes
    // get.index.html nor has a public/index.html of its own has no page at "/" ...
    let crate_resources = std::path::Path::new(concat!(env!("CARGO_MANIFEST_DIR"), "/resources"));
    assert!(!crate_resources.join("public/index.html").exists());
    assert!(platform_core::resources::resolve_classpath("/public/index.html").is_none());
    // ... and the two pages of the old choice and the legacy consoles are gone
    for page in [
        "index.html",
        "playground.html",
        "ws-graph.html",
        "ws-json.html",
    ] {
        assert!(
            !crate_resources.join("template").join(page).exists(),
            "template/{page} is still in the crate"
        );
    }
}

#[test]
fn the_bundle_ships_its_license_notices() {
    resources();
    // The notices of the npm packages compiled into the chunks travel beside them. The Java
    // repository, where the bundle is built and its source maps are tracked, checks that every
    // package has its entry (`BundleNoticesTest`); here the file that build wrote must be present.
    let notices =
        platform_core::resources::resolve_classpath("/public/assets/THIRD-PARTY-LICENSES.md")
            .and_then(|p| std::fs::read_to_string(p).ok())
            .expect("no THIRD-PARTY-LICENSES.md beside the bundle - run npm run release:rust");
    let entries: Vec<&str> = notices
        .lines()
        .filter(|line| line.starts_with("## "))
        .collect();
    // the Playground is a React application drawn with React Flow
    for package in ["react", "react-dom", "@xyflow/react"] {
        let heading = format!("## {package} - ");
        assert!(
            entries.iter().any(|entry| entry.starts_with(&heading)),
            "no notice for {package} among {} entries",
            entries.len()
        );
    }
}
