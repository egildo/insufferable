// The returned page as printed, served with its status by a small server of its own, so that sending and Back are real.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [html, script], wrong: [mistake], js: [js] } = printed('refused-by-the-server')
const list = new Function(`${js}; return list`)()

const head = '<!doctype html><html lang="en"><meta charset="utf-8">'
const whole = (page) => (page.startsWith('<!doctype') ? page : head + page)
const blankForm = head + '<title>New batch</title><form method="post" action="/batches"><input name="name"><input type="password" name="pw"><button>Add</button></form>'
let refusal, slow = 0
const server = await serve(({ method, path, body }) => {
  if (method === 'GET') return path === '/batches/new' ? blankForm : path === '/batches' ? refusal : head + '<title>Saved</title>Saved'
  if (body.includes('slow')) return slow++ ? { status: 422, body: refusal } : new Promise((done) => setTimeout(() => done({ status: 303, headers: { location: '/batches/1' } }), 600))
  return body.includes('freed') ? { status: 303, headers: { location: '/batches/1' } } : { status: 422, body: refusal }
})

await probe('refused by the server', async ({ page, engine, expect }) => {
  const focus = () => page.evaluate(() => { const e = document.activeElement; return e.id || (e.getAttribute('role') ?? e.tagName) })
  const wait = () => page.waitForTimeout(400)
  const marked = () => page.evaluate(() => [...document.querySelectorAll('input[aria-invalid]')].map((i) => [i.getAttribute('aria-invalid'), document.getElementById(`${i.id}-why`).textContent.length > 0]))
  const open = async (returned) => {
    refusal = whole(returned)
    await page.goto('about:blank'); await page.goto(server.at + '/batches/new')
    await page.fill('[name=name]', 'Orchard row 3'); await page.fill('[name=pw]', 'plum'); server.log.length = 0
    const answer = page.waitForResponse((r) => r.request().method() === 'POST')
    await page.click('button'); const status = (await answer).status()
    await page.waitForLoadState(); await wait()
    return status
  }
  const go = async (act) => { server.log.length = 0; const error = await act().then(() => '', (e) => e.message.split('\n')[0]); await wait(); return error }
  const title = () => page.title().catch(() => '')

  expect('422 is shown like a page', [await open(html), await title()], [422, 'Not saved: New batch'])
  expect('a whole page, in no quirks mode, wide as the screen', await page.evaluate(() => [document.compatMode, document.documentElement.lang, document.querySelector('[name=viewport]') !== null]), ['CSS1Compat', 'en', true])
  expect('focus on the list, no script', await focus(), 'group')
  expect('the list is named', (await page.locator('[role=group]').ariaSnapshot()).split('\n')[0].includes('group "Not saved: 4 problems"'), true)
  expect('the field is named, and described by its reason', await page.evaluate(() => { const i = document.getElementById('name'); return [i.labels[0].textContent, document.getElementById(i.getAttribute('aria-describedby')).textContent.slice(0, 15)] }), ['Name', '“Orchard row 3”'])
  await page.keyboard.press('Tab')
  expect('Tab goes to the first link, except in WebKit', await page.evaluate(() => document.activeElement.getAttribute('href') ?? document.activeElement.id), engine === 'webkit' ? 'name' : '#name')
  const label = () => page.evaluate(() => document.querySelector('[for=name]').getBoundingClientRect().top >= 0)
  await page.setViewportSize({ width: 600, height: 150 })
  await page.click('a[href="#name"]'); await wait()
  expect('a link focuses its field, label in view', [await focus(), await label()], ['name', true])
  await open(html.replace(/<style>.*<\/style>/, ''))
  await page.click('a[href="#name"]'); await wait()
  expect('without the line of style the label is off screen', await label(), false)
  await page.setViewportSize({ width: 1280, height: 720 })

  await open(html)
  await page.fill('#name', 'Orchard row 4')
  expect('without the script the mark stays', (await marked())[0], ['true', true])

  await open(html)
  await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
  expect('Tab, with Option in WebKit, reaches the first link', await page.evaluate(() => document.activeElement.getAttribute('href')), '#name')

  await open(html + script)
  expect('focus still on the list', await focus(), 'group')
  await page.fill('#name', 'Orchard row 4')
  expect('a new answer: mark and reason go', await marked(), [['false', false], ['true', true]])
  await page.fill('#name', 'Orchard row 3')
  expect('the refused one: both return', await marked(), [['true', true], ['true', true]])
  await page.fill('#crates', '6'); server.log.length = 0
  await page.click('button'); await wait()
  expect('and the form still goes', server.log.includes('POST /batches'), true)
  await page.fill('#name', 'freed'); await page.fill('#crates', '6'); await page.click('button'); await wait()
  expect('saved', await title(), 'Saved')
  expect('303: a reload sends nothing', [await go(() => page.reload()), server.log.filter((l) => l.startsWith('POST'))], ['', []])
  await go(() => page.goBack()); await wait()
  expect('back from the saved page, the mark fits the field', await page.evaluate(() => [...document.querySelectorAll('input[aria-invalid]')].map((i) => i.getAttribute('aria-invalid') === String(i.value === i.defaultValue))), [true, true])
  expect('only WebKit sends the refused form again', server.log.includes('POST /batches'), engine === 'webkit')

  const lazy = script.replace(/.*addEventListener\('pageshow'.*\n/, '')
  for (const [code, fits] of [[script, true], [lazy, false]]) {
    await open(html + code)
    await page.fill('#name', 'Orchard row 4')
    await page.goto(server.at + '/elsewhere'); await go(() => page.goBack())
    expect(`away and Back, ${fits ? 'with' : 'without'} the pageshow line: the mark fits`, await page.evaluate(() => { const i = document.getElementById('name'); return i.getAttribute('aria-invalid') === String(i.value === i.defaultValue) }), fits)
  }

  await open(`<input id="n" type="number" value="eight" aria-invalid="true"><b id="n-why">No.</b><textarea id="t" aria-invalid="true">a</textarea><b id="t-why">No.</b><input id="k" type="checkbox" checked aria-invalid="true"><b id="k-why">No.</b>` + script)
  await page.fill('#t', 'b'); await page.uncheck('#k')
  expect('an unreadable number keeps its reason; a textarea loses its mark; a checkbox keeps its own', await page.evaluate(() => [document.getElementById('n-why').textContent, document.getElementById('t').getAttribute('aria-invalid'), document.getElementById('k').getAttribute('aria-invalid')]), ['No.', 'false', 'true'])

  await open(`<form><input id="n" value="x" aria-invalid="true"><b id="n-why">No.</b><input id="ok" value="y" aria-invalid="false"><button type="reset">Reset</button></form>` + script)
  expect('a field marked as good is left alone', await page.getAttribute('#ok', 'aria-invalid'), 'false')
  await page.fill('#n', 'z'); await page.click('button'); await wait()
  expect('reset brings back the answer, the mark and the reason', await page.evaluate(() => [document.getElementById('n').value, document.getElementById('n').getAttribute('aria-invalid'), document.getElementById('n-why').textContent]), ['x', 'true', 'No.'])

  await page.setViewportSize({ width: 600, height: 150 })
  await open(html.replace(/<input id="name"[^>]*>/, '<textarea id="name" name="name" aria-invalid="true" aria-describedby="name-why">a</textarea>'))
  await page.click('a[href="#name"]'); await wait()
  expect('a textarea keeps its label in view too', await label(), true)
  await page.setViewportSize({ width: 1280, height: 720 })

  await open(html); await page.fill('#name', 'slow'); await page.fill('#crates', '6'); server.log.length = 0; slow = 0
  const add = await page.locator('button').evaluate((b) => { b.scrollIntoView(); const { x, y } = b.getBoundingClientRect(); return [x + 5, y + 5] })
  await page.mouse.click(...add); await page.waitForTimeout(150); await page.mouse.click(...add) // the bare mouse: page.click would wait for the answer
  await settles(title, 'Not saved: New batch'); await page.waitForTimeout(800)
  expect('two presses on a slow server: both arrive, and the person sees the refusal', [server.log.filter((l) => l === 'POST /batches').length, await title()], [2, 'Not saved: New batch'])

  await open(html)
  await page.click('a[href="#jar"]'); await wait()
  expect('the link to the radio buttons focuses the first, and the choice stays', [await focus(), await page.locator('[value=large]').isChecked()], ['jar', true])
  expect('the group is named, and marked as refused', (await page.locator('fieldset').ariaSnapshot()).split('\n')[0], '- radiogroup "Jar" [invalid]:')
  expect('and described by its reason', await page.evaluate(() => document.getElementById(document.querySelector('fieldset').getAttribute('aria-describedby')).textContent), 'There are no large jars left. Choose small.')
  for (const [with_, page_, want] of [['without the script', html, engine === 'webkit' ? 'Orchard row 3' : '7Orchard row 3'], ['with the script', html + script, '7']]) for (const how of ['Enter', 'click']) {
    await open(page_); const link = page.locator('a[href="#name"]')
    for (const _ of with_ === 'with the script' ? [1, 2] : [1]) { if (how === 'Enter') { await link.focus(); await page.keyboard.press('Enter') } else await link.click(); await wait(); await page.keyboard.type('7') }
    expect(`${with_}, typing after a link by ${how}`, await page.inputValue('#name'), want)
  }
  await open(html); await page.click('a[href="#name"]'); await wait(); await page.reload(); await wait()
  expect('a reload after a link: the focus is not on the list', await focus() !== 'group', true)
  await open(html + script); await page.check('[value=small]')
  expect('the script leaves the mark of the radio buttons', await page.getAttribute('fieldset', 'aria-invalid'), 'true')

  for (const [hash, focused] of [['#nothing', 'group'], ['#name', 'name']]) {
    refusal = html
    await page.goto('about:blank'); await page.goto(server.at + '/batches' + hash); await wait()
    expect(`autofocus on an address with ${hash}`, await focus(), focused)
  }

  for (const [action, focused] of [[' action="/batches"', 'group'], ['', 'name']]) {
    await open(html.replace(' action="/batches"', action))
    await page.evaluate(() => history.replaceState(null, '', '/batches')); await page.click('a[href="#name"]')
    await page.click('button'); await wait()
    expect(`after a link, a form ${action ? 'with' : 'without'} action`, await focus(), focused)
  }

  await open(`<title>New batch</title>${mistake}`)
  expect('the mistake: no focus, no title, no mark, no tie, no answer', await page.evaluate(() => { const i = document.querySelector('input'); return [document.activeElement.tagName, document.title, i.getAttribute('aria-invalid'), i.getAttribute('aria-describedby'), i.value] }), ['BODY', 'New batch', null, null, ''])

  await open(`<form method="post" action="/batches"><input name="name" value="Orchard row 3"><button>Add</button></form><script>document.querySelector('input').setCustomValidity('Taken.')</script>`)
  await page.fill('[name=name]', 'Orchard row 4'); server.log.length = 0; await page.click('button'); await wait()
  expect('held with setCustomValidity, the corrected name is not sent', server.log, [])

  const problems = [{ words: 'The notebook is closed for stocktaking until six.' }, { field: 'name', words: '“Orchard row 3” is already in the notebook. Choose another name.' }, { field: 'crates', words: 'Give 6 crates or fewer. There is no room for 8.' }, { field: 'jar', words: 'There are no large jars left. Choose small.' }]
  const shape = () => page.evaluate(() => { const g = document.querySelector('[role=group]'); return [g.tabIndex, g.autofocus, g.querySelector('h2').textContent, [...g.querySelectorAll('li')].map((li) => [li.textContent, li.querySelector('a')?.getAttribute('href') ?? null])] })
  await open(html); const printed = await shape()
  await open(list(problems))
  expect('the function writes the printed list', await shape(), printed)
})
server.close()
