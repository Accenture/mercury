#!/usr/bin/env python3
"""archive-fact — safely MOVE a decayed fact from continuity.md to the archive.

This executes the mechanical half of REVIEW.md step 4 deterministically, so the
move can't be botched. The agent still decides *what* to archive (meaning); this
script performs the *move* safely (mechanics) — the same split as memory-lint.

Why it exists: the read-modify-write `open(f,"w").write(open(f).read()+…)` truncates
the file to empty BEFORE the read runs. That exact antipattern wiped a version.md
stamp and then this repo's archive (50 facts → 6), twice. This helper reads the
whole file into memory FIRST and writes once, so truncation is structurally impossible.

Usage:
    python3 archive-fact.py --id ID [--id ID2 ...] [--reason REASON]
                            [--quarter YYYY-Qn] [--note TEXT] [--root PATH] [--dry-run]

  --reason   "faded" (default) or e.g. "superseded by new-id"
  --quarter  archive file memory/archive/<quarter>.md (default: derived from today UTC)
  --note     INDEX one-liner override (default: derived from the block's first line)
             Either way, a fact that an ADR formalizes keeps that ADR's number in its INDEX line.
  --dry-run  print what would move; change nothing

Exit: 0 = moved (or dry-run ok), 1 = refused (id missing / already archived / unsafe),
2 = could not locate the memory/ layer. Run `memory-lint` afterward to confirm.
"""
import argparse
import datetime
import os
import re
import sys


def find_root(start):
    for cand in (start, os.getcwd(), os.path.dirname(os.path.abspath(__file__))):
        if not cand:
            continue
        d = os.path.abspath(cand)
        while True:
            if os.path.isfile(os.path.join(d, "memory", "continuity.md")):
                return d
            parent = os.path.dirname(d)
            if parent == d:
                break
            d = parent
    return None


def read_text(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def footer_line_index(lines, fid):
    """Index of the single-line footer for fid, or None."""
    pat = re.compile(r"<!--\s*id:\s*" + re.escape(fid) + r"\s*\|")
    for i, ln in enumerate(lines):
        m = pat.search(ln)
        if not m:
            continue
        # a footer shown as an EXAMPLE inside an inline code span (the seeded continuity.md header
        # line) is documentation, not a fact — never the block to move (v4.41.2, mirrors memory-lint)
        end = ln.find("-->", m.end())
        if m.start() > 0 and ln[m.start() - 1] == "`" and end != -1 and ln[end + 3:end + 4] == "`":
            continue
        return i
    return None


def block_span(lines, footer_idx):
    """[top, footer] inclusive: walk back from the footer to the nearest column-0
    list bullet ('- '), which starts the fact/thread block."""
    top = footer_idx
    for i in range(footer_idx, -1, -1):
        if lines[i].startswith("- "):
            top = i
            break
    return top, footer_idx


def derive_note(block_lines):
    first = block_lines[0]
    first = re.sub(r"^- \[[ xX]\]\s*", "", first)  # drop checkbox
    first = re.sub(r"^- \s*", "", first)
    first = first.replace("**", "").strip()
    first = re.sub(r"\s+", " ", first)
    return (first[:90].rstrip() + "…") if len(first) > 90 else first


ADR_LEDGER = os.path.join("docs", "arch-decisions", "ADR.md")
ADR_ARCHIVE = os.path.join("docs", "arch-decisions", "ARCHIVE.md")


def adr_links(root):
    """(links, retired). links: fid -> 'ADR-NNNN', read from the entry comments
    (`<!-- id: adr-NNNN | ... | formalizes: <fid> ... -->`) of the optional ledger and of its
    archive. A fact that an ADR formalizes fades like any other, and the ADR is then the
    authoritative source (v4.42.5) — so its INDEX line must carry the number. A superseded or
    deprecated ADR moves from the ledger to the archive (v4.43.0), and the fact it formalizes
    keeps the number in the same way. retired: the ids whose ADR sits in the archive — that
    decision is no longer in force, so archiving its fact is no handover. Neither file, no
    links; an id named by several entries maps to the newest."""
    best = {}
    for rel, in_force in ((ADR_LEDGER, True), (ADR_ARCHIVE, False)):
        path = os.path.join(root, rel)
        if not os.path.isfile(path):
            continue
        for m in re.finditer(r"<!--\s*id:\s*adr-(\d+)\s*\|(.*?)-->", read_text(path)):
            f = re.search(r"\bformalizes:\s*([a-z0-9-]+)", m.group(2))
            if f and (f.group(1) not in best or int(m.group(1)) > int(best[f.group(1)][0])):
                best[f.group(1)] = (m.group(1), in_force)
    links = {fid: "ADR-" + num for fid, (num, _in_force) in best.items()}
    retired = {fid for fid, (_num, in_force) in best.items() if not in_force}
    return links, retired


def with_adr(note, adr):
    """The INDEX one-liner, guaranteed to carry the number of the ADR that formalizes the fact.
    `adr` comes from the ledger file, so it is compared as text with the ADR numbers the note
    already names: the pattern is fixed, and nothing read from a file is compiled into one (v4.42.6)."""
    if not adr or adr in re.findall(r"\bADR-\d+\b", note, re.ASCII):
        return note
    return f"{note} ({adr})"


def derive_quarter(today):
    return f"{today.year}-Q{(today.month - 1) // 3 + 1}"


def thread_files(mem):
    """fid -> path for memory/open-threads/thread-*.md (v4.39.0). A thread file's single
    footer id is its identity; archiving one moves its block to the quarter file and
    deletes the file (the move preserves everything, including the footer)."""
    out = {}
    tdir = os.path.join(mem, "open-threads")
    if not os.path.isdir(tdir):
        return out
    for name in sorted(os.listdir(tdir)):
        if not name.endswith(".md"):
            continue
        path = os.path.join(tdir, name)
        m = re.search(r"<!--\s*id:\s*([a-z0-9-]+)\s*\|", read_text(path))
        if m:
            out[m.group(1)] = path
    return out


def archive_facts(root, ids, reason, quarter, note, dry_run):
    mem = os.path.join(root, "memory")
    cont_path = os.path.join(mem, "continuity.md")
    cont = read_text(cont_path)
    lines = cont.split("\n")
    threads = thread_files(mem)
    adrs, retired = adr_links(root)

    # Archived-already guard: scan existing archive footers (any *.md but INDEX).
    archived_ids = set()
    arch_dir = os.path.join(mem, "archive")
    if os.path.isdir(arch_dir):
        for name in os.listdir(arch_dir):
            if name.endswith(".md") and not name.upper().startswith("INDEX"):
                for m in re.finditer(r"<!--\s*id:\s*([a-z0-9-]+)\s*\|", read_text(os.path.join(arch_dir, name))):
                    archived_ids.add(m.group(1))

    # Validate ALL ids before touching anything (all-or-nothing). An id lives either in
    # continuity.md or in its own open-threads file — check both surfaces.
    cont_plans = []    # (fid, top, bot) in continuity.md
    thread_plans = []  # (fid, path) — the whole file is the block
    for fid in ids:
        if fid in archived_ids:
            return 1, f"refused: '{fid}' is already in the archive — nothing moved"
        fidx = footer_line_index(lines, fid)
        if fidx is not None:
            top, bot = block_span(lines, fidx)
            cont_plans.append((fid, top, bot))
        elif fid in threads:
            thread_plans.append((fid, threads[fid]))
        else:
            return 1, f"refused: '{fid}' has no footer in continuity.md or memory/open-threads/ — nothing moved"

    # Order continuity removals bottom-up so earlier indices stay valid.
    plans_sorted = sorted(cont_plans, key=lambda p: p[1], reverse=True)

    today = datetime.datetime.now(datetime.timezone.utc).date()
    quarter = quarter or derive_quarter(today)
    arch_path = os.path.join(mem, "archive", f"{quarter}.md")
    index_path = os.path.join(mem, "archive", "INDEX.md")

    moved = []
    archive_chunks = []
    index_chunks = []
    kept = list(lines)
    for fid, top, bot in plans_sorted:
        block = lines[top : bot + 1]
        n = with_adr(note if (note and len(ids) == 1) else derive_note(block), adrs.get(fid))
        moved.append((fid, n))
        archive_chunks.append("\n".join(block))
        index_chunks.append(f"- {fid} — {n} — {reason} — {quarter}.md")
        # remove block + one trailing blank line if present
        end = bot + 1
        if end < len(kept) and kept[end].strip() == "":
            end += 1
        del kept[top:end]

    moved.reverse()
    archive_chunks.reverse()
    index_chunks.reverse()

    removals = []  # thread files deleted after the archive/INDEX writes land
    for fid, path in thread_plans:
        block = [ln for ln in read_text(path).split("\n")]
        while block and not block[-1].strip():
            block.pop()
        n = with_adr(note if (note and len(ids) == 1) else derive_note(block), adrs.get(fid))
        moved.append((fid, n))
        archive_chunks.append("\n".join(block))
        index_chunks.append(f"- {fid} — {n} — {reason} — {quarter}.md")
        removals.append(path)

    heading = (
        f"\n## {today.isoformat()} — archived via archive-fact ({reason})\n\n### Faded facts\n\n"
    )
    archive_block = heading + "\n\n".join(archive_chunks) + "\n"
    index_block = "\n".join(index_chunks) + "\n"
    new_cont = "\n".join(kept)

    if cont_plans and not new_cont.strip():
        return 1, "refused: removing those blocks would empty continuity.md — nothing moved"

    summary = "\n".join(f"  {fid} → {quarter}.md  ({n})" for fid, n in moved)
    handed = [f"  {fid} → {adrs[fid]}" for fid, _ in moved if fid in adrs and fid not in retired]
    if handed:
        summary += "\nADR handover — name each in the review summary:\n" + "\n".join(handed)
    shelved = [f"  {fid} → {adrs[fid]}" for fid, _ in moved if fid in retired]
    if shelved:
        summary += ("\nADR in the archive — number kept, no handover (that decision is no longer in force):\n"
                    + "\n".join(shelved))
    if dry_run:
        return 0, f"DRY-RUN — would move {len(moved)} fact(s):\n{summary}\n(no files changed)"

    # WRITES — append-mode for the archive/INDEX (never truncates); single write for
    # continuity; thread files delete LAST, after their content is safely in the archive.
    with open(arch_path, "a", encoding="utf-8") as f:
        f.write(archive_block)
    with open(index_path, "a", encoding="utf-8") as f:
        f.write(index_block)
    if cont_plans:
        with open(cont_path, "w", encoding="utf-8") as f:  # safe: new_cont already in memory
            f.write(new_cont)
    for path in removals:
        os.remove(path)

    return 0, f"moved {len(moved)} fact(s) to {quarter}.md + INDEX:\n{summary}\nNow run memory-lint to confirm."


def main(argv=None):
    ap = argparse.ArgumentParser(description="Safely move a decayed fact from continuity.md to the archive.")
    ap.add_argument("--id", action="append", dest="ids", required=True, help="fact id (repeatable)")
    ap.add_argument("--reason", default="faded", help='"faded" (default) or "superseded by <id>"')
    ap.add_argument("--quarter", default=None, help="archive quarter file, e.g. 2026-Q2 (default: today)")
    ap.add_argument("--note", default=None, help="INDEX one-liner (single --id only; else derived)")
    ap.add_argument("--root", default=None)
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args(argv)

    root = find_root(args.root or os.getcwd())
    if not root:
        print("archive-fact: could not find memory/continuity.md", file=sys.stderr)
        return 2
    code, msg = archive_facts(root, args.ids, args.reason, args.quarter, args.note, args.dry_run)
    print(("archive-fact: " + msg) if code == 0 else ("archive-fact: " + msg), file=(sys.stdout if code == 0 else sys.stderr))
    return code


if __name__ == "__main__":
    sys.exit(main())
