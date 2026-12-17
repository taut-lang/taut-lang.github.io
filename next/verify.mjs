// Exercise the generated site, including legacy redirects, D-53 schema,
// internal links/anchors, Kova Wasm demo, and the actual worker's JSON/Wasm bridge.
import { readFile, stat, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { spawnSync } from 'node:child_process'
import { resolve, join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { validate } from './assets/report.mjs'
import { projects } from './src/projects.mjs'
import { chapters } from './src/handbook.mjs'
import { legacyRedirects } from './src/pages.mjs'

assert(process.argv[2], 'Pass the directory printed by node build.mjs')
const root = resolve(process.argv[2])
const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// 1. Ensure zero .wasm files are tracked by Git (H12).
const trackedWasm = spawnSync('git', ['ls-files', '*.wasm', '**/*.wasm'], {
  cwd: repoRoot,
  encoding: 'utf8',
})
if (trackedWasm.status === 0) {
  assert.equal(trackedWasm.stdout.trim(), '', 'Forbidden .wasm binary tracked in Git: ' + trackedWasm.stdout)
}

// 2. Verify all generated pages (home, 9 projects, playground, verification, 404).
const paths = [
  '/',
  ...Object.keys(projects).map((id) => '/' + id + '/'),
  '/taut/playground/',
  '/taut/verification/',
]
const contents = new Map()
for (const path of paths) {
  const html = await readFile(join(root, path, 'index.html'), 'utf8')
  assert(html.includes('href="/style.css"') && html.includes('lang="zh-Hans"'), path)
  assert.equal(html.match(/<h1>/g)?.length, 1, path)
  assert(!html.includes('>undefined<'), path)
  for (const id of Object.keys(projects)) assert(html.includes(`href="/${id}/"`), path)
  contents.set(path, html)
}

const notFoundHtml = await readFile(join(root, '404.html'), 'utf8')
assert.equal(notFoundHtml.match(/<h1>/g)?.length, 1, '404.html')
for (const [slug] of legacyRedirects) {
  assert(notFoundHtml.includes(slug), '404.html missing legacy prefix ' + slug)
}
contents.set('/404.html', notFoundHtml)

// 3. Verify all legacy root redirects preserve canonical, meta-refresh, and query/hash JS redirect.
for (const [slug, , , target] of legacyRedirects) {
  const html = await readFile(join(root, slug, 'index.html'), 'utf8')
  assert(html.includes(`href="https://taut-lang.github.io${target}"`), slug + ' canonical')
  assert(html.includes(`url=${target}`), slug + ' meta-refresh')
  assert(html.includes(`window.location.replace(${JSON.stringify(target)}`), slug + ' js redirect')
}

// 4. Verify D-53 metrics.schema.json strict non-conflating contract.
const schema = JSON.parse(await readFile(join(root, 'metrics.schema.json'), 'utf8'))
assert.equal(schema.$schema, 'https://json-schema.org/draft/2020-12/schema')
const verSchema = schema.properties?.verification
assert(verSchema && verSchema.additionalProperties === false, 'D-53 verification additionalProperties must be false')
assert(!('total_proofs' in (verSchema.properties || {})), 'D-53 forbids conflated total_proofs')
for (const req of ['proved_lean4', 'proved_z3_l0', 'model_checks', 'static_validators', 'unknown', 'skipped', 'refuted']) {
  assert(verSchema.required?.includes(req), 'metrics.schema.json missing D-53 field ' + req)
}
for (const req of ['conformance', 'benchmarks']) {
  assert(schema.required?.includes(req), 'metrics.schema.json missing top-level field ' + req)
}

// 5. Verify project pages, docs nav ordering, and JSON data schema.
for (const id of Object.keys(projects)) {
  const html = contents.get('/' + id + '/')
  assert(contents.get('/').includes(`href="/${id}/#docs"`))
  const docs = html.match(/<nav id="docs"[^>]*>(.*?)<\/nav>/s)
  assert(
    docs && docs.index < html.indexOf('<article>'),
    id + ' documentation should precede the overview'
  )
  assert.equal(docs[1].match(/<a href=/g)?.length, chapters[id].docs.length, id)
  const r = JSON.parse(await readFile(join(root, 'data', id + '.json'), 'utf8'))
  validate(id, r)
  assert.throws(() => validate(id, { ...r, revision: 'main' }))
  assert.throws(() => validate(id, { ...r, path: '../README.md' }))
  assert.throws(() => validate(id, { ...r, rows: [...r.rows, r.rows[0]] }))
  assert.throws(() => validate(id, { ...r, rows: [...r.rows, ['missing cells']] }))
  assert(html.includes('data-report="' + id + '"'))
  const sections = [...html.matchAll(/<section class="chapter" id="([^"]+)"/g)].map((m) => m[1])
  assert.equal(new Set(sections).size, 8, id)
  for (const section of sections) assert(html.includes('href="#' + section + '"'), section)
  assert(html.includes('href="/data/' + id + '.json"'))
  assert(html.includes('id="example-1"'))
}

// 6. Verify verification guide sections, case tabs, and all local href/src/anchor references.
const guide = contents.get('/taut/verification/')
assert(contents.get('/taut/').includes('class="guide-link" href="/taut/verification/"'))
for (const section of ['returns', 'ladder', 'incidents', 'lab', 'boundaries'])
  assert(guide.includes(`id="${section}"`), 'missing verification section ' + section)
for (const [, id] of guide.matchAll(/aria-controls="(case-\w+)"/g)) assert(guide.includes(`id="${id}"`))
for (const [path, html] of contents) {
  for (const [, ref] of html.matchAll(/(?:href|src|data-wasm)="([^"]+)"/g)) {
    const url = new URL(ref, 'https://local.invalid' + path)
    if (url.host !== 'local.invalid') continue
    const target = contents.get(url.pathname)
    if (!target) assert((await stat(join(root, url.pathname))).isFile(), path + ' → ' + ref)
    if (url.hash) assert(target?.includes(`id="${url.hash.slice(1)}"`), path + ' → ' + ref)
  }
}

// 7. Verify Kova-compiled add.wasm sample if present.
if (contents.get('/kova/').includes('data-wasm=')) {
  const { instance } = await WebAssembly.instantiate(await readFile(join(root, 'samples/add.wasm')))
  assert.equal(instance.exports.add(-7n, 49n), 42n)
}

// 8. Verify Playground examples & real Wasm compiler worker bridge.
const { examples, url } = await import(pathToFileURL(join(root, 'examples.mjs')))
for (const [, id] of guide.matchAll(/playground\/\?example=(\w+)/g)) assert(examples[id], id)
if (url.startsWith('/')) {
  const wasm = await readFile(join(root, url))
  let answer
  globalThis.self = {
    postMessage: (result) => {
      answer = result
    },
  }
  globalThis.fetch = async (path) => {
    assert.equal(path, url)
    return new Response(wasm)
  }
  await import(pathToFileURL(join(root, 'compiler.js')))

  await self.onmessage({ data: { url, source: '', action: 'info' } })
  if (answer.engine_abi === 'pure') {
    assert.equal(answer.ok, true, 'pure wasm info')
    assert.equal(answer.live_objects, 0, 'pure wasm info live_objects')

    for (const [id, code] of Object.entries({
      percent: null,
      invalid: 'E0411',
      factorial: null,
      value: null,
      page: null,
      page_bad: 'E0410',
      div: null,
      div_bad: 'E0413',
      parcel_ok: null,
      parcel: 'E0821',
      gate: null,
      gate_bad: 'E0763',
      ghost: null,
      ghost_bad: 'E0703',
    })) {
      const source = examples[id].code
      if (id !== 'percent' && id !== 'invalid' && id !== 'factorial' && id !== 'value') {
        const diskSource = await readFile(join(root, 'samples', id + '.taut'), 'utf8')
        assert.equal(source, diskSource.trimEnd(), id + ' matches samples/')
      }
      answer = null
      await self.onmessage({ data: { url, source, action: 'check' } })
      assert.equal(answer.ok, !code, id + ' -> ' + JSON.stringify(answer.diagnostics))
      assert.equal(answer.live_objects, 0, id + ' Perceus live_objects')
      if (code) assert.equal(answer.diagnostics?.[0]?.code, code, id)
      if (id === 'page') assert.equal(answer.summary?.bounds_checks_elided, 1)
      if (id === 'div') assert.equal(answer.summary?.nonzero_divs_proved, 1)
    }

    answer = null
    await self.onmessage({ data: { url, source: examples.percent.code, action: 'mir' } })
    assert.equal(answer.ok, true, 'mir')
    assert.equal(answer.mir_verified, true, 'mir_verified')
    assert.equal(answer.live_objects, 0, 'mir live_objects')

    answer = null
    await self.onmessage({ data: { url, source: examples.percent.code, action: 'format' } })
    assert.equal(answer.ok, true, 'format')
    assert.equal(answer.live_objects, 0, 'format live_objects')
    console.log('Verified Pure-Taut Wasm32 Playground (14 check presets + MIR + format, live_objects=0).')
  } else {
    // Legacy Rust Wasm fallback smoke check
    await self.onmessage({ data: { url, source: examples.page.code, action: 'check' } })
    assert.equal(answer.ok, true, 'legacy page check')
    console.warn('Verified against legacy Wasm ABI; build Pure-Taut taut_playground.wasm for full checks.')
  }
} else {
  console.warn('Remote module configured. Verify Playground in a browser.')
}

// 9. Native CLI + Z3 + Lean 4 verification (--native).
if (process.argv.includes('--native')) {
  const cwd = join(root, 'samples')
  function taut(args, expectedFailure) {
    const r = spawnSync('taut', args, { cwd, encoding: 'utf8', timeout: 30000 })
    if (r.error) throw r.error
    const output = r.stdout + r.stderr
    assert.equal(r.status === 0, !expectedFailure, output)
    if (expectedFailure) assert(output.includes(expectedFailure), output)
    return output
  }
  for (const id of [
    'percent',
    'page',
    'page_bad',
    'div',
    'adc',
    'seats',
    'stock',
    'wal',
    'refund',
    'gate',
    'ghost',
    'lease',
    'atomic',
    'parcel_ok',
    'locks_ok',
  ]) {
    const result = taut(['check', id + '.taut'])
    if (id === 'stock') assert.match(result, /1 L0-fast, 2 L1-Z3/)
    if (id === 'atomic') assert.match(result, /7 states/)
    if (id === 'lease') assert.match(result, /2 states/)
  }
  for (const [id, code] of Object.entries({
    div_bad: 'E0430',
    adc_bad: 'E0410',
    parcel: 'E0821',
    gate_bad: 'E0763',
    ghost_bad: 'E0703',
    locks: 'E0953',
    missed: 'V1004',
    early: 'V1004',
    shortage: 'E0414',
    stale: 'E0950',
    race: 'E0950',
  })) {
    taut(['check', id + '.taut'], code)
  }
  taut(['check', 'batch.taut', '--mir-verify'])
  const proofs = join(root, 'data/verification')
  taut(['receipt', 'inspect', join(proofs, 'batch.json')])
  assert.match(taut(['verify-proofs', proofs, '--solver', 'lean4']), /3\/3/)
  const scratch = await mkdtemp(join(tmpdir(), 'taut-guide-'))
  try {
    taut(['check', 'batch.taut', '--mir-verify', '--export-lean4', scratch, '--receipt-out', join(scratch, 'batch.json')])
    const evidence = (dir) => readFile(join(dir, 'batch.json'), 'utf8').then(JSON.parse)
    const fresh = await evidence(scratch),
      snapshot = await evidence(proofs)
    for (const key of ['spec_surface_sha256', 'assumptions_sha256'])
      assert.equal(fresh[key], snapshot[key], key)
    for (const key of ['l0_fast', 'l1_smt', 'mir_verify_enabled'])
      assert.equal(fresh.proof_summary[key], snapshot.proof_summary[key], key)
    for (const file of ['TautSpec.lean', 'lean4_manifest.json'])
      assert.deepEqual(await readFile(join(proofs, file)), await readFile(join(scratch, file)), file)
  } finally {
    await rm(scratch, { recursive: true, force: true })
  }
  console.log('Verified all native examples, expected diagnostics, receipt, and three Lean 4 obligations.')
}

console.log(`Verified ${paths.length} pages, 404.html, ${legacyRedirects.length} legacy redirects, and local examples.`)
