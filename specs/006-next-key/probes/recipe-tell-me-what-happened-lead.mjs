// Runs the pages printed in recipes/tell-me-what-happened.md, as printed, without the kit, and its notice with the script it borrows. node <this file>
// Live regions are counted as changes in the document, not as speech.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'
const blocks = [...readFileSync(new URL('../recipes/tell-me-what-happened.md', import.meta.url), 'utf8').matchAll(/^```html\n([\s\S]*?)^```/gm)].map((m) => m[1])
const notebook = blocks.find((b) => b.includes('id="batches"'))
const labels = blocks.find((b) => b.includes('id="run"')).replace('function answered', 'window.answered = function answered')

const watch = () => {
  const hit = new Set()
  new MutationObserver((all) => all.forEach((m) => [m.target, ...m.addedNodes].forEach((n) => {
    const r = (n.nodeType === 1 ? n : n.parentElement)?.closest('[role=status],[role=alert],[role=log]')
    if (r?.isConnected && r.textContent.trim() && r.getAttribute('aria-live') !== 'off') hit.add(r)
  }))).observe(document.body, { subtree: true, childList: true, characterData: true })
  window.changed = () => { const out = [...hit].map((r) => r.getAttribute('role')).sort(); hit.clear(); return out }
}
const unsure = 'We could not tell whether this was done. Reload the page and look in the list before doing it again.'
const row = (id, name, gone) => gone
  ? `<li>Removed: ${name}. Kept until 25 January. <form action="/batches/${id}/restore" method="post"><button>Restore ${name}</button></form></li>`
  : `<li>${name} <form action="/batches/${id}/remove" method="post"><button>Remove ${name}</button></form></li>`

await probe('the notebook', async ({ page, base, blank, expect }) => {
  let answer, hold = Promise.resolve(), posts = 0
  await page.route('**/batches**', async (route) => {
    posts++
    await hold
    if (answer === 'dropped') return route.abort()
    if (answer === 'wordless') return route.fulfill({ status: 403, json: { error: 'Forbidden' } })
    if (answer === 'broken') return route.fulfill({ status: 502, contentType: 'text/html', body: '<h1>Bad gateway</h1>' })
    await route.fulfill({ status: answer.row ? 200 : 409, json: answer })
  })
  // the page as printed, put in place of the blank one
  await page.route(`${base}/blank.html`, (route) => route.fulfill({ contentType: 'text/html', body: notebook }))
  await page.goto(`${base}/blank.html`)
  await page.evaluate(watch)
  const press = async (name, by = 'Enter') => {
    const n = await page.locator('#log li').count()
    await page.getByRole('button', { name, exact: true }).focus()
    await page.keyboard.press(by)
    await page.waitForFunction((n) => document.querySelectorAll('#log li').length > n, n)
  }
  const state = () => page.evaluate(() => ({ said: changed(), line: line.textContent, alerts: [...document.querySelectorAll('[role=alert]')].map((e) => e.textContent), focus: document.activeElement.textContent.replace(/\s+/g, ' ').trim() }))
  await page.fill('[name=batch]', 'Membrillo')

  answer = { words: 'Not saved: the notebook is full.' }
  await press('Save the batch')
  expect('refused', await state(), { said: ['alert'], line: '', alerts: [answer.words], focus: 'Save the batch' })
  await page.evaluate(() => { window.first = document.querySelector('[role=alert]') })
  await press('Save the batch')
  expect('refused again: one message, and a new one', [await state(), await page.evaluate(() => first.isConnected)], [{ said: ['alert'], line: '', alerts: [answer.words], focus: 'Save the batch' }, false])
  expect('what she typed is still there', await page.inputValue('[name=batch]'), 'Membrillo')
  for (const how of ['dropped', 'broken', 'wordless']) {
    answer = how
    await press('Save the batch')
    expect(`${how}: it says it does not know`, (await state()).alerts, [unsure])
  }
  answer = { words: 'Saved Membrillo.', row: row(3, 'Membrillo') }
  await press('Save the batch')
  expect('saved', await state(), { said: ['status'], line: 'Saved Membrillo.', alerts: [], focus: 'Save the batch' })

  answer = { words: 'Removed Quince paste.', row: row(1, 'Quince paste', true) }
  await press('Remove Quince paste')
  expect('removed: the place speaks, no region', await state(), { said: [], line: '', alerts: [], focus: 'Removed: Quince paste. Kept until 25 January. Restore Quince paste' })
  expect('removed: in the same place', (await page.locator('#batches > li').first().textContent()).startsWith('Removed: Quince paste'), true)
  answer = { words: 'Restored Quince paste.', row: row(1, 'Quince paste') }
  await press('Restore Quince paste')
  expect('restored', (await state()).focus, 'Quince paste Remove Quince paste')
  answer = { words: 'Not removed: Mira is using it.' }
  await press('Remove Quince paste')
  expect('refused in the list: message in that row', await page.locator('#batches > li:first-child [role=alert]').textContent(), answer.words)
  expect('  focus', (await state()).focus, 'Remove Quince paste')

  // the answer comes late: she has gone back to typing, and has pressed twice
  answer = { words: 'Removed Quince paste.', row: row(1, 'Quince paste', true) }
  let let_go; hold = new Promise((go) => { let_go = go })
  const before = posts, n = await page.locator('#log li').count()
  await page.getByRole('button', { name: 'Remove Quince paste', exact: true }).focus()
  await page.keyboard.press('Enter'); await page.keyboard.press('Enter')
  await page.focus('[name=batch]'); let_go()
  await page.waitForFunction((n) => document.querySelectorAll('#log li').length > n, n)
  expect('two presses, one request', posts - before, 1)
  expect('late: focus left alone, the line speaks', [await page.evaluate(() => document.activeElement.name), (await state())], ['batch', { said: ['status'], line: 'Removed Quince paste.', alerts: [], focus: '' }])
  expect('every event is in the history', await page.locator('#log li').count(), 11)

  // control: the counterexample the recipe names
  await page.evaluate(() => { log.role = 'log' }); await state()
  answer = { words: 'Saved Marmalade.', row: row(4, 'Marmalade') }
  await press('Save the batch')
  expect('control: a live history gives two', (await state()).said, ['log', 'status'])
})

await probe('twelve labels', async ({ page, blank, expect }) => {
  await blank(labels, { css: false })
  await page.waitForFunction(() => window.answered)
  await page.evaluate(watch)
  const rest = () => page.evaluate(() => run.scrollHeight - run.scrollTop - run.clientHeight)
  const said = []
  for (let i = 1; i <= 12; i++) { await page.evaluate((i) => answered(i, i !== 7), i); said.push([(await page.evaluate(() => changed())).join(), await page.textContent('#sum')]) }
  expect('one region each time', [...new Set(said.map(([r]) => r))], ['status'])
  expect('the failure is said at once', said[6][1], '6 of 12 printed. Did not print: 7.')
  expect('and at the end', said[11][1], '11 of 12 printed. Did not print: 7.')
  expect('the box scrolls, and has followed', [await page.evaluate(() => run.scrollHeight > run.clientHeight), await rest() < 2], [true, true])
  const top = await page.evaluate(() => { run.scrollTop -= 20; return run.scrollTop })
  await page.evaluate(() => answered(7, true))
  expect('20 px up: she is left alone', await page.evaluate(() => run.scrollTop), top)
  expect('label 7 printed at last', await page.textContent('#sum'), '12 of 12 printed.')
})

// The page with other things on it, and answers that cross or never come.
await probe('among neighbours', async ({ page, base, expect }) => {
  let html, sent, reply
  await page.route('**/*', async (route) => {
    const request = route.request(), { pathname, search } = new URL(request.url())
    if (request.method() === 'GET' && pathname === '/blank.html') return route.fulfill({ contentType: 'text/html', body: html })
    if (pathname === '/favicon.ico') return route.fulfill({ status: 404 })
    sent.push(`${request.method()} ${pathname}${search} ${request.postData() ?? ''}`.trim())
    if (request.isNavigationRequest()) return route.fulfill({ contentType: 'text/html', body: '<h1>From the server</h1>' })
    const answer = await reply(pathname)
    if (answer) await route.fulfill({ json: answer }).catch(() => {})
  })
  const before = '<h2>Batches</h2>'
  const open = async (extra = '', change = (page) => page) => {
    sent = []; html = change(notebook.replace(before, extra + before))
    reply = (path) => path === '/batches' ? { words: 'Saved Membrillo.', row: row(3, 'Membrillo') } : { words: 'Removed Quince paste.', row: row(1, 'Quince paste', true) }
    await page.goto(`${base}/blank.html`)
  }
  const enter = async (name) => { await page.getByRole('button', { name, exact: true }).focus(); await page.keyboard.press('Enter') }
  const logged = (n) => page.waitForFunction((n) => document.querySelectorAll('#log li').length === n + 1, n, { timeout: 15_000 })
  const alerts = () => page.locator('[role=alert]').allTextContents()

  await open('<form action="/search"><input name="q" aria-label="Find"></form>')
  await page.fill('[name=q]', 'jelly'); await page.press('[name=q]', 'Enter'); await page.waitForURL('**/search?q=jelly')
  expect('a search goes to its page', sent, ['GET /search?q=jelly'])

  await open('<dialog id="d"><form method="dialog"><button>Close</button></form><form method="post" action="/batches/9/remove"><button formmethod="dialog">Cancel</button></form></dialog>')
  for (const name of ['Close', 'Cancel']) {
    await page.evaluate(() => d.showModal()); await enter(name); await page.waitForFunction(() => !d.open)
    expect(`${name} closes the dialog, nothing sent`, sent, [])
  }

  await open('', (p) => p.replace('<button>Save the batch</button>', '$&<button name="then" value="print" formaction="/batches/print">Save and print</button>'))
  await page.fill('[name=batch]', 'Membrillo'); await enter('Save and print'); await page.waitForURL('**/batches/print')
  expect('a button with its own address goes there, with its name', sent, ['POST /batches/print batch=Membrillo&then=print'])

  await open('', (p) => p.replace('<button>Save the batch</button>', '<input name="action" value="boiled" aria-label="Action"><button name="do" value="add">Save the batch</button>'))
  await page.fill('[name=batch]', 'Membrillo'); await enter('Save the batch'); await logged(1)
  expect('a field named action, a button with a name', sent, ['POST /batches batch=Membrillo&action=boiled&do=add'])

  await open()
  await page.evaluate(() => document.querySelector('[action="/batches/1/remove"]').addEventListener('submit', (e) => e.preventDefault()))
  await enter('Remove Quince paste'); await page.waitForTimeout(300)
  expect('cancelled by the app: nothing sent, nothing gone', [sent, (await page.locator('#batches > li').first().textContent()).trim().startsWith('Quince paste')], [[], true])

  // two forms at once, the first answered last
  await open()
  let go; const held = new Promise((done) => { go = done }), usual = reply
  reply = async (path) => { if (path === '/batches') await held; return usual(path) }
  await page.fill('[name=batch]', 'Membrillo'); await enter('Save the batch'); await enter('Save the batch')
  await enter('Remove Quince paste'); await logged(1); go(); await logged(2)
  expect('Save, Save, Remove: two requests, both answered', [sent.map((s) => s.split(' ')[1]), await page.textContent('#line'), await page.locator('#batches > li').count()], [['/batches', '/batches/1/remove'], 'Saved Membrillo.', 3])

  // done, with no row
  await open()
  reply = () => ({ words: 'Saved, nothing to list.' })
  await page.fill('[name=batch]', 'x'); await enter('Save the batch'); await logged(1)
  expect('done without a row is an echo', [await page.textContent('#line'), await alerts()], ['Saved, nothing to list.', []])

  // a click, and then she only reads further down
  await open('', (p) => p.replace('</ol>', '</ol><p id="far" style="margin-block: 60rem">Far down</p>'))
  let late; const slow = new Promise((done) => { late = done })
  reply = async () => { await slow; return { words: 'Removed Quince paste.', row: row(1, 'Quince paste', true) } }
  await page.getByRole('button', { name: 'Remove Quince paste' }).click()
  expect('after a click the focus is on the button', await page.evaluate(() => document.activeElement.textContent), 'Remove Quince paste')
  await page.locator('#far').click()
  const top = () => page.evaluate(() => Math.round(far.getBoundingClientRect().top)) // not scrollY: the history grows above it, and the browser makes up for it
  const at = await top()
  late(); await logged(1)
  expect('reading elsewhere: no focus, no scroll, the line speaks', [await page.evaluate(() => scrollY > 0), Math.abs(await top() - at), await page.evaluate(() => document.activeElement === document.body), await page.textContent('#line')], [true, 0, true, 'Removed Quince paste.'])

  await open('', (p) => p.replace(/<ul id="batches">[\s\S]*?<\/ul>/, '<table><tbody id="batches"><tr><th>Quince paste</th><td><form action="/batches/1/remove" method="post"><button>Remove Quince paste</button></form></td></tr></tbody></table>'))
  reply = () => ({ words: 'Removed Quince paste.', row: '<tr><td>Removed: Quince paste.</td></tr>' })
  await enter('Remove Quince paste'); await logged(1)
  expect('a table: one row, with the focus', await page.evaluate(() => [batches.rows.length, document.activeElement.textContent]), [1, 'Removed: Quince paste.'])

  // a server that never answers, and Save works again after it
  await open()
  reply = () => null
  await page.fill('[name=batch]', 'Membrillo'); await enter('Save the batch'); await logged(1)
  expect('silence: said after ten seconds', await alerts(), [unsure])
  reply = usual; await enter('Save the batch'); await logged(2)
  expect('  and Save works again', [await page.textContent('#line'), await alerts()], ['Saved Membrillo.', []])
})

// "Someone else's change", from its words: used means focused, or value differs from defaultValue.
await probe('someone else', async ({ page, blank, expect }) => {
  await blank('<label>Price <input id="price" value="8.50"></label><button>Elsewhere</button>', { css: false })
  await page.evaluate(() => { window.changed = (value) => { if (price === document.activeElement || price.value !== price.defaultValue) return 'interrupt'; price.value = price.defaultValue = value; return 'quiet' } })
  const change = (value) => page.evaluate((value) => [changed(value), price.value, price.defaultValue], value)
  // after a save sent by script, with and without the line about defaultValue
  await page.fill('#price', '8.70'); await page.focus('button')
  expect('control: saved, defaultValue left alone: interrupted over a finished field', (await change('8.80'))[0], 'interrupt')
  await page.evaluate(() => { price.defaultValue = '8.70' })
  expect('saved, and written to defaultValue', await change('8.80'), ['quiet', '8.80', '8.80'])
  expect('not used: written, twice', [await change('9.00'), await change('9.50')], [['quiet', '9.00', '9.00'], ['quiet', '9.50', '9.50']])
  await page.focus('#price')
  expect('standing in it', await change('10.00'), ['interrupt', '9.50', '9.50'])
  await page.fill('#price', '7.00'); await page.focus('button')
  expect('typed, and gone elsewhere', await change('10.00'), ['interrupt', '7.00', '9.50'])
})

// The printed notice, put in the page as the change arrives, with the part of the neighbour's script that is about it.
const neighbour = readFileSync(new URL('../recipes/let-me-have-it-back.md', import.meta.url), 'utf8')
const part = neighbour.match(/\/\/ A figure written over[\s\S]*?\n}\)\n/)[0].replace("'sugar'", "'price'")
const notice = blocks.find((b) => b.includes('data-swap'))
await probe('take theirs, keep mine', async ({ page, blank, expect }) => {
  const arrive = (html = notice) => page.evaluate(([html, part]) => { document.getElementById('other')?.remove(); price.closest('p').insertAdjacentHTML('afterend', html); new Function(part)() }, [html, part])
  const open = async () => { await blank('<form id="next"><p><label>Price <input id="price" value="8.00"></label></p></form>', { css: false }); await page.fill('#price', '8.50') }
  const enter = async (name) => { await page.getByRole('button', { name }).focus(); await page.keyboard.press('Enter') }
  const seen = () => page.evaluate(() => [price.value, document.querySelector('#other p')?.textContent ?? 'no notice', document.activeElement.id])
  await open(); await arrive(); await enter('Take theirs')
  expect('Take theirs: hers is kept in the notice', await seen(), ['9.00', 'Replaced: 8.50.', 'other'])
  await enter('Put 8.50 back'); expect('  and comes back', (await seen())[0], '8.50')
  await open(); await arrive(); await enter('Keep mine')
  expect('Keep mine', await seen(), ['8.50', 'no notice', 'price'])
  await open(); await arrive(); await arrive(notice.replaceAll('9.00', '9.50')); await enter('Take theirs')
  expect('a newer change replaces the notice', (await seen())[0], '9.50')
  await open()
  await arrive(notice.replace(/ id="other"| data-swap| data-done|<\/?data[^>]*>/g, '')).catch(() => {}); await enter('Take theirs')
  expect('control: without the attributes, Take theirs does nothing', await page.inputValue('#price'), '8.50')
})

// "An addition with a key": the page with the printed lines put where their comments say. The server keeps the key with the batch.
const printed = readFileSync(new URL('../recipes/tell-me-what-happened.md', import.meta.url), 'utf8').split('## An addition with a key')[1]
const [, first, second, third] = printed.match(/```js\n([\s\S]*?)```/)[1].split(/^\/\/ \d\..*\n/m)
const swap = (code, from, to) => { if (!code.includes(from)) throw new Error(`the recipe no longer has: ${from}`); return code.replace(from, () => to) }
const hidden = printed.match(/```html\n([\s\S]*?)```/)[1]
const form = '<form action="/batches" method="post">\n'
const keyed = swap(swap(swap(swap(notebook, form, form + hidden),
  "    const { words, row } = await answer.json()\n    if (words) return { words, row, done: answer.ok }\n", first),
  'const waiting = new Set()\n', 'const waiting = new Set()\n' + second),
  '  const { words, row, done } = await ask(form, button)\n', third)
await probe('an addition with a key', async ({ page, base, expect }) => {
  let html, saved, lose, posts, keys
  await page.route('**/{blank.html,batches,batches/1/remove}', async (route) => {
    const request = route.request(), path = new URL(request.url()).pathname
    if (request.method() === 'GET') return route.fulfill({ contentType: 'text/html', body: html })
    posts.push(path)
    if (path !== '/batches') return route.fulfill({ json: { words: 'Removed Quince paste.', row: row(1, 'Quince paste', true) } })
    const sent = new URLSearchParams(request.postData()), batch = sent.get('batch'), key = sent.get('key')
    const known = key && saved.find((one) => one.key === key), next = `k-${++keys}`
    if (!known) saved.push({ key, batch })
    if (lose) { lose = false; return route.abort() }
    if (!known) return route.fulfill({ json: { words: `Added: ${batch}.`, row: row(9, batch), key: next } })
    if (known.batch !== batch) return route.fulfill({ status: 409, json: { words: `Not added yet: ${batch}. This form has already added ${known.batch}. Press again to add this one too.`, key: next } })
    return route.fulfill({ json: { words: `Added once: ${batch}. Reload the page if it is not in the list.`, key: next } })
  })
  const open = async (code) => { html = code; saved = []; posts = []; lose = false; keys = 1; await page.goto(`${base}/blank.html`) }
  const press = async (name = 'Save the batch') => {
    const n = await page.locator('#log li').count()
    await page.getByRole('button', { name, exact: true }).press('Enter')
    await page.waitForFunction((n) => document.querySelectorAll('#log li').length > n, n)
  }
  const state = async () => [saved.map((one) => one.batch), await page.locator('#batches > li').count(), await page.evaluate(() => document.querySelector('[role=alert]')?.textContent ?? line.textContent)]
  const once = 'Added once: Membrillo. Reload the page if it is not in the list.'
  for (const [how, code, want] of [['with the key', keyed, [['Membrillo'], 2, once]], ['control: without it', notebook, [['Membrillo', 'Membrillo'], 3, 'Added: Membrillo.']]]) {
    await open(code); await page.fill('[name=batch]', 'Membrillo'); lose = true; await press()
    expect(`lost, ${how}: she is told`, (await state())[2], unsure)
    await press(); expect(`  pressed again, ${how}: saved, in the list, the words`, await state(), want)
  }
  await open(keyed); await page.fill('[name=batch]', 'Membrillo'); await press(); await press()
  expect('pressed again after a yes, nothing written: one batch, one row', await state(), [['Membrillo'], 3, once])
  await page.fill('[name=batch]', 'Membrillo'); await press()
  expect('  written again: a second one', await state(), [['Membrillo', 'Membrillo'], 4, 'Added: Membrillo.'])
  await open(keyed); await page.fill('[name=batch]', 'Membrillo'); lose = true; await press()
  await page.fill('[name=batch]', 'Medlar jelly'); await press()
  expect('lost, then another written: a refusal that says so', await state(), [['Membrillo'], 2, 'Not added yet: Medlar jelly. This form has already added Membrillo. Press again to add this one too.'])
  await press(); expect('  pressed again', await state(), [['Membrillo', 'Medlar jelly'], 3, 'Added: Medlar jelly.'])
  await press('Remove Quince paste')
  expect('a form without a key works as before', await page.evaluate(() => document.activeElement.textContent.slice(0, 21)), 'Removed: Quince paste')
})
