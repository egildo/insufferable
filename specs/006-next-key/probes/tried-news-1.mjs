// The plans for callout, status and toast on paper (elements/news.md), tried as a worker would: the plan's own
// `git apply` lines on a copy of cda1976 in a new folder, built there, and served to the pages in place of the shipped files.
// Run: node specs/006-next-key/probes/tried-news-1.mjs
import { execSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { probe } from './browser.mjs'

const root = fileURLToPath(new URL('../../..', import.meta.url))
const copy = mkdtempSync(join(tmpdir(), 'tried-news-'))
const P = join(root, 'specs/006-next-key/elements/news.patch')
execSync(`git -C '${root}' archive cda1976 | tar x -C '${copy}'`)
symlinkSync(join(root, 'node_modules'), join(copy, 'node_modules'))
execSync(`git init -q && git apply --include='*callout*' '${P}' && git apply --include='*status*' --include=dev/index.html --include=manual.md --include=guide.md '${P}' && git apply --include='*toast*' '${P}' && pnpm build`, { cwd: copy, stdio: 'ignore' })
const read = (at, f) => readFileSync(join(at, f), 'utf8')
const after = read(copy, 'dist/insufferable.css'), before = read(root, 'dist/insufferable.css')
if (!after.includes('small.status') || after === before || !after.includes('&:not(.off)')) throw new Error('the change is not in the built sheet')
console.log(`copy: ${copy}`)

const patched = async (page, on) => {
  await page.unroute('**/dist/insufferable.css'); await page.unroute('**/dev/callout.html')
  if (!on) return
  await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: after }))
  await page.route('**/dev/callout.html', (r) => r.fulfill({ contentType: 'text/html', body: read(copy, 'dev/callout.html') }))
}
const both = [['today', false], ['planned', true]]
// ink: pixels darker or lighter than the corner, in a picture
const pixels = (page, shot) => page.evaluate(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return { w: i.width, h: i.height, d: [...c.getImageData(0, 0, i.width, i.height).data] } }, shot.toString('base64'))
const differ = async (page, a, b) => { const [x, y] = [await pixels(page, a), await pixels(page, b)]; return x.d.some((v, i) => Math.abs(v - y.d[i]) > 48) }
const kinds = ['', 'ok', 'warn', 'danger', 'off', 'new']

await probe('status: the word', async ({ page, blank, see, expect, ax }) => {
  for (const [name, on] of both) {
    await patched(page, on)
    const got = {}
    for (const [k, html] of [['filled', '<small class="status ok">Synced</small> Synced'], ['empty', '<small class="status ok"></small> Synced']]) {
      await blank(`<p id="p">${html}</p>`)
      got[k] = { tree: (await ax('#p')).split('Synced').length - 1, text: (await page.$eval('#p', (e) => e.innerText)).split('Synced').length - 1, mark: await page.$eval('small', (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((n) => Math.round(n * 10) / 10) }), line: await page.$eval('#p', (e) => e.offsetHeight) }
    }
    see(name, got)
    expect(`${name}: the word once with an empty mark, twice with a filled one`, [got.empty.tree, got.empty.text, got.filled.tree, got.filled.text], [1, 1, 2, 2])
    expect(`${name}: the empty mark is where the filled one was`, [got.empty.mark, got.empty.line], [got.filled.mark, got.filled.line])
  }
})

const sheetOfMarks = `<style>body{margin:0} i{position:absolute;top:8px;inline-size:24px;block-size:24px;display:grid;place-items:center}</style>${kinds.map((k, i) => `<i id="k${i}" style="left:${8 + 32 * i}px"><small class="status ${k}"></small></i>`).join('')}`
await probe('status: shapes, forced colours', async ({ page, blank, see, expect }) => {
  for (const [name, on] of both) {
    await patched(page, on); await blank(sheetOfMarks)
    const s = []; for (const i of kinds.keys()) s.push(await page.locator(`#k${i}`).screenshot())
    const [none, ok, warn, danger, off, fresh] = s
    expect(`${name}: ok, grey, new told from off`, [await differ(page, ok, off), await differ(page, none, off), await differ(page, fresh, off)], [on, on, on])
    expect(`${name}: ok/warn, ok/danger, warn/danger`, [await differ(page, ok, warn), await differ(page, ok, danger), await differ(page, warn, danger)], [true, true, true])
  }
}, { forcedColors: 'active', deviceScaleFactor: 2, engines: ['chromium', 'firefox'] })

// The new rule sets a border of half the box: at a fractional density or zoom the two halves may not meet.
const hole = async (page) => {
  const got = []
  for (const k of [1, 3]) { // ok, danger
    const shot = await pixels(page, await page.locator(`#k${k} small`).screenshot({ scale: 'device' }))
    const at = (x, y) => shot.d.slice((y * shot.w + x) * 4, (y * shot.w + x) * 4 + 3).reduce((a, b) => a + b, 0)
    const bg = 765
    let light = 0
    for (let y = Math.floor(shot.h * .35); y < Math.ceil(shot.h * .65); y++) for (let x = Math.floor(shot.w * .35); x < Math.ceil(shot.w * .65); x++) if (Math.abs(at(x, y) - bg) < 200) light++
    got.push(light)
  }
  return got
}
for (const dpr of [1, 1.1, 1.25, 1.5, 1.75]) await probe(`status: hole in the middle at density ${dpr}`, async ({ page, blank, see, expect }) => {
  for (const [name, on] of both) {
    await patched(page, on)
    for (const zoom of [1, 1.1, 1.33]) {
      await blank(`${sheetOfMarks}<style>body{zoom:${zoom}}</style>`)
      const got = await hole(page)
      if (on) expect(`${name}, zoom ${zoom}: light pixels in the middle of ok, danger`, got, [0, 0]); else see(`${name}, control, zoom ${zoom}: light pixels`, got)
    }
  }
}, { forcedColors: 'active', colorScheme: 'light', deviceScaleFactor: dpr, engines: ['chromium', 'firefox'] })

await probe('status neighbours: log line, dock button, off', async ({ page, base, see, expect }) => {
  const got = {}
  for (const [name, on] of both) {
    await patched(page, on); await page.goto(`${base}/dev/status.html`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
    got[name] = await page.$$eval('small.status', (all) => all.map((e) => { const r = e.getBoundingClientRect(), p = e.parentElement.getBoundingClientRect(); return [e.className, Math.round(r.x - p.x), Math.round(r.y - p.y), r.width, r.height, getComputedStyle(e).borderTopWidth] }))
  }
  const box = (l) => l.map((m) => m.slice(0, 5))
  expect('no mark on dev/status.html moves or changes size', box(got.planned), box(got.today))
  see('borders, planned', [...new Set(got.planned.map((m) => `${m[0]} ${m[5]}`))])
  expect('off keeps its 2px ring', [...new Set(got.planned.filter((m) => m[0].includes('off')).map((m) => m[5]))], ['2px'])
})

await probe('callout: the case today and with the page', async ({ page, base, blank, see, expect, engine }) => {
  await patched(page, true)
  await blank(`<div role="alert" id="a"></div><div role="status" class="warn" id="s">Text</div><div role="status" id="w"></div><div role="note" class="warn" id="n"><p>11 of 12.</p></div>
  <div style="display:flex;flex-direction:column;gap:16px" id="f"><p style="margin:0">a</p><div role="status" id="e"></div><p style="margin:0">b</p></div>`)
  const h = (id) => page.$eval(`#${id}`, (e) => e.getBoundingClientRect().height)
  expect('an empty alert is drawn', await h('a'), 26)
  expect('status.warn has no callout bar', await page.$eval('#s', (e) => getComputedStyle(e).borderInlineStartWidth), '0px')
  expect('an empty status is 0 high', await h('w'), 0)
  const alone = await h('n')
  await page.$eval('#w', (w) => w.append(document.getElementById('n')))
  expect('a note in a status: same height as alone', await h('w'), alone)
  see('in a flex column with a 16px gap, the empty status: distance from a to b (16 without it)', await page.$eval('#f', (f) => f.lastElementChild.getBoundingClientRect().top - f.firstElementChild.getBoundingClientRect().bottom))
  for (const [name, on] of both) {
    await patched(page, on); await page.goto(`${base}/dev/callout.html`); await page.waitForTimeout(300)
    const button = page.getByRole('button', { name: 'Print twelve labels' })
    expect(`${name}: the page has the button`, await button.count(), on ? 1 : 0)
    if (!on) continue
    await button.click(); await button.click()
    expect('one note in the status after two presses', await page.$$eval('#printed > [role=note].warn', (a) => a.map((e) => [e.textContent, e.offsetHeight > 0])), [['11 of 12 printed. Did not print: 7.', true]])
    see('logged', (await page.locator('body').innerText()).split('note put into the status').length - 1)
  }
  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page); await cdp.send('Accessibility.enable')
    for (const to of ['notice', 'sentence']) {
      await blank(`<input aria-label="Amount" aria-describedby="${to}"><div role="alert" class="warn" id="notice"><p id="sentence">Changed elsewhere to 131,04 €</p><div><button>Take theirs</button><button>Keep mine</button></div></div>`)
      const { nodes } = await cdp.send('Accessibility.getFullAXTree')
      see(`described by the ${to}`, nodes.find((n) => n.role?.value === 'textbox')?.description?.value)
    }
  }
})

// The page's advice leans on the status rule: an empty mark before the words.
await probe('callout: three kinds with a mark, forced colours', async ({ page, blank, see }) => {
  for (const [name, on] of both) {
    await patched(page, on)
    await blank(`<style>p{font-size:16px}</style>${['', 'warn', 'danger'].map((k) => `<div role="note" class="${k}" id="c${k}"><p><small class="status ${k || 'ok'}"></small> Words</p></div>`).join('')}<div role="note" id="x0"><p>Words</p></div><div role="note" class="danger" id="x1"><p>Words</p></div>`)
    const s = async (id) => page.locator(`#${id}`).screenshot()
    see(`${name}: without marks, plain and danger differ`, await differ(page, await s('x0'), await s('x1')))
    see(`${name}: with marks, ok/warn, ok/danger, warn/danger differ`, [await differ(page, await s('c'), await s('cwarn')), await differ(page, await s('c'), await s('cdanger')), await differ(page, await s('cwarn'), await s('cdanger'))])
  }
}, { forcedColors: 'active', deviceScaleFactor: 2, engines: ['chromium', 'firefox'] })

const lines = Array.from({ length: 66 }, (_, i) => `<p>Line ${i}. Quince keeps for weeks in a cool place; cook it slowly, stir it often, let it set overnight.</p>`).join('')
await probe('toast on paper', async ({ page, base, blank, see, expect, engine }) => {
  for (const [name, on] of both) {
    await patched(page, on)
    await page.emulateMedia({ media: 'screen' })
    await page.goto(`${base}/dev/toast.html`); await page.waitForTimeout(300)
    await page.getByRole('button', { name: 'Save the recipe' }).click()
    await page.getByRole('button', { name: 'Fail to save' }).click()
    const shown = () => page.evaluate(() => [...document.querySelectorAll('.toast')].map((e) => e.checkVisibility()))
    expect(`${name}, control: on the screen`, await shown(), [true, true])
    await page.emulateMedia({ media: 'print' })
    expect(`${name}: on paper (one is role=alert)`, await shown(), [!on, !on])
    await page.addStyleTag({ content: '@media print { .toasts { display: grid } }' })
    expect(`${name}: the app's own line wins`, await shown(), [true, true])
    await page.emulateMedia({ media: 'screen' })
    await blank(`<div role="alert" class="warn" id="c"><p>Kept.</p></div>${lines}<div class="toasts" role="status"><div class="toast"><p>Membrillo saved.</p></div></div>`)
    await page.emulateMedia({ media: 'print' })
    expect(`${name}, neighbour: an alert callout still prints`, await page.$eval('#c', (e) => e.checkVisibility()), true)
    if (engine !== 'chromium') continue
    const pdf = join(copy, `${name}.pdf`)
    await page.pdf({ path: pdf, format: 'A4', printBackground: true })
    const sheets = execSync(`pdftotext '${pdf}' -`).toString().split('\f').filter((s) => s.trim())
    expect(`${name}: sheets, and sheets with the toast`, [sheets.length, sheets.filter((s) => s.includes('Membrillo')).length], on ? [3, 0] : [3, 3])
  }
})
