// Two states that may look the same under a theme: focus and refusal, selection and danger, in the example app
// (a terracotta brand, built beside `examples/app`) and in the kit as built. Colours are measured as drawn, and
// their distance is Oklab's ΔE.
//
//   node specs/008-ultramarine-in-use/probes/tastes-states.mjs <pictures folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const [folder] = process.argv.slice(2)
mkdirSync(folder, { recursive: true })

const form = `<main style="padding:var(--ins-space-3);display:grid;gap:var(--ins-space-3);justify-items:start">
<label>Refused, not focused <input id="bad" value="x" aria-invalid="true"></label>
<label>Focused, valid <input id="good" value="12.5"></label>
<label><input id="badbox" type="checkbox" aria-invalid="true"> Refused, not focused</label>
<label><input id="goodbox" type="checkbox"> Focused, valid</label>
<div role="note" class="danger"><p>A danger note.</p></div>
<div id="tint" style="background:var(--ins-color-accent-tint);padding:var(--ins-space-3)">The ground of a chosen row.</div></main>`

const measure = () => {
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const rgb = (colour) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = colour; canvas.fillRect(0, 0, 1, 1); return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3) }
  const lab = (c) => {
    const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 })
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
  }
  const far = (a, b) => +Math.hypot(...lab(a).map((v, i) => v - lab(b)[i])).toFixed(3)
  const of = (selector, property) => rgb(getComputedStyle(document.querySelector(selector))[property])
  const hex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('')
  const pair = (a, b) => `${hex(a)} ${hex(b)} ΔE ${far(a, b)}`
  return {
    'field ring, refused border': pair(of('#good', 'outlineColor'), of('#bad', 'borderTopColor')),
    'box ring, refused ring': pair(of('#goodbox', 'outlineColor'), of('#badbox', 'outlineColor')),
    'box shapes (focus, refused)': ['#goodbox', '#badbox'].map((s) => { const at = getComputedStyle(document.querySelector(s)); return `${at.outlineWidth} ${at.outlineStyle} ${at.outlineOffset}` }),
    'chosen tint, danger tint': pair(of('#tint', 'backgroundColor'), of('[role=note]', 'backgroundColor')),
  }
}

await probe('focus beside refusal', async ({ page, base, see }) => {
  for (const [name, sheet, own = ''] of [['house', '/dist/insufferable.css'], ['consumer', '/examples/app/insufferable.css'], ['consumer-ink-ring', '/examples/app/insufferable.css', ':root { --ins-ring-color: var(--ins-color-text-1); }']]) {
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme })
      await page.setViewportSize({ width: 420, height: 520 })
      await page.goto(`${base}/dev/index.html`)
      await page.setContent(`<!doctype html><link rel="stylesheet" href="${sheet}"><style>${own}</style>${form}`, { waitUntil: 'load' })
      await page.evaluate(() => document.fonts.ready)
      await page.focus('#goodbox')
      await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab')
      await page.screenshot({ path: `${folder}/${name}-box-${scheme}.png` })
      const box = await page.evaluate(() => { const at = getComputedStyle(document.querySelector('#goodbox')); return [at.outlineColor, at.outlineWidth, at.outlineStyle, at.outlineOffset] })
      await page.focus('#good'); await page.waitForTimeout(250)
      const got = await page.evaluate(measure)
      // The box's own focus ring is read while it held the keyboard.
      const ring = await page.evaluate((box) => { const e = document.querySelector('#badbox'); return [getComputedStyle(e).outlineColor, box[0]] }, box)
      delete got['box ring, refused ring']; delete got['box shapes (focus, refused)']
      see(`${name} ${scheme}`, { ...got, 'box: refused ring, focus ring': ring, 'focused box': box.join(' ') })
      await page.screenshot({ path: `${folder}/${name}-field-${scheme}.png` })
    }
  }
}, { engines: ['chromium'] })
