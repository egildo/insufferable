// The date field with the calendar beside it: ../recipes/the-day-month.html. The field holds the answer; the month only helps to find it.
// SHOTS=folder keeps a screenshot of each engine.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

await probe('the day: a field beside a month', async ({ page, base, engine, see, expect }) => {
  const url = `${base}/specs/006-next-key/recipes/the-day-month.html`
  const chosen = () => page.evaluate(() => [document.querySelector('td[aria-selected=true] > button')?.value ?? '', month.getAttribute('month')])
  const field = () => page.$eval('#on', (i) => i.value)
  const day = (date) => page.locator(`td > button[value="${date}"]`)

  // Before the script: hold it back, type, then let it come.
  let release
  await page.route('**/calendar.js', async (route) => { await new Promise((done) => { release = done }); await route.continue() })
  await page.goto(url, { waitUntil: 'commit' }); await page.waitForSelector('#on')
  expect('before the script, the sentence stands', await page.isVisible('#month p'), true)
  await page.fill('#on', '2026-12-10')
  while (!release) await page.waitForTimeout(20)
  release(); await page.waitForSelector('td > button')
  expect('after it, the date is kept and the month follows', [await field(), await chosen(), await page.$$eval('#month p', (all) => all.length)], ['2026-12-10', ['2026-12-10', '2026-12'], 0])

  await page.unroute('**/calendar.js'); await page.goto(url); await page.waitForSelector('td > button')
  await day('2026-11-19').click()
  expect('a day chosen in the month is in the field', [await field(), await chosen()], ['2026-11-19', ['2026-11-19', '2026-11']])
  await page.fill('#on', '2026-12-31'); await page.$eval('#on', (i) => i.dispatchEvent(new Event('change')))
  expect('a date in the field is chosen in the month', await chosen(), ['2026-12-31', '2026-12'])
  await page.$eval('#on', (i) => { i.value = ''; i.dispatchEvent(new Event('change')) })
  expect('the field emptied: no day chosen, the month stays', await chosen(), ['', '2026-12'])

  // The other way: a day out of bounds, with and without the check.
  await page.evaluate(() => { month.setAttribute('min', '2026-12-05'); on.min = '2026-12-05' })
  await day('2026-12-02').click({ force: true })
  expect('an unavailable day does not reach the field', await field(), '')
  await page.evaluate(() => { window.sent = ''; month.addEventListener('command', (e) => { sent = e.source.value }) })
  await day('2026-12-03').click({ force: true })
  expect('though the calendar did send it', await page.evaluate(() => sent), '2026-12-03')

  // The year half typed.
  await page.goto(url); await page.waitForSelector('td > button')
  await page.evaluate(() => { window.log = []; on.addEventListener('change', () => log.push(`${on.value} ${on.validity.valid}`)) })
  await page.focus('#on'); await page.keyboard.type('11122026', { delay: 40 }); await page.keyboard.press('Tab')
  see('change, and whether the date is valid', await page.evaluate(() => log))
  if (engine !== 'webkit') expect('typed: the month ends on it', await chosen(), ['2026-11-12', '2026-11'])
  if (engine === 'chromium') expect('the unfinished years were refused by min', await page.evaluate(() => log.filter((l) => l.endsWith('true'))), ['2026-11-12 true'])
  if (engine !== 'webkit') { await page.click('form > p button'); await page.waitForURL(/on=/); expect('sent', new URL(page.url()).search, '?on=2026-11-12') }

  // Back, after sending. The control takes the pageshow line out.
  const page_ = readFileSync(new URL('../recipes/the-day-month.html', import.meta.url), 'utf8'), line = /  addEventListener\('pageshow', follow\).*\n/
  if (!line.test(page_)) throw new Error('no pageshow line to take out')
  for (const [name, html] of [['printed', page_], ['control, no pageshow', page_.replace(line, '')]]) {
    await page.route(/the-day-month\.html/, (route) => route.fulfill({ contentType: 'text/html', body: html }))
    await page.goto(url); await page.waitForSelector('td > button'); await page.fill('#on', '2026-12-10')
    await page.click('form > p button'); await page.waitForURL(/on=/); await page.goBack(); await page.waitForSelector('td > button'); await page.waitForTimeout(300)
    expect(`${name}: Back, the field and the month`, [await field(), await chosen()], ['2026-12-10', name === 'printed' || engine !== 'chromium' ? ['2026-12-10', '2026-12'] : ['', '2026-11']])
    await page.unroute(/the-day-month\.html/)
  }

  // The markup printed in the recipe, as a reader would copy it; only the path to the package differs.
  const printed = readFileSync(new URL('../recipes/the-day.md', import.meta.url), 'utf8').match(/```html\n(<link[\s\S]*?)```/)[1].replaceAll('/node_modules/insufferable/dist/', '/dist/')
  const posts = []
  await page.route('**/printed', (route) => route.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en-GB"><title>Printed</title>${printed}` }))
  await page.route('**/pickings', (route) => { posts.push(route.request().postData()); route.fulfill({ status: 204 }) })
  await page.goto(`${base}/printed`); await page.waitForSelector('td > button')
  await page.evaluate(() => { window.changes = 0; on.addEventListener('change', () => changes++) })
  await day('2026-11-19').click()
  expect('printed: a day pressed is in the field, and the field sends no change', [await field(), await page.evaluate(() => changes)], ['2026-11-19', 0])
  expect('printed: the calendar puts nothing in the form', await page.evaluate(() => [...new FormData(document.forms[0])]), [['on', '2026-11-19']])
  await page.fill('#on', '2026-12-10'); await page.$eval('#on', (i) => i.dispatchEvent(new Event('change')))
  expect('printed: the month follows the field', await chosen(), ['2026-12-10', '2026-12'])
  await page.click('form > p button'); await page.waitForTimeout(250)
  expect('printed: sent', posts, ['on=2026-12-10'])

  if (process.env.SHOTS) { await page.goto(url); await page.waitForSelector('td > button'); await day('2026-11-19').click(); await page.waitForTimeout(300); await page.screenshot({ path: `${process.env.SHOTS}/the-day-month-${engine}.png` }) }
}, { locale: 'en-GB', viewport: { width: 500, height: 640 } })
