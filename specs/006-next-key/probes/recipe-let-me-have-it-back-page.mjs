// The specimen recipes/let-me-have-it-back.html: focus, status, way back, the two dialogs, the conflict, no stylesheet, 320px, no script.
// CASES=page,noscript picks runs.
import { createServer } from 'node:http'
import { probe } from './browser.mjs'

const at = '/specs/006-next-key/recipes/let-me-have-it-back.html'
const cases = (process.env.CASES ?? 'page,noscript').split(',')

const tools = (page, engine) => {
  const where = () => page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return 'body'; const t = e.localName === 'input' || e.localName === 'textarea' ? e.id : e.textContent.trim().replace(/\s+/g, ' ').slice(0, 45); return `${e.localName} "${t}"` })
  const press = async (key) => { await page.keyboard.press(engine === 'webkit' ? key.replace('Tab', 'Alt+Tab') : key); await page.waitForTimeout(80) }
  const hold = async (key, repeats) => { await page.evaluate(() => { window.repeats = []; if (!window.spy) addEventListener('keydown', (e) => repeats.push(e.repeat), true); window.spy = true }); for (let i = 0; i <= repeats; i++) { await page.keyboard.down(key); await page.waitForTimeout(40) } await page.keyboard.up(key); await page.waitForTimeout(100); return page.evaluate(() => window.repeats) }
  const off = () => page.$$eval('#batches [data-back]', (all) => all.map((b) => b.closest('li').dataset.name.split(',')[0]))
  const said = () => page.textContent('#said')
  return { where, press, hold, off, said }
}
const take = (name) => `#batches li[data-name^="${name}"] [data-take]`
const back = (name) => `#batches li[data-name^="${name}"] [data-back]`

if (cases.includes('page')) await probe('let me have it back', async ({ page, base, engine, see, expect, ax }) => {
  const { where, press, hold, off, said } = tools(page, engine)
  const fresh = async () => { await page.goto(base + at); await page.evaluate(() => localStorage.clear()); await page.reload() }

  await fresh()
  see('tree of the list, before', await ax('#batches'))
  for (const how of ['Enter', 'Space', 'pointer']) {
    await fresh()
    if (how === 'pointer') await page.click(take('Quince jelly'))
    else { await page.focus(take('Quince jelly')); await press(how) }
    expect(`${how}: focus on the line`, await page.evaluate(() => document.activeElement.matches('#batches li') && document.activeElement.textContent.startsWith('Taken off: Quince jelly')), true)
    expect(`${how}: status`, await said(), 'Taken off: Quince jelly, 8 jars.')
    see(`${how}: outline of the line`, await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return `${s.outlineStyle} ${s.outlineWidth}, focus-visible ${document.activeElement.matches(':focus-visible')}` }))
    let tabs = 0
    while (tabs < 8 && !(await where()).startsWith('button "Put it back')) { await press('Tab'); tabs++ }
    expect(`${how}: Tab presses to "Put it back"`, tabs, 1)
    await press('Shift+Tab'); see(`${how}: then Shift and Tab`, await where())
  }
  see('tree of the list, after', await ax('#batches'))

  for (const n of [1, 2, 5]) {
    await fresh(); await page.focus(take('Quince jelly'))
    const flags = await hold('Enter', n)
    expect(`held Enter, ${n} repeats: repeat flags`, flags, [false, ...Array(n).fill(true)])
    expect(`held Enter, ${n} repeats: taken off`, await off(), ['Quince jelly'])
    await page.focus(back('Quince jelly')); await hold('Enter', n)
    expect(`held Enter on Put it back, ${n} repeats: taken off`, await off(), [])
  }
  await fresh(); await page.focus(take('Quince jelly')); await hold('Space', 5)
  expect('held Space, 5 repeats: taken off', await off(), ['Quince jelly'])
  await page.focus(back('Quince jelly')); await hold('Space', 5)
  expect('held Space on Put it back: taken off', await off(), [])

  await fresh()
  for (const name of ['Quince paste', 'Quince jelly', 'Poached']) await page.click(take(name))
  await page.click(back('Quince paste'))
  expect('three removed, first put back', await off(), ['Quince jelly', 'Poached quince'])
  await page.reload()
  expect('after reload', await off(), ['Quince jelly', 'Poached quince'])
  see('the line after reload', await page.textContent('#batches li:nth-child(2) span'))
  await page.click(back('Poached'))
  expect('another put back after reload', await off(), ['Quince jelly'])

  // the notebook
  const state = () => page.evaluate(() => ({ open: bin.open, gone: !!document.querySelector('#notebook h2').textContent.includes('deleted') }))
  const opener = '#notebook button'
  await fresh(); await page.focus(opener); await press('Enter')
  expect('notebook: focus on open', await where(), 'button "Cancel"')
  see('tree of the alert dialog', await ax('#bin'))
  await press('Enter'); expect('notebook: second Enter', await state(), { open: false, gone: false }); see('focus', await where())
  await press('Enter'); await press('Escape'); expect('notebook: Escape', await state(), { open: false, gone: false }); see('focus after Escape', await where())
  await page.click(opener); see('opened by pointer, focus', await where()); await press('Escape'); see('opened by pointer, Escape, focus', await where())
  for (const n of [1, 2, 5]) {
    await fresh(); await page.focus(opener)
    const flags = await hold('Enter', n)
    see(`held Enter from the opener, ${n} repeats`, { repeats: flags.filter(Boolean).length, ...(await state()), focus: await where() })
    expect(`held Enter, ${n} repeats, did not delete`, (await state()).gone, false)
  }
  await fresh(); await page.$eval('#bin [value=delete]', (b) => { document.querySelector('#bin [value=cancel]').autofocus = false; b.autofocus = true }); await page.focus(opener); await hold('Enter', 1)
  expect('CONTROL autofocus on Delete: held Enter deletes', (await state()).gone, true)
  see('after deleting, focus', await where()); see('status', await said())
  await page.reload(); expect('deleted after reload', (await state()).gone, true)

  // the note
  const openNote = async () => { await page.focus('#write'); await press('Enter') }
  await fresh(); await openNote(); see('note: focus on open', await where())
  await page.focus('#draft'); await page.keyboard.type('Ripe on the north side'); await press('Escape')
  expect('note: Escape closes', await page.$eval('#note', (d) => d.open), false)
  see('focus after Escape', await where()); see('opener', await page.textContent('#write'))
  await openNote(); expect('words after Escape', await page.inputValue('#draft'), 'Ripe on the north side')
  await page.click('#note header button'); await openNote(); expect('words after the close button', await page.inputValue('#draft'), 'Ripe on the north side')
  await page.reload(); see('opener after reload', await page.textContent('#write')); await openNote()
  expect('words after reload', await page.inputValue('#draft'), 'Ripe on the north side')
await page.click('#keep'); expect('saved: draft over, note shown, focus on the opener', [await page.inputValue('#draft'), await page.textContent('#write'), await page.textContent('#kept')], ['', 'Write a note', 'Saved: Ripe on the north side']); see('focus after saving', await where())

  // the overwritten word
  for (const n of [1, 2, 5]) {
    await fresh(); await page.focus('[command="--accept"]')
    const flags = await hold('Enter', n)
    expect(`held Enter on Take theirs, ${n} repeats`, { repeats: flags.filter(Boolean).length, value: await page.inputValue('#amount'), onNotice: await page.evaluate(() => document.activeElement.id), offer: await page.textContent('#conflict p'), said: await said() }, { repeats: n, value: '650 g', onNotice: 'conflict', offer: 'Replaced: 600 g', said: '' })
  }
  await fresh(); await page.fill('#amount', '610 g'); await page.focus('[command="--accept"]'); await press('Space')
  await press('Tab'); see('then Tab', await where()); await press('Enter')
  expect('put back', [await page.inputValue('#amount'), await page.textContent('#conflict p')], ['610 g', 'Replaced: 650 g'])
  await fresh(); await page.focus('[command="--dismiss"]'); await hold('Enter', 5)
  expect('Keep mine, held: value kept, focus on the field, nothing sent', [await page.inputValue('#amount'), await where(), await said()], ['600 g', 'input "amount"', ''])
  await press('Enter'); expect('a fresh Enter sends once', await said(), 'Batch saved with 600 g, press 1.')

  // no stylesheet
  await page.route('**/insufferable.css', (route) => route.abort())
  await fresh()
  see('stylesheet blocked, sheets applied', await page.evaluate(() => getComputedStyle(document.querySelector('button')).borderTopStyle))
  await page.focus(take('Quince paste')); await press('Enter'); see('blocked: removal', [await off(), await where()])
  await press('Tab'); await press('Enter'); expect('blocked: put back', await off(), [])
  await page.focus(opener); await press('Enter'); expect('blocked: alert focus', await where(), 'button "Cancel"'); await press('Escape')
  await openNote(); await page.focus('#draft'); await page.keyboard.type('x'); await press('Escape'); expect('blocked: note keeps', await page.inputValue('#draft'), 'x')
  await page.click('[command="--accept"]'); expect('blocked: take theirs', await page.inputValue('#amount'), '650 g')
  await page.unroute('**/insufferable.css')

  // 320 pixels
  await page.setViewportSize({ width: 320, height: 700 })
  const wide = () => page.evaluate(() => ({ page: document.documentElement.scrollWidth, widest: Math.max(...[...document.querySelectorAll('button, li, .property, dialog[open]')].map((e) => Math.round(e.getBoundingClientRect().right))) }))
  await fresh(); see('320: as loaded', await wide())
  await page.click(take('Quince vinegar')); see('320: a removed line', await wide())
  await page.click('[command="--accept"]'); see('320: after Take theirs', await wide())
  await page.click('#write'); see('320: note open', await wide()); await press('Escape')
  await page.click(opener); see('320: alert open', await wide()); await press('Escape')
  await page.setViewportSize({ width: 1280, height: 720 })
})

if (cases.includes('noscript')) await probe('let me have it back, scripts off', async ({ page, base, engine, see, expect }) => {
  const { press, off } = tools(page, engine)
  await page.goto(base + at)
  await page.click(take('Quince paste')); expect('list button does nothing', await off(), [])
  await page.click('[command="--accept"]'); expect('Take theirs does nothing', await page.inputValue('#amount'), '600 g')
  await page.click('[command="--dismiss"]'); expect('Keep mine does nothing', await page.isVisible('#conflict'), true)
  await page.click('#write'); expect('note opens', await page.$eval('#note', (d) => d.open), true)
  await page.fill('#draft', 'x'); await press('Escape'); await page.click('#write'); expect('words kept until reload', await page.inputValue('#draft'), 'x')
  await page.click('#keep'); expect('Save does nothing', await page.inputValue('#draft'), 'x'); await press('Escape')
  await page.reload(); await page.click('#write'); see('words after reload, no script', await page.inputValue('#draft')); await press('Escape')
  await page.click('#notebook button'); expect('alert opens', await page.$eval('#bin', (d) => d.open), true)
  await page.click('#bin [value=delete]'); expect('Delete closes and nothing is deleted', [await page.$eval('#bin', (d) => d.open), await page.textContent('#notebook h2')], [false, 'The Quince notebook'])

  // the server writes the page: the button is in a form that posts, the answer is a redirect
  let taken = false, deleted = false, focusLine = ''
  const server = createServer((request, response) => {
    if (request.method === 'POST') {
      if (request.url === '/take') taken = true; if (request.url === '/back') taken = false; if (request.url === '/delete') deleted = true
      return response.writeHead(303, { location: '/' }).end()
    }
    response.writeHead(200, { 'content-type': 'text/html' }).end(`<!doctype html><title>s</title>
<ul><li id="r" tabindex="-1" ${focusLine}>Quince paste <form method="post" action="${taken ? '/back' : '/take'}"><button type="submit">${taken ? 'Put it back' : 'Take off'}: Quince paste</button></form></li></ul>
<button type="button" commandfor="bin" command="show-modal" id="o">Delete the notebook</button>
<dialog id="bin" role="alertdialog" aria-label="Delete?"><form method="post" action="/delete"><button type="submit" formmethod="dialog" value="cancel">Cancel</button> <button type="submit">Delete</button></form></dialog><p>${deleted ? 'deleted' : 'here'}</p>`)
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  const home = `http://127.0.0.1:${server.address().port}/`
  const focus = () => page.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.id || document.activeElement.localName)
  // The wait begins before the form is sent: the page being left is loaded already, and would answer for the next.
  const sent = (act) => Promise.all([page.waitForNavigation(), act()])
  for (focusLine of ['', 'autofocus']) {
    taken = false; await page.goto(home); await page.focus('li button'); await sent(() => press('Enter'))
    see(`server, ${focusLine || 'no autofocus'}: taken, focus`, [taken, await focus(), await page.textContent('li button')])
  }
  await page.click('#o'); see('server: dialog focus', await page.evaluate(() => document.activeElement.textContent)); await press('Enter')
  expect('server: Cancel posts nothing', deleted, false)
  await page.click('#o'); await sent(() => page.click('#bin button:not([formmethod])')); expect('server: Delete posts', [deleted, await page.textContent('p')], [true, 'deleted'])
  server.closeAllConnections(); server.close()
}, { javaScriptEnabled: false })
