// Does an address that points inside a closed <details> open it? Find-in-page uses the same algorithm, but Playwright cannot drive it.
import { probe } from './browser.mjs'

await probe('look before choosing: an address inside a closed branch', async ({ page, blank, expect }) => {
  const html = `<details><summary>Storing</summary><a id="jars" href="#jars">Jars</a></details>`
  await blank(html, { css: false })
  await page.evaluate(() => { location.hash = 'jars' })
  await page.waitForTimeout(400)
  expect('after following #jars, open', await page.evaluate(() => document.querySelector('details').open), true)
  // control: an address elsewhere leaves it closed
  await blank(html, { css: false })
  await page.evaluate(() => { location.hash = 'nothing' })
  await page.waitForTimeout(400)
  expect('control: after #nothing, open', await page.evaluate(() => document.querySelector('details').open), false)
})
