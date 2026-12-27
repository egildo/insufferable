// A date under the variety's name: which fact does "Variety" sort by? node specs/006-next-key/probes/recipe-read-work-or-write-date.mjs
// The key is the first <data> or <time> anywhere in the cell. The control is the same table without the date.
// Expected today, and to be turned over when the table is repaired: with the date, the column sorts by date.
import { probe } from './browser.mjs'

const jars = [['Vranja', '2026-10-02'], ['Champion', '2026-11-20'], ['Meech', '2026-10-28']] // in no order, neither by name nor by date
const page0 = (cell) => `<insufferable-table><table aria-label="Jars"><thead><tr><th scope="col" aria-sort="none"><button type="button">Variety</button></th></tr></thead>
<tbody>${jars.map((jar) => `<tr><td>${cell(...jar)}</td></tr>`).join('')}</tbody></table></insufferable-table>`
const ways = {
  'control: the name alone': [(name) => `<b>${name}</b>`, 'Champion Meech Vranja'],
  'a time under the name': [(name, day) => `<b>${name}</b><br><time datetime="${day}">${day}</time>`, 'Vranja Meech Champion'],
  'a data round the name, before the time': [(name, day) => `<b><data value="${name}">${name}</data></b><br><time datetime="${day}">${day}</time>`, 'Champion Meech Vranja'],
}

await probe('a date under the name', async ({ page, blank, expect }) => {
  for (const [how, [cell, order]] of Object.entries(ways)) {
    await blank(page0(cell))
    await page.addScriptTag({ url: '/dist/components/table.js', type: 'module' })
    await page.waitForFunction(() => customElements.get('insufferable-table'))
    await page.getByRole('button', { name: 'Variety' }).click()
    expect(`${how}: the mark, the order`, await page.evaluate(() => [document.querySelector('th').getAttribute('aria-sort'), [...document.querySelectorAll('tbody b')].map((b) => b.textContent).join(' ')]), ['ascending', order])
  }
})
