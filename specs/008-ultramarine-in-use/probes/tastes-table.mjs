// The experiment of the plan: a focused, chosen table row given the tree's full selection colour, on the notebook,
// in the house's colours and the terracotta of `dev/page.css`, both schemes. `full` is the experiment as named;
// `cured` adds what it would take to keep the box and the ring in sight. Contrast is WCAG's, read from the page.
//
//   node specs/008-ultramarine-in-use/probes/tastes-table.mjs <pictures folder>
import { mkdirSync, readFileSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const [folder] = process.argv.slice(2)
mkdirSync(folder, { recursive: true })
const terracotta = readFileSync(new URL('../../../dev/page.css', import.meta.url), 'utf8').match(/:root\[data-themed\][^}]*}/)[0].replace('[data-themed]', '')
const row = 'insufferable-table tbody > tr:has(> :first-child input:checked):focus-within'
const full = `${row} { background-color: var(--ins-color-accent); color: var(--ins-color-on-accent); } ${row} :is(td, td data, td small, td time, td bdi) { color: var(--ins-color-on-accent); }`
const cured = `${full} ${row} input { accent-color: var(--ins-color-on-accent); outline-color: var(--ins-color-on-accent); } ${row} :is(td, td data, td small, td time, td bdi) { color: var(--ins-color-on-accent); }`

await probe('a table row in the full accent', async ({ page, base, see }) => {
  for (const [theme, colours] of [['house', ''], ['terracotta', terracotta]]) {
    for (const [kind, rule] of [['kit', ''], ['full', full], ['cured', cured]]) {
      for (const scheme of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
        await page.setViewportSize({ width: 900, height: 760 })
        await page.goto(`${base}/specs/005-quince-notebook/study.html`)
        await page.evaluate(() => document.fonts.ready)
        await page.addStyleTag({ content: `${colours} ${rule} ` })
        await page.locator('tbody input').first().focus(); await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab')
        await page.waitForTimeout(250)
        await page.screenshot({ path: `${folder}/${theme}-${kind}-${scheme}.png`, clip: { x: 150, y: 210, width: 600, height: 140 } })
        if (kind === 'full') see(`${theme} ${scheme}`, await page.evaluate(() => {
          const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
          const lum = (colour) => { canvas.fillStyle = colour; canvas.fillRect(0, 0, 1, 1); const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
          const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return +((x + 0.05) / (y + 0.05)).toFixed(2) }
          const tr = document.querySelector('tbody tr'), ground = getComputedStyle(tr).backgroundColor
          const box = tr.querySelector('input'), mark = tr.querySelector('.status')
          const ink = (e) => getComputedStyle(e).color, markColour = getComputedStyle(mark, '::before').backgroundColor
          const root = getComputedStyle(document.documentElement)
          const probeEl = document.body.appendChild(document.createElement('i'))
          const role = (name) => { probeEl.style.color = `var(--ins-color-${name})`; return getComputedStyle(probeEl).color }
          return {
            ground, 'ring on ground': ratio(getComputedStyle(box).outlineColor, ground), 'box fill on ground': ratio(role('accent'), ground),
            'amount on ground': ratio(ink(tr.querySelector('.numeric')), ground), 'ok mark on ground': ratio(role('ok'), ground), 'mark drawn': [markColour, getComputedStyle(mark).backgroundColor],
            'ring of ink on accent': ratio(role('text-1'), role('accent')),
          }
        }))
      }
    }
  }
}, { engines: ['chromium'] })
