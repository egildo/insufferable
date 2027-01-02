// The lone button under the recipe, as the page has it (plain) and without the class (outlined). Chromium.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/notebook-plain.mjs <folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const folder = process.argv[2]
mkdirSync(folder, { recursive: true })

await probe('lone plain button', async ({ page, base }) => {
  for (const scheme of ['light', 'dark']) for (const outlined of [false, true]) {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto(`${base}/specs/005-quince-notebook/study.html`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
    await page.locator('#scale').click(); await page.mouse.move(0, 0)
    if (outlined) await page.evaluate(() => document.getElementById('back').classList.remove('plain'))
    await page.waitForTimeout(200)
    await page.screenshot({ path: `${folder}/${scheme}-${outlined ? 'outlined' : 'plain'}.png`, clip: { x: 0, y: 260, width: 390, height: 280 } })
  }
}, { engines: ['chromium'], viewport: { width: 390, height: 844 } })
