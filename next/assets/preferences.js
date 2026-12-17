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
  function storedLang() {
    if (current.language) return current.language
    const v = get('taut-portal-lang') || get('taut_lang') || get('kova_lang')
    if (v === 'zh' || v === 'en') return v
    return cn ? 'zh' : 'en'
  }
  function apply() {
    const isZh = storedLang() === 'zh'
    root.lang = isZh ? 'zh-Hans' : 'en'
    root.dataset.lang = isZh ? 'zh' : 'en'
    const mode = current.theme || get('taut-color-scheme')
    root.dataset.theme = ['light', 'dark'].includes(mode) ? mode : dark.matches ? 'dark' : 'light'

    const titleZh = document.querySelector('meta[name="title-zh"]')?.getAttribute('content')
    if (titleZh) {
      root.dataset.titleEn ??= document.title
      document.title = isZh ? titleZh : root.dataset.titleEn
    }
    const descEl = document.querySelector('meta[name="description"]')
    const descZh = document.querySelector('meta[name="description-zh"]')?.getAttribute('content')
    if (descEl && descZh) {
      descEl.dataset.descEn ??= descEl.getAttribute('content') || ''
      descEl.setAttribute('content', isZh ? descZh : descEl.dataset.descEn)
    }

    document.querySelectorAll('[data-label-zh]').forEach((el) => {
      const attr = el.hasAttribute('aria-label') ? 'aria-label' : el.tagName === 'META' ? 'content' : null
      el.dataset.labelEn ??= attr ? el.getAttribute(attr) : el.textContent
      const text = isZh ? el.dataset.labelZh : el.dataset.labelEn
      if (attr) el.setAttribute(attr, text)
      else el.textContent = text
    })

    // Bridge imported Taut/Kova doc bilingual attributes seamlessly to unified portal locale.
    document.querySelectorAll('[data-zh]').forEach((el) => {
      el.dataset.enHtml ??= el.innerHTML
      el.innerHTML = isZh ? el.dataset.zh : el.dataset.enHtml
    })
    document.querySelectorAll('[data-zh-placeholder]').forEach((el) => {
      el.dataset.enPlaceholder ??= el.getAttribute('placeholder') || ''
      el.setAttribute('placeholder', isZh ? el.dataset.zhPlaceholder : el.dataset.enPlaceholder)
    })
    document.querySelectorAll('[data-zh-label]').forEach((el) => {
      el.dataset.enLabel ??= el.getAttribute('data-label') || ''
      el.setAttribute('data-label', isZh ? el.dataset.zhLabel : el.dataset.enLabel)
    })

    document.dispatchEvent(new Event('localechange'))
  }
  function set(k, v) {
    current[k] = v
    try {
      if (k === 'language') {
        localStorage.setItem('taut-portal-lang', v)
        localStorage.setItem('taut_lang', v)
        localStorage.setItem('kova_lang', v)
      } else {
        localStorage.setItem('taut-color-scheme', v)
      }
      delete current[k]
    } catch {}
    apply()
  }
  apply()
  addEventListener('pageshow', apply)
  addEventListener('storage', (e) => {
    if (!e.key || ['taut-color-scheme', 'taut-portal-lang', 'taut_lang', 'kova_lang'].includes(e.key))
      apply()
  })
  dark.addEventListener('change', apply)
  document.addEventListener('DOMContentLoaded', () => {
    apply()
    const themeBtn = document.querySelector('#theme')
    if (themeBtn) themeBtn.onclick = () => set('theme', root.dataset.theme === 'dark' ? 'light' : 'dark')
    const langBtn = document.querySelector('#language')
    if (langBtn) langBtn.onclick = () => set('language', root.lang === 'en' ? 'zh' : 'en')
  })
})()
