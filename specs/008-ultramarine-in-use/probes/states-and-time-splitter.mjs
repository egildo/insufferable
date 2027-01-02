// The studio's splitter and scrolling panes with the keyboard on them. node … <folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const [folder] = process.argv.slice(2); mkdirSync(folder, { recursive: true })
await probe('splitter', async ({ page, base, see, engine }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(base + '/dev/studio.html'); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
  for (let i = 1; i <= 12; i++) {
    await page.keyboard.press('Tab')
    const at = await page.evaluate(() => { let e = document.activeElement; while (e?.shadowRoot?.activeElement) e = e.shadowRoot.activeElement; const s = getComputedStyle(e); return e.localName + '.' + e.className + ' outline ' + s.outlineStyle + ' ' + s.outlineWidth })
    see(i, at)
    if (/splitter|pane|div\./.test(at)) await page.screenshot({ path: `${folder}/${engine}-${i}.png` })
  }
}, { viewport: { width: 1440, height: 920 } })
