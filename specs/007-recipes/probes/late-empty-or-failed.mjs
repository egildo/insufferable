// Late, out of order, empty, refused, broken and unanswered: what the list says in each, on a server of its own.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [html, script], wrong: [mistake] } = printed('late-empty-or-failed')

const held = new Map() // the fruit asked for, and how to answer it
let plan = () => 'x'
// The same page as the server fills it for a question in the address.
const filled = (picker) => html.replace(`<option>${picker}</option>`, `<option selected>${picker}</option>`).replace('<ul id="rows"></ul>', `<ul id="rows"><li>${picker}: sloe</li></ul>`)
const server = await serve(({ path, query }) => {
  if (path === '/picked' && query.get('picker')) return filled(query.get('picker')) + script
  if (path === '/picked/rows') return plan(query)
  if (path === '/signin') return 'Sign in here <input type="password">'
  if (path === '/bare') return html
  return path === '/wrong' ? mistake : html + script
})
const li = (text) => `<li>${text}</li>`
const later = (key) => new Promise((done) => held.set(key, done))
// The words change before the request arrives, so wait for the request too.
const release = async (key, answer) => { await settles(() => held.has(key), true, 4000); held.get(key)(answer) }

await probe('late, empty or failed', async ({ page, expect }) => {
  held.clear()
  // Ten seconds would be too long for a check: what was asked for is kept, and a fifth of it is waited.
  await page.addInitScript(() => { const real = AbortSignal.timeout.bind(AbortSignal); AbortSignal.timeout = (ms) => { window.waits = ms; return real(ms / 5) } })
  const state = () => page.textContent('#state')
  // Read in one go, so that the words and the rows are of the same moment.
  const both = () => page.evaluate(() => [document.getElementById('state').textContent, [...document.querySelectorAll('#rows li')].map((item) => item.textContent)])
  const ask = async (picker, q = '') => { await page.selectOption('select', picker); await page.fill('[name=q]', q); await page.click('#find button') }
  const now = async (words, list) => settles(both, [words, list], 4000)
  const answers = async (what, picker, q, answer, words, list) => { plan = () => answer; await ask(picker, q); expect(what, await now(words, list), [words, list]) }

  await page.goto(server.at + '/picked')
  await answers('rows', 'Ada', '', li('Quince, 2 kg'), "Ada's batches, as of now.", ['Quince, 2 kg'])
  plan = () => later('again'); await ask('Ada')
  expect('asked again: her rows stay while it reads', await now("Reading Ada's batches…", ['Quince, 2 kg']), ["Reading Ada's batches…", ['Quince, 2 kg']])
  await release('again', { status: 500, body: 'Broken' })
  expect('and if that fails, they are from before', await now("We could not load Ada's batches again. These are from before.", ['Quince, 2 kg']), ["We could not load Ada's batches again. These are from before.", ['Quince, 2 kg']])

  plan = () => later('bruno'); await ask('Bruno')
  expect('asked for somebody else: the rows go at once', await now("Reading Bruno's batches…", []), ["Reading Bruno's batches…", []])
  await release('bruno', { status: 503 })
  const failed = "We could not load Bruno's batches. There may be some. Press Show to try again."
  expect('failed', await now(failed, []), [failed, []])
  expect('the focus stays on Show, or nowhere in WebKit after a click', ['BUTTON', 'BODY'].includes(await page.evaluate(() => document.activeElement.tagName)), true)

  await answers('none', 'Bruno', '', '', 'Bruno has picked none.', [])
  await answers('none yet', '', '', '  \n', 'No batches yet.', [])
  await answers('none that match', '', 'plum', '', 'No batch matches “plum”.', [])
  await answers('none of his that match', 'Bruno', 'plum', '', "No batch of Bruno's matches “plum”.", [])
  expect('the words stay in the field', await page.inputValue('[name=q]'), 'plum')
  await answers('all of them', '', '', li('Quince') + li('Medlar'), 'All batches, as of now.', ['Quince', 'Medlar'])
  await answers('may not see', 'Bruno', '', { status: 403, body: 'No' }, "You may not see Bruno's batches. Ask Ada for access.", [])
  await answers('signed out, by redirect', 'Ada', '', { status: 303, headers: { location: '/signin' } }, 'You are signed out. Reload the page to sign in.', [])
  await answers('signed out, by status', 'Ada', '', { status: 401 }, 'You are signed out. Reload the page to sign in.', [])
  expect('no sign-in page in the list', await page.locator('input[type=password]').count(), 0)

  plan = (query) => later(query.get('picker'))
  await ask('Ada'); await settles(() => held.has('Ada'), true); await ask('Bruno'); await settles(() => held.has('Bruno'), true)
  held.get('Bruno')(li('Bruno: sloe')); await settles(state, "Bruno's batches, as of now.")
  held.get('Ada')(li('Ada: quince')); await page.waitForTimeout(300)
  expect('the older answer, arriving last, is dropped', await both(), ["Bruno's batches, as of now.", ['Bruno: sloe']])

  held.clear(); await ask('Ada')
  const silent = "We could not load Ada's batches. There may be some. Press Show to try again."
  expect('no answer at all', await now(silent, []), [silent, []])
  expect('after ten seconds', await page.evaluate(() => window.waits), 10_000)
  held.get('Ada')?.('')

  // Arrived by a link, with the rows already there: a reading that fails leaves them.
  await page.goto(server.at + '/picked?picker=Bruno'); plan = () => ({ status: 500 }); await page.click('#find button')
  const before = "We could not load Bruno's batches again. These are from before."
  expect('rows the server sent stay when reading them again fails', await now(before, ['Bruno: sloe']), [before, ['Bruno: sloe']])

  await page.goto(server.at + '/picked'); await answers('Bruno again', 'Bruno', '', li('Bruno: sloe'), "Bruno's batches, as of now.", ['Bruno: sloe'])
  expect('the address says what was asked', page.url().replace(server.at, ''), '/picked?picker=Bruno&q=')
  await page.reload()
  expect('reload: the choice and its rows', [await page.inputValue('select'), (await both())[1]], ['Bruno', ['Bruno: sloe']])
  await page.goto(server.at + '/signin'); await page.goBack()
  expect('Back: the choice and its rows', await settles(async () => [await page.inputValue('select'), (await both())[1]], ['Bruno', ['Bruno: sloe']]), ['Bruno', ['Bruno: sloe']])

  await page.goto(server.at + '/bare'); server.log.length = 0
  await page.selectOption('select', 'Bruno'); await page.click('#find button')
  expect('with no script, Show loads the page', await settles(() => page.url().replace(server.at, ''), '/picked?picker=Bruno&q='), '/picked?picker=Bruno&q=')

  const shown = async () => page.evaluate(() => ({ list: document.getElementById('rows').textContent, none: !document.getElementById('none').hidden }))
  plan = () => ({ status: 500, body: 'Server error' }); await page.goto(server.at + '/wrong')
  expect('the mistake: the error page is in the list', await settles(async () => (await shown()).list, 'Server error'), 'Server error')
  await page.route('**/picked/rows*', (route) => route.abort())
  await page.goto(server.at + '/wrong'); await page.waitForTimeout(300)
  expect('the mistake: unreachable is said as none yet', await shown(), { list: '', none: true })
  await page.unroute('**/picked/rows*')
  plan = (query) => later(query.get('picker')); held.clear()
  await page.goto(server.at + '/wrong'); await settles(() => held.has('Bruno'), true)
  await page.evaluate(() => { window.second = load('Ada') }); await settles(() => held.has('Ada'), true)
  held.get('Ada')(li('Ada')); await settles(async () => (await shown()).list, 'Ada'); held.get('Bruno')(li('Bruno'))
  expect('the mistake: the last to arrive wins', await settles(async () => (await shown()).list, 'Bruno'), 'Bruno')
})
server.close()
