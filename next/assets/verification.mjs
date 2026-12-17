import { examples, url } from './examples.mjs'

const el = (id) => document.getElementById(id)
const t = (en, zh) => (document.documentElement.lang === 'en' ? en : zh)

// --- 1. Interactive 4-step Lab Tabs + Live Buggy <-> Fixed Pure-Taut Wasm Runner ---
const scenarios = [...document.querySelectorAll('[data-case]')]
let labWorker, labTimer
let labSeq = 0
const labResults = new Map()

function selectCase(button) {
  const section = button.closest('.lab-explorer') || button.closest('.chapter')
  for (const tab of section.querySelectorAll('[data-case]')) {
    tab.setAttribute('aria-pressed', String(button === tab))
    const panel = document.getElementById(tab.getAttribute('aria-controls'))
    if (panel) panel.hidden = button !== tab
  }
  const activePanel = document.getElementById(button.getAttribute('aria-controls'))
  if (activePanel && activePanel.dataset.browser === '1') {
    const activeBtn = activePanel.querySelector('[data-variant][aria-pressed="true"]')
    if (activeBtn) runLabVariant(activePanel, activeBtn.dataset.sample)
  }
  return section
}

for (const button of scenarios) {
  button.onclick = () => {
    selectCase(button)
    history.replaceState(null, '', '#' + button.getAttribute('aria-controls'))
  }
}

function openLinkedCase() {
  const target = location.hash.slice(1)
  const tab = scenarios.find((button) => button.getAttribute('aria-controls') === target)
  if (tab) {
    selectCase(tab)
    document.getElementById(target)?.scrollIntoView()
  }
}
window.addEventListener('hashchange', openLinkedCase)
window.addEventListener('load', openLinkedCase)

function formatLabVerdict(sampleId, data) {
  if (!data) return null
  const ms = data.ms != null ? ` · ${data.ms} ms` : ''
  if (sampleId === 'page' && data.ok) {
    const b = data.summary?.bounds_checks_elided ?? 0
    const f = data.farkas_certified ?? data.summary?.farkas_kernel_audited ?? 0
    return {
      ok: true,
      text: t(
        `Passed · ${b} bounds check deleted · ${f} Farkas certificate${ms}`,
        `通过 · 已删去 ${b} 次越界检查 · ${f} 项 Farkas 证书${ms}`
      ),
    }
  }
  if (sampleId === 'div' && data.ok) {
    const d = data.summary?.nonzero_divs_proved ?? 0
    return {
      ok: true,
      text: t(
        `Passed · ${d} non-zero divisor proved & check elided${ms}`,
        `通过 · 已证 ${d} 处除数非零并消除检查${ms}`
      ),
    }
  }
  if (data.ok) {
    const l0 = data.l0_proofs ?? data.summary?.l0_proofs ?? 0
    const extra = l0 ? t(` · ${l0} compile-time proof(s)`, ` · ${l0} 项编译期证明`) : ''
    const byId = {
      parcel_ok: t('Passed · linear Parcel consumed once', '通过 · @linear 凭据恰好消耗一次'),
      gate: t('Passed · run_admin dominated by check_auth', '通过 · run_admin 受 check_auth 门禁支配'),
      ghost: t('Passed · ghost block erased to 0 bytes', '通过 · ghost 块擦除为 0 字节'),
    }[sampleId]
    return {
      ok: true,
      text: (byId || t(`Passed${extra}`, `通过${extra}`)) + ms,
    }
  }
  const d = data.diagnostics?.[0]
  if (d) {
    const hints = {
      E0410: t(
        'E0410 · potential out-of-bounds index (i <= page.len())',
        'E0410 · 捕获差一越界索引风险（i <= page.len()）'
      ),
      E0413: t(
        'E0413 · potential division by zero rejected',
        'E0413 · 拦截潜在除零错误'
      ),
      E0703: t(
        'E0703 · ghost value cannot escape into runtime code',
        'E0703 · ghost 值不能逃逸到生产代码'
      ),
      E0763: t(
        'E0763 · call not dominated by @verify.gate check_auth',
        'E0763 · 调用未经过 @verify.gate 门禁 check_auth'
      ),
      E0821: t('E0821 · linear value p already consumed', 'E0821 · @linear 值 p 已被消耗'),
    }
    return {
      ok: false,
      text: (hints[d.code] || `${d.code} · ${d.message}`) + ms,
    }
  }
  return { ok: false, text: t(`Check failed${ms}`, `检查未通过${ms}`) }
}

function paintLabStatus(panel, sampleId) {
  const statusEl = panel.querySelector('[data-status]')
  if (!statusEl) return
  const res = labResults.get(sampleId)
  if (!res) return
  const formatted = formatLabVerdict(sampleId, res)
  if (!formatted) return
  statusEl.className = 'finding ' + (formatted.ok ? 'success' : 'failure')
  const svg = statusEl.querySelector('svg')
  if (svg) {
    svg.innerHTML = formatted.ok
      ? '<path d="m4 12 5 5L20 6"/>'
      : '<path d="m5 5 14 14M19 5 5 19"/>'
  }
  const span = statusEl.querySelector('span')
  if (span) span.textContent = formatted.text
}

function runLabVariant(panel, sampleId) {
  if (!examples[sampleId]) return
  if (labResults.has(sampleId)) return paintLabStatus(panel, sampleId)
  const reqId = ++labSeq
  const statusEl = panel.querySelector('[data-status] span')
  if (statusEl) statusEl.textContent = t('Checking with Taut Wasm…', '正在调用 Taut Wasm 验证…')
  clearTimeout(labTimer)
  try {
    labWorker?.terminate()
    const currentWorker = (labWorker = new Worker('/compiler.js'))
    labTimer = setTimeout(() => {
      if (labWorker === currentWorker) {
        labWorker.terminate()
        labWorker = null
      }
    }, 15000)
    currentWorker.onerror = () => {
      clearTimeout(labTimer)
      if (labWorker === currentWorker) labWorker = null
    }
    currentWorker.onmessage = ({ data }) => {
      clearTimeout(labTimer)
      if (reqId !== labSeq || labWorker !== currentWorker) return
      labResults.set(sampleId, data)
      const activeBtn = panel.querySelector('[data-variant][aria-pressed="true"]')
      if (!activeBtn || activeBtn.dataset.sample === sampleId) paintLabStatus(panel, sampleId)
    }
    currentWorker.postMessage({ url, action: 'check', source: examples[sampleId].code })
  } catch {
    // Keep pre-rendered verified static status on worker failure.
  }
}

for (const panel of document.querySelectorAll('.lesson[data-fixed]')) {
  const buttons = [...panel.querySelectorAll('[data-variant]')]
  for (const btn of buttons) {
    btn.onclick = () => {
      const sampleId = btn.dataset.sample
      for (const b of buttons) b.setAttribute('aria-pressed', String(b === btn))
      for (const box of panel.querySelectorAll('[data-code-panel]')) {
        box.hidden = box.dataset.codePanel !== sampleId
      }
      const play = panel.querySelector('.play-link')
      if (play && examples[sampleId]) play.href = '/taut/playground/?example=' + sampleId
      const dl = panel.querySelector('.dl-link')
      if (dl) {
        dl.href = '/samples/' + sampleId + '.taut'
        const dlSpan = dl.querySelector('span')
        if (dlSpan) dlSpan.textContent = sampleId + '.taut'
      }
      const cliCode = panel.querySelector('.command code')
      if (cliCode) {
        cliCode.textContent = `taut check ${sampleId}.taut`
      }
      const staticStatus = btn.dataset.statusEn
      if (panel.dataset.browser !== '1' && staticStatus) {
        const statusBox = panel.querySelector('[data-status]')
        if (statusBox) {
          const ok = btn.dataset.ok === '1'
          statusBox.className = 'finding ' + (ok ? 'success' : 'failure')
          const svg = statusBox.querySelector('svg')
          if (svg) {
            svg.innerHTML = ok
              ? '<path d="m4 12 5 5L20 6"/>'
              : '<path d="m5 5 14 14M19 5 5 19"/>'
          }
          const span = statusBox.querySelector('span')
          if (span) span.textContent = t(btn.dataset.statusEn, btn.dataset.statusZh)
        }
      }
      if (panel.dataset.browser === '1') runLabVariant(panel, sampleId)
    }
  }
}

// Trigger the first browser-live lab panel on initial load.
const firstLive = document.querySelector('.lesson[data-browser="1"]:not([hidden])')
if (firstLive) {
  const activeBtn = firstLive.querySelector('[data-variant][aria-pressed="true"]')
  if (activeBtn) runLabVariant(firstLive, activeBtn.dataset.sample)
}

// --- 2. L2 Ticket-Race Model Check Trace (#ticket) ---
// Verified by native `taut check race.taut` / `taut check atomic.taut` (checked in CI by verify.mjs --native).
const verifiedTraces = {
  race: {
    states: 8,
    passed: false,
    events: ['ReadA', 'ReadB', 'SellA', 'SellB'],
    counts: [0, 0, 1, 2],
  },
  atomic: {
    states: 7,
    transitions: 12,
    passed: true,
    events: ['ReadA', 'ReadB', 'SellA', 'SellB'],
    counts: [0, 0, 1, 1],
  },
}

const controls = [...document.querySelectorAll('[data-mode]')]
let current = 'race'

function cell(parent, label, className = '') {
  const node = document.createElement('span')
  node.textContent = label
  node.className = className
  parent.append(node)
}

function drawTicket(id) {
  current = id
  for (const button of controls) button.setAttribute('aria-pressed', String(id === button.dataset.mode))
  const guard = el('guard')
  if (guard) guard.hidden = id !== 'atomic'
  const dl = el('ticket-download')
  if (dl) {
    dl.href = '/samples/' + id + '.taut'
    dl.textContent = id + '.taut'
  }
  const cmd = el('ticket-cmd')
  if (cmd) cmd.textContent = 'taut check ' + id + '.taut'

  const trace = el('trace'),
    verdict = el('verdict')
  if (!trace || !verdict) return
  trace.replaceChildren()
  const { events, counts, states, transitions, passed } = verifiedTraces[id]
  verdict.className = passed ? 'success' : 'failure'
  verdict.textContent = passed
    ? t(
        `ExhaustiveInModel · All ${states} reachable states (${transitions} transitions) proved safe`,
        `穷举通过 · 已证明全部 ${states} 个可达状态（${transitions} 次转换）无超卖`
      )
    : t(
        `E0950 · Double sale caught after exploring ${states} states`,
        `E0950 · 探索 ${states} 个状态后拦住一票两卖`
      )
  for (const lane of ['A', 'B']) {
    cell(trace, t('Desk ', '窗口 ') + lane, 'axis')
    events.forEach((event, i) => {
      if (!event.endsWith(lane)) return cell(trace, '', 'track')
      const read = event.startsWith('Read')
      const blocked = !read && counts[i] === counts[i - 1]
      const text = read
        ? t('Read 1', '查到 1 张')
        : blocked
          ? t('Blocked', '拒绝出票')
          : t('Sold', '出票')
      cell(trace, text, 'track point' + (i === events.length - 1 ? ' final ' + verdict.className : ''))
    })
  }
  cell(trace, t('Sold', '累计已售'), 'axis')
  counts.forEach((value, i) =>
    cell(trace, value, 'count' + (i === counts.length - 1 ? ' ' + verdict.className : ''))
  )
}

for (const button of controls) button.onclick = () => drawTicket(button.dataset.mode)

document.addEventListener('localechange', () => {
  drawTicket(current)
  for (const panel of document.querySelectorAll('.lesson[data-browser="1"]:not([hidden])')) {
    const activeBtn = panel.querySelector('[data-variant][aria-pressed="true"]')
    if (activeBtn) paintLabStatus(panel, activeBtn.dataset.sample)
  }
  for (const panel of document.querySelectorAll('.lesson[data-browser="0"]:not([hidden])')) {
    const activeBtn = panel.querySelector('[data-variant][aria-pressed="true"]')
    const span = panel.querySelector('[data-status] span')
    if (activeBtn && span && activeBtn.dataset.statusEn) {
      span.textContent = t(activeBtn.dataset.statusEn, activeBtn.dataset.statusZh)
    }
  }
})
drawTicket(current)
