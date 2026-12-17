import { cp, symlink, readFile, copyFile, mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { join, resolve, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { projects } from './src/projects.mjs'
import { files } from './src/guide.mjs'
import { page, favicon, presets, legacyRedirects, redirectPage } from './src/pages.mjs'
import { buildWrappedReferenceDocs } from './src/docs_wrap.mjs'
import { PROJECT_DOC_ROUTES } from './src/project_docs.mjs'

const root = dirname(fileURLToPath(import.meta.url))
// Only write into a fresh output directory. In particular, keep Wasm out of Git.
const preview = process.argv[2] === '--preview'
const dest = preview ? null : process.argv[2]
const out = dest ? resolve(dest) : await mkdtemp(join(tmpdir(), 'taut-web-'))
if (dest) await mkdir(out)
await mkdir(join(out, 'data'))
async function write(name, value) {
  await mkdir(dirname(join(out, name)), { recursive: true })
  await writeFile(join(out, name), value)
}

await cp(join(root, 'assets'), out, { recursive: true })
await write('.nojekyll', '')
await write('favicon.svg', favicon)
await copyFile(join(root, 'data/metrics.schema.json'), join(out, 'metrics.schema.json'))
await write('index.html', page('home'))
await write('404.html', page('404'))
await write('taut/playground/index.html', page('lab'))
await write('taut/verification/index.html', page('verification'))
for (const [slug, titleEn, titleZh, target] of legacyRedirects) {
  await write(slug + '/index.html', redirectPage(slug, titleEn, titleZh, target))
}
for (const [relPath, renderFn] of PROJECT_DOC_ROUTES) {
  await write(relPath, renderFn())
}
await buildWrappedReferenceDocs(root, out)
for (const [id, source] of Object.entries(files)) await write('samples/' + id + '.taut', source + '\n')
await cp(join(root, 'data/verification'), join(out, 'data/verification'), { recursive: true })
for (const p of [projects.taut, projects.kova]) await write('samples/' + p.file, p.code + '\n')

// The KIR example is optional. Never embed a simulated execution result.
const build = spawnSync('kova', ['compile', 'add.kir', 'wasm32', 'add.wasm', '-O2'], {
  cwd: join(out, 'samples'),
  encoding: 'utf8',
  timeout: 15000,
})
if (build.status !== 0) console.error('Skipping add.wasm', build.error?.message || build.stderr)
for (const id of Object.keys(projects)) {
  const name = 'data/' + id + '.json'
  const raw = await readFile(join(root, name), 'utf8')
  if (preview) await symlink(join(root, name), join(out, name))
  else await write(name, raw)
  await write(id + '/index.html', page(id, build.status === 0, JSON.parse(raw)))
}

const binary = 'taut_playground.wasm'
let url = '/' + binary
const wasmOverride = process.env.TAUT_WASM
if (wasmOverride === '') {
  url = 'https://taut-lang.github.io/' + binary
  console.error('TAUT_WASM explicitly empty. Using the hosted Taut playground module.')
} else {
  try {
    await copyFile(
      wasmOverride || resolve(root, '../../taut/site/playground', binary),
      join(out, binary)
    )
  } catch (e) {
    if (e.code !== 'ENOENT' || wasmOverride) throw e
    // Standalone checkout. The worker will fetch the public build on demand.
    url = 'https://taut-lang.github.io/' + binary
    console.error('No sibling Taut build. Using the hosted Taut playground module.')
  }
}
await write(
  'examples.mjs',
  `export const url = ${JSON.stringify(url)}, examples = ${JSON.stringify(presets)}`
)
console.log(out)
