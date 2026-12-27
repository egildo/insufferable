// "Which box selects the row" and "Sorting" of elements/records.md, tried: the shipped module against one patched from the prose.
// Header's box: o clear, - mixed, x ticked. Run: node specs/006-next-key/probes/tried-records-table.mjs
import { probe } from './browser.mjs'
import { served } from './tried-records-patch.mjs'

const box = (id, more = '') => `<input type="checkbox" id="${id}" aria-label="${id}" ${more}>`
const row = (n, more = '', paid = '') => `<tr ${more}><td>${box(`ch${n}`)}</td><th scope="row">${n}</th><td><data value="${n}">${n}</data></td><td><label>${box(`pd${n}`, paid)} Paid</label></td></tr>`
const table = (rows, attr = '') => `<insufferable-table id="t" ${attr}><table aria-label="Orders"><thead><tr><th>${box('all')}</th><th aria-sort="none"><button id="by">Order</button></th><th>Kg</th><th>${box('every')} Show paid</th></tr></thead><tbody>${rows}</tbody></table></insufferable-table>`
const inner = `<insufferable-table id="inner"><table><thead><tr><th>${box('innerAll')}</th><th aria-sort="none"><button id="innerBy">Lot</button></th></tr></thead><tbody><tr><td>${box('i2')}</td><td>2</td></tr><tr><td>${box('i1')}</td><td>1</td></tr></tbody></table></insufferable-table>`
const nest = (content) => `<insufferable-table id="outer"><table><thead><tr><th>${box('outerAll')}</th><th aria-sort="ascending"><button id="outerBy">Tree</button></th><th>Lots</th></tr></thead><tbody><tr><td>${box('o1')}</td><td>1</td><td>${content}</td></tr><tr><td>${box('o2')}</td><td>2</td><td>none</td></tr></tbody></table></insufferable-table>`

const sets = { shipped: null, patched: served('membership', 'sorting') }

await probe('table: membership and sorting', async ({ page, base, blank, engine, see, expect }) => {
  let which = 'shipped', errors = 0
  page.on('pageerror', () => errors++)
  await page.route('**/dist/components/table.js*', (route) => sets[which] ? route.fulfill({ contentType: 'text/javascript', body: sets[which] }) : route.continue())
  const settle = () => page.waitForTimeout(60)
  const script = async () => { await page.addScriptTag({ url: `/dist/components/table.js?${which}`, type: 'module' }); await page.waitForFunction(() => customElements.get('insufferable-table')); await settle() }
  const open = async (html) => { await page.goto('about:blank'); await blank(html); await script() }
  const head = (id = 'all') => page.$eval(`#${id}`, (b) => b.indeterminate ? '-' : b.checked ? 'x' : 'o')
  const ticks = () => page.$$eval('tbody input:checked', (all) => all.map((b) => b.id).join(' '))
  const press = async (id) => { await page.locator(`#${id}`).click(); await settle() }
  const tinted = () => page.$$eval('tbody tr', (rows) => rows.filter((r) => getComputedStyle(r).backgroundColor !== 'rgba(0, 0, 0, 0)').map((r) => r.cells[1].textContent).join(''))
  const order = () => page.$$eval('#t tbody th', (all) => all.map((th) => th.textContent).join(''))

  for (which of Object.keys(sets)) {
    const after = which === 'patched'
    const two = row(1) + row(2) + row(9, 'hidden')
    console.log(` -- ${which}`)

    // membership: the five failing cases
    await open(table(two)); await press('all')
    expect('Select all takes', await ticks(), after ? 'ch1 ch2' : 'ch1 pd1 ch2 pd2 ch9 pd9')
    await open(table(two)); await press('pd1')
    expect('Paid alone: header, tinted rows', [await head(), await tinted()], [after ? 'o' : '-', ''])
    await open(table(two)); await press('every')
    expect('"Show paid" in the header ticks', await ticks(), after ? '' : 'ch1 pd1 ch2 pd2 ch9 pd9')
    await open(nest(inner)); await press('innerAll')
    expect('inner Select all ticks, of the outer rows', await page.$$eval('#o1, #o2', (all) => all.filter((b) => b.checked).map((b) => b.id).join(' ')), after ? '' : 'o1 o2')
    await open(`<form>${table(row(1) + row(2))}<button type="reset" id="reset">Reset</button></form>`); await press('ch1'); await press('reset')
    expect('one tick, Reset: ticks, header', [await ticks(), await head()], ['', after ? 'o' : '-'])
    await open(`<form>${table(row(1) + row(2))}<button type="reset" id="reset">Reset</button></form>`); await press('all'); await press('reset')
    expect('  Select all, Reset: header', await head(), 'o')

    await page.goto(`${base}/dev/count.html`); await blank(`<form action="/dev/count.html">${table(row(1) + row(2))}</form><script type="module" src="/dist/components/table.js?${which}"></script>`); await settle(); await settle()
    await press('ch1'); await page.goto(`${base}/dev/count.html`); await page.goBack(); await page.waitForTimeout(400)
    see('after Back: ticks, header', [await ticks(), await head()])

    // membership: the plan's table, in its order (patched only)
    if (after) for (const attr of ['', 'grid']) {
      await open(table(two, attr)); await press('pd1')
      expect(`plan's table ${attr}: Paid ticked on the first`, await head(), 'o')
      await press('all'); expect('  Select all', [await head(), await ticks()], ['x', 'ch1 pd1 ch2'])
      await press('ch1'); expect('  one taken back', [await head(), await ticks()], ['-', 'pd1 ch2'])
      await press('by'); await press('by'); expect('  sorted down', [await head(), await order()], ['-', '921'])
      await page.evaluate(() => { for (const r of document.querySelectorAll('tbody tr')) r.hidden = true }); await settle()
      await press('all'); expect('  every row filtered away, header pressed', [await head(), await ticks()], ['o', 'ch2 pd1'])
    }
    // edges the plan decides
    await open(table(`<tr><td><label><span>${box('ch1')}</span></label></td><th>1</th></tr><tr><td>${box('ch2')}${box('ch2b')}</td><th>2</th></tr><tr><td>${box('ch3', 'disabled checked')}</td><th>3</th></tr>`)); await press('all')
    expect('labelled box, two boxes, a disabled ticked one: ticks, header, tint', [await ticks(), await head(), await tinted()], ['ch1 ch2 ch2b ch3', 'x', '123'])
    // a header of two rows: the group's row first
    await open(`<insufferable-table><table><thead><tr><th></th><th colspan="2">Group</th></tr><tr><th>${box('all')}</th><th>Order</th><th>Kg</th></tr></thead><tbody>${row(1)}${row(2)}</tbody></table></insufferable-table>`); await press('all')
    expect('two header rows, box in the second: ticks', await ticks(), after ? 'ch1 ch2' : 'ch1 pd1 ch2 pd2')
    // the Carves shape: boxes in first cells, none in the header, the script sets checked
    await open(`<insufferable-table><table><thead><tr><th></th><th>Carve</th></tr></thead><tbody><tr><td>${box('c1')}</td><td>a</td></tr></tbody></table></insufferable-table>`)
    await page.evaluate(() => { document.querySelector('#c1').checked = true }); await settle()
    expect('no header box: tick set by script stands, row tinted', [await ticks(), (await tinted()).length > 0], ['c1', true])
    // neighbour: dialog. A box in a dialog in a later cell is left alone once patched
    await open(table(`<tr><td>${box('ch1')}</td><th>1</th><td><button type="button" commandfor="d" command="show-modal" id="more">More</button><dialog id="d">${box('dd')}<form method="dialog"><button id="close">Close</button></form></dialog></td></tr>`)); await press('more'); await press('dd'); await press('close')
    expect('neighbour dialog in a cell: tick its box, header', await head(), after ? 'o' : '-')

    // sorting
    const form = (more = '') => `<form onsubmit="event.preventDefault(); this.dataset.sent = event.submitter?.id ?? 'implicit'">${table(row(2) + row(1)).replace('<button id="by">', `<button id="by" ${more}>`)}<input id="note"><button id="save">Save</button></form>`
    await open(form()); await page.focus('#note'); await page.keyboard.press('Enter')
    expect('in a form: Enter in a field sends', await page.$eval('form', (f) => f.dataset.sent ?? 'nothing'), !after && engine === 'firefox' ? 'nothing' : 'save')
    await press('by')
    expect('  heading pressed: order, sent', [await order(), await page.$eval('form', (f) => f.dataset.sent ?? 'nothing') === 'by'], [after ? '12' : '21', false])
    await open(form('type="submit"'))
    expect('  a written type="submit" stands', await page.getAttribute('#by', 'type'), 'submit')
    await page.goto('about:blank'); await blank(form()); await page.focus('#note'); await script(); await press('by')
    expect('  script late: heading sorts', await order(), after ? '12' : '21')
    await page.goto('about:blank'); await blank(form()); await press('by')
    expect('  no script yet, untyped heading: sends the form', await page.$eval('form', (f) => f.dataset.sent ?? 'nothing'), 'by')

    await open(nest(inner)); await press('i1')
    expect('nested: after one inner tick, inner heading points at', await page.getAttribute('#innerBy', 'commandfor'), after ? 'inner' : 'outer')
    await press('innerBy')
    expect('  press it: outer mark, inner mark', await page.$$eval('#outer th[aria-sort]', (all) => all.map((th) => th.ariaSort)), after ? ['ascending', 'ascending'] : ['none', 'ascending'])
    // a plain table, with no element of its own, inside a cell
    await open(nest(`<table><thead><tr><th aria-sort="none"><button id="plainBy">Lot</button></th></tr></thead><tbody><tr><td>2</td></tr><tr><td>1</td></tr></tbody></table>`)); await press('plainBy')
    see('a plain table with aria-sort in a cell, pressed: outer mark, its own', await page.$$eval('#outer th[aria-sort]', (all) => all.map((th) => th.ariaSort)))

    // neighbour: button.css, which leaves a heading's button alone
    await open(table(row(1)))
    const look = await page.$eval('#by', (b) => { const s = getComputedStyle(b); return [b.getAttribute('type'), s.display, s.paddingInlineStart, s.borderTopWidth, s.backgroundColor, b.getBoundingClientRect().width, b.getBoundingClientRect().height] })
    see('neighbour button.css: type, display, padding, border, ground, width, height', look)
    // the kit's own page
    errors = 0
    await page.goto(`${base}/dev/table.html`); await page.waitForTimeout(300)
    see('dev/table.html: element tables, header boxes, page errors', [await page.locator('insufferable-table').count(), await page.locator('insufferable-table thead input').count(), errors])
  }
})
