// Is the table read, worked or written in: who owns the arrows. Five blocks; ONLY=1,4 runs some.
// The controls that must come out the other way: each block's plain table, or its arrangement (c).
// WebKit's plain Tab skips checkboxes, links and buttons, so Alt+Tab stands for Tab there, and plain Tab is given too.
import { probe as run } from './browser.mjs'

const only = process.env.ONLY?.split(',')
const probe = (title, steps, options) => !only || only.includes(title[0]) ? run(title, steps, options) : null
const settle = (page) => page.waitForTimeout(60)
const load = async (page, ...names) => { for (const name of names) { await page.addScriptTag({ url: `/dist/components/${name}.js`, type: 'module' }); await page.waitForFunction((n) => customElements.get(`insufferable-${n}`), name) } await settle(page) }
const tabKey = (engine) => engine === 'webkit' ? 'Alt+Tab' : 'Tab'
// Where the focus is: a control by its name, a cell by row and column (header row is 0).
const at = (page) => page.evaluate(() => {
  const e = document.activeElement
  if (!e || e === document.body) return 'body'
  if (e.matches('td, th')) return `cell ${e.parentElement.rowIndex}/${e.cellIndex}`
  return e.getAttribute('aria-label') ?? (e.textContent.trim() || e.tagName)
})
// Presses a sequence: 'Tab' is the engine's Tab, 'x4' repeats, "=12" types.
const play = async (page, engine, sequence, tab = tabKey(engine)) => {
  let keys = 0
  for (const step of sequence.split(' ')) {
    if (step.startsWith('=')) { await page.keyboard.type(step.slice(1)); continue }
    const [name, times = 1] = step.split('*')
    const key = /^(Down|Up|Left|Right)$/.test(name) ? `Arrow${name}` : name === 'Tab' ? tab : name === 'Back' ? tab.replace('Tab', 'Shift+Tab') : name
    for (let i = 0; i < times; i++) { await page.keyboard.press(key); await settle(page); keys++ }
  }
  return keys
}

const rows = (n, cells) => Array.from({ length: n }, (_, i) => `<tr>${cells(i + 1)}</tr>`).join('')
const page12 = async ({ page, blank }, column, grid) => {
  const control = (n) => column === 'checkbox' ? `<input type="checkbox" aria-label="Select order ${n}">` : `<input type="number" aria-label="Weight of order ${n}" value="1">`
  await blank(`<button id="before">before</button><insufferable-table${grid ? ' grid' : ''}><table aria-label="Orders"><thead><tr><th>${column === 'checkbox' ? 'Ship' : 'Weight'}</th><th>Order</th><th>Amount</th></tr></thead><tbody>${rows(12, (n) => `<td>${control(n)}</td><th scope="row">Order ${n}</th><td>${n * 10}</td>`)}</tbody></table></insufferable-table><button id="after">after</button>`)
  await load(page, 'table')
  await page.focus('#before')
}
const done = (page, column) => page.$$eval('tbody input', (all, column) => all.flatMap((e, i) => (column === 'checkbox' ? e.checked : e.value !== '1') ? [i + 1] : []), column)

// What the map's rule says, written before running: a checkbox leaves the arrows alone, so the column belongs in a
// grid (grid: fewer keys, Down goes to the next row). A number field needs the arrows, so it does not (grid: no
// fewer keys; Down changes the figure in the field, with grid or without).
const predicted = {
  'checkbox plain': 'no arrows of its own', 'checkbox grid': 'fewer keys than plain; Down moves a row',
  'number plain': 'Down changes the figure', 'number grid': 'no fewer keys than plain; Down changes the figure',
}

await probe('1: twelve orders, rows 2, 5 and 9, then out', async (ctx) => {
  const { page, engine, see, expect } = ctx
  const plans = {
    'checkbox plain': ['Tab*2 Space Tab*3 Space Tab*4 Space Tab*4'],
    'checkbox grid': ['Tab Down*2 Space Down*3 Space Down*4 Space Tab', 'Tab*3 Space Tab*3 Space Tab*4 Space Tab*4'],
    'number plain': ['Tab*2 =7 Tab*3 =7 Tab*4 =7 Tab*4'],
    'number grid': ['Tab*3 =7 Tab*3 =7 Tab*4 =7 Tab*4', 'Tab Down*2 Tab =7 Back Down*3 Tab =7 Back Down*4 Tab =7 Tab*4'],
  }
  for (const [name, sequences] of Object.entries(plans)) {
    const [column, mode] = name.split(' ')
    see(`${name}, predicted`, predicted[name])
    for (const sequence of sequences) {
      await page12(ctx, column, mode === 'grid')
      // Grid checkboxes have no tabindex of their own left but one, so the Tab walk there ends early: recorded.
      const keys = await play(page, engine, sequence)
      see(`${name}: ${sequence}`, { keys, rows: await done(page, column), end: await at(page) })
    }
    await page12(ctx, column, mode === 'grid')
    await page.locator('tbody input').nth(4).focus(); await play(page, engine, 'Down')
    see(`${name}: Down on row 5's control`, { at: await at(page), value: await page.locator('tbody input').nth(4).inputValue() })
  }
  for (const grid of [false, true]) {
    await page12(ctx, 'checkbox', grid)
    const sequence = grid ? 'Tab Down*2 Space Down*3 Space Down*7 Space Tab' : 'Tab*2 Space Tab*3 Space Tab*7 Space Tab'
    const keys = await play(page, engine, sequence)
    expect(`rows 2, 5, 12, ${grid ? 'grid' : 'plain'}`, [keys, await done(page, 'checkbox'), await at(page)], [grid ? 17 : 16, [2, 5, 12], 'after'])
  }
  if (engine === 'webkit') for (const [column, grid] of [['checkbox', false], ['checkbox', true], ['number', false]]) {
    await page12(ctx, column, grid)
    const seen = []
    for (let i = 0; i < 3; i++) { await page.keyboard.press('Tab'); seen.push(await at(page)) }
    see(`WebKit plain Tab, ${column} ${grid ? 'grid' : 'plain'}, three presses`, seen)
  }
})

await probe('2: the controls between, one to a cell in a grid', async ({ page, blank, engine, see, expect }) => {
  const kinds = {
    text: (n) => `<input aria-label="text ${n}" value="ab">`,
    select: (n) => `<select aria-label="select ${n}"><option>one</option><option>two</option><option>three</option></select>`,
    radio: (n) => `<input type="radio" name="first" aria-label="radio ${n}" value="${n}">`,
    switch: (n) => `<input type="checkbox" role="switch" aria-label="switch ${n}">`,
    details: (n) => `<details><summary>details ${n}</summary>Some text</details>`,
    'details with a link': (n) => `<details><summary>details ${n}</summary><a href="#x">link ${n}</a></details>`,
    file: (n) => `<input type="file" aria-label="file ${n}">`,
    range: (n) => `<input type="range" aria-label="range ${n}" value="50">`,
    date: (n) => `<input type="date" aria-label="date ${n}" value="2026-05-10">`,
  }
  const own = { text: '=z', select: 'ArrowDown', radio: 'Space', switch: 'Space', details: 'Enter', 'details with a link': 'Enter', file: '', range: 'ArrowRight', date: 'ArrowUp' }
  const state = () => page.$eval('tbody tr:nth-child(1) td:last-child', (td) => { const e = td.querySelector('input, select, details'); return e.matches('details') ? e.open : /radio|checkbox/.test(e.type) ? e.checked : e.value })
  const make = async (kind) => {
    await blank(`<insufferable-table grid><table aria-label="t"><thead><tr><th>Order</th><th>Control</th></tr></thead><tbody>${rows(4, (n) => `<th scope="row">Order ${n}</th><td>${kinds[kind](n)}</td>`)}</tbody></table></insufferable-table><button>after</button>`)
    await load(page, 'table')
    await page.focus('tbody tr:nth-child(1) th'); await play(page, engine, 'ArrowRight')
  }
  for (const kind of Object.keys(kinds)) {
    await make(kind)
    const landed = await at(page), before = await state()
    const out = { landed }
    await play(page, engine, 'ArrowDown'); out.downFromThere = await at(page)
    await make(kind)
    if (landed.startsWith('cell')) { await play(page, engine, 'Tab'); out.tabIn = await at(page) }
    if (own[kind]) {
      await play(page, engine, own[kind]); out.ownKey = `${own[kind]}: ${before} -> ${await state()}, focus ${await at(page)}`
    } else {
      const chooser = page.waitForEvent('filechooser', { timeout: 3000 }).then(() => true, () => false)
      await page.keyboard.press('Enter'); out.enterOpensChooser = await chooser
    }
    await make(kind)
    if (landed.startsWith('cell')) await play(page, engine, 'Tab')
    let presses = 0; const path = []
    while (presses < 6) { await play(page, engine, 'Tab'); presses++; path.push(await at(page)); if (/ 2$/.test(path.at(-1)) || path.at(-1) === 'after') break }
    out.tabsToNextRow = path
    if (landed.startsWith('cell')) { await make(kind); await play(page, engine, 'Tab ArrowDown'); out.downInside = { at: await at(page), state: await state() } }
    // The control that must come out the other way: a switch lands on itself, a text field leaves the focus on the cell.
    expect(`${kind}: the arrow lands on`, landed, ['switch', 'details', 'file'].includes(kind) ? `${kind} 1` : 'cell 1/1')
    see(kind, out)
  }
  // The radio group down a column: arrows move and choose; Tab enters only at the checked one.
  await make('radio'); await play(page, engine, 'Tab ArrowDown*3')
  see('radio: three Downs from inside', { at: await at(page), checked: await page.$eval('input:checked', (e) => e.value).catch(() => null) })
  expect('radio: Down from inside chooses', await page.$eval('input:checked', (e) => e.value), '4')
  await play(page, engine, 'ArrowDown'); see('radio: one more, at the last row', await at(page))
  await make('radio'); await page.check('[aria-label="radio 1"]'); await page.focus('tbody tr:nth-child(3) td'); await play(page, engine, 'Tab')
  see('radio 1 checked, Tab from row 3\'s radio cell', await at(page))
  await make('radio'); await page.focus('tbody tr:nth-child(3) td'); await play(page, engine, 'Tab')
  see('none checked, Tab from row 3\'s radio cell', await at(page))
})

await probe('3: mixed rows, tick, change the figure, next row', async ({ page, blank, engine, see, expect }) => {
  const make = async (grid) => {
    await blank(`<insufferable-table${grid ? ' grid' : ''}><table aria-label="t"><thead><tr><th>Ship</th><th>Order</th><th>Amount</th><th>Weight</th></tr></thead><tbody>${rows(4, (n) => `<td><input type="checkbox" aria-label="Select order ${n}"></td><th scope="row"><a href="#${n}">Order ${n}</a></th><td>${n * 10}</td><td><input type="number" aria-label="Weight of order ${n}" value="1"></td>`)}</tbody></table></insufferable-table><button>after</button>`)
    await load(page, 'table')
    await page.focus('[aria-label="Select order 1"]')
  }
  const result = () => page.$$eval('tbody tr', (all) => all.slice(0, 2).map((r) => `${r.querySelector('[type=checkbox]').checked} ${r.querySelector('[type=number]').value}`))
  for (const [name, grid, sequence] of [['plain', false, 'Space Tab*2 =7 Tab'], ['grid', true, 'Space End Tab =7 Back Down Home'], ['grid, Tab as in plain', true, 'Space End Tab =7 Tab']]) {
    await make(grid)
    const keys = await play(page, engine, sequence)
    see(`${name}: ${sequence}`, { keys, row: await result(), end: await at(page) })
  }
  await make(true); await play(page, engine, 'Space End Tab =7 Back Down Home Space End Tab =8')
  expect('grid: two rows done', await result(), ['true 7', 'true 8'])
  await make(true); await play(page, engine, 'End Tab ArrowDown')
  expect('grid: Down in the field changes the figure and stays', [await at(page), await page.inputValue('[aria-label="Weight of order 1"]')], ['Weight of order 1', '0'])
  if (engine === 'webkit') { await make(false); await play(page, engine, 'Space Tab', 'Tab'); see('WebKit plain Tab from the box', await at(page)) }
})

const orders = (kind) => {
  const b = (word, n) => `<button type="button" aria-label="${word} order ${n}">${word}</button>`
  const head = kind === 'c' ? '<th>Print</th><th>Done</th>' : '<th>Actions</th>'
  const cells = (n) => kind === 'c' ? `<td>${b('Print', n)}</td><td>${b('Done', n)}</td>`
    : kind === 'b' ? `<td><button type="button" commandfor="m${n}" command="toggle-popover" aria-label="Actions for order ${n}">Actions</button><insufferable-menu id="m${n}" popover><button type="button" aria-label="Print order ${n}">Print</button><button type="button" aria-label="Done order ${n}">Done</button></insufferable-menu></td>`
    : `<td>${b('Print', n)} ${b('Done', n)}</td>`
  return `<button id="before">before</button><insufferable-table${kind === 'd' ? '' : ' grid'}><table aria-label="Orders"><thead><tr><th>Order</th><th>Amount</th>${head}</tr></thead><tbody>${rows(10, (n) => `<th scope="row">Order ${n}</th><td>${n * 10}</td>${cells(n)}`)}</tbody></table></insufferable-table><button id="after">after</button><div style="height:2000px"></div>`
}

await probe('4: two things to press in a cell', async ({ page, blank, engine, see, expect }) => {
  const make = async (kind) => {
    await blank(orders(kind))
    await load(page, 'table', ...(kind === 'b' ? ['menu'] : []))
    await page.evaluate(() => { window.pressed = []; addEventListener('click', (e) => { const name = e.target.getAttribute('aria-label') ?? ''; if (/^(Print|Done) /.test(name)) pressed.push(name) }) })
  }
  const start = async (kind) => { if (kind === 'd') await page.click('tbody tr:nth-child(1) th'); else await page.focus('tbody tr:nth-child(1) th') }
  const want = ['Done order 4', 'Print order 5']
  const plans = {
    a: ['Down*3 End Tab*2 Enter Tab Enter'],
    b: ['Down*3 End Enter Down Enter Down Enter Enter', 'Down*3 End Enter Down Enter Left Down End Enter Enter'],
    c: ['Down*3 End Enter Down Left Enter'],
    d: ['Tab*8 Enter Tab Enter'],
  }
  for (const [kind, sequences] of Object.entries(plans)) {
    await make(kind)
    await page.focus('#before')
    let stops = 0
    while (stops < 40) { await play(page, engine, 'Tab'); if (await at(page) === 'after') break; stops++ }
    const width = await page.$eval('table', (t) => { t.style.width = 'max-content'; return Math.round(t.getBoundingClientRect().width) })
    see(`(${kind}) width`, width)
    expect(`(${kind}) Tab stops`, stops, { a: 21, b: 1, c: 1, d: 20 }[kind])
    for (const sequence of sequences) {
      await make(kind); await start(kind)
      const keys = await play(page, engine, sequence)
      see(`(${kind}) ${sequence}`, { keys, pressed: await page.evaluate(() => window.pressed), end: await at(page) })
    }
  }
  expect('(c) does it', await (async () => { await make('c'); await start('c'); await play(page, engine, plans.c[0]); return page.evaluate(() => window.pressed) })(), want)

  // What Down does on the control it lands on.
  for (const [kind, control, moves] of [['a', 'Print order 4', ''], ['b', 'Actions for order 4', ''], ['c', 'Print order 4', ''], ['d', 'Print order 4', '']]) {
    for (const key of ['ArrowDown', 'ArrowUp']) {
      await make(kind); await page.focus(`[aria-label="${control}"]`); await settle(page)
      const y = await page.evaluate(() => scrollY)
      await play(page, engine, key); await page.waitForTimeout(250)
      see(`(${kind}) ${key} on ${control}`, { at: await at(page), openMenus: await page.$$eval(':popover-open', (all) => all.map((m) => m.id)), scrolled: await page.evaluate((y) => scrollY - y, y) })
    }
  }
  // Down the column of menu buttons, three times.
  await make('b'); await page.focus('[aria-label="Actions for order 1"]')
  const walk = []
  for (let i = 0; i < 4; i++) { await play(page, engine, 'ArrowDown'); await page.waitForTimeout(150); walk.push(await at(page)) }
  see('(b) four Downs from row 1\'s menu button', walk)
  await play(page, engine, 'Escape'); see('(b) then Escape', await at(page))
  // Control: the same button in a plain table opens on Down and does not move.
  await blank(orders('b')); await page.$eval('insufferable-table', (t) => t.removeAttribute('grid')); await load(page, 'table', 'menu')
  await page.focus('[aria-label="Actions for order 4"]'); await play(page, engine, 'ArrowDown'); await page.waitForTimeout(150)
  expect('plain table: Down opens that row\'s menu', await at(page), 'Print order 4')
}, { viewport: { width: 1000, height: 300 } })

await probe('5: the grid taken away and given back', async (ctx) => {
  const { page, engine, see, expect } = ctx
  const look = async (label) => {
    await settle(page)
    const state = await page.evaluate(() => ({ role: document.querySelector('table').getAttribute('role'), tabindexes: document.querySelectorAll('table [tabindex]').length, zeros: [...document.querySelectorAll('table [tabindex="0"]')].map((e) => e.getAttribute('aria-label') ?? `cell ${e.parentElement.rowIndex}/${e.cellIndex}`) }))
    const focus = await at(page)
    await page.evaluate(() => { window.kept = document.activeElement; document.querySelector('#before').focus() })
    let stops = 0
    while (stops < 40) { await play(page, engine, 'Tab'); if (await at(page) === 'after') break; stops++ }
    await page.evaluate(() => window.kept.focus?.())
    see(label, { focus, ...state, tabStops: stops })
  }
  for (const column of ['checkbox', 'number']) {
    await page12(ctx, column, true)
    // On the checkbox itself; in the number column the grid's focus is on the cell.
    if (column === 'checkbox') await page.focus('[aria-label="Select order 7"]'); else await page.focus('tbody tr:nth-child(7) td:first-child')
    const grid = (on) => page.$eval('insufferable-table', (t, on) => t.toggleAttribute('grid', on), on)
    // Read focus at once, before the Tab count moves it.
    see(`${column}: with grid`, await at(page))
    await grid(false); await settle(page); see(`${column}: taken away, focus`, await at(page))
    await grid(true); await settle(page); see(`${column}: given back, focus`, await at(page))
    await play(page, engine, 'ArrowDown'); see(`${column}: then Down`, await at(page))
    await page.focus('tbody tr:nth-child(7) td:first-child ' + (column === 'checkbox' ? 'input' : ''))
    await look(`${column}: grid`); await grid(false); await look(`${column}: no grid`); await grid(true); await look(`${column}: grid again`)
  }
})

// A copy of menu.js that leaves alone a key already taken, served to this page only. Nothing shipped changes.
await probe('6: arrangement (b) with a menu that ignores a key the grid took', async ({ page, blank, engine, see, expect }) => {
  await page.route('**/dist/components/menu.js', async (route) => {
    const response = await route.fetch()
    const body = (await response.text()).replace("event.key !== 'ArrowUp')", "event.key !== 'ArrowUp' || event.defaultPrevented)")
    if (!body.includes('defaultPrevented')) throw new Error('the copy was not changed')
    await route.fulfill({ response, body })
  })
  await blank(orders('b')); await load(page, 'table', 'menu')
  await page.evaluate(() => { window.pressed = []; addEventListener('click', (e) => { const name = e.target.getAttribute('aria-label') ?? ''; if (/^(Print|Done) /.test(name)) pressed.push(name) }) })
  await page.focus('tbody tr:nth-child(1) th')
  const keys = await play(page, engine, 'Down*3 End Enter Down Enter Down Enter Enter')
  expect('repaired copy: ten keys, the right orders', [keys, await page.evaluate(() => window.pressed)], [10, ['Done order 4', 'Print order 5']])
})
