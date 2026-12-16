#!/usr/bin/env python3
"""Weekly health report for the published docs site. Standard library only.

  sitemap   fetch every URL in sitemap.xml and report non-200 answers, redirects,
            canonicals that point elsewhere, noindex, and missing or duplicate
            titles and descriptions
  history   replay every page path that ever existed in git history, plus the
            /latest and unversioned forms, and report the ones that end on a 404

Writes a Markdown report to --out (default: docs-health-report.md) and prints a
one-line summary. Exit code is always 0 unless --fail-on-problems is given.

  python3 .github/scripts/docs-health-report.py --limit 40      # quick local run
  python3 .github/scripts/docs-health-report.py                  # full run
"""
import argparse
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
UA = "docs-health-report/1.0"


class NoFollow(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.title = ""
        self.canonical = None
        self.description = None
        self.robots = ""
        self._in_title = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title":
            self._in_title = True
        elif tag == "link" and a.get("rel") == "canonical":
            self.canonical = a.get("href")
        elif tag == "meta":
            n = (a.get("name") or "").lower()
            if n == "description":
                self.description = a.get("content")
            elif n == "robots":
                self.robots = (a.get("content") or "").lower()

    def handle_endtag(self, tag):
        if tag == "title":
            self._in_title = False

    def handle_data(self, data):
        if self._in_title:
            self.title += data


def request(url, method="GET", follow=False, timeout=30, attempts=3):
    """Return (status, headers, body). Does not raise on HTTP errors.

    A network error or timeout (status 0) is retried, so one slow handshake does not
    show up in the report as a broken page.
    """
    for i in range(attempts):
        result = _request_once(url, method, follow, timeout)
        if result[0] != 0 or i == attempts - 1:
            return result
        time.sleep(2 * (i + 1))


def _request_once(url, method, follow, timeout):
    opener = urllib.request.build_opener() if follow else urllib.request.build_opener(NoFollow)
    req = urllib.request.Request(url, method=method, headers={"User-Agent": UA})
    try:
        with opener.open(req, timeout=timeout) as r:
            body = r.read(400_000).decode("utf-8", "replace") if method == "GET" else ""
            return r.status, dict(r.headers), body
    except urllib.error.HTTPError as e:
        return e.code, dict(e.headers or {}), ""
    except Exception as e:  # network error, timeout
        return 0, {"error": str(e)}, ""


def final_status(url, max_hops=6):
    """Follow redirects manually; return (final_status, hops)."""
    for hops in range(max_hops + 1):
        st, h, _ = request(url, "HEAD")
        if st in (301, 302, 307, 308) and h.get("Location"):
            url = urllib.request.urljoin(url, h["Location"])
            continue
        return st, hops
    return -1, max_hops


def sitemap_urls(base):
    local = ROOT / "sitemap.xml"
    text = local.read_text() if local.exists() else request(f"{base}/sitemap.xml", follow=True)[2]
    return [e.text.strip() for e in ET.fromstring(text).iter() if e.tag.endswith("loc")]


def audit_page(url):
    st, h, body = request(url)
    row = {"url": url, "status": st}
    if st != 200:
        row["location"] = h.get("Location") or h.get("location") or h.get("error", "")
        return row
    p = Head()
    p.feed(body)
    row.update(
        title=p.title.strip(),
        description=(p.description or "").strip(),
        canonical=p.canonical,
        noindex="noindex" in p.robots or "noindex" in (h.get("X-Robots-Tag") or h.get("x-robots-tag") or "").lower(),
    )
    return row


VERSION_DIR = re.compile(r"^v\d+\.\d+\.x(?:-SNAPSHOT)?$")
VERSION_ROUTE = re.compile(r"^/(v\d+\.\d+\.x(?:-SNAPSHOT)?)(/.*)?$")


def live_versions():
    """Version folders in the working tree. Empty for a repo without versioned docs."""
    return sorted(d.name for d in ROOT.iterdir() if d.is_dir() and VERSION_DIR.match(d.name))


def history_routes(versions):
    """Every page path that ever existed in git history.

    Versioned repo: only pages from version folders that still exist, so history of
    long-deleted versions (they redirect as a whole) does not drown real findings.
    Unversioned repo: every page path outside the asset and snippet folders.
    """
    out = subprocess.run(
        ["git", "log", "--all", "--no-renames", "--name-only", "--format=", "--", "*.mdx", "*.md"],
        cwd=ROOT, capture_output=True, text=True,
    ).stdout
    skip = ("snippets/", "public/", "images/", "node_modules/", "tools/", "shared/", "docs-om/", "mintlify-docs/", ".")
    routes = set()
    for line in out.splitlines():
        if not re.search(r"\.mdx?$", line):
            continue
        if versions:
            if line.split("/")[0] not in versions:
                continue
        elif line.startswith(skip) or ("/" not in line and line.split(".")[0].isupper()):
            continue
        r = "/" + re.sub(r"\.mdx?$", "", line)
        r = r[:-6] if r.endswith("/index") else r
        if r not in ("", "/index"):
            routes.add(r)
    return routes


def variants(route, has_latest):
    """The route itself, plus its /latest and unversioned forms when the site has /latest."""
    yield route
    m = VERSION_ROUTE.match(route)
    # Pages that only exist in a pre-release folder have no /latest form yet.
    if has_latest and m and m.group(2) and "SNAPSHOT" not in m.group(1):
        yield "/latest" + m.group(2)
        yield m.group(2)


def version_of(url):
    m = re.search(r"/(v\d+\.\d+\.x(?:-SNAPSHOT)?)(?:/|$)", url)
    return m.group(1) if m else ""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default=os.environ.get("DOCS_BASE_URL", "https://docs.open-metadata.org"),
                    help="site root (env DOCS_BASE_URL); docs-collate uses https://docs.getcollate.io")
    ap.add_argument("--out", default="docs-health-report.md")
    ap.add_argument("--limit", type=int, default=0, help="only check the first N URLs of each list")
    ap.add_argument("--workers", type=int, default=8)
    ap.add_argument("--slack-out", default="", help="also write the Slack message payload (JSON, Block Kit) to this file")
    ap.add_argument("--extra-md", default="", help="Markdown file to append to the report (the Search Console section)")
    ap.add_argument("--gsc-summary", default="", help="JSON summary written by gsc-index-report.py; adds its findings to the Slack counts")
    ap.add_argument("--skip-history", action="store_true")
    ap.add_argument("--fail-on-problems", action="store_true")
    a = ap.parse_args()
    base = a.base.rstrip("/")
    # Versioned sites (docs-om) redirect /latest to the current version; unversioned
    # ones (docs-collate) have neither, and the version-specific checks are skipped.
    docs = json.loads((ROOT / "docs.json").read_text())
    versions = live_versions()
    has_latest = any(r["source"] == "/latest/:slug*" for r in docs.get("redirects", []))

    urls = sitemap_urls(base)
    if a.limit:
        urls = urls[: a.limit]
    with ThreadPoolExecutor(a.workers) as ex:
        rows = list(ex.map(audit_page, urls))

    problems = defaultdict(list)
    titles, descs = defaultdict(list), defaultdict(list)
    for r in rows:
        u = r["url"]
        if r["status"] != 200:
            problems["Sitemap URL does not answer 200"].append(f"{u} → {r['status']} {r.get('location', '')}")
            continue
        if r["noindex"]:
            problems["Sitemap URL is noindex"].append(u)
        if r["canonical"] and r["canonical"].rstrip("/") != u.rstrip("/"):
            problems["Canonical differs from the sitemap URL"].append(f"{u} → {r['canonical']}")
        if not r["title"]:
            problems["Missing title"].append(u)
        else:
            titles[r["title"]].append(u)
        if not r["description"]:
            problems["Missing description"].append(u)
        else:
            descs[r["description"]].append(u)
    for kind, d in (("title", titles), ("description", descs)):
        for text, us in d.items():
            # The same page in two versions legitimately shares its title and description.
            by_version = defaultdict(list)
            for u in us:
                by_version[version_of(u)].append(u)
            us = next((v for v in by_version.values() if len(v) > 1), [])
            if us:
                problems[f"Duplicate {kind}"].append(f"{text[:80]!r}: " + ", ".join(us[:4]))

    replayed = 0
    if not a.skip_history:
        routes = sorted(history_routes(versions))
        if a.limit:
            routes = routes[: a.limit]
        paths = sorted({v for r in routes for v in variants(r, has_latest)})
        replayed = len(paths)
        with ThreadPoolExecutor(a.workers) as ex:
            results = list(ex.map(lambda p: (p, *final_status(base + p)), paths))
        for p, st, hops in results:
            if st != 200:
                problems["Historic path ends on an error"].append(f"{p} → {st}")
            elif hops > 1:
                problems["Historic path takes more than one redirect"].append(f"{p} ({hops} hops)")

    lines = [f"# Docs health report — {base}", "", f"- Sitemap URLs checked: {len(rows)}", f"- Historic paths replayed: {replayed}", ""]
    if not problems:
        lines.append("No problems found.")
    for k, v in sorted(problems.items()):
        lines += [f"## {k} ({len(v)})", ""] + [f"- {x}" for x in v[:50]]
        if len(v) > 50:
            lines.append(f"- … and {len(v) - 50} more")
        lines.append("")
    # Search Console results (optional). An unreadable or missing summary file means
    # the step was not run, so nothing is added.
    gsc = None
    if a.gsc_summary and Path(a.gsc_summary).exists():
        try:
            gsc = json.loads(Path(a.gsc_summary).read_text())
        except ValueError:
            gsc = {"unavailable": "summary file unreadable"}
    # The Search Console step is configured but left no summary: it was killed or never ran.
    if gsc is None and os.environ.get("GSC_CONFIGURED") == "true":
        gsc = {"unavailable": "the Search Console step did not finish"}
    if a.extra_md and Path(a.extra_md).exists():
        lines += Path(a.extra_md).read_text().splitlines()
    elif gsc and gsc.get("unavailable"):
        lines += ["", "## Search Console index status", "", f"**Search Console could not be checked:** {gsc['unavailable']}"]
    Path(a.out).write_text("\n".join(lines) + "\n")
    total = sum(len(v) for v in problems.values())
    if a.slack_out:
        # Same layout as the CI updater posts in #docs-linkchecker. Errors are
        # pages that fail or drop out of search; warnings are quality issues.
        error_kinds = {
            "Sitemap URL does not answer 200",
            "Sitemap URL is noindex",
            "Canonical differs from the sitemap URL",
            "Historic path ends on an error",
        }
        errors = sum(len(v) for k, v in problems.items() if k in error_kinds)
        warnings = total - errors
        gsc_rows = []
        if gsc is not None:
            # Pages Google skips, and a check that could not run, are what this report
            # exists to catch, so they count as errors. Impression drops are warnings.
            if gsc.get("unavailable"):
                errors += 1
                gsc_rows = [("Search Console check", "Could not run")]
            else:
                errors += gsc.get("not_indexed", 0) + gsc.get("failed", 0)
                warnings += gsc.get("impression_drops", 0)
                if gsc.get("analytics_failed"):
                    errors += 1
                gsc_rows = [("Search analytics", "Could not run" if gsc.get("analytics_failed") else "OK"),
                            ("Not indexed by Google", gsc.get("not_indexed", 0)),
                            ("Search Console inspections failed", gsc.get("failed", 0)),
                            ("Pages with impressions down 50%+", gsc.get("impression_drops", 0))]
        run_url = os.environ.get("RUN_URL", "")
        actor = os.environ.get("GITHUB_ACTOR", "scheduled run")
        status = "Success" if not errors else "Errors found"

        def cell(text, bold=False):
            el = {"type": "text", "text": str(text)}
            if bold:
                el["style"] = {"bold": True}
            return {"type": "rich_text", "elements": [{"type": "rich_text_section", "elements": [el]}]}

        data = [("Sitemap URLs checked", len(rows)), ("Historic paths replayed", replayed)] + gsc_rows + [
                ("Warnings", warnings), ("Errors", errors)]
        payload = {
            "text": f"Docs health report: {status}",
            "blocks": [
                {"type": "section", "text": {"type": "mrkdwn", "text": (
                    f"Docs health report: *{status}*\n"
                    f" Please check the <{run_url}|Build URL> for the full report.\n\n"
                    f"Run by: `{actor}`")}},
                {"type": "table", "column_settings": [{"align": "left"}, {"align": "right"}],
                 "rows": [[cell("Metric", True), cell("Count", True)]]
                         + [[cell(k), cell(v)] for k, v in data]},
            ],
        }
        Path(a.slack_out).write_text(json.dumps(payload, indent=2) + "\n")
    print(f"{len(rows)} URLs, {replayed} historic paths, {total} problem(s) → {a.out}")
    sys.exit(1 if (a.fail_on_problems and total) else 0)


if __name__ == "__main__":
    main()
