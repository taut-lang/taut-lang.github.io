import { highlight } from './highlight.mjs'
import { examples, url } from './examples.mjs'

const byId = (id) => document.getElementById(id)
const source = byId('source'),
  paint = byId('paint'),
  numbers = byId('numbers')
const preset = byId('preset'),
  swap = byId('swap'),
  check = byId('check'),
  mir = byId('mir'),
  fmt = byId('format')
const output = byId('output')
const t = (en, zh) => (document.documentElement.lang === 'en' ? en : zh)
const drafts = new Map()
let current, worker, timer, state

function line(text, tag = 'p', type = '') {
  const element = document.createElement(tag)
  element.textContent = text
  element.className = type
  output.append(element)
}

function report() {
  output.replaceChildren()
  const r = state
  if (!r) return line(t('Check, inspect MIR, or format your code.', '点击检查、查看 MIR 或格式化代码。'))
  if (r.busy) return line(t('Running Pure-Taut Wasm32 compiler in your browser…', '正在浏览器本地运行纯 Taut Wasm32 编译器…'))
  if (r.failure) {
    const messages = {
      connection: t(
        'Could not load Taut Wasm. Check the connection and retry.',
        '无法加载 Taut Wasm 模块。请检查网络连接后重试。'
      ),
      execution: t('Execution stopped. Check the program and retry.', '执行中断。请检查代码后重试。'),
      timeout: t('Time limit reached. Try a smaller input.', '执行超时，请尝试减小输入规模。'),
    }
    line(messages[r.failure], 'p', 'failure')
    if (r.error) line(r.error, 'pre')
    return
  }

  if (r.action === 'format' && r.ok && typeof r.formatted === 'string') {
    line(t('Formatted cleanly', '格式化完成') + ' · ' + r.ms + ' ms', 'strong', 'success')
    line(r.formatted, 'pre', 'stdout')
    return
  }

  if (r.action === 'mir' && r.ok) {
    const label = r.mir_verified
      ? t('SSA MIR & Perceus RC verified', 'SSA MIR 与 Perceus RC 校验通过')
      : t('SSA MIR generated', '已生成 SSA MIR')
    line(label + ' · ' + r.ms + ' ms', 'strong', 'success')
    if (r.mir_text) line(r.mir_text, 'pre', 'stdout')
    return
  }

  const deferred = r.diagnostics?.some((d) => d.wasm_smt_deferred) || r.summary?.wasm_smt_deferred_count > 0
  const title = r.ok
    ? t('Verification passed', '静态验证通过')
    : deferred
      ? t('Blocked (fail-closed) · Needs local Z3 or fix', '失败关闭拦截 · 存在未证义务或需修复')
      : t('Verification failed', '静态验证未通过')
  const leakTag = r.live_objects === 0 ? ' · live=0' : ''
  line(title + ' · ' + r.ms + ' ms' + leakTag, 'strong', r.ok ? 'success' : 'failure')

  for (const model of r.model_check_cases || []) {
    if (model.verdict === 'ExhaustiveInModel')
      line(
        model.case_name +
          t(' · Reachable states checked: ', ' · 已穷尽可达状态数 ') +
          model.states_explored
      )
    if (model.counterexample_events?.length)
      line(
        t('Counterexample', '反例路径') + ' · ' + model.counterexample_events.join(' → '),
        'pre',
        'issue'
      )
  }

  if (r.ok) {
    if (r.stdout?.length) line(r.stdout.join('\n'), 'pre', 'stdout')
    const boundsElided = r.summary?.bounds_checks_elided ?? 0
    const ovfElided = r.summary?.overflow_free_ops ?? 0
    const divsProved = r.summary?.nonzero_divs_proved ?? 0
    const farkas = r.farkas_certified ?? r.summary?.farkas_kernel_audited ?? 0
    if (boundsElided || ovfElided || divsProved || farkas) {
      const parts = []
      if (boundsElided)
        parts.push(t(`${boundsElided} bounds check(s) deleted`, `已删去 ${boundsElided} 次越界检查`))
      if (divsProved)
        parts.push(t(`${divsProved} non-zero div(s) proved`, `已证 ${divsProved} 处除数非零`))
      if (ovfElided)
        parts.push(t(`${ovfElided} overflow check(s) deleted`, `已删去 ${ovfElided} 次溢出检查`))
      if (farkas)
        parts.push(t(`${farkas} Farkas kernel certificate(s)`, `${farkas} 项 Farkas 内核证书`))
      line(t('Compile-time proof payoff', '编译期证明与优化收益'), 'h4')
      line(parts.join(' · '), 'p', 'success')
    }
    if (r.proofs?.length) {
      line(t('Checked at compile time', '编译时已验证'), 'h4')
      for (const proof of r.proofs) {
        line('L' + proof.line + '  ' + proof.obligation)
      }
    }
    return
  }

  const issues = r.parse_error ? [r.parse_error] : r.diagnostics
  if (!issues?.length) line(r.error || t('No further details.', '没有其他诊断信息。'), 'pre')
  const matchedKey = Object.keys(examples).find((key) => examples[key].code === source.value)
  const hint = {
    invalid: [
      'E0411',
      '101 exceeds the upper bound of Percent (0..100). Change 101 back to 42.',
      '101 超过了 Percent（0..100）的上限 100。改回 42 即可通过。',
    ],
    page_bad: [
      'E0410',
      'i <= page.len() allows indexing at page.len() (off-by-one). Change <= to <.',
      'i <= page.len() 允许访问 page[page.len()]（差一越界）。把 <= 改回 < 即可消除检查。',
    ],
    div_bad: [
      'E0413',
      'count may be zero. Guard total / count with if count > 0.',
      'count 可能为 0。加上 if count > 0 判断即可证明除数非零。',
    ],
    parcel: [
      'E0821',
      'The first p.sign() already consumed the @linear Parcel. Remove the second call.',
      '第一次 p.sign() 已经消耗了 @linear 凭据 p。删去第二次调用即可通过。',
    ],
    gate_bad: [
      'E0763',
      'run_admin requires a dominating check_auth(uid) check on all paths.',
      '调用 run_admin 前必须在所有路径先通过 check_auth(uid) 门禁校验。',
    ],
    ghost_bad: [
      'E0703',
      'audit_secret() is ghost-only and cannot be returned from a runtime function.',
      'audit_secret() 仅限 ghost 语境，不能作为生产函数的返回值。',
    ],
  }[matchedKey]

  for (const d of issues || []) {
    line([d.code, 'L' + d.line + ':' + d.col].filter(Boolean).join('  '), 'pre', 'issue')
    if (hint && d.code === hint[0]) {
      line(t(hint[1], hint[2]))
      const details = document.createElement('details')
      const summary = document.createElement('summary')
      summary.textContent = t('Compiler message', '编译器原文')
      const pre = document.createElement('pre')
      pre.textContent = [d.message, ...(d.notes || [])].join('\n')
      details.append(summary, pre)
      output.append(details)
      continue
    }
    line(d.message)
    for (const note of d.notes || []) line(note, 'pre')
  }
}

function finish(result) {
  clearTimeout(timer)
  if (result?.failure || (state?.busy && !result)) {
    worker?.terminate()
    worker = null
  }
  state = result
  if (check) check.disabled = !!state?.busy
  if (mir) mir.disabled = !!state?.busy
  if (fmt) fmt.disabled = !!state?.busy
  if (result?.action === 'format' && result.ok && typeof result.formatted === 'string') {
    source.value = result.formatted
    drafts.set(current, source.value)
    renderEditor()
  }
  report()
}

function execute(action = 'check') {
  if (state?.busy) return
  finish({ busy: true })
  worker ??= new Worker('/compiler.js')
  worker.onmessage = ({ data }) => finish(data)
  worker.onerror = () => finish({ failure: 'execution' })
  timer = setTimeout(() => finish({ failure: 'timeout' }), 15000)
  worker.postMessage({ url, action, source: source.value })
}

function scroll() {
  paint.scrollTop = numbers.scrollTop = source.scrollTop
  paint.scrollLeft = source.scrollLeft
}

function renderEditor() {
  const text = source.value
  paint.innerHTML = highlight(text) + '\n'
  numbers.textContent =
    text
      .split('\n')
      .map((_, i) => i + 1)
      .join('\n') + '\n'
  swap.hidden = text !== examples.percent.code && text !== examples.invalid.code
  swap.querySelector('[lang=en]').textContent = text === examples.percent.code ? 'Try 101' : 'Try 42'
  swap.querySelector('[lang=zh-Hans]').textContent =
    text === examples.percent.code ? '试试 101' : '试试 42'
  scroll()
}

function refresh() {
  renderEditor()
  finish(null)
}

function load(name) {
  current = preset.value = name
  source.value = drafts.get(name) ?? examples[name].code
  source.scrollLeft = source.scrollTop = 0
  refresh()
  execute('check')
}

source.oninput = () => {
  drafts.set(current, source.value)
  refresh()
}
source.onscroll = scroll
source.onkeydown = (e) => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault()
    execute('check')
  }
}
if (check) check.onclick = () => execute('check')
if (mir) mir.onclick = () => execute('mir')
if (fmt) fmt.onclick = () => execute('format')
byId('reset').onclick = () => {
  drafts.delete(current)
  load(current)
}
preset.onchange = () => load(preset.value)
swap.onclick = () => {
  source.value = source.value === examples.percent.code ? examples.invalid.code : examples.percent.code
  source.oninput()
  execute('check')
}
document.addEventListener('localechange', report)
const requested = new URLSearchParams(location.search).get('example')
load(Object.hasOwn(examples, requested) ? requested : 'percent')
