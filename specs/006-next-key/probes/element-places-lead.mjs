// The plans of elements/places.md, each as one failing case, its repair and a control.
//   node probes/element-places-lead.mjs            tries the proposal: the rules of the sketches, and a patched copy of tabs.js
//   BUILT=1 node probes/element-places-lead.mjs    tries the kit as built: it FAILS until the plans are built, and is the worker's exit
//   REACH=1                                        with the proposal, adds the arrows reaching an aria-disabled tab, which BUILT=1 always tries
//   PAPER=1 (with BUILT)                           adds a closed fold that opens on paper. The proposal always tries it
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'
import { contrast } from '../../../src/color.ts'

const built = Boolean(process.env.BUILT), reach = built || Boolean(process.env.REACH), paper = !built || Boolean(process.env.PAPER)
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const proposed = (name) => built ? '' : /<style id="proposed">[\s\S]*?<\/style>/.exec(read(`../sketches/${name}.html`))[0]
const page_ = (name, html) => `${proposed(name)}<div class="after">${html}</div>`

const swap = (text, from, to) => { if (!text.includes(from)) throw new Error(`the patch misses: ${from}`); return text.replace(from, to) }
function patched() {
  let s = read('../../../dist/components/tabs.js')
  const enabled = "const isEnabled = (tab) => !tab.disabled && tab.getAttribute('aria-disabled') !== 'true';"
  s = swap(s, enabled, "const isEnabled = (tab) => !tab.disabled && !tab.hidden && tab.getAttribute('aria-disabled') !== 'true';")
  s = swap(s, "'aria-disabled', 'disabled']", "'aria-disabled', 'disabled', 'hidden']")
  s = swap(s, '#onKeydown = (event) => {', '#onKeydown = (event) => {\n        if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey) return;')
  s = swap(s, 'aim(tab, this.id);', "aim(tab, this.id);\n            if (!tab.hasAttribute('type')) tab.setAttribute('type', 'button');")
  s = swap(s, 'tab.id = `${this.id}-tab-${index}`;', 'tab.id = this.#freeId(index);')
  s = swap(s, '    /** Writes roles,', '    #freeId(from) {\n        const root = this.getRootNode();\n        while (root.getElementById(`${this.id}-tab-${from}`)) from++;\n        return `${this.id}-tab-${from}`;\n    }\n    /** Writes roles,')
  if (reach) {
    s = swap(s, "const isEnabled = (tab) => !tab.disabled && !tab.hidden && ", "const isReachable = (tab) => !tab.disabled && !tab.hidden;\nconst isEnabled = (tab) => isReachable(tab) && ")
    s = swap(s, 'const stop = enabled[selected] ? selected : enabled.indexOf(true);', 'const reachable = tabs.map(isReachable);\n        const stop = reachable[selected] ? selected : enabled.includes(true) ? enabled.indexOf(true) : reachable.indexOf(true);')
    s = swap(s, 'current, tabs.map(isEnabled)', 'current, tabs.map(isReachable)')
    s = swap(s, 'tabs[next].click();', 'if (isEnabled(tabs[next])) tabs[next].click();')
  }
  return s
}
const serve = (page) => built ? null : page.route('**/dist/components/tabs.js', (route) => route.fulfill({ contentType: 'text/javascript', body: patched() }))
const hex = (rgb) => `#${rgb.match(/[\d.]+/g).slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`

await probe('pagination', async ({ page, blank, expect, see }) => {
  const icon = (name) => `<insufferable-icon name="${name}"></insufferable-icon>`
  await blank(page_('pagination', `<ul class="pagination"><li><button type="button" id="arrow" aria-label="Previous page">${icon('chevron-left')}</button></li><li><button type="button" id="other">1</button></li><li><button type="button" id="current" aria-current="page">2</button></li><li><button type="button" id="both" aria-current="page" aria-disabled="true">3</button></li></ul>
    <ul class="pagination"><li><a href="?p=1" id="link-arrow" aria-label="Previous page">${icon('chevron-left')}</a></li><li><a role="link" aria-disabled="true" id="off" aria-label="Previous page">${icon('chevron-left')}</a></li></ul>`) + '<script type="module" src="/dist/components/icon.js"></script>')
  await page.waitForFunction(() => customElements.get('insufferable-icon')); await page.evaluate(() => document.fonts.ready)
  const look = (id) => page.$eval(`#${id}`, (e) => { const s = getComputedStyle(e); return [s.color, s.backgroundColor] })
  const ratio = async (id) => { const [ink, ground] = await look(id); return ground.startsWith('rgba') ? 0 : contrast(hex(ink), hex(ground)) }
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme })
    await page.mouse.move(700, 600); const rest = await ratio('current'), clear = await look('other'), bothRest = await look('both')
    await page.hover('#current'); const hover = await ratio('current'); await page.mouse.down(); const down = await ratio('current'); await page.mouse.move(700, 600); await page.mouse.up()
    see(`${scheme}: current page at rest, pointed at, pressed`, [rest, hover, down].map((r) => r.toFixed(2)))
    expect(`${scheme}: the current page can be read in all three`, [rest, hover, down].every((r) => r >= 4.5), true)
    await page.hover('#other'); expect(`${scheme}: control, another page still takes a ground under the pointer`, (await look('other'))[1] !== clear[1], true)
    await page.hover('#both', { force: true }); expect(`${scheme}: current and unavailable, the pointer changes nothing`, await look('both'), bothRest)
    expect(`${scheme}: and it keeps a ground`, bothRest[1].startsWith('rgba'), false)
  }
  const width = (id) => page.$eval(`#${id}`, (e) => [e.offsetWidth, Math.round(e.firstElementChild.getBoundingClientRect().width)])
  expect('a button with an arrow is as wide as a link with one, and so is its icon', await width('arrow'), await width('link-arrow'))
  expect('the link that leads nowhere is named and has the role', await page.getByRole('link', { name: 'Previous page', disabled: true }).count(), 1)
})

await probe('pagination: the button that becomes unavailable under the press', async ({ page, blank, expect }) => {
  for (const [how, focus] of [['disabled', 'BODY'], ['aria-disabled', 'previous']]) {
    await blank('<ul class="pagination"><li><button type="button" id="previous" aria-label="Previous page">‹</button></li><li><button type="button">1</button></li></ul>')
    await page.evaluate((how) => { previous.onclick = () => previous.setAttribute(how, 'true') }, how)
    await page.focus('#previous'); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
    expect(`${how}: the focus`, await page.evaluate(() => document.activeElement.id || document.activeElement.tagName), focus)
  }
}, { engines: ['chromium', 'firefox', 'webkit'] })

const rings = '<style>@layer ins.forced { @media (forced-colors: active) { :not(:focus-visible, :has(:focus-visible), :user-invalid, [aria-invalid=true]) { outline-style: none } } }</style>'
for (const colorScheme of ['light', 'dark']) await probe(`forced colours, ${colorScheme}`, async ({ page, blank, expect, see }) => {
  const three = '<button type="button" id="ID1" aria-selected="true">Peat</button><button type="button" id="ID2" aria-selected="false">Peat</button>'
  await blank(rings + page_('tabs', `<insufferable-tabs>${three.replaceAll('ID', 's')}</insufferable-tabs><br><insufferable-tabs class="pill">${three.replaceAll('ID', 'p')}</insufferable-tabs>`)
    + page_('pagination', '<ul class="pagination"><li><a href="?p=1" id="n1" aria-current="page">22</a></li><li><a href="?p=2" id="n2">22</a></li></ul>'))
  const marks = (id) => page.$eval(`#${id}`, (e) => { const s = getComputedStyle(e); const r = document.createRange(); r.selectNodeContents(e); return { line: s.borderBlockEndWidth, underline: s.textDecorationLine, words: Math.round(r.getBoundingClientRect().top * 10) / 10 } })
  const [s1, s2, p1, p2, n1, n2] = await Promise.all(['s1', 's2', 'p1', 'p2', 'n1', 'n2'].map(marks))
  see('strip', [s1, s2])
  expect('strip: only the selected tab has a line', [s1.line, s2.line], ['2px', '0px'])
  expect('strip: the words stay level', s1.words, s2.words)
  expect('pill: only the selected one is underlined', [p1.underline, p2.underline], ['underline', 'none'])
  expect('pagination: only the current page is underlined', [n1.underline, n2.underline], ['underline', 'none'])
}, { engines: ['chromium', 'firefox'], forcedColors: 'active', colorScheme })

await probe('control: ordinary colours draw nothing of that', async ({ page, blank, expect }) => {
  await blank(page_('tabs', '<insufferable-tabs><button type="button" id="s2" aria-selected="false">Peat</button></insufferable-tabs><insufferable-tabs class="pill"><button type="button" id="p1" aria-selected="true">Peat</button></insufferable-tabs>') + page_('pagination', '<ul class="pagination"><li><a href="?p=1" id="n1" aria-current="page">22</a></li></ul>'))
  expect('line of an unselected tab, underline of the marked ones', await page.evaluate(() => [getComputedStyle(s2).borderBlockEndWidth, getComputedStyle(p1).textDecorationLine, getComputedStyle(n1).textDecorationLine]), ['2px', 'none', 'none'])
})

await probe('disclosure', async ({ page, blank, expect, see }) => {
  const lines = '<p>Stir from the bottom of the pan.</p>'.repeat(8)
  await blank(page_('disclosure', `<p><a id="go" href="#es">the Spanish way</a></p>${lines}<details id="fold"><summary>Spain</summary><div id="es"><p>Dulce de membrillo.</p></div></details><p>between</p><details id="bare"><summary>Italy</summary>Cotognata.</details><p>between</p><details id="open" open><summary>Portugal</summary>Marmelada.</details><p>between</p><details id="kept" class="answers"><summary>Answers</summary>Seven.</details><div style="block-size:2000px"></div>`) + '<style>@media print { .answers:not([open])::details-content { display: none } }</style>')
  const shown = () => page.evaluate(() => ['fold', 'bare', 'open'].map((id) => Math.round(document.getElementById(id).getBoundingClientRect().height - document.querySelector(`#${id} > summary`).getBoundingClientRect().height) > 20))
  expect('on the screen, the open one only', await shown(), [false, false, true])
  const kept = () => page.$eval('#kept', (d) => Math.round(d.getBoundingClientRect().height)), shut = await kept()
  if (paper) {
    await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(200)
    expect('on paper, all three', await shown(), [true, true, true])
    expect('on paper, the one the app keeps shut is as tall as on the screen', await kept(), shut)
    expect('on paper, bare words have the same room closed as open', await page.evaluate(() => { const [a, b] = ['bare', 'open'].map((id) => document.getElementById(id).getBoundingClientRect().height); return Math.abs(a - b) < 1 }), true)
    await page.emulateMedia({ media: 'screen' })
  }
  await page.click('#go'); await page.waitForTimeout(200)
  const top = await page.$eval('#fold > summary', (e) => e.getBoundingClientRect().top)
  see('the title stands at', Math.round(top)); expect('the link opens the fold and leaves its title in view', [await page.$eval('#fold', (d) => d.open), top >= 0], [true, true])
})

await probe('tabs', async ({ page, blank, engine, expect, see }) => {
  await serve(page)
  const strip = (tabs, id = 's') => `<insufferable-tabs id="${id}" aria-label="${id}">${tabs}</insufferable-tabs>`
  const tab = (n, more = '') => `<button aria-controls="p-${n}" ${more}>${n}</button>`
  const panels = (...names) => names.map((n) => `<div id="p-${n}">${n} panel</div>`).join('')
  const open = async (html) => {
    await page.goto('about:blank'); await blank(`${html}<script type="module" src="/dist/components/tabs.js"></script>`); await page.waitForFunction(() => customElements.get('insufferable-tabs'))
    await page.evaluate(() => { window.sent = []; window.submits = 0; addEventListener('command', (e) => sent.push(e.source.textContent), true); addEventListener('submit', (e) => { e.preventDefault(); submits++ }, true) })
  }
  const state = () => page.evaluate(() => ({ focus: document.activeElement.textContent.slice(0, 5), selected: [...document.querySelectorAll('[aria-selected=true]')].map((t) => t.textContent).join(), shown: [...document.querySelectorAll('[role=tabpanel]')].filter((p) => !p.hidden).map((p) => p.id.slice(2)).join(), sent: sent.splice(0).join() }))
  const focus = (n) => page.locator('[role=tab]', { hasText: new RegExp(`^${n}$`) }).focus()
  const three = (more = {}) => strip(['A', 'B', 'C'].map((n) => tab(n, more[n])).join('')) + panels('A', 'B', 'C')

  // Type
  await open(`<form><input aria-label="q">${strip(tab('A') + tab('B'))}<button>Save</button></form>${panels('A', 'B')}`)
  await page.getByRole('tab', { name: 'B' }).click(); expect('in a form, a tab with no type is chosen and sends no form', [(await state()).selected, await page.evaluate(() => submits)], ['B', 0])
  await page.locator('input').press('Enter'); expect('Enter in the field still saves', await page.evaluate(() => submits), 1)
  await open(`<form>${strip(tab('A') + tab('B', 'type="submit"'))}</form>${panels('A', 'B')}`)
  await page.getByRole('tab', { name: 'B' }).click(); expect('control: an authored submit stands', await page.evaluate(() => submits), 1)

  // Keys
  const chosen = []
  for (const mod of ['Alt', 'Control', 'Meta']) for (const key of ['ArrowRight', 'Home', 'End']) {
    await open(three({ B: 'aria-selected="true"' })); await focus('B'); await page.keyboard.press(`${mod}+${key}`); await page.waitForTimeout(150)
    if (page.url().endsWith('blank.html') && (await state()).selected !== 'B') chosen.push(`${mod}+${key}`)
  }
  expect('a chord chooses no tab', chosen, [])
  await open(three()); await page.evaluate(() => addEventListener('keydown', (e) => e.preventDefault(), true)); await focus('A'); await page.keyboard.press('ArrowRight')
  expect('a key already cancelled is left alone', (await state()).selected, 'A')
  await open(three()); await focus('A'); const walk = []
  for (const key of ['ArrowRight', 'ArrowLeft', 'End', 'Home', 'Shift+ArrowRight']) { await page.keyboard.press(key); walk.push((await state()).selected) }
  expect('control: plain keys, and Shift', walk, ['B', 'A', 'C', 'A', 'B'])

  // A hidden tab
  await open(three({ B: 'hidden' })); await focus('A'); await page.keyboard.press('ArrowRight')
  expect('a hidden tab is passed over, and the focus goes with the choice', await state(), { focus: 'C', selected: 'C', shown: 'C', sent: 'C' })
  await page.evaluate(() => { document.querySelector('[role=tab]').hidden = true; document.querySelectorAll('[role=tab]')[1].hidden = false }); await page.waitForTimeout(50); await page.keyboard.press('ArrowLeft')
  expect('hidden written later is heard', (await state()).selected, 'B')

  // Names
  const names = () => page.evaluate(() => { const ids = [...document.querySelectorAll('[role=tab]')].map((t) => t.id); return { twice: ids.filter((id, i) => ids.indexOf(id) !== i), wrong: [...document.querySelectorAll('[role=tabpanel]')].filter((p) => document.getElementById(p.getAttribute('aria-labelledby')).textContent !== p.id.slice(2)).map((p) => p.id) } })
  await open(three() + panels('N')); await page.evaluate(() => { const b = document.createElement('button'); b.textContent = 'N'; b.setAttribute('aria-controls', 'p-N'); s.prepend(b) }); await page.waitForTimeout(50)
  expect('a tab put in front: no name twice, no panel misnamed', await names(), { twice: [], wrong: [] })
  // Saved after the script ran, put back on a new page, and one more tab: a counter that starts again would repeat a name.
  await open(three()); const saved = await page.evaluate(() => { document.querySelectorAll('script').forEach((e) => e.remove()); return document.body.innerHTML })
  await open(saved + panels('N')); await page.evaluate(() => { const b = document.createElement('button'); b.textContent = 'N'; b.setAttribute('aria-controls', 'p-N'); s.prepend(b) }); await page.waitForTimeout(50)
  expect('the same on a page saved and restored', await names(), { twice: [], wrong: [] })

  // An unavailable tab
  await open(three({ B: 'aria-disabled="true"' })); await focus('A'); await page.keyboard.press('ArrowRight')
  expect(`aria-disabled, by the arrows (${reach ? 'reached' : 'as today'})`, await state(), reach ? { focus: 'B', selected: 'A', shown: 'A', sent: '' } : { focus: 'C', selected: 'C', shown: 'C', sent: 'C' })
  if (reach) {
    await page.keyboard.press('Enter'); expect('Enter on it: the app hears, the choice stays', await state(), { focus: 'B', selected: 'A', shown: 'A', sent: 'B' })
    await page.keyboard.press('ArrowRight'); expect('and the arrows go on', (await state()).selected, 'C')
    await open(three({ B: 'disabled' })); await focus('A'); await page.keyboard.press('ArrowRight'); expect('control: disabled is passed over', (await state()).focus, 'C')
    await open(three({ A: 'aria-disabled="true" aria-selected="true"' })); expect('the stop stays on a selected tab that is unavailable', await page.evaluate(() => [...document.querySelectorAll('[role=tab]')].map((t) => t.tabIndex)), [0, -1, -1])
  }
  if (built) {
    const off = 'aria-disabled="true"', did = () => page.evaluate(() => [d.open, submits, sent.splice(0).join()])
    for (const [what, b, answer] of [
      ['one that opens a dialog', 'type="button" commandfor="d" command="show-modal"', [false, 0, '']],
      ['one that sends the form', 'type="submit"', [false, 0, '']],
      ["one with the app's command to another target", 'type="button" commandfor="p-A" command="--x"', [false, 0, 'B']],
      ["control: the app's command to the strip goes out", 'type="button" command="--x"', [false, 0, 'B']],
    ]) { await open(`<form>${three({ B: `${off} ${b}` })}</form><dialog id="d"></dialog>`); await focus('A'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); await page.waitForTimeout(50); expect(`unavailable, ${what}: dialog, form, command`, await did(), answer) }
    await open(`<insufferable-tabs id="s" popover="manual" aria-label="s">${tab('A')}${tab('B', `${off} commandfor="s" command="hide-popover"`)}</insufferable-tabs>${panels('A', 'B')}`); await page.evaluate(() => s.showPopover()); await focus('B'); await page.keyboard.press('Enter')
    expect('unavailable, one that closes the strip itself: still open', await page.evaluate(() => s.matches(':popover-open')), true)
    await open(three({ B: off, C: 'aria-selected="true"' })); await focus('C'); await page.keyboard.press('ArrowLeft'); const stops = [(await state()).focus]
    for (let i = 0; i < 2; i++) { await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); stops.push((await state()).focus) }
    expect('Tab from an unavailable tab: the selected one, then its panel', stops, ['B', 'C', 'C pan'])
  }
  see('engine', engine)
}, { viewport: { width: 700, height: 700 } })
