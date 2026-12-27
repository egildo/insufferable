// Tries to make recipes/all-of-these.md false. Each case changes only the content of the recipe's own page, as an author might.
// An `expect` states what happens now. A line that begins `limit` is a break that still works, and the recipe warns of it.
// The first case is the control: the page as written. The last shows the one change that would respect a box the server locked.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const recipe = readFileSync(new URL('../recipes/all-of-these.md', import.meta.url), 'utf8').match(/```html\n([\s\S]*?)```/)[1]
const swap = (html, from, to) => { if (!html.includes(from)) throw new Error(`the recipe no longer has: ${from}`); return html.replace(from, to) }

const respect = (html) => swap(html, "row.querySelector('[name=order]')", "row.querySelector('[name=order]:not([data-locked])')")

const locked = swap(recipe, 'value="42" aria-label="Select order 42"', 'value="42" aria-label="Select order 42" disabled data-locked')
const boxless = swap(recipe, '<input type="checkbox" name="order" value="42" aria-label="Select order 42">', 'Shipped')
const nested = swap(recipe, '<td>Champion, 12 kg</td>', '<td>Champion, 12 kg<table><tbody><tr><td>2 crates</td></tr></tbody></table></td>')
const choices = ['Champion, 12 kg', 'Vranja, 30 kg', 'Vranja, 8 kg'].reduce((h, v) => swap(h, `<td>${v}</td>`,
  `<td>${v}<select name="move" aria-label="Move to"><option value="">Move to</option><option>Vranja bin</option></select></td>`), recipe)
const rowButton = swap(recipe, '<td>Champion, 12 kg</td>', '<td>Champion, 12 kg <button name="do" value="cancel-41">Cancel order</button></td>')
const grid = swap(recipe, '<h1>', '<style>tbody tr { display: grid; grid-template-columns: repeat(4, auto) }</style><h1>')

const read = (page) => page.evaluate(() => ({
  header: all.disabled ? 'disabled' : all.indeterminate ? 'mixed' : all.checked ? 'ticked' : 'clear',
  count: document.querySelector('output').value,
  sent: new FormData(orders).getAll('order').join(' '),
  shown: [...document.querySelector('#orders tbody').rows].filter((r) => r.getClientRects().length).map((r) => r.cells[1].textContent).join(' '),
}))
const errors = (page) => { const seen = []; page.on('pageerror', (e) => seen.push(e.message)); return seen }
const pressed = async (page, act) => {
  await page.route('**/orders', (r) => r.fulfill({ contentType: 'text/html', body: 'done' }))
  const [request] = await Promise.all([page.waitForRequest('**/orders'), act()])
  await page.unroute('**/orders')
  const data = new URLSearchParams(request.postData())
  return `${data.get('do')} ${data.getAll('order').join(' ')}`.trim()
}

await probe('break: all of these', async ({ page, blank, see, expect }) => {
  const open = async (html) => { await blank(html); await page.waitForTimeout(100) }
  const word = (w) => page.fill('#find', w)

  see('-- control', 'as written')
  await open(recipe); await word('vranja'); await page.click('#all')
  expect('control', await read(page), { header: 'ticked', count: '2 chosen', sent: '42 43', shown: '42 43' })

  see('-- a locked order (disabled by the server)', '')
  await open(locked)
  expect('limit: the lock is gone at load', await page.isDisabled('[aria-label="Select order 42"]'), false)
  await page.click('#all')
  expect('limit: Select all takes the locked order', (await read(page)).sent, '41 42 43')

  see('-- a row with no box (Shipped)', '')
  let seen = errors(page); await open(boxless)
  await page.click('[aria-label="Select order 43"]'); await word('champion')
  expect('the filter passes over the row without a box: shown, errors', [(await read(page)).shown, seen.length], ['41', 0])
  see('state', await read(page))

  see('-- a table of crates inside a cell', '')
  seen = errors(page); await open(nested)
  await page.click('[aria-label="Select order 43"]'); await word('champion')
  expect('the inner row is not one of the orders: shown, errors', [(await read(page)).shown, seen.length], ['41', 0])
  see('state', await read(page))

  see('-- a select in the row offers "Vranja bin"', '')
  await open(choices); await word('vranja'); await page.click('#all')
  expect('limit: "the Vranja ones" now include the Champion order', (await read(page)).sent, '41 42 43')

  see('-- a button in the first row', '')
  await open(rowButton); await page.click('[aria-label="Select order 43"]')
  expect('limit: Enter on a row box presses another row\'s button', await pressed(page, () => page.press('[aria-label="Select order 43"]', 'Enter')), 'cancel-41 43')

  see('-- a stylesheet gives tr a display (did not break)', '')
  await open(grid); await page.click('[aria-label="Select order 41"]'); await word('vranja')
  expect('limit: rows stay visible, the unmatched box is disabled, too little is sent', await read(page), { header: 'clear', count: 'None chosen. 1 more ticked, set aside by the filter', sent: '', shown: '41 42 43' })

  see('-- the word cleared by Escape, then a second search (did not break)', '')
  await open(recipe); await word('champion'); await page.click('[aria-label="Select order 41"]'); await page.press('#find', 'Escape')
  see('after Escape', `${await page.inputValue('#find')} | ${JSON.stringify(await read(page))}`)
  await word('30 kg'); await page.click('[aria-label="Select order 42"]'); await word('')
  expect('gathered over two searches, filter lifted', (await read(page)).sent, '41 42')

  see('-- a longer name (did not break)', '')
  await open(swap(recipe, 'Vranja, 30 kg', 'Vranja from the lower orchard of the old monastery, second picking, 30 kg')); await word('vranja'); await page.click('#all')
  expect('longer name', (await read(page)).sent, '42 43')

  see('-- the script late: tick and press before it runs (did not break)', '')
  await open(recipe.slice(0, recipe.indexOf('<script>')))
  await page.click('[aria-label="Select order 41"]')
  expect('before the script', await pressed(page, () => page.press('[aria-label="Select order 41"]', 'Enter')), 'print 41')

  see('-- a mark of its own for the lock', '')
  await open(respect(locked)); await page.click('#all')
  expect('a locked order is left alone', (await read(page)).sent, '41 43')
})
