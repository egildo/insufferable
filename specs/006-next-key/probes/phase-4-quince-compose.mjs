// A grid with a menu and a combobox in its cells, confirm dialog, pagination, a grid in a dialog.
import { probe } from './browser.mjs'
const script = (...n) => n.map((x) => `<script type="module" src="/dist/components/${x}.js"></script>`).join('')
const rows = (ids) => ids.map((i) => `<tr data-id="${i}"><td><input type="checkbox" aria-label="Select ${i}"></td><td>Order ${i}</td>
<td><insufferable-combobox results="Results: {n}"><input list="v" aria-label="Variety of ${i}" value="Vranja"></insufferable-combobox></td>
<td><button type="button" aria-label="Actions ${i}" commandfor="m${i}" command="toggle-popover">Actions</button><insufferable-menu id="m${i}" popover><button type="button" data-do="remove">Remove</button><button type="button" data-do="ask">Remove, asking</button></insufferable-menu></td></tr>`).join('')
const html = `${script('table', 'menu', 'combobox')}
<datalist id="v"><option value="Champion"><option value="Vranja"></datalist>
<insufferable-table grid id="t"><table aria-label="Orders"><thead><tr><th><input type="checkbox" aria-label="Select all"></th><th>Order</th><th>Variety</th><th>Actions</th></tr></thead><tbody></tbody></table></insufferable-table>
<button type="button" id="next">Next page</button> <button type="button" id="later">After</button>
<dialog id="ask" aria-label="Remove?"><form method="dialog"><button value="no" autofocus>Keep</button> <button value="yes">Remove</button></form></dialog>
<button type="button" id="openbox" commandfor="box" command="show-modal">Open</button>
<dialog id="box" aria-label="In a dialog"><insufferable-table grid id="d"><table aria-label="Inside"><thead><tr><th>Name</th><th>Act</th></tr></thead><tbody><tr><td>A</td><td><button type="button">Done A</button></td></tr><tr><td>B</td><td><button type="button">Done B</button></td></tr><tr><td>C</td><td><button type="button">Done C</button></td></tr></tbody></table></insufferable-table><button type="button" commandfor="box" command="close">Close</button></dialog>`

await probe('grid in composition', async ({ page, base, see, expect, blank }) => {
  await blank(html)
  await page.evaluate((all) => {
    window.ROWS = all
    const body = document.querySelector('#t tbody')
    window.draw = (ids) => { body.innerHTML = ids.map((i) => all[i]).join('') }
    draw([1, 2, 3, 4])
    let asked
    document.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-do]')
      if (b?.dataset.do === 'remove') b.closest('tr').remove()
      if (b?.dataset.do === 'ask') { asked = b.closest('tr'); document.querySelector('#ask').showModal() }
      const d = e.target.closest('#d tbody button'); if (d) d.closest('tr').remove()
    })
    document.querySelector('#ask').addEventListener('close', (e) => { if (e.target.returnValue === 'yes') asked.remove(); e.target.returnValue = '' })
    document.querySelector('#next').addEventListener('click', () => draw([5, 6, 7, 8]))
    window.f = () => { let e = document.activeElement; if (!e || e === document.body) return 'body'; return `${e.tagName} ${e.getAttribute('aria-label') ?? e.textContent.trim().slice(0, 20)}${e.closest('tr[data-id]') ? ' row ' + e.closest('tr').dataset.id : ''}` }
  }, Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map((i) => [i, rows([i])])))
  const f = () => page.evaluate(() => window.f())
  const press = async (...k) => { for (const x of k) { await page.keyboard.press(x); await page.waitForTimeout(60) } }
  const at = (sel) => page.locator(sel).focus()

  await at('[aria-label="Actions 2"]'); await press('Enter'); see('menu open', await f())
  await press('Enter'); await page.waitForTimeout(100); expect('menu Remove: focus on next row, same column', await f(), 'BUTTON Actions 3 row 3')
  await press('Enter', 'ArrowDown', 'Enter'); see('confirm open', await f())
  await press('Enter'); await page.waitForTimeout(100); expect('Keep: back to the opener', await f(), 'BUTTON Actions 3 row 3')
  await press('Enter', 'ArrowDown', 'Enter'); await at('#ask button[value=yes]'); await press('Enter'); await page.waitForTimeout(150); expect('confirmed: next row', await f(), 'BUTTON Actions 4 row 4')
  // the row goes while the dialog is open
  await press('Enter', 'ArrowDown', 'Enter'); await page.evaluate(() => document.querySelector('tr[data-id="4"]').remove()); await page.waitForTimeout(100); expect('row goes under an open dialog: focus stays in it', await f(), 'BUTTON Keep'); await press('Enter'); see('after closing', await f())

  // pagination
  await page.evaluate(() => draw([1, 2, 3, 4]))
  await at('[aria-label="Select 2"]'); await press('Space'); await at('#next'); await press('Enter'); await page.waitForTimeout(100)
  expect('next page by key: focus stays', await f(), 'BUTTON Next page')
  see('header box after page', await page.evaluate(() => { const a = document.querySelector('#t thead input'); return [a.checked, a.indeterminate] }))
  await press('Shift+Tab'); see('Shift+Tab into the new page', await f())
  await page.evaluate(() => draw([1, 2, 3, 4])); await page.waitForTimeout(60)
  await at('[aria-label="Select 3"]'); await page.click('#next'); await page.waitForTimeout(100); see('next page by pointer', await f())

  // combobox in a cell
  await page.evaluate(() => draw([1, 2, 3, 4])); await page.waitForTimeout(60)
  await at('[aria-label="Select 2"]'); await press('ArrowRight', 'ArrowRight'); see('arrows onto combobox cell', await f())
  await press('ArrowDown'); see('Down from that cell', await f()); await press('ArrowUp', 'Tab'); see('Tab into the field', await f())
  await press('Control+a', 'Backspace', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp'); see('in the list', await f()); await press('Escape'); see('Escape', await f())
  await press('ArrowDown', 'Enter'); see('chosen', [await f(), await page.inputValue('[aria-label="Variety of 2"]')])
  await page.evaluate(() => { const r = document.querySelector('tr[data-id="2"]'); r.outerHTML = window.ROWS[2] }); await page.waitForTimeout(100); see('row redrawn under the field', await f())
  await press('ArrowRight'); see('then Right', await f())
  await at('#later'); await page.evaluate(() => draw([1, 2, 3, 4])); await page.waitForTimeout(100); expect('redrawn with focus after', await f(), 'BUTTON After')

  // grid in a dialog
  await at('#openbox'); await press('Enter'); see('dialog opens on', await f())
  await at('#d tbody tr:nth-child(2) button'); await press('Enter'); await page.waitForTimeout(80); expect('Done B in dialog', await f(), 'BUTTON Done C')
  await press('Escape'); await page.waitForTimeout(80); expect('Escape', await f(), 'BUTTON Open')
  await page.evaluate(() => document.querySelector('#d tbody tr').remove()); await page.waitForTimeout(80); expect('row removed while shut', await f(), 'BUTTON Open')
  await press('Enter'); see('reopened on', await f()); see('stops', await page.evaluate(() => [...document.querySelectorAll('#d [tabindex="0"]')].map((e) => e.textContent || e.tagName)))
  await press('Enter'); await page.waitForTimeout(80); see('Enter at once', await f())
  await page.evaluate(() => { document.querySelector('#d tbody').innerHTML = '' }); await page.waitForTimeout(80); see('dialog grid emptied', await f())
  await press('Escape'); see('Escape from emptied', await f())
}, { viewport: { width: 900, height: 700 } })
