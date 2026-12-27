// Breaks recipes/what-else.md with changes to the content that an author might make. The markup is copied out of the recipe.
// Every break has its control: the same steps on the recipe as written.
// An `expect` states what happens now. A line that begins `limit` is a break that still works, and the recipe warns of it.
// Run: node specs/006-next-key/probes/recipe-what-else-break.mjs
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const text = readFileSync(new URL('../recipes/what-else.md', import.meta.url), 'utf8')
const recipe = [...text.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1].replaceAll('/node_modules/insufferable/', '/')).join('\n')
const change = (from, to, source = recipe) => { if (!source.includes(from)) throw new Error(`the recipe no longer holds ${from}`); return source.replace(from, to) }

await probe('breaking what-else', async ({ page, blank, see, expect }) => {
  let errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const wait = () => page.waitForTimeout(200)
  const load = async (html = recipe) => { errors = []; await blank(html, { css: false }); await page.waitForFunction(() => customElements.get('insufferable-menu') && customElements.get('insufferable-combobox')); await wait() }
  const said = () => page.textContent('#said')
  const open = () => page.evaluate(() => [...document.querySelectorAll('[popover]:popover-open, dialog[open]')].map((el) => el.id || el.className).join())
  const right = async (selector) => { const r = await page.locator(selector).first().boundingBox(); const at = { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; await page.mouse.move(at.x, at.y); await page.mouse.down({ button: 'right' }); await page.mouse.up({ button: 'right' }); await wait(); return at }
  const spy = () => page.evaluate(() => { window.cancelled = null; addEventListener('contextmenu', (e) => { window.cancelled = e.defaultPrevented; e.preventDefault() }) })
  const ada = '[data-order="Ada"] td >> nth=0', bruno = '[data-order="Bruno"] td >> nth=0'

  console.log(' 1. a second popover in the row, before Actions (a Note)')
  const note = change('<th scope="row">Ada</th>', '<th scope="row">Ada <button commandfor="note-ada" command="toggle-popover">Note</button><div id="note-ada" popover>Rings twice.</div></th>')
  await load(); await right(ada); expect('control: right-click on Ada', await open(), 'm-ada')
  await load(note); await right(ada); expect('right-click on Ada opens', await open(), 'm-ada')
  await load(note); await page.focus('[commandfor="m-ada"]'); await page.keyboard.press('Shift+F10'); await wait(); expect('Shift+F10 on Actions opens', await open(), 'm-ada')

  console.log(' 2. the name becomes a link')
  const link = change('<th scope="row">Ada</th>', '<th scope="row"><a href="#storing">Ada</a></th>')
  await load(link); await page.focus('[data-order="Ada"] a'); await page.keyboard.press('p'); await wait(); expect('P on the link says nothing', await said(), '')
  await load(link); await spy(); await right('[data-order="Ada"] a'); expect('pointer on the link keeps the browser menu', await page.evaluate(() => cancelled), false)
  await load(link); await page.focus('[data-order="Ada"] a'); await page.keyboard.press('Shift+F10'); await wait(); expect('Shift+F10 on the link leaves the browser menu', await open(), '')

  console.log(' 3. a second copy: the app duplicates the row, as the Duplicate command says')
  await load(); await page.evaluate(() => { const row = document.querySelector('[data-order="Ada"]'); const copy = row.cloneNode(true); copy.dataset.order = 'Ada (copy)'; row.after(copy) })
  await wait(); await page.locator('tbody tr').nth(1).locator('[commandfor]').first().click(); await wait()
  expect('limit, one id twice: the copy button opens a menu in row', await page.evaluate(() => document.querySelector('insufferable-menu:popover-open')?.closest('tr').dataset.order), 'Ada')
  await page.keyboard.press('Enter'); await wait(); expect('limit: Enter then says', await said(), "Duplicate: Ada's order.")

  console.log(' 4. a second table')
  const tbody = recipe.match(/<table aria-labelledby="orders">[\s\S]*?<\/table>/)[0]
  const two = change('<h2>Printing</h2>', tbody.replaceAll('m-ada', 'n-ada').replaceAll('m-bruno', 'n-bruno').replaceAll('data-order="', 'data-order="Next ') + '<h2>Printing</h2>')
  await load(two); await page.focus('[commandfor="n-ada"]'); await page.keyboard.press('p'); await wait(); expect('P on a second-table button says', await said(), "Mark as paid: Next Ada's order.")
  await spy(); await right('[data-order="Next Ada"] td >> nth=0'); expect('right-click in the second table: cancelled, open', [await page.evaluate(() => cancelled), await open()], [true, 'n-ada'])

  console.log(' 5. a row with no commands / a paid row without Mark as paid')
  const bare = change('<button type="button" commandfor="m-ada" command="toggle-popover" aria-label="Actions for Ada\'s order">Actions</button>', '').replace(/<insufferable-menu id="m-ada"[\s\S]*?<\/insufferable-menu>/, '')
  if (bare.includes('m-ada')) throw new Error('the recipe no longer holds the menu as it was')
  await load(bare); await spy(); await right(ada); expect('no button and no menu: cancelled, errors', [await page.evaluate(() => window.cancelled), errors], [false, []])
  const paid = change('<button type="button" data-does="Mark as paid">Mark as paid <kbd>P</kbd></button>', '')
  await load(paid); await page.focus('[commandfor="m-ada"]'); await page.keyboard.press('p'); await wait(); expect('paid row, P: errors', errors, [])

  console.log(' 6. the search is given a row command')
  const search = change('<option value="Print">', '<option value="Delete"><option value="Print">')
  await load(search); await page.focus('[commandfor="find"]'); await page.keyboard.press('Enter'); await wait(); await page.keyboard.type('Delete'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await wait()
  expect('Find a command, Delete, picks no order by itself', [await open(), await page.textContent('#ask-title')], ['find', 'Delete this order?'])

  console.log(' 8. the app script is late or refused')
  await load(recipe.replace(/<script type="module">[\s\S]*?<\/script>/g, ''))
  await page.click('[commandfor="m-bruno"]'); await wait(); await page.click('#m-bruno [data-does="Delete"]'); await wait()
  expect('limit: Delete before the app script asks, and names nobody', [await open(), await page.textContent('#ask-title')], ['ask', 'Delete this order?'])

  console.log(' 10. the popover of links is the last thing on the page')
  const only = recipe.match(/<p><button type="button" commandfor="pages"[\s\S]*?<\/nav>\s*<\/div>/)[0] + recipe.match(/<script type="module">\s*const pages[\s\S]*?<\/script>/)[0]
  await blank(only, { css: false }); await page.focus('[commandfor="pages"]'); await page.keyboard.press('Enter'); await wait()
  for (let i = 0; i < 4; i++) { await page.keyboard.press(page.context().browser().browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab'); await wait() }
  expect('limit: after Tab past the last link, open', await open(), 'pages')
}, { viewport: { width: 1000, height: 1200 } })
