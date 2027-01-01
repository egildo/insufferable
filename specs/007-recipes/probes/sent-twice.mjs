// A plain Save sent twice, and an addition with its key: the printed form, script and server function, on a server of their own.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [save, piece, script], wrong: [mistake], js: [js] } = printed('sent-twice')
const add = new Function(`${js}; return add`)
const head = '<!doctype html><html lang="en"><meta charset="utf-8"><title>New batch</title>'

// The server: the printed function behind the printed form. `mode` is how it misbehaves for the next POSTs.
let code = script, mode = '', delay = 0, caching = {}, jars = [], made = 0, serial = 0, handle = add()
const batches = []
let strip = false
const form = () => (strip ? piece.replace(' autocomplete="off"', '') : piece).replace('3f0c8a2e-91d4', `k${++serial}`) + code
const server = await serve(async ({ method, path, body, request }) => {
  if (method === 'GET') return path === '/saved' ? head + 'Saved' : { headers: caching, body: head + (path === '/batches/1' ? save : form()) }
  if (mode === 'drop') { request.socket.destroy(); return '' }
  const sent = new URLSearchParams(body)
  if (path === '/batches/1') { jars.push(sent.get('jars')); return { status: 303, headers: { location: '/saved' } } }
  if (mode === 'error') return { status: 502, body: '<h1>Bad gateway</h1>' }
  const reply = await handle('ada', sent, async (fruit, kilos) => { await new Promise((done) => setTimeout(done, delay)); batches.push(`${fruit} ${kilos}`); made++ })
  if (mode === 'lose') { request.socket.destroy(); return '' }
  if (!request.headers.accept?.includes('json')) return { status: 303, headers: { location: '/saved' } }
  return { status: reply.status, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ words: reply.words, key: reply.key }) }
})

await probe('sent twice', async ({ page, engine, expect }) => {
  const posts = () => server.log.filter((line) => line.startsWith('POST')).length
  const said = () => page.evaluate(() => [document.getElementById('said').textContent, document.querySelector('#batch [role=alert]')?.textContent ?? ''])
  const yes = (words) => [words, ''], no = (words) => ['', words]
  const open = async () => { mode = ''; delay = 0; handle = add(); batches.length = 0; await page.goto('about:blank'); await page.goto(server.at + '/batches/new'); server.log.length = 0 }
  const write = async (fruit, kilos) => { await page.fill('[name=fruit]', fruit); await page.fill('[name=kilos]', kilos) }
  const press = () => page.click('button')
  const heard = async (what, want) => expect(what, await settles(said, want), want)
  const key = () => page.inputValue('[name=key]')

  // The plain Save
  await page.goto(server.at + '/batches/1'); server.log.length = 0
  await press(); await page.waitForURL('**/saved'); await page.goBack(); await press(); await page.waitForURL('**/saved')
  expect('a plain Save sent twice stores 12 twice', jars.splice(0), ['12', '12'])
  server.log.length = 0; await page.reload()
  expect('303: a reload sends nothing', posts(), 0)

  // The script
  await open(); delay = 400; await write('Quince', '9')
  await page.focus('button'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter')
  await heard('waiting', yes('Adding Quince, 9 kg…'))
  expect('the button is not disabled, and keeps the focus', await page.evaluate(() => [document.querySelector('button').disabled, document.activeElement.tagName]), [false, 'BUTTON'])
  await heard('yes, in the status', yes('Added: Quince, 9 kg.'))
  expect('a second press while waiting is ignored', [posts(), batches.length], [1, 1])
  await press()
  await heard('a later press, nothing written', yes('Added once: Quince, 9 kg. To add another like it, write it again.'))
  expect('and adds nothing', batches.length, 1)
  await write('Quince', '9'); await press()
  await heard('the second crate, written again', yes('Added: Quince, 9 kg.'))
  expect('two batches', batches.length, 2)

  await open(); delay = 400; await write('Quince', '9'); await press(); await page.fill('[name=fruit]', 'Medlar')
  await heard('typed while waiting, then a yes', yes('Added: Quince, 9 kg.'))
  await press()
  await heard('the next press adds what was typed', yes('Added: Medlar, 9 kg.'))

  await open(); mode = 'lose'; await write('Quince', '9'); await press()
  await heard('the answer is lost: we could not tell, as an alert', no('We could not tell whether Quince, 9 kg was added. Press again: it will not be added twice.'))
  mode = ''; await press()
  await heard('pressed again', yes('Added once: Quince, 9 kg. To add another like it, write it again.'))
  expect('still one batch', batches.length, 1)

  await open(); mode = 'lose'; delay = 300; await write('Quince', '9'); await press(); await page.fill('[name=kilos]', '8')
  await heard('lost, and typed meanwhile', no('We could not tell whether Quince, 9 kg was added. The form has changed since. Look in the list before you send it.'))
  mode = ''; delay = 0; const before = await key(); await press()
  await heard('the corrected figure', no('Not added yet: Quince, 8 kg. This form has already added Quince, 9 kg. Press again to add this one too.'))
  expect('a 409 gives a new key at once', await key() !== before, true)
  await press()
  await heard('and one more press adds it', yes('Added: Quince, 8 kg.'))
  expect('the alert has gone, and both are there', [await page.locator('[role=alert]').count(), batches], [0, ['Quince 9', 'Quince 8']])

  await open(); await write('Quince', 'none'); await press()
  await heard('no, in the server\'s words', no('Not added. Give a fruit and its kilos.'))
  await write('Quince', '9'); await press()
  await heard('mended', yes('Added: Quince, 9 kg.'))

  await open(); mode = 'error'; await write('Quince', '9'); await press()
  await heard('an error page is not a no', no('We could not tell whether Quince, 9 kg was added. Press again: it will not be added twice.'))
  code = script.replace('10_000', '600'); await open(); delay = 1000; await write('Quince', '9'); await press()
  await heard('too slow: we could not tell', no('We could not tell whether Quince, 9 kg was added. Press again: it will not be added twice.'))
  delay = 0; await press()
  await heard('pressed again while the first is still at work: the server waits', yes('Added once: Quince, 9 kg. To add another like it, write it again.'))
  expect('one batch', batches.length, 1)
  code = script

  // Without the script
  code = ''; await open(); await write('Quince', '9'); await press(); await page.waitForURL('**/saved')
  expect('without the script the form still sends', batches, ['Quince 9'])

  // After Back and after a reload, as printed and with autocomplete="off" taken out
  code = script
  for (const off of [true, false]) {
    const added = { reload: off || engine !== 'firefox' ? 1 : 2, back: off || engine !== 'webkit' ? 1 : 2 }
    for (const how of ['reload', 'back']) {
      strip = !off; caching = { 'cache-control': 'private, no-cache' }; await open(); await write('Quince', '9'); await press()
      await heard('added', yes('Added: Quince, 9 kg.'))
      if (how === 'reload') await page.reload(); else { await page.goto(server.at + '/saved'); await page.goBack() }
      await page.waitForTimeout(400)
      if (off) expect(`${how}: the fields are empty`, await page.evaluate(() => [document.querySelector('[name=fruit]').value, document.querySelector('[name=kilos]').value]), ['', ''])
      await press(); await page.waitForTimeout(500)
      expect(`${how}, ${off ? 'as printed' : 'without autocomplete="off"'}: batches after one more press`, batches.length, added[how])
    }
  }
  strip = false; await open(); await write('Quince', '9'); await page.reload(); await page.waitForTimeout(300)
  expect('typed and not sent is gone', await page.inputValue('[name=fruit]'), '')
  caching = {}

  // The mistake
  mode = ''; handle = add(); await page.goto(server.at + '/saved')
  await page.setContent(mistake.replace('/batches"', `${server.at}/batches"`)); server.log.length = 0
  await page.fill('[name=fruit]', 'Quince'); await press(); await page.waitForTimeout(500)
  expect('disabled on click: nothing is sent, and the button stays off', [posts(), await page.locator('button').isDisabled()], [0, true])

  // One press, the connection closed with no answer
  for (const [used, times] of [[true, { chromium: 2, firefox: 10, webkit: 1 }], [false, { chromium: 1, firefox: 10, webkit: 1 }]]) {
    const other = await page.context().browser().newPage()
    if (used) { mode = ''; code = ''; await other.goto(server.at + '/batches/new') } else await other.setContent(`<form method="post" action="${server.at}/batches"><button>Add</button></form>`)
    if (used) await other.evaluate(() => document.querySelector('[name=fruit]').form.noValidate = true)
    mode = 'drop'; server.log.length = 0; await other.click('button').catch(() => {}); await page.waitForTimeout(1200)
    expect(`one press, ${used ? 'connection used before' : 'fresh connection'}: posts`, posts(), times[engine])
    await other.close()
  }
  mode = ''; code = script

  // The server's table
  const saved = []
  let open_ = () => {}
  const held = () => new Promise((done, fail) => { open_ = (ok) => (ok ? done(saved.push('x')) : fail(new Error('full'))) })
  const now = async () => { saved.push('x') }
  const of = (fields) => new URLSearchParams(fields)
  const quince = { key: 'k', fruit: 'Quince', kilos: '9' }
  const server_ = add()
  const one = server_('ada', of(quince), held), two = server_('ada', of(quince), now)
  await page.waitForTimeout(100); const waited = saved.length; open_(true)
  expect('still at work: the repeat waits, then adds nothing', [waited, (await one).status, (await two).status, saved.length], [0, 201, 200, 1])
  expect('other fields', (await server_('ada', of({ ...quince, kilos: '8' }), now)).status, 409)
  expect('a comma is the same weight', (await server_('ada', of({ ...quince, kilos: '9,0' }), now)).status, 200)
  expect('somebody else with the same key adds their own', (await server_('bruno', of(quince), now)).status, 201)
  expect('after a refusal the key is unused', [(await server_('ada', of({ key: 'r', fruit: '', kilos: '9' }), now)).status, (await server_('ada', of({ ...quince, key: 'r' }), now)).status], [422, 201])
  const lacking = await server_('ada', of({ fruit: 'Quince', kilos: '9' }), now)
  expect('no key: refused, and one sent', [lacking.status, lacking.key.length], [422, 36])
  const failing = server_('ada', of({ ...quince, key: 'f' }), held).catch(() => 'failed'), after = server_('ada', of({ ...quince, key: 'f' }), now)
  await page.waitForTimeout(50); open_(false)
  expect('a save that fails leaves the key unused', [await failing, (await after).status], ['failed', 201])
})
server.close()
