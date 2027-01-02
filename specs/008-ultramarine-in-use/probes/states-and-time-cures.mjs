// The ring over a property's notice, the tree's bar over its ring, the long tab: now and with the candidate. node … <folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const [folder] = process.argv.slice(2); mkdirSync(folder, { recursive: true })
const cures = { now: '', cure: `
  fieldset.properties > div.property > :is([role=note],[role=alert]) { margin-block-start: 5px }
  insufferable-tree li[role=treeitem][aria-selected=true]:focus-visible > span::after { display: none }` }
await probe('cures', async ({ page, base, see }) => {
  for (const scheme of ['light', 'dark']) for (const [name, css] of Object.entries(cures)) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
    const open = async (path) => { await page.goto(base + path); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(250); if (css) await page.evaluate((css) => { const sheet = new CSSStyleSheet(); sheet.replaceSync(css); for (const at of [document, ...[...document.querySelectorAll('*')].map((e) => e.shadowRoot).filter(Boolean)]) at.adoptedStyleSheets = [...at.adoptedStyleSheets, sheet] }, css) }
    const crop = async (el, file, pad = 12) => { const b = await el.boundingBox(); await page.screenshot({ path: `${folder}/${scheme}-${name}-${file}.png`, clip: { x: Math.max(0, b.x - pad), y: b.y - pad, width: Math.min(b.width + 2 * pad, 600), height: b.height + 2 * pad } }) }
    await open('/dev/studio.html')
    await page.locator('#amount').focus()
    await crop(page.locator('div.property:has(#amount)'), 'notice')
    see(`${scheme} ${name} field to notice`, await page.locator('#amount').evaluate((a) => a.parentElement.querySelector('[role=note]').getBoundingClientRect().top - a.getBoundingClientRect().bottom))
    await open('/dev/tree.html')
    const row = page.locator('insufferable-tree').first().locator('li[aria-selected=true]')
    await row.focus(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowUp')
    const span = row.locator(':scope > span'); const b = await span.boundingBox()
    await page.screenshot({ path: `${folder}/${scheme}-${name}-treebar.png`, clip: { x: b.x - 4, y: b.y - 4, width: 80, height: b.height + 8 } })
  }
}, { engines: ['chromium'], deviceScaleFactor: 3, viewport: { width: 1440, height: 920 } })
await probe('long tab', async ({ page, base, see }) => {
  await page.goto(base + '/dev/tabs.html'); await page.evaluate(() => document.fonts.ready)
  const tab = page.locator('insufferable-tabs.pill button', { hasText: 'The recipes saved' })
  await tab.focus(); await page.waitForTimeout(150)
  see('tab and strip', await tab.evaluate((t) => { const s = t.closest('insufferable-tabs').getBoundingClientRect(), b = t.getBoundingClientRect(); return { strip: [s.left, s.width], tab: [b.left, b.width] } }))
}, { engines: ['chromium', 'firefox', 'webkit'] })
