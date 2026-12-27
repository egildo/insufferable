// Tries the plans for Shell, the pane that holds the focus, and Splitter (elements/panes.md), case by case as written,
// then pushes on them. Every `expect` states what must hold AFTER the change, so on the kit as built the faults FAIL.
//   node specs/006-next-key/probes/tried-panes-1.mjs [shell focus splitter edges]
// KIT=<folder> serves that folder's dist/ and dev/ in place of the repository's. To make one: copy the repository
// (no .git, no node_modules, link node_modules) to a mktemp folder, add `notOurs` (places.md) to src/keys.ts,
//   git apply --include='*shell*' --include='*splitter*' --include=dev/studio.html panes-ready.patch   (then, for focus)
//   git apply panes-focus.patch
// and `npm run build`; put dist/ and dev/ side by side in the folder.
import { existsSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { probe } from './browser.mjs'

const only = process.argv.slice(2)
const kit = process.env.KIT
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
const group = (name, steps) => (!only.length || only.includes(name)) && probe(`tried panes: ${name} [${kit ? kit.split('/').pop() : 'as built'}]`, async (tools) => {
  if (kit) await tools.page.route(/\/(dist|dev)\//, (route) => {
    const file = join(kit, new URL(route.request().url()).pathname)
    return existsSync(file) ? route.fulfill({ body: readFileSync(file), contentType: types[extname(file)] ?? 'text/plain' }) : route.continue()
  })
  await steps(tools)
}, { viewport: { width: 1300, height: 700 } })

const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 150)))))
const size = async (page, width, height = 700) => { await page.setViewportSize({ width, height }); await settle(page) }
const where = (page) => page.evaluate(() => { let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; return a === document.body ? 'body' : a.id || a.getAttribute('aria-controls') || a.localName })
const state = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('aside.pane')].map((p) => [p.id, p.hasAttribute('popover') ? (p.matches(':popover-open') ? 'over' : 'closed') : p.hidden ? 'hidden' : 'row'])))
const span = (page, sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)] }, sel)
const scripts = (...n) => n.map((x) => `<script type="module" src="/dist/components/${x}.js"></script>`).join('')
const btn = (id, open, name) => `<button type="button" id="${name ?? `${id}-button`}" aria-expanded="${open}" aria-controls="${id}">${id}</button>`
const shell = ({ inside = '', buttons = '', css = 'insufferable-shell{block-size:100%}', order = ['toolbar', 'splitter', 'shell'], main = '' } = {}) => `
<style>html,body{block-size:100%;margin:0;max-inline-size:none}${css}</style>
<insufferable-shell>
<insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Left">${btn('left', true)}${btn('extra', false)}${buttons}</insufferable-toolbar>
<aside class="pane" id="left">${inside}<label>Name <input id="name"></label></aside>
<insufferable-splitter aria-controls="left"></insufferable-splitter>
<aside class="pane" id="extra"><p>Extra</p></aside>
<main class="pane">${main}<input id="find" aria-label="Find"></main>
<insufferable-splitter aria-controls="right"></insufferable-splitter>
<aside class="pane" id="right"><input id="value" aria-label="Value"></aside>
<insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Right">${btn('right', true)}</insufferable-toolbar>
</insufferable-shell>${scripts(...order)}`
const open = async (page, blank, options, width = 1300, height = 700) => { await size(page, width, height); await blank(shell(options)); await settle(page) }

await group('shell', async ({ page, base, blank, see, expect, engine }) => {
  await open(page, blank, { order: ['shell', 'splitter', 'toolbar'] }, 900); await size(page, 1300)
  expect('1 shell script first, narrow then wide: the closed pane', (await state(page)).extra, 'hidden')
  expect('1 control: the open panes come back', [(await state(page)).left, (await state(page)).right], ['row', 'row'])

  for (const dir of ['ltr', 'rtl']) {
    await open(page, blank, {}, 390); await page.evaluate((d) => { document.documentElement.dir = d }, dir); await settle(page)
    await page.click('#right-button'); await settle(page)
    expect(`2 ${dir}: sheet of the far side at 390`, await span(page, '#right'), [0, 390])
    await page.keyboard.press('Escape'); await page.click('#left-button'); await settle(page)
    expect(`2 ${dir}: control, near sheet`, await span(page, '#left'), [0, 390])
  }

  const eight = Array.from({ length: 8 }, (_, n) => btn('extra', false, `b${n}`)).join('')
  const reach = async (label) => {
    const box = await page.locator('.dock').first().boundingBox()
    await page.mouse.move(box.x + 20, box.y + 100); await page.mouse.wheel(0, 900); await page.waitForTimeout(500)
    const r = await page.evaluate(() => { const b = document.getElementById('b7').getBoundingClientRect(), d = document.querySelector('.dock').getBoundingClientRect(); return { seen: b.bottom <= innerHeight && b.height > 0, dockPastWindow: Math.round(d.bottom - innerHeight) } })
    return r
  }
  await open(page, blank, { buttons: eight, css: 'html,body{overflow:hidden}insufferable-shell{block-size:100%}' }, 1300, 500)
  expect('3 500 high, shell has a height: tenth button after the wheel', (await reach()).seen, true)
  see('  dock bottom past the window (px)', (await reach()).dockPastWindow)
  for (const [how, css] of [['flex child, as dev/shell.html', 'body{display:flex;flex-direction:column;overflow:hidden}insufferable-shell{flex:1;min-block-size:0}'], ['100dvh', 'body{overflow:hidden}insufferable-shell{block-size:100dvh}'], ['only the kit\'s min-block-size', 'html,body{overflow:hidden}']]) {
    await open(page, blank, { buttons: eight, css }, 1300, 500)
    see(`  3 ${how}`, await reach())
  }
  await open(page, blank, {})
  expect('3 control: a dock with room does not scroll', await page.evaluate(() => { const d = document.querySelector('.dock'); return [d.scrollHeight - d.clientHeight, d.scrollWidth - d.clientWidth] }), [0, 0])
  await page.focus('#left-button'); await page.keyboard.press('ArrowDown')
  expect('3 control: ring fits in the dock padding', await page.evaluate(() => { const b = getComputedStyle(document.activeElement), d = getComputedStyle(document.querySelector('.dock')); return parseFloat(b.outlineOffset) + parseFloat(b.outlineWidth) <= parseFloat(d.paddingInlineStart) }), true)

  const main = () => page.evaluate(() => Math.round(document.querySelector('main').getBoundingClientRect().width))
  for (const [what, width] of [['4 dev/shell.html at 1013', 1013], ['4 dev/shell.html at 1184', 1184], ['4 dev/shell.html at 1300', 1300]]) {
    await size(page, width); await page.goto(`${base}/dev/shell.html`); await settle(page)
    expect(`${what}: main pane at least 322 (${await main()})`, await main() >= 322, true)
  }
  await open(page, blank, {}, 1013)
  see('4 control, two panes and no line, at 1013: main width', await main())

  // WebKit and the forgotten states: forty crossings.
  await open(page, blank, {})
  let lost = 0
  for (let i = 0; i < 20; i++) { await size(page, 900); await page.evaluate(() => { for (let n = 0; n < 2e4; n++) ({ n: [n] }) }); await size(page, 1300); const s = await state(page); if (s.left !== 'row' || s.right !== 'row') lost++ }
  expect('5 panes lost in 20 round trips', lost, 0)

  // Neighbour: the toolbar, which opens and hears the panes.
  await open(page, blank, {}, 900); await page.focus('#left-button'); await page.keyboard.press('Enter'); await settle(page)
  const opened = [(await state(page)).left, await page.getAttribute('#left-button', 'aria-expanded')]
  await page.keyboard.press('Escape'); await settle(page)
  expect('neighbour, toolbar: opens, Escape closes, button says so and has focus', [...opened, (await state(page)).left, await page.getAttribute('#left-button', 'aria-expanded'), await where(page)], ['over', 'true', 'closed', 'false', 'left-button'])

  // Pushing on "a button saying false means closed": a second opener, in the document, that is not a dock's.
  await open(page, blank, { main: btn('left', false, 'stale') }); await size(page, 900); await size(page, 1300)
  expect('push: an app button outside the dock says false while the pane is open', (await state(page)).left, 'row')

  if (engine !== 'webkit') {
    await size(page, 1300); await page.goto(`${base}/dev/studio.html`); await page.waitForTimeout(800)
    await page.getByRole('button', { name: 'Close Styles' }).click(); await settle(page)
    expect('dev/studio.html: Close Styles closes, dock has focus', await page.evaluate(() => { const r = document.getElementById('studio').shadowRoot; return [r.getElementById('styles').hidden, r.activeElement?.getAttribute('aria-controls') ?? null] }), [true, 'styles'])
  }
  await page.goto(`${base}/dev/shell.html`); await settle(page)
  expect('dev/shell.html: every aria-labelledby resolves', await page.evaluate(() => [...document.querySelectorAll('[aria-labelledby]')].flatMap((e) => e.getAttribute('aria-labelledby').split(' ')).filter((id) => !document.getElementById(id))), [])
})

await group('focus', async ({ page, blank, see, expect }) => {
  await open(page, blank)
  await page.evaluate(() => { window.changes = 0; document.addEventListener('change', () => changes++) })
  await page.focus('#name'); await page.keyboard.type('two bru'); await size(page, 900); await page.keyboard.type('ised')
  expect('typing: all the letters', await page.inputValue('#name'), 'two bruised')
  expect('typing: no change sent on the half word', await page.evaluate(() => changes), 0)
  expect('typing: panes', await state(page), { left: 'over', extra: 'closed', right: 'closed' })
  expect('typing: button says open', await page.getAttribute('#left-button', 'aria-expanded'), 'true')
  await page.keyboard.press('Escape'); await settle(page)
  expect('Escape: focus on the dock button, pane closed', [await where(page), (await state(page)).left], ['left-button', 'closed'])
  await open(page, blank); await page.focus('#name'); await size(page, 900); await size(page, 1300)
  expect('wide again: focus in the field', [await where(page), (await state(page)).left, (await state(page)).extra], ['name', 'row', 'hidden'])
  await open(page, blank); await page.focus('insufferable-splitter[aria-controls=left]'); await size(page, 900)
  expect('on the splitter: its dock button, pane closed', [await where(page), (await state(page)).left], ['left-button', 'closed'])
  await open(page, blank); await page.focus('#find'); await size(page, 900)
  expect('control: focus in the document, every pane closed', [await where(page), await state(page)], ['find', { left: 'closed', extra: 'closed', right: 'closed' }])
  await page.click('#left-button'); await settle(page); await page.focus('#name'); await page.mouse.click(700, 500); await settle(page)
  expect('control: click outside closes, the dock does not take focus', [(await state(page)).left, await where(page) === 'left-button'], ['closed', false])

  // Neighbour: the splitter, after a round trip with the focus held.
  await open(page, blank); await page.focus('#name'); await size(page, 900); await size(page, 1300); await page.focus('insufferable-splitter[aria-controls=left]')
  const w = await span(page, '#left'); await page.keyboard.press('ArrowRight'); await settle(page)
  expect('neighbour, splitter: back and still sizes the pane', (await span(page, '#left'))[1] > w[1], true)

  // "with the caret where it was", and the other things a person has where they were.
  const caret = () => page.evaluate(() => { const a = document.activeElement; if (a.isContentEditable) return getSelection().anchorOffset; return a.selectionStart })
  await open(page, blank); await page.fill('#name', 'two bruised'); await page.evaluate(() => { const i = document.getElementById('name'); i.focus(); i.setSelectionRange(3, 3) }); await size(page, 900)
  expect('push: caret in an input', await caret(), 3)
  await open(page, blank, { inside: '<div id="ed" contenteditable="true">two bruised quinces</div>' }); await page.evaluate(() => { const e = document.getElementById('ed'); e.focus(); getSelection().collapse(e.firstChild, 5) }); await size(page, 900)
  expect('push: caret in a contenteditable', [await where(page), await caret()], ['ed', 5])
  await page.keyboard.type('X'); see('  contenteditable after one letter', await page.textContent('#ed'))

  const far = Array.from({ length: 40 }, (_, i) => `<p>row ${i}</p>`).join('')
  const visible = () => page.evaluate(() => { const i = document.getElementById('name'), r = i.getBoundingClientRect(); return document.elementFromPoint(r.x + 5, r.y + r.height / 2) === i })
  await open(page, blank, { inside: far }); await page.focus('#name'); const before = await visible(); await size(page, 900)
  expect('push: a field far down a scrolled pane is still seen', [before, await visible(), await where(page)], [true, true, 'name'])
  see('  pane scrollTop', await page.evaluate(() => document.getElementById('left').scrollTop))

  await open(page, blank, { inside: '<x-field id="host"></x-field><script>customElements.define("x-field", class extends HTMLElement { connectedCallback() { this.attachShadow({ mode: "open" }).innerHTML = `<input id="inner" aria-label="Inner">` } })</script>' })
  await page.locator('#inner').focus(); await page.keyboard.type('ab'); await size(page, 900); await page.keyboard.type('cd')
  expect('push: a field inside a component\'s shadow root', [await where(page), await page.locator('#inner').inputValue()], ['inner', 'abcd'])

  // The same, going wide with a pane open over the others.
  await open(page, blank, { inside: far }, 900); await page.click('#left-button'); await settle(page); await page.focus('#name'); await size(page, 1300)
  expect('push: going wide, the far-down field is still seen', [await where(page), await visible()], ['name', true])

  await open(page, blank, {}, 1300); await page.focus('#value'); await size(page, 390)
  expect('far side to a phone: field kept, sheet the full width', [await where(page), (await state(page)).right, await span(page, '#right')], ['value', 'over', [0, 390]])
  await size(page, 900); expect('phone to narrow: still kept', [await where(page), (await state(page)).right], ['value', 'over'])
})

await group('splitter', async ({ page, blank, see, expect, engine, base }) => {
  await open(page, blank, {})
  await page.evaluate(() => { window.heard = []; for (const t of ['input', 'change']) document.addEventListener(t, (e) => { if (heard.at(-1) !== t) heard.push(t) }) })
  const bar = 'insufferable-splitter[aria-controls=left]'
  const value = () => page.evaluate((b) => document.querySelector(b).value, bar)
  const drag = async (...steps) => {
    const b = await page.locator(bar).boundingBox(), x = b.x + b.width / 2
    await page.evaluate(() => { heard.length = 0 }); await page.mouse.move(x, 300); await page.mouse.down()
    for (const s of steps) await page.mouse.move(x + s, 300, { steps: 4 })
    await page.mouse.up(); await settle(page); return page.evaluate(() => heard.slice())
  }
  expect('a press that moves nothing', await drag(), [])
  expect('out and back', await drag(40, 0), ['input'])
  expect('control: a true drag', await drag(40), ['input', 'change'])
  await drag(900); expect('push: a drag past the end, at the end already', await drag(60), [])
  await drag(-900); await drag(80)
  await page.focus(bar)
  for (const mod of ['Alt', 'Control', 'Meta']) {
    const was = await value()
    const taken = await page.evaluate(([b, m]) => { const e = new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true, altKey: m === 'Alt', ctrlKey: m === 'Control', metaKey: m === 'Meta' }); document.querySelector(b).dispatchEvent(e); return e.defaultPrevented }, [bar, mod])
    expect(`${mod} and Left left alone`, [taken, await value() - was], [false, 0])
  }
  let was = await value(); await page.keyboard.press('ArrowLeft'); expect('control: Left moves by 5', was - await value(), 5)
  was = await value(); await page.keyboard.press('Shift+ArrowRight'); expect('control: Shift and Right still moves', await value() - was, 5)

  // Forced colours: rest, under the pointer, focused. Emulated, Chromium and Firefox only.
  if (engine !== 'webkit') {
    await page.emulateMedia({ forcedColors: 'active' }); await page.evaluate(() => document.activeElement.blur()); await page.mouse.move(1000, 300); await settle(page)
    const clip = await page.locator(bar).boundingBox()
    const shot = async () => (await page.screenshot({ clip })).toString('base64')
    const rest = await shot()
    await page.mouse.move(clip.x + clip.width / 2, 100); await settle(page); const hover = await shot()
    await page.mouse.move(1000, 300); await page.focus('#find'); await page.keyboard.press('Shift+Tab'); await settle(page); see('  focused by key', await where(page)); const held = await shot()
    await page.addStyleTag({ content: 'insufferable-splitter::before{display:none}insufferable-splitter{outline:none !important}' }); const bare = await shot()
    expect('forced colours: painted; hover and focus differ from rest', [rest !== bare, hover !== rest, held !== rest], [true, true, true])
    await page.emulateMedia({ forcedColors: 'none' })
  }

  // The way without a drag, as the plan has it on dev/shell.html.
  await size(page, 1300); await page.goto(`${base}/dev/shell.html`); await settle(page)
  const sv = () => page.evaluate(() => document.querySelector('insufferable-splitter[aria-controls=structure]').value)
  if (await page.locator('[data-by="20"]').count()) {
    const b = await sv(); await page.click('[data-by="20"]'); await settle(page)
    expect('Wider moves by 20 and the page logs it', [await sv() - b, (await page.locator('ol.log').last().textContent()).includes('structure at')], [20, true])
    // Neighbour: the button. A tree shares the pane, and the buttons must not take its room or be clipped.
    see('  buttons in a pane at its narrowest, overflow px', await page.evaluate(() => { const s = document.querySelector('insufferable-splitter[aria-controls=structure]'); s.value = 0; const p = document.querySelector('.width'); return p.scrollWidth - p.clientWidth }))
    await size(page, 900); await page.click('button[aria-controls=structure]'); await settle(page)
    expect('over the others, the buttons go', await page.locator('.width').isVisible(), false)
  } else expect('there is a way without a drag', false, true)
})

// What the app may do while the drag or the pane is in flight.
await group('edges', async ({ page, blank, see }) => {
  await open(page, blank, {})
  await page.evaluate(() => { window.heard = []; document.addEventListener('change', () => heard.push('change')) })
  const bar = 'insufferable-splitter[aria-controls=left]'
  const b = await page.locator(bar).boundingBox()
  await page.mouse.move(b.x + b.width / 2, 300); await page.mouse.down()
  await page.evaluate((s) => { document.querySelector(s).value = 80 }, bar); await page.mouse.up(); await settle(page)
  see('app writes the value during a press that moves nothing: change sent', await page.evaluate(() => heard))
})
