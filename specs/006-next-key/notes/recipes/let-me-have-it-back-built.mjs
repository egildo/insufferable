// The stranger's build of "Take it away, and let me have it back". The server is emulated with page.route.
import { readFileSync, writeFileSync } from 'node:fs'
import { probe } from '../../probes/browser.mjs'

const html = readFileSync(new URL('./let-me-have-it-back-built.html', import.meta.url), 'utf8')
const names = ['Ave verum', 'Locus iste', 'Sicut cervus']

await probe('let me have it back, built by a stranger', async ({ page, base, engine, see, expect }) => {
  let off = new Set(), changed = null, posts = [], refuse = false
  const list = () => `<ul>${names.map((n, i) => {
    const id = i + 1, gone = off.has(id)
    return `<li id="piece-${id}" tabindex="-1"${changed === id ? ' autofocus' : ''}>${gone ? `Taken off: ${n}. Kept until 26 January.` : n}<form action="/pieces/${id}/${gone ? 'restore' : 'remove'}" method="post"><button>${gone ? 'Put back' : 'Take off'}: ${n}</button></form></li>`
  }).join('')}</ul>`
  await page.route(`${base}/**`, async (route) => {
    const request = route.request(), url = new URL(request.url())
    if (request.method() === 'POST') {
      posts.push([url.pathname, request.postData() ?? ''])
      const m = url.pathname.match(/pieces\/(\d)\/(remove|restore)/)
      if (m) { changed = +m[1]; m[2] === 'remove' ? off.add(changed) : off.delete(changed) }
      // post, redirect, get: the usual server
      const to = url.pathname === '/notes' ? (refuse ? '/p?refused' : '/p?saved') : m ? '/p' + (url.pathname && fragment ? `#piece-${changed}` : '') : '/p'
      return route.fulfill({ status: 200, contentType: 'text/html', body: `<meta http-equiv="refresh" content="0;url=${to}">` })
    }
    if (url.pathname !== '/p') return route.fulfill({ status: 404, body: '' })
    let body = html.replace(/<!--list-->[\s\S]*<!--\/list-->/, list())
    if (url.search === '?saved') body = body.replace('<h2>A note for the singers</h2>', '<h2>A note for the singers</h2><p id="saved">Note saved.</p>')
    return route.fulfill({ status: 200, contentType: 'text/html', body })
  })
  let fragment = false
  const load = async (query = '') => { await page.goto('about:blank'); await page.goto(`${base}/p${query}`); await page.waitForTimeout(150) }
  const reset = () => { off = new Set(); changed = null; posts = [] }
  const at = () => page.evaluate(() => { const e = document.activeElement; return `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''} "${e.textContent.trim().slice(0, 30)}"` })
  const held = async (times = 5) => { for (let i = 0; i <= times; i++) { await page.keyboard.down('Enter'); await page.waitForTimeout(250) } await page.keyboard.up('Enter'); await page.waitForTimeout(300) }
  const open = () => page.evaluate(() => [...document.querySelectorAll('dialog[open]')].map((d) => d.id))
  const tempo = () => page.inputValue('#tempo')

  // the list
  reset(); await load()
  await page.focus('#piece-1 button'); await held()
  expect('held Enter on Take off removes one', [...off], [1])
  expect('focus is on the line', (await at()).startsWith('li#piece-1'), true)
  await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await page.waitForTimeout(400)
  expect('Tab, Enter puts it back', [...off], [])
  see('focus after restore', await at())
  reset(); fragment = true; await load()
  await page.focus('#piece-3 button'); await page.keyboard.press('Enter'); await page.waitForTimeout(500)
  see('server redirects to #piece-3: url', page.url().replace(base, ''))
  see('server redirects to #piece-3: focus', await at())
  fragment = false

  // the figure
  reset(); await load()
  await page.focus('#tempo'); await page.keyboard.press('Enter'); await page.waitForTimeout(400)
  see('Save with the notice unanswered sends', posts.map((p) => p[1]))
  await load()
  await page.focus('[data-swap]'); await held()
  expect('held Enter on Take theirs exchanges once', await tempo(), '72')
  see('focus', await at())
  await page.click('[data-done]')
  see('tempo describedby after Close', await page.getAttribute('#tempo', 'aria-describedby'))
  await load()
  await page.focus('[data-done]'); await held()
  expect('held Enter on Keep mine sends nothing more', posts.filter((p) => p[0] === '/rehearsal').length, 1)
  see('focus', await at())

  // reset
  await load()
  await page.fill('#tempo', '66'); await page.uncheck('[name=organ]'); await page.fill('#remark', 'slow')
  await page.click('[type=reset]'); await page.click('#back')
  expect('reset then back, no file', [await tempo(), await page.isChecked('[name=organ]'), await page.inputValue('#remark')], ['66', false, 'slow'])
  await load()
  await page.fill('#tempo', '66'); await page.fill('#remark', 'slow')
  await page.setInputFiles('#score', { name: 'a.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') })
  await page.click('[type=reset]'); await page.click('#back')
  expect('reset then back, with a file chosen: tempo, remark (remark comes after the file)', [await tempo(), await page.inputValue('#remark')], ['66', 'slow'])
  await load()
  await page.fill('#tempo', '66'); await page.click('[type=reset]'); await page.click('[data-swap]'); await page.click('#back')
  see('reset, Take theirs, back: tempo shown (kept was 66)', await tempo())

  // the note
  await load(); await page.evaluate(() => localStorage.clear()); await load()
  await page.click('#write'); await page.fill('#words', 'bring pencils'); await page.keyboard.press('Escape'); await load()
  expect('draft survives a reload', await page.inputValue('#words'), 'bring pencils')
  await page.click('#write'); await page.click('text=Save the note'); await page.waitForTimeout(500)
  expect('after saving, no draft', await page.inputValue('#words'), '')
  await page.click('#write'); await page.fill('#words', 'and water'); await page.reload(); await page.waitForTimeout(300)
  see('second note typed on the page that says saved, then reload', await page.inputValue('#words'))

  // the question
  await load()
  await page.focus('#ask'); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
  see('question opens, focus', await at())
  await page.keyboard.press('Escape'); await page.focus('#ask'); await held()
  see('held Enter on Delete the programme: posts, open', [posts.filter((p) => p[0] === '/programme/delete').length, await open()])

  // the code shown once
  await load()
  see('closedBy supported', await page.evaluate(() => 'closedBy' in HTMLDialogElement.prototype))
  await page.click('#make'); see('focus on open', await at())
  await page.keyboard.press('Escape'); see('open after Escape', await open())
  if ((await open()).join() === 'key,leave') { await page.keyboard.press('Enter'); see('Escape then Enter (Go back)', [await open(), await at()]) }
  await load(); await page.click('#make'); await page.click('#shut')
  see('Close asks', [await open(), await at()])
  await page.keyboard.press('Enter'); see('Enter on Go back', [await open(), await at()])
  await load(); await page.click('#make'); await page.click('#shut'); await page.keyboard.press('Escape')
  see('Escape on the question', await open())
  await load(); await page.click('#make'); await page.click('#shut'); await page.click('text=Close for good')
  see('Close for good: open, focus', [await open(), await at()])
  await page.keyboard.press('Enter'); see('Enter again: open, code shown', [await open(), await page.locator('#key code').isVisible()])
  await load(); await page.focus('#make'); await held()
  see('held Enter on Make a door code', [await open(), await at()])
  await load(); await page.click('#make')
  for (let i = 0; i < 5; i++) await page.keyboard.press('Escape')
  see('five Escapes, nothing between', await open())

  // second look, keyboard only, with time for the close event
  await load()
  const press = async (selector) => { await page.focus(selector); await page.keyboard.press('Enter'); await page.waitForTimeout(300) }
  await press('#make'); await press('#shut'); await press('#leave button:not([value])')
  see('keyboard: after Go back', [await open(), await at()])
  await press('#shut'); await press('#leave [value=leave]')
  expect('keyboard: Close for good closes both', await open(), [])
  see('keyboard: focus after Close for good', await at())
  await page.keyboard.press('Enter'); await page.waitForTimeout(300)
  see('one more Enter: open', await open())

  reset(); await load(); await page.focus('#piece-1 button'); await page.keyboard.press('Enter'); await page.waitForTimeout(500)
  await page.keyboard.press('Tab'); see('one Tab from the line reaches', await at())
  await load(); await page.focus('#piece-2 button'); await page.keyboard.press('Enter'); await page.waitForTimeout(500)

  await load(); await page.evaluate(() => localStorage.clear()); await load('?saved')
  await page.click('#write'); await page.fill('#words', 'and water')
  see('stored before reload', await page.evaluate(() => localStorage.getItem('draft:/notes')))
  await page.goto(`${base}/p`); await page.waitForTimeout(200); await page.goto(`${base}/p?saved`); await page.waitForTimeout(200)
  see('came back later to the address that says saved: stored, field', [await page.evaluate(() => localStorage.getItem('draft:/notes')), await page.inputValue('#words')])

  await load(); await page.click('[data-swap]'); await page.click('[type=reset]')
  see('Take theirs (72), then Reset: field, notice', [await tempo(), (await page.textContent('#other')).replace(/\s+/g, ' ').trim()])

  const bare = await (await page.context().browser().newContext({ javaScriptEnabled: false })).newPage()
  await bare.setContent(html); await bare.click('#ask'); await bare.waitForTimeout(200)
  see('without script, the question opens', await bare.locator('#delete').isVisible())
  await bare.context().close()
})
