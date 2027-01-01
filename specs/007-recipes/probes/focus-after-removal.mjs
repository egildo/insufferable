// Where the focus is after a row, a question or a message goes, on a server of its own.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [list, script, dialog, message], wrong: [mistake], js: [asking, redraw] } = printed('focus-after-removal')

const withDialog = script.replace(/  list\.addEventListener\('submit'[\s\S]*?\n  }\)\n/, `${asking}\n`)
const withRedraw = script.replace('\n}\n</script>', `\n${redraw}\n  window.redraw = redraw\n}\n</script>`)
if (withDialog === script || withRedraw === script) throw new Error('the pieces found no place')

let reply = 204, release
const server = await serve(async ({ method, path, request }) => {
  if (method === 'POST') {
    if (reply === 'wait') await new Promise((done) => { release = done })
    return request.headers.accept === 'application/json' ? { status: reply === 'wait' ? 204 : reply } : { status: 303, headers: { location: '/bare' } }
  }
  if (path === '/wrong') return mistake
  if (path === '/message') return message
  if (path === '/no-field') return list.replace(/<form action="\/labels"[\s\S]*?<\/form>\n/, '') + script
  if (path === '/nav') return list.replace('<h1', '<ul><li><a href="#x">Home</a></li></ul>\n<h1') + withRedraw
  if (path === '/bare') return list
  return list + (path === '/ask' ? dialog + withDialog : path === '/redraw' ? withRedraw : script)
})

await probe('focus after removal', async ({ page, engine, expect }) => {
  reply = 204
  const where_ = () => { const at = document.activeElement; return at.getAttribute('aria-label') ?? (at.matches('span, h1') ? at.textContent : at.id || at.tagName.toLowerCase()) }
  const focus = () => page.evaluate(where_)
  // Read in one go: read one after the other, the focus may be from before the removal and the list from after it.
  const both = () => page.evaluate(`[(${where_})(), [...document.querySelectorAll('li span')].map((item) => item.textContent)]`)
  const left = () => page.locator('li span').allTextContents()
  const button = (name) => page.getByRole('button', { name: `Remove ${name}`, exact: true })
  const open = async (path = '/labels') => { server.log.length = 0; await page.goto(server.at + path) }
  const now = (want, items) => settles(both, [want, items], 4000)
  const holds = async (what, want, items) => expect(what, await now(want, items), [want, items])
  const press = async (name) => { await button(name).focus(); await page.keyboard.press('Enter') }
  const held = async () => { for (let n = 0; n < 5; n++) { await page.keyboard.down('Enter'); await page.waitForTimeout(80) } await page.keyboard.up('Enter') }

  await open(); await button('windfall').click()
  await holds('a clicked ×: on to the next', 'Remove ripe', ['for jelly', 'ripe'])
  expect('and says so', await page.textContent('#said'), 'Removed windfall.')
  await press('ripe'); await holds('the last: back to the one before', 'Remove for jelly', ['for jelly'])
  await press('for jelly'); await holds('the only one: the field', 'label', [])

  await open(); await button('for jelly').focus(); await held(); await page.waitForTimeout(400)
  await holds('Enter held: one label gone', 'Remove windfall', ['windfall', 'ripe'])

  await open(); reply = 'wait'; await press('windfall'); await settles(() => server.log.includes('POST /labels'), true)
  await page.keyboard.press('Enter'); await page.waitForTimeout(200)
  expect('pressed again while waiting: one request, nothing moved', [server.log.filter((l) => l.startsWith('POST')).length, await focus(), (await left()).length], [1, 'Remove windfall', 3])
  await page.fill('#label', 'late'); release()
  await holds('gone to type: left alone', 'label', ['for jelly', 'ripe'])

  for (const [what, status] of [['refused', 409], ['signed out, by redirect', 303]]) {
    await open(); reply = status; if (status === 303) await page.route('**/labels', (route) => route.request().method() === 'POST' ? route.fulfill({ status: 200, body: 'Sign in' }) : route.fallback())
    await press('windfall')
    await settles(() => page.textContent('#said'), 'windfall is still listed. The server did not confirm.')
    await holds(what, 'Remove windfall', ['for jelly', 'windfall', 'ripe'])
    await page.unroute('**/labels')
  }
  reply = 204

  await open('/ask'); await button('windfall').click()
  expect('the question opens on Cancel', await settles(focus, 'button'), 'button')
  expect('  it is Cancel', await page.evaluate(() => document.activeElement.value), 'cancel')
  await page.keyboard.press('Enter'); await holds('Cancel: back to the button', 'Remove windfall', ['for jelly', 'windfall', 'ripe'])
  await button('windfall').focus(); await held(); await page.waitForTimeout(400)
  expect('Enter held: nothing removed', [(await left()).length, server.log.filter((l) => l.startsWith('POST')).length], [3, 0])
  await open('/ask'); await button('windfall').click(); await page.click('dialog [value=remove]')
  await holds('Remove: on to the next', 'Remove ripe', ['for jelly', 'ripe'])

  await open('/redraw')
  const items = (...names) => page.evaluate((names) => { window.redraw(names.map((n) => `<li><span tabindex="-1">${n}</span> <button name="remove" value="${n}" aria-label="Remove ${n}">×</button></li>`).join('')) }, names)
  await button('windfall').focus(); await items('new', 'for jelly', 'windfall', 'ripe')
  await holds('drawn again, their row moved: the same button', 'Remove windfall', ['new', 'for jelly', 'windfall', 'ripe'])
  await items('new', 'for jelly', 'ripe'); await holds('their row gone: the name now there', 'ripe', ['new', 'for jelly', 'ripe'])
  await page.keyboard.press('Enter'); await page.waitForTimeout(200)
  expect('  where Enter does nothing', (await left()).length, 3)
  await page.fill('#label', 'x'); await items('one'); await holds('they were elsewhere: left alone', 'label', ['one'])

  await open('/nav'); await page.getByRole('link', { name: 'Home' }).focus(); await items('one')
  await holds('in another list of the page: left alone, and the list drawn', 'a', ['one'])

  await open('/no-field'); for (const name of ['for jelly', 'windfall', 'ripe']) { await press(name); await settles(() => button(name).count(), 0) }
  await holds('no field that adds: the heading', 'Labels', [])

  await open('/bare'); await press('windfall')
  expect('with no script the form is sent', await settles(() => server.log.includes('POST /labels'), true), true)

  await page.goto(server.at + '/message'); await page.getByRole('button', { name: 'Close' }).focus(); await page.keyboard.press('Enter')
  expect('a message closed by key: to what it was about', await settles(focus, 'print'), 'print')
  await page.goto(server.at + '/message'); await page.evaluate(() => { window.printed = 0; document.getElementById('print').onclick = () => window.printed++ })
  await page.getByRole('button', { name: 'Close' }).focus(); await held()
  expect('Enter held on Close prints nothing', await page.evaluate(() => window.printed), 0)
  await page.goto(server.at + '/message'); await page.evaluate(() => { const i = document.createElement('input'); i.id = 'other'; document.body.append(i); i.focus(); document.querySelector('#note button').click() })
  expect('closed while elsewhere: left alone', await focus(), 'other')

  const wrong = async () => { await page.goto(server.at + '/wrong') }
  const nth = (n) => page.locator('ul button').nth(n)
  const where = () => page.evaluate(() => [...document.querySelectorAll('ul button')].indexOf(document.activeElement))
  await wrong(); await nth(2).focus(); await page.keyboard.press('Enter')
  expect('the mistake: from the last to the top', await where(), 0)
  await wrong(); await nth(0).focus(); await held()
  expect('the mistake: held, the list empties', await page.locator('li').count(), 0)
  expect('the mistake: and the focus is on the page', await page.evaluate(() => document.activeElement === document.body), true)
})
server.close()
