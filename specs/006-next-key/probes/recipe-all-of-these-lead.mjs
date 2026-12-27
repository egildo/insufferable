// What the trial left out. (1) recipes/all-of-these.html after a link and Back, after Reload, and after rows are added or removed;
// the control is the same page without its pageshow line. (2) A Paid box given to another form. (3) recipes/all-of-these-change.html:
// left alone, changed, and emptied must arrive as three different things, with and without script.
// (4) The first page of markup in recipes/all-of-these.md, copied out and used; the control is the same without its `disabled` line.
// (5) The same page as two strangers changed it: a row with no box, a table in a cell, a second body, a list and a button in a row, a box the server disabled.
// (6) The same page beside the markup of recipes/which-of-these.md, whose script also has a `form`; the control is this script without its braces.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const at = (name) => `/specs/006-next-key/recipes/${name}.html`
const source = readFileSync(new URL('../recipes/all-of-these.html', import.meta.url), 'utf8')
const line = "addEventListener('pageshow', filter)"
if (!source.includes(line)) throw new Error('the specimen no longer has its pageshow line')

const look = (page) => page.evaluate(() => {
  const all = document.querySelector('#all'), f = document.querySelector('#orders')
  const eligible = [...f.querySelectorAll('tbody tr:not([hidden]) [name=order]:enabled')], n = eligible.filter((b) => b.checked).length
  const word = document.querySelector('#find').value
  return {
    header: all.indeterminate ? 'mixed' : all.checked ? 'ticked' : 'clear',
    truth: n === 0 ? 'clear' : n === eligible.length ? 'ticked' : 'mixed',
    word, filtered: [...f.querySelectorAll('tbody tr')].every((r) => r.hidden === !r.textContent.toLowerCase().includes(word)),
    order: new FormData(f).getAll('order').join(' '), count: document.querySelector('#count').textContent,
  }
})

for (const repaired of [true, false]) await probe(`return, ${repaired ? 'as written' : 'control without the pageshow line'}`, async ({ page, base, engine, see, expect }) => {
  if (!repaired) await page.route(`**${at('all-of-these')}`, (r) => r.fulfill({ contentType: 'text/html', body: source.replace(line, '') }))
  for (const how of ['Back', 'Reload']) {
    await page.goto('about:blank'); await page.goto(base + at('all-of-these'))
    await page.click('[aria-label="Select order 41"]'); await page.click('[aria-label="Select order 44"]')
    await page.locator('#find').pressSequentially('vranja')
    if (how === 'Back') { await page.goto(base + at('all-of-these-change')); await page.goBack() } else await page.reload()
    await page.waitForTimeout(400)
    const s = await look(page)
    see(how, s)
    if (repaired) expect(`${how}: header true, filter run`, [s.header, s.filtered], [s.truth, true])
    // Firefox and WebKit restore before a script at the end of the page runs, so there its first count is already right.
    else if (how === 'Back') expect('Back, control: filter run, count, sent', [s.filtered, s.count, s.order], engine === 'chromium' ? [false, 'None chosen', '41 44'] : [true, '1 chosen. 1 more ticked, set aside by the filter', '44'])
  }
})

await probe('rows and the second box', async ({ page, base, see, expect }) => {
  await page.goto(base + at('all-of-these'))
  await page.click('#all')
  const add = (tell) => page.evaluate((tell) => {
    const last = document.querySelector('tbody tr:last-child'), row = last.cloneNode(true)
    row.querySelector('[name=order]').value = '47'; row.querySelector('[name=order]').checked = false
    last.after(row); if (tell) window.filter()
  }, tell)
  await add(false); expect('a row added, page not told', [(await look(page)).header, (await look(page)).truth], ['ticked', 'mixed'])
  await page.evaluate(() => window.filter()); expect('told', (await look(page)).header, 'mixed')
  await page.evaluate(() => { document.querySelector('tbody tr:last-child').remove(); window.filter() }); expect('row removed, told', (await look(page)).header, 'ticked')
  // The second box, in a form of its own.
  await page.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<form id="flags"></form>'); for (const b of document.querySelectorAll('[name=paid]')) b.setAttribute('form', 'flags') })
  expect('paid leaves the bulk form', await page.evaluate(() => [new FormData(orders).getAll('paid').join(' '), new FormData(flags).getAll('paid').join(' ')]), ['', '42 43'])
  await page.reload(); await page.screenshot({ path: process.env.SHOT ? `${process.env.SHOT}-table.png` : undefined, fullPage: true })
  await page.goto(base + at('all-of-these-change')); await page.screenshot({ path: process.env.SHOT ? `${process.env.SHOT}-change.png` : undefined, fullPage: true })
})

for (const javaScriptEnabled of [true, false]) await probe(`change five, script ${javaScriptEnabled}`, async ({ page, base, expect, see, ax }) => {
  const send = async (act, how = () => page.click('button')) => {
    await page.goto(base + at('all-of-these-change')); await act(); await how(); await page.waitForURL(/\?/)
    const q = new URLSearchParams(new URL(page.url()).search)
    return [q.getAll('tree').length, ...['ripe', 'season', 'note', 'clear'].map((k) => q.get(k))]
  }
  expect('left alone', await send(async () => {}), [5, '', '', '', null])
  expect('ripe only', await send(() => page.selectOption('[name=ripe]', 'yes')), [5, 'yes', '', '', null])
  expect('no season', await send(() => page.selectOption('[name=season]', 'none')), [5, '', 'none', '', null])
  expect('a new note, Enter in the field', await send(() => page.fill('#note', 'Prune'), () => page.press('#note', 'Enter')), [5, '', '', 'Prune', null])
  expect('typed, then erased: left alone', await send(async () => { await page.fill('#note', 'x'); await page.fill('#note', '') }), [5, '', '', '', null])
  expect('emptied on purpose', await send(() => page.check('[name=clear]')), [5, '', '', '', 'note'])
  see('both, which the server must refuse', await send(async () => { await page.fill('#note', 'x'); await page.check('[name=clear]') }))
  await page.goto(base + at('all-of-these-change')); see('tree', '\n' + await ax('form'))
}, { javaScriptEnabled })

const recipe = readFileSync(new URL('../recipes/all-of-these.md', import.meta.url), 'utf8').match(/```html\n([\s\S]*?)```/)[1]
const off = /\n *if \(box\(row\)\) box\(row\)\.disabled = row\.hidden.*/
if (!off.test(recipe)) throw new Error('the recipe no longer has its disabled line')
for (const [name, html] of [['choice', recipe], ['view', recipe.replace(off, '')]]) await probe(`the recipe's own page, ${name}`, async ({ page, blank, expect }) => {
  const read = () => page.evaluate(() => {
    const all = document.querySelector('#all'), data = new FormData(document.querySelector('#orders'))
    return [all.disabled ? 'disabled' : all.indeterminate ? 'mixed' : all.checked ? 'ticked' : 'clear', document.querySelector('output').value, data.getAll('order').join(' '), data.getAll('paid').join(' ')]
  })
  const search = (word) => page.fill('#find', word)
  await blank(html)
  await page.click('[aria-label="Select order 41"]')
  expect('tick 41', await read(), ['mixed', '1 chosen', '41', '42'])
  await search('vranja')
  expect('filter 41 away', await read(), name === 'choice' ? ['clear', 'None chosen. 1 more ticked, set aside by the filter', '', '42'] : ['clear', '1 chosen, 1 of them not shown', '41', '42'])
  await page.click('#all')
  expect('press the header', await read(), name === 'choice' ? ['ticked', '2 chosen. 1 more ticked, set aside by the filter', '42 43', '42'] : ['ticked', '3 chosen, 1 of them not shown', '41 42 43', '42'])
  await search('medlar'); expect('no row', (await read())[0], 'disabled')
  await search(''); expect('filter lifted', await read(), ['ticked', '3 chosen', '41 42 43', '42'])
  await page.click('#all'); expect('pressed again', await read(), ['clear', 'None chosen', '', '42'])
  await page.route('**/orders', (r) => r.fulfill({ contentType: 'text/html', body: 'done' }))
  const press = async (act) => { const [request] = await Promise.all([page.waitForRequest('**/orders'), act()]); return new URLSearchParams(request.postData()).get('do') }
  expect('Enter on a row box', await press(() => page.press('[aria-label="Select order 41"]', 'Enter')), 'print')
  await blank(html); expect('Enter on the header box', await press(() => page.press('#all', 'Enter')), 'print')
  await blank(html); expect('the whole list', await press(() => page.click('text=Print all 40 orders')), 'print-all')
})

const swap = (html, from, to) => { if (!html.includes(from)) throw new Error(`the recipe no longer has: ${from}`); return html.replace(from, to) }
const cell = '<input type="checkbox" name="order" value="42" aria-label="Select order 42">'
const list = '<td><select aria-label="Move to"><option>Move to</option><option>Vranja bin</option></select></td>'
const row47 = '<tbody><tr><td><input type="checkbox" name="order" value="47" aria-label="Select order 47"></td><th scope="row">47</th><td>Vranja, 2 kg</td><td></td></tr></tbody>'
const boxless = swap(recipe, cell, 'Shipped')
const nested = swap(recipe, '<td>Champion, 12 kg</td>', '<td>Champion, 12 kg<table><tbody><tr><td id="inner">2 crates</td></tr></tbody></table></td>')
const lists = recipe.replaceAll('</td>\n      </tr>', `</td>${list}\n      </tr>`)
if (lists.split(list).length !== 4) throw new Error('the lists were not added')
await probe("the recipe's own page, as strangers changed it", async ({ page, base, blank, expect }) => {
  const errors = []; page.on('pageerror', (e) => errors.push(e.message))
  const after = async (html, word) => {
    errors.length = 0
    await blank(html); await page.fill('#find', word); await page.click('#all', { timeout: 2000 }).catch(() => {})
    return page.evaluate(() => [[...document.querySelector('#orders table').rows].slice(1).filter((r) => !r.hidden).map((r) => r.cells[1].textContent).join(' '), new FormData(document.querySelector('#orders')).getAll('order').join(' ')])
  }
  expect('no box: filtered, never sent', [await after(boxless, 'vranja'), errors.length], [['42 43', '43'], 0])
  expect('no box: filtered away', [await after(boxless, 'champion'), errors.length], [['41', '41'], 0])
  await after(swap(boxless, 'if (box(row)) box(row).disabled', 'box(row).disabled'), 'champion'); expect('control, no guard: it throws', errors.length > 0, true)
  expect('a table in a cell', [await after(nested, 'champion'), errors.length, await page.isVisible('#inner')], [['41', '41'], 0, true])
  await after(swap(nested, "[...form.querySelector('table').tBodies].flatMap((body) => [...body.rows])", "[...form.querySelectorAll('tbody tr')]"), 'champion'); expect('control, every tr: the inner row goes', await page.isVisible('#inner'), false)
  expect('a second body', await after(swap(recipe, '</tbody>', '</tbody>' + row47), 'vranja'), ['42 43 47', '42 43 47'])
  expect('lists in the rows, all text searched: too many', (await after(lists, 'vranja'))[1], '41 42 43')
  expect('lists in the rows, one cell searched', (await after(swap(lists, 'row.textContent', 'row.cells[2].textContent'), 'vranja'))[1], '42 43')
  expect('a box the server disabled is sent: the stated limit', (await after(swap(recipe, 'aria-label="Select order 42"', 'aria-label="Select order 42" disabled'), ''))[1], '41 42 43')
  await page.route('**/orders', (r) => r.fulfill({ contentType: 'text/html', body: 'done' }))
  for (const [form, want] of [['', 'cancel'], [' form="cancel"', 'print']]) {
    await blank(swap(recipe, '<td>Champion, 12 kg</td>', `<td>Champion, 12 kg <button name="do" value="cancel"${form}>Cancel order</button></td>`) + '<form id="cancel" action="/orders" method="post"></form>')
    const [request] = await Promise.all([page.waitForRequest('**/orders'), page.press('[aria-label="Select order 43"]', 'Enter')])
    expect(`Enter, a button in a row${form}`, new URLSearchParams(request.postData()).get('do'), want)
  }
  // The specimen has the same script: take the box out of order 42 there.
  await page.route('**/recipes/all-of-these.html', async (r) => { const response = await r.fetch(); r.fulfill({ response, body: swap(await response.text(), cell, 'Shipped') }) })
  await page.goto(base + at('all-of-these'))
  errors.length = 0; await page.click('#every')
  expect('specimen, no box: Select all 40', [errors.length, await page.evaluate(() => new FormData(orders).getAll('order').join(' '))], [0, '41 43 44 45 46'])
})

// `form` is declared at the top level of the neighbour's script, or was when this was written: the stand-in keeps the case whatever happens there.
const neighbour = '<form id="batch"></form><script>\nconst form = document.getElementById(\'batch\')\nwindow.neighbour = true\n</script>'
const open = swap(swap(recipe, '<script>\n{\n', '<script>\n'), '\n}\n</script>', '\n</script>')
const which = readFileSync(new URL('../recipes/which-of-these.md', import.meta.url), 'utf8').match(/```html\n([\s\S]*?)```/)[1]
await probe('two recipes on one page', async ({ page, blank, expect }) => {
  const errors = []; page.on('pageerror', (e) => errors.push(e.message))
  const both = async (html) => { errors.length = 0; await blank(html, { css: false }); return [errors.length, await page.isVisible('#find'), await page.evaluate(() => [document.querySelector('[name=count]').value, window.neighbour === true])] }
  expect('this one second', await both(neighbour + recipe), [0, true, ['None chosen', true]])
  expect('this one first', await both(recipe + neighbour), [0, true, ['None chosen', true]])
  expect('control, no braces, second: it does not run', await both(neighbour + open), [1, false, ['', true]])
  expect('control, no braces, first: the other does not run', await both(open + neighbour), [1, true, ['None chosen', false]])
  expect('beside Which of these? as printed', (await both(which + recipe)).slice(0, 2), [0, true])
  await page.click('#all')
  await page.evaluate(() => { const row = document.querySelector('#orders tbody tr:last-child'), more = row.cloneNode(true); more.querySelector('[name=order]').checked = false; row.after(more); window.filter() })
  expect('a row added, then window.filter()', await page.evaluate(() => [document.querySelector('#all').indeterminate, document.querySelector('[name=count]').value]), [true, '3 chosen'])
})
