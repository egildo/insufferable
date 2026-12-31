// recipes/what-else.html as the recipe gives it: the menu at the pointer reusing the row's own menu, the return of the focus,
// the refusal, and the popover of links that closes itself. The controls take the page's own lines away and must come out the other way.
// The trial's probes ran on the page before these lines were added. Run: node specs/006-next-key/probes/recipe-what-else-lead.mjs
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const path = '/specs/006-next-key/recipes/what-else.html'
const source = readFileSync(new URL('../recipes/what-else.html', import.meta.url), 'utf8')
const without = (...parts) => parts.reduce((text, part) => { if (!text.includes(part)) throw new Error(`the page no longer holds ${part}`); return text.replace(part, '') }, source)
const load = async (page, base, body) => {
  await page.unrouteAll()
  if (body) await page.route(`**${path}`, (route) => route.fulfill({ contentType: 'text/html', body }))
  await page.goto(`${base}${path}`)
  await page.waitForFunction(() => customElements.get('insufferable-menu') && customElements.get('insufferable-combobox'))
}
const wait = (page) => page.waitForTimeout(200)
const now = (page) => page.evaluate(() => {
  const at = document.activeElement
  return { open: [...document.querySelectorAll('[popover]:popover-open, dialog[open]')].map((el) => el.id).join(), focus: at === document.body ? 'body' : (at.getAttribute('aria-label') || at.textContent).trim().replace(/\s+/g, ' ') }
})
const said = (page) => page.textContent('#said')
const cell = (page, name) => page.locator(`[data-order="${name}"] td`).first()
const right = async (page, target, hold = 250) => {
  const r = await target.boundingBox(), at = { x: Math.round(r.x + 12), y: Math.round(r.y + r.height / 2) }
  await page.mouse.move(at.x, at.y); await page.mouse.down({ button: 'right' }); await page.waitForTimeout(hold)
  const during = await now(page)
  await page.mouse.up({ button: 'right' }); await wait(page)
  return { at, during }
}
const button = "Actions for Bruno's order"

await probe('the menu at the pointer', async ({ page, base, see, expect, ax }) => {
  await load(page, base)
  const { at, during } = await right(page, cell(page, 'Bruno'))
  expect('while held, nothing open', during.open, '')
  expect('after release', await now(page), { open: 'm-bruno', focus: 'Duplicate' })
  const box = await page.locator('#m-bruno').boundingBox()
  expect('its corner is at the pointer', [Math.abs(box.x - at.x) < 2, Math.abs(box.y - at.y) < 2], [true, true])
  see('its name', (await ax('#m-bruno')).split('\n')[0])
  await page.keyboard.press('Escape'); await wait(page)
  expect('Escape', await now(page), { open: '', focus: button })
  await page.click('[commandfor="m-bruno"]'); await wait(page)
  const under = await page.evaluate(() => { const b = document.querySelector('[commandfor="m-bruno"]').getBoundingClientRect(), m = document.getElementById('m-bruno').getBoundingClientRect(); return Math.abs(m.left - b.left) < 2 || Math.abs(m.right - b.right) < 2 })
  expect('then by its button: under the button again', under, true)
  await page.keyboard.press('Escape'); await wait(page)

  await right(page, cell(page, 'Carla')); await right(page, cell(page, 'Ada'))
  expect('from one row to another', await now(page), { open: 'm-ada', focus: 'Duplicate' })
  await load(page, base); await right(page, cell(page, 'Bruno')); await page.click('#m-bruno [data-does="Duplicate"]'); await wait(page)
  expect('choosing', [await said(page), await now(page)], ["Duplicate: Bruno's order.", { open: '', focus: button }])

  for (const key of ['Shift+F10', 'ContextMenu']) {
    await load(page, base); await page.focus('[commandfor="m-bruno"]'); await page.keyboard.press(key); await wait(page)
    expect(key, await now(page), { open: 'm-bruno', focus: 'Duplicate' })
    await page.keyboard.press('Escape'); await wait(page)
    expect(`${key}, then Escape`, await now(page), { open: '', focus: button })
  }

  // Selected text keeps the browser's menu: the page must not cancel the event.
  await load(page, base)
  await page.evaluate(() => { addEventListener('contextmenu', (e) => { window.cancelled = e.defaultPrevented; e.preventDefault() }); getSelection().selectAllChildren(document.querySelector('[data-order="Bruno"] td')) })
  await right(page, cell(page, 'Bruno'))
  expect('on selected text: cancelled by the page, open', [await page.evaluate(() => cancelled), (await now(page)).open], [false, ''])
  await load(page, base); await page.evaluate(() => { addEventListener('contextmenu', (e) => { window.cancelled = e.defaultPrevented }) }); await right(page, cell(page, 'Bruno'))
  expect('control, no selection: cancelled', await page.evaluate(() => cancelled), true)

  // Simulated: a contextmenu with no pointer down, and one that arrives with a finger down and ends in pointercancel.
  const send = (types) => page.evaluate((types) => { const td = document.querySelector('[data-order="Bruno"] td'); for (const t of types) td.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, clientX: 60, clientY: 300, pointerType: 'touch' })) }, types)
  await load(page, base); await send(['contextmenu']); await wait(page)
  expect('simulated, nothing held', (await now(page)).open, 'm-bruno')
  await load(page, base); await send(['pointerdown', 'contextmenu']); await wait(page)
  expect('simulated, finger down', (await now(page)).open, '')
  await send(['pointercancel']); await wait(page)
  expect('simulated, then pointercancel', (await now(page)).open, 'm-bruno')

  await load(page, base, without("if (held) pending = open\n  else open()").replace("menu.style.cssText = `position-area: none; position-try-fallbacks: none; margin: 0; left: ${left}px; top: ${top}px`\n  }", "menu.style.cssText = `position-area: none; position-try-fallbacks: none; margin: 0; left: ${left + 30}px; top: ${top + 30}px`\n  }\n  open()"))
  await right(page, cell(page, 'Bruno'))
  expect('control: opened during the press, not under the pointer', (await now(page)).open, '')
}, { viewport: { width: 1000, height: 1200 } })

const dialogLine = "if (event.target.matches('dialog')) event.source?.focus()"
await probe('Delete, then Escape in the dialog', async ({ page, base, expect, engine }) => {
  const run = async (body, how) => {
    await load(page, base, body)
    if (how === 'pointer') { await page.click('[commandfor="m-bruno"]'); await wait(page); await page.click('#m-bruno [data-does="Delete"]') }
    else if (how === 'at the pointer') { await right(page, cell(page, 'Bruno')); await page.click('#m-bruno [data-does="Delete"]') }
    else { await page.focus('[commandfor="m-bruno"]'); await page.keyboard.press('ArrowUp'); await wait(page); await page.keyboard.press('Enter') }
    await wait(page)
    expect(`${how}: the question`, [(await now(page)).open, await page.textContent('#ask-title')], ['ask', "Delete Bruno's order?"])
    await page.keyboard.press('Escape'); await wait(page)
    return (await now(page)).focus
  }
  for (const how of ['keys', 'pointer', 'at the pointer']) expect(`as the recipe gives it, by ${how}`, await run(undefined, how), button)
  // The line for a dialog's source is for a button outside a menu: the search's.
  for (const [name, body, want] of [['as the recipe gives it', undefined, 'Find a command'], ['control: without the line', without(dialogLine), engine === 'webkit' ? 'body' : 'Find a command']]) {
    await load(page, base, body); await page.click('[commandfor="find"]'); await wait(page); await page.click('#find button.plain'); await wait(page)
    expect(`${name}: Find a command, then Close`, (await now(page)).focus, want)
  }
})

await probe('the unavailable item refuses', async ({ page, base, see, expect }) => {
  await load(page, base); await page.click('[commandfor="m-bruno"]'); await wait(page)
  await page.click('#m-bruno [aria-disabled]', { force: true }); await wait(page)
  expect('by pointer', [await said(page), await now(page)], ['', { open: 'm-bruno', focus: 'Send a reminder (no address)' }])
  await page.keyboard.press('Enter'); await wait(page)
  expect('then Enter', [await said(page), (await now(page)).open], ['', 'm-bruno'])
  await page.keyboard.press('ArrowDown'); see('then Down', (await now(page)).focus)
  await load(page, base); await page.focus('[commandfor="m-bruno"]'); await page.keyboard.press('Enter'); await wait(page)
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await wait(page)
  expect('the arrows reach it', (await now(page)).focus, 'Send a reminder (no address)')
  await page.keyboard.press('Enter'); await wait(page)
  expect('and Enter there runs nothing', [await said(page), (await now(page)).open], ['', 'm-bruno'])
  await load(page, base, without(' || event.defaultPrevented')); await page.click('[commandfor="m-bruno"]'); await wait(page)
  await page.click('#m-bruno [aria-disabled]', { force: true }); await wait(page)
  expect('control: the page does not ask defaultPrevented', await said(page), "Send a reminder: Bruno's order.")
  await load(page, base); await page.focus('[commandfor="m-bruno"]'); await page.keyboard.press('Enter'); await wait(page); await page.keyboard.press('p'); await wait(page)
  expect('P in the menu', [await said(page), await now(page)], ["Mark as paid: Bruno's order.", { open: '', focus: button }])
  see('colours: item, reason, ground', await page.evaluate(() => { const i = document.querySelector('#m-bruno [aria-disabled]'); return [getComputedStyle(i).color, getComputedStyle(i.querySelector('small')).color, getComputedStyle(i.parentElement).backgroundColor] }))
})

await probe('the popover of links closes itself', async ({ page, base, see, expect, engine }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const open = async (body) => { await load(page, base, body); await page.focus('[commandfor="pages"]'); await page.keyboard.press('Enter'); await wait(page) }
  await open(); const walk = []
  for (let i = 0; i < 4; i++) { await page.keyboard.press(tab); await wait(page); walk.push(await now(page)) }
  expect('Tab through', walk.map((s) => s.open), ['pages', 'pages', 'pages', ''])
  see('and the focus', walk.map((s) => s.focus))
  await open(); await page.click('#pages a[href="#storing"]'); await wait(page)
  expect('a link to a heading here: closed, address', [(await now(page)).open, new URL(page.url()).hash], ['', '#storing'])
  await page.keyboard.press(tab); await wait(page); see('the next Tab goes to', (await now(page)).focus)
  await load(page, base); await page.click('[commandfor="pages"]'); await wait(page); await page.keyboard.press('Escape'); await wait(page)
  expect('opened by a press, then Escape', await now(page), { open: '', focus: 'Kitchen pages' })
  await open(); await page.click('[commandfor="pages"]'); await wait(page); expect('its button closes it', (await now(page)).open, '')
  await open(); await page.keyboard.press(tab); await page.click('[commandfor="pages"]'); await wait(page); expect('its button closes it, from a link', (await now(page)).open, '')
  await open(without("document.addEventListener('focusin', (event) => { if (!event.target.closest('#pages, [commandfor=\"pages\"]')) pages.hidePopover() })"))
  for (let i = 0; i < 4; i++) await page.keyboard.press(tab)
  await wait(page); expect('control: without the line, after the walk', (await now(page)).open, 'pages')
})

await probe('at the pointer, near the corner of a small window', async ({ page, base, expect }) => {
  await load(page, base)
  await page.evaluate(() => document.querySelector('[data-order="Carla"]').scrollIntoView({ block: 'end' }))
  const r = await page.locator('[data-order="Carla"]').boundingBox()
  await page.mouse.move(r.x + r.width - 4, r.y + r.height - 4); await page.mouse.down({ button: 'right' }); await page.mouse.up({ button: 'right' }); await wait(page)
  const m = await page.locator('#m-carla').boundingBox()
  expect('whole inside the window', [m.x >= 0, m.y >= 0, m.x + m.width <= 390, m.y + m.height <= 700], [true, true, true, true])
}, { viewport: { width: 390, height: 700 } })

await probe('the search runs once', async ({ page, base, expect }) => {
  await load(page, base)
  await page.evaluate(() => { window.ran = 0; document.querySelector('[data-does="Print to PDF"]').addEventListener('click', () => ran++) })
  await page.click('[commandfor="find"]'); await wait(page); await page.keyboard.type('to pdf'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await wait(page)
  expect('times, and where the focus is', [await page.evaluate(() => ran), await now(page)], [1, { open: '', focus: 'Find a command' }])
})

// The markup of the recipe itself, copied out of recipes/what-else.md into one page.
await probe('the markup copied from the recipe', async ({ page, base, blank, expect }) => {
  const text = readFileSync(new URL('../recipes/what-else.md', import.meta.url), 'utf8')
  const blocks = [...text.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1].replaceAll('/node_modules/insufferable/', '/'))
  expect('blocks', blocks.length, 4)
  const load = async () => { await blank(blocks.join('\n'), { css: false }); await page.waitForFunction(() => customElements.get('insufferable-menu') && customElements.get('insufferable-combobox')); await wait(page) }
  for (const how of ['keys', 'pointer', 'at the pointer']) {
    await load()
    if (how === 'keys') { await page.focus('[commandfor="m-bruno"]'); await page.keyboard.press('ArrowUp'); await wait(page); await page.keyboard.press('Enter') }
    else { if (how === 'pointer') { await page.click('[commandfor="m-bruno"]'); await wait(page) } else await right(page, cell(page, 'Bruno')); await page.click('#m-bruno [data-does="Delete"]') }
    await wait(page)
    expect(`${how}: the question`, await page.textContent('#ask-title'), "Delete Bruno's order?")
    await page.keyboard.press('Escape'); await wait(page)
    expect(`${how}: Escape`, await now(page), { open: '', focus: button })
  }
  await load(); await page.click('[commandfor="m-ada"]'); await wait(page); await page.click('#m-ada [aria-disabled]', { force: true }); await wait(page)
  expect('refused', [await said(page), (await now(page)).open], ['', 'm-ada'])
  await page.keyboard.press('p'); await wait(page); expect('P', await said(page), "Mark as paid: Ada's order.")
  await page.focus('[commandfor="m-ada"]'); await page.keyboard.press('Shift+F10'); await wait(page); expect('Shift+F10', (await now(page)).open, 'm-ada')
  await load(); await page.click('[commandfor="m-ada"]'); await wait(page); await page.click('#m-ada [data-does="Delete"]'); await wait(page); await page.click('#ask [value=delete]'); await wait(page)
  expect('Delete accepted', await said(page), "Delete: Ada's order.")
  await load(); await page.click('[commandfor="ways"]'); await wait(page); await page.click('#ways [data-does="Print to PDF"]'); await wait(page)
  expect('the split button', await said(page), 'Print to PDF: the whole list.')
  await load(); await page.click('[commandfor="pages"]'); await wait(page); await page.click('#pages a[href="#storing"]'); await wait(page); expect('a link in the popover', (await now(page)).open, '')
  await load(); await page.click('[commandfor="find"]'); await wait(page); await page.keyboard.type('slips'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await wait(page)
  expect('the search', [await said(page), (await now(page)).open], ['Print packing slips: the whole list.', ''])
}, { viewport: { width: 1000, height: 1200 } })

// The search: a command typed in full must not run when the person only leaves the field. The control listens to every change.
// And a dialog of the app's own keeps its style; the control takes it from every dialog.
await probe('typed in full, then left; a dialog with a style', async ({ page, blank, engine, expect }) => {
  const text = readFileSync(new URL('../recipes/what-else.md', import.meta.url), 'utf8')
  const recipe = [...text.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1].replaceAll('/node_modules/insufferable/', '/')).join('\n')
  const change = (from, to) => { if (!recipe.includes(from)) throw new Error(`the recipe no longer holds ${from}`); return recipe.replace(from, () => to) }
  const load = async (html) => { await blank(html, { css: false }); await page.waitForFunction(() => customElements.get('insufferable-menu') && customElements.get('insufferable-combobox')); await wait(page) }
  const bare = change('if (!event.isTrusted) done()', 'done()')
  const leave = { Close: () => page.click('#find button.plain'), Tab: () => page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab') }
  for (const [name, html, want] of [['as the recipe gives it', recipe, ''], ['control, every change', bare, 'Print: the whole list.']]) for (const how of ['Close', 'Tab']) {
    await load(html); await page.click('[commandfor="find"]'); await wait(page); await page.keyboard.type('Print'); await leave[how](); await wait(page)
    expect(`${name}: Print, then ${how}`, await said(page), want)
  }
  await load(recipe); await page.evaluate(() => { window.ran = 0; document.querySelector('[data-does="Print"]').addEventListener('click', () => ran++) })
  await page.click('[commandfor="find"]'); await wait(page); await page.keyboard.type('Print'); await page.keyboard.press('Enter'); await wait(page)
  expect('Print, then Enter: times, said, focus', [await page.evaluate(() => ran), await said(page), await now(page)], [1, 'Print: the whole list.', { open: '', focus: 'Find a command' }])
  await page.click('[commandfor="find"]'); await wait(page); expect('opened again: empty', await page.inputValue('#wanted'), '')
  await page.keyboard.type('slips'); await page.getByRole('option', { name: 'Print packing slips' }).click(); await wait(page)
  expect('a suggestion pressed', [await said(page), (await now(page)).open], ['Print packing slips: the whole list.', ''])

  const mine = '<p><button type="button" id="open-mine" commandfor="mine" command="show-modal">Mine</button></p><dialog id="mine" style="width: 700px">Mine</dialog>'
  const all = change("if (event.target.matches('insufferable-menu')) event.target.removeAttribute('style')", "event.target.removeAttribute('style')")
  for (const [name, html, want] of [['as the recipe gives it', recipe, 'width: 700px'], ['control, every dialog', all, null]]) {
    await load(html + mine); await page.click('#open-mine'); await wait(page)
    expect(`${name}: the style of the app's own dialog`, await page.getAttribute('#mine', 'style'), want)
  }
  await load(recipe); await page.click('[commandfor="m-ada"]'); await wait(page); await page.click('#m-ada [data-does="Delete"]'); await wait(page)
  expect('the question is described by what is lost', await page.evaluate(() => document.getElementById(document.getElementById('ask').getAttribute('aria-describedby'))?.checkVisibility()), true)
}, { viewport: { width: 1000, height: 1200 } })

// The same markup, changed as an author would change it. Each case began as a break found by a stranger.
await probe('the copied markup, changed', async ({ page, blank, see, expect, engine }) => {
  const text = readFileSync(new URL('../recipes/what-else.md', import.meta.url), 'utf8')
  const recipe = [...text.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1].replaceAll('/node_modules/insufferable/', '/')).join('\n')
  const change = (from, to, html = recipe) => { if (!html.includes(from)) throw new Error(`the recipe no longer holds ${from}`); return html.replace(from, () => to) }
  let errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const load = async (html) => {
    errors = []
    await blank(html, { css: false }); await page.waitForFunction(() => customElements.get('insufferable-menu') && customElements.get('insufferable-combobox')); await wait(page)
    await page.evaluate(() => {
      addEventListener('contextmenu', (e) => { window.cancelled = e.defaultPrevented; e.preventDefault() })
      document.addEventListener('submit', (e) => { if (e.target.method === 'dialog') return; e.preventDefault(); window.sent = e.submitter?.textContent.trim() })
    })
  }
  const press = async (selector, key) => { await page.focus(selector); await page.keyboard.press(key); await wait(page) }
  const pointer = async (selector) => { await right(page, page.locator(selector).first()); return [await page.evaluate(() => window.cancelled), (await now(page)).open] }
  const ada = '[data-order="Ada"]', name = '<th scope="row">Ada</th>'

  const formed = change('</table>', '</table><button>Save</button></form>', change('<table aria-labelledby="orders">', '<form action="/orders"><table aria-labelledby="orders">', change(name, '<th scope="row">Ada <input aria-label="Note"></th>')))
  for (const [how, html] of [['in a form', formed], ['control: in a form, no type', formed.replaceAll('type="button" ', '')]]) {
    const typed = how === 'in a form'
    await load(html); await page.click('[commandfor="m-ada"]'); await wait(page); expect(`${how}: Actions opens`, (await now(page)).open, typed ? 'm-ada' : '')
    if (typed) { await page.click('#m-ada [data-does="Duplicate"]'); await wait(page); expect(`${how}: Duplicate, form sent by`, [await said(page), await page.evaluate(() => window.sent ?? null)], ["Duplicate: Ada's order.", null]) }
    await load(html); await press(`${ada} input`, 'Enter'); expect(`${how}: Enter in the field sends by`, await page.evaluate(() => window.sent ?? null), typed ? 'Save' : 'Duplicate')
  }
  await load(formed); await press(`${ada} input`, 'p'); expect('P in a field', [await said(page), await page.inputValue(`${ada} input`)], ['', 'p'])
  expect('right click in a field: cancelled, open', await pointer(`${ada} input`), [false, ''])
  await press(`${ada} input`, 'Shift+F10'); expect('Shift+F10 in a field', (await now(page)).open, '')

  const linked = change(name, '<th scope="row"><a href="#storing">Ada</a></th>')
  await load(linked); await press(`${ada} a`, 'p'); expect('P on a link', await said(page), '')
  await press(`${ada} a`, 'Shift+F10'); expect('Shift+F10 on a link', (await now(page)).open, '')
  expect('right click on a link', await pointer(`${ada} a`), [false, ''])

  const noted = change(name, '<th scope="row">Ada <button type="button" commandfor="note" command="toggle-popover">Note</button><div id="note" popover>Rings twice.</div></th>')
  await load(noted); expect('a note before Actions, right click', await pointer(`${ada} td`), [true, 'm-ada'])
  await load(noted); await press('[commandfor="m-ada"]', 'Shift+F10'); expect('a note before Actions, Shift+F10', (await now(page)).open, 'm-ada')
  await load(noted); await press('[commandfor="note"]', 'p'); expect('P on the note button', await said(page), '')

  const table = recipe.match(/<table aria-labelledby="orders">[\s\S]*?<\/table>/)[0]
  await load(change('<h2>Printing</h2>', table.replaceAll('m-ada', 'n-ada').replaceAll('m-bruno', 'n-bruno').replaceAll('data-order="', 'data-order="Next ') + '<h2>Printing</h2>'))
  await press('[commandfor="n-ada"]', 'p'); expect('a second table, P', await said(page), "Mark as paid: Next Ada's order.")
  expect('a second table, right click', await pointer('[data-order="Next Ada"] td'), [true, 'n-ada'])
  await load(change(table, table.replace(/<thead>.*<\/thead>/, '').replace(/<\/?(table|tbody)[^>]*>/g, (t) => t.startsWith('</t') ? (t === '</table>' ? '</ul>' : '') : t.startsWith('<table') ? '<ul>' : '').replaceAll('<tr ', '<li ').replaceAll('</tr>', '</li>').replaceAll('<th scope="row">', '<b>').replaceAll('</th>', '</b>').replaceAll('<td>', '<span>').replaceAll('</td>', '</span>')))
  expect('a list for a table, right click', await pointer(`li${ada} span`), [true, 'm-ada'])
  await page.keyboard.press('p'); await wait(page); expect('a list for a table, P', await said(page), "Mark as paid: Ada's order.")

  await load(change('<tr data-order="Ada">', '<tr data-order="Zoe"><th scope="row">Zoe</th><td>1 kg</td><td>Collected</td></tr><tr data-order="Ada">'))
  expect('a row with no commands, right click', [await pointer('[data-order="Zoe"] td'), errors], [[false, ''], []])
  await load(change('<button type="button" data-does="Mark as paid">Mark as paid <kbd>P</kbd></button>', '')); await press('[commandfor="m-ada"]', 'p')
  expect('a paid row, P', [await said(page), errors], ['', []])

  await load(change('<option value="Print">', '<option value="Delete"><option value="Print">')); await page.click('[commandfor="find"]'); await wait(page)
  await page.keyboard.type('Delete'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await wait(page)
  expect('Delete in the search asks about nobody', [(await now(page)).open, await page.textContent('#ask-title')], ['find', 'Delete this order?'])

  // Where the recipe says it ends.
  await load(recipe); await page.evaluate(() => { const row = document.querySelector('[data-order="Ada"]'), copy = row.cloneNode(true); copy.dataset.order = 'Copy'; row.after(copy) }); await wait(page)
  await page.click('[data-order="Copy"] [commandfor="m-ada"]'); await wait(page); await page.keyboard.press('Enter'); await wait(page)
  expect('the end: a row copied with its id acts on the original', await said(page), "Duplicate: Ada's order.")
  await load(recipe.replace(/<script type="module">[\s\S]*?<\/script>/g, '')); await page.click('[commandfor="m-ada"]'); await wait(page); await page.click('#m-ada [data-does="Delete"]'); await wait(page)
  expect('the end: before the app script, Delete asks', (await now(page)).open, 'ask')
  await page.setViewportSize({ width: 390, height: 700 })
  const long = change('(no address)', '(no email address or phone number on file, ask at pickup)')
  await load(long); await page.click('[commandfor="m-ada"]'); await wait(page)
  const r = await page.evaluate(() => { const m = document.getElementById('m-ada').getBoundingClientRect(), s = document.querySelector('#m-ada small').getBoundingClientRect(); return [Math.round(m.left), Math.round(m.right), Math.round(s.right)] })
  see('long reason: menu left, right, reason right', r)
  expect('a long reason wraps, inside the window', [r[0] >= 0, r[1] <= 390, r[2] <= 390], [true, true, true])
}, { viewport: { width: 1000, height: 1200 } })
