import {
  files,
  guideDesc,
  guidePresets,
  guideSections,
  guideTitle,
  incidents,
  labCases,
  ladderSteps,
  receipt,
  returnsPillars,
  stockExample,
} from './guide.mjs'
import { chapters } from './handbook.mjs'
import { reportHTML } from '../assets/report.mjs'
import { logo, icon, mark } from './icons.mjs'
import { projects, installers, percent } from './projects.mjs'
import { stack } from './stack.mjs'
import { escapeText, highlight } from '../assets/highlight.mjs'
export { icon, escapeText, highlight }

const keys = Object.keys(projects)
export const t = (en, zh) => `<span lang="en">${en}</span><span lang="zh-Hans">${zh}</span>`
export const label = (en, zh) => `aria-label="${en}" data-label-zh="${zh}"`
export const org = 'https://github.com/taut-lang'
export const github = (key) => (key ? `${org}/${projects[key].repo || key}` : org)
const docs = 'https://taut-lang.github.io'
const guide = '/taut/verification/'
const lab = '/taut/playground/'
const brand = `<a class="brand" href="/">${logo('taut')}Taut-Lang</a>`
const tryButton = `<a class="btn primary" href="${lab}">${icon('play')}${t('Try in browser', '在线运行')}</a>`
export const installButton = (key, primary = false) =>
  `<a class="btn ${primary ? 'primary' : ''}" href="/${key}/#install">${icon('terminal')}<span>${t('Install', '安装')} ${projects[key].name}</span></a>`
const isCurrent = (b) => (b ? 'aria-current="page"' : '')
export const external = (href, text) =>
  `<a href="${href}" target="_blank" rel="noopener">${text}${icon('external')}</a>`
const resolveDoc = (id, path) => {
  if (path.startsWith('@')) return '/' + path.slice(1).replace(/\/?$/, '/')
  if (path.startsWith('/')) return path
  return github(id) + (path.endsWith('/') ? '/tree/main/' : '/blob/main/') + path
}

function header(key, currentPath = '') {
  const current = key === 'lab' || key === 'verification' ? 'taut' : projects[key] ? key : null
  const shortcuts = current
    ? manualLinks(current, currentPath || (key === 'verification' ? guide : ''))
    : keys.map((id) => `<a href="/${id}/#docs">${projects[id].name}${icon('arrow')}</a>`).join('')
  const menuTitle = current ? projects[current].name : t('Projects', '项目')
  return `<a class="skip" href="#main">${t('Skip to content', '跳到正文')}</a>
    <header><div class="wrap bar">
    ${brand}<span class="divider">/</span>
    <nav id="nav" ${label('Across projects', '全站导航')}>
      <details class="projects"><summary ${label((current ? projects[current].name + ' · ' : '') + 'Switch project', (current ? projects[current].name + ' · ' : '') + '切换项目')}>${menuTitle}${icon('down')}</summary>
        <div class="popover">
          <div class="all"><a href="/">${t('Ecosystem', '生态首页')}</a><a href="/#map">${icon('map')}${t('Project map', '项目关系图')}</a></div>
          <div class="links">${keys.map((id) => `<a href="/${id}/" ${isCurrent(current === id)}>${logo(id)}<span>${projects[id].name}<small>${t(...projects[id].role)}</small></span></a>`).join('')}</div>
        </div>
      </details>
      <div class="shortcuts">
        <details class="docs"><summary>${t('Docs', '文档')}${icon('down')}</summary><div class="popover">
          <strong>${current ? projects[current].name : t('Project guides', '项目文档')}</strong>
          ${shortcuts}
        </div></details>
        <a href="${guide}" ${isCurrent(key === 'verification' || currentPath === guide)}>${icon('book')}${t('Verification', '形式化验证')}</a>
        <a href="${lab}" ${isCurrent(key === 'lab' || currentPath === lab)}>${icon('terminal')}${t('Playground', '在线运行')}</a>
        <a href="${github(current)}" class="git" target="_blank" rel="noopener">${icon('github')}GitHub</a>
      </div>
    </nav>
    <div class="tools">
      <button id="language" ${label('切换到中文', 'Switch to English')}>${t('中文', 'EN')}</button>
      <button id="theme" ${label('Toggle theme', '切换深浅色')}>${icon('theme')}</button>
      <button id="menu" aria-expanded="false" aria-controls="nav" ${label('More links', '更多链接')}>${icon('menu')}${icon('close')}</button>
    </div>
    </div></header>`
}

const footer = `<footer><div class="wrap">${brand}<div>${external(org, 'GitHub')}<a href="${guide}">${t('Verification', '形式化验证')}</a>${external(org + '/taut/releases', t('Releases', '版本下载'))}<a href="${lab}">${t('Playground', '在线试用')}</a></div></div></footer>`

const cards = (ids) =>
  `<div class="cards">${ids
    .map((key) => {
      const p = projects[key]
      return `<a class="card" href="/${key}/"><div>${logo(key)}<h3>${p.name}</h3><span class="card-role">${t(...p.role)}</span>${icon('arrow')}</div><p>${t(...p.intro)}</p><span class="card-meta">${t(...p.metric)}</span></a>`
    })
    .join('')}</div>`

const chip = (id) => `<a class="chip" href="/${id}/">${logo(id)}${projects[id].name}</a>`

function pathways() {
  const rows = [
    ['.taut', 'taut', 'kova', t('Native binary · Wasm', '原生程序 · Wasm')],
    ['C23 / C++26', 'carve', 'kova', t('Native binary (no LLVM)', '零 LLVM 原生程序')],
    ['Go', 'gantry', 'kova', t('Native binary (no Go)', '免 Go 工具链原生程序')],
    ['Plan 9 .s', 'p9ir', 'kova', t('Verified KIR · Object', '已验 KIR · 目标文件')],
    ['Python 3.14t', 'pivot', 'kova', t('SIMD / OSR · JIT', 'SIMD / OSR 即时编译')],
    ['WebAssembly', 'wasmvm', 'kova', t('Tier-2 · JIT', '二级优化即时编译')],
    ['.taut + kova as', 'kova', 'keel', t('Zero-Clang QEMU boot', '零 Clang QEMU 启动')],
  ]
  return `<div class="map" hidden>${rows.map(([input, a, b, out]) => `<div class="route"><span>${input}</span>${icon('arrow')}${chip(a)}${icon('arrow')}${chip(b)}${icon('arrow')}<span>${out}</span></div>`).join('')}
    <div class="shared">${chip('kit')}${t('Shared Pure-Taut foundation: 10 libraries for diagnostics, tests, LSP, receipts, coroutines, kova_kbc and kova_sdk.', '纯 Taut 共享基础库：10 个模块提供诊断、测试、LSP、验证收据、协程、kova_kbc 与 kova_sdk。')}</div></div>`
}

function home() {
  return `<section class="hero"><div class="wrap split">
    <div class="pitch">
      <div class="nameplate"><h1>Taut-Lang</h1><a class="release" href="${github('taut')}/releases/tag/v${projects.taut.version}">v${projects.taut.version}${icon('external')}</a></div>
      <strong>${t('One language, one verified stack — from compiler & codegen to OS & runtimes.', '一门语言，一整套可验证技术栈——从编译器、后端到微内核与多语言运行时。')}</strong>
      <p>${t('Taut is a zero-GC systems language whose compile-time proofs delete runtime checks and stop concurrency bugs before release. Together with its Pure-Taut backend Kova, it powers C/C++, Go, Python, WebAssembly, and a bare-metal microkernel.', 'Taut 是无 GC 的系统编程语言，用编译期证明删掉运行时检查，并在发版前拦截并发与内存缺陷。基于纯 Taut 编写的零 LLVM 后端 Kova，这套生态覆盖 C/C++、Go、Python、WebAssembly 与裸机微内核。')}</p>
      <div class="actions">${tryButton}<a class="btn" href="${guide}">${icon('book')}${t('Why formal proofs pay off', '形式化有何收益')}</a>${installButton('taut')}<a class="morelink" href="/taut/">${t('Explore Taut', '了解 Taut')}${icon('arrow')}</a></div>
    </div>
    <div class="illustration">${stack}</div>
  </div></section>
  <section id="ecosystem" class="wrap section">
    <div id="map" class="heading"><h2>${t('Ecosystem · 9 projects', '生态全景 · 9 个项目')}</h2>
      <div class="switcher" role="group" ${label('Layout', '布局')}>
        <button data-view="cards" aria-pressed="true">${icon('grid')}${t('Grid', '网格')}</button>
        <button data-view="map" aria-pressed="false">${icon('map')}${t('Map', '关系图')}</button>
      </div>
    </div>${cards(keys)}${pathways()}
  </section>
  <section class="band"><div class="wrap section">
    <div class="heading"><h2>${t('Formal verification with concrete engineering ROI', '看得见收益的形式化验证')}</h2>
      <a class="morelink" href="${guide}">${t('Full guide & live lab', '完整指南与实时试错')}${icon('arrow')}</a>
    </div>
    <p class="band-lead">${t('You write ordinary code by default. Taut turns compile-time proofs into faster binaries, catches multi-thread bugs before shipping, and only asks for extra annotations when a module actually needs them.', '平时只需写普通代码。Taut 把编译期证明直接变成更快的机器码，把“上线才炸”的并发缺陷拦在合并前，只在真正关键的模块按需投入契约或模型检查。')}</p>
    <div class="roi-grid home-roi">
      <div class="roi-card">
        <span class="kicker">${t('Proofs → Performance', '证明直接换性能')}</span>
        <strong class="stat">1.33× · 0 B</strong>
        <p>${t('Proved bounds and overflow checks disappear from native code (5,444 bounds + 13,380 overflow checks deleted in Kova; -46.5% traps in Carve), while ghost & nominal type wrappers erase to 0 bytes.', '证出合法的越界与溢出检查直接从机器码删掉（Kova 删去 5,444 越界 + 13,380 溢出检查，Carve 降 46.5% 陷阱），ghost 与名义 type 运行时 0 字节。')}</p>
      </div>
      <div class="roi-card">
        <span class="kicker">${t('Security by default', '默认安全边界')}</span>
        <strong class="stat">0C / 0H / 0M</strong>
        <p>${t('Zero-annotation safety plus nominal type, @linear and @verify.gate guardrails delivered 0 Critical / 0 High / 0 Medium on Keel’s independent Red-Team audit and 0 escaped OOB/overflows across ~295k LOC.', '零注解安全基线配名义 type、@linear 与 @verify.gate 护栏：Keel 独立红队审计 0 严重/0 高危/0 中危，~29.5 万行纯 Taut 代码零越界零溢出漏网。')}</p>
      </div>
      <div class="roi-card">
        <span class="kicker">${t('4-step progressive effort', '4 级按需投入')}</span>
        <strong class="stat">L0 → L1 → L2 → L3</strong>
        <p>${t('Start at L0 (0 extra lines), add a few type contracts at L1, exhaustively model-check real step() code at L2, or export 0-sorry Lean 4 receipts at L3.', '从 L0 零注解起步，L1 写几行类型契约，L2 用真实 step() 穷举并发交错，L3 仅在核心内核导出零 sorry Lean 4 与 SHA-256 收据。')}</p>
      </div>
    </div>
    <div class="split mini mini-divider">
      <div><h3>${t('Try it in 5 seconds: can a battery read 101%?', '5 秒体验：电量能到 101% 吗？')}</h3>
      <p>${t('Use 42% of a charge and 58% remains — proven at compile time with zero runtime checks. Change 42 to 101 and watch Taut reject the call before anything runs.', '用掉 42%，还剩 58%——编译期直接证出且零运行时检查。把 42 改成 101，看编译器在运行前如何精准拦下。')}</p>
      <div class="actions"><a class="btn primary" href="${lab}?example=invalid">${t('Try 101 in browser', '浏览器试试 101')}${icon('arrow')}</a><a class="btn" href="${guide}">${t('See all 4 levels', '看懂 4 级验证与案例')}</a></div></div>
      ${snippet('percent.taut', percent.replace('(42)', '(101)'))}
    </div>
  </div></section>`
}

const copyButton = `<button class="copy" ${label('Copy code', '复制代码')}>${icon('copy')}${icon('check')}</button>`
export function snippet(file, code, download = false) {
  return `<div class="sample"><div class="file"><span>${file}</span>
    ${download ? `<a href="/samples/${file}" download ${label('Download', '下载')}>${icon('download')}</a>` : ''}${copyButton}</div>
    <pre tabindex="0"><code>${highlight(code)}</code></pre></div>`
}
export const command = (text) =>
  `<div class="command"><pre tabindex="0"><code>${escapeText(text)}</code></pre>${copyButton}</div>`

function installation(key, p) {
  const platforms = installers[key]
  const sample = platforms || p.sample
  return `<div class="setup">
    ${platforms ? '' : `<p class="deps">${t('For macOS and Linux, install', '在 macOS 或 Linux 上准备')} <a href="/taut/#install">Taut</a> · <a href="/kova/#install">Kova</a> · Git${p.deps ? ' · ' + p.deps : ''}</p>`}
    <div class="steps">
      ${
        platforms
          ? `<div class="switcher platforms" role="group" ${label('Platform', '系统平台')}>${Object.keys(
              platforms
            )
              .map((os, i) => `<button data-os="${os}" aria-pressed="${i === 0}">${os}</button>`)
              .join('')}</div>
      ${Object.entries(platforms)
        .map(([os, cmd], i) => `<div data-platform="${os}" ${i ? 'hidden' : ''}>${command(cmd)}</div>`)
        .join('')}`
          : command(`git clone ${github(key)}.git
cd ${p.repo || key}
${p.build}`)
      }
      <h3>${t('First run', '动手试试')}</h3>
      ${sample ? `<p>${t('Download', '下载')} <a download href="/samples/${p.file}">${p.file} ${icon('download')}</a>${t(' and run these commands in the same directory.', '，在文件所在的目录运行以下命令。')}</p>` : ''}
      ${command(p.try)}<p>${t(...p.result)}</p>
      ${platforms ? external(github(key) + '/releases', t('All releases', '所有版本')) : ''}
    </div></div>`
}

function wasmExample() {
  return `<div class="wasm-demo">
    <form id="add" data-wasm="/samples/add.wasm">
      <input type="number" aria-label="x" required min="-2147483648" max="2147483647" value="19">
      + <input type="number" aria-label="y" required min="-2147483648" max="2147483647" value="23">
      = <output aria-live="polite">…</output>
    </form>
    <small>${t('Compiled by Kova · Runs in your browser’s Wasm engine', 'Kova 预编译 · 由浏览器的 Wasm 引擎执行')}</small>
  </div>`
}

const sections = (id, chapter) => [
  ['overview', 'Overview', '概览'],
  ['design', ...chapter.design],
  [
    'install',
    ...(id === 'keel'
      ? ['Boot in QEMU', '启动内核']
      : id === 'kit'
        ? ['Getting started', '安装与测试']
        : ['Getting started', '安装与运行']),
  ],
  ['examples', 'Examples', '代码示例'],
  [
    'benchmarks',
    ...(id === 'kit'
      ? ['Packages', '模块索引']
      : id === 'p9ir'
        ? ['Coverage', '覆盖范围']
        : id === 'keel'
          ? ['Image size', '镜像大小']
          : ['Benchmarks', '性能基准']),
  ],
  ['verification', 'Verification', '验证方法'],
  ['uses', 'Use cases', '应用实例'],
  ['resources', 'Community', '参与项目'],
]

function manualLinks(id, currentPath = '') {
  return chapters[id].docs
    .map(([en, zh, path, short]) => {
      const title = short ? `<span class="full">${en}</span><span class="short">${short}</span>` : en
      const href = resolveDoc(id, path)
      if (href.startsWith('/'))
        return `<a href="${href}" ${isCurrent(currentPath && href === currentPath)}>${t(title, zh)}${icon('arrow')}</a>`
      return external(href, t(title, zh))
    })
    .join('')
}

export function manuals(id, name, currentPath = '') {
  const title = [name + ' docs', name + ' 文档']
  return `<nav id="docs" ${label(...title)}><div class="wrap">
    <strong>${icon('book')}${t(...title)}</strong>
    <div class="manuals">${manualLinks(id, currentPath)}</div>
  </div></nav>`
}

export function contents(id, list) {
  return `<aside class="contents">
    <button id="toc-toggle" aria-expanded="false" aria-controls="local">${icon('menu')}<span></span>${icon('down')}</button>
    <nav id="local" ${label('On this page', '页内导航')}>
      <div class="toc-label">${t('On this page', '本页目录')}</div>
      ${list.map(([hash, en, zh], index) => `<a href="#${hash}" ${index ? '' : 'aria-current="location"'}><span class="num">${String(index + 1).padStart(2, '0')}</span>${t(en, zh)}</a>`).join('')}
      <div class="repo-links">${external(github(id), t('Source', '源代码'))}${external(github(id) + '/issues', t('Issues', '问题讨论'))}
       ${id === 'taut' ? `<a href="${lab}">${t('Playground', '在线运行')}${icon('arrow')}</a>` : ''}
      </div>
    </nav>
  </aside>`
}

function intro(id, p, chapter, hasWasmExample) {
  const action =
    id === 'taut'
      ? tryButton
      : installers[id]
        ? installButton(id, true)
        : `<a class="btn primary" href="#install">${icon('terminal')}${t('Get started', '快速开始')}</a>`
  return `<div class="detail"><div class="pitch">
    <div class="nameplate"><h1>${p.name}</h1>
      ${p.version ? `<a class="release" href="${github(id)}/releases/tag/v${p.version}">v${p.version}${icon('external')}</a>` : ''}</div>
    <strong>${t(...p.role)}</strong><p>${t(...chapter.intro)}</p>
    <div class="actions">${action}${id === 'taut' ? installButton(id) : `<a class="morelink" href="#examples">${t('Examples', '看示例')}${icon('arrow')}</a>`}</div>
  </div>
  <div class="example ${id}Example">${snippet(p.file, p.code, installers[id] || p.sample)}
    ${hasWasmExample && (id === 'kova' || id === 'wasmvm') ? wasmExample() : ''}</div>
  </div>`
}

function design(chapter) {
  return `<dl class="rows">${chapter.concepts.map(([en, zh, a, b]) => `<div><dt>${t(en, zh)}</dt><dd>${t(a, b)}</dd></div>`).join('')}</dl>`
}

function recipes(id, chapter) {
  return `<div class="recipes">
    <div class="recipe-buttons" role="group" ${label('Examples', '示例选择')}>${chapter.recipes.map(([a, b], i) => `<button data-recipe="${i}" aria-pressed="${!i}" aria-controls="example-${i}">${t(a, b)}</button>`).join('')}</div>
    ${chapter.recipes
      .map(([, , en, zh, code, path], i) => {
        const url = resolveDoc(id, path)
        const inBrowser = path.startsWith(lab)
        const block =
          code.startsWith('record ') || code.startsWith('import ')
            ? snippet(id === 'kit' ? 'try.taut' : 'point.taut', code)
            : command(code)
        const link = inBrowser
          ? `<a href="${path}">${t('Run in Playground', '在浏览器运行')}${icon('arrow')}</a>`
          : url.startsWith('/')
            ? `<a href="${url}" download>${icon('download')}${path.split('/').pop()}</a>`
            : external(url, path)
        return `<div id="example-${i}" class="recipe" ${i ? 'hidden' : ''}><p>${t(en, zh)}</p>${block}${link}</div>`
      })
      .join('')}</div>`
}

function checks(id, chapter) {
  const link =
    id === 'taut' ? `<a class="guide-link" href="${guide}">${t(...guideTitle)}${icon('arrow')}</a>` : ''
  return `${link}<dl class="rows">${chapter.checks.map(([en, zh, a, b, path]) => `<div><dt>${external(resolveDoc(id, path), t(en, zh))}</dt><dd>${t(a, b)}</dd></div>`).join('')}</dl>`
}

function cases(id, chapter) {
  return `<div class="cases">${chapter.cases
    .map(([en, zh, a, b, path]) => {
      const href = resolveDoc(id, path)
      const internal = href.startsWith('/')
      return `<a href="${href}" ${internal ? '' : 'target="_blank" rel="noopener"'}>
    <strong>${t(en, zh)}${icon(internal ? 'arrow' : 'external')}</strong><p>${t(a, b)}</p></a>`
    })
    .join('')}</div>`
}

function resources(id) {
  const url = github(id)
  return `<div class="resources">
    <p>${t('To report a bug, include the smallest example you can run, your platform and the complete output.', '反馈问题时，请附上能复现问题的最小示例、运行平台和完整输出。')}</p>
    <div class="community">${external(url, t('Source', '源代码'))}${external(url + '/issues', t('Issues', '问题讨论'))}${external(url + '/pulls', t('Pull requests', '参与开发'))}</div>
    <div class="related">${t('Related', '相关项目')} ${projects[id].related.map(chip).join('')}</div></div>`
}

function project(key, hasWasmExample, report) {
  const p = projects[key],
    chapter = chapters[key],
    list = sections(key, chapter)
  const body = {
    overview: intro(key, p, chapter, hasWasmExample),
    design: design(chapter),
    install: installation(key, p),
    examples: recipes(key, chapter),
    benchmarks: `<div data-report="${key}">${reportHTML(key, report)}</div>`,
    verification: checks(key, chapter),
    uses: cases(key, chapter),
    resources: resources(key),
  }
  return `${manuals(key, p.name)}<div class="wrap reader">${contents(key, list)}<article>
    ${list
      .map(
        ([hash, en, zh], i) => `<section class="chapter" id="${hash}">
      ${i ? `<h2><a href="#${hash}">${t(en, zh)}</a></h2>` : ''}
      ${body[hash]}</section>`
      )
      .join('')}
  </article></div><script src="/report.mjs" type="module"></script>`
}

// ---------- Rewritten Formal Verification Page (/taut/verification/) ----------

function returnsSection() {
  return `<a href="/taut/" class="back">← Taut</a>
  <h1>${t(...guideTitle)}</h1>
  <p class="lead">${t('You do not need to be a formal-methods expert to use Taut. Write ordinary code first — the compiler turns proofs into deleted runtime checks, catches multi-thread bugs before shipping, and enforces security boundaries automatically.', '不需要成为形式化专家也能用好 Taut。平时只管写普通代码——编译器会把证明直接换成“删掉运行时检查”的性能红利，在发版前拦截并发与内存缺陷，并自动守住安全边界。')}</p>
  <div class="roi-grid">${returnsPillars
    .map(
      (p) => `<div class="roi-card">
    <span class="kicker">${t(...p.kicker)}</span>
    <strong class="stat">${t(...p.stat)}</strong>
    <span class="roi-caption">${t(...p.caption)}</span>
    <p>${t(...p.body)}</p>
  </div>`
    )
    .join('')}</div>
  <div class="actions">
    <a class="btn primary" href="#lab">${icon('play')}${t('Try the live lab', '马上在浏览器试错')}</a>
    <a class="btn" href="#ladder">${t('See the 4-step ladder', '看懂 4 级按需阶梯')}</a>
    <a class="morelink" href="${lab}">${t('Open full Playground', '打开完整 Playground')}${icon('arrow')}</a>
  </div>`
}

function ladderSection() {
  return `<h2><a href="#ladder">${t('The 4-step progressive ladder', '按需投入的 4 级阶梯：平时只需写普通代码')}</a></h2>
  <p class="section-intro">${t('Most everyday code stays at L0 or L1 with near-zero effort. Only concurrent protocols and security-critical kernels climb to L2 and L3.', '绝大多数日常业务停在 L0 或 L1 即可，几乎零额外心智负担；只有并发状态机和核心基础设施才按需升到 L2 与 L3。')}</p>
  <div class="ladder">${ladderSteps
    .map(
      (s) => `<div class="ladder-step">
    <div class="ladder-head">
      <span class="level-tag">${s.level}</span>
      <div><h3>${t(...s.title)}</h3><span class="effort">${t(...s.effort)}</span></div>
      <a class="ladder-jump" href="${s.jump}">${t(...s.jumpLabel)}${icon('arrow')}</a>
    </div>
    <dl class="ladder-body">
      <div><dt>${t('What you write', '你要写什么')}</dt><dd>${t(...s.write)}</dd></div>
      <div><dt>${t('What Taut proves', '编译器证什么')}</dt><dd>${t(...s.prove)}</dd></div>
      <div><dt>${t('Direct payoff', '直接收益')}</dt><dd class="payoff-dd">${t(...s.payoff)}</dd></div>
    </dl>
  </div>`
    )
    .join('')}</div>`
}

function incidentsSection() {
  return `<h2><a href="#incidents">${t('Real bugs stopped before shipping', '真实生产缺陷拦截实录')}</a></h2>
  <p class="section-intro">${t('Every incident below comes from our own production compilers, runtimes, and microkernel — showing how static checks and proofs turn painful production outages into compile-time diagnostics.', '以下案例全部来自我们自己的编译器、多语言运行时与微内核研发一线——看形式化如何把最难排查的线上事故变成编译期报错。')}</p>
  <div class="incident-grid">${incidents
    .map(
      (item) => `<div class="incident">
    <div class="incident-head"><span class="incident-id">${item.id}</span><span class="incident-repo">${item.repo}</span></div>
    <h3>${t(...item.title)}</h3>
    <dl class="incident-flow">
      <div><dt class="tag-bad">${t('Buggy pattern', '踩坑现场')}</dt><dd>${t(...item.before)}</dd></div>
      <div><dt class="tag-mid">${t('How Taut caught it', '如何拦住并锁死')}</dt><dd>${t(...item.caught)}</dd></div>
      <div><dt class="tag-ok">${t('Production outcome', '最终结果')}</dt><dd>${t(...item.outcome)}</dd></div>
    </dl>
  </div>`
    )
    .join('')}</div>`
}

function formatSnippetCode(id, excerpt = false) {
  const src = files[id]
  if (!excerpt) return src
  const predicate = src
    .slice(
      src.indexOf('pub pure fn ' + (id === 'atomic' || id === 'race' ? 'one_ticket' : 'no_stale_write')),
      src.indexOf('@verify.')
    )
    .trim()
  const branch = src
    .match(/(?:SellB|LateWrite) => if[^]+?else \{ Err\(\w+\) \}/)[0]
    .replaceAll('\n            ', '\n')
  return predicate + '\n\n// StateMachine.step\n' + branch
}

function codePanel(variant, excerpt, hidden = false) {
  const code = formatSnippetCode(variant.id, excerpt)
  const fileLabel = excerpt
    ? `${variant.id}.taut · ${t('excerpt', '节选')}`
    : `${variant.id}.taut`
  return `<div class="sample" data-code-panel="${variant.id}" ${hidden ? 'hidden' : ''}><div class="file"><span>${fileLabel}</span>
    <a download href="/samples/${variant.id}.taut" ${label('Download full source', '下载完整源码')}>${icon('download')}</a>${copyButton}</div>
    <pre tabindex="0"><code>${highlight(code)}</code></pre></div>`
}

function labCard(c, index) {
  const initial = c.startBuggy && c.buggy ? c.buggy : c.fixed
  const hasPair = Boolean(c.buggy)
  const variantBar = hasPair
    ? `<div class="variant-bar"><div class="switcher" role="group" ${label('Compare fixed and buggy code', '切换通过版与报错版')}>
        <button data-variant="fixed" data-sample="${c.fixed.id}" data-ok="${c.fixed.ok ? '1' : '0'}" data-status-en="${escapeText(c.fixed.status[0])}" data-status-zh="${escapeText(c.fixed.status[1])}" aria-pressed="${initial === c.fixed}">${t(...c.fixed.label)}</button>
        <button data-variant="buggy" data-sample="${c.buggy.id}" data-ok="${c.buggy.ok ? '1' : '0'}" data-status-en="${escapeText(c.buggy.status[0])}" data-status-zh="${escapeText(c.buggy.status[1])}" aria-pressed="${initial === c.buggy}">${t(...c.buggy.label)}</button>
      </div><span class="live-badge">${c.browser ? 'Taut · Wasm' : 'CLI · Z3 / Lean 4'}</span></div>`
    : ''
  const playTarget = guidePresets[initial.id]
    ? `<a class="play-link" href="${lab}?example=${initial.id}">${t('Open in Playground', '在 Playground 打开')}${icon('arrow')}</a>`
    : ''
  const cliLine = !c.browser
    ? command(`taut check ${initial.id}.taut${c.cliArgs ? ' ' + c.cliArgs : ''}`)
    : ''
  return `<div class="lesson" id="case-${c.id}" data-browser="${c.browser ? '1' : '0'}" data-fixed="${c.fixed.id}" ${c.buggy ? `data-buggy="${c.buggy.id}"` : ''} ${index ? 'hidden' : ''}>
    <div class="lesson-copy">
      <div class="lesson-meta"><span class="level-tag">${c.level}</span><h3>${t(...c.title)}</h3></div>
      <dl class="callout-list">
        <div><dt>${t('What breaks', '容易踩的坑')}</dt><dd>${t(...c.breaks)}</dd></div>
        <div><dt>${t('What Taut catches', '编译器如何拦住')}</dt><dd>${t(...c.catches)}</dd></div>
        <div><dt>${t('Direct payoff', '直接收益')}</dt><dd>${t(...c.payoff)}</dd></div>
      </dl>
      <div class="finding ${initial.ok ? 'success' : 'failure'}" data-status aria-live="polite">${icon(initial.ok ? 'check' : 'close')}<span>${t(...initial.status)}</span></div>
      <div class="example-links">${playTarget}<a class="dl-link" href="/samples/${initial.id}.taut" download>${icon('download')}<span>${initial.id}.taut</span></a></div>
      ${cliLine}
    </div>
    <div class="lesson-code">
      ${variantBar}
      ${codePanel(c.fixed, c.excerpt, initial !== c.fixed)}
      ${c.buggy ? codePanel(c.buggy, c.excerpt, initial !== c.buggy) : ''}
    </div>
  </div>`
}

function labSection() {
  return `<h2><a href="#lab">${t('Interactive live lab (runs Pure-Taut Wasm32 in your browser)', '浏览器实时动手试错（调用真实纯 Taut Wasm32 编译器）')}</a></h2>
  <p class="section-intro">${t('Nothing in the Wasm lab is mocked. Flip between Buggy and Fixed to watch the Pure-Taut Wasm32 compiler delete bounds & division checks or reject @linear double-use, bypassed @verify.gate sinks, and ghost leaks in real time — plus inspect CLI-verified L2 model checks and L3 Lean 4 receipts.', '浏览器试错区接入真实的纯 Taut Wasm32 编译器，绝非静态假演示。切换“报错版 / 通过版”，亲眼看编译器消除越界与除零检查，或实时拦住 @linear 重复消费、绕过 @verify.gate 门禁与 ghost 泄漏；下方同时提供本地 CLI 实测的 L2 并发反例与 L3 Lean 4 收据。')}</p>

  <div class="lab-block lab-explorer">
    <div class="lesson-head">
      <h3>${t('Explore all 4 levels: flip Buggy ↔ Fixed', '按 4 级阶梯逐个试错：切换通过版 / 报错版')}</h3>
      <div class="switcher lab-tabs" role="group" ${label('Choose example', '选择场景')}>
        ${labCases.map((c, i) => `<button data-case="${c.id}" aria-pressed="${i === 0}" aria-controls="case-${c.id}">${t(...c.tab)}</button>`).join('')}
      </div>
    </div>
    ${labCases.map((c, i) => labCard(c, i)).join('')}
  </div>

  <div class="lab-block">
    <div class="lab-block-head">
      <span class="level-tag">L2</span>
      <div>
        <h3>${t('Concurrent model check (CLI): why two desks oversell the last ticket', 'L2 并发模型检查（CLI 实测）：两个窗口为何会把最后一张票卖两次')}</h3>
        <p>${t('Unit tests run Desk A then Desk B and pass 100% of the time. Native taut check explores all interleavings of your real step() function and prints the exact 4-step race — or proves all 7 states (12 transitions) safe once fixed.', '普通单元测试先跑窗口 A 再跑窗口 B，永远绿灯；本地 taut check 直接穷举真实 step() 的所有交错，4 步还原超卖现场——修复后一次证完 7 个可达状态与 12 次转换。')}</p>
      </div>
    </div>
    <div class="ticket" id="ticket">
      <div class="policy">
        <div class="switcher" role="group" ${label('Sale rule', '出票规则')}>
          <button data-mode="race" aria-pressed="true">${t('Buggy · Use prior read', '报错版 · 沿用查票结果')}</button>
          <button data-mode="atomic" aria-pressed="false">${t('Fixed · Recheck at sale', '通过版 · 出票时原子复查')}</button>
        </div>
        <span class="live-badge">CLI · <code id="ticket-cmd">taut check race.taut</code></span>
      </div>
      <div class="sequence" aria-live="polite">
        <p id="verdict">${t('E0950 · Double sale caught after exploring 8 states', 'E0950 · 探索 8 个状态后拦住一票两卖')}</p>
        <div id="trace"></div>
      </div>
      <div class="ticket-code">
        <code>SellB =&gt; <span class="tok-key">if</span> self.b<span id="guard" hidden> &amp;&amp; self.sold == 0</span></code>
        <a id="ticket-download" href="/samples/race.taut" download>race.taut</a>
      </div>
    </div>
  </div>`
}

function boundariesSection() {
  return `<h2><a href="#boundaries">${t('Honest scope, boundaries & independent audit', '诚实的边界：能证什么、不能证什么 & 独立复核')}</a></h2>
  <p class="section-intro">${t('Formal verification is a power multiplier, not magic. Knowing exactly where static proofs stop is what makes them trustworthy in production.', '形式化验证不是银弹。明确说出它能保证什么、不能替代什么，工程团队才能放心把它用在生产系统里。')}</p>
  <div class="boundary-grid">
    <div class="boundary-col good-col">
      <h3>${icon('check')}${t('What static proofs guarantee', '静态证明能保证什么')}</h3>
      <ul>
        <li>${t('<strong>Bounds, division & overflow safety</strong>: 0 escaped bugs across ~295k LOC of verified Pure-Taut code, plus automatic deletion of proven runtime checks.', '<strong>越界、除零与溢出安全</strong>：~29.5 万行已验证纯 Taut 代码零漏网，并自动删掉已证合法的运行时检查。')}</li>
        <li>${t('<strong>Nominal & resource discipline</strong>: nominal type declarations (type Port = Int where ...) stop ID/FD/unit confusion, @linear blocks double-use/double-free (E0821), @lock.lattice prevents AB-BA deadlocks (E0953), and @verify.gate enforces security gates (E0763).', '<strong>名义类型与资源约束</strong>：名义 type 声明（type Port = Int where ...）防止句柄/单位混用，@linear 杜绝重复消费（E0821），@lock.lattice 防死锁（E0953），@verify.gate 强制安全门禁（E0763）。')}</li>
        <li>${t('<strong>Finite-model concurrency protocols</strong>: ExhaustiveInModel covers every reachable interleaving from the specified initial state and events (BFS / Source-DPOR).', '<strong>有限模型并发协议</strong>：ExhaustiveInModel 覆盖给定初态与事件集下的全部可达交错状态（BFS / Source-DPOR）。')}</li>
        <li>${t('<strong>Zero-trust independent replay</strong>: 64-bit QF_BV lowering checks (MIR → LLVM / KIR) and standalone zero-sorry Lean 4 proof export with SHA-256 receipts.', '<strong>零信任独立复核</strong>：64 位 QF_BV 降级翻译验证（MIR → LLVM / KIR）与零 sorry 独立 Lean 4 证明及 SHA-256 收据。')}</li>
      </ul>
    </div>
    <div class="boundary-col limit-col">
      <h3>${icon('close')}${t('What still needs tests, fuzzing & CI', '仍必须靠测试、Fuzzing 与跨平台 CI')}</h3>
      <ul>
        <li>${t('<strong>Unmodeled OS, linker & hardware quirks</strong>: CPU errata, ld64/glibc/Win64 behavior and third-party C libraries are outside pure logic until explicitly modeled and tested in cross-OS CI.', '<strong>未建模的操作系统、链接器与硬件怪癖</strong>：CPU 勘误、ld64/glibc/Win64 行为与第三方 C 库在写入模型前仍需跨平台 CI 与 ABI 模糊测试。')}</li>
        <li>${t('<strong>External durability & physics</strong>: Disk fsync semantics, database transaction atomicity, and network partitions live outside the process boundary.', '<strong>进程之外的持久化与物理世界</strong>：磁盘 fsync、数据库事务原子性与网络分区不在单进程静态模型覆盖之内。')}</li>
        <li>${t('<strong>Specification bugs</strong>: A solver proves the contract you wrote — if the formula itself misses a business requirement, differential tests and review must catch it.', '<strong>规格写错本身</strong>：求解器只证明你写下的公式；如果契约本身漏掉业务要求，仍需对照测试与评审把关。')}</li>
        <li>${t('<strong>Explicit trust boundaries</strong>: unsafe FFI, @verify.skip, and solver assumptions are never hidden — they are recorded explicitly in every SHA-256 verification receipt.', '<strong>显式可信边界</strong>：unsafe FFI、@verify.skip 与求解器假设绝不隐藏，全部明文记入 SHA-256 验证收据供审查。')}</li>
      </ul>
    </div>
  </div>
  <div class="d53-note">
    <strong>${t('D-53 Strict Layer Separation', 'D-53 严格分层汇报原则')}</strong>
    <p>${t('Taut receipts always report L0-Fast, L1-Z3, L2 ModelCheck, L3 Lean 4 Direct, L3 Lean 4 Metatheory, and @verify.pin counts separately. Heterogeneous proof layers are never summed into one inflated headline number.', 'Taut 验证收据始终将 L0-Fast、L1-Z3、L2 模型检查、L3 Lean 4 直出定理、L3 Lean 4 元理论与 @verify.pin 分层独立列报，绝不把异构证明层混加成一个注水总数。')}</p>
  </div>

  <details class="audit"><summary>${t('Inspect compiler checks & proof elision', '查看编译器证明明细与检查消除统计')}${icon('down')}</summary>
    <p>${t('List proofs per function, inspect bounds/overflow checks removed, and verify MIR lowering (checked overflow is always on by default).', '按函数列出证明来源、已消除的越界/溢出检查数，并启用 MIR CFG 校验（溢出安全检查默认始终开启）。')}</p>
    ${command('taut check page.taut --profile-proofs\ntaut check batch.taut --mir-verify')}
  </details>
  <details class="audit"><summary>${t('Replay batch.taut proofs independently with Lean 4', '用独立 Lean 4 内核复核 batch.taut 的 3 条证明与收据')}${icon('down')}</summary>
    <p>${t('With Taut, Z3 and Lean 4 installed, export the three loop obligations of batch.taut, replay them offline in Lean 4 (0 sorry), and diff receipts across commits.', '安装 Taut、Z3 与 Lean 4 后，可导出 batch.taut 的初始化、单步保持与退出三条命题，在 Lean 4 离线复核并通过 receipt diff 对比每次改动。')}</p>
    ${command('taut check batch.taut --mir-verify --export-lean4 proofs --receipt-out batch.json\ntaut verify-proofs proofs --solver lean4\ntaut receipt inspect batch.json')}
    <p>${t('Compare specifications and trust assumptions with <code>taut receipt diff old.json new.json</code>.', '用 <code>taut receipt diff old.json new.json</code> 精确比对规格哈希与可信假设变化。')}</p>
    <div class="example-links"><span>Taut ${receipt.compiler_version} · Lean 4</span>
    ${['TautSpec.lean', 'lean4_manifest.json', 'batch.json'].map((file) => `<a href="/data/verification/${file}" download>${icon('download')}${file}</a>`).join('')}</div>
  </details>
  <details class="audit"><summary>${t(...stockExample.title)}${icon('down')}</summary>
    <p>${t(...stockExample.body)}</p>
    ${snippet('stock.taut', files.stock, true)}
    ${command('taut check stock.taut\ntaut check shortage.taut')}
    <div class="example-links"><a href="/samples/shortage.taut" download>${icon('download')}shortage.taut (E0414)</a></div>
  </details>
  <details class="audit"><summary>${t('Add a zero-byte ghost proof step', '用 0 字节 ghost 块补充中间证明步骤')}${icon('down')}</summary>
    <p>${t('Use assert inside ghost to guide the prover on an intermediate fact. Taut erases the entire ghost block to 0 bytes before codegen.', '在 ghost 块里用 assert 提示中间结论；进入代码生成前，编译器将整个 ghost 块擦除为 0 字节。')}</p>
    ${snippet('refund.taut', files.refund, true)}
    ${command('taut check refund.taut')}
  </details>
  <div class="example-links">${installButton('taut')}${external(github('taut') + '/blob/main/docs/formal-verification-best-practices.md', t('Verification best practices', '验证实践指南'))}
  ${external(github('taut') + '/blob/main/docs/THREAT_MODEL.md', t('Trust assumptions & TCB', '可信边界与 TCB'))}</div>`
}

function verification() {
  const render = {
    returns: returnsSection,
    ladder: ladderSection,
    incidents: incidentsSection,
    lab: labSection,
    boundaries: boundariesSection,
  }
  return `${manuals('taut', 'Taut', guide)}
    <div class="wrap reader">${contents('taut', guideSections)}<article class="verification">
      ${guideSections.map(([id]) => `<section class="chapter" id="${id}">${render[id]()}</section>`).join('')}
    </article></div><script src="/verification.mjs" type="module"></script>`
}

export const presets = {
  percent: { name: ['Percentage (L0/L1)', '百分比（通过）'], code: percent },
  invalid: { name: ['Out of range 101 (E0411 / E0410)', '越界调用 101（E0411 / E0410）'], code: percent.replace('(42)', '(101)') },
  factorial: {
    name: ['Recursion', '递归'],
    code: `fn factorial(n Int) Int {
    if n <= 1 { 1 } else { n * factorial(n - 1) }
}

pub fn main() Int {
    print(factorial(6))
    0
}`,
  },
  value: {
    name: ['Value semantics', '值语义'],
    code: `record Point {
    x Int
    y Int
}

pub fn main() Int {
    let start = Point { x = 2, y = 4 }
    var end = start
    end.x = 9
    print(start.x)
    print(end.x)
    0
}`,
  },
  ...guidePresets,
}

function playground() {
  return `<div class="wrap lab section">
    <h1>${t('Taut Playground', '在线验证 Taut')}</h1>
    <p>${t('Edit the code and verify, inspect SSA MIR, or format it locally inside your browser using the Pure-Taut Wasm32 compiler (0 imports, Perceus live=0). Includes L0 + Farkas/BV proof kernel, @linear, @verify.gate, and ghost non-interference; full Z3 SMT, @verify.model_check, and Lean 4 export run via the native CLI.', '代码在浏览器本地由纯 Taut Wasm32 编译器（零导入、Perceus live=0）完成验证、SSA MIR 检查与格式化，内建 L0 + Farkas/BV 证明内核、@linear、@verify.gate 与 ghost 非干扰校验；完整 Z3 求解、并发模型检查与 Lean 4 导出可使用本地命令行。')}</p>
    <div class="workbench">
      <div class="toolbar">
        <select id="preset" ${label('Example', '示例')}>${Object.entries(presets)
          .map(([id, p]) => `<option value="${id}" data-label-zh="${p.name[1]}">${p.name[0]}</option>`)
          .join('')}</select>
        <button id="reset" ${label('Restore example', '还原示例')}>${icon('refresh')}</button>
        <button id="mir" class="btn">${t('MIR', 'MIR')}</button>
        <button id="format" class="btn">${t('Format', '格式化')}</button>
        <button id="check" class="btn primary">${icon('play')}${t('Check', '检查')}</button>
      </div>
      <div class="workspace">
        <div class="editor">
          <pre id="numbers" aria-hidden="true"></pre>
          <pre id="paint" aria-hidden="true"></pre>
          <textarea id="source" spellcheck="false" autocorrect="off" autocapitalize="off" autocomplete="off" wrap="off" aria-label="Taut">${percent}</textarea>
        </div>
        <div class="report"><h3>${t('Output', '输出')}</h3><div id="output" role="status" aria-live="polite"></div></div>
      </div>
      <div class="help"><button id="swap">${t('Try 101', '试试 101')}${icon('arrow')}</button><span>Ctrl / ⌘ + Enter</span></div>
    </div>
    <div class="exit">${installButton('taut')}<a href="${guide}">${t('Formal verification guide', '形式化验证指南')}${icon('arrow')}</a><a href="/taut/guide/">${t('Language guide', '语言指南')}${icon('arrow')}</a></div>
    <script type="module" src="/lab.mjs"></script>
  </div>`
}

function notFound() {
  return `<section class="wrap section">
    <p class="kicker">HTTP 404</p>
    <h1>${t('This page moved or does not exist.', '该页面已移动或不存在。')}</h1>
    <p class="lead">${t('Taut language documentation, the Playground, and the Browser AI Demo live under <code>/taut/</code>. Legacy root URLs (<code>/playground/</code>, <code>/guide/</code>, <code>/spec/</code>, <code>/stdlib/</code>, <code>/syntax/</code>, <code>/cookbook/</code>, <code>/references/</code>, <code>/ai-demo/</code>, <code>/charts/</code>, <code>/docs/</code>) redirect automatically.', 'Taut 语言文档、在线演练场与浏览器 AI 演示均位于 <code>/taut/</code> 下；旧根路径链接（<code>/playground/</code>、<code>/guide/</code>、<code>/spec/</code>、<code>/stdlib/</code>、<code>/syntax/</code>、<code>/cookbook/</code>、<code>/references/</code>、<code>/ai-demo/</code>、<code>/charts/</code>、<code>/docs/</code>）会自动跳转。')}</p>
    <div class="actions"><a class="btn primary" href="/">${t('Ecosystem home', '返回生态首页')}</a><a class="btn" href="/taut/">Taut</a><a class="btn" href="/kova/">Kova</a><a class="btn" href="${guide}">${t('Verification', '形式化验证')}</a></div>
  </section>`
}

export const legacyRedirects = [
  ['playground', 'Taut Browser Playground', 'Taut 在线演练场', '/taut/playground/'],
  ['ai-demo', 'Taut Browser AI Demo', 'Taut 浏览器 AI 演示', '/taut/ai-demo/'],
  ['guide', 'Taut Getting Started Guide', 'Taut 入门指南', '/taut/guide/'],
  ['docs', 'Taut Documentation', 'Taut 文档', '/taut/guide/'],
  ['cookbook', 'Taut Cookbook', 'Taut 实用示例', '/taut/cookbook/'],
  ['spec', 'Taut Language Specification', 'Taut 语言规范', '/taut/spec/'],
  ['stdlib', 'Taut Standard Library', 'Taut 标准库', '/taut/stdlib/'],
  ['syntax', 'Taut Syntax Reference', 'Taut 语法速查', '/taut/syntax/'],
  ['references', 'Taut References', 'Taut 参考资料', '/taut/references/'],
  ['charts', 'Taut Benchmark Charts', 'Taut 性能图表', '/taut/charts/'],
]

export function redirectPage(slug, titleEn, titleZh, target) {
  const canonical = `${docs}${target}`
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>Redirecting to ${titleEn} | Taut-Lang</title>
  <link rel="canonical" href="${canonical}">
  <meta http-equiv="refresh" content="0; url=${target}">
  <script>window.location.replace(${JSON.stringify(target)} + window.location.search + window.location.hash);</script>
  <style>:root{color-scheme:light dark;font-family:system-ui,-apple-system,sans-serif;line-height:1.6}body{margin:0;padding:3rem 1.5rem;max-width:42rem;margin-inline:auto}a{color:inherit;font-weight:600}</style>
</head>
<body>
  <main>
    <h1>${titleEn} has moved</h1>
    <p>This section is now published at <a href="${target}">${target}</a>.</p>
    <p><a href="${target}">Continue to ${titleEn} (${titleZh})</a> &middot; <a href="/">Taut-Lang Ecosystem Portal</a></p>
  </main>
</body>
</html>
`
}

export const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 42" fill="#c33f18">${mark}</svg>`

export function renderDocument({
  projectKey,
  currentPath = '',
  title,
  desc,
  body,
  extraHead = '',
}) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="text-scale" content="scale">${extraHead}
  <title>${escapeText(title[0])}</title>
  <meta name="title-zh" content="${escapeText(title[1])}">
  <meta name="description" content="${escapeText(desc[0])}">
  <meta name="description-zh" content="${escapeText(desc[1])}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <script src="/preferences.js"></script>
  <link rel="stylesheet" href="/style.css">
  <script src="/site.js" defer></script>
</head>
<body>${header(projectKey, currentPath)}<main id="main">${body}</main>${footer}</body>
</html>`
}

export function page(key, hasWasmExample = false, report) {
  const p = projects[key]
  const title =
    key === 'verification'
      ? guideTitle
      : key === '404'
        ? ['Page Not Found — Taut-Lang', '页面未找到 · Taut-Lang']
        : p
          ? [p.name + ' — ' + p.role[0], p.name + ' · ' + p.role[1]]
          : key === 'home'
            ? [
                'Taut-Lang — One language, one verified stack',
                'Taut-Lang · 一门语言，一整套可验证技术栈',
              ]
            : ['Taut Playground', '在线验证 Taut']
  const desc =
    key === 'verification'
      ? guideDesc
      : key === '404'
        ? ['This Taut-Lang page moved or does not exist.', '该 Taut-Lang 页面已移动或不存在。']
        : p?.intro ||
          (key === 'home'
            ? [
                'Explore Taut, Kova and the formally verified compilers, runtimes and microkernel built with them.',
                '探索 Taut、Kova 以及用它们构建的 C/C++、Go、Python、Wasm 编译器、运行时与微内核。',
              ]
            : ['Verify, inspect MIR, and format Taut in your browser.', '在浏览器里验证、查看 MIR 并格式化 Taut。'])
  const legacy404Redirect =
    key === '404'
      ? `\n  <script>(function(){var m=/^\\/(playground|ai-demo|guide|cookbook|spec|stdlib|syntax|references|charts)(\\/.*)?$/.exec(location.pathname);if(m){location.replace('/taut/'+m[1]+(m[2]||'/')+location.search+location.hash);return}if(/^\\/docs(\\/.*)?$/.test(location.pathname)){location.replace('/taut/guide/'+location.search+location.hash)}})()</script>`
      : ''
  const mainContent = p
    ? project(key, hasWasmExample, report)
    : key === 'home'
      ? home()
      : key === 'verification'
        ? verification()
        : key === '404'
          ? notFound()
          : playground()
  return renderDocument({
    projectKey: key,
    currentPath: key === 'verification' ? guide : key === 'lab' ? lab : p ? `/${key}/` : '',
    title,
    desc,
    body: mainContent,
    extraHead: legacy404Redirect,
  })
}
