# Taut-Lang Ecosystem Website — Architecture & Deployment Plan

> Canonical architecture and deployment document for `https://taut-lang.github.io/`.

## 1. Single Source of Truth (`next/`) & Unified URL Routing

`next/build.mjs` is the sole generator for `https://taut-lang.github.io/`, building the entire bilingual (EN / 中文) site into a temporary output directory with zero `.wasm` binaries committed to Git (`H12`):

| Route | Source | Contents |
|---|---|---|
| `/` | `next/` | Ecosystem home, 4-layer stack SVG, 9-project Grid & Map views, formal verification ROI, 5-second Playground callout |
| `/taut/` | `next/` | Taut landing page, install tabs, commit-pinned benchmarks, verification overview |
| `/taut/verification/` | `next/` | Progressive L0–L3 verification guide, production bug ledger, live Pure-Taut Wasm32 lab, L2 race traces, L3 Lean 4 receipts |
| `/taut/playground/` | `next/` + fresh `taut_playground.wasm` | Interactive Pure-Taut Wasm32 Playground (Check / MIR / Format, 0 imports, Perceus `live_objects == 0`) |
| `/taut/{guide,syntax,spec,stdlib,cookbook,references,charts,ai-demo}/` | Merged in CI from `taut-lang/taut` | Auto-generated Taut reference manuals and fresh WebGPU/Wasm32 Browser AI Demo |
| `/kova/` | `next/` + Kova `add.wasm` | Kova landing page, interactive browser `add.wasm` demo, Wave 19 benchmarks |
| `/kova/{guide,spec,reference,benchmarks,why}/` | Merged in CI from `taut-lang/kova` | Kova detailed reference manuals and KIR specification |
| `/carve/`, `/gantry/`, `/pivot/`, `/wasmvm/`, `/keel/`, `/p9ir/`, `/kit/` | `next/` | Dedicated bilingual project handbooks, install/run recipes, commit-pinned data reports |
| `/404.html` & `/metrics.schema.json` | `next/` | Legacy deep-path redirector and strict `D-53` tiered verification metrics JSON Schema |

> **GitHub Pages Project-Site Precedence Note**: Because GitHub Pages routes project sites (`taut-lang/taut` → `/taut/*`, `taut-lang/kova` → `/kova/*`) ahead of organization-site subdirectories, disabling GitHub Pages on `taut-lang/taut` and `taut-lang/kova` once this unified deployment is live hands complete ownership of `/taut/*` (including `/taut/verification/` and the new `/taut/playground/`) and `/kova/*` to `taut-lang.github.io` with zero broken manual links.

---

## 2. Legacy Root Redirect Contract (Zero Broken Links)

All ten legacy root directories have dedicated static redirect pages (`<slug>/index.html`) PLUS deep-path fallback routing in `404.html`:

- `/playground/` → `/taut/playground/`
- `/ai-demo/` → `/taut/ai-demo/`
- `/guide/` → `/taut/guide/`
- `/docs/` → `/taut/guide/`
- `/cookbook/` → `/taut/cookbook/`
- `/spec/` → `/taut/spec/`
- `/stdlib/` → `/taut/stdlib/`
- `/syntax/` → `/taut/syntax/`
- `/references/` → `/taut/references/`
- `/charts/` → `/taut/charts/`

Every redirect declares `<link rel="canonical">`, `<meta http-equiv="refresh">`, and `window.location.replace(...)` preserving `window.location.search` and `window.location.hash`, verified in CI by `next/verify.mjs`.

---

## 3. Verification & Metrics Transparency (`D-53`)

Per **`D-53`** (`taut-lang/taut/docs/DECISIONS.md`):

- `/metrics.schema.json` (source: `next/data/metrics.schema.json`) strictly separates heterogeneous verification layers (`proved_lean4`, `proved_z3_l0`, `model_checks`, `static_validators`, `unknown`, `skipped`, `refuted`, and `trust_boundaries`) and forbids conflated `total_proofs` sums (`additionalProperties: false`).
- Every project report in `next/data/<project>.json` pins a full 40-character Git `revision` and relative `path` on `origin/main` so every table cites its exact reproducible source commit.
- `next/verify.mjs` validates the D-53 schema, all 9 project JSON schemas, all links/anchors, all legacy redirects, `add.wasm`, all 14 Pure-Taut Wasm32 Playground presets (`live_objects == 0`), and (with `--native`) native CLI checks + Lean 4 receipt parity.
