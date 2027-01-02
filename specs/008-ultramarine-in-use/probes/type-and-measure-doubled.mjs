// The reader's own text size doubled, by the browser's setting (32 px), in Chromium: overflow, targets, sticky heads.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/type-and-measure-doubled.mjs <folder>
import { probe } from '../../006-next-key/probes/browser.mjs'
const out = process.argv[2]
const over = () => {
  const root = document.querySelector('#studio')?.shadowRoot ?? document
  const wide = [...root.querySelectorAll('h1,h2,h3,button,input,select,label,table,insufferable-tabs,quince-tabs,header,nav,fieldset')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) }).map((e) => `${e.tagName} "${e.textContent.trim().replace(/\s+/g, ' ').slice(0, 20)}" to ${e.getBoundingClientRect().right.toFixed(0)}`)
  return { scroll: document.documentElement.scrollWidth, of: innerWidth, past: wide.slice(0, 6) }
}
await probe('doubled', async ({ page, base, see }) => {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Page.enable'); await cdp.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 26 } })
  const take = async (path, width, height, name, steps) => {
    await page.setViewportSize({ width, height }); await page.goto(base + path); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(400)
    await steps?.()
    see(`${name} ${width}`, await page.evaluate(over))
    await page.screenshot({ path: `${out}/x2-${name}-${width}.png` })
  }
  await take('/specs/005-quince-notebook/study.html', 900, 900, 'notebook')
  see('root', await page.evaluate(() => getComputedStyle(document.documentElement).fontSize))
  await take('/specs/005-quince-notebook/study.html', 390, 844, 'notebook')
  await take('/examples/app/index.html', 390, 844, 'app')
  await take('/dev/studio.html', 1440, 920, 'studio')
  await take('/dev/studio.html', 1440, 920, 'studio-styles', async () => { await page.locator('#styles, [aria-controls=styles]').first().scrollIntoViewIfNeeded().catch(() => {}); const b = page.locator('[aria-controls=styles]:not(insufferable-splitter)').first(); if (await b.count()) { await b.click(); await page.waitForTimeout(500) } })
  await take('/specs/005-quince-notebook/study.html', 900, 900, 'dialog', async () => { await page.locator('nav > button').click(); await page.waitForTimeout(300) })
}, { engines: ['chromium'] })
