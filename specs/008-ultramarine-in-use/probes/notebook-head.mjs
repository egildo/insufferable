// Bare kit: where the words of four header cells start. Text, sorting text, sorting numeric, numeric. Three engines.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/notebook-head.mjs
import { probe } from '../../006-next-key/probes/browser.mjs'

await probe('sort header baseline', async ({ page, see, blank }) => {
  await blank(`<script type="module" src="/dist/components/table.js"></script>
  <insufferable-table><table><thead><tr>
    <th>Condition</th><th aria-sort="none"><button>Variety</button></th>
    <th class="numeric" aria-sort="none"><button>Weight</button></th><th class="numeric">Litres</th>
  </tr></thead><tbody><tr><td>Ready</td><td>Vranja</td><td><data>4.5</data></td><td><data>2</data></td></tr></tbody></table></insufferable-table>`)
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
  see('tops of the words', await page.evaluate(() => [...document.querySelectorAll('thead th')].map((th) => {
    const r = document.createRange(); r.selectNodeContents(th.querySelector('button') ?? th)
    return `${th.textContent.trim()} ${r.getBoundingClientRect().top.toFixed(2)}`
  }).join(', ')))
})
