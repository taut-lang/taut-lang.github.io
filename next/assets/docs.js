// Unified interactive enhancements for imported Taut & Kova reference manuals:
// syntax highlighting (Taut/KIR/Shell/YAML/Python/C/Rust/TLA+/MIR), copy buttons,
// accessible ARIA tabs (with hidden="until-found" beforematch), and live search/chip filters.
;((global) => {
  'use strict'

  const TAUT_KEYWORDS = new Set([
    'import', 'as', 'pub', 'type', 'record', 'enum', 'trait', 'impl', 'for', 'in', 'dyn',
    'fn', 'pure', 'async', 'await', 'inout', 'comptime', 'where', 'let', 'var', 'if', 'else',
    'while', 'break', 'continue', 'defer', 'unsafe', 'extern', 'union', 'const', 'match',
    'return', 'assert', 'true', 'false', 'alias', 'discard', 'requires', 'ensures', 'decreases',
    'invariant', 'ghost', 'macro', 'attr', 'quote', 'unquote', 'unquote_ident', 'pack_bits',
    'forall', 'exists', 'old', 'self', 'result', 'phase', 'select', 'io', 'proof', 'by',
  ])
  const TAUT_TYPES = new Set([
    'Int', 'Int8', 'Int16', 'Int32', 'Int64', 'UInt8', 'UInt16', 'UInt32', 'UInt64', 'USize',
    'ISize', 'Float', 'Float16', 'Float32', 'Float64', 'BFloat16', 'Float32x4', 'Float32x8',
    'Float64x4', 'Int32x4', 'Int64x4', 'UInt8x16', 'Bool', 'Text', 'Bytes', 'Unit', 'Any',
    'Self', 'List', 'Map', 'Set', 'OrderedMap', 'OrderedSet', 'Deque', 'Heap', 'Store',
    'Handle', 'CyclicGraph', 'Option', 'Result', 'Future', 'AsyncIterator', 'Matrix', 'Tensor',
    'StateMachine', 'Ptr', 'MutPtr', 'CVoid',
  ])
  const KIR_KEYWORDS = new Set([
    'module', 'fn', 'extern', 'data', 'data.mut', 'bss', 'cc', 'preserve', 'ctx', 'pinned',
    'ret', 'jmp', 'br', 'br.hot', 'br.cold', 'switch', 'call', 'call_indirect', 'tailcall',
    'unreachable', 'trap', 'const', 'add', 'sub', 'mul', 'sdiv', 'udiv', 'srem', 'urem',
    'and', 'or', 'xor', 'shl', 'lshr', 'ashr', 'icmp', 'fcmp', 'fadd', 'fsub', 'fmul', 'fdiv',
    'fmadd', 'select', 'freeze', 'load', 'store', 'ptr_add', 'stack_slot', 'sym_addr',
    'ret_val', 'intrin', 'target_op', 'assume', 'assert', 'align', 'atomic_load',
    'atomic_store', 'atomic_cas', 'atomic_rmw',
  ])
  const KIR_TYPES = new Set([
    'i1', 'i8', 'i16', 'i32', 'i64', 'u8', 'u16', 'u32', 'u64', 'f16', 'bf16', 'f32', 'f64',
    'v128', 'ptr', 'void',
  ])
  const SHELL_CMDS = new Set([
    'taut', 'kova', 'cargo', 'git', 'curl', 'brew', 'sudo', 'apt-get', 'dpkg', 'winget',
    'scoop', 'cd', 'export', 'sh', 'bash', 'irm', 'iex', 'python3', 'tar', 'cc', 'clang',
    'z3', 'rustc', 'lipo', 'codesign', 'wasmtime', 'Invoke-WebRequest', 'Expand-Archive',
    'sha256sum', 'shasum', 'mkdir',
  ])
  const C_KW = new Set([
    'static', 'const', 'char', 'int', 'void', 'return', 'if', 'else', 'while', 'for',
    'struct', 'enum', 'typedef', 'extern', 'include', 'pragma', 'sizeof',
  ])
  const C_TY = new Set([
    'int8_t', 'int16_t', 'int32_t', 'int64_t', 'uint8_t', 'uint16_t', 'uint32_t', 'uint64_t',
    'size_t', 'bool', 'FILE',
  ])
  const RUST_KW = new Set([
    'pub', 'const', 'fn', 'let', 'mut', 'use', 'extern', 'unsafe', 'return', 'if', 'else',
    'match', 'for', 'in', 'while', 'struct', 'enum', 'impl', 'mod',
  ])
  const RUST_TY = new Set([
    'i8', 'i16', 'i32', 'i64', 'u8', 'u16', 'u32', 'u64', 'usize', 'isize', 'bool', 'str',
    'String', 'Result', 'Option', 'CString', 'Vec',
  ])
  const PY_KW = new Set([
    'import', 'from', 'as', 'def', 'class', 'return', 'for', 'in', 'while', 'if', 'elif',
    'else', 'with', 'try', 'except', 'finally', 'raise', 'pass', 'break', 'continue', 'and',
    'or', 'not', 'is', 'lambda', 'True', 'False', 'None', 'assert', 'yield', 'async', 'await',
  ])
  const TLA_KW = new Set([
    'MODULE', 'EXTENDS', 'VARIABLES', 'VARIABLE', 'CONSTANTS', 'CONSTANT', 'INIT', 'NEXT',
    'INVARIANT', 'UNCHANGED', 'TRUE', 'FALSE', 'IF', 'THEN', 'ELSE', 'LET', 'IN', 'CASE',
    'OTHER', 'CHOOSE', 'DOMAIN', 'SUBSET', 'UNION',
  ])

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const span = (cls, text) => `<span class="${cls}">${esc(text)}</span>`
  const isZh = () => Boolean(document.documentElement.lang?.startsWith('zh'))

  function highlightTaut(code) {
    let out = '', i = 0, expectFn = false
    const n = code.length
    while (i < n) {
      const ch = code[i], next = i + 1 < n ? code[i + 1] : ''
      if (ch === '/' && next === '/') {
        let j = i + 2
        while (j < n && code[j] !== '\n') j++
        out += span('hl-cm', code.slice(i, j)); i = j; continue
      }
      if (ch === '/' && next === '*') {
        let j = i + 2
        while (j + 1 < n && !(code[j] === '*' && code[j + 1] === '/')) j++
        j = Math.min(n, j + 2)
        out += span('hl-cm', code.slice(i, j)); i = j; continue
      }
      if (ch === '"') {
        let j = i + 1
        while (j < n && code[j] !== '"') j += code[j] === '\\' && j + 1 < n ? 2 : 1
        if (j < n) j++
        out += span('hl-str', code.slice(i, j)); i = j; expectFn = false; continue
      }
      if (ch === '@' && i + 1 < n && /[A-Za-z_]/.test(code[i + 1])) {
        let j = i + 1
        while (j < n && /[A-Za-z0-9_.]/.test(code[j])) j++
        out += span('hl-attr', code.slice(i, j)); i = j; expectFn = false; continue
      }
      if (/[0-9]/.test(ch)) {
        let j = i + 1
        if (ch === '0' && (code[j] === 'x' || code[j] === 'X')) {
          j++
          while (j < n && /[0-9a-fA-F_]/.test(code[j])) j++
        } else {
          while (j < n && /[0-9_]/.test(code[j])) j++
          if (j < n && code[j] === '.' && j + 1 < n && /[0-9]/.test(code[j + 1])) {
            j++
            while (j < n && /[0-9_]/.test(code[j])) j++
          }
        }
        const suf = code.slice(j).match(/^(?:bf16|f16|f32|f64|usize|isize|i8|i16|i32|i64|u8|u16|u32|u64)(?![A-Za-z0-9_])/)
        if (suf) j += suf[0].length
        out += span('hl-num', code.slice(i, j)); i = j; expectFn = false; continue
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1
        while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++
        const w = code.slice(i, j)
        let k = j
        while (k < n && code[k] === ' ') k++
        const isCall = code[k] === '(' || code[k] === '!'
        if (expectFn) { out += span('hl-fn', w); expectFn = false }
        else if (TAUT_KEYWORDS.has(w)) { out += span('hl-kw', w); if (w === 'fn' || w === 'macro') expectFn = true }
        else if (TAUT_TYPES.has(w) || /^[A-Z][A-Za-z0-9_]*$/.test(w)) out += span('hl-ty', w)
        else if (isCall) out += span('hl-fn', w)
        else out += esc(w)
        i = j; continue
      }
      const two = ch + next
      if (['=>', '->', '<=', '>=', '==', '!=', '&&', '||', '~>', '::'].includes(two)) {
        out += span('hl-op', two); i += 2; continue
      }
      if (!/\s/.test(ch)) expectFn = false
      out += esc(ch); i++
    }
    return out
  }

  function highlightKir(code) {
    return code.split('\n').map((line) => {
      const trimmed = line.trimStart()
      if (trimmed.startsWith('//') || trimmed.startsWith(';')) return span('hl-cm', line)
      let out = '', i = 0
      const n = line.length
      while (i < n) {
        const ch = line[i], next = i + 1 < n ? line[i + 1] : ''
        if (ch === '/' && next === '/') { out += span('hl-cm', line.slice(i)); break }
        if (ch === '"') {
          let j = i + 1
          while (j < n && line[j] !== '"') j += line[j] === '\\' && j + 1 < n ? 2 : 1
          if (j < n) j++
          out += span('hl-str', line.slice(i, j)); i = j; continue
        }
        if (ch === '%') {
          let j = i + 1
          while (j < n && /[A-Za-z0-9_.]/.test(line[j])) j++
          out += span('hl-var', line.slice(i, j)); i = j; continue
        }
        if (ch === '@') {
          let j = i + 1
          while (j < n && /[A-Za-z0-9_.$]/.test(line[j])) j++
          out += span('hl-fn', line.slice(i, j)); i = j; continue
        }
        if (/[0-9]/.test(ch) || (ch === '-' && /[0-9]/.test(next) && (i === 0 || /[\s,(]/.test(line[i - 1])))) {
          let j = i + 1
          while (j < n && /[0-9a-fA-FxX_.]/.test(line[j])) j++
          out += span('hl-num', line.slice(i, j)); i = j; continue
        }
        if (/[A-Za-z_]/.test(ch)) {
          let j = i + 1
          while (j < n && /[A-Za-z0-9_.]/.test(line[j])) j++
          const w = line.slice(i, j), head = w.split('.')[0]
          if (w.startsWith('ptr') && line[j] === '<') {
            let k = j + 1
            while (k < n && line[k] !== '>') k++
            if (k < n) k++
            out += span('hl-ty', line.slice(i, k)); i = k; continue
          }
          if (line[j] === ':' && i === line.length - trimmed.length) out += span('hl-attr', w)
          else if (KIR_TYPES.has(w)) out += span('hl-ty', w)
          else if (KIR_KEYWORDS.has(w) || KIR_KEYWORDS.has(head)) {
            const parts = w.split('.'), last = parts[parts.length - 1]
            if (parts.length > 1 && KIR_TYPES.has(last)) {
              out += span('hl-kw', parts.slice(0, -1).join('.')) + '.' + span('hl-ty', last)
            } else out += span('hl-kw', w)
          } else out += esc(w)
          i = j; continue
        }
        if ((ch === '-' && next === '>') || (ch === '=' && next === '>')) {
          out += span('hl-op', ch + next); i += 2; continue
        }
        out += esc(ch); i++
      }
      return out
    }).join('\n')
  }

  function highlightShell(code) {
    return code.split('\n').map((line) => {
      if (line.trimStart().startsWith('#')) return span('hl-cm', line)
      let out = '', i = 0, cmdStart = true
      const n = line.length
      while (i < n) {
        const ch = line[i]
        if (ch === '#' && (i === 0 || /\s/.test(line[i - 1]))) { out += span('hl-cm', line.slice(i)); break }
        if (ch === '"' || ch === "'") {
          let j = i + 1
          while (j < n && line[j] !== ch) j += ch === '"' && line[j] === '\\' && j + 1 < n ? 2 : 1
          if (j < n) j++
          out += span('hl-str', line.slice(i, j)); i = j; cmdStart = false; continue
        }
        if (ch === '$') {
          let j = i + 1
          while (j < n && /[A-Za-z0-9_:{}.]/.test(line[j])) j++
          out += span('hl-var', line.slice(i, j)); i = j; continue
        }
        if (/[A-Za-z0-9_./-]/.test(ch)) {
          let j = i
          while (j < n && /[A-Za-z0-9_./:=+-]/.test(line[j])) j++
          const tok = line.slice(i, j)
          if (tok.startsWith('-')) out += span('hl-attr', tok)
          else if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(tok)) {
            const eq = tok.indexOf('=')
            out += span('hl-var', tok.slice(0, eq)) + '=' + span('hl-str', tok.slice(eq + 1))
          } else if (cmdStart && (SHELL_CMDS.has(tok) || /\/(?:taut|kova)$/.test(tok) || tok.endsWith('kova.exe'))) {
            out += span('hl-fn', tok); cmdStart = false
          } else { out += esc(tok); cmdStart = false }
          i = j; continue
        }
        if (ch === '|' || ch === '&' || ch === ';') { out += span('hl-op', ch); cmdStart = true }
        else out += esc(ch)
        i++
      }
      return out
    }).join('\n')
  }

  function highlightCLike(code, kwSet, tySet, hashComment) {
    let out = '', i = 0
    const n = code.length
    while (i < n) {
      const ch = code[i], next = i + 1 < n ? code[i + 1] : ''
      if (hashComment && ch === '#') {
        let j = i + 1; while (j < n && code[j] !== '\n') j++
        out += span('hl-cm', code.slice(i, j)); i = j; continue
      }
      if (!hashComment && ch === '#' && (i === 0 || code[i - 1] === '\n')) {
        let j = i + 1; while (j < n && code[j] !== '\n') j++
        out += span('hl-attr', code.slice(i, j)); i = j; continue
      }
      if (ch === '/' && next === '/') {
        let j = i + 2; while (j < n && code[j] !== '\n') j++
        out += span('hl-cm', code.slice(i, j)); i = j; continue
      }
      if (ch === '/' && next === '*') {
        let j = i + 2; while (j + 1 < n && !(code[j] === '*' && code[j + 1] === '/')) j++
        j = Math.min(n, j + 2)
        out += span('hl-cm', code.slice(i, j)); i = j; continue
      }
      if (ch === '"' || ch === "'") {
        let j = i + 1; while (j < n && code[j] !== ch) j += code[j] === '\\' && j + 1 < n ? 2 : 1
        if (j < n) j++
        out += span('hl-str', code.slice(i, j)); i = j; continue
      }
      if (/[0-9]/.test(ch)) {
        let j = i + 1; while (j < n && /[0-9a-fA-FxX_.]/.test(code[j])) j++
        out += span('hl-num', code.slice(i, j)); i = j; continue
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1; while (j < n && /[A-Za-z0-9_]/.test(code[j])) j++
        const w = code.slice(i, j)
        let k = j; while (k < n && code[k] === ' ') k++
        if (kwSet.has(w)) out += span('hl-kw', w)
        else if (tySet.has(w) || /^[A-Z][A-Za-z0-9_]*$/.test(w)) out += span('hl-ty', w)
        else if (code[k] === '(' || code[k] === '!') out += span('hl-fn', w)
        else out += esc(w)
        i = j; continue
      }
      out += esc(ch); i++
    }
    return out
  }

  function highlightYaml(code) {
    return code.split('\n').map((line) => {
      const mc = line.match(/^(\s*)(#.*)$/)
      if (mc) return esc(mc[1]) + span('hl-cm', mc[2])
      const mk = line.match(/^(\s*-?\s*)([A-Za-z0-9_.-]+)(:)(\s*)(.*)$/)
      if (!mk) return esc(line)
      const [, ind, key, col, sp, rest] = mk
      let val = esc(rest)
      if (/^["'].*["']$/.test(rest)) val = span('hl-str', rest)
      else if (/^(true|false|null)$/i.test(rest)) val = span('hl-kw', rest)
      else if (/^[0-9.]+$/.test(rest)) val = span('hl-num', rest)
      return esc(ind) + span('hl-fn', key) + span('hl-op', col) + esc(sp) + val
    }).join('\n')
  }

  function highlightTla(code) {
    return code.split('\n').map((line) => {
      const tr = line.trimStart()
      if (tr.startsWith('\\*')) return span('hl-cm', line)
      if (/^----\s+MODULE\b|^====$/.test(tr)) return span('hl-attr', line)
      return line.replace(/(\b[A-Z_][A-Z0-9_]*\b|\/\\|\\\/|=>|==|\b[0-9]+\b)/g, (tok) => {
        if (TLA_KW.has(tok)) return span('hl-kw', tok)
        if (/^[0-9]+$/.test(tok)) return span('hl-num', tok)
        if (['/\\', '\\/', '=>', '=='].includes(tok)) return span('hl-op', tok)
        return esc(tok)
      })
    }).join('\n')
  }

  function detectLang(code, el, fallback) {
    const explicit = (el && (el.dataset.lang || el.parentElement?.dataset.lang)) || ''
    if (explicit) return explicit.toLowerCase()
    const trimmed = code.trim()
    if (/^(steps:|name:|on:|jobs:)/m.test(trimmed) && /^\s+-\s+uses:/m.test(trimmed)) return 'yaml'
    if (/^(curl |irm |git |cargo |brew |sudo |taut |kova |mkdir |\.\/target\/|\$env:|#\s*(macOS|Ubuntu|Homebrew|WinGet|Linux|Optional))/m.test(trimmed)) return 'shell'
    return fallback || 'taut'
  }

  function highlight(code, lang) {
    switch ((lang || 'taut').toLowerCase()) {
      case 'kir': return highlightKir(code)
      case 'shell': case 'bash': case 'sh': case 'powershell': case 'ps1': return highlightShell(code)
      case 'yaml': case 'yml': return highlightYaml(code)
      case 'tla': return highlightTla(code)
      case 'c': return highlightCLike(code, C_KW, C_TY, false)
      case 'rust': case 'rs': return highlightCLike(code, RUST_KW, RUST_TY, false)
      case 'python': case 'py': return highlightCLike(code, PY_KW, new Set(), true)
      case 'none': case 'plain': return esc(code)
      default: return highlightTaut(code)
    }
  }

  global.TautHighlight = { highlight, detectLang, escHtml: esc }
  global.KovaHighlight = { highlight: (c, l) => highlight(c, l || 'kir'), escHtml: esc }

  // 1. Highlight imported <pre><code> blocks (skipping next/ native .sample/.command blocks)
  const docRoot = document.querySelector('.doc-imported')
  if (docRoot) {
    const defaultLang = docRoot.dataset.docProject === 'kova' ? 'kir' : 'taut'
    docRoot.querySelectorAll('pre > code').forEach((codeEl) => {
      if (codeEl.dataset.noHighlight !== undefined || codeEl.closest('.sample,.command')) return
      if (codeEl.querySelector('span')) return
      const raw = codeEl.textContent || ''
      if (!raw.trim()) return
      const lang = detectLang(raw, codeEl, defaultLang)
      codeEl.innerHTML = highlight(raw, lang)
    })
  }

  // 2. Copy buttons ([data-copy]) localized in EN / ZH
  function refreshCopyLabels() {
    document.querySelectorAll('[data-copy]').forEach((btn) => {
      if (!btn.dataset.copied) btn.textContent = isZh() ? '复制' : 'Copy'
    })
  }
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const code = document.getElementById(btn.dataset.copy)
    if (!code) return
    let timer
    btn.hidden = false
    btn.textContent = isZh() ? '复制' : 'Copy'
    btn.addEventListener('click', async () => {
      btn.dataset.copied = '1'
      try {
        await navigator.clipboard.writeText(code.textContent)
        btn.textContent = isZh() ? '已复制' : 'Copied'
      } catch {
        const sel = window.getSelection()
        const range = document.createRange()
        range.selectNodeContents(code)
        sel.removeAllRanges()
        sel.addRange(range)
        btn.textContent = isZh() ? '已选中' : 'Selected'
      }
      clearTimeout(timer)
      timer = setTimeout(() => {
        delete btn.dataset.copied
        btn.textContent = isZh() ? '复制' : 'Copy'
      }, 1800)
    })
  })
  document.addEventListener('localechange', refreshCopyLabels)

  // 3. Accessible ARIA Tabs ([data-tabs]) supporting aria-controls / data-panel + beforematch
  document.querySelectorAll('[data-tabs]').forEach((shell) => {
    const tabs = Array.from(
      shell.querySelectorAll(':scope > [role="tablist"] [role="tab"], :scope > .tab-bar [role="tab"]')
    )
    if (!tabs.length) return
    const panels = tabs.map((tab) => {
      const id = tab.dataset.panel || tab.getAttribute('aria-controls')
      return id ? document.getElementById(id) : null
    })
    function activate(target, focus) {
      tabs.forEach((tab, i) => {
        const active = tab === target
        tab.setAttribute('aria-selected', String(active))
        tab.tabIndex = active ? 0 : -1
        const panel = panels[i]
        if (panel) {
          if (active) panel.removeAttribute('hidden')
          else panel.setAttribute('hidden', 'until-found')
        }
      })
      if (focus) target.focus()
    }
    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(tab, false))
      tab.addEventListener('keydown', (e) => {
        let next = null
        if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length
        else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length
        else if (e.key === 'Home') next = 0
        else if (e.key === 'End') next = tabs.length - 1
        if (next !== null) {
          e.preventDefault()
          activate(tabs[next], true)
        }
      })
      const panel = panels[idx]
      if (panel) panel.addEventListener('beforematch', () => activate(tab, false))
    })
  })

  // 4. Client-side search & category chip filter ([data-filter-root])
  document.querySelectorAll('[data-filter-root]').forEach((root) => {
    const input = root.querySelector('[data-filter-input]')
    const chips = Array.from(root.querySelectorAll('[data-filter-chip]'))
    const items = Array.from(root.querySelectorAll('[data-filter-item]'))
    const counter = root.querySelector('[data-filter-count]')
    let activeCat = 'all'

    function applyFilter() {
      const q = (input ? input.value : '').trim().toLowerCase()
      let shown = 0
      items.forEach((el) => {
        const cat = (el.dataset.category || '').toLowerCase()
        const hay = (el.dataset.search || el.textContent || '').toLowerCase()
        const matchCat = activeCat === 'all' || cat.split(/\s+/).includes(activeCat)
        const matchQ = !q || hay.includes(q)
        const visible = matchCat && matchQ
        el.hidden = !visible
        if (visible) shown++
      })
      if (counter) {
        counter.textContent = isZh()
          ? `已显示 ${shown} / ${items.length} 项`
          : `${shown} of ${items.length} shown`
      }
    }

    if (input) input.addEventListener('input', applyFilter)
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        activeCat = (chip.dataset.filterChip || 'all').toLowerCase()
        chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)))
        applyFilter()
      })
    })
    document.addEventListener('localechange', applyFilter)
    applyFilter()
  })
})(window)
