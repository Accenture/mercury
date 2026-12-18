"""MkDocs hook: a test report keeps its place in the site's navigation.

The reports under docs/test-reports/ are listed on one page, Test Reports
(docs/test-reports.md), and are not entries of the navigation themselves.
MkDocs builds a page that is outside the navigation with no active tab and an
empty left panel, so a reader who opened a report from the Test Reports page
would have no way back but the browser's.

While a report is rendered, this hook marks the Test Reports entry as the
active one. The report then shows the tab and the left panel of the Test
Reports page, with that entry highlighted, and the entry is a link back to
the list. The mark is taken off again before the next page is rendered.

Registered in mkdocs.yml under `hooks:`. It needs nothing but MkDocs itself.
"""

REPORTS_FOLDER = "test-reports/"
REPORTS_PAGE = "test-reports.md"

_reports_page = None


def on_nav(nav, config, files):
    """Remember the navigation entry of the Test Reports page."""
    global _reports_page
    _reports_page = next(
        (page for page in nav.pages if page.file.src_uri == REPORTS_PAGE), None
    )
    return nav


def _is_report(page):
    return page.file.src_uri.startswith(REPORTS_FOLDER)


def on_page_context(context, page, config, nav):
    """Before a report is rendered: the Test Reports entry is the active one."""
    if _reports_page is not None and _is_report(page):
        _reports_page.active = True
    return context


def on_post_page(output, page, config):
    """After a report is rendered: no entry is left marked."""
    if _reports_page is not None and _is_report(page):
        _reports_page.active = False
    return output
