// A candidate repair for the status rule: fill the mark by its border only where a ground is not drawn.
// Screen as today (the word stays in WebKit's copy), solid in forced colours and on paper. Run: node specs/006-next-key/probes/tried-news-3.mjs
import { execSync } from 'node:child_process'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const dir = mkdtempSync(join(tmpdir(), 'tried-news-paper-'))
const RULE = 'small.status:not(.off) { border-width: calc(var(--ins-status-inline-size, var(--ins-size-dot)) / 2) }'
const sheets = { today: '', planned: RULE, candidate: `@media print, (forced-colors: active) { ${RULE} }` }
const kinds = ['', 'ok', 'warn', 'danger', 'off', 'new']
const html = (css) => `<style>@layer ins.components { ${css} } body{margin:0} i{position:absolute;top:8px;inline-size:24px;block-size:24px;display:grid;place-items:center} p{margin-top:60px}</style>${kinds.map((k, i) => `<i id="k${i}" style="left:${8 + 32 * i}px"><small class="status ${k}"></small></i>`).join('')}<p id="p">File <small class="status ok">Synced</small> end</p>`
const same = async (page, a, b) => page.evaluate(async ([a, b]) => { const load = async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }; const [x, y] = [await load(a), await load(b)]; return !x.some((v, i) => Math.abs(v - y[i]) > 48) }, [a.toString('base64'), b.toString('base64')])
const shoot = async (page) => { const s = []; for (const i of kinds.keys()) s.push(await page.locator(`#k${i}`).screenshot()); return s }

await probe('candidate: screen', async ({ page, blank, expect }) => {
  await blank(html(sheets.today)); const today = await shoot(page)
  await blank(html(sheets.candidate)); const got = await shoot(page)
  expect('every mark is today’s picture', await Promise.all(got.map((s, i) => same(page, s, today[i]))), kinds.map(() => true))
  expect('the word is in innerText', await page.$eval('#p', (e) => e.innerText), 'File Synced end')
}, { deviceScaleFactor: 2 })

await probe('candidate: forced colours', async ({ page, blank, expect }) => {
  await blank(html(sheets.candidate))
  const [none, ok, , , off, fresh] = await shoot(page)
  expect('grey, ok, new told from off', [await same(page, none, off), await same(page, ok, off), await same(page, fresh, off)], [false, false, false])
}, { deviceScaleFactor: 2, forcedColors: 'active', engines: ['chromium', 'firefox'] })

await probe('paper without backgrounds', async ({ page, blank, see, expect }) => {
  for (const [name, css] of Object.entries(sheets)) {
    await blank(html(css))
    await page.pdf({ path: join(dir, `${name}.pdf`), width: '220px', height: '100px', printBackground: false })
    execSync(`pdftoppm -r 192 -png -singlefile '${dir}/${name}.pdf' '${dir}/${name}'`)
    const png = readFileSync(join(dir, `${name}.png`)).toString('base64')
    // dark pixels in the middle 2px of the ok mark (second cell), at 2 device pixels per px
    const inked = await page.evaluate(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return [...c.getImageData((8 + 32 + 12) * 2 - 2, (8 + 12) * 2 - 2, 4, 4).data].filter((v, n) => n % 4 === 0 && v < 200).length }, png)
    see(`${name}: inked pixels of 16`, inked)
    expect(`${name}: the middle of the ok mark is inked`, inked === 16, name !== 'today')
  }
}, { engines: ['chromium'] })
