// The walk through the quince notebook, a picture at each step. Chromium.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/notebook-walk.mjs <folder> <width> <light|dark>
// CSS=<file> adds rules after the kit's sheet.
import { mkdirSync, readFileSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const [folder, width = '900', scheme = 'light'] = process.argv.slice(2)
mkdirSync(folder, { recursive: true })
const css = process.env.CSS ? readFileSync(process.env.CSS, 'utf8') : ''
const height = +width > 600 ? 760 : +width > 350 ? 844 : 640

await probe(`walk ${width} ${scheme}`, async ({ page, base, see }) => {
  await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
  await page.goto(`${base}/specs/005-quince-notebook/study.html`)
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
  if (css) await page.addStyleTag({ content: css })
  let n = 0
  const shot = async (name) => { await page.waitForTimeout(200); await page.screenshot({ path: `${folder}/${String(++n).padStart(2, '0')}-${name}-${width}-${scheme}.png` }) }
  const where = (label) => page.evaluate(() => { const e = document.activeElement; return `${e.tagName} ${e.getAttribute('aria-label') ?? e.textContent.trim().slice(0, 30)} scrollY=${scrollY} docW=${document.documentElement.scrollWidth}` }).then((v) => see(label, v))
  await shot('rest'); await where('rest')
  // choose two other batches: unpick Bereczki, pick Vranja
  await page.getByRole('checkbox', { name: 'Select Bereczki' }).click()
  await page.getByRole('checkbox', { name: 'Select Vranja' }).click()
  await page.mouse.move(0, 0); await shot('chosen')
  await page.locator('#scale').click(); await page.mouse.move(0, 0); await shot('recipe'); await where('after scale')
  await page.locator('#back').click(); await page.mouse.move(0, 0); await shot('back'); await where('after back')
  await page.getByRole('checkbox', { name: 'Select Vranja' }).click()
  await page.getByRole('checkbox', { name: 'Select Bereczki' }).click()
  await page.mouse.move(0, 0); await shot('rechosen')
  await page.locator('nav > button').click(); await page.mouse.move(0, 0); await shot('dialog')
  await page.keyboard.type('Aiva')
  await page.locator('[name=weight]').click(); await page.keyboard.type('9'); await shot('typed9')
  await page.keyboard.press('Enter'); await shot('refused'); await where('refused')
  see('message', await page.evaluate(() => document.querySelector('[name=weight]').validationMessage))
  await page.keyboard.press('Backspace'); await page.keyboard.type('1.55'); await page.keyboard.press('Enter'); await shot('step'); await where('step')
  see('message', await page.evaluate(() => document.querySelector('[name=weight]').validationMessage))
  await page.locator('[name=weight]').fill('1.5'); await shot('corrected')
  await page.keyboard.press('Enter'); await page.mouse.move(0, 0); await shot('added'); await where('added')
  await page.screenshot({ path: `${folder}/added-full-${width}-${scheme}.png`, fullPage: true })
  // sort by picked, where there is a column for it
  const picked = page.getByRole('button', { name: 'Picked' })
  if (await picked.isVisible()) { await picked.click(); await page.mouse.move(0, 0); await shot('sorted') }
  await page.getByRole('tab', { name: 'Notes' }).click(); await page.mouse.move(0, 0); await shot('notes')
  await page.locator('textarea').click(); await page.keyboard.press('End'); await page.keyboard.type(' Add a clove.'); await shot('noting')
  await page.getByRole('tab', { name: /Pantry/ }).focus(); await page.keyboard.press('Enter'); await shot('tabfocus')
  // nothing chosen
  while (await page.locator('tbody input:checked').count()) await page.locator('tbody input:checked').first().click()
  await page.mouse.move(0, 0); await shot('none')
}, { engines: ['chromium'], viewport: { width: +width, height }, hasTouch: false })
