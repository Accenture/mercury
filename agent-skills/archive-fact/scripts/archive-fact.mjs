#!/usr/bin/env node
// archive-fact.mjs — safely MOVE a decayed fact from continuity.md to the archive.
//
// Node port of archive-fact.py, kept at output parity (shared test fixtures are the
// cross-runtime contract). Executes the mechanical half of REVIEW.md step 4: the agent
// decides *what* to archive (meaning); this performs the *move* safely (mechanics).
//
// Why: `open(f,"w").write(open(f).read()+…)` truncates before the read and wiped this
// repo's archive once already. This reads the whole file into memory FIRST and writes
// once, so truncation is structurally impossible.
//
// Usage: node archive-fact.mjs --id ID [--id ID2 ...] [--reason REASON]
//                              [--quarter YYYY-Qn] [--note TEXT] [--root PATH] [--dry-run]
//        A fact that an ADR formalizes keeps that ADR's number in its INDEX line (derived or --note).
// Exit:  0 = moved (or dry-run ok), 1 = refused, 2 = could not locate memory/.
//        Run `memory-lint` afterward to confirm.

import { readFileSync, writeFileSync, appendFileSync, existsSync, statSync, readdirSync, unlinkSync } from "node:fs";
import { resolve, dirname, join, basename } from "node:path";
import { fileURLToPath } from "node:url";

export function find_root(start) {
  const here = dirname(fileURLToPath(import.meta.url));
  for (const cand of [start, process.cwd(), here]) {
    if (!cand) continue;
    let d = resolve(cand);
    while (true) {
      const f = join(d, "memory", "continuity.md");
      if (existsSync(f) && statSync(f).isFile()) return d;
      const parent = dirname(d);
      if (parent === d) break;
      d = parent;
    }
  }
  return null;
}

function read_text(path) {
  return readFileSync(path, "utf-8");
}

function footer_line_index(lines, fid) {
  const esc = fid.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pat = new RegExp(`<!--\\s*id:\\s*${esc}\\s*\\|`);
  for (let i = 0; i < lines.length; i++) {
    const m = pat.exec(lines[i]);
    if (!m) continue;
    // a footer shown as an EXAMPLE inside an inline code span (the seeded continuity.md header line)
    // is documentation, not a fact — never the block to move (v4.41.2, mirrors memory-lint)
    const end = lines[i].indexOf("-->", m.index + m[0].length);
    if (m.index > 0 && lines[i][m.index - 1] === "`" && end !== -1 && lines[i][end + 3] === "`") continue;
    return i;
  }
  return null;
}

function block_top(lines, footer_idx) {
  // walk back from the footer to the nearest column-0 list bullet ('- ')
  for (let i = footer_idx; i >= 0; i--) if (lines[i].startsWith("- ")) return i;
  return footer_idx;
}

function derive_note(block_lines) {
  let first = block_lines[0];
  first = first.replace(/^- \[[ xX]\]\s*/, "");
  first = first.replace(/^- \s*/, "");
  first = first.replaceAll("**", "").trim();
  first = first.replace(/\s+/g, " ");
  return first.length > 90 ? first.slice(0, 90).replace(/\s+$/, "") + "…" : first;
}

const ADR_LEDGER = join("docs", "arch-decisions", "ADR.md");
const ADR_ARCHIVE = join("docs", "arch-decisions", "ARCHIVE.md");

function adr_links(root) {
  // { links, retired }. links: fid -> 'ADR-NNNN', read from the entry comments
  // (`<!-- id: adr-NNNN | ... | formalizes: <fid> ... -->`) of the optional ledger and of its
  // archive. A fact that an ADR formalizes fades like any other, and the ADR is then the
  // authoritative source (v4.42.5) — so its INDEX line must carry the number. A superseded or
  // deprecated ADR moves from the ledger to the archive (v4.43.0), and the fact it formalizes
  // keeps the number in the same way. retired: the ids whose ADR sits in the archive — that
  // decision is no longer in force, so archiving its fact is no handover. Neither file, no
  // links; an id named by several entries maps to the newest.
  const best = new Map();
  for (const [rel, in_force] of [[ADR_LEDGER, true], [ADR_ARCHIVE, false]]) {
    const path = join(root, rel);
    if (!existsSync(path) || !statSync(path).isFile()) continue;
    for (const m of read_text(path).matchAll(/<!--\s*id:\s*adr-(\d+)\s*\|(.*?)-->/g)) {
      const f = m[2].match(/\bformalizes:\s*([a-z0-9-]+)/);
      if (f && (!best.has(f[1]) || parseInt(m[1], 10) > parseInt(best.get(f[1])[0], 10))) best.set(f[1], [m[1], in_force]);
    }
  }
  const links = new Map();
  const retired = new Set();
  for (const [fid, [num, in_force]] of best) {
    links.set(fid, "ADR-" + num);
    if (!in_force) retired.add(fid);
  }
  return { links, retired };
}

export function with_adr(note, adr) {
  // The INDEX one-liner, guaranteed to carry the number of the ADR that formalizes the fact.
  // `adr` comes from the ledger file, so it is compared as text with the ADR numbers the note
  // already names: the pattern is fixed, and nothing read from a file is compiled into one (v4.42.6).
  if (!adr || (note.match(/\bADR-\d+\b/g) || []).includes(adr)) return note;
  return `${note} (${adr})`;
}

function derive_quarter(y, mo) {
  return `${y}-Q${Math.floor((mo - 1) / 3) + 1}`;
}

function thread_files(mem) {
  // fid -> path for memory/open-threads/thread-*.md (v4.39.0). A thread file's single
  // footer id is its identity; archiving one moves its block to the quarter file and
  // deletes the file (the move preserves everything, including the footer).
  const out = new Map();
  const tdir = join(mem, "open-threads");
  if (!existsSync(tdir)) return out;
  for (const name of readdirSync(tdir).sort()) {
    if (!name.endsWith(".md")) continue;
    const path = join(tdir, name);
    const m = read_text(path).match(/<!--\s*id:\s*([a-z0-9-]+)\s*\|/);
    if (m) out.set(m[1], path);
  }
  return out;
}

export function archive_facts(root, ids, reason, quarter, note, dry_run) {
  const mem = join(root, "memory");
  const cont_path = join(mem, "continuity.md");
  const lines = read_text(cont_path).split("\n");
  const threads = thread_files(mem);
  const { links: adrs, retired } = adr_links(root);

  const archived_ids = new Set();
  const arch_dir = join(mem, "archive");
  if (existsSync(arch_dir)) {
    for (const name of readdirSync(arch_dir)) {
      if (name.endsWith(".md") && !name.toUpperCase().startsWith("INDEX")) {
        for (const m of read_text(join(arch_dir, name)).matchAll(/<!--\s*id:\s*([a-z0-9-]+)\s*\|/g)) {
          archived_ids.add(m[1]);
        }
      }
    }
  }

  // An id lives either in continuity.md or in its own open-threads file — check both.
  const cont_plans = [];   // [fid, top, bot] in continuity.md
  const thread_plans = []; // [fid, path] — the whole file is the block
  for (const fid of ids) {
    if (archived_ids.has(fid)) return { code: 1, msg: `refused: '${fid}' is already in the archive — nothing moved` };
    const fidx = footer_line_index(lines, fid);
    if (fidx !== null) cont_plans.push([fid, block_top(lines, fidx), fidx]);
    else if (threads.has(fid)) thread_plans.push([fid, threads.get(fid)]);
    else return { code: 1, msg: `refused: '${fid}' has no footer in continuity.md or memory/open-threads/ — nothing moved` };
  }

  const plans_sorted = [...cont_plans].sort((a, b) => b[1] - a[1]); // bottom-up removal

  const now = new Date();
  quarter = quarter || derive_quarter(now.getUTCFullYear(), now.getUTCMonth() + 1);
  const isoDate = now.toISOString().slice(0, 10);
  const arch_path = join(mem, "archive", `${quarter}.md`);
  const index_path = join(mem, "archive", "INDEX.md");

  const moved = [];
  const archive_chunks = [];
  const index_chunks = [];
  const kept = [...lines];
  for (const [fid, top, bot] of plans_sorted) {
    const block = lines.slice(top, bot + 1);
    const n = with_adr(note && ids.length === 1 ? note : derive_note(block), adrs.get(fid));
    moved.push([fid, n]);
    archive_chunks.push(block.join("\n"));
    index_chunks.push(`- ${fid} — ${n} — ${reason} — ${quarter}.md`);
    let end = bot + 1;
    if (end < kept.length && kept[end].trim() === "") end += 1;
    kept.splice(top, end - top);
  }
  moved.reverse();
  archive_chunks.reverse();
  index_chunks.reverse();

  const removals = []; // thread files deleted after the archive/INDEX writes land
  for (const [fid, path] of thread_plans) {
    const block = read_text(path).split("\n");
    while (block.length && block[block.length - 1].trim() === "") block.pop();
    const n = with_adr(note && ids.length === 1 ? note : derive_note(block), adrs.get(fid));
    moved.push([fid, n]);
    archive_chunks.push(block.join("\n"));
    index_chunks.push(`- ${fid} — ${n} — ${reason} — ${quarter}.md`);
    removals.push(path);
  }

  const heading = `\n## ${isoDate} — archived via archive-fact (${reason})\n\n### Faded facts\n\n`;
  const archive_block = heading + archive_chunks.join("\n\n") + "\n";
  const index_block = index_chunks.join("\n") + "\n";
  const new_cont = kept.join("\n");

  if (cont_plans.length && new_cont.trim() === "") return { code: 1, msg: "refused: removing those blocks would empty continuity.md — nothing moved" };

  let summary = moved.map(([fid, n]) => `  ${fid} → ${quarter}.md  (${n})`).join("\n");
  const handed = moved.filter(([fid]) => adrs.has(fid) && !retired.has(fid)).map(([fid]) => `  ${fid} → ${adrs.get(fid)}`);
  if (handed.length) summary += "\nADR handover — name each in the review summary:\n" + handed.join("\n");
  const shelved = moved.filter(([fid]) => retired.has(fid)).map(([fid]) => `  ${fid} → ${adrs.get(fid)}`);
  if (shelved.length) summary += "\nADR in the archive — number kept, no handover (that decision is no longer in force):\n" + shelved.join("\n");
  if (dry_run) return { code: 0, msg: `DRY-RUN — would move ${moved.length} fact(s):\n${summary}\n(no files changed)` };

  // Thread files delete LAST, after their content is safely in the archive.
  appendFileSync(arch_path, archive_block, "utf-8");
  appendFileSync(index_path, index_block, "utf-8");
  if (cont_plans.length) {
    writeFileSync(cont_path, new_cont, "utf-8"); // safe: new_cont already in memory
  }
  for (const path of removals) unlinkSync(path);

  return { code: 0, msg: `moved ${moved.length} fact(s) to ${quarter}.md + INDEX:\n${summary}\nNow run memory-lint to confirm.` };
}

function parse_args(argv) {
  const out = { ids: [], reason: "faded", quarter: null, note: null, root: null, dry_run: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--id") out.ids.push(argv[++i]);
    else if (a === "--reason") out.reason = argv[++i];
    else if (a === "--quarter") out.quarter = argv[++i];
    else if (a === "--note") out.note = argv[++i];
    else if (a === "--root") out.root = argv[++i];
    else if (a === "--dry-run") out.dry_run = true;
  }
  return out;
}

export function main(argv) {
  const args = parse_args(argv ?? process.argv.slice(2));
  if (args.ids.length === 0) {
    console.error("archive-fact: --id is required");
    return 2;
  }
  const root = find_root(args.root || process.cwd());
  if (!root) {
    console.error("archive-fact: could not find memory/continuity.md");
    return 2;
  }
  const { code, msg } = archive_facts(root, args.ids, args.reason, args.quarter, args.note, args.dry_run);
  const line = "archive-fact: " + msg;
  if (code === 0) console.log(line);
  else console.error(line);
  return code;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(main());
}
