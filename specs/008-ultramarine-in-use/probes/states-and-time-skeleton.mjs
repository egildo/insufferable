// A skeleton in forced colours, now and with a system colour; and the card's height as content takes its place. node … <folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const [folder] = process.argv.slice(2); mkdirSync(folder, { recursive: true })
await probe('skeleton', async ({ page, base, see }) => {
  for (const [n, css] of [['now', ''], ['cure', '@media (forced-colors: active) { :is(div, span).skeleton { background-color: GrayText } }']]) {
    await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
    await page.goto(base + '/dev/skeleton.html'); await page.evaluate(() => document.fonts.ready)
    if (css) await page.addStyleTag({ content: css })
    await page.locator('#region').screenshot({ path: `${folder}/skeleton-forced-${n}.png` })
  }
  await page.emulateMedia({ forcedColors: 'none' })
  for (const width of [900, 390]) {
    await page.setViewportSize({ width, height: 800 })
    await page.goto(base + '/dev/skeleton.html'); await page.evaluate(() => document.fonts.ready)
    const measure = () => page.evaluate(() => ({ card: region.getBoundingClientRect().height, lines: [...region.children].map((e) => [Math.round(e.getBoundingClientRect().top - region.getBoundingClientRect().top), Math.round(e.getBoundingClientRect().height)]) }))
    see(`${width} skeleton`, await measure()); await page.locator('#region').screenshot({ path: `${folder}/card-${width}-a.png` })
    await page.click('#load'); see(`${width} content`, await measure()); await page.locator('#region').screenshot({ path: `${folder}/card-${width}-b.png` })
  }
}, { engines: ['chromium'] })
