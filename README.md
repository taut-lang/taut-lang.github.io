# taut-lang.github.io

Official root ecosystem portal for the **[Taut-Lang](https://github.com/taut-lang)** formally verified systems toolchain:

- **Ecosystem Portal**: **https://taut-lang.github.io/**
- **Taut Language & Playground**: **https://taut-lang.github.io/taut/** ([`taut-lang/taut`](https://github.com/taut-lang/taut))
- **Kova Zero-LLVM Backend**: **https://taut-lang.github.io/kova/** ([`taut-lang/kova`](https://github.com/taut-lang/kova))
- **Portal Architecture & Rollout Plan**: [`docs/PORTAL_PLAN.md`](docs/PORTAL_PLAN.md)
- **D-53 Metrics Schema**: [`site/metrics.schema.json`](site/metrics.schema.json)

## Repository Layout

- `site/index.html`, `site/style.css`, `site/portal.js`, `site/favicon.svg` — Zero-dependency Ecosystem Portal root site with light/dark theme support and accessible responsive navigation.
- `site/{playground,ai-demo,guide,cookbook,spec,stdlib,syntax,references,charts}/index.html` & `site/404.html` — Zero-broken-link redirects preserving query strings and hashes for legacy Taut URLs now hosted at `/taut/...`.
- `site/metrics.schema.json` — Strict `D-53`-compliant JSON Schema separating Lean 4 theorems, Z3/L0 obligations, model checks, static validators, conformance suites, and benchmarks.
- `scripts/verify_site.py` — CI & local verifier checking JS syntax, internal/redirect links, schema validity, and zero `.wasm` / binary clutter.

## Local Verification

```bash
python3 scripts/verify_site.py
```

## Deployment

Pushing to `main` (or triggering **Deploy Ecosystem Portal** via `workflow_dispatch`) runs `scripts/verify_site.py`, stamps asset cache-busting hashes, and publishes `site/` directly to `https://taut-lang.github.io/` via GitHub Pages. Pull requests run the verification job without deploying.
