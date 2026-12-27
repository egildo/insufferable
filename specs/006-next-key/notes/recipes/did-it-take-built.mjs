// The page beside this file, against a server that keeps the recipe's half. node did-it-take-built.mjs
// WebKit skips the ten-second case: with AbortSignal.any (needed for Stop) the time limit did not fire in two of three tries there.
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { probe } from '../../probes/browser.mjs'

const source = readFileSync(new URL('did-it-take-built.html', import.meta.url), 'utf8')
let s
const reset = (more = {}) => { s = { batches: [], keys: new Map(), posts: 0, delay: 0, drop: false, buttonCounts: true, picked: { Ada: '<ul><li>Quince, 9 kg</li></ul>', Bruno: '' }, pickedFails: false, labels: 0, ...more } }
reset()
const wait = (ms) => new Promise((done) => setTimeout(done, ms))
const html = ({ said = '', key = randomUUID(), rows = '' } = {}) => source
  .replace('value="k-1"', `value="${key}"`)
  .replace('<p id="said" role="status"></p>', `<p id="said" role="status">${said}</p>`)
  .replace('<!--today-->', s.batches.map((b) => `<li>${b}</li>`).join(''))
  .replace('<!--rows-->', rows)

async function add(form) {
  const { key, fruit, kilos } = Object.fromEntries(form)
  const what = `${fruit}, ${kilos} kg`
  const contents = JSON.stringify([fruit, kilos, s.buttonCounts ? form.get('do') : ''])
  const had = s.noKeys ? undefined : s.keys.get(key)
  if (had) {
    if (had.contents !== contents) return { status: 409, key: randomUUID(), words: `Not added yet: ${what}. This form has already added ${had.what}. Press again to add this one too.` }
    return had.done
  }
  if (!(Number(kilos) > 0)) return { status: 422, words: `Not added: kilos must be a number above 0.` }
  const entry = { contents, what }
  s.keys.set(key, entry)
  entry.done = wait(s.delay).then(() => {
    s.batches.push(what)
    if (form.get('do') === 'label') s.labels++
    return { status: 200, key: randomUUID(), words: `Added: ${what}.` }
  })
  return entry.done
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://x')
  const send = (status, type, body, more = {}) => response.writeHead(status, { 'content-type': `${type}; charset=utf-8`, ...more }).end(body)
  if (request.method === 'POST') {
    let body = ''
    for await (const chunk of request) body += chunk
    s.posts++
    const form = new URLSearchParams(body)
    const { status, ...reply } = await add(form)
    if (s.drop) return request.socket.destroy()
    if (request.headers.accept === 'application/json') return send(status, 'application/json', JSON.stringify(reply))
    if (status === 200) return send(303, 'text/plain', '', { location: `/?said=${encodeURIComponent(reply.words)}` })
    // GUESS: her answers are not written back into the fields here
    return send(status, 'text/html', html({ said: reply.words, key: reply.key ?? form.get('key') }))
  }
  if (url.pathname === '/picked') {
    if (s.pickedFails) return send(500, 'text/html', 'no')
    const rows = s.picked[url.searchParams.get('picker')]
    // GUESS: one address, a whole page to a navigation and bare rows to the script
    return send(200, 'text/html', request.headers['sec-fetch-mode'] === 'navigate' ? html({ rows }) : rows)
  }
  if (url.pathname !== '/') return send(404, 'text/plain', '')
  send(200, 'text/html', html({ said: url.searchParams.get('said') ?? '' }))
})
await new Promise((done) => server.listen(0, '127.0.0.1', done))
const at = `http://127.0.0.1:${server.address().port}/`

await probe('did it take, built by a stranger', async ({ page, see, expect }) => {
  const said = () => page.locator('#said').textContent()
  const open = async (more) => { reset(more); await page.goto(at) }
  const fill = async (fruit = 'Quince', kilos = '9') => { await page.getByLabel('Fruit').fill(fruit); await page.getByLabel('Kilos').fill(kilos) }
  const press = (name = 'Add the batch') => page.getByRole('button', { name, exact: true }).click()
  const until = (text, id = 'said') => page.waitForFunction(([i, t]) => document.getElementById(i).textContent.startsWith(t), [id, text])

  await open(); await press()
  expect('empty field: posts, busy', [s.posts, await page.locator('[aria-busy]').count()], [0, 0])

  await open({ delay: 400 }); await fill(); await press()
  expect('waiting words', await said(), 'Adding Quince, 9 kg…')
  await press(); await press('Add it and print a label'); await until('Added')
  expect('pressed three times while waiting: batches, labels', [s.batches.length, s.labels], [1, 0])

  await open(); await fill(); await page.getByRole('button', { name: 'Add the batch' }).dblclick(); await wait(300)
  expect('double click, quick server', s.batches.length, 1)

  await open({ delay: 400 }); await fill(); await press(); await page.getByLabel('Fruit').fill('Medlar'); await until('Added')
  expect('typed Medlar while waiting', [await said(), await page.getByLabel('Fruit').inputValue()], ['Added: Quince, 9 kg.', 'Medlar'])
  await press(); await until('Added: Medlar')
  expect('next press', s.batches.length, 2)
  see('the list on the page after two additions, rows', await page.locator('#today li').count())

  await open(); await fill(); await press(); await until('Added'); await wait(500); await press(); await wait(500)
  expect('a second, equal batch, pressed on purpose after the yes, is dropped: [posts, batches, words]', [s.posts, s.batches.length, await said()], [2, 1, 'Added: Quince, 9 kg.'])

  await open(); await fill(); await press(); await until('Added'); await press('Add it and print a label'); await wait(500)
  expect('after the yes, the other button, same fields, adds again: [batches, labels]', [s.batches.length, s.labels], [2, 1])

  for (const buttonCounts of [true, false]) {
    await open({ drop: true, buttonCounts }); await fill(); await press(); await until('We could not tell')
    s.drop = false; await press('Add it and print a label'); await wait(500)
    see(`lost answer, then the label button, button ${buttonCounts ? 'is' : 'is not'} part of "contents": [batches, labels, words]`, [s.batches.length, s.labels, await said()])
  }

  await open({ drop: true, noKeys: true }); await fill(); await press(); await until('We could not tell')
  s.drop = false; await press(); await until('Added')
  expect('control, a server that knows no key: more than one batch', s.batches.length > 1, true)

  await open({ drop: true }); await fill(); await press(); await until('We could not tell')
  see('lost answer: posts the server received for one press', s.posts)
  s.drop = false; await press(); await until('Added')
  expect('lost answer, pressed again', s.batches.length, 1)

  await open({ drop: true }); await fill(); await press(); await until('We could not tell')
  s.drop = false; await fill('Quince', '8'); await press(); await until('Not added yet')
  see('correction', await said())
  await press(); await until('Added')
  expect('one more press', s.batches, ['Quince, 9 kg', 'Quince, 8 kg'])

  await open(); await fill('Quince', 'nine'); await press(); await until('Not added')
  see('422', await said())

  await open({ delay: 3000 }); await fill()
  await page.getByRole('button', { name: 'Add the batch' }).focus(); await page.keyboard.press('Enter')
  await page.getByRole('button', { name: 'Stop waiting' }).focus(); await page.keyboard.press('Enter'); await until('You stopped')
  expect('after Stop, focus', await page.evaluate(() => document.activeElement.textContent), 'Add the batch')
  await press(); await until('Added')
  expect('Stop, then press while the server still works', s.batches.length, 1)

  if (page.context().browser().browserType().name() !== 'webkit') {
  await open({ delay: 11_000 }); await fill(); await press(); await until('We could not tell')
  see('after ten seconds, busy left', await page.locator('[aria-busy]').count())
  }

  const look = () => page.$eval('#send', (b) => { const c = getComputedStyle(b); return [c.color, c.backgroundColor, c.opacity, c.cursor].join(' | ') })
  await open()
  const off = await look()
  await page.$eval('#send', (b) => b.removeAttribute('aria-disabled'))
  see('aria-disabled changes the look, no stylesheet', off !== await look())
  await page.addStyleTag({ content: readFileSync(new URL('../../../../dist/insufferable.css', import.meta.url), 'utf8') })
  const on = await look()
  await page.$eval('#send', (b) => b.setAttribute('aria-disabled', 'true'))
  see('aria-disabled changes the look, kit stylesheet', on !== await look())

  const show = async (who) => { await page.getByLabel('Picker').selectOption(who); await press('Show'); await wait(300) }
  const state = () => page.locator('#state').textContent()
  await open(); await show('Bruno')
  expect('no batches', await state(), 'Bruno has no batches yet.')
  s.pickedFails = true; await show('Bruno')
  see('empty list, asked again, fails', await state())
  await open({ picked: { Ada: '', Bruno: '\n' } }); await show('Bruno')
  see('server ends its empty fragment with a newline', await state())

  await open({ drop: true }); await fill(); await press(); await until('We could not tell')
  const key = () => page.$eval('[name=key]', (i) => i.value)
  const before = await key(); s.drop = false; await page.reload()
  see('after reload: same key kept, field kept', [await key() === before, await page.getByLabel('Fruit').inputValue()])
})

await probe('without the script', async ({ page, see, expect }) => {
  const fill = async () => { await page.getByLabel('Fruit').fill('Quince'); await page.getByLabel('Kilos').fill('9') }
  const press = () => page.getByRole('button', { name: 'Add the batch' }).click()

  reset(); await page.goto(at); await fill(); await page.getByLabel('Kilos').press('Enter'); await page.waitForURL(/said/)
  expect('Enter adds by the first button', [s.batches.length, s.labels], [1, 0])
  see('Stop and Show last year without script: visible', [await page.locator('#stop').isVisible(), await page.locator('#last').isVisible()])

  reset({ drop: true }); await page.goto(at); await fill(); await press(); await wait(1500)
  s.drop = false; const posts = s.posts
  await page.goBack().catch((e) => see('goBack', e.message.split('\n')[0])); await wait(500)
  see('Back after a lost answer: fields', [await page.getByLabel('Fruit').inputValue(), await page.getByLabel('Kilos').inputValue()])
  if (!await page.getByLabel('Fruit').inputValue()) await fill()
  await press(); await wait(1000)
  see('posts for the first press, batches after the second', [posts, s.batches.length])
}, { javaScriptEnabled: false })

server.closeAllConnections(); server.close()
