// A chosen day with and without the focus, and the candidate cures: node … <folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const [folder] = process.argv.slice(2); mkdirSync(folder, { recursive: true })
const cures = {
  now: '',
  inside: 'insufferable-calendar [aria-selected=true]>button:focus-visible{outline-color:var(--ins-color-on-accent,#fff);outline-offset:-4px}',
  outside: 'insufferable-calendar [aria-selected=true]>button:focus-visible{outline-offset:2px}',
}
await probe('calendar focus', async ({ page, base, see, engine }) => {
  for (const scheme of ['light', 'dark']) for (const [name, css] of Object.entries(cures)) for (const today of [false, true]) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
    await page.goto(base + '/dev/calendar.html'); await page.evaluate(() => document.fonts.ready)
    const day = today ? '2027-01-01' : '2027-01-14'
    await page.evaluate((d) => { main.setAttribute('value', d); main.setAttribute('month', '2027-01') }, day)
    if (css) await page.addStyleTag({ content: css })
    const b = page.locator('#main [aria-selected=true] button'); await b.scrollIntoViewIfNeeded()
    const shot = async (f) => { const r = await b.boundingBox(); await page.screenshot({ path: `${folder}/${scheme}-${name}-${today ? 'today' : 'chosen'}-${f}.png`, clip: { x: r.x - 50, y: r.y - 12, width: r.width + 100, height: r.height + 24 } }) }
    await shot('rest'); await b.focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(150); await shot('focus')
    see(`${scheme} ${name} ${today}`, await b.evaluate((e) => { const s = getComputedStyle(e); return [s.outlineColor, s.outlineWidth, s.outlineOffset, s.backgroundColor] }))
  }
}, { engines: ['chromium'], deviceScaleFactor: 2, timezoneId: 'Europe/Rome' })
