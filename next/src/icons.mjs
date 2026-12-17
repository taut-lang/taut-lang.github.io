// Original marks. The T is also printed on the top face of the stack.
export const mark = '<path d="M7 5H41L36 14H2Z M15 17H26L18 37H7Z M29 17H35L31.5 25H25.5Z"/>'

// Project symbols share the linework and copper contacts of the compiler diagram.
const symbol = (drawing, contact) =>
  `<g stroke="currentColor" stroke-width="2.8" fill="none" stroke-linecap="square">${drawing}</g><g fill="var(--accent)">${contact}</g>`
const symbols = {
  taut: mark,
  kova: symbol(
    '<path d="m21 3 17 9-17 9-17-9Z M4 20l17 9 17-9 M4 28l17 9 17-9"/>',
    '<path d="m21 8 7 4-7 4-7-4Z"/>'
  ),
  carve: symbol(
    '<path d="M35 10 21 3 5 12v18l16 9 14-8 M28 14l-7-3.5L12 16v10l9 5 7-3.5"/>',
    '<path d="m21 21 16-7-5 10Z"/>'
  ),
  gantry: symbol(
    '<path d="M5 35V7h32v28M3 35h5m26 0h5M5 15h32M5 7l8 8 8-8 8 8 8-8M21 15v9"/>',
    '<path d="M15 24h12v10H15Z"/>'
  ),
  pivot: symbol(
    '<circle cx="21" cy="21" r="15"/><ellipse cx="21" cy="21" rx="22" ry="7.5" transform="rotate(-38 21 21)"/>',
    '<circle cx="21" cy="21" r="4.5"/>'
  ),
  keel: symbol(
    '<path d="M4 29h34l-7 8H11ZM20 24H6L20 6Z"/>',
    '<path d="M24 2v23h13Z"/>'
  ),
  wasmvm: symbol(
    '<path d="M3 21h5l4-14 7 28 6-25 5 20 3-9h5"/>',
    '<circle cx="5" cy="21" r="4"/><circle cx="37" cy="21" r="4"/>'
  ),
  p9ir: symbol(
    '<path d="M4 21h33M30 14l7 7-7 7M4 8h8l13 13-13 13H4"/>',
    '<circle cx="5" cy="8" r="4"/><circle cx="5" cy="34" r="4"/>'
  ),
  kit: symbol(
    '<path d="M14 5h-2Q8 5 8 9v7q0 5-6 5 6 0 6 5v7q0 4 4 4h2M28 5h2q4 0 4 4v7q0 5 6 5-6 0-6 5v7q0 4-4 4h-2"/>',
    '<path d="M24 9h5L18 33h-5Z"/>'
  ),
}
export const logo = (key) =>
  `<svg class="logo ${key}" aria-hidden="true" viewBox="0 0 42 42" fill="currentColor">${symbols[key]}</svg>`
const icons = {
  book: '<path d="M20 20H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14v13H6a2 2 0 0 0-2 2M18 16v4M9 3v8l2.5-2 2.5 2V3"/>',
  arrow: '<path d="M2 12h19m-7-7 7 7-7 7"/>',
  external: '<path d="M4 20 20 4M7 4h13v13"/>',
  down: '<path d="M5 9h14l-7 8Z" fill="currentColor" stroke="none"/>',
  theme: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none"/>',
  github:
    '<path stroke="none" fill="currentColor" d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.55v-2.14c-3.2.69-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.95.1-.74.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.2 11.2 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04a4.45 4.45 0 0 1 1.18 3.09c0 4.42-2.69 5.39-5.26 5.68.42.36.78 1.06.78 2.14v3.16c0 .3.21.66.79.55A11.5 11.5 0 0 0 12 .7Z"/>',
  play: '<path d="M5 3v18l16-9Z" fill="currentColor" stroke="none"/>',
  terminal: '<path d="m3 5 7 7-7 7m10-1h9"/>',
  grid: '<path d="M2 5h8m4 0h8M2 12h8m4 0h8M2 19h8m4 0h8" stroke-width="2.8"/>',
  map: '<path d="M5 7v10M5 16l11-9"/><circle cx="5" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h12"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  copy: '<path d="M8 8h12v13H8ZM15 4V3H3v12h1"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  refresh: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
  download: '<path d="M12 2v13m-6-6 6 6 6-6M3 20h18"/>',
}
export const icon = (key) =>
  `<svg class="icon i-${key}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${icons[key]}</svg>`
