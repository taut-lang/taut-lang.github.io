#!/usr/bin/env python3
"""CI and local verification script for the Taut-Lang Ecosystem Portal (site/).

Checks:
  1. Valid JS syntax (`node --check`) for every `.js` file in `site/`.
  2. Valid `site/metrics.schema.json` JSON Schema with strict D-53 required layers.
  3. All 9 legacy Taut redirect pages (`site/<slug>/index.html`) and `site/404.html`
     point cleanly to `/taut/<slug>/` with canonical + meta-refresh + location.replace.
  4. Every internal `href`/`src` in every HTML file resolves to a local asset under `site/`,
     an existing in-page `#id` anchor, or an explicit sibling subsite (`/taut/...`, `/kova/...`).
  5. Zero `.wasm` files or oversized binary blobs (> 512 KiB) anywhere in the repository.
"""

from __future__ import annotations

import html.parser
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"

LEGACY_SLUGS = (
    "playground",
    "ai-demo",
    "guide",
    "cookbook",
    "spec",
    "stdlib",
    "syntax",
    "references",
    "charts",
)

ALLOWED_SIBLING_PREFIXES = ("/taut/", "/kova/")
MAX_FILE_BYTES = 512 * 1024


class HtmlAuditParser(html.parser.HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.ids: set[str] = set()
        self.refs: list[tuple[str, str]] = []
        self.canonicals: list[str] = []
        self.refreshes: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        amap = {k.lower(): (v or "") for k, v in attrs}
        if "id" in amap and amap["id"]:
            self.ids.add(amap["id"])
        if tag in ("a", "link", "area") and "href" in amap:
            self.refs.append((tag, amap["href"]))
        if tag in ("script", "img", "source", "iframe") and "src" in amap:
            self.refs.append((tag, amap["src"]))
        if tag == "link" and amap.get("rel", "").lower() == "canonical":
            self.canonicals.append(amap.get("href", ""))
        if tag == "meta" and amap.get("http-equiv", "").lower() == "refresh":
            self.refreshes.append(amap.get("content", ""))


def check_js_files(errors: list[str]) -> int:
    js_files = sorted(SITE.rglob("*.js"))
    for js in js_files:
        res = subprocess.run(["node", "--check", str(js)], capture_output=True, text=True)
        if res.returncode != 0:
            errors.append(f"JS syntax error in {js.relative_to(ROOT)}: {res.stderr.strip()}")
    return len(js_files)


def check_metrics_schema(errors: list[str]) -> None:
    schema_path = SITE / "metrics.schema.json"
    if not schema_path.is_file():
        errors.append("Missing required site/metrics.schema.json")
        return
    try:
        data = json.loads(schema_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        errors.append(f"Invalid JSON in site/metrics.schema.json: {exc}")
        return

    if data.get("$schema") != "https://json-schema.org/draft/2020-12/schema":
        errors.append("site/metrics.schema.json must declare JSON Schema Draft 2020-12")
    ver = data.get("properties", {}).get("verification", {})
    req = set(ver.get("required", []))
    expected_d53 = {
        "proved_lean4",
        "proved_z3_l0",
        "model_checks",
        "static_validators",
        "unknown",
        "skipped",
        "refuted",
    }
    missing = expected_d53 - req
    if missing:
        errors.append(f"site/metrics.schema.json missing D-53 required verification fields: {sorted(missing)}")
    if ver.get("additionalProperties") is not False:
        errors.append("site/metrics.schema.json verification object must set additionalProperties: false (D-53)")
    if "total_proofs" in ver.get("properties", {}):
        errors.append("site/metrics.schema.json must NOT define a conflated total_proofs property (D-53)")
    for top_req in ("conformance", "benchmarks"):
        if top_req not in data.get("required", []):
            errors.append(f"site/metrics.schema.json missing top-level required field `{top_req}`")


def check_legacy_redirects(errors: list[str]) -> None:
    for slug in LEGACY_SLUGS:
        page = SITE / slug / "index.html"
        if not page.is_file():
            errors.append(f"Missing legacy redirect page: {page.relative_to(ROOT)}")
            continue
        raw = page.read_text(encoding="utf-8")
        parser = HtmlAuditParser()
        parser.feed(raw)
        expected_canon = f"https://taut-lang.github.io/taut/{slug}/"
        if expected_canon not in parser.canonicals:
            errors.append(f"{page.relative_to(ROOT)} missing canonical link `{expected_canon}`")
        if not any(f"url=/taut/{slug}/" in r for r in parser.refreshes):
            errors.append(f"{page.relative_to(ROOT)} missing meta refresh to `/taut/{slug}/`")
        if f'window.location.replace("/taut/{slug}/"' not in raw:
            errors.append(f"{page.relative_to(ROOT)} missing JS redirect preserving query/hash to `/taut/{slug}/`")

    not_found = SITE / "404.html"
    if not not_found.is_file():
        errors.append("Missing site/404.html")
    else:
        raw404 = not_found.read_text(encoding="utf-8")
        for slug in LEGACY_SLUGS:
            if slug not in raw404:
                errors.append(f"site/404.html missing legacy redirect prefix `{slug}`")


def resolve_local_target(page: pathlib.Path, url_path: str) -> pathlib.Path:
    if url_path.startswith("/"):
        rel = url_path.lstrip("/")
        base = SITE / rel if rel else SITE
    else:
        base = (page.parent / url_path).resolve()
    if base.is_dir():
        return base / "index.html"
    return base


def check_html_links(errors: list[str]) -> int:
    html_files = sorted(SITE.rglob("*.html"))
    parsed_pages: dict[pathlib.Path, HtmlAuditParser] = {}
    for page in html_files:
        p = HtmlAuditParser()
        p.feed(page.read_text(encoding="utf-8"))
        parsed_pages[page.resolve()] = p

    for page in html_files:
        p = parsed_pages[page.resolve()]
        rel_page = page.relative_to(ROOT)
        for tag, raw_url in p.refs:
            url = raw_url.strip()
            if not url or url.startswith(("https://", "http://", "mailto:", "data:")):
                continue
            path_part, _, frag = url.partition("#")
            path_part = path_part.split("?", 1)[0]

            if not path_part:
                if frag and frag not in p.ids:
                    errors.append(f"{rel_page}: broken in-page anchor `#{frag}`")
                continue

            if any(path_part.startswith(pfx) for pfx in ALLOWED_SIBLING_PREFIXES):
                continue

            target = resolve_local_target(page, path_part)
            try:
                target.resolve().relative_to(SITE.resolve())
            except ValueError:
                errors.append(f"{rel_page}: `{tag}` reference escapes site/: `{url}`")
                continue

            if not target.is_file():
                errors.append(f"{rel_page}: broken local `{tag}` reference `{url}` -> missing `{target}`")
                continue

            if frag and target.suffix == ".html":
                tp = parsed_pages.get(target.resolve())
                if tp is not None and frag not in tp.ids:
                    errors.append(f"{rel_page}: broken cross-page anchor `{url}` (id `{frag}` missing)")

    return len(html_files)


def check_no_wasm_or_large_blobs(errors: list[str]) -> int:
    count = 0
    for p in sorted(ROOT.rglob("*")):
        if ".git" in p.parts or not p.is_file():
            continue
        count += 1
        rel = p.relative_to(ROOT)
        if p.suffix.lower() == ".wasm":
            errors.append(f"Forbidden .wasm binary in repository: {rel}")
        size = p.stat().st_size
        if size > MAX_FILE_BYTES:
            errors.append(f"Oversized file ({size} bytes > {MAX_FILE_BYTES}): {rel}")
    return count


def main() -> int:
    errors: list[str] = []
    js_count = check_js_files(errors)
    check_metrics_schema(errors)
    check_legacy_redirects(errors)
    html_count = check_html_links(errors)
    file_count = check_no_wasm_or_large_blobs(errors)

    if errors:
        print(f"Site verification FAILED ({len(errors)} error(s)):", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(
        f"Site verification PASSED: {html_count} HTML file(s), {js_count} JS file(s), "
        f"{len(LEGACY_SLUGS)} legacy redirects + 404.html, D-53 metrics.schema.json, "
        f"{file_count} repo files (0 .wasm / large binaries)."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
