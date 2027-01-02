// The two screen cures tried: the sort button's baseline, and a second pixel on an invalid field's edge. Chromium.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/notebook-cures.mjs <folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const folder = process.argv[2]
mkdirSync(folder, { recursive: true })
const baseline = `insufferable-table th[aria-sort] > button { align-items: baseline }
insufferable-table th[aria-sort] > button::after { align-self: center }`
const edge = `:is(input, textarea, select):is(:user-invalid, [aria-invalid=true]) { box-shadow: inset 0 0 0 1px var(--ins-color-danger) }`

// Where each header's words start, and the middle of its mark's box against the middle of its words.
const heads = () => [...document.querySelectorAll('thead th')].filter((th) => th.offsetWidth && th.textContent.trim()).map((th) => {
  const at = th.querySelector('button') ?? th, r = document.createRange()
  r.selectNodeContents(at)
  return `${at.textContent.trim()} ${r.getBoundingClientRect().top.toFixed(2)}`
}).join(', ')

await probe('cures', async ({ page, base, see }) => {
  for (const cure of [false, true]) for (const path of ['/specs/005-quince-notebook/study.html', '/dev/table.html']) {
    await page.goto(base + path); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
    if (cure) await page.addStyleTag({ content: baseline })
    const name = `${path.includes('study') ? 'study' : 'table'}-${cure ? 'cure' : 'now'}`
    see(name, await page.evaluate(`[...document.querySelectorAll('table')].filter(t => t.querySelector('th.numeric[aria-sort]')).map(t => { const heads = ${heads.toString().replace("document.querySelectorAll('thead th')", "t.querySelectorAll('thead th')")}; return heads() })`))
    await page.locator('th.numeric[aria-sort]').first().locator('xpath=ancestor::thead').screenshot({ path: `${folder}/${name}.png` })
  }
  for (const cure of [false, true]) for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto(`${base}/specs/005-quince-notebook/study.html`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
    if (cure) await page.addStyleTag({ content: edge })
    await page.locator('nav > button').click()
    await page.locator('[name=variety]').fill('Aiva'); await page.locator('[name=weight]').fill('9'); await page.keyboard.press('Tab'); await page.waitForTimeout(400)
    await page.locator('dialog').screenshot({ path: `${folder}/dialog-${scheme}-${cure ? 'cure' : 'now'}.png` })
    see(`weight box ${scheme} cure=${cure}`, await page.evaluate(() => JSON.stringify(document.querySelector('[name=weight]').getBoundingClientRect())))
  }
}, { engines: ['chromium'], viewport: { width: 390, height: 844 } })
