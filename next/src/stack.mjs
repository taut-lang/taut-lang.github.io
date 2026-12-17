import { mark } from './icons.mjs'

// The three planes use the same projection, so vias and traces meet at any scale.
const draw = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
const four = (fn) => draw(4, (i) => `<g transform="rotate(${90 * i})">${fn(i)}</g>`)
const mirror = (s) => s + '<g transform="scale(-1 1)">' + s + '</g>'
const face = (s) => `<g transform="matrix(.88 .435 -.88 .435 0 0)">${s}</g>`
const plane = (y, s) => `<g transform="translate(0 ${y})">${s}</g>`
const plate = (size, depth, surface, texture = 'hatch') => {
  const x = size * 0.88,
    y = size * 0.435
  return `<path d="M-${x} 0v${depth}L0 ${y + depth} ${x} ${depth}V0Z" fill="url(#${texture})"/>
  <path d="M0 ${y}v${depth}"/>
  ${face(`<rect x="-${size / 2}" y="-${size / 2}" width="${size}" height="${size}" fill="var(--paper)" stroke-width="1.6"/>` + surface)}`
}
const hatch = (
  id,
  w,
  contents
) => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w}" height="${w}">
  <rect width="${w}" height="${w}" fill="var(--paper)" stroke="none"/>${contents}</pattern>`
const defs = `<defs>
  ${hatch('hatch', 4, '<path d="M-1 1L1 -1M0 4L4 0M3 5L5 3" stroke-width=".8"/>')}
  ${hatch('lines', 3, '<path d="M1 0v3" stroke-width="1.1"/>')}
  ${hatch('stipple', 4, '<circle cx="2" cy="2" r=".75" fill="currentColor" stroke="none"/>')}
  ${hatch('solder', 7, '<rect width="4.5" height="4.5" fill="currentColor" stroke="none"/>')}
</defs>`
const registration = `<g stroke-width="1" opacity=".5">
  ${draw(7, (i) => `<path d="M${i * 100 - 300} 15v10m-5 -5h10 M${i * 100 - 300} 415v10m-5 -5h10"/>`)}
  ${mirror('<path stroke-dasharray="5 5" d="M158 115v214M0 38v385M0 27 218 135M0 414 218 306"/>')}
  <path stroke-dasharray="8 4 2 4" d="M-240 220H240"/>
</g>`
const die = plane(
  315,
  plate(
    202,
    14,
    `
  <rect x="-95" y="-95" width="190" height="190" fill="url(#stipple)"/>
  <rect x="-71" y="-71" width="142" height="142" fill="var(--paper)"/>
  ${four(
    () => `<circle cx="86" cy="86" r="6" fill="var(--paper)"/>
    ${draw(13, (i) => `<path d="M${i * 12 - 74} 70v-9h7v9Z" fill="currentColor"/>`)}`
  )}
  <rect x="-56" y="-56" width="112" height="112" fill="url(#solder)"/>`,
    'lines'
  ) +
    mirror(
      `<g transform="matrix(1 -.494 0 1 0 88)">${draw(23, (i) => `<path d="M${i * 7 + 10} 4v15l6 6h4l-6-6V4Z" fill="var(--paper)" stroke-width="1.3"/>`)}</g>`
    )
)
const board = plane(
  216,
  plate(
    189,
    8,
    `
  <rect x="-90" y="-90" width="180" height="180"/>
  ${four(
    () => `<circle cx="82" cy="82" r="4"/>
    <g stroke="var(--accent)" stroke-width="1.55">
    ${draw(18, (i) => {
      const offset = i < 9 ? -14 : 14,
        len = 9 + (i % 4) * 3
      return `<path d="M${-51 + i * 6} 48v${len}l${offset} 14v${20 - len}"/>
      <circle cx="${-51 + i * 6 + offset}" cy="84" r="2"/>`
    })}</g>`
  )}
  <rect x="-54" y="-54" width="108" height="108" fill="url(#hatch)"/>
  <rect x="-47" y="-47" width="94" height="94" fill="var(--accent)" stroke-width="2"/>`
  )
)
const lid = plane(
  110,
  plate(
    166,
    20,
    `
  <rect x="-78" y="-78" width="156" height="156" stroke-width="1"/>
  ${four(() => `<circle cx="68" cy="68" r="4.5"/><path d="M65 71l6-6"/>`)}
  <path d="M-60 55v7h7Z" fill="currentColor"/>
  <g transform="translate(-51,-51) scale(2.45)" fill="var(--accent)" stroke="none">${mark}</g>
  ${draw(11, (i) => `<path d="M${17 + i * 3.6} 65v-9" stroke-width="${i % 3 ? 1 : 3}"/>`)}`
  ) +
    mirror(`<g transform="matrix(1 -.494 0 1 0 72)">
    <rect x="14" y="4" width="118" height="12" fill="var(--paper)"/>
    ${draw(19, (i) => `<path d="M${i * 6 + 19} 6v8" stroke-width="2"/>`)}</g>`)
)
function label(x, y, dx, code) {
  const s = Math.sign(dx)
  return `<g transform="translate(${x},${y})"><circle r="3.5" fill="var(--accent)" stroke="var(--paper)"/>
    <path d="M0 0l${30 * s} -30H${dx}" stroke-width="1" stroke="var(--accent)"/>
    <text y="-39" x="${dx}" text-anchor="${s > 0 ? 'end' : 'start'}" stroke="none" fill="currentColor">${code}</text></g>`
}
export const stack = `<svg class="stack" viewBox="0 0 660 440" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round">
${defs}<g transform="translate(330 0)">
${registration}${die}${board}${lid}
${label(103, 112, 191, '01 / Taut')}
${label(-134, 222, -160, '02 / Kova')}
${label(145, 319, 149, '<tspan lang="en">03 / Native</tspan><tspan lang="zh-Hans">03 / 机器码</tspan>')}
</g></svg>`
