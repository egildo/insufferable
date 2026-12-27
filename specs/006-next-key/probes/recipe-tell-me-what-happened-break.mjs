// The changes by which two strangers broke recipes/tell-me-what-happened.md. node <this file>
// Each runs on the recipe as printed, and on its first version, rebuilt here by putting the old lines back. That one must still break.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'
const blocks = [...readFileSync(new URL('../recipes/tell-me-what-happened.md', import.meta.url), 'utf8').matchAll(/^```html\n([\s\S]*?)^```/gm)].map((m) => m[1])
const notebook = blocks.find((b) => b.includes('id="batches"')), labels = blocks.find((b) => b.includes('id="run"'))
const swap = (code, from, to) => { const out = code.replace(from, () => to); if (out === code) throw new Error(`no ${from}`); return out }
const first = {
  notebook: swap(swap(notebook, 'lang || undefined', 'lang'), /\/\/ The server answers[\s\S]*?(?=<\/script>)/, `
const ask = (form) => fetch(form.action, { method: 'POST', body: new URLSearchParams(new FormData(form)) })
  .then((answer) => answer.json())
  .catch(() => ({ words: 'No answer came. We do not know whether this was done.' }))
let waiting = false
document.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (waiting) return
  waiting = true
  const form = event.target, old = form.closest('li')
  const { words, row } = await ask(form)
  waiting = false
  record(words)
  line.textContent = ''
  if (form.nextElementSibling?.role === 'alert') form.nextElementSibling.remove()
  if (!row) {
    const box = make('div', make('p', words))
    box.role = 'alert'
    form.after(box)
  } else if (!old) {
    batches.insertAdjacentHTML('beforeend', row)
    line.textContent = words
  } else {
    const here = old.contains(document.activeElement) || document.activeElement === document.body
    old.insertAdjacentHTML('afterend', row)
    const fresh = old.nextElementSibling
    old.remove()
    fresh.tabIndex = -1
    if (here) fresh.focus()
    else line.textContent = words
  }
})
`),
  labels: swap(swap(labels, /const results = .*\n/, 'const failed = []\nlet printed = 0\n'), /  results\.set[\s\S]*?(?=\n})/, `  ok ? printed++ : failed.push(label)
  sum.textContent = \`\${printed} of 12 printed.\` + (failed.length ? \` Did not print: \${failed.join(', ')}.\` : '')`),
}
const row = (id, name, gone) => gone
  ? `<li>Removed: ${name}. Kept until 25 January. <form action="/batches/${id}/restore" method="post"><button>Restore ${name}</button></form></li>`
  : `<li>${name} <form action="/batches/${id}/remove" method="post"><button>Remove ${name}</button></form></li>`
const removed = { words: 'Removed Quince paste.', row: row(1, 'Quince paste', true) }, saved = { words: 'Saved Membrillo.', row: row(3, 'Membrillo') }
const unsure = 'We could not tell whether this was done. Reload the page and look in the list before doing it again.'

for (const [version, page1, labels1, now] of [['recipe', notebook, labels, true], ['first version', first.notebook, first.labels, false]]) await probe(`tell me what happened, breaks, ${version}`, async ({ page, base, blank, expect }) => {
  let answer, hold, sent, html
  const before = '<h2>Batches</h2>'
  await page.route('**/*', async (route) => {
    const request = route.request(), { pathname } = new URL(request.url())
    if (request.method() === 'GET' && pathname === '/blank.html') return route.fulfill({ contentType: 'text/html', body: typeof html === 'function' ? html() : html })
    if (pathname === '/favicon.ico') return route.fulfill({ status: 404 })
    sent.push(`${request.method()} ${pathname} ${request.postData() ?? ''}`.trim())
    if (request.isNavigationRequest()) return route.fulfill({ contentType: 'text/html', body: '<h1>From the server</h1>' })
    await hold
    const reply = typeof answer === 'function' ? answer() : { json: answer }
    await (reply ? route.fulfill(reply) : route.abort()).catch(() => {})
  })
  const open = async (change = (code) => code) => {
    answer = removed; hold = undefined; sent = []; html = change(page1)
    await page.goto(`${base}/blank.html`)
  }
  const enter = async (name) => { await page.getByRole('button', { name, exact: true }).focus(); await page.keyboard.press('Enter') }
  const settle = () => page.waitForTimeout(500)
  const save = async () => { answer = answer === removed ? saved : answer; await page.fill('[name=batch]', 'Membrillo'); await enter('Save the batch'); await settle() }
  const text = () => page.evaluate(() => ({ line: document.querySelector('#line').textContent, alerts: [...document.querySelectorAll('[role=alert] p')].map((e) => e.textContent), history: document.querySelectorAll('#log li').length - 1 }))
  const items = () => page.locator('#batches > li').count()

  await open(); await enter('Remove Quince paste'); await settle()
  expect('unchanged page: one press, one request, one line of history', [sent.length, (await text()).history], [1, 1])

  console.log(' the first stranger')
  await open()
  await page.evaluate(() => document.querySelector('[action="/batches/1/remove"]').addEventListener('submit', (e) => e.preventDefault()))
  await enter('Remove Quince paste'); await settle()
  expect('submit cancelled by the app: what is sent', sent, now ? [] : ['POST /batches/1/remove'])

  await open((p) => swap(p, before, `<dialog id="d"><form method="dialog"><button>Close</button></form></dialog>${before}`))
  answer = () => ({ status: 405, contentType: 'text/html', body: 'no' })
  await page.evaluate(() => d.showModal()); await enter('Close'); await settle()
  expect('a dialog\'s Close: still open, posts', [await page.evaluate(() => d.open), sent.length], now ? [false, 0] : [true, 1])

  await open((p) => swap(p, before, `<form action="/search"><label>Find <input name="q"></label></form>${before}`))
  await page.fill('[name=q]', 'jelly'); await page.press('[name=q]', 'Enter'); await settle()
  expect('a search', sent, [now ? 'GET /search' : 'POST /search q=jelly'])

  await open((p) => swap(p, '<button>Save the batch</button>', '<button>Save the batch</button> <button name="then" value="print" formaction="/batches/print">Save and print</button>'))
  await page.fill('[name=batch]', 'Membrillo'); await enter('Save and print'); await settle()
  expect('a button with its own address', sent, [now ? 'POST /batches/print batch=Membrillo&then=print' : 'POST /batches batch=Membrillo'])

  await open()
  let go; hold = new Promise((done) => { go = done })
  await enter('Remove Quince paste'); await page.fill('[name=batch]', 'Membrillo'); await enter('Save the batch'); await enter('Restore Quince jelly')
  go(); await settle()
  expect('three forms before the first answer: requests', sent.length, now ? 3 : 1)

  await open()
  hold = new Promise((done) => { go = done })
  await enter('Remove Quince paste'); await page.waitForSelector('[role=alert]', { timeout: 14_000 }).catch(() => {}) // the limit is ten seconds; a busy machine may be late
  expect('ten seconds of silence', (await text()).alerts, now ? [unsure] : [])
  go()

  await open(); answer = () => ({ status: 403, json: { error: 'Forbidden' } })
  await enter('Remove Quince paste'); await settle()
  expect('an answer without a sentence', (await text()).alerts, [now ? unsure : 'undefined'])

  await open((p) => swap(p, '<button>Save the batch</button>', '<input name="action" aria-label="Action" value="boiled"><button>Save the batch</button>'))
  await save()
  expect('a field named action: posts that reach /batches', sent.filter((s) => s.startsWith('POST /batches ')).length, now ? 1 : 0)

  await open((p) => swap(p, /<ul id="batches">[\s\S]*?<\/ul>/, '<table><tbody id="batches"><tr><th>Quince paste</th><td><form action="/batches/1/remove" method="post"><button>Remove Quince paste</button></form></td></tr></tbody></table>'))
  answer = { words: 'Removed Quince paste.', row: '<tr><td>Removed: Quince paste.</td></tr>' }
  await enter('Remove Quince paste'); await settle()
  expect('a table: rows after removing the only one', await page.locator('#batches tr').count(), now ? 1 : 2)

  console.log(' the second stranger')
  // The server saves, and the answer is lost. Its page shows what it holds.
  let kept = 0
  await open((p) => () => p.replace('</ul>', `${row(3, 'Membrillo').repeat(kept)}</ul>`))
  answer = () => { kept++; return null }
  await save()
  expect('lost after saving: on the server, in the list', [kept, await items()], [1, 2])
  expect('  the words send her to a list read again', (await text()).alerts[0].includes('Reload the page'), now)
  await page.reload(); expect('  and there it is', await items(), 3)

  await open((p) => `${swap(swap(p, '<h1>', '<ul id="outer"><li><h1>'), '<script', '</li></ul><script')}`)
  await save()
  expect('the page inside an item of another list: form, batches', [await page.locator('form[action="/batches"]').count(), await items()], now ? [1, 3] : [0, 0])

  await open((p) => swap(swap(p, '<form action="/batches" method="post">', '<ul><li><form action="/batches" method="post">'), '</form>', '</form></li></ul>'))
  await save()
  expect('the Save form in an item: form, batches, line', [await page.locator('form[action="/batches"]').count(), await items(), (await text().catch(() => ({}))).line], now ? [1, 3, 'Saved Membrillo.'] : [0, 2, undefined])

  // What the recipe says of a second list.
  await open((p) => swap(p, '<h2 id="log-title">', `<ul id="gone">${row(5, 'Medlar jelly', true)}</ul><h2 id="log-title">`))
  answer = { words: 'Restored Medlar jelly.', row: row(5, 'Medlar jelly') }
  await enter('Restore Medlar jelly'); await settle()
  expect('a form in a second list: rows in the first, and there', [await items(), (await page.textContent('#gone')).trim().slice(0, 8)], now ? [3, 'Removed:'] : [2, 'Medlar j'])

  await open((p) => swap(p, '<html lang="en">', '<html>'))
  await save()
  expect('no lang: line, batches', [(await text()).line, await items()], now ? ['Saved Membrillo.', 3] : ['', 2])
  await open((p) => swap(p, '<html lang="en">', '<html lang="en_GB">'))
  await save()
  expect('a lang that is not one: the history fails, the news does not', [(await text()).line, (await text()).history], now ? ['Saved Membrillo.', 0] : ['', 0])

  await open((p) => swap(p, before, `<dialog id="d"><form action="/batches" method="post"><button>Add from the dialog</button><span role="status"></span></form></dialog>${before}`))
  answer = saved
  await page.evaluate(() => d.showModal()); await enter('Add from the dialog'); await settle()
  expect('a form in a modal dialog: its line, the page\'s line', [await page.textContent('#d [role=status]'), (await text()).line], now ? ['Saved Membrillo.', ''] : ['', 'Saved Membrillo.'])

  console.log(' tried, and it holds')
  const long = 'Quince and rose geranium jelly from the old tree behind the washhouse, second boiling'
  await open((p) => swap(p, '<html lang="en">', '<html lang="en" dir="rtl">').replaceAll('Quince paste', long))
  await page.setViewportSize({ width: 320, height: 600 })
  answer = { words: `Removed ${long}.`, row: row(1, long, true) }
  await enter(`Remove ${long}`); await settle()
  expect('a long name, right to left, 320 px', await page.evaluate(() => [document.activeElement.textContent.startsWith('Removed:'), document.documentElement.scrollWidth <= innerWidth, line.textContent]), [true, true, ''])
  await page.setViewportSize({ width: 1280, height: 720 })
  await open((p) => swap(p, '<li>Quince paste', '<li>Quince paste<ul><li>Jar one <form action="/batches/9/remove" method="post"><button>Remove jar one</button></form></li></ul>'))
  answer = { words: 'Removed jar one.', row: '<li>Removed: jar one.</li>' }
  await enter('Remove jar one'); await settle()
  expect('a list inside a batch: only the jar is replaced', await page.evaluate(() => [document.activeElement.textContent, batches.children.length]), ['Removed: jar one.', 2])

  await page.unrouteAll({ behavior: 'ignoreErrors' })
  await blank(swap(labels1, 'function answered', 'window.answered = function answered'), { css: false })
  await page.waitForFunction(() => window.answered)
  for (let i = 1; i <= 12; i++) await page.evaluate((i) => answered(i, i !== 7), i)
  await page.evaluate(() => answered(7, true))
  expect('label 7 printed at last', await page.textContent('#sum'), now ? '12 of 12 printed.' : '12 of 12 printed. Did not print: 7.')
})
