// After adding a batch on a phone: is the page's report in the window? And the print rule for the ring, without !important. Chromium.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/notebook-added.mjs
import { probe } from '../../006-next-key/probes/browser.mjs'

await probe('added, and the ring in print', async ({ page, base, see }) => {
  for (const [width, height] of [[320, 640], [390, 844]]) {
    await page.setViewportSize({ width, height })
    await page.goto(`${base}/specs/005-quince-notebook/study.html`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
    await page.locator('nav > button').click()
    await page.locator('[name=variety]').fill('Aiva'); await page.locator('[name=weight]').fill('1.5'); await page.keyboard.press('Enter'); await page.waitForTimeout(400)
    see(`${width}x${height}`, await page.evaluate(() => { const r = document.getElementById('report').getBoundingClientRect(); return { reportTop: Math.round(r.top), reportFoot: Math.round(r.bottom), window: innerHeight, scrollY, focus: document.activeElement.textContent.trim(), newRowChosen: document.querySelector('tbody').lastElementChild.querySelector('input').checked } }))
  }
  await page.locator('#scale').focus(); await page.keyboard.press('Enter')
  await page.addStyleTag({ content: '@media print { :focus-visible { outline-style: none } }' })
  await page.emulateMedia({ media: 'print' })
  see('ring in print', await page.evaluate(() => [document.activeElement.textContent.trim(), getComputedStyle(document.activeElement).outlineStyle]))
}, { engines: ['chromium'] })
