// The header's box with no eligible row, and after Back and Reset. Patched copies of the built table module.
// Header reads o clear, - mixed, x ticked, then "d" when disabled.
import { probe } from './browser.mjs'
import { built, rules, swap } from './element-table-membership-rules.mjs'

const MARK = 'all.indeterminate = checked > 0 && checked < boxes.length;'
// no eligible row, ticked
const ticked = swap(rules.c, 'all.checked = boxes.length > 0 && checked === boxes.length;', 'all.checked = checked === boxes.length;')
// no eligible row, disabled; the element remembers that it was the one
const off = swap(swap(rules.c, MARK, `${MARK}
        if (boxes.length === 0 && !all.disabled) { all.disabled = true; this.#off = all; }
        else if (boxes.length > 0 && this.#off === all) { all.disabled = false; this.#off = null; }`), '#onCommand = (event) => {', '#off = null;\n    #onCommand = (event) => {')

// the count: after Back and after Reset
const count = (base, { at = 'this.#root', later = 'setTimeout(() => this.#sync())' } = {}) => swap(swap(swap(base,
  '#onCommand = (event) => {', `#root;
    #again = () => ${later};
    #onCommand = (event) => {`),
  "this.addEventListener('command', this.#onCommand);", `this.addEventListener('command', this.#onCommand);
        this.#root = this.getRootNode();
        ${at}.addEventListener('reset', this.#again);
        window.addEventListener('pageshow', this.#again);`),
  "this.removeEventListener('command', this.#onCommand);", `this.removeEventListener('command', this.#onCommand);
        ${at}.removeEventListener('reset', this.#again);
        window.removeEventListener('pageshow', this.#again);`)

const modules = { shipped: built, clear: rules.c, ticked, off, count: count(built), onDocument: count(built, { at: 'document' }), atOnce: count(built, { later: 'this.#sync()' }), microtask: count(built, { later: 'queueMicrotask(() => this.#sync())' }) }

const box = (id, more = '') => `<input type="checkbox" id="${id}" aria-label="${id}" ${more}>`
const tr = (id, more = '', attr = '') => `<tr ${attr}><td>${box(id, more)}</td><td>${id}</td></tr>`
const table = (rows, { n = '', head = '', attr = '' } = {}) => `<insufferable-table id="t${n}" ${attr}><table aria-label="t${n}"><thead><tr><th>${box(`all${n}`, head)}</th><th>Name</th></tr></thead><tbody>${rows}</tbody></table></insufferable-table>`
const script = (which) => `<script type="module" src="/dist/components/table.js?m=${which}"></script>`

await probe('table: no eligible row, and the count that stays true', async ({ page, base, blank, engine, see, expect }) => {
  await page.route('**/dist/components/table.js*', (route) => route.fulfill({ contentType: 'text/javascript', body: modules[new URL(route.request().url()).searchParams.get('m')] }))
  await page.addInitScript(() => {
    const live = window.live = []
    const { addEventListener: add, removeEventListener: remove } = EventTarget.prototype
    EventTarget.prototype.addEventListener = function (type, fn, o) { if (type === 'reset' || type === 'pageshow') live.push([this, type, fn]); return add.call(this, type, fn, o) }
    EventTarget.prototype.removeEventListener = function (type, fn, o) { const i = live.findIndex(([t, y, f]) => t === this && y === type && f === fn); if (i >= 0) live.splice(i, 1); return remove.call(this, type, fn, o) }
  })
  const open = async (which, markup) => {
    await page.goto('about:blank')
    await blank(`${markup}${script(which)}`)
    await page.waitForFunction(() => customElements.get('insufferable-table'))
    await page.waitForTimeout(50)
  }
  const head = (id = 'all', root) => page.evaluate(([id, root]) => { const b = (root ? document.querySelector(root).shadowRoot : document).getElementById(id); return `${b.indeterminate ? '-' : b.checked ? 'x' : 'o'}${b.disabled ? 'd' : ''}` }, [id, root])
  const press = async (id) => { await page.locator(`#${id}`).click({ force: true }); await page.waitForTimeout(50) }
  const ticks = () => page.$$eval('tbody input:checked', (all) => all.map((b) => b.id).join(' '))

  console.log(' -- no eligible row')
  const empty = { 'all rows hidden': tr('a', '', 'hidden') + tr('b', '', 'hidden'), 'all disabled, one of them locked and ticked': tr('a', 'disabled') + tr('lock', 'checked disabled'), 'no rows': '' }
  const got = {}
  for (const which of ['shipped', 'clear', 'ticked', 'off']) for (const [name, rows] of Object.entries(empty)) {
    await open(which, table(rows))
    const before = await head()
    await press('all')
    got[`${which} · ${name}`] = `${before} -> ${await head()} [${await ticks()}]`
    see(`${which} · ${name}`, got[`${which} · ${name}`])
  }
  expect('rule c, clear: the press flashes and returns', got['clear · no rows'], 'o -> o []')
  expect('ticked: a header ticked over nothing', got['ticked · all rows hidden'], 'x -> x []')
  expect('disabled by the element, locked row stays ticked', got['off · all disabled, one of them locked and ticked'], 'od -> od [lock]')
  expect('shipped takes hidden rows', got['shipped · all rows hidden'], 'o -> x [a b]')
  await open('off', table(tr('a', '', 'hidden') + tr('lock', 'checked disabled')))
  see('the locked row: tinted', await page.$$eval('tbody tr', (all) => all.map((r) => getComputedStyle(r).backgroundColor !== 'rgba(0, 0, 0, 0)')))
  if (process.env.SHOTS) for (const which of ['clear', 'ticked', 'off']) {
    await open(which, table(tr('a', 'disabled') + tr('lock', 'checked disabled')))
    await page.locator('table').screenshot({ path: `${process.env.SHOTS}/${engine}-${which}.png` })
  }

  console.log(' -- whose disabled')
  await open('off', table(tr('a'), { head: 'disabled' }))
  expect('the app disabled the header box, rows eligible: left alone', await head(), 'od')
  await open('off', table(tr('a')))
  const row = (hidden) => page.evaluate((hidden) => { document.querySelector('tbody tr').hidden = hidden }, hidden)
  await row(true); await page.waitForTimeout(30)
  expect('rows filtered away: disabled', await head(), 'od')
  await row(false); await page.waitForTimeout(30)
  expect('rows back: enabled again', await head(), 'o')
  await row(true); await page.waitForTimeout(30)
  await page.evaluate(() => all.setAttribute('disabled', ''))
  await row(false); await page.waitForTimeout(30)
  expect('the app disabled it while the element held it disabled: the element undoes the app', await head(), 'o')
  for (const attr of ['', 'grid']) {
    await open('off', table(tr('a'), { attr }))
    await page.focus('#all')
    await row(true); await page.waitForTimeout(100)
    see(`${attr || 'no grid'}: focus on the header box, then every row hidden, focus is at`, await page.evaluate(() => `${document.activeElement.tagName} ${document.activeElement.id}`))
  }

  console.log(' -- Back')
  for (const which of ['shipped', 'count', 'atOnce']) for (const [name, markup] of [['plain', table(tr('a') + tr('b'))], ['in a form', `<form>${table(tr('a', 'name="o"') + tr('b', 'name="o"'))}</form>`]]) {
    await open(which, markup)
    await press('a')
    await page.goto(`${base}/package.json`)
    await page.goBack()
    await page.waitForTimeout(600)
    const s = `${await head()} [${await ticks()}]`
    see(`${which} · ${name}`, s)
    if (which === 'count') expect(`Back, ${name}: header true to the boxes`, s, s.endsWith('[a]') ? '- [a]' : 'o []')
    if (which === 'shipped' && engine === 'chromium') expect(`Back, ${name}: shipped is stale`, s, 'o [a]')
  }

  console.log(' -- Reset')
  const form = (checked) => `<form id="f">${table(tr('a', checked) + tr('b'))}<button type="reset" id="rs">Reset</button></form>`
  const resets = {
    'unticked in markup': [form(''), async () => { await press('a') }, 'o'],
    'ticked in markup': [form('checked'), async () => { await press('a') }, '-'],
    'two forms, one reset': [`<form>${table(tr('a') + tr('b'))}<button type="reset" id="rs">Reset</button></form><form>${table(tr('c') + tr('d'), { n: '2' })}</form>`, async () => { await press('a'); await press('c') }, 'o'],
    'boxes tied to another form by form=': [`<form id="other"><button type="reset" id="rs">Reset</button></form>${table(tr('a', 'form="other"') + tr('b', 'form="other"'))}`, async () => { await press('a') }, 'o'],
    'form.reset() by script': [form(''), async () => { await press('a') }, 'o'],
  }
  for (const which of ['shipped', 'count', 'atOnce', 'microtask']) for (const [name, [markup, before, want]] of Object.entries(resets)) {
    await open(which, markup)
    await before()
    if (name === 'form.reset() by script') await page.evaluate(() => f.reset())
    else await page.click('#rs')
    await page.waitForTimeout(100)
    const s = await head()
    see(`${which} · ${name}`, `${s} [${await ticks()}]${name.startsWith('two') ? ` second header ${await head('all2')}` : ''}`)
    if (which === 'count') expect(`Reset, ${name}`, s, want)
    if (which === 'count' && name.startsWith('two')) expect('the other form keeps its mixed header', await head('all2'), '-')
    if (which === 'shipped') expect(`Reset, ${name}: shipped is stale`, s === want, false)
  }

  console.log(' -- the whole app in one shadow root')
  for (const which of ['shipped', 'count', 'onDocument']) {
    await page.goto('about:blank')
    await blank(`<div id="host"></div><script>host.attachShadow({ mode: 'open' }).innerHTML = ${JSON.stringify(`<form>${table(tr('a') + tr('b'))}<button type="reset" id="rs">Reset</button></form>`)}</script>${script(which)}`)
    await page.waitForFunction(() => customElements.get('insufferable-table'))
    await page.locator('#a').click()
    const before = await head('all', '#host')
    await page.locator('#rs').click()
    await page.waitForTimeout(100)
    const s = `${before} -> ${await head('all', '#host')}`
    see(`${which}`, s)
    expect(`shadow root, ${which}`, s, which === 'count' ? '- -> o' : '- -> -')
  }

  console.log(' -- removal')
  await open('count', table(tr('a')))
  const listeners = () => page.evaluate(() => window.live.filter(([, , f]) => f).map(([t, y]) => `${y} on ${t === window ? 'window' : t === document ? 'document' : t.constructor.name}`).sort())
  const ours = await listeners()
  see('listeners while connected', ours)
  await page.evaluate(() => { window.gone = t; t.remove() })
  expect('listeners after removal', await listeners(), [])
  await page.evaluate(() => { document.body.append(gone); gone.remove(); document.body.append(gone) })
  expect('listeners after moving it twice', await listeners(), ours)
})
