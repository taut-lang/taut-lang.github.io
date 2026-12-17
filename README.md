# taut-lang.github.io

Official unified bilingual website and ecosystem portal for **[Taut-Lang](https://github.com/taut-lang)** (**https://taut-lang.github.io/**).

## What This Site Serves

- **Ecosystem Home** (`/`) — 4-layer architecture illustration, interactive 9-project Grid & Map views, progressive formal verification overview, and 5-second Playground callout.
- **All 9 Ecosystem Project Pages** — `/taut/`, `/kova/`, `/carve/`, `/gantry/`, `/pivot/`, `/wasmvm/`, `/keel/`, `/p9ir/`, and `/kit/` (with live commit-pinned benchmark/coverage JSON reports and interactive Kova-compiled `add.wasm` demo).
- **Formal Verification Guide & Live Lab** (`/taut/verification/`) — L0–L3 progressive ladder, production bug ledger (`DEF-127`, `DEF-139/143`, `DEF-145`, Keel Red-Team 0C/0H/0M), live in-browser Pure-Taut Wasm32 lab, CLI-verified L2 `StateMachine` race traces, and offline Lean 4 receipt replay.
- **Browser Playground** (`/taut/playground/`) — Powered by the Pure-Taut Wasm32 compiler (`taut_playground.wasm`, 0 imports, Perceus `live_objects == 0`, built fresh in CI — never committed to Git).
- **Legacy Root Redirects & 404 Routing** — Preserves query strings and hashes for `/playground/`, `/ai-demo/`, `/guide/`, `/docs/`, `/cookbook/`, `/spec/`, `/stdlib/`, `/syntax/`, `/references/`, and `/charts/` → `/taut/...`.
- **D-53 Metrics Schema** (`/metrics.schema.json`) — Strict non-conflating JSON Schema separating Lean 4, Z3/L0, model checks, static validators, conformance suites, and benchmarks.

## Repository Layout

- `next/build.mjs` — Zero-dependency Node.js 20+ static site generator (single source of truth).
- `next/verify.mjs` — End-to-end verifier checking all pages, `404.html`, legacy redirects, D-53 schema, internal links/anchors, Kova `add.wasm`, Pure-Taut Wasm32 Playground presets (`live_objects == 0`), and optional `--native` CLI + Lean 4 verification.
- `next/src/` — Bilingual templates, project metadata, handbooks, verification guide, and SVG diagrams.
- `next/data/` — Commit-pinned project data (`*.json`), `releases.json`, `metrics.schema.json`, and `verification/` Lean 4 evidence bundle.
- `next/samples/` — Verified `.taut` examples checked against `taut` and Lean 4.
- `next/assets/` — Shared CSS, fonts, theme/language bootstrap, syntax highlighter, report loader, and Wasm worker bridge.
- `.github/workflows/pages.yml` — Builds `taut_playground.wasm` and Browser AI Demo fresh from `taut-lang/taut`, compiles `add.wasm` via `kova`, merges `/taut/` and `/kova/` reference manuals, runs `node next/verify.mjs`, and deploys to GitHub Pages.

## Local Preview & Verification

```sh
# Local live preview server (outputs to /tmp, never inside the repo)
./next/preview.sh

# Build & verify into a fresh temporary directory
rm -rf /tmp/taut-portal-out
node next/build.mjs /tmp/taut-portal-out
node next/verify.mjs /tmp/taut-portal-out

# Optional: also verify all CLI samples, Z3 checks, receipts & Lean 4 proofs natively
node next/verify.mjs /tmp/taut-portal-out --native
```

> **Note (`H12`)**: Never commit `.wasm` binaries or local build directories (`preview/`, `dist/`, `build/`). CI builds all Wasm artifacts fresh from source on every run.
