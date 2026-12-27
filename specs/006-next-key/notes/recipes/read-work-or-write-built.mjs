// The stranger's probe over read-work-or-write-built.html.
import { probe } from '../../probes/browser.mjs'

const path = '/specs/006-next-key/notes/recipes/read-work-or-write-built.html'
const active = () => { const e = document.activeElement; return e === document.body ? 'body' : (e.getAttribute('aria-label') || e.value && `${e.name || e.tagName}=${e.value}` || e.textContent.trim().slice(0, 30) || e.name || e.tagName) }

await probe('built', async ({ page, base, engine, see, expect }) => {
  const at = () => page.evaluate(active)
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const press = async (...keys) => { for (const k of keys) await page.keyboard.press(k === 'Tab' ? tab : k) }
  const load = async () => { await page.goto(base + path); await page.waitForSelector('insufferable-table[grid][role], insufferable-table[grid] [role=grid]', { state: 'attached' }) }
  const col = () => page.$$eval('#stock tbody th, #stock tfoot th', (c) => c.map((e) => e.textContent))
  const marks = () => page.$$eval('#stock thead th', (c) => c.map((e) => e.getAttribute('aria-sort')))
  const kg = () => page.click('#stock thead th:nth-child(3) button')
  await load()

  // read and sort
  await kg(); see('sorted once', await col()); await kg(); see('sorted twice', await col()); see('marks', await marks())
  expect('total last', (await col()).at(-1), 'Total')
  expect('sorting saved nothing', await page.getAttribute('#note', 'data-saved'), null)
  await page.click('#add'); see('after add', [await col(), await marks()])
  await kg(); see('press after add', [await col(), await marks()])
  await page.fill('#note input', 'x'); await press('Enter')
  expect('Enter in the note saves once', await page.getAttribute('#note', 'data-saved'), '1')

  // the app cancels --sort: guessed as a command event on the element
  await load()
  await page.evaluate(() => { window.got = []; document.addEventListener('command', (e) => { got.push([e.command, e.target.id || e.target.tagName]); e.preventDefault() }, true) })
  const before = await col(); await kg()
  see('command events seen', await page.evaluate(() => got))
  expect('cancelled: rows stay', await col(), before)
  expect('cancelled: mark stays', await marks(), ['none', 'none', 'none'])

  // grid
  await load()
  see('grid attributes', await page.evaluate(() => [...document.querySelectorAll('#work [role=grid]')].map((e) => e.tagName)))
  expect('one tabindex 0', await page.locator('#work [tabindex="0"]').count(), 1)
  await page.focus('#work [name=do]'); await press('Tab'); see('Tab in lands on', await at())
  await press('ArrowDown', 'Space', 'ArrowDown', 'ArrowRight'); see('before Enter', await at())
  expect('41 ticked', await page.isChecked('#work [value="41"][type=checkbox]'), true)
  await press('Enter'); await page.waitForTimeout(300); see('url', page.url().replace(base, ''))

  // count the keys: 2, 5 and 9 of twelve, then leave
  const count = async () => {
    await page.focus('#work [name=do]'); let n = 0
    const inside = () => page.evaluate(() => !!document.activeElement.closest('#work table'))
    const go = async (k) => { await press(k); n++ }
    const grid = await page.locator('#work [role=grid]').count()
    await go('Tab')
    if (grid) { for (const steps of [2, 3, 4]) { for (let i = 0; i < steps; i++) await go('ArrowDown'); await go('Space') } await go('Tab') }
    else while (await inside() && n < 60) { if (['Print order 42', 'Print order 45', 'Print order 49'].includes(await at())) await go('Space'); await go('Tab') }
    return [n, await page.$$eval('#work :checked', (c) => c.map((e) => e.value)), await at()]
  }
  await load(); see('keys, grid [count, ticked, ends on]', await count())
  await load(); await page.evaluate(() => document.querySelector('#work insufferable-table').removeAttribute('grid'))
  expect('no grid: no role', await page.locator('#work [role=grid]').count(), 0)
  expect('no grid: no tabindex', await page.locator('#work table [tabindex]').count(), 0)
  see('keys, plain', await count())

  // Enter on a box; finish a row
  await load()
  await page.focus('#work input[value="43"]'); await press('Space', 'Enter')
  expect('Enter on a box prints', await page.getAttribute('#work', 'data-printed'), '43')
  expect('nothing finished', await page.locator('#work tbody tr').count(), 12)
  await load(); await page.focus('#work [name=do]'); await press('Tab', 'ArrowDown', 'ArrowDown', 'ArrowRight', 'ArrowRight'); see('on', await at()); await press('Enter')
  await page.waitForTimeout(200); expect('grid: focus after finish', await at(), 'Finish order 43')
  await load(); await page.evaluate(() => document.querySelector('#work insufferable-table').removeAttribute('grid'))
  await page.focus('#work button[value="42"]'); await press('Enter'); await page.waitForTimeout(200); see('plain: focus after finish', await at())

  // written
  await load()
  await page.focus('[name=vranja]'); await press('ArrowDown'); expect('Down stays', await at(), 'vranja=9')
  await press('Tab'); see('Tab goes to', await at())
  await page.fill('[name=champion]', ''); await page.focus('[name=leskovac]'); await press('Enter')
  expect('refused', await page.getAttribute('#weights', 'data-saved'), null)
  see('focus after refusal', await page.evaluate(() => document.activeElement.name))
  see('names', await page.locator('#weights').ariaSnapshot())

  // queue
  await load()
  const order = () => page.$$eval('#queue li', (c) => c.map((e) => e.textContent.trim().slice(-2)).join())
  await page.click('#queue [value=up]'); see('Move up with nothing chosen', [await order(), await at()])
  await page.check('#queue [value="44"]')
  const box = await page.locator('#queue button[value=up]').boundingBox()
  for (let i = 0; i < 3; i++) await page.mouse.click(box.x + 5, box.y + 5)
  expect('three places up', await order(), '44,41,42,43')
  see('output', await page.textContent('#queue output'))
  await load(); await page.check('#queue [value="43"]'); await page.focus('#queue [value="43"]'); await press('Enter')
  see('Enter on a radio', [await order(), await page.textContent('#queue output'), await at()])

  // wide, narrow
  await page.setViewportSize({ width: 390, height: 700 }); await load()
  const wide = () => page.evaluate(() => { const e = document.querySelector('#wide'), n = e.querySelector('tbody th'), f = e.querySelector('tfoot th'); return { scrolls: e.scrollWidth > e.clientWidth, page: document.documentElement.scrollWidth, name: Math.round(n.getBoundingClientRect().width), x: [Math.round(n.getBoundingClientRect().x), Math.round(f.getBoundingClientRect().x)], at: e.scrollLeft, bg: getComputedStyle(n).backgroundColor, box: e.clientWidth } })
  see('wide', await wide())
  await page.focus('#wide'); for (let i = 0; i < 5; i++) await press('ArrowRight'); await page.waitForTimeout(400)
  see('after arrows', await wide())

  // before the script
  await page.route('**/table.js', (r) => r.abort()); await page.goto(base + path)
  await kg(); expect('no script: rows stay', await col(), ['Vranja', 'Champion', 'Leskovac', 'Total'])
  await page.focus('#work [name=do]'); await press('Tab'); see('no script: Tab', await at())
  await page.unroute('**/table.js')
})

await probe('built: second look', async ({ page, base, engine, see, expect }) => {
  const at = () => page.evaluate(active)
  const load = async () => { await page.goto(base + path); await page.waitForSelector('#work [role=grid]', { state: 'attached' }) }
  // control: the same page served with sort buttons that have no type
  await page.route('**/read-work-or-write-built.html', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replaceAll('<th scope="col" aria-sort="none"><button type="button">', '<th scope="col" aria-sort="none"><button>') }) })
  await load()
  expect('control is untyped', await page.locator('#stock th button[type]').count(), 0)
  await page.click('#stock thead th:nth-child(3) button')
  see('untyped: rows after a press', await page.$$eval('#stock tbody th', (c) => c.map((e) => e.textContent)))
  see('untyped: saves after a press', await page.getAttribute('#note', 'data-saved'))
  await page.fill('#note input', 'x'); await page.press('#note input', 'Enter')
  see('untyped: saves after Enter', await page.getAttribute('#note', 'data-saved'))
  await page.unroute('**/read-work-or-write-built.html')

  await load(); await page.focus('#work button[value="52"]'); await page.press('#work button[value="52"]', 'Enter'); await page.waitForTimeout(200)
  see('grid: focus after finishing the last row', await at())

  await page.setViewportSize({ width: 390, height: 700 }); await load()
  await page.focus('#wide'); for (let i = 0; i < 10; i++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(150) }
  see('arrows, scrollLeft', await page.$eval('#wide', (e) => e.scrollLeft))
  await page.$eval('#wide', (e) => { e.scrollLeft = 200 })
  see('x after scrolling [corner, name, Total, caption]', await page.$eval('#wide', (e) => ['thead th', 'tbody th', 'tfoot th', 'caption'].map((s) => Math.round(e.querySelector(s).getBoundingClientRect().x))))
})
