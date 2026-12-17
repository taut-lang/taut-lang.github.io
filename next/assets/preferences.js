// Small synchronous bootstrap, before CSS. No theme or language flash on navigation.
;(() => {
  const root = document.documentElement
  const dark = matchMedia('(prefers-color-scheme: dark)')
  const cn = navigator.language.toLowerCase().startsWith('zh')
  const get = (key) => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  }
  const current = {}
  function apply() {
    root.lang =
      (current.language || get('taut-portal-lang') || (cn ? 'zh' : 'en')) === 'zh' ? 'zh-Hans' : 'en'
    const mode = current.theme || get('taut-color-scheme')
    root.dataset.theme = ['light', 'dark'].includes(mode) ? mode : dark.matches ? 'dark' : 'light'
    document.querySelectorAll('[data-label-zh]').forEach((el) => {
      const attr = el.hasAttribute('aria-label') ? 'aria-label' : el.tagName === 'META' ? 'content' : null
      el.dataset.labelEn ??= attr ? el.getAttribute(attr) : el.textContent
      const text = root.lang === 'en' ? el.dataset.labelEn : el.dataset.labelZh
      if (attr) el.setAttribute(attr, text)
      else el.textContent = text
    })
    document.dispatchEvent(new Event('localechange'))
  }
  function set(k, v) {
    current[k] = v
    try {
      localStorage.setItem(k === 'language' ? 'taut-portal-lang' : 'taut-color-scheme', v)
      delete current[k]
    } catch {}
    apply()
  }
  apply()
  addEventListener('pageshow', apply)
  addEventListener('storage', (e) => {
    if (!e.key || ['taut-color-scheme', 'taut-portal-lang'].includes(e.key)) apply()
  })
  dark.addEventListener('change', apply)
  document.addEventListener('DOMContentLoaded', () => {
    apply()
    document.querySelector('#theme').onclick = () =>
      set('theme', root.dataset.theme === 'dark' ? 'light' : 'dark')
    document.querySelector('#language').onclick = () => set('language', root.lang === 'en' ? 'zh' : 'en')
  })
})()
