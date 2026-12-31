// What the recipe rests on and the scouts had not tried. Its control stands beside each case.
// 1: how many keys the grid saves, with one control in a row and with three. 2: which button Enter presses from a checkbox.
// 4: the markup copied from the recipe, block by block.
// 3: Move up beside the list, when the page redraws the whole list, by keys, by mouse and by emulated tap.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const load = async (page) => { await page.addScriptTag({ url: '/dist/components/table.js', type: 'module' }); await page.waitForFunction(() => customElements.get('insufferable-table')); await page.waitForTimeout(60) }
const rows = (n, cells) => Array.from({ length: n }, (_, i) => `<tr>${cells(i + 1)}</tr>`).join('')
const button = (n) => `<button name="finish" value="${n}">Finish</button>`

await probe('1: keys', async ({ page, blank, engine, expect }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  for (const [controls, grid, want] of [[1, false, 16], [1, true, 14], [3, false, 40], [3, true, 14]]) {
    await blank(`<button id="before">before</button><insufferable-table${grid ? ' grid' : ''}><table aria-label="Orders"><thead><tr><th>Print</th><th>Order</th><th>Done</th></tr></thead><tbody>${rows(12, (n) => `<td><input type="checkbox" aria-label="${n}"></td><th scope="row">${controls === 3 ? `<a href="#${n}">Order ${n}</a>` : `Order ${n}`}</th><td>${controls === 3 ? button(n) : ''}</td>`)}</tbody></table></insufferable-table><button id="after">after</button>`)
    await load(page); await page.focus('#before')
    let keys = 0
    const until = async (key, there) => { do { await page.keyboard.press(key); keys++ } while (keys < 80 && !await page.evaluate(there)) }
    for (const n of [2, 5, 9]) {
      if (grid && n === 2) await until(tab, 'document.activeElement.closest("table") !== null')
      await until(grid ? 'ArrowDown' : tab, `document.activeElement.ariaLabel === "${n}"`)
      await page.keyboard.press('Space'); keys++
    }
    await until(tab, 'document.activeElement.id === "after"')
    expect(`${controls} control(s) in a row, ${grid ? 'grid' : 'plain'}: keys to tick 2, 5 and 9 and leave`, [keys, await page.$$eval(':checked', (all) => all.map((e) => e.ariaLabel).join())], [want, '2,5,9'])
  }
})

await probe('2: Enter on a checkbox', async ({ page, blank, expect }) => {
  for (const grid of [false, true]) for (const [how, first] of [['no button before the table', ''], ['Print before the table', '<button name="do" value="print">Print</button>']]) {
    await blank(`<form>${first}<insufferable-table${grid ? ' grid' : ''}><table aria-label="Orders"><thead><tr><th>Print</th><th>Done</th></tr></thead><tbody>${rows(3, (n) => `<td><input type="checkbox" name="order" value="${n}"></td><td>${button(n)}</td>`)}</tbody></table></insufferable-table></form>`)
    await load(page)
    await page.evaluate(() => { window.got = 'nothing'; document.forms[0].addEventListener('submit', (e) => { e.preventDefault(); got = `${e.submitter?.name}=${e.submitter?.value}` }) })
    await page.focus('[value="3"]'); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
    expect(`${grid ? 'grid' : 'plain'}, ${how}: Enter on row 3's checkbox presses`, await page.evaluate(() => got), first ? 'do=print' : 'finish=1')
  }
})

const redrawn = async (page, blank, inside) => {
  await blank('<form><ol></ol><button name="move" value="up">Move up</button></form><div style="height:900px"></div>')
  await page.evaluate((inside) => {
    const names = [...'ABCDE'], list = document.querySelector('ol')
    window.order = () => names.join('')
    const draw = (chosen) => { list.innerHTML = names.map((n) => inside ? `<li>${n} <button name="up" value="${n}">Move ${n} up</button></li>` : `<li><label><input type="radio" name="row" value="${n}" ${n === chosen ? 'checked' : ''}> ${n}</label></li>`).join('') }
    document.forms[0].addEventListener('submit', (e) => {
      e.preventDefault()
      const n = inside ? e.submitter.value : new FormData(e.target).get('row'), at = names.indexOf(n)
      if (at > 0) names.splice(at - 1, 2, n, names[at - 1])
      draw(n)
    })
    draw('D')
  }, inside)
}
const press = async (page, how, name) => {
  const target = page.getByRole('button', { name, exact: true }), box = await target.boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2
  if (how === 'keys') await target.focus()
  if (how === 'mouse') await page.mouse.move(x, y)
  for (let i = 0; i < 3; i++) {
    if (how === 'keys') await page.keyboard.press('Enter')
    if (how === 'mouse') { await page.mouse.down(); await page.mouse.up() }
    if (how === 'tap') await page.touchscreen.tap(x, y)
    await page.waitForTimeout(150)
  }
  return page.evaluate(() => order())
}
await probe('3: Move up, the list redrawn whole', async ({ page, blank, expect }) => {
  for (const how of ['keys', 'mouse', 'tap']) {
    await redrawn(page, blank, false)
    expect(`${how}: one button beside the list`, await press(page, how, 'Move up'), 'DABCE')
    await redrawn(page, blank, true)
    expect(`${how}: a button in every row (control)`, await press(page, how, 'Move D up'), 'ABDCE')
  }
}, { hasTouch: true })

const recipe = readFileSync(new URL('../recipes/read-work-or-write.md', import.meta.url), 'utf8')
const [read, heading, work, write, first] = [...recipe.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1].replaceAll('/node_modules/insufferable/dist', '/dist'))
const css = recipe.match(/```css\n([\s\S]*?)```/)[1]
await probe('4: the markup of the recipe', async ({ page, blank, engine, see, expect, ax }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const keys = async (...all) => { for (const key of all) { await page.keyboard.press(key); await page.waitForTimeout(40) } }
  const catching = () => page.evaluate(() => { window.got = []; addEventListener('submit', (e) => { e.preventDefault(); got.push(String(new URLSearchParams(new FormData(e.target, e.submitter)))) }) })
  await blank(read, { css: false })
  expect('read: row headers in the tree', ((await ax('table')).match(/rowheader "/g) ?? []).length, 3)

  const sorting = read.replace('<th scope="col">Kilograms</th>', heading.trim()).replace(/<table>/, '<form><insufferable-table><table>').replace('</table>', '</table></insufferable-table><button>Save</button></form>')
  await blank(sorting); await load(page)
  const names = () => page.$$eval('table tr > :first-child', (all) => all.slice(1).map((e) => e.textContent).join())
  await page.click('thead button'); const up = await names(); await page.click('thead button')
  expect('order: inside a form, up and down', [up, await names()], ['Vranja,Champion,Total', 'Champion,Vranja,Total'])
  // Without its type, the title sends the form until the script writes it.
  const untyped = sorting.replace('type="button"', '')
  for (const [how, html, sent] of [['no script, no type: the title sends the form', untyped, 1], ['no script, control: with the type it sends nothing', sorting, 0]]) {
    await blank(html); await catching(); await page.click('thead button'); await page.waitForTimeout(100)
    expect(`order, ${how}`, await page.evaluate(() => got.length), sent)
  }
  await blank(untyped); await load(page); await catching(); await page.click('thead button')
  expect('order, with the script, no type: sorted, nothing sent', [await page.$eval('th[aria-sort]', (h) => h.ariaSort), await page.evaluate(() => got.length)], ['ascending', 0])

  await blank(work + '<button id="after">after</button>'); await page.waitForFunction(() => customElements.get('insufferable-table')); await page.waitForTimeout(100)
  await catching()
  await page.focus('[name=do]'); await keys(tab, 'ArrowDown', 'Space', 'ArrowDown', 'End', 'Enter')
  expect('work: tick 41, finish 42', await page.evaluate(() => got), ['order=41&finish=42'])
  await keys(tab); expect('work: one Tab stop, then out', await page.evaluate(() => document.activeElement.id), 'after')

  await blank(write, { css: false }); await catching()
  await page.fill('[name=champion]', ''); await page.focus('[name=vranja]'); await keys('Enter')
  expect('write: refused, at the empty field', [await page.evaluate(() => got), await page.evaluate(() => document.activeElement.name)], [[], 'champion'])
  await page.keyboard.type('1,5'); await keys('Enter')
  expect('write: saved whole, the comma as written', await page.evaluate(() => got), ['vranja=9&champion=1%2C5'])
  expect('write: named by row and column', await page.getByRole('textbox', { name: 'Champion Kilograms', exact: true }).count(), 1)

  await blank(first, { css: false })
  await page.check('[value="43"]'); await page.getByRole('button', { name: 'Move up' }).focus(); await keys('Enter', 'Enter', 'Enter')
  expect('first: at the top, said, the focus kept', await page.evaluate(() => [[...document.querySelectorAll('input')].map((i) => i.value).join(), document.querySelector('output').value, document.activeElement.value]), ['43,41,42', 'Order 43 is 1 of 3.', 'up'])
  await page.check('[value="41"]'); await page.getByRole('button', { name: 'Move down' }).click()
  expect('first: down', await page.$eval('output', (o) => o.value), 'Order 41 is 3 of 3.')

  const wide = `<style>${css}</style><insufferable-table style="width:200px" tabindex="0" role="region" aria-labelledby="c"><table><caption id="c">Weeks</caption><thead><tr><th>Name</th>${'<th>Week of the year</th>'.repeat(6)}</tr></thead><tbody><tr><th scope="row">Vranja</th>${'<td>12</td>'.repeat(6)}</tr></tbody></table></insufferable-table>`
  const held = () => page.evaluate(() => { const box = document.querySelector('insufferable-table'); box.scrollLeft = 150; return box.scrollLeft > 50 && [...document.querySelectorAll('tr > :first-child')].every((e) => { const r = e.getBoundingClientRect(); return Math.abs(r.left - box.getBoundingClientRect().left) < 1 && e.contains(document.elementFromPoint(r.left + 15, r.top + r.height / 2)) }) })
  await blank(wide); await load(page); expect('wide: the names are held', await held(), true)
  await blank(wide.replace(/<style>[^]*?<\/style>/, '')); await load(page); expect('wide, control: without the CSS they go', await held(), false)
})
