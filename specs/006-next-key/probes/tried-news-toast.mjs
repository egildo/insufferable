// "Toast, with nothing to press", tried on a copy with both patches: today's page first, then the patched one.
import { probe } from './browser.mjs'
import { copy, read, serve, tests } from './tried-news-copy.mjs'

console.log('copy', copy, tests)
const exit = [read('dev/toast.html'), ...read('src/components/toast.md').match(/```html[\s\S]*?```/g)].join('\n')
console.log('exit, Undo/danger/plain button in the page and examples:', exit.match(/Undo|danger|<button class="plain"/g))
console.log('toast mentions of Undo or Dismiss left in the copy’s index.html:', read('dev/index.html').match(/Undo|--dismiss|toast-failed/g))

const toasts = (page) => page.locator('.toasts .toast').allTextContents().then((a) => a.map((s) => s.trim()))

await probe('toast: the two pages, before and after', async ({ page, base, see, expect }) => {
  // today: Undo takes the focus with it
  await page.goto(`${base}/dev/toast.html`)
  await page.click('#saved')
  await page.locator('.toast').hover()
  await page.getByRole('button', { name: 'Undo' }).focus()
  await page.mouse.move(0, 0)
  await page.waitForTimeout(3500)
  expect('today: the toast goes under the focus', [await page.locator('.toast').count(), await page.evaluate(() => document.activeElement.tagName)], [0, 'BODY'])

  await serve(page)
  for (const [file, one, two] of [['toast', '#saved', '#copied'], ['index', '#toast-saved', '#toast-copied']]) {
    await page.goto(`${base}/dev/${file}.html`)
    expect(`${file}, control: the region is there from the start, empty`, await page.$eval('.toasts', (e) => [e.getAttribute('role'), e.childElementCount]), ['status', 0])
    await page.click(one); await page.click(two); await page.click(one); await page.click(two)
    expect(`${file}: one message, the last`, await toasts(page), ['Copied the recipe, 12 lines.'])
    expect(`${file}: nothing to press in it`, await page.locator('.toasts :is(button, a, [tabindex])').count(), 0)
    expect(`${file}: the focus stays on the button pressed (WebKit does not focus on click)`, await page.evaluate((id) => document.activeElement.matches(id) || document.activeElement === document.body, two), true)
    see(`${file}: region tree`, await page.locator('.toasts').ariaSnapshot())
    await page.waitForTimeout(3000)
    await page.click(one)
    await page.waitForTimeout(4500)
    expect(`${file}: 7.5 s after the first press, 4.5 after the last: still there`, await page.locator('.toast').count(), 1)
    await page.waitForTimeout(2000)
    expect(`${file}: 6.5 s after the last: gone`, await page.locator('.toast').count(), 0)
    // the pointer on it no longer holds it
    await page.click(one)
    await page.locator('.toast').hover()
    await page.waitForTimeout(6500)
    see(`${file}: toasts left after 6.5 s with the pointer on it`, await page.locator('.toast').count())
    see(`${file}: other text on the page that says it was saved`, await page.evaluate(() => [...document.querySelectorAll('body *')].filter((e) => !e.children.length && !e.closest('.toasts, script, style, pre') && /saved/i.test(e.textContent)).map((e) => e.textContent.trim().slice(0, 90))))
  }
  // neighbour: --dismiss in a property row, and the callout page
  await page.goto(`${base}/dev/properties.html`)
  await page.waitForTimeout(300)
  const before = await page.locator('[command="--dismiss"]').count()
  await page.locator('[command="--dismiss"]').first().click()
  await page.waitForTimeout(200)
  expect('neighbour, properties: Keep mine still puts its notice away', [before > 0, await page.locator('[command="--dismiss"]').count()], [true, before - 1])
  await page.goto(`${base}/dev/callout.html`)
  expect('neighbour, callout page: no toast, and the warning in a callout and a log line', await page.evaluate(() => [document.querySelectorAll('.toast').length, document.querySelectorAll('[data-sample] [role=alert].warn, [data-sample] ol.log .status.warn').length >= 2]), [0, true])
})

await probe('toast: twelve presses in a short window', async ({ page, base, expect }) => {
  await serve(page)
  await page.goto(`${base}/dev/toast.html`)
  for (let i = 0; i < 12; i++) await page.click(i % 2 ? '#copied' : '#saved')
  await page.waitForTimeout(400)
  expect('one toast, wholly in the window', await page.locator('.toast').evaluateAll((a) => a.map((t) => { const r = t.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight })), [true])
}, { viewport: { width: 1200, height: 500 } })
