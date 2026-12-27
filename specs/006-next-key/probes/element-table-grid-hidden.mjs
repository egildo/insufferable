// A column hidden under the grid's one tab stop. No text fields here, so every Tab stop of the table is the grid's.
import { probe } from './browser.mjs'
import { serve, script, ready, keys, tabKey, state } from './element-table-grid-lib.mjs'

const row = (n) => `<tr><td><input type="checkbox" aria-label="box${n}"></td><th scope="row"><a href="#${n}">Order ${n}</a></th><td><button aria-label="done${n}">Done</button></td></tr>`
const table = `<insufferable-table grid><table><caption>Orders</caption><thead><tr><th><input type="checkbox" aria-label="all"></th><th>Order</th><th>Finish</th></tr></thead><tbody>${[1, 2, 3, 4].map(row).join('')}</tbody></table></insufferable-table>`
const body = `<button id="before">before</button>${table}<button id="after">after</button>`
const media = '<style>@media (width < 600px) { tr > :nth-child(1) { display: none } }</style>'
const flat = '<style>.narrow tr > :nth-child(1) { display: none } th, td { white-space: nowrap; height: 50px; box-sizing: border-box }</style>'

await probe('a column hidden under the tab stop', async ({ page, blank, engine, expect, see }) => {
  const tab = tabKey(engine)
  const open = async (style, width = 900) => { await page.setViewportSize({ width, height: 700 }); await blank(style + body); await script(page); await ready(page); await page.evaluate(() => { window.runs = 0 }) }
  const enters = async () => { await page.focus('#before'); await keys(page, tab); return (await state(page)).focus !== 'after' }
  const narrow = async () => { await page.setViewportSize({ width: 390, height: 700 }); await page.waitForTimeout(200) }
  await serve(page)
  await open('', 390); expect('no column hidden (the sentence in the document), 390 px: Tab enters', await enters(), true)
  for (const names of [[], ['box'], ['cell'], ['cell', 'hold']]) {
    const label = names.join('+') || 'as is'
    await serve(page, ...names)
    await open(media); await narrow(); expect(`${label}, window narrowed: Tab enters`, await enters(), names.length > 0)
    await open(media); await page.focus('[aria-label=box2]'); await narrow()
    const on = await state(page); await keys(page, 'ArrowDown')
    const lost = !names.length || (engine === 'chromium' && !names.includes('hold'))
    expect(`${label}, she is on the hidden cell: focus, stop, then Down`, [on.focus, on.stop, (await state(page)).focus], lost ? ['body', names.length ? 'a:Order 2' : 'box2', 'body'] : ['a:Order 2', 'a:Order 2', 'a:Order 3'])
    await open(media)
    for (let width = 890; width >= 390; width -= 10) { await page.setViewportSize({ width, height: 700 }); await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))) }
    if (names.length) see(`${label}: observer runs over 51 widths`, await page.evaluate(() => window.runs))
    for (const [how, style] of [['height changes', ''], ['no change of size', flat]]) {
      await open(style || '<style>.narrow tr > :nth-child(1) { display: none }</style>')
      const size = () => page.$eval('insufferable-table', (e) => `${e.offsetWidth}x${e.offsetHeight}`)
      const was = await size(); await page.evaluate(() => document.querySelector('insufferable-table').classList.add('narrow')); await page.waitForTimeout(200)
      see(`  hidden by a class, ${how}: size`, `${was} to ${await size()}`)
      expect(`${label}, hidden by a class, ${how}: Tab enters`, await enters(), names.includes('cell') || (names.includes('box') && how === 'height changes'))
    }
  }
  // The price of `hold`: held stays true after a cell is hidden with nothing to restore it.
  await serve(page, 'hold')
  await open(media); await page.focus('[aria-label=box2]'); await narrow(); await page.mouse.click(5, 650); await page.evaluate(() => document.querySelector('tbody').append(document.querySelector('tbody').rows[0].cloneNode(true))); await page.waitForTimeout(100)
  expect('hold alone takes back a focus she clicked away', (await state(page)).focus, 'a:Order 2')
  // A control hidden and not its cell.
  await serve(page, 'cell'); await open('<style>.narrow input[type=checkbox] { display: none }</style>')
  await page.evaluate(() => document.querySelector('insufferable-table').classList.add('narrow')); await page.waitForTimeout(150)
  expect('the control alone hidden, cell observer: Tab enters', await enters(), false)
})
