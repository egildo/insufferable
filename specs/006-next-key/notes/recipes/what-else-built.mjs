// A stranger's build of recipes/what-else.md, tried in three engines.
import { readFileSync } from 'node:fs'
import { probe } from '../../probes/browser.mjs'

const file = '/specs/006-next-key/notes/recipes/what-else-built.html'
const source = readFileSync(new URL('./what-else-built.html', import.meta.url), 'utf8')

await probe('what else: built from the recipe', async ({ page, base, engine, see, expect, ax }) => {
  let body = source
  await page.route('**/what-else-built.html', (route) => route.fulfill({ contentType: 'text/html', body }))
  const load = async (change) => {
    body = change ? change(source) : source
    await page.goto(base + file)
    await page.waitForFunction(() => customElements.get('insufferable-menu') && customElements.get('insufferable-combobox'))
  }
  const said = () => page.textContent('#said')
  const focus = () => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : (a.getAttribute('aria-label') || a.textContent.trim().replace(/\s+/g, ' ') || a.tagName) })
  const open = () => page.evaluate(() => [...document.querySelectorAll(':popover-open')].map((e) => e.id))
  const quiet = () => page.evaluate(() => { document.getElementById('said').textContent = '' })
  const ada = () => page.getByRole('button', { name: "Actions for Ada's order" })
  const bruno = () => page.getByRole('button', { name: "Actions for Bruno's order" })
  const key = async (k) => { await page.keyboard.press(k); await page.waitForTimeout(80) }
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'

  await load()
  // the keyboard table, menu column
  await ada().focus(); await key('Enter')
  expect('Enter opens, focus first', [await open(), await focus()], [['m-ada'], 'Duplicate'])
  see('button and menu in the tree', [await ax('[commandfor="m-ada"]'), await ax('#m-ada')])
  const walk = []
  for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp', 'Home', 'End']) { await key(k); walk.push(`${k}>${await focus()}`) }
  see('walk from Duplicate', walk)
  await key('Escape'); expect('Escape back', [await open(), await focus()], [[], "Actions for Ada's order"])
  await key('ArrowDown'); see('Down on button', await focus()); await key('Escape')
  await key('ArrowUp'); see('Up on button', await focus()); await key(tab)
  see('Tab inside: open, focus', [await open(), await focus()])
  await ada().focus(); await key('Space'); await key('Enter')
  expect('Enter on item', [await open(), await focus(), await said()], [[], "Actions for Ada's order", "Duplicate: Ada's order."])
  // delete
  await quiet(); await key('Enter'); await key('End'); await key('Enter')
  see('after Delete item: focus, title', [await focus(), await page.textContent('#ask-title')])
  await key('Escape'); expect('Delete then Escape', [await focus(), await said()], ["Actions for Ada's order", ''])
  // unavailable
  await ada().click(); await page.waitForTimeout(150); await page.getByText('(no address)').click({ force: true }); await page.waitForTimeout(80)
  expect('unavailable press', [await open(), await said()], [['m-ada'], ''])
  see('focus after unavailable press', await focus()); await key('Escape')
  // P
  await quiet(); await bruno().focus(); await key('p'); expect('P on the button', await said(), "Mark as paid: Bruno's order.")
  await quiet(); await ada().focus(); await key('Enter'); await key('p'); see('P inside the open menu', [await said(), await open(), await focus()])
  await quiet(); await page.getByRole('link', { name: 'storing notes' }).first().focus(); await key('p'); see('P on a link in the row', await said())
  await quiet(); await page.getByLabel('Note').first().focus(); await key('p'); see('P in the note field: said, value', [await said(), await page.getByLabel('Note').first().inputValue()])
  // split
  await quiet(); await page.getByRole('button', { name: 'More ways to print' }).click(); await page.waitForTimeout(150); see('split opens', [await open(), await focus()]); await key('Enter'); see('split item', await said())
  // search
  for (const how of ['keys', 'pointer', 'typed then Tab']) {
    await load()
    await page.evaluate(() => { window.runs = 0; document.addEventListener('click', (e) => { if (e.target.closest('button[data-does]')) window.runs++ }) })
    await page.getByRole('button', { name: 'Find a command' }).click()
    if (how === 'keys') { await page.keyboard.type('pack'); await key('ArrowDown'); await key('Enter') }
    else if (how === 'pointer') await page.getByRole('option', { name: 'Print packing slips' }).click().catch(async () => { await page.keyboard.type('pack'); await page.getByRole('option', { name: 'Print packing slips' }).click() })
    else { await page.keyboard.type('Print packing slips'); await key('Tab') }
    await page.waitForTimeout(150)
    see(`search by ${how}: runs, said, focus`, [await page.evaluate(() => window.runs), await said(), await focus()])
  }
  // links popover
  await load()
  const pages = page.getByRole('button', { name: 'Kitchen pages' })
  await pages.focus(); await key('Enter'); expect('links: opens, focus stays', [await open(), await focus()], [['pages'], 'Kitchen pages'])
  await key('ArrowDown'); see('links: Down on button', await focus())
  see('links: where it lies', await page.evaluate(() => { const b = document.querySelector('[commandfor="pages"]').getBoundingClientRect(), p = document.getElementById('pages').getBoundingClientRect(); return { button: [b.x, b.y], popover: [p.x, p.y, p.width, p.height].map(Math.round) } }))
  const stops = []
  for (let i = 0; i < 4; i++) { await key(tab); stops.push([await focus(), (await open()).length]) }
  see('links: Tab', stops)
  await pages.click(); await key('Escape'); see('links: pressed then Escape', await focus())
  await page.locator('summary').focus(); await key('Enter'); await key('Escape'); see('details after Escape is open', await page.evaluate(() => document.querySelector('details').open))
  // pointer
  await load()
  const box = await page.getByText('Ada', { exact: true }).boundingBox()
  await page.mouse.move(box.x + 3, box.y + 5); await page.mouse.down({ button: 'right' }); await page.waitForTimeout(120)
  see('right button held', await open())
  await page.mouse.up({ button: 'right' }); await page.waitForTimeout(150)
  see('right button released: open, focus', [await open(), await focus()])
  await key('Escape'); see('Escape after pointer', await focus())
  await page.getByLabel('Note').first().click({ button: 'right' }); await page.waitForTimeout(150)
  see('right click in the note field', await open()); await key('Escape')
  for (const k of ['Shift+F10', 'ContextMenu']) { await ada().focus(); await key(k); see(`${k} on the button`, [await open(), await focus()]); await key('Escape') }
  // 390 px
  await page.setViewportSize({ width: 390, height: 700 }); await ada().click(); await page.waitForTimeout(80)
  see('390: menu box, scroll width', [await page.evaluate(() => { const r = document.getElementById('m-ada').getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round) }), await page.evaluate(() => document.documentElement.scrollWidth)])
  if (engine === 'chromium') await page.screenshot({ path: process.env.SHOT })
  await page.setViewportSize({ width: 1000, height: 700 })

  // As the recipe prints it: no type on any button. This is also the case that must come out the other way.
  await load((s) => s.replaceAll(' type="button"', ''))
  await ada().click(); await page.waitForTimeout(80)
  see('no type: Actions in a form opens', await open())
  await page.evaluate(() => document.getElementById('m-ada').showPopover({ source: document.querySelector('[commandfor="m-ada"]') }))
  await page.locator('#m-ada [data-does="Duplicate"]').click(); await page.waitForTimeout(150)
  see('no type: Duplicate says', await said())
  await quiet(); await page.evaluate(() => document.getElementById('m-ada').showPopover())
  await page.locator('#m-ada [data-does="Delete"]').click(); await page.waitForTimeout(150)
  see('no type: Delete opens dialog, said', [await page.evaluate(() => document.getElementById('ask').open), await said()])

  // Without the focus of the source, the pointer road (the recipe says WebKit ends on the body)
  await load((s) => s.replace('event.source?.focus()', ''))
  await ada().click(); await page.waitForTimeout(80); await key('End'); await key('Enter'); await key('Escape')
  see('source line out: press, Delete, Escape', await focus())
}, { viewport: { width: 1000, height: 700 } })

await probe('what else: before any script', async ({ page, base, engine, see }) => {
  await page.goto(base + file)
  await page.getByRole('button', { name: "Actions for Ada's order" }).click()
  see('opens', await page.evaluate(() => document.getElementById('m-ada').matches(':popover-open')))
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab', stops = []
  for (let i = 0; i < 4; i++) { await page.keyboard.press(tab); stops.push(await page.evaluate(() => document.activeElement.textContent.trim().replace(/\s+/g, ' ').slice(0, 30))) }
  see('Tab', stops)
}, { javaScriptEnabled: false })

await probe('what else: the form and the browser menu', async ({ page, base, see, expect }) => {
  const source = readFileSync(new URL('./what-else-built.html', import.meta.url), 'utf8')
  let body
  await page.route('**/what-else-built.html', (route) => route.fulfill({ contentType: 'text/html', body }))
  for (const [which, html] of [['as built', source], ['no type on any button', source.replaceAll(' type="button"', '')]]) {
    body = html
    await page.goto(base + file)
    await page.waitForFunction(() => customElements.get('insufferable-menu'))
    await page.evaluate(() => { window.ran = []; document.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) window.ran.push(b.dataset.does ?? b.textContent) }, true) })
    await page.getByLabel('Note').first().focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(200)
    expect(`${which}: buttons Enter in Ada's note presses`, await page.evaluate(() => window.ran), which === 'as built' ? ['Save'] : ['Duplicate'])
  }
  body = source
  await page.goto(base + file)
  await page.waitForFunction(() => customElements.get('insufferable-menu'))
  await page.evaluate(() => addEventListener('contextmenu', (e) => { window.taken = e.defaultPrevented }))
  const name = page.getByText('Ada', { exact: true })
  for (const [what, at, select] of [['a link in a row', page.getByRole('link', { name: 'storing notes' }).first()], ['the note field', page.getByLabel('Note').first()], ['plain words', name], ['selected words', name, true]]) {
    if (select) await name.evaluate((el) => getSelection().selectAllChildren(el))
    await at.click({ button: 'right' }); await page.waitForTimeout(150)
    see(`right click on ${what}: taken from the browser`, await page.evaluate(() => window.taken)); await page.keyboard.press('Escape')
    await page.evaluate(() => getSelection().removeAllRanges())
  }
}, { viewport: { width: 1000, height: 700 } })
