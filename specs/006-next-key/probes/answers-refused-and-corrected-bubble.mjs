// The browser's own bubble: how long it stays, what ends it, and what the tree says of the refused field. Screenshots show it in headless Chromium only.
import { probe } from './browser.mjs'
const shots = (process.env.TMPDIR ?? '/tmp/') + 'insufferable-answers-refused'

await probe('answers: the bubble', async ({ page, engine, blank, see }) => {
  const open = () => blank('<form style="padding:1rem"><label>Name <input name="name" required></label><label>Email <input name="email" type="email" value="quince"></label><p><button>Send</button></p></form>')
  const clip = { x: 0, y: 0, width: 420, height: 180 }
  const shot = async (what) => { const png = await page.screenshot({ clip, path: `${shots}/${engine}-bubble-${what}.png` }); return png.length }
  await open()
  await page.locator('[name=name]').click()
  await page.keyboard.press('Enter')
  for (const [what, ms] of [['soon', 600], ['after-3s', 2400], ['after-9s', 6000]]) { await page.waitForTimeout(ms); see(what, await shot(what)) }
  await page.keyboard.type('V'); await page.waitForTimeout(600)
  see('after one typed letter', await shot('typed'))
  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page)
    await page.locator('[name=email]').click(); await page.keyboard.press('Tab')
    await page.keyboard.press('Enter'); await page.waitForTimeout(300)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    see('tree nodes for fields', nodes.filter((n) => ['textbox', 'alert', 'tooltip'].includes(n.role?.value)).map((n) => ({ role: n.role.value, name: n.name?.value, description: n.description?.value, invalid: n.properties?.find((p) => p.name === 'invalid')?.value.value })))
    see('page holds the words', await page.evaluate(() => document.documentElement.outerHTML.includes('Please')))
  }
})
