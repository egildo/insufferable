// The combobox plan, each failing case as written, shipped then changed; then what the plan does not try.
//   node tried-values-combobox.mjs
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'
import { copy, served, has } from './tried-values-copy.mjs'

const P = ['*combobox*', 'src/keys.ts', 'test/keys.test.ts', 'dev/index.html']
const first = copy(P)
const both = copy(P, { then: ['values-escape.patch'] })
if (!has(both, 'dist/components/combobox.js', '#gone')) throw new Error('the change is not in the served file')

const mod = '<script type="module" src="/dist/components/combobox.js"></script>'
const html = ({ attrs = 'filter="none" results="{n}"', field = '', type = 'text', opts = '<option value="Champion"><option value="Chinese quince">', wrap = (s) => s, hint = '' } = {}) =>
  wrap(`<form id="f"><div id="p"><insufferable-combobox ${attrs}><label>Fruit <input id="i" type="${type}" list="v" name="i" ${field}></label><datalist id="v">${opts}</datalist></insufferable-combobox>${hint}</div><button id="b">Send</button></form>`) +
  `<script>window.sent=[];window.ev=[];f.addEventListener('submit',e=>{e.preventDefault();sent.push(i.value)});for(const t of ['input','change'])addEventListener(t,e=>ev.push(t+':'+e.isTrusted));addEventListener('keydown',e=>{window.taken=e.defaultPrevented})</script>${mod}`

await probe('combobox', async ({ page, base, blank, see, expect, engine }) => {
  const use = await served(page, both)
  const each = async (name, act, before, after) => { for (const [which, want] of [[false, before], [true, after]]) { use(which); expect(`${name} [${which ? 'changed' : 'shipped'}]`, await act(which), want) } }
  const press = async (...keys) => { for (const k of keys) await page.keyboard.press(k) }
  const type = (s) => page.keyboard.type(s)
  const start = async (o) => { await blank(html(o)); await page.waitForFunction(() => customElements.get('insufferable-combobox')); await page.focus('#i') }
  const set = async (s) => { await page.evaluate((s) => { v.innerHTML = s }, s); await page.waitForTimeout(40) }
  const state = () => page.evaluate(() => [i.value, sent, document.querySelector('[role=listbox]').matches(':popover-open')])
  const shown = () => page.$$eval('[role=option]', (a) => a.map((o) => o.textContent))

  // The table, row by row
  await each('redrawn under her', async () => { await start(); await type('ch'); await press('ArrowDown'); await set('<option value="Champion"><option value="Chinese quince">'); await press('Enter'); return state() }, ['ch', ['ch'], true], ['Champion', [], false])
  await each('reached option gone', async () => { await start(); await type('ch'); await press('ArrowDown'); await set('<option value="Cherry">'); await press('Enter'); return state() }, ['ch', ['ch'], true], ['ch', [], false])
  await each('reached option gone, Enter twice: sent', async () => { await start(); await type('ch'); await press('ArrowDown'); await set('<option value="Cherry">'); await press('Enter', 'Enter'); return (await state())[1] }, ['ch', 'ch'], ['ch'])
  await each('no option reached', async () => { await start(); await type('ch'); await press('Enter'); return state() }, ['ch', ['ch'], true], ['ch', ['ch'], false])
  for (const [n, init] of [['isComposing', { isComposing: true }], ['keyCode 229', { keyCode: 229 }]]) await each(`synthetic composing Enter (${n}): value`, async () => { await start(); await type('ch'); await press('ArrowDown'); await page.evaluate((init) => i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...init })), init); return page.inputValue('#i') }, 'Champion', 'ch')
  for (const key of ['Control+Enter', 'Meta+Enter']) await each(`${key} with option reached: value`, async () => { await start(); await type('ch'); await press('ArrowDown', key); return page.inputValue('#i') }, 'Champion', 'ch')
  await each('Shift+Down: reached', async () => { await start(); await type('ch'); await press('Shift+ArrowDown'); return page.evaluate(() => i.hasAttribute('aria-activedescendant')) }, true, false)
  await each('readonly, Down, Enter: value', async () => { await start({ field: 'readonly value="Vranja"' }); await press('ArrowDown', 'Enter'); return page.inputValue('#i') }, 'Champion', 'Vranja')
  await each('moved by the app, then rewritten: shown', async () => { await start(); await page.evaluate(() => p.append(p.firstElementChild)); await page.focus('#i'); await type('c'); await set('<option value="Cherry">'); return shown() }, ['Champion', 'Chinese quince'], ['Cherry'])
  await each('moved, then a click on an option: events', async () => { await start(); await page.evaluate(() => p.append(p.firstElementChild)); await page.focus('#i'); await type('c'); await page.evaluate(() => { ev.length = 0 }); await page.click('[role=option]'); return page.evaluate(() => ev) }, ['input:false', 'change:false'], ['input:false', 'change:false'])
  await each('Enter on a choice: events', async () => { await start(); await type('c'); await page.evaluate(() => { ev.length = 0 }); await press('ArrowDown', 'Enter'); return page.evaluate(() => ev) }, ['input:false', 'change:false'], ['input:false', 'change:false'])
  const line = '<option value="" label="The first 1 of 9" disabled><option value="Champion">'
  await each('a line of the app: shown', async () => { await start(); await set(line); await type('c'); return shown() }, engine === 'firefox' ? ['Champion'] : ['The first 1 of 9', 'Champion'], ['The first 1 of 9', 'Champion'])

  // The document's example: empty= over the button
  const clicks = async () => { const box = await page.locator('#b').boundingBox(); for (let n = 0; n < 3; n++) { await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(60) } return page.evaluate(() => sent.length) }
  use(false); await start({ attrs: 'results="{n} results" empty="No matches"' }); await type('zz'); expect('old example, shipped, three clicks send', await clicks(), 0)
  use(true); await start({ attrs: 'results="{n} results" empty="No matches"' }); await type('zz'); expect('old example, CHANGED module, three clicks send (empty= is not repaired by code)', await clicks(), 0)
  use(true); await start({ attrs: 'results="Results: {n}"', hint: '<small id="h">A name that is not in the list is welcome.</small>' }); await type('zz'); expect('new example, three clicks send', await clicks(), 3)

  // Escape
  const dialog = { wrap: (s) => `<dialog id="d">${s}</dialog>`, attrs: 'results="{n}"' }
  const inDialog = async (o) => { await blank(html(o)); await page.waitForFunction(() => customElements.get('insufferable-combobox')); await page.evaluate(() => d.showModal()); await page.focus('#i') }
  const esc = () => page.evaluate(() => [i.value, document.querySelector('[role=listbox]').matches(':popover-open'), d.open])
  for (const t of ['text', 'search']) await each(`modal dialog, ${t}: after Escape 1, after Escape 2`, async () => { await inDialog({ ...dialog, type: t }); await type('ch'); await press('Escape'); const a = await esc(); await press('Escape'); await page.waitForTimeout(60); return [a, await esc()] },
    t === 'text' ? [['ch', false, true], ['', false, true]] : [['ch', false, true], ['', engine !== 'webkit' ? false : false, true]],
    t === 'text' ? [['ch', false, true], ['ch', false, false]] : [['ch', false, true], engine === 'webkit' ? ['ch', false, false] : ['', false, true]])

  // Not tried by the plan: a server app that empties the datalist, waits, then fills it
  for (const [n, o] of [['no empty=, as the new example', { attrs: 'filter="none" results="{n}"' }], ['with empty=', { attrs: 'filter="none" results="{n}" empty="None"' }]]) {
    const got = []
    for (const which of [false, true]) { use(which); await start(o); await type('ch'); await set(''); await set('<option value="Champion">'); got.push((await state())[2]) }
    see(`cleared, then filled later, ${n}: list open [shipped, changed]`, got)
    expect(`cleared then filled, ${n}: changed matches shipped`, got[1], got[0])
    const reached = []
    for (const which of [false, true]) { use(which); await start(o); await type('ch'); await press('ArrowDown'); await set(''); await set('<option value="Champion">'); await press('Enter'); reached.push(await state()) }
    see(`same, with an option reached, then Enter [shipped, changed]`, reached)
  }

  // Neighbours: the field's sheet, and a combobox nobody is using
  for (const pageName of ['field', 'listbox']) {
    const shots = []
    for (const which of [false, false, true]) { use(which); await page.goto(`${base}/dev/${pageName}.html`, { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready); shots.push(await page.screenshot({ fullPage: true, animations: 'disabled' })) }
    if (!shots[0].equals(shots[1])) see(`dev/${pageName}.html`, 'shipped differs from itself: no verdict from pixels')
    else expect(`neighbour dev/${pageName}.html: same pixels`, shots[0].equals(shots[2]), true)
  }
  // The patched dev pages load and the first example works
  use(true); await page.goto(`${base}/dev/combobox.html`, { waitUntil: 'networkidle' }); await page.focus('input[name=variety]'); await type('ch'); await press('ArrowDown', 'Enter'); expect('dev/combobox.html: choose', await page.inputValue('input[name=variety]'), 'Champion')
  // Ordinary colours: the active option, long and short, does not move
  const geo = []
  for (const which of [false, true]) { use(which); await start({ attrs: 'filter="none"', opts: '<option value="Champion"><option value="Chinese quince of the rose family, picked late in October, kept in straw">', wrap: (s) => `<div style="inline-size:220px">${s}</div>` }); await type('c'); const g = []; for (let n = 0; n < 2; n++) { await press('ArrowDown'); g.push(await page.$$eval('[role=option]', (a) => a.map((o) => { const r = o.getBoundingClientRect(); return [r.width, r.height].map(Math.round).join('x') }))) } geo.push(g) }
  expect('option boxes as each becomes active', geo[1], geo[0])
})

// The repair tried for the cleared list: the changed module without the line that shuts an emptied list
await probe('combobox, cleared list, repair tried', async ({ page, blank, expect }) => {
  const line = 'if (!this.#list.childElementCount)\n            this.#close();\n        if (!was)'
  const js = readFileSync(`${both}/dist/components/combobox.js`, 'utf8'), cut = js.replace(/if \(!this\.#list\.childElementCount\)\s*this\.#close\(\);(?=\s*if \(!was\))/, '')
  if (cut === js) throw new Error('the line was not found')
  await served(page, both).then((use) => use(true))
  await page.route('**/dist/components/combobox.js', (r) => r.fulfill({ body: cut, contentType: 'text/javascript' }))
  const set = async (s) => { await page.evaluate((s) => { v.innerHTML = s }, s); await page.waitForTimeout(40) }
  const run = async (reach, then) => {
    await blank(html()); await page.waitForFunction(() => customElements.get('insufferable-combobox')); await page.focus('#i'); await page.keyboard.type('ch')
    if (reach) await page.keyboard.press('ArrowDown')
    await set(''); if (then) await set(then); if (reach) await page.keyboard.press('Enter')
    return page.evaluate(() => [sent, document.querySelector('[role=listbox]').matches(':popover-open')])
  }
  expect('cleared then filled: open', (await run(false, '<option value="Champion">'))[1], true)
  expect('reached, cleared then filled, Enter: nothing sent', await run(true, '<option value="Champion">'), [[], false])
  expect('reached, cleared and left empty, Enter: nothing sent', await run(true, ''), [[], false])
  await blank(html()); await page.focus('#i'); await page.keyboard.type('ch'); await set(''); await page.keyboard.press('Enter')
  expect('control: left empty, nothing reached, Enter is the form\'s', await page.evaluate(() => sent), ['ch'])
})

// Alone: values.patch without the escape patch keeps the second Escape
await probe('combobox, escape refused', async ({ page, blank, expect }) => {
  const use = await served(page, first); use(true)
  await blank(html({ attrs: 'results="{n}"' })); await page.focus('#i'); await page.keyboard.type('ch'); await page.keyboard.press('Escape'); await page.keyboard.press('Escape')
  expect('Escape twice empties, as shipped', await page.inputValue('#i'), '')
})
