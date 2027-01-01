// The list as printed, with and without its script, against a server that holds the order and answers with the printed `move`.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [page_, script, chosen, reason], wrong: [mistake], js: [js] } = printed('reordering-rows')
const move = new Function(`${js}; return move`)()

const row = (id, mark) => chosen.trim().replaceAll('43', id).replace(' checked autofocus', mark ? ' checked autofocus' : '')
const view = (order, { moved, why, code = true } = {}) => page_
  .replace('value="41 42 43"', `value="${order.join(' ')}"`)
  .replace(/<ol>[\s\S]*<\/ol>/, `<ol>${order.map((id) => row(id, id === moved)).join('')}</ol>`)
  .replace('<title>Pressing order', `<title>${moved ? `Order ${moved} is ${order.indexOf(moved) + 1} of ${order.length}` : 'Pressing order'}`)
  .replace('<form', `${why ? reason.replace('The list changed while you were looking.', why) : ''}<form`) + (code ? script : '')

let held = ['41', '42', '43'], code = false, wait = 0, down = false
const bodies = []
const server = await serve(async ({ method, path, query, body }) => {
  if (method === 'GET') return path === '/wrong' ? `<!doctype html><html lang="en"><title>w</title>${mistake}` : view(held, { code, moved: query.get('moved') ?? undefined })
  bodies.push(body)
  await new Promise((done) => setTimeout(done, wait))
  if (down) return { status: 500, body: 'broken' }
  const answer = move(held, new URLSearchParams(body))
  if (answer.status === 409) return { status: 409, body: view(held, { code, why: answer.why }) }
  held = answer.order
  return { status: 303, headers: { location: `/queue?moved=${new URLSearchParams(body).get('order')}` } }
})

// what may arrive, asked of the printed function itself
const sent = (given) => new URLSearchParams({ seen: '41 42 43', order: '43', move: 'up', ...given })
const ask = (given, now = ['41', '42', '43']) => { const a = move(now, sent(given)); return [a.status, a.order?.join(' ')] }

await probe('reordering rows', async ({ page, expect }) => {
  const list = () => page.$$eval('[name=order]', (all) => all.map((i) => i.value).join(' '))
  const focus = () => page.evaluate(() => document.activeElement.value || document.activeElement.textContent)
  const alert = () => page.locator('[role=alert]').count()
  const said = () => page.locator('output').textContent()
  const fresh = async (withScript) => {
    held = ['41', '42', '43']; code = withScript; wait = 0; down = false; bodies.length = 0
    await page.goto('about:blank'); await page.goto(server.at + '/queue')
  }

  expect('a move', ask({}), [303, '41 43 42'])
  expect('the same again, already done', ask({}, ['41', '43', '42']), [303, '41 43 42'])
  expect('the list changed since', ask({}, ['42', '41', '43']), [409, undefined])
  expect('a row added since', ask({}, ['41', '42', '43', '44']), [409, undefined])
  expect('a row gone', ask({}, ['41', '42']), [409, undefined])
  expect('no row chosen', ask({ order: '' }), [409, undefined])
  expect('the top row up, and nonsense: nothing moves', [ask({ order: '41' }), ask({ move: 'away' }), ask({ place: 'x' }), ask({ place: '9' })], Array(4).fill([303, '41 42 43']))
  expect('a place, as dragging sends it', ask({ place: '1' }), [303, '43 41 42'])
  expect('a made-up list is not written', ask({ seen: '43 41' }), [409, undefined])

  await fresh(false)
  await page.click('[value=up]'); await page.waitForTimeout(300)
  expect('no row chosen: nothing is sent', bodies.length, 0)
  await fresh(false) // Firefox's bubble would swallow the next click of the tool
  await page.check('[value="43"]'); await page.click('button[value=up]')
  expect('no script: the page comes back moved', await settles(list, '41 43 42'), '41 43 42')
  expect('it sent the row, the step and what was seen', bodies, ['seen=41+42+43&order=43&move=up'])
  expect('chosen, focused, and the place in the title', [await settles(focus, '43'), await page.isChecked('[value="43"]'), await page.title()], ['43', true, 'Order 43 is 2 of 3'])
  await page.keyboard.press('Enter')
  expect('Enter on the radio button is Move up', await settles(list, '43 41 42'), '43 41 42')

  await fresh(false)
  await page.check('[value="43"]'); held = ['42', '41', '43']; await page.click('button[value=up]')
  expect('somebody else moved first: the list as it is, and nothing moved', [await settles(list, '42 41 43'), held.join(' ')], ['42 41 43', '42 41 43'])
  expect('with the reason, focused', await settles(focus, 'Not moved. The list changed while you were looking.'), 'Not moved. The list changed while you were looking.')
  await fresh(false)
  await page.check('[value="42"]'); held = ['41', '43']; await page.click('button[value=up]')
  expect('a deleted row', await settles(focus, 'Not moved. That order is no longer in the list.'), 'Not moved. That order is no longer in the list.')

  for (const again of ['reload', 'back']) {
    await fresh(false)
    await page.check('[value="43"]')
    if (again === 'back') await page.goto('about:blank')
    held = ['43', '41', '42']
    await (again === 'back' ? page.goBack() : page.reload()); await page.waitForTimeout(500)
    const chosen_ = await page.$$eval('input:checked', (all) => all.map((i) => i.value))
    expect(`after ${again}, no other row is chosen`, chosen_.filter((id) => id !== '43'), [])
  }

  await fresh(true)
  await page.focus('[value="43"]')
  expect('taking the chosen row out loses the focus', await page.evaluate(() => { const li = document.activeElement.closest('li'); li.previousElementSibling.before(li); return document.activeElement === document.body }), true)

  await fresh(true)
  wait = 300
  await page.check('[value="43"]'); await page.focus('[value="43"]'); await page.keyboard.press('Enter')
  expect('script: moved at once, focus kept, and said', [await list(), await focus(), await said()], ['41 43 42', '43', 'Order 43 is 2 of 3.'])
  await page.keyboard.press('Enter'); await page.waitForTimeout(100)
  expect('the second waits for the first answer', bodies.length, 1)
  expect('then the server holds the same, with no alert', [await settles(() => held.join(' '), '43 41 42', 4000), await alert()], ['43 41 42', 0])
  await page.keyboard.press('Enter'); await page.waitForTimeout(500)
  expect('at the top, nothing more is sent', bodies.length, 2)

  await fresh(true)
  await page.check('[value="43"]')
  await page.click('button[value=up]'); await page.click('button[value=up]')
  expect('two clicks in one place: two places up', [await list(), await settles(() => held.join(' '), '43 41 42')], ['43 41 42', '43 41 42'])

  await fresh(true)
  wait = 200
  await page.check('[value="43"]'); held = ['42', '41', '43']
  await page.click('button[value=up]'); await page.click('button[value=up]')
  expect('refused: an alert, and the sentence is gone', [await settles(alert, 1), await said()], [1, ''])
  await page.click('button[value=up]'); await page.waitForTimeout(600)
  expect('and no more is sent or moved', [bodies.length, held.join(' '), await list()], [1, '42 41 43', '43 41 42'])
  await page.click('[role=alert] a')
  expect('the link shows the list as it is', await settles(list, '42 41 43'), '42 41 43')

  await fresh(true)
  down = true
  await page.check('[value="43"]'); await page.click('button[value=up]')
  expect('a broken server: the alert too', await settles(alert, 1), 1)

  await page.goto(server.at + '/wrong')
  const order = () => page.$$eval('li', (all) => all.map((li) => li.textContent.replace(/\D/g, '')).join(' '))
  const spot = await page.locator('li >> nth=2').locator('button').boundingBox()
  await page.mouse.click(spot.x + 5, spot.y + 5)
  const once = await order()
  await page.mouse.click(spot.x + 5, spot.y + 5)
  expect('the mistake: the second click undoes the first', [once, await order()], ['41 43 42', '41 42 43'])
  expect('three buttons of one name', await page.getByRole('button', { name: 'Move up' }).count(), 3)
})
server.close()
