// The specimen recipes/read-work-or-write.html in the three engines, part by part, each with a control.
// WebKit skips links and buttons on plain Tab, so Alt+Tab stands for Tab there.
// SHOT=/some/file.png takes one full-page picture in Chromium.
import { probe } from './browser.mjs'

const specimen = '/specs/006-next-key/recipes/read-work-or-write.html'
const settle = (page) => page.waitForTimeout(150)
const loadTable = async (page) => { await page.addScriptTag({ url: '/dist/components/table.js', type: 'module' }); await page.waitForFunction(() => customElements.get('insufferable-table')); await settle(page) }
const open = async (page, base) => { await page.goto(base + specimen); await page.waitForFunction(() => customElements.get('insufferable-table')); await settle(page) }
const keys = (engine) => ({ tab: engine === 'webkit' ? 'Alt+Tab' : 'Tab', back: engine === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab' })
const at = (page) => page.evaluate(() => {
  const e = document.activeElement
  return e === document.body ? 'body' : e.getAttribute('aria-label') ?? e.getAttribute('name') ?? (e.textContent.trim() || e.tagName)
})
// Every Tab stop from the top of the page, by the section it is in.
const stops = async (page, engine) => {
  await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); const h = document.querySelector('h1'); h.tabIndex = -1; h.focus() })
  const count = {}, seen = []
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press(keys(engine).tab)
    const where = await page.evaluate(() => { const e = document.activeElement; if (e.dataset.seen) return null; e.dataset.seen = 1; return e.closest('section')?.id ?? null })
    if (!where) break
    count[where] = (count[where] ?? 0) + 1
  }
  await page.evaluate(() => { for (const e of document.querySelectorAll('[data-seen]')) delete e.dataset.seen })
  return count
}
const firstColumn = (page, table) => page.$$eval(`${table} tr`, (all) => all.slice(1).map((r) => r.cells[0].textContent))

await probe('trial, script on', async ({ page, base, engine, see, expect, ax, blank }) => {
  const { tab, back } = keys(engine)
  const press = async (...k) => { for (const each of k) await page.keyboard.press(each) }
  await open(page, base)
  if (process.env.SHOT && engine === 'chromium') await page.screenshot({ path: process.env.SHOT, fullPage: true })

  console.log(' -- 1 read')
  const count = await stops(page, engine)
  see('Tab stops by part', count)
  expect('1: Tab stops in the read table', count.read ?? 0, 0)
  const tree = await ax('#read table')
  see('tree', tree)
  expect('1: caption names the table, row headers are rowheader', [tree.startsWith('- table "Quinces in store this morning"'), (tree.match(/rowheader "/g) ?? []).length], [true, 5])

  console.log(' -- 2 sort')
  const kg = page.locator('#order thead button', { hasText: 'Kilograms' })
  await kg.click(); expect('2: up', await firstColumn(page, '#order'), ['Bereczki', 'Portugal', 'Vranja', 'Champion', 'Total'])
  await kg.click(); expect('2: down', await firstColumn(page, '#order'), ['Champion', 'Vranja', 'Portugal', 'Bereczki', 'Total'])

  await page.click('#add'); expect('2: after an addition no heading claims an order', [await page.$$eval('#order thead th', (all) => all.map((h) => h.ariaSort)), (await firstColumn(page, '#order')).slice(-2)], [['none', 'none'], ['Smyrna', 'Total']])

  console.log(' -- 3 work')
  expect('3: one Tab stop for the table, one for Print the ticked', count.work, 2)
  await page.locator('#work [tabindex="0"]').focus()
  await press('ArrowDown'); expect('3: Down', await at(page), 'Print order 41')
  await press('Space'); expect('3: Space ticks', await page.isChecked('[aria-label="Print order 41"]'), true)
  await press('ArrowDown'); expect('3: Down', await at(page), 'Print order 42')
  await press('ArrowRight'); expect('3: Right', await at(page), 'Order 42')
  await press('Enter'); expect('3: Enter opens', [new URL(page.url()).hash, await at(page)], ['#order-42', 'Order 42'])
  await press('End'); expect('3: End', await at(page), 'Finish order 42')
  await press('Enter'); await settle(page)
  expect('3: finished, focus on the row that took its place', [await at(page), await page.locator('#work tbody tr').count()], ['Finish order 43', 3])
  console.log('    control: no grid')
  await open(page, base)
  await page.evaluate(() => document.querySelector('[grid]').removeAttribute('grid')); await settle(page)
  expect('3 control: a stop for every control', (await stops(page, engine)).work, 13)
  await page.locator('[aria-label="Print order 41"]').focus(); await press('ArrowDown')
  expect('3 control: Down does not move', await at(page), 'Print order 41')
  await page.locator('[aria-label="Finish order 42"]').focus(); await press('Enter'); await settle(page)
  expect('3 control: finishing drops the focus', await at(page), 'body')

  console.log(' -- 4 write')
  await open(page, base)
  see('tree', await ax('#write table'))
  const names = []
  for (const name of ['Vranja Kilograms', 'Champion Kilograms', 'Portugal Kilograms', 'Bereczki Kilograms']) names.push(await page.getByRole('textbox', { name, exact: true }).count())
  expect('4: each field is named by row and column', names, [1, 1, 1, 1])
  const saved = () => page.$eval('#write output', (o) => o.value)
  await page.locator('[name=vranja]').focus(); await press(tab, back)
  let pressed = 0
  for (const k of [...'9.5', tab, ...'11', tab, ...'3', 'Enter']) { await press(k); pressed++ }
  see('keys to correct three weights and save, from the first field', pressed)
  expect('4: saved', await saved(), 'Saved: vranja=9.5&champion=11&portugal=3&bereczki=2')
  await page.fill('[name=champion]', '')
  await page.$eval('#write output', (o) => { o.value = '' })
  await page.locator('[name=champion]').focus(); await press('Enter'); await settle(page)
  expect('4: empty weight refused, focus held', [await saved(), await at(page)], ['', 'champion'])
  await page.locator('[name=portugal]').focus(); await press('Enter'); await settle(page)
  expect('4: refused from another field, focus goes to the empty one', [await saved(), await at(page)], ['', 'champion'])
  await press('7', 'Enter')
  expect('4: Enter in the second field saves the whole table', await saved(), 'Saved: vranja=9.5&champion=7&portugal=3&bereczki=2')
  await page.locator('[name=champion]').focus(); await press('ArrowDown')
  expect('4: Down in a text field leaves the figure and the focus', [await page.inputValue('[name=champion]'), await at(page)], ['7', 'champion'])
  await page.evaluate(() => { document.querySelector('[name=champion]').type = 'number' }); await press('ArrowDown')
  expect('4 control: in a number field Down changes it', await page.inputValue('[name=champion]'), '6')

  console.log(' -- 5 order')
  const list = () => page.$$eval('#first li', (all) => all.map((li) => li.textContent.trim().slice(6, 8)).join(' '))
  const says = () => page.$eval('#first output', (o) => o.value)
  const climbs = ['41 42 44 43', '41 44 42 43', '44 41 42 43', '44 41 42 43']
  const up = page.locator('#first button', { hasText: 'Move up' })
  await up.focus(); await press('Enter'); expect('5: nothing chosen, refused by the browser', [await list(), await says()], ['41 42 43 44', ''])
  for (const how of ['keyboard', 'mouse at one point']) {
    await open(page, base)
    await page.check('#first [value="44"]')
    const box = await up.boundingBox(), got = []
    if (how === 'keyboard') await up.focus(); else await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    for (let i = 0; i < 4; i++) {
      if (how === 'keyboard') await press('Enter'); else { await page.mouse.down(); await page.mouse.up() }
      await settle(page); got.push(await list())
    }
    expect(`5: ${how}, four presses`, got, climbs)
    expect(`5: ${how}, what it says, still chosen`, [await says(), await page.isChecked('#first [value="44"]')], ['Order 44 is 1 of 4.', true])
    if (how === 'keyboard') expect('5: the focus stays on Move up', await page.evaluate(() => document.activeElement.value), 'up')
  }

  console.log(' -- controls on pages of their own')
  const sortable = '<thead><tr><th aria-sort="none"><button>Variety</button></th><th aria-sort="none"><button>Kilograms</button></th></tr></thead>'
  await blank(`<insufferable-table><table>${sortable}<tbody><tr><td>Vranja</td><td>9</td></tr><tr><td>Champion</td><td>12</td></tr><tr><td>Total</td><td>21</td></tr></tbody></table></insufferable-table>`)
  await loadTable(page)
  await page.locator('button', { hasText: 'Variety' }).click()
  expect('2 control: a total in the tbody moves among the others', await firstColumn(page, 'body'), ['Champion', 'Total', 'Vranja'])

  const list5 = '<ol id="l">' + [41, 42, 43, 44].map((n) => `<li>Order ${n} <button type="button" aria-label="Move up order ${n}">Move up</button></li>`).join('') + '</ol>'
  await blank(list5)
  await page.evaluate(() => l.addEventListener('click', ({ target }) => { const row = target.closest('li'); row.previousElementSibling?.before(row) }))
  await page.locator('[aria-label="Move up order 44"]').focus()
  const lost = []
  for (let i = 0; i < 3; i++) { await press('Enter'); await settle(page); lost.push(await at(page)) }
  see('5 control, focus after each press when the pressed row moves', lost)
  see('5 control, order', await page.$$eval('li', (all) => all.map((li) => li.textContent.slice(6, 8)).join(' ')))

  console.log(' -- the trap: which button Enter presses in a field')
  const form = (head, rowButton) => `<form id="f"><insufferable-table><table><thead><tr>${head}</tr></thead><tbody><tr><th scope="row">Vranja</th><td><input id="i" name="kg" type="number" value="9">${rowButton}</td></tr></tbody></table></insufferable-table><button id="save">Save weights</button></form>`
  const enter = async () => {
    await page.evaluate(() => { window.got = []; window.clicked = []; f.addEventListener('submit', (e) => { e.preventDefault(); got.push(e.submitter?.textContent ?? 'none') }); f.addEventListener('click', (e) => clicked.push(e.target.textContent)) })
    await page.focus('#i'); await press('Enter'); await settle(page)
    return page.evaluate(() => ({ clicked, submitter: got }))
  }
  const plain = '<th>Variety</th><th>Kilograms</th>'
  await blank(form(plain, '<button>Remove</button>'))
  expect('row button without type', await enter(), { clicked: ['Remove'], submitter: ['Remove'] })
  await blank(form(plain, '<button type="button">Remove</button>'))
  expect('row button type=button (control)', await enter(), { clicked: ['Save weights'], submitter: ['Save weights'] })
  await blank(form(sortable, ''))
  expect('sort buttons without type, before table.js', await enter(), { clicked: ['Variety'], submitter: ['Variety'] })
  await blank(form(sortable, ''))
  await loadTable(page)
  see('sort buttons, after table.js, attributes', await page.$eval('thead button', (b) => [b.type, b.getAttribute('command'), b.hasAttribute('commandfor')]))
  // Firefox still takes the wired button for the form's default, and then does nothing with it: see recipe-read-work-or-write-trap.mjs.
  expect('sort buttons without type, after table.js', await enter(), engine === 'firefox' ? { clicked: ['Variety'], submitter: [] } : { clicked: ['Save weights'], submitter: ['Save weights'] })
})

await probe('trial, script off', async ({ page, base, engine, see, expect }) => {
  const press = async (...k) => { for (const each of k) await page.keyboard.press(each) }
  await page.goto(base + specimen)
  const html = () => page.$$eval('#order tbody', (all) => all.map((e) => e.textContent.replace(/\s+/g, ' ')).join('|'))
  const count = await stops(page, engine)
  see('Tab stops by part', count)
  expect('off: every control in part 3 is a stop', count.work, 13)
  const before = await html()
  await page.locator('#order thead button').last().click()
  expect('off: sort does nothing, and Add is not offered', [await html() === before, await page.locator('#add').isVisible()], [true, false])
  const sent = async (press) => { await press(); await page.waitForURL(/\?/); const got = new URL(page.url()).search; await page.goto(base + specimen); return got }
  expect('off: Finish sends', await sent(() => page.locator('[aria-label="Finish order 42"]').click()), '?finish=42')
  await page.check('#first [value="44"]')
  expect('off: Move up sends', await sent(() => page.locator('#first button').first().click()), '?order=44&move=up')
  await page.fill('[name=champion]', '')
  await page.locator('[name=vranja]').focus(); await press('Enter'); await settle(page)
  expect('off: empty weight still refused', [new URL(page.url()).search, await at(page)], ['', 'champion'])
  await press('7', 'Enter'); await page.waitForURL(/\?/)
  expect('off: the form is sent by the browser', new URL(page.url()).search, '?vranja=9&champion=7&portugal=4.5&bereczki=2')
}, { javaScriptEnabled: false })

await probe('trial, 390 px', async ({ page, base, see, expect }) => {
  await open(page, base)
  const wide = await page.evaluate(() => ({ window: document.documentElement.scrollWidth, over: [...document.querySelectorAll('main *')].filter((e) => e.getBoundingClientRect().right > 390).map((e) => e.tagName + ' in ' + e.closest('section')?.id).slice(0, 8), boxes: [...document.querySelectorAll('insufferable-table')].map((e) => [e.scrollWidth, e.clientWidth]) }))
  see('widths', wide)
  expect('the window does not scroll sideways', wide.window, 390)
  console.log('    control: a wide thing is seen')
  await page.evaluate(() => { document.querySelector('main').insertAdjacentHTML('beforeend', '<div style="width:500px">x</div>') })
  expect('control: the window scrolls', await page.evaluate(() => document.documentElement.scrollWidth > 390), true)
}, { viewport: { width: 390, height: 800 } })
