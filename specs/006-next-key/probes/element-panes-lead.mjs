// Holds a built kit to the plans in elements/panes.md. On the kit as it was at cda1976 every group FAILS somewhere, and
// each group says 'control' where a line must hold before and after. Run `pnpm build` first.
//   node specs/006-next-key/probes/element-panes-lead.mjs [shell room focus splitter pages keys rows properties]
// `focus` is the plan that waits on the author.
import { probe } from './browser.mjs'

const only = process.argv.slice(2)
const group = (name, steps, options) => (!only.length || only.includes(name)) && probe(`panes: ${name}`, steps, { viewport: { width: 1300, height: 700 }, ...options })
const scripts = (...names) => names.map((name) => `<script type="module" src="/dist/components/${name}.js"></script>`).join('')
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 150)))))
const size = async (page, width, height = 700) => { await page.setViewportSize({ width, height }); await settle(page) }
const where = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id || a.getAttribute('aria-controls') || a.localName })
const panes = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('aside.pane')].map((p) => [p.id, p.hasAttribute('popover') ? (p.matches(':popover-open') ? 'over' : 'closed') : p.hidden ? 'hidden' : 'row'])))
const seen = (page, selector) => page.evaluate((s) => { const e = document.querySelector(s), r = e.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.width > 0 && !!hit && e.contains(hit) }, selector)

const button = (id, open, name) => `<button type="button" id="${name ?? `${id}-button`}" aria-expanded="${open}" aria-controls="${id}">${id}</button>`
const shell = ({ inside = '', buttons = '', note = '', css = '', order = ['toolbar', 'splitter', 'shell', 'menu'], main = '' } = {}) => `
<style>html,body{block-size:100%;margin:0;max-inline-size:none}insufferable-shell{block-size:100%}${css}</style>
<insufferable-shell>
<insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Left">${button('left', true)}${button('extra', false)}${buttons}</insufferable-toolbar>
<aside class="pane" id="left"><label>Name <input id="name"></label><label>Note <textarea id="note" ${note}></textarea></label>${inside}</aside>
<insufferable-splitter aria-controls="left"></insufferable-splitter>
<aside class="pane" id="extra"><p>Extra</p></aside>
<main class="pane"><label>Find <input id="find"></label>${main}<p>The document.</p></main>
<insufferable-splitter aria-controls="right"></insufferable-splitter>
<aside class="pane" id="right"><label>Value <input id="value"></label></aside>
<insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Right">${button('right', true)}</insufferable-toolbar>
</insufferable-shell>${scripts(...order)}`

await group('shell', async ({ page, blank, expect }) => {
  // The shell's script first: a pane the page had closed stays closed.
  await size(page, 900); await blank(shell({ order: ['shell', 'splitter', 'toolbar', 'menu'] })); await settle(page); await size(page, 1300)
  expect('the shell\'s script first, narrow then wide: the closed pane', (await panes(page)).extra, 'hidden')
  expect('control: the open ones are back', [(await panes(page)).left, (await panes(page)).right], ['row', 'row'])

  // A sheet from the far side is as wide as the window.
  const span = (id) => page.evaluate((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)] }, id)
  for (const dir of ['ltr', 'rtl']) {
    await size(page, 390); await blank(shell()); await page.evaluate((dir) => { document.documentElement.dir = dir }, dir); await settle(page)
    await page.focus('#right-button'); await page.keyboard.press('Enter'); await settle(page)
    expect(`${dir}, 390 px: the sheet of the far side`, await span('right'), [0, 390])
    await page.focus('#left-button'); await page.keyboard.press('Enter'); await settle(page)
    expect(`control, ${dir}: the sheet of the near side`, await span('left'), [0, 390])
  }
  await size(page, 900); await blank(shell()); await settle(page); await page.focus('#right-button'); await page.keyboard.press('Enter'); await settle(page)
  const [start, end] = await span('right')
  expect('control, 900 px: the pane of the far side stands off its dock', [end < 830, start > 400], [true, true])

  // Ten buttons in a low window whose page may not scroll: the wheel reaches the last.
  const more = Array.from({ length: 8 }, (_, n) => button('extra', false, `b${n}`)).join('')
  await size(page, 1300, 500); await blank(shell({ buttons: more, css: 'html,body{overflow:hidden}' })); await settle(page)
  const box = await page.locator('.dock').first().boundingBox()
  await page.mouse.move(box.x + 20, box.y + 100); await page.mouse.wheel(0, 600); await page.waitForTimeout(500)
  expect('500 px high: the tenth button after the wheel', await seen(page, '#b7'), true)
  await size(page, 1300, 700); await blank(shell()); await settle(page)
  await page.focus('#left-button'); await page.keyboard.press('ArrowDown')
  expect('control: the ring of a dock button has room inside the dock', await page.evaluate(() => { const b = getComputedStyle(document.activeElement), d = getComputedStyle(document.querySelector('.dock')); return parseFloat(b.outlineOffset) + parseFloat(b.outlineWidth) <= parseFloat(d.paddingInlineStart) }), true)
  expect('control: a dock with room does not scroll', await page.evaluate(() => { const d = document.querySelector('.dock'); return [d.scrollHeight - d.clientHeight, d.scrollWidth - d.clientWidth] }), [0, 0])

  // Two panes at their widest squeeze no dock.
  await size(page, 1100, 600); await blank(shell()); await settle(page)
  const docks = () => page.$$eval('.dock', (all) => all.map((d) => Math.round(d.getBoundingClientRect().width)))
  const wide = await docks()
  for (const side of ['left', 'right']) { await page.focus(`insufferable-splitter[aria-controls=${side}]`); await page.keyboard.press('End') }
  await settle(page)
  expect('1100 px, End on both splitters: the docks as wide as before', await docks(), wide)

  // Two panes open on one side, the focus in one: narrow and back, both are in the row.
  const both = () => page.evaluate(() => ['left', 'extra'].map((id) => [document.getElementById(id).hidden, document.getElementById(`${id}-button`).getAttribute('aria-expanded')]))
  const two = async () => { await size(page, 1300); await blank(shell()); await settle(page); await page.click('#extra-button'); await settle(page); await page.focus('#name') }
  const open = [[false, 'true'], [false, 'true']]
  await two(); await size(page, 800); await size(page, 1300)
  expect('two panes on one side, narrow and wide: [hidden, expanded]', await both(), open)
  await two()
  for (const display of ['none', '']) { await page.evaluate((display) => { document.querySelector('insufferable-shell').style.display = display }, display); await settle(page) }
  expect('the same, the shell not displayed and back', await both(), open)
  await size(page, 1300); await blank(shell()); await settle(page); await size(page, 800); await page.click('#extra-button'); await settle(page); await size(page, 1300)
  expect('control: a pane closed before and opened over the others takes its side\'s place', await both(), [[true, 'false'], [false, 'true']])
})

await group('room', async ({ page, base, blank, expect }) => {
  const main = () => page.evaluate(() => Math.round(document.querySelector('main').getBoundingClientRect().width))
  // The one line of the document, on a page with a pane at each side.
  for (const [css, want] of [['', false], ['insufferable-shell{--ins-size-shell-narrow:74rem}', true]]) {
    const least = []
    for (const width of [900, 988, 1024, 1100, 1180, 1183, 1184, 1200, 1300]) { await size(page, width); await blank(shell({ css })); await settle(page); least.push(await main()) }
    expect(`${want ? 'with' : 'control, without'} the line: the main pane is never under 322 px [${least}]`, Math.min(...least) >= 322, want)
  }
  const least = []
  for (const width of [1013, 1100, 1200, 1210, 1212, 1300]) { await size(page, width); await page.goto(`${base}/dev/shell.html`); await settle(page); least.push(await main()) }
  expect(`dev/shell.html, the same [${least}]`, Math.min(...least) >= 322, true)
  expect('dev/shell.html: every name points at something', await page.evaluate(() => [...document.querySelectorAll('[aria-labelledby]')].flatMap((e) => e.getAttribute('aria-labelledby').split(' ')).filter((id) => !document.getElementById(id))), [])
})

await group('focus', async ({ page, blank, see, expect }) => {
  const errors = []; page.on('pageerror', (error) => errors.push(error.message))
  const open = async (options, width = 1300) => { await size(page, width); await blank(shell(options)); await settle(page) }
  await open(); await page.evaluate(() => { window.changes = 0; document.addEventListener('change', () => changes++) })
  await page.focus('#note'); await page.keyboard.type('two bru'); await size(page, 900); await page.keyboard.type('ised')
  expect('typing: the words, the panes', [await page.inputValue('#note'), await panes(page)], ['two bruised', { left: 'over', extra: 'closed', right: 'closed' }])
  expect('typing: no change on the half word', await page.evaluate(() => changes), 0)
  expect('typing: the buttons', await page.evaluate(() => ['left', 'extra', 'right'].map((id) => document.getElementById(`${id}-button`).getAttribute('aria-expanded'))), ['true', 'false', 'false'])
  await page.keyboard.press('Escape'); await settle(page)
  expect('Escape: focus and pane', [await where(page), (await panes(page)).left], ['left-button', 'closed'])
  await page.keyboard.press('Enter'); await settle(page)
  expect('Enter opens it again', (await panes(page)).left, 'over')
  await page.focus('#note'); await size(page, 1300)
  expect('wide again: focus and panes', [await where(page), (await panes(page)).left, (await panes(page)).extra], ['note', 'row', 'hidden'])

  await open(); await page.focus('#value'); await size(page, 390)
  expect('the far side, to a phone', [await where(page), (await panes(page)).right], ['value', 'over'])
  await open({ note: 'autofocus' }); await page.focus('#name'); await page.keyboard.type('Vr'); await size(page, 900); await page.keyboard.type('anja')
  expect('autofocus elsewhere in the pane: the letters', [await page.inputValue('#name'), await page.inputValue('#note')], ['Vranja', ''])
  await open(); await page.focus('insufferable-splitter[aria-controls=left]'); await size(page, 900)
  expect('on the splitter: its dock\'s button, the pane closed', [await where(page), (await panes(page)).left], ['left-button', 'closed'])
  await open({ inside: '<button type="button" id="more" commandfor="m" command="toggle-popover">More</button><insufferable-menu popover id="m"><button type="button">Rename</button><button type="button">Delete</button></insufferable-menu>' })
  await page.click('#more'); await settle(page); await size(page, 900)
  expect('a menu open in the pane: somewhere, the pane open', [await where(page) !== 'body', (await panes(page)).left], [true, 'over'])
  see('  where', await where(page))
  await open({ main: button('left', true, 'second') }); await page.focus('#value'); await size(page, 900); await page.focus('#find'); await size(page, 1300); await page.focus('#name'); await size(page, 900); await page.keyboard.press('Escape'); await settle(page)
  expect('a second button in the document: it says closed, and the dock has the focus', [await page.getAttribute('#second', 'aria-expanded'), await where(page)], ['false', 'left-button'])

  await open({ inside: '<button type="button" id="ask" commandfor="d" command="show-modal">Ask</button><dialog id="d" aria-label="Why?"><label>Reason <input id="reason"></label></dialog>' })
  await page.click('#ask'); await page.focus('#reason'); await page.keyboard.type('be'); await size(page, 900); await page.keyboard.type('cause')
  expect('a modal dialog inside the pane: seen, and the letters land', [await seen(page, '#reason'), await page.inputValue('#reason')], [true, 'because'])
  for (const n of [1, 2]) { await page.keyboard.press('Escape'); await settle(page); see(`  Escape ${n}: pane, dialog open`, [(await panes(page)).left, await page.evaluate(() => document.getElementById('d').open)]) }

  await open(); await page.focus('#find'); await size(page, 900)
  expect('control: focus in the document, every pane closed', [await where(page), await panes(page)], ['find', { left: 'closed', extra: 'closed', right: 'closed' }])
  await page.click('#left-button'); await settle(page); await page.focus('#name'); await page.mouse.click(700, 500); await settle(page)
  expect('control: a click outside closes it and the dock does not take the focus', [(await panes(page)).left, await where(page) === 'left-button'], ['closed', false])
  see('errors so far', errors.splice(0))
  await page.click('#left-button'); await settle(page); await page.focus('#name'); await page.keyboard.press('Escape'); await settle(page)
  see('opened by its button, then Escape: focus, and errors (the toolbar\'s, planned with it)', [await where(page), errors])
})

await group('splitter', async ({ page, blank, see, expect, engine }) => {
  await blank(shell({ inside: '<input type="range" id="range"><p>Words that a drag might select, several of them in a row.</p>' })); await settle(page)
  await page.evaluate(() => { window.heard = []; for (const t of ['input', 'change']) document.addEventListener(t, (e) => { if (heard.at(-1) !== t) heard.push(t) }) })
  const bar = 'insufferable-splitter[aria-controls=left]'
  const drag = async (...steps) => {
    const b = await page.locator(bar).boundingBox(), x = b.x + b.width / 2, y = b.y + 300
    await page.evaluate(() => { heard.length = 0 }); await page.mouse.move(x, y); await page.mouse.down()
    for (const step of steps) await page.mouse.move(x + step, y, { steps: 4 })
    await page.mouse.up(); await settle(page); return page.evaluate(() => heard)
  }
  expect('a press that does not move', await drag(), [])
  expect('out and back', await drag(40, 0), ['input'])
  expect('control: a drag', await drag(40), ['input', 'change'])
  await drag(120, 200)
  see('letters selected by a drag (only the test\'s WebKit selects any; not repaired)', await page.evaluate(() => getSelection().toString().length))
  await page.focus(bar)
  const value = () => page.evaluate((bar) => document.querySelector(bar).value, bar)
  for (const chord of ['Alt', 'Control', 'Meta']) {
    const before = await value()
    const taken = await page.evaluate(([bar, chord]) => { const e = new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true, altKey: chord === 'Alt', ctrlKey: chord === 'Control', metaKey: chord === 'Meta' }); document.querySelector(bar).dispatchEvent(e); return e.defaultPrevented }, [bar, chord])
    expect(`${chord} and Left is left alone`, [taken, await value() === before], [false, true])
  }
  const before = await value(); await page.keyboard.press('ArrowLeft')
  expect('control: Left alone moves it by 5', before - await value(), 5)
  // An app may watch `hidden` in the shell and give the splitters their values back in reply, as Tabularius does. Told of a write that changes nothing, it would never rest.
  const told = await page.evaluate(async () => {
    const bars = [...document.querySelectorAll('insufferable-splitter')], rest = () => new Promise((done) => setTimeout(done, 100))
    let times = 0; const watch = new MutationObserver(() => { if (++times > 99) return watch.disconnect(); for (const bar of bars) bar.value = bar.value })
    watch.observe(document.querySelector('insufferable-shell'), { subtree: true, attributeFilter: ['hidden'] })
    left.hidden = true; await rest(); const shut = [times, bars[0].hidden]
    times = 0; left.hidden = false; await rest(); watch.disconnect(); return [shut, [times, bars[0].hidden]]
  })
  expect('an app that watches `hidden` and writes the values back is told once', told, [[1, true], [1, false]])
  if (engine === 'chromium') {
    await page.emulateMedia({ forcedColors: 'active' }); await page.evaluate(() => document.activeElement.blur()); await page.mouse.move(1000, 300)
    const shot = async () => { const b = await page.locator(bar).boundingBox(); return (await page.screenshot({ clip: b })).toString('base64') }
    const rest = await shot()
    await page.focus('#find'); await page.keyboard.press('Shift+Tab'); see('focus by key', await where(page)); const held = await shot()
    await page.addStyleTag({ content: 'insufferable-splitter::before{display:none}insufferable-splitter{outline:none !important}' }); const bare = await shot()
    expect('forced colours: the grip is seen, and is not the same with the focus', [rest !== bare, held !== rest], [true, true])
  }
})

await group('pages', async ({ page, base, expect, engine }) => {
  const errors = []; page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(`${base}/dev/shell.html`); await settle(page)
  const value = () => page.evaluate(() => document.querySelector('insufferable-splitter[aria-controls=structure]').value)
  await page.evaluate(() => { const bar = document.querySelector('insufferable-splitter[aria-controls=structure]'); bar.addEventListener('input', () => { window.heard = structure.getBoundingClientRect().width }) })
  const before = await value(); await page.locator('[data-by="20"]').click({ timeout: 2000 }).catch(() => {}); await settle(page)
  expect('dev/shell.html: Wider moves the splitter, and the page hears it', [await value() - before, (await page.locator('ol.log').last().textContent()).includes('structure at')], [20, true])
  expect('and whoever hears it reads the new width', await page.evaluate(() => heard === structure.getBoundingClientRect().width && heard > 0), true)
  // The studio imports its sheets as modules, which the test's WebKit does not know.
  if (engine !== 'webkit') {
    await page.goto(`${base}/dev/studio.html`); await page.waitForTimeout(800)
    await page.getByRole('button', { name: 'Close Styles' }).click(); await settle(page)
    expect('dev/studio.html: Close Styles closes, and its dock has the focus', await page.evaluate(() => { const root = document.getElementById('studio').shadowRoot; return [root.getElementById('styles').hidden, root.activeElement?.getAttribute('aria-controls') ?? null] }), [true, 'styles'])
  }
  errors.length = 0
  await page.goto(`${base}/dev/properties.html`); await settle(page); await page.getByRole('button', { name: 'Take theirs' }).first().click(); await settle(page)
  expect('dev/properties.html: Take theirs beside other words', await page.evaluate(() => { const a = document.getElementById('amount'); return [a.value, a.getAttribute('aria-describedby'), !!document.getElementById('amount-conflict'), document.activeElement.id] }), ['131,04 €', 'amount-source', false, 'amount'])
  expect('dev/properties.html: no error after it', errors, [])
})

const list = (...names) => `<ul>${names.map((name) => name.startsWith('<') ? name : `<li id="${name.replace(' ', '-')}"><span>${name}</span></li>`).join('')}</ul>`
const tree = (rows) => `<div style="block-size:120vh"></div><button id="before">before</button><insufferable-tree id="t" aria-label="Parts">${rows}</insufferable-tree><button id="after">after</button><div style="block-size:200vh"></div>${scripts('tree')}`
const listen = (page) => page.evaluate(() => { window.sent = []; document.addEventListener('command', (e) => sent.push(`${e.command} ${e.source.id}`), true) })

await group('keys', async ({ page, blank, expect }) => {
  const open = async (rows, first) => { await blank(tree(rows)); await settle(page); await listen(page); await page.focus(`#${first}`); await page.evaluate(() => scrollTo(0, 700)) }
  const now = async () => { await page.waitForTimeout(350); return page.evaluate(() => [sent.join(), document.activeElement.id, scrollY - 700]) }
  const parts = list('Fruit', 'Quince jelly', 'Quince paste', 'Sugar')
  await open(parts, 'Fruit'); await page.keyboard.press('Space'); expect('Space alone chooses, and the page stays', await now(), ['--select Fruit', 'Fruit', 0])
  await open(parts, 'Fruit'); await page.keyboard.type('quince p'); expect('"quince p" goes to the paste and chooses nothing', await now(), ['', 'Quince-paste', 0])
  await open(parts, 'Fruit'); await page.keyboard.type('quinse p'); expect('a slip of the finger chooses nothing', (await now())[0], '')
  await open(parts, 'Fruit'); await page.keyboard.type('q'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Space'); expect('an arrow ends the search', (await now())[0], '--select Quince-paste')
  await open(parts, 'Sugar'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowRight'); expect('Down on the last row, Right on an end node: the page stays', await now(), ['', 'Sugar', 0])
  await open(parts, 'Fruit'); for (let i = 0; i < 6; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); expect('a held Enter chooses once', (await now())[0], '--select Fruit')
  await open(parts, 'Fruit'); await page.keyboard.press('Shift+S'); expect('control: Shift and a letter still search', (await now())[1], 'Sugar')
  await open(parts, 'Fruit'); expect('Alt, Control, Command with an arrow, and a key already taken', await page.evaluate(() => ['altKey', 'ctrlKey', 'metaKey', 'taken'].map((how) => {
    const e = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true, [how]: true })
    if (how === 'taken') addEventListener('keydown', (e) => e.preventDefault(), { capture: true, once: true })
    document.activeElement.dispatchEvent(e); return document.activeElement.id })), ['Fruit', 'Fruit', 'Fruit', 'Fruit'])

  await open(parts, 'Fruit'); await page.keyboard.type('qz'); await page.keyboard.press('Space'); expect('a letter that matches, one that does not, Space: the page stays', (await now())[2], 0)
  await open(list('Fruit', 'Quince jelly', '<li id="Quince-paste"><span>Quince\n    paste</span></li>'), 'Fruit'); await page.keyboard.type('quince pa'); expect('a name that wraps in the source is found by "quince pa"', (await now())[1], 'Quince-paste')

  const boxed = list(`<li id="Jars" aria-expanded="true"><span><input type="checkbox" id="box" aria-label="Show jars"> <span id="word">Jars</span></span>${list('Lids')}</li>`, 'Sugar')
  for (const how of ['Space', 'click']) {
    await open(boxed, 'box'); how === 'click' ? await page.click('#box') : await page.keyboard.press('Space')
    expect(`a box in a row, ${how}: ticked, open, nothing sent`, [await page.isChecked('#box'), await page.getAttribute('#Jars', 'aria-expanded'), (await now())[0]], [true, 'true', ''])
  }
  await open(boxed, 'Sugar'); await page.click('#word'); expect('control: a click on the words chooses', (await now())[0], '--select Jars')
})

await group('rows', async ({ page, blank, expect, engine }) => {
  const open = async (rows) => { await blank(tree(rows)); await settle(page) }
  const names = async () => {
    if (engine !== 'chromium') return (await page.locator('#t').ariaSnapshot()).match(/treeitem "[^"]*"/g).map((line) => line.slice(10, -1))
    const cdp = await page.context().newCDPSession(page); const { nodes } = await cdp.send('Accessibility.getFullAXTree'); await cdp.detach()
    return nodes.filter((n) => !n.ignored && n.role?.value === 'treeitem').map((n) => n.name?.value)
  }
  // Chromium gives the rows level by level, so the names are compared in the order of the alphabet.
  const add = async (at, name) => { await page.evaluate(([at, name]) => document.querySelector(at).insertAdjacentHTML('afterbegin', `<li id="${name}"><span>${name}</span></li>`), [at, name]); await settle(page) }
  const nested = list('Ada', `<li id="Bruno" aria-expanded="true"><span>Bruno</span><ul></ul></li>`, 'Carla')
  await open(nested); await add('#Bruno > ul', 'Dario'); expect('a folder filled as it opens', (await names()).sort(), ['Ada', 'Bruno', 'Carla', 'Dario'])
  await add('#t > ul', 'Elena'); expect('a row put first', (await names()).sort(), ['Ada', 'Bruno', 'Carla', 'Dario', 'Elena'])
  await page.evaluate(() => { const kept = document.querySelector('#t > ul').innerHTML; document.querySelector('#t > ul').innerHTML = kept }); await add('#t > ul', 'Franca')
  expect('rows put back from their own markup, then one more: no id twice', await page.evaluate(() => { const ids = [...document.querySelectorAll('#t [id]')].map((e) => e.id); return ids.length - new Set(ids).size }), 0)
  await open(list('<li id="own"><span id="mine">Own</span></li>')); expect('control: an id the page wrote stays', await page.getAttribute('#own', 'aria-labelledby'), 'mine')

  await open(list(...Array.from({ length: 1000 }, (_, i) => `n${i}`)))
  await page.evaluate(() => document.querySelector('#t > ul').insertAdjacentHTML('afterbegin', Array.from({ length: 1000 }, (_, i) => `<li><span>m${i}</span></li>`).join(''))); await settle(page)
  expect('1000 rows put before 1000: ids, and different ones', await page.evaluate(() => { const ids = [...document.querySelectorAll('#t span')].map((e) => e.id).filter(Boolean); return [ids.length, new Set(ids).size] }), [2000, 2000])

  await open(list('<li id="Jars"><span><input type="checkbox" id="box" aria-label="Show jars"> Jars</span></li>', 'Sugar')); await listen(page); await page.focus('#Sugar'); await page.click('#box')
  const held = await where(page); await page.keyboard.press('Space'); await settle(page)
  expect('a click on a box leaves it the focus, and Space then unticks it and chooses nothing', [held, await page.isChecked('#box'), await page.evaluate(() => sent.join())], ['box', false, ''])
  await open(list('<li id="Jars"><span>Jars <button type="button" id="rename" onclick="field.focus()">Rename</button></span></li>', 'Sugar') + '<input id="field" aria-label="Name">'); await page.click('#rename')
  expect('a button in a row that gives the focus to a field: the field keeps it', await page.evaluate(() => document.activeElement.id), 'field')

  const flat = list('Ada', 'Bruno', 'Carla')
  const press = async (key) => { await page.keyboard.press(key); await settle(page) }
  await open(flat); await page.focus('#Ada'); await page.evaluate(() => { document.getElementById('Bruno').hidden = true }); await settle(page); await press('ArrowDown')
  expect('an arrow passes a hidden row', await where(page), 'Carla')
  await open(flat); await page.focus('#Ada'); await page.evaluate(() => { document.getElementById('Ada').hidden = true }); await settle(page); await page.focus('#before'); await press('Tab')
  expect('the focused row hidden: Tab still enters', await where(page), 'Bruno')
  await open(`<div>${flat}</div>`.slice(5, -6)); await page.evaluate(() => { t.hidden = true }); await settle(page); await page.evaluate(() => { t.hidden = false }); await settle(page); await page.focus('#before'); await press('Tab')
  expect('control: a whole tree hidden and shown keeps its stop', await where(page), 'Ada')
})

await group('properties', async ({ page, blank, see, expect, engine }) => {
  const icon = '<insufferable-icon name="restore"></insufferable-icon>'
  const reset = `<button type="button" class="plain" aria-label="Reset">${icon}</button>`
  const mark = (id, on = '') => `<input type="checkbox" id="${id}" aria-label="Declare ${id}" ${on}>`
  const unit = '<select class="unit" aria-label="Unit"><option>pt</option></select>'
  const words = '<p class="source"><small>unticked: 700 from <code>.name</code></small></p>'
  const row = (parts) => `<div class="property">${parts}</div>`
  const page1 = (dir, css = '') => `<style>${css}</style><div dir="${dir}" style="inline-size:292px"><fieldset class="properties"><legend>Type</legend>
    ${row(`${mark('full', 'checked')}<label id="n1" for="v1">font-size</label><input id="v1" value="11">${unit}${reset}`)}
    ${row(`${mark('clear')}<label id="n2" for="v2">font-weight</label><select id="v2"><option>700</option></select>${reset}${words}`)}
    ${row(`${mark('bare')}<label id="n3" for="v3">color</label><input id="v3" value="black">${words}`)}
    ${row(`<label id="n4" for="v4">width</label><input id="v4" value="120"><small id="small">mm</small>`)}
    ${row('<label id="n5" for="v5">Page</label><output id="v5">1 of 3</output>')}
    ${row('<label for="v6">gap</label><input id="v6" value="4"><span>of the app</span>')}</fieldset></div>`
  const box = (id) => page.evaluate((id) => { const e = document.getElementById(id) ?? document.querySelector(id), r = e.getBoundingClientRect(), f = document.querySelector('fieldset').getBoundingClientRect(), rtl = getComputedStyle(e).direction === 'rtl'; return { start: Math.round(rtl ? f.right - r.right : r.left - f.left), top: Math.round(r.top), bottom: Math.round(r.bottom), width: Math.round(r.width) } }, id)
  for (const dir of ['ltr', 'rtl']) {
    await blank(page1(dir)); await page.evaluate(() => document.fonts.ready)
    const [n1, n4, n5, v1, v2, v3, v4, v5, small] = [await box('n1'), await box('n4'), await box('n5'), await box('v1'), await box('v2'), await box('v3'), await box('v4'), await box('v5'), await box('small')]
    expect(`${dir}: names without a mark stand under the others`, [n4.start - n1.start, n5.start - n1.start], [0, 0])
    expect(`${dir}: their values stand under the others`, [v4.start - v1.start, v5.start - v1.start], [0, 0])
    const at = await page.evaluate(() => [...document.querySelectorAll('.source')].map((e) => Math.round(e.getBoundingClientRect().top)))
    expect(`${dir}: the words are below their value, with a reset and without`, [at[0] >= v2.bottom, at[1] >= v3.bottom], [true, true])
    expect(`${dir}: control: a unit in a small stays beside its value`, small.top < v4.bottom, true)
    const ends = await page.evaluate(() => [1, 2, 3, 4, 5, 6].map((n) => getComputedStyle(document.getElementById(`v${n}`)).gridColumnEnd))
    expect(`${dir}: a value with no unit ends before the reset's column, one with a unit does not`, ends, ['auto', '-2', '-2', 'auto', '-2', 'auto'])
    expect(`${dir}: "1 of 3" is on one line`, await page.$eval('#v5', (e) => e.getClientRects().length === 1 && e.getBoundingClientRect().height < 1.5 * parseFloat(getComputedStyle(e).lineHeight)), true)
    see(`${dir}: widths of the five values`, [v1, v2, v3, v4, v5].map((v) => v.width))
  }
  // A long name, one word, runs over in the kit: the document's rules for names on their own line hold it.
  const over = () => page.evaluate(async () => { await document.fonts.ready; const f = document.querySelector('fieldset'); return Math.max(0, Math.round(f.getBoundingClientRect().width - f.parentElement.getBoundingClientRect().width), f.scrollWidth - f.clientWidth) })
  await blank(`${page1('ltr').replace('>font-size<', '>LoadBearingThermalTransmittance<').replace('292px', '254px')}<style>fieldset.properties > div.property > label { grid-column: 2 / -1; overflow-wrap: anywhere; } fieldset.properties > div.property > label + * { grid-column-start: 3; }</style>`)
  expect('254 px, a long name of one word, on its own line: how far the rows run over', await over(), 0)
  if (engine !== 'webkit') {
    await blank(page1('ltr')); await page.emulateMedia({ forcedColors: 'active' }); await page.evaluate(() => document.fonts.ready)
    const shot = async (id) => (await page.locator(`#${id}`).screenshot()).toString('base64')
    const clear = await shot('clear'); await page.evaluate(() => { document.getElementById('clear').checked = true }); const ticked = await shot('clear')
    expect('forced colours: a ticked mark is not a clear one', ticked !== clear, true)
  }
})
