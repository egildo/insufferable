// The choices that wait: what the kit does, and the other side tried on a served copy.
import { probe } from './browser.mjs'
import { serve, script, ready, keys, tabKey, state } from './element-table-grid-lib.mjs'

const open = async (page, blank, html) => { await blank(html); await script(page); await ready(page) }
const wrap = (head, rows, attr = ' grid') => `<button id="before">before</button><insufferable-table${attr}><table><caption>Orders</caption><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></insufferable-table><button id="after">after</button>`
const ten = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const acts = (n) => `<button aria-label="done${n}">Done</button> <button aria-label="print${n}">Print</button>`
const both = (attr) => wrap('<th>Order</th><th>Actions</th>', ten.map((n) => `<tr><th scope="row"><a href="#${n}">Order ${n}</a></th><td>${acts(n)}</td></tr>`).join(''), attr)
const apart = wrap('<th>Order</th><th>Done</th><th>Print</th>', ten.map((n) => `<tr><th scope="row"><a href="#${n}">Order ${n}</a></th><td><button aria-label="done${n}">Done</button></td><td><button aria-label="print${n}">Print</button></td></tr>`).join(''))
const stops = async (page, engine) => {
  await page.focus('#before'); let n = 0
  for (; n < 60; n++) { await keys(page, tabKey(engine)); if ((await state(page)).focus === 'after') break }
  return n
}
const log = (page) => page.evaluate(() => { window.got = []; addEventListener('click', (e) => { if (e.target.localName === 'button') got.push(e.target.ariaLabel) }) })

await probe('1: a cell with several controls', async ({ page, blank, engine, expect, see }) => {
  const tab = tabKey(engine)
  for (const [how, names, html, route, count] of [
    ['today, both in one cell', [], both(), ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight', tab, 'Enter', tab, tab, tab, 'Enter'], 21],
    ['Enter goes in, both in one cell', ['inside'], both(), ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'Enter', 'Enter', 'Escape', 'ArrowDown', 'Enter', tab, 'Enter'], 1],
    ['today, a column each', [], apart, ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'Enter', 'ArrowDown', 'ArrowRight', 'Enter'], 1],
  ]) {
    await serve(page, ...names); await open(page, blank, html)
    expect(`${how}: Tab stops of the table`, await stops(page, engine), count)
    await open(page, blank, html); await log(page)
    // From the first order's link: Done on order 4, then Print on order 5.
    await page.focus('a[href="#1"]'); await keys(page, ...route)
    expect(`${how}: ${route.length} keys`, await page.evaluate(() => got), ['done4', 'print5'])
  }

  await serve(page, 'inside')
  const cellWith = (inner) => wrap('<th>A</th><th>B</th>', `<tr><th scope="row">one</th><td id="c">${inner}</td></tr><tr><th scope="row">two</th><td>x</td></tr>`)
  const controls = () => page.$$eval('#c :is(input,select,button)', (all) => all.map((e) => e.getAttribute('tabindex')))
  const onCell = async (inner) => { await open(page, blank, cellWith(inner)); await page.focus('#c') }
  const where = async () => (await state(page)).focus
  for (const [what, inner] of [['a text field', '<input aria-label="f" value="ab">'], ['a search field', '<input type="search" aria-label="f" value="ab">']]) {
    for (const key of ['Enter', 'F2']) {
      await onCell(inner); await keys(page, key); const went = await where()
      await keys(page, 'ArrowDown'); const stayed = await where()
      await keys(page, 'Escape'); const back = await where()
      await keys(page, 'ArrowDown')
      expect(`${what}: ${key}, Down, Escape, Down`, [went, stayed, back === 'c', await where()], ['f', 'f', true, 'td:x'])
    }
  }
  await onCell('<input type="search" aria-label="f" value="ab">'); await keys(page, 'Enter', 'Escape')
  see('search field after Escape from inside, value', await page.$eval('input', (e) => e.value))
  await onCell('<input aria-label="f">'); expect('a text field alone: out of the Tab order until Enter', await controls(), ['-1'])
  await page.focus('#before'); await keys(page, tab, tab); see('  Tab, Tab from before the table', await where())

  await onCell('<button aria-label="a">a</button><button aria-label="b">b</button>')
  await page.click('[aria-label=b]'); see('by mouse into the second button: focus, tabindexes', `${await where()} ${JSON.stringify(await controls())}`)
  await page.locator('tbody tr:nth-child(2) th').click(); await page.waitForTimeout(80)
  expect('  by mouse to another cell: controls out again', await controls(), ['-1', '-1'])
  await page.click('[aria-label=b]'); await page.mouse.click(600, 600); await page.waitForTimeout(80)
  expect('  by mouse out of the table: controls out again', await controls(), ['-1', '-1'])

  await onCell('<button aria-label="a">a</button><button aria-label="b">b</button>'); await keys(page, 'Enter')
  await page.evaluate(() => document.querySelector('#c').closest('tr').remove()); await page.waitForTimeout(100)
  expect('the row removed while inside: the focus goes to the next row\'s cell', await where(), 'td:x')

  await onCell('<button aria-label="a">a</button><button aria-label="b">b</button>'); await keys(page, 'Enter')
  await page.evaluate(() => document.querySelector('insufferable-table').removeAttribute('grid')); await page.waitForTimeout(80)
  expect('grid taken away while inside: tabindexes, role', [await controls(), await page.getAttribute('table', 'role')], [[null, null], null])
  await blank(cellWith('<button aria-label="a">a</button><button aria-label="b">b</button>'))
  expect('no script: no tabindex', await controls(), [null, null])
  await script(page); await ready(page)
  await page.evaluate(() => { const e = document.querySelector('insufferable-table'); e.replaceWith(...e.childNodes) }); await page.waitForTimeout(80)
  expect('the table unwrapped from the element: the controls stay out of Tab, with no script to let in', await controls(), ['-1', '-1'])

  await open(page, blank, `<dialog>${cellWith('<button aria-label="a">a</button><button aria-label="b">b</button>')}</dialog>`)
  await page.evaluate(() => document.querySelector('dialog').showModal()); await page.focus('#c'); await keys(page, 'Enter', 'Escape')
  expect('in a dialog, Escape from inside: dialog stays, focus', [await page.$eval('dialog', (d) => d.open), await where()], [true, 'c'])
  await keys(page, 'Escape'); expect('  Escape again, on the cell, closes the dialog', await page.$eval('dialog', (d) => d.open), false)

  await open(page, blank, both(''))
  expect('control, no grid: no role, no tabindex', await page.evaluate(() => [document.querySelectorAll('[tabindex]').length, document.querySelector('table').getAttribute('role')]), [0, null])
  await page.focus('a[href="#1"]'); await keys(page, 'ArrowDown', 'Enter', 'F2')
  expect('  and no key moves', await where(), 'a:Order 1')
})

await probe('2: a control that is not available', async ({ page, blank, expect, see, engine }) => {
  await serve(page)
  const cell = (id, html) => `<tr><th scope="row">${id}</th><td id="${id}">${html}</td></tr>`
  const html = `<form>${wrap('<th>A</th><th aria-sort="none"><button aria-disabled="true">Sorted</button></th>', cell('dis', '<button aria-label="d" name="d" disabled>Go</button>') + cell('aria', '<button aria-label="a" name="a" aria-disabled="true">Go</button>') + cell('pair', '<button aria-label="p1" disabled>x</button><button aria-label="p2">y</button>'))}</form>`
  await open(page, blank, html)
  await page.evaluate(() => { window.got = []; addEventListener('click', (e) => got.push(`click ${e.target.ariaLabel}`)); addEventListener('submit', (e) => { e.preventDefault(); got.push('submit') }) })
  await page.focus('tbody tr:nth-child(1) th')
  await keys(page, 'ArrowRight'); const dis = (await state(page)).focus; await keys(page, 'Enter'); const first = await page.evaluate(() => got.splice(0))
  expect('disabled: the cell takes the focus, Enter does nothing', [dis, first], ['dis', []])
  await keys(page, 'ArrowDown'); const aria = (await state(page)).focus; await keys(page, 'Enter'); const second = await page.evaluate(() => got.splice(0))
  expect('aria-disabled: the button is reached, and Enter still clicks and submits', [aria, second], ['a', ['click a', 'submit']])
  await keys(page, 'ArrowDown'); expect('one disabled beside one enabled: the focus lands on the enabled one', (await state(page)).focus, 'p2')
  see('drawn: disabled, aria-disabled, enabled (colour, border)', await page.$$eval('[aria-label=d], [aria-label=a], [aria-label=p2]', (all) => all.map((e) => `${getComputedStyle(e).color} ${getComputedStyle(e).borderTopColor}`)))
  for (const [how, around, type, sorted] of [['outside a form', 'div', '', 'ascending'], ['in a form, type=button', 'form', ' type="button"', 'ascending'], ['in a form, no type', 'form', '', 'none']]) {
    await open(page, blank, `<${around}>${wrap(`<th aria-sort="none"><button${type} aria-disabled="true">Sorted</button></th>`, '<tr><th scope="row">b</th></tr><tr><th scope="row">a</th></tr>')}</${around}>`)
    await page.focus('thead button'); await keys(page, 'Enter')
    expect(`an aria-disabled sort button ${how}, Enter: aria-sort`, await page.$eval('th[aria-sort]', (e) => e.ariaSort), sorted)
  }
})

await probe('3: saying a row is chosen', async ({ page, blank, see }) => {
  const rows = (a, b) => `<tr${a}><td><input type="checkbox" checked aria-label="box1"></td><th scope="row">Order 1</th></tr><tr${b}><td><input type="checkbox" aria-label="box2"></td><th scope="row">Order 2</th></tr>`
  const head = '<th>Print</th><th>Order</th>'
  const cdp = await page.context().newCDPSession(page)
  const tree = async () => (await cdp.send('Accessibility.getFullAXTree')).nodes
    .filter((n) => ['grid', 'table', 'row', 'checkbox'].includes(n.role?.value))
    .map((n) => `${n.role.value}${(n.properties ?? []).filter((p) => ['selected', 'multiselectable', 'checked', 'readonly'].includes(p.name)).map((p) => ` ${p.name}=${p.value.value}`).join('')}`).join(' | ')
  await serve(page)
  for (const [how, html] of [['today', wrap(head, rows('', ''))], ['aria-selected', wrap(head, rows(' aria-selected="true"', ' aria-selected="false"'))], ['and aria-multiselectable', wrap(head, rows(' aria-selected="true"', ' aria-selected="false"')).replace('<table>', '<table aria-multiselectable="true">')], ['aria-selected on a plain table', wrap(head, rows(' aria-selected="true"', ' aria-selected="false"'), '')]]) {
    await open(page, blank, html); see(how, await tree())
  }
}, { engines: ['chromium'] })

await probe('4: the header as the first row', async ({ page, blank, expect, engine }) => {
  const rows = [1, 2].map((n) => `<tr><td><input type="checkbox" aria-label="box${n}"></td><th scope="row">Order ${n}</th><td>Quince</td><td id="total${n}">9</td></tr>`).join('')
  const html = wrap('<th><input type="checkbox" aria-label="all"></th><th aria-sort="none"><button>Order</button></th><th>Fruit</th><th aria-sort="none"><button>Total</button></th>', rows)
  await serve(page)
  await open(page, blank, html); await page.focus('#before'); await keys(page, tabKey(engine)); const land = (await state(page)).focus; await keys(page, 'ArrowDown')
  expect('today: Tab lands on the header, Down reaches the first order (2 keys)', [land, (await state(page)).focus], ['all', 'box1'])
  await page.focus('[aria-label=all]'); await keys(page, 'ArrowRight', 'ArrowRight', 'ArrowRight'); expect('today: 3 Rights from the first heading to Total', (await state(page)).focus, 'button:Total')
  // The other side, the cheap way: leave plain headings out of the rows the grid walks.
  await page.unroute('**/components/table.js')
  const { readFileSync } = await import('node:fs')
  const from = '.map((row) => [...row.cells].filter(shows))'
  const src = readFileSync(new URL('../../../dist/components/table.js', import.meta.url), 'utf8')
  if (!src.includes(from)) throw new Error('table.js has changed')
  await page.route('**/components/table.js', (route) => route.fulfill({ contentType: 'text/javascript', body: src.replace(from, ".map((row) => [...row.cells].filter(shows).filter((cell) => !cell.closest('thead') || cell.querySelector(CONTROLS)))") }))
  await open(page, blank, html); await page.focus('[aria-label=all]'); await keys(page, 'ArrowRight', 'ArrowRight')
  expect('plain headings left out: 2 Rights to Total', (await state(page)).focus, 'button:Total')
  await keys(page, 'ArrowDown'); expect('  and Down from Total lands in the wrong column', await page.evaluate(() => document.activeElement.textContent.trim()), 'Quince')
})

await probe('5: the role never without the keyboard', async ({ page, blank, expect, see }) => {
  await serve(page)
  const role = () => page.evaluate(() => [document.querySelector('table')?.getAttribute('role') ?? null, document.querySelectorAll('table [tabindex="0"]').length])
  await blank(apart); expect('before the script', await role(), [null, 0])
  await script(page); await ready(page); expect('with it', await role(), ['grid', 1])
  await page.evaluate(() => document.querySelector('insufferable-table').removeAttribute('grid')); await page.waitForTimeout(60); expect('grid removed', await role(), [null, 0])
  await page.evaluate(() => { const e = document.querySelector('insufferable-table'); e.setAttribute('grid', ''); window.kept = e; e.remove(); document.body.append(e) }); await page.waitForTimeout(60)
  expect('removed from the page and put back', await role(), ['grid', 1])
  await page.focus('a[href="#1"]'); await keys(page, 'ArrowDown'); expect('  and it moves', (await state(page)).focus, 'a:Order 2')
  await page.evaluate(() => { kept.remove(); kept.removeAttribute('grid'); document.body.append(kept) }); await page.waitForTimeout(60); expect('grid removed while out of the page', await role(), [null, 0])
  await open(page, blank, apart); await page.evaluate(() => { const e = document.querySelector('insufferable-table'); e.replaceWith(...e.childNodes) }); await page.waitForTimeout(60)
  expect('the table moved out of the element: role and stop stay, no keyboard', await role(), ['grid', 1])
  await open(page, blank, '<insufferable-table grid><table><caption>None</caption><tbody></tbody></table></insufferable-table>')
  see('no cells at all: role, stops', await role())
  await page.evaluate(() => document.querySelector('insufferable-table').removeAttribute('grid')); await page.waitForTimeout(60)
  see('  then grid removed', await role())
})

await probe('6: a slower click outside as the row goes; Alt with Left', async ({ page, blank, expect, see, engine }) => {
  await serve(page)
  for (const when of ['focusout', 'mouseup', 'click']) {
    await open(page, blank, `${apart}<div style="height:100px" id="ground"></div>`)
    await page.focus('[aria-label=done2]')
    await page.evaluate((when) => { const row = document.querySelector('[aria-label=done2]').closest('tr'); (when === 'focusout' ? row : window).addEventListener(when, () => row.isConnected && row.remove()) }, when)
    await page.locator('#ground').click({ delay: 120 }); await page.waitForTimeout(150)
    see(`button held 120 ms, row removed on ${when}: focus`, (await state(page)).focus)
  }
  await open(page, blank, apart); await page.focus('[aria-label=done2]')
  await page.evaluate(() => addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') window.taken = e.defaultPrevented }))
  await keys(page, 'Alt+ArrowLeft')
  expect('Alt+Left: not taken, focus unmoved', [await page.evaluate(() => window.taken), (await state(page)).focus], [false, 'done2'])
})

await probe('7: a select in the cell', async ({ page, blank, see, expect }) => {
  for (const names of [[], ['inside']]) {
    await serve(page, ...names)
    await open(page, blank, wrap('<th>A</th><th>B</th>', '<tr><th scope="row">one</th><td id="c"><select aria-label="f"><option>a</option><option>b</option></select></td></tr><tr><th scope="row">two</th><td>x</td></tr>'))
    await page.focus('#c'); const trail = []
    for (const key of names.length ? ['Enter', 'ArrowDown', 'Escape', 'Escape'] : ['Tab', 'ArrowDown', 'Escape', 'Escape']) {
      await keys(page, key === 'Tab' ? tabKey(page.context().browser().browserType().name()) : key)
      trail.push(`${key}: ${(await state(page)).focus}${await page.evaluate(() => { try { return document.querySelector('select').matches(':open') ? ' (open)' : '' } catch { return '' } })}`)
    }
    see(names.length ? 'Enter goes in' : 'today', trail.join(', '))
    if (!page.context().browser().browserType().name().startsWith('firefox')) expect('  the picker takes the first Escape', trail.slice(2).map((t) => t.split(': ')[1]), names.length ? ['f', 'c'] : ['f', 'f'])
    see('  appearance', await page.$eval('select', (e) => getComputedStyle(e).appearance))
  }
})

await probe('8: control, Escape in a search field on a page with no script', async ({ page, blank, see }) => {
  await blank('<input type="search" value="ab">'); await page.focus('input'); await keys(page, 'Escape')
  see('value after Escape', await page.$eval('input', (e) => e.value))
})
