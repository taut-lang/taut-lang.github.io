# Taut-Lang Ecosystem Portal — Architecture & Rollout Plan

> Canonical planning document for `https://taut-lang.github.io/` and all sibling project subsites under the `taut-lang` GitHub organization.

## 1. Purpose & URL Routing Model

GitHub Pages serves `taut-lang/taut-lang.github.io` at the organization root (`https://taut-lang.github.io/`) and serves each project repository's Pages deployment under `https://taut-lang.github.io/<repo>/`.

Previously, `taut-lang.github.io` cloned `taut-lang/taut` on every push/schedule and spent 15+ minutes rebuilding Rust/Wasm to mirror Taut at `/`. Now that `taut-lang/taut` publishes its own full site directly to `https://taut-lang.github.io/taut/`, the root repository owns:

1. The **Taut-Lang Ecosystem Portal** (`/`) uniting all projects, shared navigation, full-stack architecture, and design philosophy.
2. **Zero-broken-link redirects** for every legacy Taut URL previously hosted at `/`.
3. The canonical **`D-53` tiered metrics schema** (`site/metrics.schema.json`) powering Phase 2 CI dashboards.

### Active & Planned Mount Table

| Mount Path | Owner Repository | Status | Contents |
|---|---|---|---|
| `/` | `taut-lang/taut-lang.github.io` | **Live (Phase 1)** | Ecosystem landing page, architecture SVG, project matrix, philosophy, legacy redirects, `metrics.schema.json` |
| `/taut/` | `taut-lang/taut` | **Live** | Taut language docs, spec, stdlib, interactive Wasm Playground, Browser AI Demo |
| `/kova/` | `taut-lang/kova` | **Live** | Kova zero-LLVM backend docs, KIR spec, benchmarks, Track-C & Lean 4 proof coverage |
| `/plumb/` | `taut-lang/plumb` | Planned (Phase 2) | Plumb Go compiler docs, conformance tracking (`plumb test` / GOROOT), benchmarks |
| `/anvil/` | `taut-lang/anvil` | Planned (Phase 2) | Anvil C/C++ compiler docs, `c-testsuite` conformance, `--verify-c` contracts |
| `/p9ir/` | `taut-lang/p9ir` | Planned (Phase 2) | Plan 9 `.s` → KIR translator docs, Alive2 64-bit Z3 equivalence proof index |
| `/wasmvm/` | `taut-lang/wasmvm` | Planned (Phase 2) | WebAssembly 3.0 & WASI P1/P2/P3 runtime docs, spec scorecards, CoreMark/RSS telemetry |
| `/spindle/` | `taut-lang/spindle` | Planned (Phase 3) | Free-threaded CPython 3.13t/3.14t runtime (starts post-Anvil M3) |

---

## 2. Legacy Root Redirect Contract (Zero Broken Links)

All nine legacy root directories of the previous Taut mirror have dedicated static redirect pages (`site/<dir>/index.html`) PLUS deep-path fallback routing in `site/404.html`:

- `/playground/` → `/taut/playground/`
- `/ai-demo/` → `/taut/ai-demo/`
- `/guide/` → `/taut/guide/`
- `/cookbook/` → `/taut/cookbook/`
- `/spec/` → `/taut/spec/`
- `/stdlib/` → `/taut/stdlib/`
- `/syntax/` → `/taut/syntax/`
- `/references/` → `/taut/references/`
- `/charts/` → `/taut/charts/`

Every redirect:
- Declares `<link rel="canonical" href="https://taut-lang.github.io/taut/<dir>/">`.
- Provides `<meta http-equiv="refresh" content="0; url=/taut/<dir>/">` for zero-JS fallback.
- Calls `window.location.replace(...)` preserving `window.location.search` and `window.location.hash`.
- Renders an accessible fallback page if both meta-refresh and JS are disabled.

---

## 3. Verification & Metrics Transparency (`D-53`)

Per **`D-53`** (`taut-lang/taut/docs/DECISIONS.md`) and our empirical **[Verification Defect Ledger](https://github.com/taut-lang/taut/blob/main/docs/verification-defect-ledger.md)**:

- Every project `metrics.json` MUST conform to [`site/metrics.schema.json`](../site/metrics.schema.json).
- Heterogeneous verification layers MUST be reported independently:
  - `proved_lean4` (machine-checked Lean 4 theorems, `sorry_count`, `axiom_count`)
  - `proved_z3_l0` (Taut L0 abstract interpretation, L1 Z3 SMT, Alive2 equivalence)
  - `model_checks` (bounded / Source-DPOR model-check runs & explored states)
  - `static_validators` (Track-C post-RA / emitter clobber checks, TBAA / RC verifiers)
  - `unknown`, `skipped`, `refuted` counts and explicit `trust_boundaries`
- Conflated `total_proofs` sums across heterogeneous layers are forbidden by schema (`additionalProperties: false`).

---

## 4. Phased Rollout

- **Phase 1 (This PR)**:
  - Replace redundant 15-minute Taut-rebuilding workflow with a fast, verified static deployment of `site/` on `taut-lang.github.io`.
  - Publish the Ecosystem Portal root page (`/`) with shared top navigation, light/dark system theming + accessible toggle, SVG architecture stack diagram, honest project status cards, and Design Philosophy section.
  - Install all 9 legacy redirect pages + deep-path `404.html` redirector and remove all duplicated Taut assets/Wasm blobs from this repo.
  - Land `site/metrics.schema.json` and `scripts/verify_site.py` CI gate.
- **Phase 2 (CI Metrics & Subsite Expansion)**:
  - Each active repo (`taut`, `kova`, `plumb`, `anvil`, `p9ir`, `wasmvm`) emits a schema-validated `metrics.json` artifact alongside its Pages deploy.
  - Portal root optionally fetches same-origin `/<project>/metrics.json` at runtime (with graceful static fallback) to render live commit-pinned proof, conformance, and benchmark badges.
  - Harmonize shared top-level ecosystem navigation link (`Ecosystem` → `/`) across `/taut/` and `/kova/`.
- **Phase 3 (Spindle & Cross-Project Playground)**:
  - Launch `/spindle/` subsite post-Anvil M3 and integrate multi-frontend browser demos where practical.
