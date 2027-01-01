// The line, the message that stays, the log and the toast: the printed page, scripts and dialog, on a server of their own.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [page_, script, toast, dialog], wrong: [mistake] } = printed('where-a-message-goes')

let mode = 'saved', delay = 0, code = script, asked, extra = ''
const server = await serve(async ({ method, request }) => {
  if (method === 'GET') return page_ + extra + code
  asked = request.headers.accept
  await new Promise((done) => setTimeout(done, delay))
  if (mode === 'drop') { request.socket.destroy(); return '' }
  if (mode === 'error') return { status: 502, body: '<h1>Bad gateway</h1>' }
  const [status, words] = mode === 'full' ? [422, 'Not saved: the notebook is full.'] : [200, 'Saved Quince paste.']
  return { status, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ words }) }
})

await probe('where a message goes', async ({ page, engine, expect, blank }) => {
  const posts = () => server.log.filter((line) => line.startsWith('POST')).length
  const shown = () => page.evaluate(() => [document.getElementById('line').textContent, [...document.querySelectorAll('[role=alert]')].map((a) => a.textContent), document.querySelectorAll('.log li').length])
  const heard = async (what, want) => expect(what, await settles(shown, want), want)
  const open = async () => { mode = 'saved'; delay = 0; await page.goto('about:blank'); await page.goto(server.at + '/notebook'); server.log.length = 0 }
  const save = async () => { await page.fill('[name=batch]', 'Quince paste'); await page.click('button') }
  const full = 'Not saved: the notebook is full.', lost = 'We could not tell whether this was saved. Reload the page and look before saving again.'

  code = ''; await open()
  expect('no script: the title, the line, the note and the log are there', [await page.title(), await page.locator('[role=note]').count(), await page.locator('.log li').count()], ['Saved Quince paste · Notebook', 1, 1])
  expect('the log is named, and is a list', (await page.locator('.log').ariaSnapshot()).split('\n')[0], '- list "What went on":')
  expect('the log is not live', await page.evaluate(() => document.querySelector('.log').closest('[aria-live], [role=log], [role=status], [role=alert]')), null)

  code = script; await open(); await save()
  await heard('saved: the line speaks, and the log has it', ['Saved Quince paste.', [], 2])
  expect('it asks for JSON', asked, 'application/json')
  mode = 'full'; await save()
  await heard('refused: an alert, and the line is empty', ['', [full], 3])
  expect('the alert comes after the form, and the note is untouched', await page.evaluate(() => [document.querySelector('form').nextElementSibling.role, document.querySelector('[role=note]').textContent.trim()]), ['alert', '11 of 12 labels printed. Did not print: 7.'])
  const first = await page.$('[role=alert]'); await save()
  await heard('refused again: one alert', ['', [full], 4])
  expect('and it is a new one', await first.evaluate((a) => a.isConnected), false)
  expect('the title no longer says what was saved before', await page.title(), 'Notebook')
  mode = 'saved'; await save()
  await heard('saved: the alert goes', ['Saved Quince paste.', [], 5])
  extra = dialog + '<form action="/out"><button>Out</button></form>'; await open(); mode = 'full'
  await page.evaluate(() => document.querySelector('dialog').showModal()); await page.fill('textarea', 'Set well.'); await page.click('dialog button')
  expect('the dialog form: its alert is inside the dialog', await settles(() => page.evaluate(() => document.querySelector('dialog [role=alert]')?.textContent), full), full)
  mode = 'saved'; await page.click('dialog button')
  expect('and its own line speaks', await settles(() => page.evaluate(() => [document.querySelector('dialog [role=status]').textContent, document.getElementById('line').textContent, document.querySelector('[role=alert]')]), ['Saved Quince paste.', 'Saved Quince paste.', null]), ['Saved Quince paste.', 'Saved Quince paste.', null])
  extra = ''
  for (const how of ['drop', 'error']) {
    await open(); mode = how; await save()
    await heard(`${how}: nobody knows`, ['', [lost], 2])
  }
  code = script.replace('10_000', '300'); await open(); delay = 900; await save()
  await heard('too slow: nobody knows', ['', [lost], 2])
  code = script; await open(); delay = 300; await save(); await page.click('button'); await page.waitForTimeout(600)
  expect('a second press while it waits is ignored', posts(), 1)
  expect('the log line has its time for the machine and for the eye', await page.evaluate(() => { const t = document.querySelector('.log li:last-child time'); return [!Number.isNaN(Date.parse(t.dateTime)), /\d{4}, \d\d:\d\d|\d{4} at \d\d:\d\d/.test(t.textContent)] }), [true, true])

  await blank('<button style="position:fixed;inset:auto 1rem 1rem auto">Under</button>' + toast.replace('6000', '700'), { css: false })
  const toasted = () => page.evaluate(() => [...document.querySelectorAll('.toasts .toast')].map((t) => t.textContent))
  expect('the region is there, empty', await toasted(), [])
  await page.evaluate(() => { window.toast('one'); window.toast('two') })
  expect('one at a time', await toasted(), ['two'])
  expect('it covers what is under it', await page.evaluate(() => { const b = document.querySelector('button').getBoundingClientRect(); return document.elementFromPoint(b.right - 3, b.bottom - 8).closest('.toasts') !== null }), true)
  expect('and it leaves by itself', await settles(toasted, []), [])

  await blank('<p role="status">Behind.</p><button id="behind">Behind</button>' + dialog, { css: false })
  await page.evaluate(() => document.querySelector('dialog').showModal())
  expect('behind a modal dialog: no focus', await page.evaluate(() => { document.getElementById('behind').focus(); return document.activeElement.id }), '')
  expect('and no click', await page.evaluate(() => { const b = document.getElementById('behind').getBoundingClientRect(); return document.elementFromPoint(b.x + 2, b.y + 2)?.id === 'behind' }), false)
  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    const words = nodes.filter((n) => !n.ignored).map((n) => n.name?.value)
    expect('and its message is not in Chromium\'s tree', [words.includes('Behind.'), words.includes('Save the note')], [false, true])
  }
  expect('the dialog has its own line, inside', await page.locator('dialog [role=status]').count(), 1)

  await blank(mistake.replace('6000', '500'), { css: false })
  expect('the mistake: there at first', await page.locator('.toast').count(), 1)
  expect('and then no trace', await settles(() => page.evaluate(() => document.body.textContent.includes('Not saved')), false), false)
})
server.close()
