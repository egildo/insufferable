// elements/places.md, "Tabs, keys, forms and names" and "Tabs, one that is unavailable": each case on the kit as built,
// then on the patched build. COPY as in tried-places-paper.mjs; SHOTS names a folder for pictures.
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const copy = process.env.COPY, shots = process.env.SHOTS
if (!copy) throw new Error('COPY names the folder of the patched build')
if (!readFileSync(join(copy, 'dist/components/tabs.js'), 'utf8').includes('isReachable')) throw new Error('the copy was built without the change')
const serve = (page) => page.route('**/dist/**', (r) => {
  const file = join(copy, new URL(r.request().url()).pathname)
  return existsSync(file) ? r.fulfill({ path: file }) : r.continue()
})

const tab = (n, more = '') => `<button aria-controls="p-${n}" ${more}>${n}</button>`
const panels = (...n) => n.map((n) => `<div id="p-${n}">${n} panel</div>`).join('')
const strip = (inner, more = '') => `<insufferable-tabs id="s" aria-label="s" ${more}>${inner}</insufferable-tabs>`
const three = (more = {}, host) => strip(['A', 'B', 'C'].map((n) => tab(n, more[n])).join(''), host) + panels('A', 'B', 'C')

const kit = (page, blank) => {
  const open = async (html, scripts = ['tabs']) => {
    await page.goto('about:blank')
    await blank(`${html}${scripts.map((s) => `<script type="module" src="/dist/components/${s}.js"></script>`).join('')}`)
    await page.waitForFunction(() => customElements.get('insufferable-tabs'))
    await page.evaluate(() => {
      window.sent = []; window.submits = 0; window.cancelled = []
      addEventListener('command', (e) => sent.push(e.source.textContent), true)
      addEventListener('submit', (e) => { e.preventDefault(); submits++ }, true)
      addEventListener('keydown', (e) => cancelled.push(e.defaultPrevented))
    })
  }
  const state = () => page.evaluate(() => ({
    focus: document.activeElement.textContent.slice(0, 1), selected: [...document.querySelectorAll('[aria-selected=true]')].map((t) => t.textContent).join(),
    shown: [...document.querySelectorAll('[role=tabpanel]')].filter((p) => !p.hidden).map((p) => p.id.slice(2)).join(), sent: sent.splice(0).join(),
  }))
  const focus = (n) => page.locator('[role=tab]', { hasText: new RegExp(`^${n}$`) }).focus()
  const press = async (k) => { await page.keyboard.press(k); await page.waitForTimeout(80) }
  return { open, state, focus, press }
}

for (const after of [false, true]) await probe(`keys, forms, names, ${after ? 'patched' : 'as built'}`, async ({ page, blank, expect, see }) => {
  if (after) await serve(page)
  const { open, state, focus, press } = kit(page, blank)
  const is = (what, got, was, will) => expect(what, got, after ? will : was)

  await open(three({ B: 'aria-selected="true"' })); await focus('B'); await press('Alt+ArrowLeft')
  is('Alt+Left: [selected, key cancelled]', [(await state()).selected, await page.evaluate(() => cancelled.includes(true))], ['A', true], ['B', false])

  await open(three()); await page.evaluate(() => addEventListener('keydown', (e) => e.preventDefault(), true)); await focus('A'); await press('ArrowRight')
  is('an arrow the app has used: selected', (await state()).selected, 'B', 'A')

  const form = `<form><input aria-label="q">${strip(tab('A') + tab('B'))}<button>Save</button></form>${panels('A', 'B')}`
  await open(form); await page.getByRole('tab', { name: 'B' }).click()
  const picked = (await state()).selected, sentByTab = await page.evaluate(() => submits)
  await page.locator('input').press('Enter')
  see('in a form: [chosen, submits on the press, submits after Enter]', [picked, sentByTab, await page.evaluate(() => submits)])
  if (after) expect('in a form: chosen, nothing sent, Enter saves', [picked, sentByTab, await page.evaluate(() => submits)], ['B', 0, 1])
  else expect('in a form, as built: not chosen', picked, 'A')
  await open(`<form>${strip(tab('A') + tab('B', 'type="submit"'))}</form>${panels('A', 'B')}`); await page.getByRole('tab', { name: 'B' }).click()
  see('control: an authored type=submit, [submits, selected]', [await page.evaluate(() => submits), (await state()).selected])
  expect('control: an authored submit still sends', await page.evaluate(() => submits), 1)

  await open(three() + panels('N')); await page.evaluate(() => { const b = document.createElement('button'); b.textContent = 'N'; b.setAttribute('aria-controls', 'p-N'); s.prepend(b) }); await page.waitForTimeout(50)
  const names = await page.evaluate(() => [...document.querySelectorAll('[role=tab]')].map((t) => t.id))
  see('a tab put in front, ids', names)
  is('a tab put in front: every id its own', new Set(names).size === names.length, false, true)

  await open(three({ B: 'hidden' })); await focus('A'); await press('ArrowRight')
  is('a hidden tab next: [focus, selected]', await state().then((s) => [s.focus, s.selected]), ['A', 'B'], ['C', 'C'])
  expect('the hidden tab takes no room', await page.locator('button', { hasText: 'B' }).evaluate((b) => b.offsetWidth), 0)

  await open(three()); await focus('A'); const walk = []
  for (const k of ['ArrowRight', 'ArrowLeft', 'End', 'Home', 'Shift+ArrowRight', 'ArrowLeft', 'ArrowLeft']) { await press(k); walk.push((await state()).selected) }
  expect('control: plain keys, Shift, wrap', walk.join(''), 'BACABAC')
  await open(three({}, 'dir="rtl"')); await focus('A'); await press('ArrowLeft'); expect('control: right to left', (await state()).selected, 'B')

  // Neighbour (dependencies.md, tabs): the calendar shares --select.
  await open(`${three()}<insufferable-calendar id="c" value="2026-11-02" previous="p" next="n"></insufferable-calendar>`, ['calendar', 'tabs'])
  await page.locator('#c td button', { hasText: /^12$/ }).first().click(); await page.waitForTimeout(50)
  expect('neighbour: a calendar day is still chosen, the tab stays', await page.evaluate(() => [document.querySelector('#c [aria-selected=true], #c [aria-pressed=true]')?.textContent.trim(), document.querySelector('[role=tab][aria-selected=true]').textContent]), ['12', 'A'])
  // Neighbour (dependencies.md, tabs): button.css stops at tabs, so writing a type must not change the look.
  await open(`<form>${three()}</form>`); await page.mouse.move(900, 500)
  see('look of a tab', await page.locator('[role=tab]').nth(1).evaluate((b) => { const c = getComputedStyle(b); return [c.color, c.backgroundColor, c.padding, c.borderBlockEndWidth, b.offsetWidth, b.offsetHeight].join(' | ') }))
})

// Forced colours: as built, patched, and patched with the ring's rule the plan says must come first.
const ring = '<style>@layer ins.forced { @media (forced-colors: active) { :not(:focus-visible, :has(:focus-visible), :user-invalid, [aria-invalid=true]) { outline-style: none } } }</style>'
for (const [how, after, more] of [['as built', false, ''], ['patched alone', true, ''], ['patched, with the ring rule', true, ring]]) await probe(`forced colours, ${how}`, async ({ page, blank, engine, expect, see }) => {
  if (after) await serve(page)
  const { open } = kit(page, blank)
  await open(more + three() + strip(tab('D') + tab('E'), 'class="pill"').replace('id="s"', 'id="t"') + panels('D', 'E'))
  const marks = await page.evaluate(() => [...document.querySelectorAll('[role=tab]')].map((b) => { const c = getComputedStyle(b), r = document.createRange(); r.selectNodeContents(b); return [b.textContent, c.borderBlockEndStyle === 'none' ? '-' : 'line', c.textDecorationLine === 'none' ? '-' : 'under', c.outlineStyle === 'none' ? '-' : 'outline', Math.round(r.getBoundingClientRect().top)].join(' ') }))
  see('tab, bottom line, underline, outline, words at', marks)
  const col = (i) => marks.map((m) => m.split(' ')[i])
  if (after) expect('only the selected has its mark; strip words level', [col(1).slice(0, 3), col(2), new Set(col(4).slice(0, 3)).size], [['line', '-', '-'], ['-', '-', '-', 'under', '-'], 1])
  else expect('as built: every strip tab has a line', col(1).slice(0, 3), ['line', 'line', 'line'])
  if (shots) await page.screenshot({ path: `${shots}/forced-${how.replaceAll(/\W+/g, '-')}-${engine}.png`, clip: { x: 0, y: 0, width: 300, height: 130 } })
}, { engines: ['chromium', 'firefox'], forcedColors: 'active' })

// One that is unavailable.
for (const after of [false, true]) await probe(`unavailable, ${after ? 'patched' : 'as built'}`, async ({ page, blank, expect, see }) => {
  if (after) await serve(page)
  const { open, state, focus, press } = kit(page, blank)
  const off = { B: 'aria-disabled="true"' }
  await open(three(off)); await focus('A'); await press('ArrowRight')
  expect('Right onto it', await state(), after ? { focus: 'B', selected: 'A', shown: 'A', sent: '' } : { focus: 'C', selected: 'C', shown: 'C', sent: 'C' })
  if (!after) return
  see('ring on it: [focus-visible, outline]', await page.evaluate(() => { const c = getComputedStyle(document.activeElement); return [document.activeElement.matches(':focus-visible'), c.outlineStyle, c.outlineWidth, c.outlineColor, c.color] }))
  expect('the ring is drawn', await page.evaluate(() => getComputedStyle(document.activeElement).outlineColor !== 'rgba(0, 0, 0, 0)'), true)
  expect('the Tab stop stays', await page.evaluate(() => [...document.querySelectorAll('[role=tab]')].map((t) => t.tabIndex)), [0, -1, -1])
  await press('Enter'); expect('Enter: the app hears, the choice stays', await state(), { focus: 'B', selected: 'A', shown: 'A', sent: 'B' })
  await press('Space'); expect('Space the same', (await state()).sent, 'B')
  await press('ArrowRight'); expect('and on to the next', await state(), { focus: 'C', selected: 'C', shown: 'C', sent: 'C' })
  await press('ArrowLeft'); await press('ArrowLeft'); expect('back through it to A: A is sent again though selected', await state(), { focus: 'A', selected: 'A', shown: 'A', sent: 'A' })

  // What the plan calls the cost: leaving from the refused tab.
  const around = `<button id="before">before</button>${three(off)}<button id="after">after</button>`
  for (const key of ['Tab', 'Shift+Tab']) {
    await open(around); await focus('A'); await press('ArrowRight')
    const way = []
    for (let i = 0; i < 2; i++) { await press(key); way.push(await page.evaluate(() => document.activeElement.textContent.slice(0, 8))) }
    see(`from the refused tab, ${key}`, way)
  }

  // The mirror: the refused tab stands before the selected one.
  for (const key of ['Tab', 'Shift+Tab']) {
    await open(`<button id="before">before</button>${three({ B: off.B, C: 'aria-selected="true"' })}<button id="after">after</button>`); await focus('C'); await press('ArrowLeft'); await press(key)
    see(`refused tab before the selected one, ${key}`, await page.evaluate(() => document.activeElement.textContent.slice(0, 8)))
  }

  await open(three({ C: 'aria-disabled="true"' })); await focus('A'); await press('End')
  expect('End reaches an unavailable last tab, choosing nothing', await state(), { focus: 'C', selected: 'A', shown: 'A', sent: '' })
  await open(three({ B: 'disabled' })); await focus('A'); await press('ArrowRight'); expect('control: disabled is passed over', (await state()).focus, 'C')
  await open(three({ B: 'aria-disabled="true" hidden' })); await focus('A'); await press('ArrowRight'); expect('control: hidden and aria-disabled is passed over', (await state()).focus, 'C')
  await open(three({ A: 'aria-disabled="true"' })); expect('first unavailable, none marked: [selected, stops]', await page.evaluate(() => [document.querySelector('[aria-selected=true]').textContent, [...document.querySelectorAll('[role=tab]')].map((t) => t.tabIndex).join()]), ['B', '-1,0,-1'])
  await open(three({ A: off.B, B: off.B, C: off.B })); await focus('A'); await press('ArrowRight')
  expect('all unavailable: walked, nothing chosen or shown', await state(), { focus: 'B', selected: '', shown: '', sent: '' })
  expect('and one stop', await page.evaluate(() => [...document.querySelectorAll('[role=tab]')].filter((t) => t.tabIndex === 0).length), 1)

  // The app that owns the state.
  await open(three(off)); await page.evaluate(() => addEventListener('command', (e) => e.preventDefault(), true)); await focus('A'); await press('ArrowRight')
  expect('an app that owns the state hears nothing from the arrow', (await state()).sent, '')

  // Neighbour (dependencies.md, tabs): nextIndex serves the toolbar too, which this patch leaves alone.
  await open(`${strip(tab('A'))}<insufferable-toolbar aria-label="t"><button type="button">one</button><button type="button" aria-disabled="true">two</button><button type="button">three</button></insufferable-toolbar>`, ['tabs', 'toolbar'])
  await page.locator('insufferable-toolbar button').first().focus(); await press('ArrowRight')
  expect('neighbour: the toolbar still passes over', await page.evaluate(() => document.activeElement.textContent), 'three')
})

// Neighbour (dependencies.md, tabs): scripts/init.mjs writes a page with tabs. COPY/initdemo holds it, built.
await probe('the starter page, patched build', async ({ page, base, expect }) => {
  await page.route('**/initdemo/**', (r) => r.fulfill({ path: join(copy, new URL(r.request().url()).pathname) }))
  await page.goto(`${base}/initdemo/index.html`); await page.waitForFunction(() => customElements.get('app-tabs'))
  await page.getByRole('tab', { name: 'Apple' }).focus(); await page.keyboard.press('ArrowRight')
  expect('[pear shown, apple hidden]', await page.evaluate(() => [!document.getElementById('pear').hidden, document.getElementById('apple').hidden]), [true, true])
})
