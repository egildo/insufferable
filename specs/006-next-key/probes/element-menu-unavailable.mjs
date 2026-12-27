// An unavailable menu item that can be reached: where the focus lands, who refuses the press, what a press on a
// `disabled` item does, how legible it is, and what forced colours leave of it. The shipped module is the control;
// every change is made to a served copy, so nothing in dist/ changes. Run: node specs/006-next-key/probes/element-menu-unavailable.mjs
// Arguments pick parts: reach refuse press contrast forced count.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const only = process.argv.slice(2)
const want = (part) => only.length === 0 || only.includes(part)

const shippedCode = readFileSync(new URL('../../../dist/components/menu.js', import.meta.url), 'utf8')

// The patches, as exact text. REACH changes the walk and the landing only: the click handler still calls isEnabled.
const walk = '(item) => !item.hidden && !item.disabled'
const REACH = [
  ['const enabled = items.map(isEnabled);', `const enabled = items.map(${walk});`],
  ['items.map(isEnabled), false, true)', `items.map(${walk}), false, true)`],
]
const clicked = "const item = event.target.closest('button');"
const guard = (does) => `${clicked}\n        if (item?.parentElement === this && item.getAttribute('aria-disabled') === 'true') { ${does} return; }`
const PREVENT = [[clicked, guard('event.preventDefault();')]]
const STOP = [[clicked, guard('event.preventDefault(); event.stopPropagation();')]]
const CAPTURE = [...STOP, ["this.addEventListener('click', this.#onClick);", "this.addEventListener('click', this.#onClick, true);"]]
const heard = "this.addEventListener('keydown', this.#onKeydown);"
const CURES = {
  'shipped': [],
  'cancel pointerdown on the menu': [[heard, `${heard}\n        this.addEventListener('pointerdown', (e) => e.preventDefault());`]],
  'cancel mousedown on the menu': [[heard, `${heard}\n        this.addEventListener('mousedown', (e) => e.preventDefault());`]],
  'cancel pointerdown off the enabled items': [[heard, `${heard}\n        this.addEventListener('pointerdown', (e) => { if (!e.target.closest('button:not(:disabled)')) e.preventDefault(); });`]],
  'pointer-events: none': [],
  'take the focus back': [[heard, `${heard}\n        this.addEventListener('focusout', (e) => { const from = e.target; if (!e.relatedTarget) setTimeout(() => this.matches(':popover-open') && document.activeElement === document.body && from.focus()); });`]],
}
const STYLE = { 'pointer-events: none': '<style>insufferable-menu > button:disabled { pointer-events: none }</style>' }

const patch = async (page, pairs) => {
  let code = shippedCode
  for (const [from, to] of pairs) {
    if (!code.includes(from)) throw new Error(`menu.js no longer holds ${from}`)
    code = code.replace(from, () => to)
  }
  await page.unrouteAll()
  await page.route('**/dist/components/menu.js', (r) => r.fulfill({ contentType: 'text/javascript', body: code }))
}
const script = '<script type="module" src="/dist/components/menu.js"></script>'
const menu = (items) => `<button id="o" commandfor="m" command="toggle-popover">Row</button><button id="out">Elsewhere</button>
  <insufferable-menu id="m" popover>${items}</insufferable-menu>${script}`
const load = async (t, html, pairs) => { await patch(t.page, pairs); await t.blank(html); await t.page.waitForFunction(() => customElements.get('insufferable-menu')) }
const wait = (page) => page.waitForTimeout(180)
const press = async (page, key) => { await page.keyboard.press(key); await wait(page) }
const open = async (page, key) => { await page.focus('#o'); await press(page, key) }
const focused = (page) => page.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.id)
const isOpen = (page) => page.$eval('#m', (m) => m.matches(':popover-open'))
const middle = async (page, selector) => { const b = await page.locator(selector).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }

// ---------- 1. reaching
const items = (ids, gone) => ids.map((n) => `<button id="i${n}"${gone.includes(n) ? ' aria-disabled="true"' : ''}>Item ${n}</button>`).join('')
const six = [1, 2, 3, 4, 5, 6]
if (want('reach')) await probe('1. reaching', async (t) => {
  const { page, expect } = t
  for (const reach of [false, true]) {
    const name = reach ? 'reachable' : 'shipped'
    await load(t, menu(items(six, [3, 4])), reach ? REACH : [])
    await open(page, 'ArrowDown')
    const path = async (key, times) => { const seen = []; for (let k = 0; k < times; k++) { await press(page, key); seen.push(await focused(page)) } return seen.join(' ') }
    expect(`${name}: Down from item 1, six times`, await path('ArrowDown', 6), reach ? 'i2 i3 i4 i5 i6 i1' : 'i2 i5 i6 i1 i2 i5')
    await press(page, 'Home')
    expect(`${name}: Up from item 1, six times`, await path('ArrowUp', 6), reach ? 'i6 i5 i4 i3 i2 i1' : 'i6 i5 i2 i1 i6 i5')
    await press(page, 'End'); const end = await focused(page); await press(page, 'Home')
    expect(`${name}: End, Home`, [end, await focused(page)], ['i6', 'i1'])
    for (const [case_, gone, key, plain, reached] of [['first unavailable, Enter', [1], 'Enter', 'i2', 'i1'], ['last unavailable, Up', [6], 'ArrowUp', 'i5', 'i6'], ['all unavailable, Enter', six, 'Enter', 'o', 'i1'], ['all unavailable, Up', six, 'ArrowUp', 'o', 'i6']]) {
      await load(t, menu(items(six, gone)), reach ? REACH : [])
      await open(page, key)
      expect(`${name}: ${case_}: open, focus`, [await isOpen(page), await focused(page)], [true, reach ? reached : plain])
      if (gone.length === 6) { await press(page, 'ArrowDown'); expect(`${name}: ${case_}: then Down`, await focused(page), reach ? (key === 'Enter' ? 'i2' : 'i1') : 'o') }
    }
  }
})

// ---------- 2. refusing
const refusing = `<button id="o" commandfor="m" command="toggle-popover">Row</button>
  <insufferable-menu id="m" popover><button id="ok" commandfor="app" command="--archive">Archive</button>
    <button id="remind" commandfor="app" command="--remind" aria-disabled="true">Remind <small>no address</small></button>
    <button id="del" commandfor="d" command="show-modal" aria-disabled="true">Delete</button></insufferable-menu>
  <div id="app"></div><dialog id="d"><button>Cancel</button></dialog>
  <script>
    window.log = []
    const note = (what) => (e) => { if (e.target.closest?.('insufferable-menu') || e.type === 'command') log.push(what + (e.defaultPrevented ? '(cancelled)' : '')) }
    document.addEventListener('click', note('document capture'), true)
    document.addEventListener('click', note('document bubble'))
    for (const b of document.querySelectorAll('#m > button')) b.addEventListener('click', note('item'))
    document.addEventListener('command', note('command'), true)
  </script>${script}`
const all = 'document capture, item, document bubble, command'
const wanted = {
  'nobody refuses': [REACH, all],
  'preventDefault': [[...REACH, ...PREVENT], 'document capture, item, document bubble(cancelled)'],
  'preventDefault and stopPropagation': [[...REACH, ...STOP], 'document capture, item'],
  'both, in capture on the menu': [[...REACH, ...CAPTURE], 'document capture'],
}
if (want('refuse')) await probe('2. refusing', async (t) => {
  const { page, expect, see } = t
  for (const [name, [pairs, hears]] of Object.entries(wanted)) {
    for (const how of ['Enter', 'Space', 'click']) {
      for (const item of ['#ok', '#remind', '#del']) {
        await load(t, refusing, pairs); await open(page, 'ArrowDown')
        for (let k = 0; k < ['#ok', '#remind', '#del'].indexOf(item); k++) await press(page, 'ArrowDown')
        if (how === 'click') { await page.mouse.click(...await middle(page, item)); await wait(page) } else await press(page, how)
        const got = [await page.evaluate(() => log.join(', ')), await isOpen(page), await page.$eval('#d', (d) => d.open), await focused(page)]
        const runs = item === '#ok' || (name === 'nobody refuses')
        const dialog = item === '#del' && name === 'nobody refuses'
        const wantedHeard = item === '#ok' ? all : hears
        // A click need not focus the button it lands on (WebKit): the focus is reported, and judged for keys only.
        if (how === 'click' && item !== '#ok') see(`${name}, click ${item}: focus`, got[3])
        const where = item === '#ok' ? 'o' : dialog ? got[3] : how === 'click' ? got[3] : item.slice(1)
        expect(`${name}, ${how} ${item}: heard; menu open; dialog open; focus`, got, [wantedHeard, item !== '#ok' && !dialog, dialog, where])
      }
    }
  }
})

// ---------- 3. a press on a disabled item, and on the separator
if (want('press')) await probe('3. a press on a disabled item', async (t) => {
  const { page, see } = t
  for (const [name, pairs] of Object.entries(CURES)) {
    const html = `${STYLE[name] ?? ''}${menu('<button id="a">Archive</button><button id="b">Copy</button><hr><button id="c" disabled>Paste</button><button id="e">Edit</button>')}`
    const row = []
    for (const target of ['#c', 'hr']) {
      await load(t, html, pairs); await open(page, 'ArrowDown'); await press(page, 'ArrowDown')
      await page.mouse.click(...await middle(page, `#m > ${target}`)); await wait(page)
      const after = await focused(page), stays = await isOpen(page); await press(page, 'ArrowDown')
      row.push(`${target === '#c' ? 'disabled item' : 'separator'}: focus ${after}, ${stays ? 'open' : 'closed'}, Down → ${await focused(page)}`)
    }
    await load(t, html, pairs); await open(page, 'ArrowDown'); await page.click('#out'); await wait(page)
    row.push(`then a press outside: ${await isOpen(page) ? 'open' : 'closed'}`)
    await load(t, html, pairs); await open(page, 'ArrowDown'); await page.mouse.click(...await middle(page, '#e')); await wait(page)
    row.push(`a press on an enabled item: ${await isOpen(page) ? 'open' : 'closed'}, focus ${await focused(page)}`)
    await load(t, html, pairs); await open(page, 'ArrowDown'); await page.mouse.move(...await middle(page, '#e')); await page.mouse.down(); await wait(page)
    row.push(`an enabled item held down is :active: ${await page.$eval('#e', (e) => e.matches(':active'))}`); await page.mouse.up()
    see(name, row.join('; '))
    const cured = name.startsWith('cancel pointerdown') || name === 'take the focus back'
    t.expect(`${name}: after a press on the disabled item and on the separator, Down lands on an item`, row.slice(0, 2).every((r) => r.endsWith('→ e')), cured)
  }
})

// ---------- 4. contrast
const legible = `${menu('<button id="on">Copy <small>ready</small></button><button id="off" aria-disabled="true">Remind <small>no address</small></button><button id="dead" disabled>Paste <small>no address</small></button>')}`
if (want('contrast')) for (const colorScheme of ['light', 'dark']) await probe(`4. contrast, ${colorScheme}`, async (t) => {
  const { page, see, expect } = t
  await load(t, legible, REACH); await page.click('#o'); await wait(page); await page.evaluate(() => document.activeElement.blur())
  if (!await isOpen(page)) await page.evaluate(() => m.showPopover())
  const measure = () => page.evaluate(() => {
    const canvas = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })
    const rgb = (...layers) => { canvas.clearRect(0, 0, 1, 1); for (const c of layers) { canvas.fillStyle = c; canvas.fillRect(0, 0, 1, 1) } return [...canvas.getImageData(0, 0, 1, 1).data].slice(0, 3) }
    const lum = (c) => c.map((v) => v / 255).map((v) => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
    const ratio = (a, b) => { const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x); return +((hi + 0.05) / (lo + 0.05)).toFixed(2) }
    const style = (e) => getComputedStyle(e)
    return (id) => 0, Object.fromEntries(['on', 'off', 'dead'].map((id) => {
      const item = document.getElementById(id), ground = rgb(style(m).backgroundColor, style(item).backgroundColor)
      const words = rgb(style(item).color), small = rgb(style(item.querySelector('small')).color)
      return [id, { words: ratio(words, ground), small: ratio(small, ground), ground: ground.join(' '), color: words.join(' ') }]
    }))
  })
  const at = async () => {
    const out = {}
    await page.mouse.move(0, 700); const rest = await measure()
    for (const id of ['on', 'off', 'dead']) { await page.mouse.move(...await middle(page, `#${id}`)); await wait(page); out[id] = { rest: rest[id], pointer: (await measure())[id] } }
    return out
  }
  for (const role of [null, 'text-2', 'text-1']) {
    await page.evaluate((r) => { for (const s of m.querySelectorAll('[aria-disabled] small, :disabled small')) s.style.color = r ? `var(--ins-color-${r})` : '' }, role)
    const got = await at()
    for (const [id, v] of Object.entries(got)) see(`small ${role ?? 'as shipped'}, #${id}`, `rest: words ${v.rest.words}, small ${v.rest.small}; pointer: words ${v.pointer.words}, small ${v.pointer.small} (grounds ${v.rest.ground} / ${v.pointer.ground})`)
    if (role === 'text-2') expect('text.2 reaches 4.5 on the unavailable item, at rest and under the pointer', [got.off.rest.small >= 4.5, got.off.pointer.small >= 4.5], [true, true])
    if (role === null) expect('as shipped the reason is under 4.5', got.off.rest.small < 4.5, true)
  }
}, { colorScheme })

// ---------- 5. forced colours: photograph the item, take the state away, photograph again
const differ = (page, a, b) => page.evaluate(async ([a, b]) => {
  const load = async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }
  const [x, y] = [await load(a), await load(b)]
  let n = 0; for (let k = 0; k < Math.max(x.length, y.length); k += 4) if (Math.abs(x[k] - y[k]) + Math.abs(x[k + 1] - y[k + 1]) + Math.abs(x[k + 2] - y[k + 2]) > 48) n++
  return n
}, [a.toString('base64'), b.toString('base64')])
if (want('forced')) for (const [forcedColors, colorScheme] of [['none', 'light'], ['active', 'light'], ['active', 'dark']]) await probe(`5. forced colours ${forcedColors}, ${colorScheme}`, async (t) => {
  const { page, see, expect, engine } = t
  await load(t, legible, []); await page.evaluate(() => { m.showPopover(); document.activeElement.blur() }); await wait(page)
  see('forced-colors matches', await page.evaluate(() => matchMedia('(forced-colors: active)').matches))
  see('item colours: available, aria-disabled, disabled', await page.evaluate(() => [on, off, dead].map((e) => getComputedStyle(e).color)))
  for (const [id, attribute] of [['off', 'aria-disabled'], ['dead', 'disabled']]) {
    await page.mouse.move(0, 700)
    const before = await page.locator(`#${id}`).screenshot()
    await page.evaluate(([i, a]) => document.getElementById(i).removeAttribute(a), [id, attribute]); await wait(page)
    const n = await differ(page, before, await page.locator(`#${id}`).screenshot())
    see(`changed pixels when ${attribute} is taken away`, n)
    if (forcedColors === 'none') expect(`without forced colours ${attribute} shows`, n > 0, true)
    else if (engine !== 'webkit') expect(`forced: ${attribute} shows`, n > 0, id === 'dead')
  }
}, { forcedColors, colorScheme, deviceScaleFactor: 2 })

// ---------- 6. ten items, four unavailable: presses to the last available one, item 9
if (want('count')) await probe('6. ten items, 3 5 8 10 unavailable', async (t) => {
  const { page, expect } = t
  const ten = menu(items([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [3, 5, 8, 10]))
  for (const reach of [false, true]) {
    const name = reach ? 'reachable' : 'shipped', got = {}
    for (const key of ['ArrowDown', 'ArrowUp']) {
      await load(t, ten, reach ? REACH : []); await open(page, 'ArrowDown')
      let n = 0; while (await focused(page) !== 'i9' && n < 20) { await press(page, key); n++ }
      got[key] = n
    }
    await load(t, ten, reach ? REACH : []); await open(page, 'ArrowDown'); await press(page, 'End'); got.End = await focused(page)
    expect(`${name}: presses by Down, by Up (wrapping); where End goes`, got, reach ? { ArrowDown: 8, ArrowUp: 2, End: 'i10' } : { ArrowDown: 5, ArrowUp: 1, End: 'i9' })
  }
})
