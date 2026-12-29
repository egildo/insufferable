// news: the plans for status, toast and log, each case on the kit as shipped and with the planned rules added to it.
// Run: node specs/006-next-key/probes/element-news-lead.mjs
// Once the plans are built and `pnpm build` has run, add --built: it then holds dist/ itself to them, and adds nothing.
// --hidden, with either, tries the shared rule for `hidden` on every element of the kit's pages; elements/shared.md owns that rule.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const RULES = `
@media print, (forced-colors: active) { small.status:not(.off) { border-width: calc(var(--ins-status-inline-size, var(--ins-size-dot)) / 2) } }
ol.log > li > :not(time, small.status) { grid-column: 3; min-inline-size: 0; overflow-wrap: anywhere }
@media print { .toasts { display: none } }`
const HIDDEN = '<style>@layer ins.tokens, ins.base, ins.components, ins.hidden; @layer ins.hidden { [hidden]:not([hidden=until-found]) { display: none } }</style>'
const built = process.argv.includes('--built')
const sheets = built ? { planned: '' } : { today: '', planned: `<style>@layer ins.components {${RULES}}</style>` }
const each = Object.entries(sheets).map(([name, css]) => ({ name, css, after: name === 'planned' }))

// ---------- status
const kinds = ['', 'ok', 'warn', 'danger', 'off', 'new']
const differ = (page, a, b) => page.evaluate(async ([a, b]) => {
  const load = async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }
  const [x, y] = [await load(a), await load(b)]
  return x.some((v, i) => Math.abs(v - y[i]) > 48)
}, [a.toString('base64'), b.toString('base64')])
const marks = async ({ page, blank, expect }, forced) => {
  for (const { name, css, after } of each) {
    await blank(`${css}<style>body{margin:0} i{position:absolute;top:8px;inline-size:24px;block-size:24px;display:grid;place-items:center}</style>${kinds.map((k, i) => `<i id="k${i}" style="left:${8 + 32 * i}px"><small class="status ${k}">word</small></i>`).join('')}`)
    const shots = []
    for (const i of kinds.keys()) shots.push(await page.locator(`#k${i}`).screenshot())
    const [none, ok, warn, danger, off, fresh] = shots
    for (const [pair, a, b] of [['ok and off', ok, off], ['the grey dot and off', none, off], ['new and off', fresh, off]]) expect(`${name}: ${pair} are told apart`, await differ(page, a, b), !forced || after)
    expect(`${name}: ok, warn and danger are told apart`, [await differ(page, ok, warn), await differ(page, ok, danger), await differ(page, warn, danger)], [true, true, true])
    if (forced) expect(`${name}, control: ok and the grey dot are still one picture`, await differ(page, ok, none), false)
    expect(`${name}: every mark is 8 by 8`, await page.$$eval('small', (all) => all.every((e) => e.offsetWidth === 8 && e.offsetHeight === 8)), true)
  }
}
await probe('status, forced colours', (t) => marks(t, true), { forcedColors: 'active', deviceScaleFactor: 2, engines: ['chromium', 'firefox'] })
await probe('status, ordinary colours', (t) => marks(t, false), { deviceScaleFactor: 2 })

// ---------- toast
await probe('toast on paper', async ({ page, blank, expect }) => {
  for (const { name, css, after } of each) {
    await blank(`${css}<p>Text</p><div class="toasts" role="status"><div class="toast"><p>Saved.</p></div></div>`)
    const shown = () => page.$eval('.toasts', (e) => getComputedStyle(e).display)
    expect(`${name}, control: on the screen`, await shown(), 'grid')
    await page.emulateMedia({ media: 'print' })
    expect(`${name}: on paper`, await shown(), after ? 'none' : 'grid')
    await page.addStyleTag({ content: '.toasts { display: grid }' })
    expect(`${name}: an app that wants it printed says so`, await shown(), 'grid')
    await page.emulateMedia({ media: 'screen' })
  }
})

// ---------- log
const time = '<time datetime="10:42">10:42</time>', ok = '<small class="status ok">Done</small>', off = '<small class="status off">Skipped</small>'
const long = 'Page 2 could not be drawn because the image it asks for is not in the folder any more'
const logs = {
  marked: `<li>${time} ${ok} <span>Printed 2 pages</span></li><li>${time} ${off} <span>${long}</span></li>`,
  mixed: `<li>${time} ${ok} <span>Printed 2 pages</span></li><li>${time} <span>Removed Quince jelly</span></li><li>${time} <span>${long}</span></li>`,
  bare: `<li>${time} <span>Removed Quince jelly</span></li><li>${time} <span>${long}</span></li>`,
  path: `<li>${time} ${ok} <span>${'a'.repeat(100)}</span></li>`,
  code: `<li>${time} <code>/Volumes/dev/quince/${'a'.repeat(60)}</code></li><li>${time} ${ok} <a href="#x">Printed</a></li>`,
  button: `<li>${time} ${ok} <span>Label 7 did not print</span> <button type="button" class="plain">Print again</button></li>`,
}
const lines = () => Object.fromEntries([...document.querySelectorAll('ol.log')].map((ol) => {
  const box = ol.getBoundingClientRect(), rtl = getComputedStyle(ol).direction === 'rtl'
  return [ol.id, {
    starts: [...ol.children].map((li) => Math.round(rtl ? box.right - li.lastElementChild.getBoundingClientRect().right : li.lastElementChild.getBoundingClientRect().left - box.left)),
    room: [...ol.children].map((li) => Math.round(li.lastElementChild.getBoundingClientRect().width)),
    over: ol.scrollWidth - ol.clientWidth, time: Math.round(ol.querySelector('time').getBoundingClientRect().width), timeLines: new Set([...ol.querySelector('time').getClientRects()].map((r) => r.top)).size,
  }]
}))
await probe('log: the columns', async ({ page, blank, see, expect }) => {
  for (const dir of ['ltr', 'rtl']) {
    let still
    for (const { name, css, after } of each) {
      await blank(`${css}<style>body{margin:0}</style><div dir="${dir}">${Object.entries(logs).map(([id, body]) => `<ol class="log" id="${id}">${body}</ol>`).join('')}</div>`)
      await page.evaluate(() => document.fonts.ready)
      const got = await page.evaluate(lines), at = `${name}, ${dir}`
      see(at, got)
      expect(`${at}: with and without a mark, one edge`, new Set(got.mixed.starts).size === 1, after)
      expect(`${at}: the long line without a mark has the room of one with it`, got.mixed.room[2] === got.marked.room[1], after)
      expect(`${at}: a path stays in the log`, [got.path.over, got.code.over].every((n) => n <= 0), after)
      expect(`${at}: code or a link needs no span`, new Set(got.code.starts).size === 1, after)
      expect(`${at}: a button left outside the words keeps out of the time's column`, got.button.starts[0] === got.marked.starts[0], after)
      expect(`${at}, control: no time is broken or widened`, [got.marked, got.path, got.mixed].map((l) => [l.time === got.marked.time, l.timeLines]), [[true, 1], [true, 1], [true, 1]])
      still ??= got.marked
      expect(`${at}, control: a log with a mark on every line does not move`, got.marked, still)
    }
  }
}, { viewport: { width: 300, height: 900 } })

// Following the end. `simple` believes every scroll event; the document's lines let only a move upwards stop them.
const SIMPLE = `let atEnd = true;
const follow = () => { if (atEnd) box.scrollTop = box.scrollHeight; };
box.addEventListener('scroll', () => { atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 2; });
new ResizeObserver(follow).observe(box);`
// The document's script, read out of log.md; `adding` names the box itself.
const DOC = readFileSync(new URL('../../../src/components/log.md', import.meta.url), 'utf8').match(/```js\n([\s\S]*?)```/)[1]
const FOLLOW = DOC.replace(/^const box = .*\n/, '')
if (FOLLOW === DOC) throw new Error("log.md's script no longer names its box on a line of its own")
const RECIPE = `let was; const follow = () => { if (was) box.scrollTop = box.scrollHeight; };`
const adding = (id, script) => `{ const box = document.getElementById('${id}'); ${script}
  window.add = (n) => { for (let i = 0; i < n; i++) { ${script === RECIPE ? 'was = box.scrollHeight - box.scrollTop - box.clientHeight < 2;' : ''} box.querySelector('ol').insertAdjacentHTML('beforeend', '<li><time datetime="10:43">10:43</time> <small class="status ok">Done</small> <span>Printed a label</span></li>'); follow() } }
  window.up = (n) => { box.scrollTop -= n }; window.ended = () => box.scrollHeight - box.scrollTop - box.clientHeight < 2; window.at = () => Math.round(box.scrollTop) }`

await probe('log: following the end in a pane that closes', async ({ page, base, expect }) => {
  const settle = () => page.waitForTimeout(150)
  const ended = async () => { await settle(); return page.evaluate(() => ended()) }
  for (const [name, script] of [['the recipe, which measures before each line', RECIPE], ['the document', FOLLOW]]) {
    const kept = script === FOLLOW
    await page.goto(`${base}/dev/shell.html`)
    await page.waitForFunction(() => customElements.get('insufferable-shell'))
    const toggle = page.getByRole('button', { name: /Print log/ })
    await page.addScriptTag({ content: adding('print-log', script) })
    const shut = async () => { await toggle.click(); await page.locator('#print-log').waitFor({ state: 'hidden' }) }
    const open = async () => { await toggle.click(); await page.locator('#print-log').waitFor() }
    await page.evaluate(() => add(60)) // the pane has never been open
    await open()
    expect(`${name}: opened for the first time, at the end`, await ended(), kept)
    await page.evaluate(() => up(-1e6)); await settle(); await page.evaluate(() => add(5))
    expect(`${name}, control: open, it follows`, await ended(), true)
    const times = []
    for (let i = 0; i < (kept ? 5 : 1); i++) { await shut(); await page.evaluate(() => add(20)); await open(); times.push(await ended()) }
    expect(`${name}: closed, twenty lines, opened again, at the end`, times.every(Boolean), kept)
    if (!kept) continue
    await page.evaluate(() => up(100)); await settle()
    const held = await page.evaluate(() => at())
    await page.evaluate(() => add(5)); await settle()
    expect('gone up to read, their place holds', await page.evaluate(() => at()), held)
    await shut(); await page.evaluate(() => add(5)); await open()
    expect('gone up, closed and opened: they are not taken to the end', await ended(), false)
    await page.evaluate(() => up(-1e6)); await settle(); await page.evaluate(() => add(5))
    expect('back at the end, it follows again', await ended(), true)
  }
}, { viewport: { width: 1280, height: 600 } })

// The box is made lower in the same moment in which a line arrives: the scroll event is still to come and finds a gap nobody made.
await probe('log: following the end in a box that shrinks', async ({ page, blank, expect }) => {
  for (const [name, script] of [['simple', SIMPLE], ['the document', FOLLOW]]) {
    await blank(`<style>#run { block-size: 300px; overflow: auto }</style><div id="run" role="log" aria-live="off" aria-label="Print run" tabindex="0"><ol class="log"></ol></div><script>${adding('run', script)}</script>`)
    await page.evaluate(() => add(60)); await page.waitForTimeout(150)
    await page.evaluate(() => { add(1); document.getElementById('run').style.blockSize = '200px' }); await page.waitForTimeout(150)
    expect(`${name}: still at the end`, await page.evaluate(() => ended()), script === FOLLOW)
  }
})

// The app takes lines from the head: the log keeps its last twenty.
await probe('log: following the end while the oldest lines go', async ({ page, blank, see, expect }) => {
  await blank(`<style>#run { block-size: 200px; overflow: auto }</style><div id="run" role="log" aria-live="off" aria-label="Print run" tabindex="0"><ol class="log"></ol></div><script>${adding('run', FOLLOW).slice(0, -1)}
    let n = 0; window.keep = (more) => new Promise((done) => { const one = () => { const ol = document.querySelector('#run ol'); ol.insertAdjacentHTML('beforeend', '<li id="l' + ++n + '"><time datetime="10:43">10:43</time> <span>Line ' + n + '</span></li>'); while (ol.children.length > 20) ol.firstElementChild.remove(); follow(); if (--more) setTimeout(one, 30); else done() }; one() }) }</script>`)
  const settle = () => page.waitForTimeout(150)
  await page.evaluate(() => keep(40)); await settle()
  expect('after 40 lines, 20 kept, still at the end', await page.evaluate(() => [document.querySelectorAll('#run li').length, ended()]), [20, true])
  await page.evaluate(() => up(100)); await settle()
  const held = await page.evaluate(() => { const top = document.getElementById('run').getBoundingClientRect().top, li = [...document.querySelectorAll('#run li')].find((li) => li.getBoundingClientRect().bottom > top); return [li.id, Math.round(li.getBoundingClientRect().top - top), Math.round(li.getBoundingClientRect().height)] })
  await page.evaluate(() => keep(5)); await settle()
  const moved = await page.evaluate(([id, was]) => Math.round(document.getElementById(id).getBoundingClientRect().top - document.getElementById('run').getBoundingClientRect().top) - was, held)
  see('a line is this high', held[2])
  expect('gone up, 5 more and 5 gone: their line moves by', moved, 0)
  expect('and they are not taken to the end', await page.evaluate(() => ended()), false)
  await page.evaluate(() => up(-1e6)); await settle(); await page.evaluate(() => keep(10)); await settle()
  expect('back at the end, it follows again', await page.evaluate(() => ended()), true)
})

// ---------- hidden, owned by the shared plan
if (process.argv.includes('--hidden')) await probe('hidden, on every element of the pages', async ({ page, base, see, expect }) => {
  for (const file of ['callout', 'status', 'toast', 'log', 'properties', 'avatar', 'tag', 'card', 'chips', 'shell', 'menu', 'tabs', 'dialog', 'drawer', 'tree', 'table']) {
    await page.goto(`${base}/dev/${file}.html`)
    await page.waitForTimeout(200)
    // Each element given `hidden` in turn, and what is still drawn; then what the rule changes in a page left alone.
    const drawn = () => page.evaluate(() => { const names = new Set(); for (const e of document.body.querySelectorAll('*')) { if (e.closest('svg, head, script, style, datalist') || e.hidden) continue; const was = getComputedStyle(e).display; if (was === 'none') continue; e.setAttribute('hidden', ''); if (getComputedStyle(e).display !== 'none') names.add(e.localName + (e.getAttribute('role') ? `[${e.getAttribute('role')}]` : '') + (e.classList.length ? `.${e.classList[0]}` : '')); e.removeAttribute('hidden') } return [...names] })
    const all = () => page.evaluate(() => [...document.body.querySelectorAll('*')].map((e) => getComputedStyle(e).display).join())
    const before = await drawn(), alone = await all()
    await page.evaluate((html) => document.head.insertAdjacentHTML('beforeend', html), HIDDEN)
    see(`${file}, drawn though hidden`, before.join(' ') || 'nothing')
    const left = await drawn()
    expect(`${file}: with the rule, nothing of the kit's is`, left.filter((n) => !/\.(row|stack)$/.test(n)), [])
    expect(`${file}, control: a class the page draws itself, unlayered, still wins`, left.includes('div.row'), true)
    expect(`${file}, control: nothing else changes`, await all() === alone, true)
  }
})
