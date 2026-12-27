// The toolbar: where the Tab stop goes, a refused press, Escape in a narrow shell, `type`, modified arrows.
// Served altered; dist/ is read, never written. SHIPPED is the case which must come out the other way.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const built = readFileSync(new URL('../../../dist/components/toolbar.js', import.meta.url), 'utf8')
const change = (text, [from, to]) => { if (!text.includes(from)) throw new Error('toolbar.js no longer holds ' + from); return text.replaceAll(from, () => to) }

// ---- The patches, as text on dist/components/toolbar.js ----

// The map's two conditions.
export const twoConditions = [
  ['!isEnabled(this.#stop)) {', "(!isEnabled(this.#stop) && !this.#stop.matches(':focus'))) {"],
  ['buttons.find(isEnabled) ?? null;', 'buttons.find(isEnabled) ?? buttons[0] ?? null;'],
]
// One rule: the walk and the stop pass over only `disabled` and `hidden`. The command's default still asks isEnabled.
const reachable = ['export class InsToolbar', 'const isReachable = (button) => !button.disabled && !button.hidden;\nexport class InsToolbar']
const heedsHidden = ["'aria-disabled', 'disabled', 'aria-orientation'", "'aria-disabled', 'disabled', 'hidden', 'aria-orientation'"]
export const oneRule = [
  reachable, heedsHidden,
  ['!isEnabled(this.#stop)) {', '!isReachable(this.#stop)) {'],
  ['buttons.find(isEnabled) ?? null;', 'buttons.find(isReachable) ?? null;'],
  ['buttons.map(isEnabled)', 'buttons.map(isReachable)'],
]
// If the arrows keep passing over `aria-disabled`: the stop is kept while reachable, a new one is the first enabled.
export const stopOnly = [
  reachable, heedsHidden,
  ['!isEnabled(this.#stop)) {', '!isReachable(this.#stop)) {'],
  ['buttons.find(isEnabled) ?? null;', 'buttons.find((b) => isEnabled(b) && !b.hidden) ?? buttons.find(isReachable) ?? null;'],
  ['buttons.map(isEnabled)', 'buttons.map((b) => isEnabled(b) && !b.hidden)'],
]
// Escape in a narrow shell: focus moves the tabindex and writes nothing else.
export const focusinOnly = [
  [`        this.#stop = button;
        this.#sync();
    };`, `        this.#stop = button;
        for (const each of this.#buttons)
            set(each, 'tabindex', each === button ? '0' : '-1');
    };`],
]
// `type="button"` on a toggle or a disclosure that has none.
export const typeButton = [
  ['            if (kind) {\n', "            if (kind) {\n                if (!button.hasAttribute('type'))\n                    button.setAttribute('type', 'button');\n"],
]
// Modified arrows are left to the browser.
export const unmodified = [
  ['const current = buttons.indexOf(event.target);', 'if (event.altKey || event.ctrlKey || event.metaKey)\n            return;\n        const current = buttons.indexOf(event.target);'],
]

// Not the toolbar's: in WebKit the shell loses its `narrow` state when nothing holds the set, and the dock's clicks then go astray.
// The line is from recipe-keep-this-beside-me-lead-shell.mjs; section 3 runs on it, so that only the toolbar's patch differs.
const holdStates = async (page) => {
  const body = [
    ['#internals = this.attachInternals();', '#internals = this.attachInternals();\n    #held = this.#internals.states;'],
    ['const states = this.#internals.states;', 'const states = this.#held;'],
  ].reduce(change, readFileSync(new URL('../../../dist/components/shell.js', import.meta.url), 'utf8'))
  await page.route('**/dist/components/shell.js', (route) => route.fulfill({ contentType: 'text/javascript', body }))
}
const serve = async (page, pairs) => {
  await page.unrouteAll()
  const body = pairs.reduce(change, built)
  await page.route('**/dist/components/toolbar.js', (route) => route.fulfill({ contentType: 'text/javascript', body }))
}
const script = '<script type="module" src="/dist/components/toolbar.js"></script>'
const wait = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 40)))))
const focused = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id || a.localName })
const load = async (t, html) => { await t.blank(html + script); await t.page.waitForFunction(() => customElements.get('insufferable-toolbar')); await wait(t.page) }
const tabKey = (engine, back) => `${engine === 'webkit' ? 'Alt+' : ''}${back ? 'Shift+' : ''}Tab`

// ---- 1. The stop ----
const row = `<input id="before"><insufferable-toolbar aria-label="Edit"><button id="a">Undo</button><button id="b">Redo</button><button id="c">Bold</button></insufferable-toolbar><input id="after">`
const off = (page, ids, name) => page.evaluate(([ids, name]) => { for (const id of ids) document.getElementById(id).setAttribute(name, name === 'aria-disabled' ? 'true' : '') }, [ids, name])
const spend = (page) => page.evaluate(() => { document.getElementById('a').onclick = () => document.getElementById('a').setAttribute('aria-disabled', 'true') })
export const cases = {
  'aria-disabled under focus, by Enter': async (p) => { await spend(p); await p.focus('#a'); await p.keyboard.press('Enter') },
  'aria-disabled under focus, by click': async (p) => { await spend(p); const box = await p.locator('#a').boundingBox(); await p.mouse.click(box.x + 5, box.y + 5) },
  'every button aria-disabled at load': (p) => off(p, ['a', 'b', 'c'], 'aria-disabled'),
  'every button aria-disabled, focus on b': async (p) => { await p.focus('#b'); await off(p, ['a', 'b', 'c'], 'aria-disabled') },
  'first aria-disabled at load': (p) => off(p, ['a'], 'aria-disabled'),
  'focused one disabled': async (p) => { await p.focus('#a'); await off(p, ['a'], 'disabled') },
  'focused one hidden': async (p) => { await p.focus('#a'); await off(p, ['a'], 'hidden') },
  'first hidden at load': (p) => off(p, ['a'], 'hidden'),
}
const measure = async (t, act) => {
  const { page, engine } = t
  const set = async () => { await load(t, row); await act(page); await wait(page) }
  const press = async (key) => { await page.keyboard.press(key); await wait(page); return focused(page) }
  await set()
  const focus = await focused(page)
  const stop = await page.$$eval('insufferable-toolbar [tabindex="0"]', (all) => all.map((b) => b.id).join() || 'none')
  const tab = await press(tabKey(engine))
  await set(); const shiftTab = await press(tabKey(engine, true))
  await set(); await page.focus('#before'); const into = await press(tabKey(engine))
  await set(); await page.focus('#after'); const intoBack = await press(tabKey(engine, true))
  await set()
  if (!['a', 'b', 'c'].includes(await focused(page))) { await page.focus('#before'); await press(tabKey(engine)) }
  const arrows = []
  if (['a', 'b', 'c'].includes(await focused(page))) for (let i = 0; i < 3; i++) arrows.push(await press('ArrowRight'))
  else arrows.push('not in the toolbar')
  return `focus ${focus}, stop ${stop}, Tab ${tab}, Shift+Tab ${shiftTab}, in ${into}, in backwards ${intoBack}, Right x3 ${arrows.join(' ')}`
}

// ---- What happens, held ----
// Chromium's results; below them, where another engine differs.
const all = {
  "shipped: aria-disabled under focus, by Enter": "focus a, stop b, Tab b, Shift+Tab before, in b, in backwards b, Right x3 b c b",
  "shipped: aria-disabled under focus, by click": "focus a, stop b, Tab b, Shift+Tab before, in b, in backwards b, Right x3 b c b",
  "shipped: every button aria-disabled at load": "focus body, stop none, Tab before, Shift+Tab after, in after, in backwards before, Right x3 not in the toolbar",
  "shipped: every button aria-disabled, focus on b": "focus b, stop none, Tab after, Shift+Tab before, in after, in backwards before, Right x3 b b b",
  "shipped: first aria-disabled at load": "focus body, stop b, Tab before, Shift+Tab after, in b, in backwards b, Right x3 c b c",
  "shipped: focused one disabled": "focus body, stop b, Tab b, Shift+Tab before, in b, in backwards b, Right x3 c b c",
  "shipped: focused one hidden": "focus body, stop a, Tab after, Shift+Tab before, in after, in backwards before, Right x3 not in the toolbar",
  "shipped: first hidden at load": "focus body, stop a, Tab before, Shift+Tab after, in after, in backwards before, Right x3 not in the toolbar",
  "two conditions: aria-disabled under focus, by Enter": "focus a, stop a, Tab after, Shift+Tab before, in a, in backwards a, Right x3 b c b",
  "two conditions: aria-disabled under focus, by click": "focus a, stop a, Tab after, Shift+Tab before, in a, in backwards a, Right x3 b c b",
  "two conditions: every button aria-disabled at load": "focus body, stop a, Tab before, Shift+Tab after, in a, in backwards a, Right x3 a a a",
  "two conditions: every button aria-disabled, focus on b": "focus b, stop b, Tab after, Shift+Tab before, in b, in backwards b, Right x3 b b b",
  "two conditions: first aria-disabled at load": "focus body, stop b, Tab before, Shift+Tab after, in b, in backwards b, Right x3 c b c",
  "two conditions: focused one disabled": "focus body, stop a, Tab after, Shift+Tab before, in after, in backwards before, Right x3 not in the toolbar",
  "two conditions: focused one hidden": "focus body, stop a, Tab after, Shift+Tab before, in after, in backwards before, Right x3 not in the toolbar",
  "two conditions: first hidden at load": "focus body, stop a, Tab before, Shift+Tab after, in after, in backwards before, Right x3 not in the toolbar",
  "one rule: aria-disabled under focus, by Enter": "focus a, stop a, Tab after, Shift+Tab before, in a, in backwards a, Right x3 b c a",
  "one rule: aria-disabled under focus, by click": "focus a, stop a, Tab after, Shift+Tab before, in a, in backwards a, Right x3 b c a",
  "one rule: every button aria-disabled at load": "focus body, stop a, Tab before, Shift+Tab after, in a, in backwards a, Right x3 b c a",
  "one rule: every button aria-disabled, focus on b": "focus b, stop b, Tab after, Shift+Tab before, in b, in backwards b, Right x3 c a b",
  "one rule: first aria-disabled at load": "focus body, stop a, Tab before, Shift+Tab after, in a, in backwards a, Right x3 b c a",
  "one rule: focused one disabled": "focus body, stop b, Tab b, Shift+Tab before, in b, in backwards b, Right x3 c b c",
  "one rule: focused one hidden": "focus body, stop b, Tab b, Shift+Tab before, in b, in backwards b, Right x3 c b c",
  "one rule: first hidden at load": "focus body, stop b, Tab before, Shift+Tab after, in b, in backwards b, Right x3 c b c",
  "stop only: aria-disabled under focus, by Enter": "focus a, stop a, Tab after, Shift+Tab before, in a, in backwards a, Right x3 b c b",
  "stop only: aria-disabled under focus, by click": "focus a, stop a, Tab after, Shift+Tab before, in a, in backwards a, Right x3 b c b",
  "stop only: every button aria-disabled at load": "focus body, stop a, Tab before, Shift+Tab after, in a, in backwards a, Right x3 a a a",
  "stop only: every button aria-disabled, focus on b": "focus b, stop b, Tab after, Shift+Tab before, in b, in backwards b, Right x3 b b b",
  "stop only: first aria-disabled at load": "focus body, stop a, Tab before, Shift+Tab after, in a, in backwards a, Right x3 b c b",
  "stop only: focused one disabled": "focus body, stop b, Tab b, Shift+Tab before, in b, in backwards b, Right x3 c b c",
  "stop only: focused one hidden": "focus body, stop b, Tab b, Shift+Tab before, in b, in backwards b, Right x3 c b c",
  "stop only: first hidden at load": "focus body, stop b, Tab before, Shift+Tab after, in b, in backwards b, Right x3 c b c",
  "shipped: aria-disabled, Enter": "pressed false, heard [--press]",
  "shipped: available, Enter": "pressed true, heard [--press]",
  "shipped: disabled, Enter": "pressed false, heard []",
  "shipped: aria-disabled, click": "pressed false, heard [--press]",
  "shipped: available, click": "pressed true, heard [--press]",
  "shipped: disabled, click": "pressed false, heard []",
  "one rule: aria-disabled, Enter": "pressed false, heard [--press]",
  "one rule: available, Enter": "pressed true, heard [--press]",
  "one rule: disabled, Enter": "pressed false, heard []",
  "one rule: aria-disabled, click": "pressed false, heard [--press]",
  "one rule: available, click": "pressed true, heard [--press]",
  "one rule: disabled, click": "pressed false, heard []",
  "shipped: Escape from the dock button": "pane closed, says false, focus structure",
  "shipped: Escape from inside the pane": "pane closed, says false, focus structure, InvalidStateError",
  "shipped: Enter after Escape": "pane over, says true, focus structure",
  "shipped: closed by its own button": "pane closed, says false, focus structure",
  "shipped: closed by a click outside": "pane closed, says false, focus body",
  "shipped 900: the app writes true": "pane over, says true, focus body",
  "shipped 900: the app writes false": "pane closed, says false, focus body",
  "shipped 1200: the app writes true": "pane in the row, says true, focus body",
  "shipped 1200: the app writes false": "pane hidden, says false, focus body",
  "shipped: two buttons, opened by the first": "pane closed, says false,false, focus structure",
  "shipped: two buttons, Escape": "pane closed, says false,false, focus structure",
  "shipped: two buttons, opened by the second": "pane over, says true,true, focus second",
  "shipped: two buttons, Escape again": "pane closed, says false,false, focus second",
  "shipped: opened narrow, widened": "pane in the row, says true, focus structure",
  "shipped: then its button": "pane hidden, says false, focus structure",
  "shipped: narrowed again, its button": "pane over, says true, focus structure",
  "shipped: and Escape": "pane closed, says false, focus structure",
  "focusin only: Escape from the dock button": "pane closed, says false, focus structure",
  "focusin only: Escape from inside the pane": "pane closed, says false, focus structure",
  "focusin only: Enter after Escape": "pane over, says true, focus structure",
  "focusin only: closed by its own button": "pane closed, says false, focus structure",
  "focusin only: closed by a click outside": "pane closed, says false, focus body",
  "focusin only 900: the app writes true": "pane over, says true, focus body",
  "focusin only 900: the app writes false": "pane closed, says false, focus body",
  "focusin only 1200: the app writes true": "pane in the row, says true, focus body",
  "focusin only 1200: the app writes false": "pane hidden, says false, focus body",
  "focusin only: two buttons, opened by the first": "pane closed, says false,false, focus structure",
  "focusin only: two buttons, Escape": "pane closed, says false,false, focus structure",
  "focusin only: two buttons, opened by the second": "pane over, says true,true, focus second",
  "focusin only: two buttons, Escape again": "pane closed, says false,false, focus second",
  "focusin only: opened narrow, widened": "pane in the row, says true, focus structure",
  "focusin only: then its button": "pane hidden, says false, focus structure",
  "focusin only: narrowed again, its button": "pane over, says true, focus structure",
  "focusin only: and Escape": "pane closed, says false, focus structure",
  "shipped: Bold, then Save after the toolbar": "type null, click sends [], Enter in the field sends [Save]",
  "shipped: a plain Send with no type, after Bold": "type null, click sends [Send], Enter in the field sends [Send]",
  "shipped: a toggle with type=submit": "type submit, click sends [Star], Enter in the field sends [Star]",
  "shipped: a disclosure, then Save": "type null, click sends [], Enter in the field sends [Save]",
  "type written: Bold, then Save after the toolbar": "type button, click sends [], Enter in the field sends [Save]",
  "type written: a plain Send with no type, after Bold": "type null, click sends [Send], Enter in the field sends [Send]",
  "type written: a toggle with type=submit": "type submit, click sends [Star], Enter in the field sends [Star]",
  "type written: a disclosure, then Save": "type button, click sends [], Enter in the field sends [Save]",
  "shipped: plain": "ArrowLeft true a, ArrowRight true c, Home true a, End true c",
  "shipped: Alt+": "ArrowLeft true a, ArrowRight true c, Home true a, End true c",
  "shipped: Control+": "ArrowLeft true a, ArrowRight true c, Home true a, End true c",
  "shipped: Meta+": "ArrowLeft true a, ArrowRight true c, Home true a, End true c",
  "unmodified only: plain": "ArrowLeft true a, ArrowRight true c, Home true a, End true c",
  "unmodified only: Alt+": "ArrowLeft false b, ArrowRight false b, Home false b, End false b",
  "unmodified only: Control+": "ArrowLeft false b, ArrowRight false b, Home false b, End false b",
  "unmodified only: Meta+": "ArrowLeft false b, ArrowRight false b, Home false b, End false b",
  "at 320 px: rows, widest right edge within 320": "3 rows, true",
  "right to left: Left from b": "c",
  "range: keys": "ArrowRight 6 r, ArrowLeft 5 r, ArrowLeft 4 r, Home 0 r, End 10 r",
  "range: Right from the button before it": "c",
  "range: Tab twice from the first button": "r after",
}
const expected = {
  chromium: all,
  firefox: { ...all,
    "shipped: Bold, then Save after the toolbar": "type null, click sends [], Enter in the field sends []",
    "shipped: a plain Send with no type, after Bold": "type null, click sends [Send], Enter in the field sends []",
    "shipped: a disclosure, then Save": "type null, click sends [], Enter in the field sends []",
  },
  webkit: { ...all,
    "unmodified only: Control+": "ArrowLeft undefined body, ArrowRight false b, Home false b, End false b",
    "unmodified only: Meta+": "ArrowLeft undefined body, ArrowRight false b, Home false b, End false b",
  },
}
const holder = (t) => (what, got) => t.expect(what, got, expected[t.engine][what])

await probe('1. the stop', async (t) => {
  const h = holder(t)
  for (const [name, patch] of [['shipped', []], ['two conditions', twoConditions], ['one rule', oneRule], ['stop only', stopOnly]]) {
    await serve(t.page, patch)
    for (const [what, act] of Object.entries(cases)) h(`${name}: ${what}`, await measure(t, act))
  }
})

await probe('2. a refused press', async (t) => {
  const h = holder(t), { page } = t
  for (const [name, patch] of [['shipped', []], ['one rule', oneRule]]) {
    await serve(page, patch)
    for (const how of ['Enter', 'click']) for (const [state, attr] of [['aria-disabled', 'aria-disabled="true"'], ['available', ''], ['disabled', 'disabled']]) {
      await load(t, `<insufferable-toolbar aria-label="F"><button id="a" aria-pressed="false" ${attr}>Bold</button></insufferable-toolbar><script>window.heard = []; document.addEventListener('command', (e) => heard.push(e.command), true)</script>`)
      if (how === 'Enter') { await page.focus('#a').catch(() => {}); await page.keyboard.press('Enter') } else { const box = await page.locator('#a').boundingBox(); await page.mouse.click(box.x + 5, box.y + 5) }
      await wait(page)
      h(`${name}: ${state}, ${how}`, `pressed ${await page.getAttribute('#a', 'aria-pressed')}, heard [${await page.evaluate(() => heard.join())}]`)
    }
  }
})

await probe('3. Escape in a narrow shell', async (t) => {
  const h = holder(t), { page, base } = t
  const errors = []
  page.on('pageerror', (e) => errors.push(e.name))
  const size = async (width) => { await page.setViewportSize({ width, height: 700 }); await wait(page); await wait(page) }
  const open = async (width, extra) => {
    await size(width); await page.goto(`${base}/dev/shell.html`)
    await page.waitForFunction(() => ['toolbar', 'splitter', 'shell'].every((n) => customElements.get(`insufferable-${n}`)))
    if (extra) await page.evaluate(() => document.querySelector('.dock').insertAdjacentHTML('beforeend', '<button id="second" aria-expanded="false" aria-controls="structure">Again</button>'))
    await wait(page); errors.length = 0
  }
  const dock = '.dock button[aria-controls="structure"]:not(#second)'
  // The buttons are pressed by key: in WebKit a click does not always open or close a pane, which 3b counts.
  const push = async (selector) => { await page.focus(selector); await page.keyboard.press('Enter') }
  const state = () => page.evaluate(() => {
    const pane = document.getElementById('structure'), a = document.activeElement
    return `pane ${pane.hasAttribute('popover') ? (pane.matches(':popover-open') ? 'over' : 'closed') : pane.hidden ? 'hidden' : 'in the row'}, says ${[...document.querySelectorAll('button[aria-controls="structure"]')].map((b) => b.getAttribute('aria-expanded')).join()}, focus ${a === document.body ? 'body' : a.id === 'second' ? 'second' : a.getAttribute('aria-controls') ?? a.localName}`
  })
  const step = async (what) => { await wait(page); await wait(page); h(what, `${await state()}${errors.length ? `, ${errors.splice(0).join()}` : ''}`) }
  for (const [name, patch] of [['shipped', []], ['focusin only', focusinOnly]]) {
    await serve(page, patch); await holdStates(page)
    for (const from of ['the dock button', 'inside the pane']) {
      await open(900); await push(dock); await wait(page)
      if (from === 'inside the pane') await page.focus('#structure [tabindex="0"]')
      await page.keyboard.press('Escape'); await step(`${name}: Escape from ${from}`)
    }
    await page.keyboard.press('Enter'); await step(`${name}: Enter after Escape`)
    await open(900); await push(dock); await wait(page); await push(dock); await step(`${name}: closed by its own button`)
    await open(900); await push(dock); await wait(page); await page.mouse.click(700, 500); await step(`${name}: closed by a click outside`)
    for (const width of [900, 1200]) {
      await open(width)
      await page.evaluate((s) => document.querySelector(s).setAttribute('aria-expanded', 'true'), dock); await step(`${name} ${width}: the app writes true`)
      await page.evaluate((s) => document.querySelector(s).setAttribute('aria-expanded', 'false'), dock); await step(`${name} ${width}: the app writes false`)
    }
    await open(900, true); await push(dock); await wait(page); await step(`${name}: two buttons, opened by the first`)
    await page.keyboard.press('Escape'); await step(`${name}: two buttons, Escape`)
    await push('#second'); await step(`${name}: two buttons, opened by the second`)
    await page.keyboard.press('Escape'); await step(`${name}: two buttons, Escape again`)
    await open(900); await push(dock); await wait(page); await size(1200); await step(`${name}: opened narrow, widened`)
    await push(dock); await step(`${name}: then its button`)
    await size(900); await push(dock); await step(`${name}: narrowed again, its button`)
    await page.keyboard.press('Escape'); await step(`${name}: and Escape`)
  }
}, { viewport: { width: 900, height: 700 } })

await probe('3b. WebKit, twenty times each', async (t) => {
  const { page, base, expect, see } = t
  let errors = 0
  page.on('pageerror', () => errors++)
  const dock = '.dock button[aria-controls="structure"]'
  const open = async () => {
    await page.goto(`${base}/dev/shell.html`)
    await page.waitForFunction(() => ['toolbar', 'shell'].every((n) => customElements.get(`insufferable-${n}`)) && document.querySelector('#structure[popover]'))
    await wait(page); await page.click(dock); await wait(page); await wait(page)
  }
  const over = () => page.$eval('#structure', (p) => p.matches(':popover-open'))
  for (const [name, patch, held] of [['shipped', [], false], ['focusin only', focusinOnly, false], ['focusin only, states held', focusinOnly, true]]) {
    await serve(page, patch); if (held) await holdStates(page)
    let thrown = 0, notOpened = 0, notClosed = 0
    for (let i = 0; i < 20; i++) {
      await open(); if (!await over()) notOpened++
      errors = 0; await page.focus('#structure [tabindex="0"]'); await page.keyboard.press('Escape'); await wait(page); if (errors) thrown++
      await open(); await page.click(dock); await wait(page); await wait(page); if (await over()) notClosed++
    }
    see(`${name}, of 20`, `errors on Escape ${thrown}, not opened by a click ${notOpened}, not closed by its button ${notClosed}`)
    expect(`${name}: Escape throws`, thrown > 0, name === 'shipped')
    if (held) expect(`${name}: clicks astray`, notOpened + notClosed, 0)
  }
}, { engines: ['webkit'], viewport: { width: 900, height: 700 } })

await probe('4. type="button" in a form', async (t) => {
  const h = holder(t), { page } = t
  const save = '<button id="save">Save</button>'
  const forms = {
    'Bold, then Save after the toolbar': ['<button id="x" aria-pressed="false">Bold</button>', save],
    'a plain Send with no type, after Bold': ['<button aria-pressed="false">Bold</button><button id="x">Send</button>', ''],
    'a toggle with type=submit': ['<button id="x" type="submit" aria-pressed="false">Star</button>', ''],
    'a disclosure, then Save': ['<button id="x" aria-expanded="false" aria-controls="p">More</button>', `<p id="p" hidden>p</p>${save}`],
  }
  for (const [name, patch] of [['shipped', []], ['type written', typeButton]]) {
    await serve(page, patch)
    for (const [what, [inside, outside]] of Object.entries(forms)) {
      const out = []
      for (const how of ['click', 'Enter in the field']) {
        await load(t, `<form id="f"><insufferable-toolbar aria-label="F">${inside}</insufferable-toolbar><input id="field">${outside}</form><script>window.sent = []; f.addEventListener('submit', (e) => { e.preventDefault(); sent.push(e.submitter?.textContent ?? 'no button') })</script>`)
        if (how === 'click') await page.click('#x'); else await page.press('#field', 'Enter')
        await wait(page)
        out.push(`${how} sends [${await page.evaluate(() => sent.join())}]`)
      }
      h(`${name}: ${what}`, `type ${await page.getAttribute('#x', 'type')}, ${out.join(', ')}`)
    }
  }
})

await probe('5. modified arrows', async (t) => {
  const h = holder(t), { page } = t
  for (const [name, patch] of [['shipped', []], ['unmodified only', unmodified]]) {
    await serve(page, patch)
    for (const modifier of ['', 'Alt+', 'Control+', 'Meta+']) {
      const out = []
      for (const key of ['ArrowLeft', 'ArrowRight', 'Home', 'End']) {
        await load(t, `${row}<script>addEventListener('keydown', (e) => { if (/Arrow|Home|End/.test(e.key)) window.prevented = e.defaultPrevented })</script>`)
        // Not wait(): WebKit may leave the page on Control or Meta with Left, and take the script's context with it.
        await page.focus('#b'); await page.keyboard.press(modifier + key); await page.waitForTimeout(300)
        out.push(`${key} ${await page.evaluate(() => window.prevented)} ${await focused(page)}`)
      }
      h(`${name}: ${modifier || 'plain'}`, out.join(', '))
    }
  }
})

await probe('also: wrap, direction, a range inside', async (t) => {
  const h = holder(t), { page, engine } = t
  await serve(page, oneRule)
  const many = Array.from({ length: 9 }, (_, i) => `<button id="b${i}">Button ${i}</button>`).join('')
  await load(t, `<insufferable-toolbar aria-label="M">${many}</insufferable-toolbar>`)
  h('at 320 px: rows, widest right edge within 320', await page.$$eval('button', (all) => `${new Set(all.map((b) => Math.round(b.getBoundingClientRect().top))).size} rows, ${all.every((b) => b.getBoundingClientRect().right <= 320)}`))
  await load(t, `<div dir="rtl">${row}</div>`)
  await page.focus('#b'); await page.keyboard.press('ArrowLeft')
  h('right to left: Left from b', await focused(page))
  await load(t, `<insufferable-toolbar aria-label="T"><button id="a">Cut</button><label><input type="range" id="r" min="0" max="10" value="5" aria-label="h"></label><button id="c">More</button></insufferable-toolbar><input id="after">`)
  const out = []
  await page.focus('#r')
  for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowLeft', 'Home', 'End']) { await page.keyboard.press(key); out.push(`${key} ${await page.inputValue('#r')} ${await focused(page)}`) }
  h('range: keys', out.join(', '))
  await page.focus('#a'); await page.keyboard.press('ArrowRight'); h('range: Right from the button before it', await focused(page))
  await page.focus('#a'); await page.keyboard.press(tabKey(engine)); const first = await focused(page); await page.keyboard.press(tabKey(engine)); h('range: Tab twice from the first button', `${first} ${await focused(page)}`)
}, { viewport: { width: 320, height: 600 } })
