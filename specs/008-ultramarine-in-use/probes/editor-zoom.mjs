// Rings and edges that touch a neighbour, at three device pixels to one.
//   node specs/008-ultramarine-in-use/probes/editor-zoom.mjs <folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const [folder] = process.argv.slice(2)
mkdirSync(folder, { recursive: true })

await probe('editor zoom', async ({ page, base }) => {
  const shot = async (name, scheme, steps, clip) => {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
    await page.goto(`${base}/dev/studio.html`)
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(350)
    await steps(page); await page.waitForTimeout(200)
    await page.screenshot({ path: `${folder}/${name}-${scheme}.png`, clip })
  }
  const sel = (p) => p.locator('[role=treeitem][aria-selected=true]')
  for (const scheme of ['light', 'dark']) {
    await shot('tree-focus', scheme, (p) => sel(p).focus(), { x: 106, y: 190, width: 300, height: 110 })
    await shot('tree-move', scheme, async (p) => { await sel(p).focus(); await p.keyboard.press('ArrowDown') }, { x: 106, y: 190, width: 300, height: 110 })
    await shot('amount-focus', scheme, (p) => p.locator('#amount').focus(), { x: 1036, y: 540, width: 300, height: 130 })
    await shot('radio', scheme, async (p) => { await p.locator('#amount-conflict input').first().focus(); await p.keyboard.press('Space') }, { x: 1036, y: 540, width: 300, height: 130 })
    await shot('group', scheme, async () => {}, { x: 1036, y: 430, width: 300, height: 180 })
    await shot('cards', scheme, async (p) => p.locator('button[value=hyphens]').focus(), { x: 1036, y: 150, width: 300, height: 240 })
    await shot('heads', scheme, async () => {}, { x: 94, y: 14, width: 1252, height: 60 })
  }
}, { engines: ['chromium'], viewport: { width: 1440, height: 920 }, deviceScaleFactor: 3 })
