// The sort mark against its title, large, as now and lifted by an eighth of its size. Three engines.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/notebook-mark.mjs <folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const folder = process.argv[2]
mkdirSync(folder, { recursive: true })

await probe('sort mark', async ({ page, engine, blank }) => {
  for (const cured of [false, true]) {
    await blank(`<script type="module" src="/dist/components/table.js"></script>${cured ? '<style>insufferable-table th[aria-sort] > button::after { translate: 0 -0.125em }</style>' : ''}
    <insufferable-table style="inline-size:420px"><table><thead><tr>
      <th aria-sort="none"><button>Variety</button></th><th aria-sort="ascending"><button>Picked</button></th>
      <th class="numeric" aria-sort="none"><button>HEIGHT</button></th><th>Condition</th>
    </tr></thead><tbody><tr><td>Vranja</td><td>12 Oct</td><td><data>4.5</data></td><td>Ready</td></tr></tbody></table></insufferable-table>`)
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
    await page.locator('thead').screenshot({ path: `${folder}/mark-${engine}-${cured ? 'cure' : 'now'}.png` })
  }
}, { viewport: { width: 500, height: 200 }, deviceScaleFactor: 4 })
