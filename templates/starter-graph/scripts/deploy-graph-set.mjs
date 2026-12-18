#!/usr/bin/env node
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
/**
 * Deploy a graph set to a running MiniGraph engine (RFC-0017), for an engine that has no Playground:
 * the production path, where the authoring UI is off.
 *
 *   node scripts/deploy-graph-set.mjs --engine https://gateway.example.com/engine --file settlement.pack \
 *        --sha256 9f2c... --header "authorization: Bearer $DEPLOY_TOKEN"
 *   node scripts/deploy-graph-set.mjs --engine https://gateway.example.com/engine --folder ./certified
 *   node scripts/deploy-graph-set.mjs --engine https://gateway.example.com/engine --list
 *   node scripts/deploy-graph-set.mjs --engine https://gateway.example.com/engine --sync
 *   node scripts/deploy-graph-set.mjs --file settlement.pack --digest
 *
 * The package is posted as application/octet-stream to POST /api/graph-set/deploy under the engine's
 * base URL (or the gateway's path in front of it); the engine reads it strictly, requires the set to be
 * named after its one main graph, refuses a graph id a manifest or another set owns, gates every graph
 * and registers the set all or none. The answer is printed as the engine gives it, one JSON document.
 *
 * --folder deploys every .pack of a folder, in name order, and tries all of them: the way an engine whose
 * sets are held in a deployment store (RFC-0021) is seeded from the certified packages, since one upload
 * through the gateway writes the store and reaches every instance. --sync is the administrator's command
 * for such an engine: POST /api/graph-set/sync makes every instance equal to the store - each loads what
 * it lacks and removes every hot-deployed set the store holds no record of. Read --list first: the list
 * is what a sync enforces, and against a store that holds nothing a sync removes every hot-deployed set.
 *
 * Flags
 *   --engine <url>     the engine's base URL, or the gateway's path in front of it (the entry's path is appended)
 *   --file <path>      the graph set, <set>.pack
 *   --folder <dir>     a folder of graph sets: every <set>.pack in it is deployed, in name order
 *   --sha256 <hex>     the digest the field's ledger holds, sent as X-Graph-Set-SHA256; the engine refuses other bytes
 *   --header 'n: v'    a transport header, repeatable - a gateway's token, taken from the shell's environment
 *   --digest           print the package's SHA-256 and exit: the ledger step, without an upload
 *   --list             print the deployed sets the engine records and exit
 *   --sync             make every instance equal to the deployment store, print this instance's result and exit
 *
 * Exit codes: 0 on success; 1 on a refusal, with the engine's status and reasons on stderr - for --folder,
 * when any package was refused, after all were tried; 2 on a usage error.
 * No prompt: a script in a pipeline runs unattended. Zero dependencies; Node.js 26 LTS (minimum 22).
 */
import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const DEPLOY_PATH = '/api/graph-set/deploy';
const DEPLOYED_PATH = '/api/graph-set/deployed';
const SYNC_PATH = '/api/graph-set/sync';
const DIGEST_HEADER = 'X-Graph-Set-SHA256';
const PACK_EXTENSION = '.pack';

function usage(message) {
  if (message) console.error(`error: ${message}`);
  console.error('usage: node scripts/deploy-graph-set.mjs --engine <url> --file <set>.pack [--sha256 <hex>]'
    + " [--header 'name: value']... | --engine <url> --folder <dir> | --file <set>.pack --digest"
    + ' | --engine <url> --list | --engine <url> --sync');
  process.exit(2);
}

/** The entry's URL under the base: the base's own path is kept, so a gateway's prefix reaches the engine. */
export function entryUrl(engine, path) {
  return engine.replace(/\/+$/, '') + path;
}

/** Transport headers from repeated --header 'name: value' flags. */
export function headersOf(entries) {
  const headers = {};
  for (const entry of entries ?? []) {
    const colon = entry.indexOf(':');
    if (colon < 1) usage(`--header '${entry}' is not 'name: value'`);
    headers[entry.slice(0, colon).trim()] = entry.slice(colon + 1).trim();
  }
  return headers;
}

export function sha256Hex(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

async function answer(response) {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return { status: response.status, message: text };
  }
}

/**
 * What a refusal means beyond its own words. A 503 has more than one cause: the switch is on and the engine
 * turned hot deployment off for this run, or its deployment store cannot be reached - then nothing changed
 * and the call can be repeated. A 404 without a set's name is an entry that is not served.
 */
export function hintOf(status, reason, path) {
  if (status === 503 && reason.includes(' is off on this engine')) {
    return ' (the switch is on and the engine turned hot deployment off for this run; see the reason above, or its log)';
  }
  if (status === 503 && reason.includes('deployment store')) {
    return ' (nothing changed, here or on another instance; repeat the call when the store is reached again)';
  }
  if (status === 404 && !reason.includes('set ')) {
    return path === SYNC_PATH
      ? ' (the entry is not served - the engine holds its sets in a folder (graph.hot.store), so there is no store'
        + ' to be made equal to; or hot deployment is off (graph.hot.deploy), the engine is older than the entry,'
        + ' or the base URL is wrong)'
      : ' (the entry is not served - hot deployment is off on this engine (graph.hot.deploy),'
        + ' an engine older than hot deployment, or a wrong base URL)';
  }
  return '';
}

/**
 * Print the engine's answer; a refusal goes to stderr with its status and reasons, and the exit code says so.
 * A label names the package when more than one is sent.
 */
async function report(response, path, label = '') {
  const body = await answer(response);
  if (response.ok) {
    console.log(JSON.stringify(body, null, 2));
    return 0;
  }
  const reason = typeof body.message === 'string' ? body.message : JSON.stringify(body);
  console.error(`refused (${response.status})${label}: ${reason}${hintOf(response.status, reason, path)}`);
  return 1;
}

/** The names of a folder's graph sets, in name order - by code unit, so the order is the same on every machine. */
export async function packsOf(folder) {
  const entries = await readdir(folder, { withFileTypes: true });
  return entries
    .filter(entry => (entry.isFile() || entry.isSymbolicLink()) && entry.name.endsWith(PACK_EXTENSION))
    .map(entry => entry.name)
    .sort();
}

function deployRequest(engine, headers, bytes, expected) {
  return fetch(entryUrl(engine, DEPLOY_PATH), {
    method: 'POST',
    headers: {
      ...headers,
      'content-type': 'application/octet-stream',
      accept: 'application/json',
      ...(expected ? { [DIGEST_HEADER]: expected } : {}),
    },
    body: bytes,
  });
}

/** Deploy every package of a folder; a refused or failed one does not stop the rest, and the exit code says so. */
async function deployFolder(engine, headers, folder) {
  const names = await packsOf(folder);
  if (names.length === 0) {
    console.error(`refused before upload: ${folder} holds no ${PACK_EXTENSION} file`);
    return 1;
  }
  let refused = 0;
  for (const name of names) {
    try {
      const bytes = await readFile(join(folder, name));
      refused += await report(await deployRequest(engine, headers, bytes), DEPLOY_PATH, ` ${name}`);
    } catch (err) {
      const cause = err?.cause?.code ? ` (${err.cause.code})` : '';
      console.error(`failed ${name}: ${err.message}${cause}`);
      refused++;
    }
  }
  const deployed = names.length - refused;
  console.error(`${deployed} of ${names.length} deployed from ${folder}${refused > 0 ? `, ${refused} refused` : ''}`);
  return refused > 0 ? 1 : 0;
}

/** The flags; one the script does not know, or a flag without its value, is a usage error and not a failure. */
function readFlags(config) {
  try {
    return parseArgs(config);
  } catch (err) {
    return usage(err.message);
  }
}

async function main() {
  const { values } = readFlags({
    options: {
      engine: { type: 'string' },
      file: { type: 'string' },
      folder: { type: 'string' },
      sha256: { type: 'string' },
      header: { type: 'string', multiple: true },
      digest: { type: 'boolean', default: false },
      list: { type: 'boolean', default: false },
      sync: { type: 'boolean', default: false },
      help: { type: 'boolean', default: false },
    },
    strict: true,
  });
  if (values.help) usage();
  const headers = headersOf(values.header);
  if (values.list) {
    if (!values.engine) usage('--list needs --engine');
    const response = await fetch(entryUrl(values.engine, DEPLOYED_PATH), { headers: { ...headers, accept: 'application/json' } });
    return report(response, DEPLOYED_PATH);
  }
  if (values.sync) {
    if (!values.engine) usage('--sync needs --engine');
    if (values.file || values.folder) usage('--sync sends no package: deploy first, then sync');
    const response = await fetch(entryUrl(values.engine, SYNC_PATH), {
      method: 'POST',
      headers: { ...headers, accept: 'application/json' },
    });
    return report(response, SYNC_PATH);
  }
  if (values.folder) {
    if (values.file) usage('--file names one graph set and --folder a folder of them: give one');
    if (values.sha256 || values.digest) usage("--sha256 and --digest are one package's: use them with --file");
    if (!values.engine) usage('--engine names the engine or the gateway in front of it');
    return deployFolder(values.engine, headers, values.folder);
  }
  if (!values.file) usage('--file names the graph set to deploy, or --folder a folder of them');
  const bytes = await readFile(values.file);
  const digest = sha256Hex(bytes);
  if (values.digest) {
    console.log(digest);
    return 0;
  }
  if (!values.engine) usage('--engine names the engine or the gateway in front of it');
  if (values.sha256 && values.sha256.trim().toLowerCase() !== digest) {
    console.error(`refused before upload: the file's SHA-256 is ${digest}, not ${values.sha256.trim()}`);
    return 1;
  }
  const response = await deployRequest(values.engine, headers, bytes, values.sha256?.trim());
  return report(response, DEPLOY_PATH);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().then(code => process.exit(code), err => {
    const cause = err?.cause?.code ? ` (${err.cause.code})` : '';
    console.error(`failed: ${err.message}${cause}`);
    process.exit(1);
  });
}
