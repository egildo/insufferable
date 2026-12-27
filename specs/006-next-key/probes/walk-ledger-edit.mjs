// The ledger walk's hypothetical: a value changed in a cell. Probe's own markup. ENGINES=chromium,firefox,webkit
import { probe } from './browser.mjs'

const engines = (process.env.ENGINES ?? 'chromium,firefox,webkit').split(',')
const rows = [['41', 12], ['42', 8], ['43', 105]]
const table = (attr, cellOf) => `<button>before</button><insufferable-table ${attr} lang="en"><table aria-label="Orders">
  <thead><tr><th scope="col">Order</th><th scope="col" class="numeric" aria-sort="none"><button>Kilograms</button></th></tr></thead>
  <tbody>${rows.map(([n, kg]) => `<tr><th scope="row"><a href="#o${n}">Order ${n}</a></th>${cellOf(n, kg)}</tr>`).join('')}</tbody></table></insufferable-table>
  <button id="after">after</button><script type="module" src="/dist/components/table.js"></script>`

await probe('ledger: an editable cell', async ({ page, blank, engine, see, expect, ax }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const press = async (...keys) => { for (const k of keys) await page.keyboard.press(k) }
  const at = () => page.evaluate(() => {
    const e = document.activeElement
    const cell = e.closest('td,th')
    return cell ? `${e.tagName.toLowerCase()} r${cell.parentElement.rowIndex} c${cell.cellIndex}${e.value !== undefined ? ` value=${e.value}` : ''}` : `${e.tagName.toLowerCase()} ${e.textContent}`
  })
  const open = async (attr, cellOf) => { await blank(table(attr, cellOf)); await page.waitForFunction(() => customElements.get('insufferable-table')) }
  const values = () => page.$$eval('tbody tr', (all) => all.map((r) => `${r.cells[0].textContent.slice(6)}:${r.querySelector('input')?.value ?? r.cells[1].textContent.trim()}`).join(' '))
  const stops = async () => {
    await page.locator('button', { hasText: 'before' }).focus()
    let n = 0
    for (; n < 20; n++) { await press(tab); if (await page.evaluate(() => document.activeElement.id === 'after')) break }
    return n
  }

  console.log(' -- a number input in each cell, grid')
  const input = (n, kg) => `<td><input type="number" aria-label="Kilograms, order ${n}" value="${kg}"></td>`
  await open('grid', input)
  see('tree', await ax('tbody tr'))
  see('Tab stops from before to after', await stops())
  await page.locator('tbody a').first().focus()
  await press('ArrowRight'); see('Right from the link', await at())
  await press('Enter'); see('Enter on the cell', await at())
  await press('F2'); see('F2', await at())
  await press('7'); see('typing 7 on the cell', `${await at()} | ${await values()}`)
  await press(tab); see('Tab', await at())
  await press('ArrowUp'); see('Up in the input', await at())
  await press('ArrowDown', 'ArrowDown'); see('Down Down in the input', await at())
  await press('Escape'); see('Escape', await at())
  await press('Enter'); see('Enter', await at())
  await press(engine === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab'); see('Shift+Tab', await at())
  await press('ArrowDown'); see('Down from the cell', await at())

  console.log(' -- sort a column of inputs')
  await open('', input)
  await page.locator('input').first().fill('200')
  await page.getByRole('button', { name: 'Kilograms' }).click()
  see('after sort', await values())
  expect('inputs sort by value', await values(), '42:8 43:105 41:200')
  console.log('    control: the same column as data elements')
  await open('', (n, kg) => `<td><data value="${kg}">${kg}</data></td>`)
  await page.getByRole('button', { name: 'Kilograms' }).click()
  expect('data cells sort by value', await values(), '42:8 41:12 43:105')

  console.log(' -- contenteditable on the td itself, grid')
  for (const attr of ['grid', '']) {
    await open(attr, (n, kg) => `<td contenteditable="true" aria-label="Kilograms, order ${n}">${kg}</td>`)
    await page.locator('a').first().focus()
    if (attr) await press('ArrowRight')
    else await press(tab)
    see(`${attr || 'no grid'}: at the cell`, await at())
    await press('ArrowRight')
    see(`${attr || 'no grid'}: Right, a caret key`, await at())
    await page.locator('td').first().focus()
    await press('5')
    see(`${attr || 'no grid'}: type 5 in the cell`, `${await at()} | ${await values()}`)
  }
  console.log(' -- contenteditable inside the cell, grid')
  await open('grid', (n, kg) => `<td><span contenteditable="true" role="textbox" aria-label="Kilograms, order ${n}">${kg}</span></td>`)
  await page.locator('span').first().click()
  await press('ArrowLeft', '5')
  see('click, Left, type 5', `${await at()} | ${await values()}`)

  console.log(' -- the app saves on change and re-renders the row while focus has moved on')
  await open('grid', input)
  await page.evaluate(() => document.addEventListener('change', ({ target }) => {
    setTimeout(() => { const row = target.closest('tr'); row.outerHTML = row.outerHTML.replace(/value="\d+"/, `value="${target.value}"`) }, 400)
  }))
  await page.locator('input').first().click()
  await press('ControlOrMeta+a', '9', tab)
  see('after Tab out of the input', await at())
  await page.waitForTimeout(700)
  see('after the late re-render', `${await at()} | ${await values()}`)
}, { engines })
