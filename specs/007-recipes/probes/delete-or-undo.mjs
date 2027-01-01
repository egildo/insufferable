// A row removed with its way back, and the question for what nobody keeps, on a server of its own.
import { printed, probe, serve, settles } from './lib.mjs'
const { text, html: [page_, ask, rows], wrong: [mistake] } = printed('delete-or-undo')
const close = text.match(/`(<button type="button" commandfor="note"[^`]*)`/)[1]

const server = await serve(({ method, path }) => {
  if (method === 'POST') return { status: 303, headers: { location: path.includes('notebooks') ? '/gone' : '/batches?changed=medlar' } }
  if (path === '/gone') return '<h1 tabindex="-1" autofocus>The Quince notebook is deleted</h1>'
  if (path === '/ask') return ask
  if (path === '/note') return `<!doctype html><button commandfor="note" command="show-modal">Write</button><dialog id="note"><textarea></textarea>${close}</dialog>`
  if (path === '/link') return ask.replace('No copy is kept.', 'No copy is kept. <a href="/help">What is kept?</a>').replace(' autofocus', '')
  if (path === '/link-kept') return ask.replace('No copy is kept.', 'No copy is kept. <a href="/help">What is kept?</a>')
  if (path === '/wrong') return mistake
  return page_
})

await probe('delete or undo', async ({ page, engine, expect }) => {
  const focus = () => page.evaluate(() => document.activeElement.getAttribute('aria-label') ?? document.activeElement.textContent.trim().replace(/\s+/g, ' ') ?? '')
  const posts = () => server.log.filter((line) => line.startsWith('POST'))
  const open = async (path) => { server.log.length = 0; await page.goto('about:blank'); await page.goto(server.at + path) }
  const held = async (times) => { for (let n = 0; n < times; n++) { await page.keyboard.down('Enter'); await page.waitForTimeout(60) } await page.keyboard.up('Enter') }

  await open('/batches?changed=medlar')
  const line = 'Removed: Medlar, 1 kg. Kept until 31 January.'
  expect('the focus lands on the words', await settles(focus, line), line)
  await held(5)
  expect('Enter there, held, sends nothing', posts(), [])
  await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
  expect('Tab goes on to Put back', await focus(), 'Put back Medlar')
  await page.keyboard.press('Enter')
  expect('and it sends the way back', await settles(posts, ['POST /batches/medlar/restore']), ['POST /batches/medlar/restore'])

  await open('/batches#nothing')
  expect('a # that names nothing leaves autofocus alone', await settles(focus, line), line)
  await open('/batches?changed=medlar')
  await page.getByRole('button', { name: 'Remove Quince' }).focus()
  await page.keyboard.down('Enter'); await settles(posts, ['POST /batches/quince/remove'])
  await settles(focus, line); await held(6)
  expect('a key held from Remove, across the load, removes one batch', posts(), ['POST /batches/quince/remove'])

  const named = page_.replace('<h1>', '<h1 id="top">')
  await page.route('**/named*', (route) => route.fulfill({ contentType: 'text/html', body: named }))
  await page.goto('about:blank'); await page.goto(server.at + '/named#top'); await page.waitForTimeout(500)
  expect('a # that names something: autofocus is skipped', (await focus()) !== line, true)
  await page.unroute('**/named*')

  await open('/ask')
  await page.getByRole('button', { name: 'Delete the notebook' }).focus(); await page.keyboard.press('Enter')
  expect('the question opens on Cancel', await settles(focus, 'Cancel'), 'Cancel')
  await page.keyboard.press('Escape')
  expect('Escape closes it', await settles(() => page.locator('dialog').isVisible(), false), false)
  expect('and the focus is back', await settles(focus, 'Delete the notebook'), 'Delete the notebook')
  await page.evaluate(() => { window.closed_ = 0; document.querySelector('dialog').addEventListener('close', () => window.closed_++) })
  await held(6); await page.waitForTimeout(400)
  expect('it opens and cancels in turn', await page.evaluate(() => window.closed_ > 1), true)
  expect('a held Enter on the opener deletes nothing', posts(), [])
  await open('/ask')
  await page.getByRole('button', { name: 'Delete the notebook' }).click()
  await page.getByRole('button', { name: 'Cancel' }).click()
  expect('after a click and Cancel, only WebKit leaves the focus elsewhere', await settles(async () => (await focus()) === 'Delete the notebook', engine !== 'webkit'), engine !== 'webkit')
  await page.getByRole('button', { name: 'Delete the notebook' }).click()
  await page.locator('dialog button', { hasText: 'Delete the notebook' }).click()
  expect('the other button sends', await settles(posts, ['POST /notebooks/quince/delete']), ['POST /notebooks/quince/delete'])
  expect('and the answer takes the focus on its heading', await settles(focus, 'The Quince notebook is deleted'), 'The Quince notebook is deleted')

  for (const [path, want] of [['/link', 'What is kept?'], ['/link-kept', 'Cancel']]) {
    await open(path); await page.getByRole('button', { name: 'Delete the notebook' }).focus(); await page.keyboard.press('Enter')
    expect(`a link in the text, ${path === '/link' ? 'no autofocus' : 'with autofocus'}`, await settles(focus, want), want)
  }

  const [back, late] = rows.trim().split('\n')
  for (const [row, want] of [[back, 'Medlar, back on the shelf'], [late, 'Not put back: Medlar, 1 kg. It was deleted on 31 January.']]) {
    await page.route('**/row', (route) => route.fulfill({ status: row === late ? 410 : 200, contentType: 'text/html', body: `<!doctype html><table><tbody>${row}</tbody></table>` }))
    await page.goto('about:blank'); await page.goto(server.at + '/row')
    expect('the other rows take the focus too', await settles(focus, want), want)
    await page.unroute('**/row')
  }

  await open('/note'); await page.click('text=Write'); await page.fill('textarea', 'half'); await page.click('text=Close')
  await page.click('text=Write')
  expect('closed and opened again, the note is there', await page.inputValue('textarea'), 'half')

  await open('/wrong')
  expect('the mistake: nothing names the thing', await page.locator('dialog p').textContent(), 'Are you sure?')
  await page.getByRole('button', { name: 'Delete the notebook' }).focus(); await held(4)
  expect('the mistake: a held Enter deletes', await settles(() => posts()[0], 'POST /notebooks/quince/delete'), 'POST /notebooks/quince/delete')
})
server.close()
