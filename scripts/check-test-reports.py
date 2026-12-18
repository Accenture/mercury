#!/usr/bin/env python3
"""Coverage check for the Test Reports page (docs/test-reports.md).

The reports under docs/test-reports/ are no entries of the site's navigation:
the Test Reports page lists them, each under a heading of its own, and is the
one way to a report on the site. A report that the page does not link to
cannot be reached there.

Checks (deterministic, stdlib only):
  1. every docs/test-reports/*.md is linked from docs/test-reports.md;
  2. every report that the page links to exists.

Exit 0 = clean; exit 1 = a report without an entry, or an entry without a
report (with details). Run from anywhere:
    python3 scripts/check-test-reports.py [--root PATH]
"""
import argparse
import re
import sys
from pathlib import Path

PAGE_REL = "docs/test-reports.md"
REPORTS_REL = "docs/test-reports"
REPORT_LINK = re.compile(r"\]\(test-reports/([^)#\s]+\.md)\)")


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=str(Path(__file__).resolve().parent.parent),
                    help="repo root (default: parent of scripts/)")
    root = Path(ap.parse_args().root)
    page = root / PAGE_REL
    reports = root / REPORTS_REL
    if not page.exists():
        print(f"{PAGE_REL} not found under {root}")
        return 1

    linked = set(REPORT_LINK.findall(page.read_text(encoding="utf-8")))
    present = {p.name for p in reports.glob("*.md")}
    errors = [f"[reports] not linked from {PAGE_REL}: {REPORTS_REL}/{name}"
              for name in sorted(present - linked)]
    errors += [f"[reports] {PAGE_REL} links a report that does not exist: {REPORTS_REL}/{name}"
               for name in sorted(linked - present)]

    if errors:
        print("Test Reports page - the page and the reports differ:\n")
        for e in errors:
            print("  - " + e)
        print(f"\n{len(errors)} issue(s).")
        return 1
    print(f"Test Reports page: OK ({len(present)} reports, each with an entry).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
