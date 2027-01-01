// What a refused form sends back, what it cannot, and what Back, Forward and reload do after a refusal, on a server of its own.
import { keptAlive, printed, probe, serve, settles } from './lib.mjs'
const { html: [form, again], wrong: [mistake], js: [js] } = printed('what-a-refused-form-keeps')
const [escape, notes] = new Function(`${js}; return [escape, notes]`)()

const page_ = (title, body) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>${title}</title>${body}`
const fresh = page_('New batch', '<form method="post" action="/batches"><input name="name"><input type="password" name="pw"><button>Add</button></form>')
const refused = page_('Not saved: New batch', form)
let headers = {}
const server = await serve(({ method, path, body }) => {
  if (method === 'GET') return path === '/batches/new' ? fresh : page_('Saved', 'Saved')
  return body.includes('freed') ? { status: 303, headers: { location: '/batches/1' } } : { status: 422, headers, body: refused }
})

await probe('what a refused form keeps', async ({ page, engine, expect, blank }) => {
  const title = () => page.title()
  const go = (act) => act().catch(() => {}) // a page that fails to load is one of the answers
  const refuse = async (given = {}) => {
    headers = given
    await page.goto('about:blank'); await page.goto(server.at + '/batches/new')
    await page.fill('[name=name]', 'Orchard row 3'); await page.fill('[name=pw]', 'plum'); await page.click('button')
    return settles(title, 'Not saved: New batch')
  }

  await blank(form, { css: false })
  expect('every answer is back in its field', await page.evaluate(() => { const f = document.querySelector('form').elements; return [f.name.value, f.notes.value, f.windfall.checked, f.shelf.value] }), ['Orchard row "3"', 'Picked after rain.\nTwo crates bruised.', true, 'Middle'])
  expect('a number drops what it cannot read, and the reason says it', await page.evaluate(() => { const i = document.getElementById('crates'); return [i.value, document.getElementById(i.getAttribute('aria-describedby')).textContent] }), ['', '“eight” is not a figure. Write it in digits.'])
  await blank('<input type="date" value="3 May"><input type="file" value="orchard.jpg"><input type="radio" checked>', { css: false })
  expect('so does a date; a file field cannot be filled; a radio button can', await page.evaluate(() => [...document.querySelectorAll('input')].map((i) => i.type === 'radio' ? i.checked : i.value)), ['', '', true])

  await blank(form, { css: false })
  const sent = () => page.evaluate(() => { const d = new FormData(document.querySelector('form')); return [d.get('kept'), d.get('photo').name, d.get('drop')] })
  expect('the kept photo goes again, with no new one', await sent(), ['8f3a91c2', '', null])
  await page.setInputFiles('[name=photo]', { name: 'barn.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('x') })
  expect('a new one goes beside it, for the server to prefer', await sent(), ['8f3a91c2', 'barn.jpg', null])
  await page.check('[name=drop]')
  expect('and the person can say no photo', (await sent())[2], 'on')
  await blank(again, { css: false })
  expect('asking again: an empty file field, and the name in words', await page.evaluate(() => [document.querySelector('input').value, document.querySelector('strong').textContent]), ['', 'Choose orchard.jpg again.'])

  const typed = '\nsecond "line" &amp; <b></textarea>'
  await blank(`${notes(typed)}<textarea>${escape(typed)}</textarea><input value="${escape('a" onfocus="b')}">`, { css: false })
  expect('escaped, with the extra line break, the notes are as typed', await page.evaluate(() => [...document.querySelectorAll('textarea')].map((t) => t.value)), [typed, typed.slice(1)])
  expect('an answer with a quote stays an answer', await page.evaluate(() => { const i = document.querySelector('input'); return [i.value, i.hasAttribute('onfocus')] }), ['a" onfocus="b', false])

  expect('refused', await refuse(), 'Not saved: New batch')
  server.log.length = 0; await go(() => page.reload())
  expect('reload sends it again', await settles(() => [...server.log], ['POST /batches']), ['POST /batches'])
  await go(() => page.goBack())
  const back = ['New batch', 'Orchard row 3', '']
  expect('Back, built again: the name kept, the password empty', await settles(async () => [await title(), await page.inputValue('[name=name]'), await page.inputValue('[name=pw]')], back), back)
  for (const [given, shown] of [[{}, true], [{ 'cache-control': 'no-store' }, engine === 'webkit']]) {
    await refuse(given); await go(() => page.goBack()); await settles(title, 'New batch')
    server.log.length = 0; await go(() => page.goForward()); await page.waitForTimeout(500)
    expect(`Back, then Forward${given['cache-control'] ? ', with no-store' : ''}: the refused page is shown`, (await title().catch(() => '')) === 'Not saved: New batch', shown)
    expect('  only WebKit sent the form again', server.log.includes('POST /batches'), engine === 'webkit')
  }
  await refuse(); await page.evaluate(() => { document.querySelector('[name=name]').value = 'freed' })
  await page.click('button'); await settles(title, 'Saved'); server.log.length = 0
  await go(() => page.goBack()); await page.waitForTimeout(500)
  expect('Back onto the refused page, from the saved one: only WebKit sends it again', server.log.includes('POST /batches'), engine === 'webkit')

  await keptAlive({ page, engine }, async (kept) => {
    headers = {}
    await kept.goto(server.at + '/batches/new'); await kept.fill('[name=pw]', 'plum'); await kept.click('button')
    await settles(() => kept.title(), 'Not saved: New batch')
    await kept.goBack({ waitUntil: 'commit' })
    expect('Back to a page kept alive: the password is still there', await settles(() => kept.inputValue('[name=pw]'), 'plum'), 'plum')
  })

  await blank(mistake, { css: false })
  expect('the mistake: the password is in the page, for anything that reads it', await page.evaluate(() => [document.querySelector('input').value, document.documentElement.outerHTML.includes('plum')]), ['plum', true])
})
server.close()
