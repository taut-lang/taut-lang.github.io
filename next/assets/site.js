const menu = document.querySelector('#menu')
const nav = document.querySelector('#nav')
const dropdowns = [...nav.querySelectorAll('details')]
const toggle = document.querySelector('#toc-toggle')
const local = document.querySelector('#local')
const closeLocal = () => toggle?.setAttribute('aria-expanded', 'false')
function closeNav() {
  menu.setAttribute('aria-expanded', 'false')
  nav.classList.remove('open')
  dropdowns.forEach((d) => (d.open = false))
}
menu.onclick = () => {
  const open = !nav.classList.contains('open')
  closeNav()
  if (open) {
    menu.setAttribute('aria-expanded', 'true')
    nav.classList.add('open')
    nav.querySelector('.shortcuts summary').focus()
  }
}
for (const d of dropdowns) {
  d.querySelector('summary').onclick = () => {
    if (d.classList.contains('projects')) {
      nav.classList.remove('open')
      menu.setAttribute('aria-expanded', 'false')
    }
    dropdowns.forEach((other) => {
      if (other !== d) other.open = false
    })
  }
}
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return
  const open = dropdowns.find((d) => d.open)
  if (open) {
    open.open = false
    open.querySelector('summary').focus()
  } else if (nav.classList.contains('open')) {
    closeNav()
    menu.focus()
  } else if (toggle?.getAttribute('aria-expanded') === 'true') {
    closeLocal()
    toggle.focus()
  }
})
for (const event of ['click', 'focusin'])
  document.addEventListener(event, (e) => {
    const clickedLink = event === 'click' && e.target.closest('a')
    if ((!nav.contains(e.target) && !menu.contains(e.target)) || clickedLink) closeNav()
    if (!e.target.closest('.contents') || clickedLink) closeLocal()
  })
if (local) {
  const links = [...local.querySelectorAll(':scope > a')]
  const sections = links.map((link) => document.getElementById(link.hash.slice(1)))
  if (toggle) {
    toggle.onclick = () =>
      toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'))
  }
  let current = -1,
    scheduled = false
  function track() {
    scheduled = false
    if (!links.length) return
    const hdr = document.querySelector('header')
    const threshold = (hdr ? hdr.offsetHeight : 68) + (toggle ? toggle.offsetHeight : 0) + 64
    let active = 0
    sections.forEach((section, i) => {
      if (section && section.getBoundingClientRect().top <= threshold) active = i
    })
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
      // Two adjacent sections can share the last possible scroll position.
      const target = links.findIndex((link) => link.hash === location.hash)
      active =
        target >= 0 && sections[target] && sections[target].getBoundingClientRect().top >= threshold - 65
          ? target
          : links.length - 1
    }
    if (current === active) return
    current = active
    for (const a of links) a.removeAttribute('aria-current')
    links[current].setAttribute('aria-current', 'location')
    const labelSpan = toggle?.querySelector('span')
    if (labelSpan) labelSpan.innerHTML = links[current].innerHTML
  }
  function queue() {
    if (!scheduled) {
      scheduled = true
      requestAnimationFrame(track)
    }
  }
  track()
  for (const event of ['scroll', 'resize', 'pageshow', 'hashchange'])
    window.addEventListener(event, queue, { passive: true })
  for (const event of ['localechange', 'reportchange']) document.addEventListener(event, queue)
  const articleEl = document.querySelector('article')
  if (articleEl && 'ResizeObserver' in window) new ResizeObserver(queue).observe(articleEl)
  const recipes = [...document.querySelectorAll('.recipe')]
  if (recipes.length) {
    switcher(
      'recipe',
      Object.fromEntries(recipes.map((item, index) => [index, item]))
    )
  }
}

for (const button of document.querySelectorAll('.copy'))
  button.onclick = async () => {
    const node = button.closest('.command,.sample').querySelector('code')
    try {
      await navigator.clipboard.writeText(node.textContent)
      button.classList.add('copied')
      setTimeout(() => button.classList.remove('copied'), 1600)
    } catch {
      const range = document.createRange()
      range.selectNodeContents(node)
      getSelection().removeAllRanges()
      getSelection().addRange(range)
    }
  }

function switcher(attr, panels) {
  const buttons = document.querySelectorAll('[data-' + attr + ']')
  function show(value) {
    buttons.forEach((el) => el.setAttribute('aria-pressed', String(el.dataset[attr] === value)))
    for (const [key, el] of Object.entries(panels)) el.hidden = value !== key
  }
  buttons.forEach((button) => (button.onclick = () => show(button.dataset[attr])))
  return show
}
if (document.querySelector('#ecosystem')) {
  const show = switcher('view', {
    cards: document.querySelector('.cards'),
    map: document.querySelector('.map'),
  })
  function readView() {
    show(location.hash === '#map' ? 'map' : 'cards')
  }
  readView()
  window.addEventListener('hashchange', readView)
  document.querySelectorAll('[data-view]').forEach((button) => {
    button.addEventListener('click', () => {
      const fragment = button.dataset.view === 'map' ? '#map' : '#ecosystem'
      history.replaceState(null, '', fragment)
    })
  })
}
if (document.querySelector('.platforms')) {
  const panels = Object.fromEntries(
    [...document.querySelectorAll('[data-platform]')].map((e) => [e.dataset.platform, e])
  )
  const platform = navigator.userAgentData?.platform || navigator.platform
  switcher('os', panels)(/Win/.test(platform) ? 'Windows' : /Linux/.test(platform) ? 'Linux' : 'macOS')
}

// Run the exact KIR example printed alongside the form.
const addForm = document.querySelector('#add')
if (addForm) {
  const [x, y] = addForm.querySelectorAll('input')
  const output = addForm.querySelector('output')
  addForm.onsubmit = (e) => e.preventDefault()
  fetch(addForm.dataset.wasm)
    .then((response) => response.arrayBuffer())
    .then((bytes) => WebAssembly.instantiate(bytes))
    .then(({ instance }) => {
      function update() {
        output.value =
          x.validity.valid && y.validity.valid
            ? instance.exports.add(BigInt(x.valueAsNumber), BigInt(y.valueAsNumber)).toString()
            : '—'
      }
      addForm.oninput = update
      update()
    })
    .catch(() => {
      addForm.parentElement.hidden = true
    })
}
