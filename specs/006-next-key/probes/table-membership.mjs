// The finding of the Quince study: a checkbox in a later cell belongs to the record, and Select all takes it.
import { probe } from './browser.mjs'

await probe('table: a second checkbox in a row', async ({ page, blank, see, expect }) => {
  await blank(`<insufferable-table><table aria-label="Fruit">
    <thead><tr><th><input type="checkbox" aria-label="Select all"></th><th>Variety</th><th>Reserved</th></tr></thead>
    <tbody>
      <tr><td><input type="checkbox" aria-label="Select Champion"></td><th scope="row">Champion</th><td><input type="checkbox" class="reserved" aria-label="Champion is reserved"></td></tr>
      <tr><td><input type="checkbox" aria-label="Select Vranja"></td><th scope="row">Vranja</th><td><input type="checkbox" class="reserved" aria-label="Vranja is reserved"></td></tr>
    </tbody></table></insufferable-table>
    <script type="module" src="/dist/components/table.js"></script>`)
  await page.waitForFunction(() => customElements.get('insufferable-table'))
  await page.getByLabel('Select all').click()
  expect('the row boxes', await page.$$eval('tbody td:first-child input', (all) => all.map((box) => box.checked)), [true, true])
  see('the reserved boxes, which Select all should leave alone', await page.$$eval('.reserved', (all) => all.map((box) => box.checked)))
})
