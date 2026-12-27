// The kit's own proof page for a shadow root, dev/shadow.html, on both sheets: it compares each element with the same
// element in a document and counts what differs. The lead's page comparison left this page and studio.html out.
import { probe } from './browser.mjs'
import { build, serve, SHIPPED } from './tried-actions-lib.mjs'

const { css: BUILT } = build()
await probe('dev/shadow.html', async ({ page, base, see }) => {
  for (const [name, css] of [['shipped', SHIPPED], ['built', BUILT]]) {
    await serve(page, css); await page.goto(`${base}/dev/shadow.html`)
    try { await page.waitForFunction(() => !/Checking/.test(document.getElementById('summary').textContent), null, { timeout: 40_000 }) } catch {}
    see(`${name} summary`, await page.textContent('#summary'))
    see(`${name} failures`, await page.$$eval('#results .fail', (all) => all.map((li) => li.textContent.slice(0, 200))))
  }
}, { engines: ['chromium', 'firefox'] })
