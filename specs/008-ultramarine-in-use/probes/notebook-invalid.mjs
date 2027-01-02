// An invalid field against a good one, in forced colours (emulated) and in grey, as now and with an edge of 2 px
// that takes its pixel out of the padding. Chromium.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/notebook-invalid.mjs <folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const folder = process.argv[2]
mkdirSync(folder, { recursive: true })
const cure = `:is(input:not([type=checkbox], [type=radio]), textarea, select):is(:user-invalid, [aria-invalid=true]) { border-width: 2px; padding-block: 3px; padding-inline: 11px }`

await probe('invalid', async ({ page, base, see }) => {
  for (const cured of [false, true]) for (const forced of ['none', 'active']) {
    await page.emulateMedia({ colorScheme: 'light', forcedColors: forced })
    await page.goto(`${base}/specs/005-quince-notebook/study.html`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
    if (cured) await page.addStyleTag({ content: cure })
    await page.locator('nav > button').click()
    await page.locator('[name=variety]').fill('Aiva'); await page.locator('[name=weight]').fill('9'); await page.keyboard.press('Tab'); await page.waitForTimeout(400)
    await page.locator('dialog').screenshot({ path: `${folder}/forced-${forced}-${cured ? 'cure' : 'now'}.png` })
    see(`forced=${forced} cure=${cured}`, await page.evaluate(() => ['variety', 'weight'].map((n) => { const e = document.querySelector(`[name=${n}]`), c = getComputedStyle(e); return `${n} ${c.borderColor} ${c.borderWidth} h=${e.getBoundingClientRect().height}` }).concat(getComputedStyle(document.getElementById('room')).color)))
  }
}, { engines: ['chromium'], viewport: { width: 390, height: 844 } })
