// A toast on paper: without a rule, with the page's line, with the same line inside the kit's layer on a copy of the sheet, and undone by an app.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const sheet = readFileSync(new URL('../../../dist/insufferable.css', import.meta.url), 'utf8')
const KIT = '\n@layer ins.components { @media print { .toasts { display: none } } }\n'
const PAGE = '<style>@media print { .toasts { display: none } }</style>'
const UNDO = '<style>@media print { .toasts { display: grid } }</style>'
const CASES = [['no rule', '', false], ['the page’s line, unlayered', PAGE, false], ['the kit’s line, in ins.components', '', true], ['the kit’s line, undone by the app', UNDO, true]]
const body = `<main>${Array.from({ length: 66 }, (_, i) => `<p>Line ${i}. Quince keeps for weeks in a cool place; cook it slowly, stir it often, let it set overnight.</p>`).join('')}</main>
<div class="toasts" role="status"><div class="toast"><p>Membrillo saved.</p></div></div>`

// Words of each sheet, with their boxes, from pdftotext.
const read = (file) => readFileSync(file, 'utf8').split('<page ').slice(1).map((sheet) =>
  [...sheet.matchAll(/<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</g)].map(([, a, b, c, d, text]) => ({ x: +a, y: +b, X: +c, Y: +d, text })))

await probe('toast on paper', async ({ page, engine, blank, see, expect }) => {
  for (const [name, style, kit] of CASES) {
    await page.unroute('**/dist/insufferable.css').catch(() => {})
    if (kit) await page.route('**/dist/insufferable.css', (route) => route.fulfill({ contentType: 'text/css', body: sheet + KIT }))
    await page.emulateMedia({ media: 'screen' })
    await blank(style + body)
    await page.waitForTimeout(400)
    const screen = await page.$eval('.toasts', (el) => getComputedStyle(el).display)
    await page.emulateMedia({ media: 'print' })
    const print = await page.$eval('.toasts', (el) => getComputedStyle(el).display)
    const hidden = name === 'the page’s line, unlayered' || name === 'the kit’s line, in ins.components'
    expect(`${name}: display on screen, on paper`, [screen, print], ['grid', hidden ? 'none' : 'grid'])
    if (engine !== 'chromium') continue
    const dir = mkdtempSync(join(process.env.SHOTS ?? tmpdir(), 'toast-paper-'))
    await page.pdf({ path: join(dir, 'a.pdf'), format: 'A4', printBackground: true })
    execFileSync('pdftotext', ['-bbox', join(dir, 'a.pdf'), join(dir, 'a.html')])
    execFileSync('pdftoppm', ['-r', '60', '-png', join(dir, 'a.pdf'), join(dir, 'sheet')])
    const sheets = read(join(dir, 'a.html'))
    const got = sheets.map((words) => {
      const toast = words.filter((w) => w.text === 'Membrillo')
      // text under the toast: other words crossing the line its words stand on, from its first word rightwards
      const under = toast.length ? words.filter((w) => !['Membrillo', 'saved.'].includes(w.text) && w.y < toast[0].Y && w.Y > toast[0].y && w.X > toast[0].x).length : 0
      return { toast: toast.length, wordsUnderIt: under }
    })
    see(`${name}: sheets (pictures in ${dir})`, got)
    expect(`${name}: sheets, and toasts on them`, [sheets.length, got.filter((s) => s.toast).length], [3, hidden ? 0 : 3])
  }
})
