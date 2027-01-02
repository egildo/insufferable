// The notebook under an app's own build: dist/insufferable.css is answered with the sheet of `guide.md`'s config route.
//
//   node specs/008-ultramarine-in-use/probes/tastes-own.mjs <app build folder> <pictures folder>
//
// The build folder holds what `node scripts/cli.mjs build` wrote beside an app config. Chromium.
import { mkdirSync, readFileSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const [app, folder] = process.argv.slice(2)
mkdirSync(folder, { recursive: true })
const notebook = '/specs/005-quince-notebook/study.html'
const refused = async (page) => {
  await page.locator('nav > button').focus(); await page.keyboard.press('Enter'); await page.keyboard.type('Aiva')
  await page.locator('[name=weight]').fill('9'); await page.keyboard.press('Enter')
}
const choosing = async (page) => {
  await page.locator('thead input').focus()
  for (let n = 0; n < 6; n++) await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
}
const recipe = async (page) => { await page.locator('#scale').click(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft') }

await probe('own config on the notebook', async ({ page, base, see }) => {
  await page.route('**/dist/insufferable.css', (route) => route.fulfill({ contentType: 'text/css', body: readFileSync(`${app}/insufferable.css`) }))
  await page.route('**/dist/fonts/*', (route) => route.fulfill({ body: readFileSync(`${app}/fonts/${route.request().url().split('/').pop()}`) }))
  for (const [name, viewport, steps] of [['rest', [900, 760]], ['mid', [900, 760], refused], ['choosing', [900, 760], choosing], ['recipe', [900, 760], recipe], ['phone', [390, 844]]]) {
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
      await page.setViewportSize({ width: viewport[0], height: viewport[1] })
      await page.goto(base + notebook)
      await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(350)
      await steps?.(page); await page.waitForTimeout(250)
      await page.screenshot({ path: `${folder}/${name}-${scheme}.png` })
      see(`${name}-${scheme} scroll width`, await page.evaluate(() => document.documentElement.scrollWidth))
    }
  }
}, { engines: ['chromium'] })
