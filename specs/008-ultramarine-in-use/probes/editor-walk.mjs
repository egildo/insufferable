// The editor's afternoon on /dev/studio.html, step by step, with a picture of each step.
//
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/editor-walk.mjs <folder> <light|dark> <width> [step…]
//
// CSS=<file> adds rules after the kit's sheet, inside the studio's shadow root. `pnpm build` first. Chromium alone.
import { mkdirSync, readFileSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const [folder, scheme, width, ...only] = process.argv.slice(2)
mkdirSync(folder, { recursive: true })
const css = process.env.CSS ? readFileSync(process.env.CSS, 'utf8') : ''
const viewport = { width: Number(width), height: Number(width) < 500 ? 844 : 920 }

const dock = (id) => (p) => p.locator(`button[aria-controls="${id}"]`).click()
const para = (p) => p.locator('[role=treeitem][aria-selected=true]')
const toWidth = (id, key) => async (p) => { const s = p.locator(`insufferable-splitter[aria-controls="${id}"]`); await s.focus(); await p.keyboard.press(key) }
const lines = async (p) => p.evaluate(() => {
  const log = document.getElementById('studio').shadowRoot.querySelector('ol.log')
  const add = (t, status, words) => log.insertAdjacentHTML('beforeend', `<li><time datetime="${t}">${t}</time> ${status ? `<small class="status ${status}">${status}</small>` : ''} <span>${words}</span></li>`)
  add('10:43', 'danger', 'Could not embed /Users/paola/Documents/bollette/2026/ottobre/demos/bolletta/fonts/SourceSans3-VariableFont_wght.woff2: the file is not where the sheet says it is, so the page was set in the fallback and the amount column moved by 1.4 mm')
  for (let n = 0; n < 40; n++) add(`10:${String(44 + (n % 15)).padStart(2, '0')}`, ['ok', '', 'warn', 'off'][n % 4], `Printed page ${n + 1} of 40`)
})

const steps = {
  rest: async () => {},
  // The tree: to the chosen paragraph by keyboard, then on to another row without choosing it.
  tree: async (p) => { await para(p).focus() },
  treeMove: async (p) => { await para(p).focus(); await p.keyboard.press('ArrowDown') },
  treeHover: async (p) => { await p.locator('[role=treeitem] > span', { hasText: 'Via Immaginaria' }).last().hover() },
  // The list of ways to extend the rule is a customizable select: its options take the focus, not the select.
  rule: async (p) => { await p.locator('#rules option:checked').first().focus(); await p.keyboard.press('ArrowDown'); await p.keyboard.press('Space') },
  chip: async (p) => { await p.locator('button[value=hyphens]').focus(); await p.keyboard.press('Tab'); await p.keyboard.press('Shift+Tab') },
  amount: async (p) => { await p.locator('#amount').focus(); await p.locator('#amount').fill('131,00 €') },
  theirs: async (p) => { await p.locator('#amount').focus(); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('ArrowRight') },
  yours: async (p) => { await steps.theirs(p); await p.keyboard.press('ArrowLeft') },
  reset: async (p) => { await p.locator('[aria-label="Reset font-size"]').focus(); await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab') },
  size: async (p) => { await p.locator('#size').focus(); await p.keyboard.press('ControlOrMeta+a'); await p.keyboard.type('12') },
  weight: async (p) => { await p.locator('#weight').focus() },
  mark: async (p) => { await p.locator('[aria-label="Declare font-weight"]').focus() },
  log: dock('print-log'),
  logLong: async (p) => { await dock('print-log')(p); await lines(p) },
  logEnd: async (p) => { await steps.logLong(p); await p.locator('#print-log').evaluate((e) => e.scrollTop = e.scrollHeight) },
  resources: dock('resources'),
  source: dock('source'),
  allShut: async (p) => { await dock('structure')(p).catch(() => {}); await p.locator('#styles > header > button').click() },
  treeNarrow: toWidth('structure', 'Home'),
  treeWide: toWidth('structure', 'End'),
  stylesNarrow: toWidth('styles', 'Home'),
  stylesWide: toWidth('styles', 'End'),
  structure: dock('structure'),
  styles: dock('styles'),
}

await probe(`editor walk ${scheme} ${width}`, async ({ page, base, see }) => {
  for (const name of only.length ? only : Object.keys(steps)) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
    await page.goto(`${base}/dev/studio.html`)
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(350)
    if (css) await page.evaluate((css) => { const s = new CSSStyleSheet(); s.replaceSync(css); const r = document.getElementById('studio').shadowRoot; r.adoptedStyleSheets = [...r.adoptedStyleSheets, s] }, css)
    try { await steps[name](page) } catch (error) { see(name, `FAILED ${error.message.split('\n')[0]}`); continue }
    await page.waitForTimeout(200)
    await page.screenshot({ path: `${folder}/${name}-${scheme}-${width}.png` })
    see(name, 'taken')
  }
}, { engines: ['chromium'], viewport })
