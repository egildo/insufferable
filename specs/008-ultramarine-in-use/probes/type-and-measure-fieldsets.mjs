// The kit's own fieldsets, and the dev pages that hold bare ones, with the cure for a bare fieldset on and off.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/type-and-measure-fieldsets.mjs <folder> <cure.css>
import { readFileSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const [out, file] = process.argv.slice(2)
const css = readFileSync(file, 'utf8')
await probe('fieldsets', async ({ page, base, see }) => {
  for (const name of ['segmented', 'choices', 'properties', 'choice']) {
    const sizes = []
    for (const cured of [false, true]) {
      await page.goto(`${base}/dev/${name}.html`); if (cured) await page.addStyleTag({ content: css }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
      sizes.push(await page.evaluate(() => [...document.querySelectorAll('fieldset')].map((f) => `${f.className || 'bare'} ${f.offsetWidth}x${f.offsetHeight}`)))
    }
    see(name, { kit: sizes[0].filter((v, i) => v !== sizes[1][i]), cured: sizes[1].filter((v, i) => v !== sizes[0][i]) })
  }
}, { engines: ['chromium'], viewport: { width: 900, height: 760 } })
