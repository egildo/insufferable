// The plain specimen of "The day I know, or the day I am looking for", by keyboard and pointer, with no script and no kit.
// SHOTS=folder keeps a screenshot of each engine.
import { probe } from './browser.mjs'

const url = '/specs/006-next-key/recipes/the-day.html'

await probe('the day: the specimen', async ({ page, base, engine, see, expect, ax }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const open = () => page.goto(`${base}${url}`)
  const day = () => page.evaluate(() => document.activeElement.value)
  const sent = () => new URL(page.url()).search
  await open()

  // Looking: the words are part of each day's name, and a taken day is there to read.
  const tree = await ax('#find')
  expect('a taken day is named and disabled', /radio "7 November, taken" \[disabled\]/.test(tree), true)
  expect('a free day carries its word', /radio "21 November, free, mornings only"/.test(tree), true)

  // Keyboard.
  await page.focus('#known button'); await page.keyboard.press(tab)
  expect('Tab enters the group at the first day that can be chosen', await day(), '2026-11-14')
  const walk = []
  for (let n = 0; n < 5; n++) { await page.keyboard.press('ArrowDown'); walk.push((await day()).slice(5)) }
  expect('arrows pass over taken days and cross months; WebKit does not wrap', walk, engine === 'webkit' ? ['11-21', '12-05', '12-19', '12-19', '12-19'] : ['11-21', '12-05', '12-19', '11-14', '11-21'])
  const last = engine === 'webkit' ? '2026-12-19' : '2026-11-21'
  expect('the arrow chooses as it goes', await page.$eval('#find :checked', (i) => i.value), last)
  await page.keyboard.press(tab)
  expect('one Tab leaves the group', await page.evaluate(() => document.activeElement.textContent), 'Ask for this day')
  await page.keyboard.press('Enter'); await page.waitForURL(/day=/)
  expect('Enter sends the day', sent(), `?day=${last}`)

  // Pointer.
  await open(); await page.click('#find button')
  expect('nothing chosen: refused', [sent(), await page.$eval('#find', (f) => f.checkValidity())], ['', false])
  await page.getByText('7 November, taken').click({ force: true })
  expect('a click on a taken day chooses nothing', await page.$$eval('#find :checked', (all) => all.length), 0)
  await page.getByText('5 December').click(); await page.click('#find button'); await page.waitForURL(/day=/)
  expect('a click on the words chooses, and it is sent', sent(), '?day=2026-12-05')

  // Every day taken: nothing is left to require. With two free it was refused, above.
  await open(); await page.$$eval('#find input', (all) => all.forEach((i) => { i.disabled = true }))
  expect('every day taken: valid, and no day in it', await page.$eval('#find', (f) => [f.checkValidity(), [...new FormData(f)]]), [true, []])
  // The other way to hold a day back. The arrows choose it and it is sent.
  await open(); await page.$eval('[value="2026-11-21"]', (i) => i.setAttribute('aria-disabled', 'true'))
  await page.focus('#find [value="2026-11-14"]'); await page.keyboard.press('ArrowDown'); await page.click('#find button'); await page.waitForURL(/day=/)
  expect('a day only aria-disabled: an arrow chooses it, and it is sent', sent(), '?day=2026-11-21')

  // Holding: the field. fill() sets the value; typing is below.
  await open()
  const validity = (form, value) => page.$eval(`${form} input`, (i, v) => { i.value = v; return ['rangeUnderflow', 'rangeOverflow', 'stepMismatch'].filter((k) => i.validity[k]).join() || (i.validity.valid ? 'valid' : 'invalid') }, value)
  expect('the year 20 is refused by min', await validity('#known', '0020-11-12'), 'rangeUnderflow')
  expect('step 7 from a Saturday: a Friday', await validity('#rule', '2026-11-13'), 'stepMismatch')
  expect('a free Saturday', await validity('#rule', '2026-11-21'), 'valid')
  expect('the other way: a taken Saturday, which the field accepts', await validity('#rule', '2026-11-28'), 'valid')

  await page.$eval('#rule input', (i) => { i.min = '2026-09-01' })
  expect('step 7 from 1 September, a Tuesday: a Saturday, then a Tuesday', [await validity('#rule', '2026-11-14'), await validity('#rule', '2026-11-17')], ['stepMismatch', 'valid'])

  // Save after two digits of the year, with min and without it.
  if (engine === 'chromium') for (const min of [true, false]) {
    await open(); if (!min) await page.$eval('#known input', (i) => i.removeAttribute('min'))
    await page.evaluate(() => { window.log = []; document.querySelector('#known input').addEventListener('change', ({ target }) => log.push(`${target.value} ${target.validity.valid}`)) })
    await page.focus('#known input'); await page.keyboard.type('111220', { delay: 40 })
    expect(`half a year, min ${min}: change`, await page.evaluate(() => log), [`0002-11-12 ${!min}`, `0020-11-12 ${!min}`])
    await page.click('#known button'); await page.waitForTimeout(250)
    expect(`half a year, min ${min}: sent`, sent(), min ? '' : '?picked=0020-11-12')
  }

  if (engine !== 'webkit') {
    await open(); await page.focus('#known input'); await page.keyboard.type('11122026'); await page.focus('#known button'); await page.keyboard.press('Enter'); await page.waitForURL(/picked=/)
    expect('typed, month then day then year, and sent', sent(), '?picked=2026-11-12')
  } else {
    await open(); await page.focus('#known button'); await page.keyboard.press('Alt+Shift+Tab'); await page.keyboard.type('11122026', { delay: 80 })
    see('typed into the date field (a shell under Playwright, not Safari)', await page.$eval('#known input', (i) => [i.value, i.validity.badInput]))
  }

  // Where it stops: a table of radios is one long list to the keyboard. Down is the next day, not the next week.
  await open(); await page.focus('[value="2026-11-12"]'); await page.keyboard.press('ArrowDown')
  expect('ArrowDown from Thursday the 12th', await day(), '2026-11-13')
  await page.getByRole('radio', { name: '19', exact: true }).click()
  expect('pointer in the table chooses', await page.$eval('#month :checked', (i) => i.value), '2026-11-19')
  see('and the focus after that click', await day() ?? 'not on the radio')
  expect('the cell names no weekday or month', await page.getByRole('radio', { name: '19', exact: true }).count(), 1)

  if (process.env.SHOTS) { await open(); await page.screenshot({ path: `${process.env.SHOTS}/the-day-${engine}.png`, fullPage: true }) }
}, { locale: 'en-GB' })

// Is it the disabled days that stop WebKit wrapping? The same three radios with none disabled.
await probe('the day: wrapping in a group with nothing disabled', async ({ page, blank, see }) => {
  await blank(['a', 'b', 'c'].map((v) => `<input type="radio" name="x" value="${v}">`).join(''), { css: false })
  await page.focus('[value=c]'); await page.keyboard.press('ArrowDown')
  see('ArrowDown from the last', await page.evaluate(() => document.activeElement.value))
}, { engines: ['webkit', 'chromium'] })
