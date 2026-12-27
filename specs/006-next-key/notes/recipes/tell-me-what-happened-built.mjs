// Probe for tell-me-what-happened-built.html. The server is played by page.route.
import { probe } from '../../probes/browser.mjs'

const at = '/specs/006-next-key/notes/recipes/tell-me-what-happened-built.html'
const row = (text, action, button) => `<li>${text}<form action="${action}" method="post"><button>${button}</button></form></li>`

await probe('what happened: built from the recipe', async ({ page, base, see, expect }) => {
  let reply, hold = 0, posts = []
  await page.route('**/*', async (route) => {
    if (route.request().method() !== 'POST') return route.continue()
    posts.push(new URL(route.request().url()).pathname)
    const now = reply, wait = hold
    await new Promise((done) => setTimeout(done, wait))
    await route.fulfill(typeof now === 'string' ? { status: 500, contentType: 'text/html', body: now } : { json: now })
  })
  const load = async () => { posts = []; hold = 0; await page.goto(base + at) }
  const text = (sel) => page.$$eval(sel, (all) => all.map((e) => e.textContent.trim().replace(/\s+/g, ' ')))
  const active = () => page.evaluate(() => { const a = document.activeElement; return a.tagName + ':' + (a.id || a.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)) })
  const settle = () => page.waitForTimeout(150)
  const save = async (answer, how = 'click') => {
    reply = answer
    await page.fill('#add input', 'Lovage')
    how === 'click' ? await page.click('#add button') : await page.press('#add input', 'Enter')
    await settle()
  }
  const full = { said: 'Not saved: the drawer is full.' }
  const saved = { said: 'Saved Lovage.', row: row('Lovage', '/batches/3/remove', 'Remove Lovage') }
  const gone = { said: 'Removed Borlotto bean.', row: row('Removed: Borlotto bean. Kept until 26 January.', '/batches/1/restore', 'Restore Borlotto bean') }

  await load()
  await save(full)
  expect('refused: alerts', await text('[role=alert]'), ['Not saved: the drawer is full.'])
  see('focus after a click on Save', await active())
  await save(full)
  expect('refused twice: still one alert', (await text('[role=alert]')).length, 1)
  reply = gone
  await page.click('text=Remove Borlotto bean'); await settle()
  see('focus after Remove', await active())
  expect('after a removal made room, the refusal stays', (await text('[role=alert]')).length, 1)
  await save(saved, 'enter')
  expect('saved: alert goes', await text('[role=alert]'), [])
  expect('saved: line', await text('#line'), ['Saved Lovage.'])
  see('focus after Enter', await active())
  see('field after save', await page.inputValue('#add input'))
  see('history times', await page.$$eval('#log time', (all) => all.map((t) => t.dateTime)))

  // no answer, and an answer that is not JSON
  await load()
  await save('<h1>500</h1>')
  expect('a 500 page reads as no answer', await text('[role=alert]'), ['No answer came. We do not know whether this was done.'])

  // a second press while the first is out
  await load()
  hold = 600; await save(saved)
  reply = gone; await page.click('text=Remove Borlotto bean'); await page.waitForTimeout(900)
  expect('second press: requests sent', posts, ['/batches'])
  see('second press: what was said about it', { line: await text('#line'), alerts: await text('[role=alert]'), log: (await text('#log li')).length })

  // she has gone elsewhere: into a field, then merely reading
  await load()
  hold = 500; reply = gone
  await page.click('text=Remove Borlotto bean'); await page.click('#deposit'); await page.waitForTimeout(700)
  expect('answer while in a field: focus stays', await active(), 'INPUT:deposit')
  see('answer while in a field: the line, and its distance in px from where the row is', [await text('#line'), await page.evaluate(() => Math.round(document.querySelector('#batches').getBoundingClientRect().top - document.querySelector('#line').getBoundingClientRect().bottom))])
  await load()
  await page.setViewportSize({ width: 800, height: 300 })
  hold = 500; reply = gone
  await page.click('text=Remove Borlotto bean')
  await page.locator('#log-title').click(); await page.mouse.wheel(0, 2000); await page.waitForTimeout(100)
  const before = await page.evaluate(() => scrollY)
  await page.waitForTimeout(700)
  see('answer while reading further down: focus, scroll before and after', [await active(), before, await page.evaluate(() => scrollY), await text('#line')])
  await page.setViewportSize({ width: 1024, height: 700 })

  // the neighbours: a search form and a dialog's own form
  await load()
  reply = { said: 'x' }
  await page.fill('[role=search] input', 'bean'); await page.press('[role=search] input', 'Enter'); await settle()
  see('search: url, requests, alerts', [page.url().replace(base, '').split('/').pop(), posts, await text('[role=alert]')])
  await load()
  await page.click('#open'); await page.click('#about button'); await settle()
  see('dialog Close: still open, requests, alerts', [await page.$eval('#about', (d) => d.open), posts, await text('[role=alert]')])

  // control: with the script told to mind only method=post, both neighbours behave
  await page.route('**/control.html', async (route) => {
    const html = await (await page.request.get(base + at)).text()
    await route.fulfill({ contentType: 'text/html', body: html.replace("  event.preventDefault()\n", "  if (event.target.method !== 'post') return\n  event.preventDefault()\n") })
  })
  await page.goto(base + '/control.html'); posts = []
  await page.click('#open'); await page.click('#about button'); await settle()
  expect('control: dialog closes', await page.$eval('#about', (d) => d.open), false)
  await page.fill('[role=search] input', 'bean'); await page.press('[role=search] input', 'Enter'); await settle()
  expect('control: search navigates', page.url().endsWith('?q=bean'), true)

  // someone else's change
  await load()
  await page.evaluate(() => changed('Mira', '9.00'))
  expect('unused field: written quietly', [await page.inputValue('#deposit'), (await text('[role=alert]')).length], ['9.00', 0])
  await page.fill('#deposit', '8.00'); await page.evaluate(() => changed('Mira', '9.50'))
  expect('used field: interrupted', await page.inputValue('#deposit'), '8.00')
  await page.click('text=Take theirs')
  expect('taken', [await page.inputValue('#deposit'), (await text('[role=alert]')).length], ['9.50', 0])

  // a price that is saved is not a list row
  await load()
  await page.$eval('#deposit-row', (p) => { p.outerHTML = '<form action="/deposit" method="post" id="dep"><input name="d" value="9"><button>Save deposit</button></form>' })
  reply = { said: 'Saved the deposit.' }; await page.click('#dep button'); await settle()
  see('success without a row is drawn as', await page.$eval('#dep + *', (e) => e.getAttribute('role') + ' ' + e.textContent))
  reply = { said: 'Saved the deposit.', row: '<li>Deposit 9 €</li>' }; await page.click('#dep button'); await settle()
  see('success with a row: the batch list now', await text('#batches li'))
  see('and the line, in the other form', await text('#line'))

  // dialog news and the print run
  await load()
  await page.click('#print'); await page.waitForTimeout(500)
  expect('sum', await text('#sum'), ['11 of 12 printed. Did not print: 7.'])
  await page.click('#print'); await page.waitForTimeout(500)
  see('sum after a second run', await text('#sum'))
}, { viewport: { width: 1024, height: 700 } })

await probe('what happened: no script', async ({ page, base, expect }) => {
  let sent
  await page.route('**/batches', (route) => { sent = route.request().method(); route.fulfill({ contentType: 'text/html', body: '<p>ok' }) })
  await page.goto(base + at)
  await page.fill('#add input', 'Lovage'); await page.click('#add button'); await page.waitForTimeout(200)
  expect('the form posts', sent, 'POST')
}, { javaScriptEnabled: false })

await probe('what happened: the kit classes, as worded', async ({ page, blank, see }) => {
  await blank(`<div role="alert" id="a"><p>Not saved.</p></div><div role="alert" class="danger" id="b"><p>Not saved.</p></div><div role="alert" class="callout danger" id="c"><p>Not saved.</p></div>`)
  see('border / background for none, "danger", "callout danger"', await page.$$eval('[role=alert]', (all) => all.map((e) => { const s = getComputedStyle(e); return `${s.borderInlineStartWidth} ${s.backgroundColor}` })))
}, { engines: ['chromium'] })
