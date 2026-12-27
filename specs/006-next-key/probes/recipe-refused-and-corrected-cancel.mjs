// When `invalid` is cancelled on every refused field, does the browser still move focus or submit? Control: nothing cancelled.
import { probe } from './browser.mjs'

await probe('invalid cancelled on every field', async ({ page, blank, expect }) => {
  for (const cancel of [false, true]) {
    await blank('<form action="/blank.html"><input id="a" name="a" required><input id="b" name="b" required><button id="go">Save</button></form>', { css: false })
    await page.evaluate((cancel) => {
      window.sent = 0
      document.forms[0].addEventListener('submit', (event) => { event.preventDefault(); window.sent++ })
      if (cancel) document.addEventListener('invalid', (event) => event.preventDefault(), true)
    }, cancel)
    await page.focus('#go')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(300)
    expect(`${cancel ? 'cancelled' : 'control'}: focus, submits`, await page.evaluate(() => [document.activeElement.id, window.sent]), [cancel ? 'go' : 'a', 0])
  }
})
