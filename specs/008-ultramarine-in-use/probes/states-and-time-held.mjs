// A solid button at rest, under the pointer and held: the ground now, and with the held one kept at the hover's. node … <folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const [folder] = process.argv.slice(2); mkdirSync(folder, { recursive: true })
await probe('held', async ({ page, blank, see }) => {
  for (const scheme of ['light', 'dark']) for (const [n, css] of [['now', ''], ['cure', 'button.solid:not(:disabled,[aria-disabled=true]):active{background-color:var(--ins-color-ink-strong);border-color:var(--ins-color-ink-strong)}']]) {
    await page.emulateMedia({ colorScheme: scheme })
    await blank(`<meta name="color-scheme" content="light dark"><style>${css}</style><p><button class="solid">Save</button></p>`)
    const b = page.locator('button'), ground = () => b.evaluate((e) => getComputedStyle(e).backgroundColor), r = await b.boundingBox()
    const got = [await ground()]; await page.mouse.move(r.x + 5, r.y + 5); await page.waitForTimeout(100); got.push(await ground()); await page.mouse.down(); await page.waitForTimeout(100); got.push(await ground()); await page.mouse.up(); await page.mouse.move(0, 0)
    see(`${scheme} ${n}: rest, over, held`, got)
  }
})
