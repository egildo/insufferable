// A date field and a list of days: what each lets through and sends, the keys of the list, and a day taken meanwhile, on a server of its own.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [whole, list], wrong: [mistake], js: [server_, isDay] } = printed('picking-a-day')
const fresh = () => new Function(`${server_}; return { visits, ask, taken, saturdays }`)()
const picked = new Function(`${isDay}; return picked`)()

let app = fresh()
const server = await serve(({ method, path, body }) => {
  if (method === 'POST') return app.ask(new URLSearchParams(body).get('day') ?? '')
  return path.startsWith('/visits/') ? '<!doctype html><title>Booked</title>' : app.visits()
})

await probe('picking a day', async ({ page, engine, expect, blank }) => {
  const date = () => page.evaluate(() => { const i = document.querySelector('input'); return [i.value, i.validity.valid, [...new FormData(i.form)]] })
  await blank(whole.replace(/^[\s\S]*?(?=<h1>)/, ''), { css: false })
  await page.fill('input', '2026-11-14')
  expect('sends year, month, day', await date(), ['2026-11-14', true, [['picked', '2026-11-14']]])
  await page.fill('input', '2026-08-31')
  expect('a day before min is refused', (await date())[1], false)

  if (engine === 'chromium') {
    for (const [what, html, valid] of [['with min', '<input type="date" min="2026-09-01">', false], ['with no min', '<input type="date">', true]]) {
      await blank(`<form>${html}</form><script>window.seen = []; document.querySelector('input').addEventListener('change', (e) => seen.push([e.target.value.slice(0, 4), e.target.validity.valid]))</script>`, { css: false })
      await page.focus('input'); await page.keyboard.type('11142026', { delay: 20 })
      expect(`typing the year ${what}: 2, 20, 202, each a change`, await page.evaluate(() => seen), [['0002', valid], ['0020', valid], ['0202', valid], ['2026', true]])
    }
  }

  // The list, as printed.
  await blank(list, { css: false })
  const at = () => page.evaluate(() => document.querySelector(':checked')?.value.slice(8) ?? '')
  const press = async (key) => { await page.keyboard.press(key); return at() }
  expect('no day chosen stops the form', await page.evaluate(() => document.forms[0].checkValidity()), false)
  await page.focus('[value="2026-11-14"]'); await page.keyboard.press('Space') // WebKit does not focus a clicked button
  expect('down from the 14th', await press('ArrowDown'), '21')
  expect('past the last free day: WebKit stops, the others go round', await press('ArrowDown'), engine === 'webkit' ? '21' : '14')
  await blank(list.replaceAll(/ disabled>/g, ' aria-disabled="true">'), { css: false })
  await page.focus('[value="2026-11-14"]'); await page.keyboard.press('Space')
  expect('only aria-disabled: an arrow chooses it', await press('ArrowUp'), '07')
  expect('  and it is sent', await page.evaluate(() => new FormData(document.forms[0]).get('day')), '2026-11-07')
  await blank(list.replaceAll(/<input (?![^>]*disabled)/g, '<input disabled '), { css: false })
  expect('every day taken: valid, and no day sent', await page.evaluate(() => [document.forms[0].checkValidity(), [...new FormData(document.forms[0])]]), [true, []])

  await blank(mistake, { css: false })
  await page.fill('input', '2026-11-07')
  expect('the mistake accepts the taken 7th', await page.evaluate(() => document.querySelector('input').validity.valid), true)
  await page.fill('input', '2026-11-10')
  expect('and does keep to the step', await page.evaluate(() => document.querySelector('input').validity.stepMismatch), true)

  // Taken meanwhile.
  app = fresh()
  await page.goto(server.at + '/visits'); await page.check('[value="2026-11-14"]')
  app.taken.add('2026-11-14') // somebody else
  await page.click('button')
  expect('a day taken meanwhile: the reason at the top has the focus', await settles(() => page.evaluate(() => document.activeElement.textContent), 'Not sent14 November has just been taken. Choose another.'), 'Not sent14 November has just been taken. Choose another.')
  expect('  and the day is now taken', await page.evaluate(() => [document.title, document.querySelector('[value="2026-11-14"]').disabled, document.querySelector('[value="2026-11-14"]').parentElement.textContent.trim()]), ['Not sent: Ask for a visit', true, '14 November, taken'])
  await page.check('[value="2026-11-21"]'); await page.click('button')
  expect('a free day is booked', await settles(() => page.title(), 'Booked'), 'Booked')
  expect('the same again is refused, as the page warns', app.ask('2026-11-21').status, 422)
  expect('no day, and a day never offered', ['', '2026-11-08', '<b>'].map((day) => { const a = app.ask(day); return [a.status, a.body.includes('Choose a Saturday in the list.'), a.body.includes('<b>')] }), Array(3).fill([422, true, false]))
  // Ticked, then taken, then shown again.
  app = fresh()
  for (const how of ['Back', 'reload']) {
    app.taken.delete('2026-11-14')
    await page.goto(server.at + '/visits'); await page.check('[value="2026-11-14"]')
    if (how === 'Back') { await page.goto(server.at + '/visits/x'); app.taken.add('2026-11-14'); await page.goBack() }
    else { app.taken.add('2026-11-14'); await page.reload() }
    await settles(() => page.isDisabled('[value="2026-11-14"]'), true); await page.waitForTimeout(300)
    expect(`${how} after the day went: no dot, and the form is held`, await page.evaluate(() => [!!document.querySelector(':checked'), document.forms[0].checkValidity()]), [false, false])
  }
  for (const day of app.saturdays) app.taken.add(day)
  await page.goto(server.at + '/visits')
  expect('all taken: words and a link, no button', await page.evaluate(() => [document.querySelector('p').textContent.trim(), document.querySelectorAll('button').length]), ['No Saturday is free in November. See December', 0])
  expect('the server takes real days inside the bounds', ['2026-09-01', '2026-12-31', '2026-02-30', '2026-11-31', '2026-08-31', '2027-01-01', '0020-11-14', '14/11/2026', '', '2026-13-01'].map(picked), [true, true, false, false, false, false, false, false, false, false])
})
server.close()
