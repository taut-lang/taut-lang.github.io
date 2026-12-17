import { escapeText } from './highlight.mjs'

function validText(x) {
  return typeof x === 'string' && x.trim().length > 0
}
function pair(x) {
  return Array.isArray(x) && x.length === 2 && x.every(validText)
}
export function validate(id, r) {
  function require(test, field) {
    if (!test) throw new Error(`Invalid ${field} in data/${id}.json`)
  }
  require(r.project === id && /^[a-z0-9]+$/.test(id), 'project')
  require(validText(r.revision) && /^[a-f0-9]{40}$/.test(r.revision), 'revision')
  require(validText(r.path) &&
    /^[\w./-]+$/.test(r.path) &&
    !r.path.includes('..') &&
    !r.path.startsWith('/'), 'source path')
  require(typeof r.unit === 'string', 'unit')
  for (const field of ['title', 'method', 'note', 'firstColumn']) require(pair(r[field]), field)
  require(Array.isArray(r.columns) &&
    r.columns.length &&
    r.columns.every((x) => validText(x) || pair(x)), 'columns')
  require(Array.isArray(r.rows) && r.rows.length, 'rows')
  const unique = new Set()
  for (const row of r.rows) {
    require(Array.isArray(row) && row.length === r.columns.length + 1, 'row width')
    const label = row[0]
    require(validText(label) || pair(label), 'row label')
    const key = Array.isArray(label) ? label[0] : label
    require(!unique.has(key), 'duplicate row label')
    unique.add(key)
    for (const cell of row.slice(1))
      require((!r.unit && validText(cell)) || (Number.isFinite(cell) && cell >= 0), 'cell')
  }
}

const text = (item) =>
  Array.isArray(item)
    ? `<span lang="en">${escapeText(item[0])}</span><span lang="zh-Hans">${escapeText(item[1])}</span>`
    : escapeText(item)
export function reportHTML(id, r) {
  validate(id, r)
  const repo = id === 'kit' ? 'taut-kit' : id
  const source = `https://github.com/taut-lang/${repo}/blob/${r.revision}/${r.path}`
  const format = (n) =>
    typeof n === 'number'
      ? n.toLocaleString('en-US', {
          minimumFractionDigits: r.unit === 'ms' ? 2 : 0,
          maximumFractionDigits: 6,
        })
      : escapeText(n)
  return `<div class="measurement">
    <h3>${text(r.title)}</h3>
    <p>${text(r.method)}</p>
    <div class="scroll-table" tabindex="0"><table>
      <thead><tr><th scope="col">${text(r.firstColumn)}${r.unit ? ' / ' + text(r.unit) : ''}</th>${r.columns.map((c) => `<th scope="col">${text(c)}</th>`).join('')}</tr></thead>
      <tbody>${r.rows.map(([name, ...cells]) => `<tr><th scope="row">${text(name)}</th>${cells.map((n) => `<td>${format(n)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>
    <p>${text(r.note)}</p>
    <div class="citations"><a href="${source}" target="_blank" rel="noopener">${text(['Source', '数据来源'])} · ${r.revision.slice(0, 8)} ↗</a>
      <a href="/data/${id}.json" download>↓ JSON</a></div></div>`
}

// An updated data file can be deployed alone. Keep the static snapshot if offline.
if (typeof document !== 'undefined') {
  const slot = document.querySelector('[data-report]')
  const id = slot.dataset.report
  fetch('/data/' + id + '.json', { cache: 'no-cache' })
    .then((res) => {
      if (!res.ok) throw new Error(res.status)
      return res.json()
    })
    .then((data) => {
      const next = reportHTML(id, data)
      const parsed = document.createElement('template')
      parsed.innerHTML = next
      if (!slot.firstElementChild.isEqualNode(parsed.content.firstElementChild)) {
        slot.replaceChildren(parsed.content)
        document.dispatchEvent(new Event('reportchange'))
      }
    })
    .catch((error) => console.warn('Using bundled project data.', error))
}
