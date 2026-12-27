// A settings form with a failed save and a search with no matches, in plain HTML: no kit, no stylesheet, no script.
// The walk's own server, so that a failure is a real one (status, dropped socket, late answer) and nothing is intercepted.
import { createServer } from 'node:http'
import { probe } from './browser.mjs'

let mode = 'ok', posts = 0
const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const doc = (title, body) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>${title}</title>${body}`

const settings = (v = {}, error = '', linked = false) => doc(error && linked ? 'Not saved: Settings' : 'Settings', `<h1>Settings</h1>
${error && !linked ? `<p>${error}</p>` : ''}
<form method="post" action="/save">
<p><label>Display name <input name="name" required value="${esc(v.name ?? 'Ada')}"></label></p>
<p><label>Email <input name="email" type="email" required value="${esc(v.email ?? 'ada@example.org')}"${error && linked ? ' aria-invalid="true" aria-describedby="why" autofocus' : ''}></label>${error && linked ? ` <span id="why">${error}</span>` : ''}</p>
<p><label>New password <input name="password" type="password"></label></p>
<p><label><input name="news" type="checkbox"${v.news === undefined || v.news ? ' checked' : ''}> Send me news</label></p>
<p><button>Save</button></p>
</form>`)

const search = (q, kind) => doc(kind === 'told' && q !== null ? `No results for ${esc(q)}: Recipes` : 'Recipes', `<nav><a href="/a">Home</a> <a href="/b">Recipes</a></nav><main>
<search><form action="/search/${kind}"><label>Search recipes <input type="search" name="q" value="${esc(q ?? '')}"${kind === 'told' ? ' autofocus' : ''}></label> <button>Search</button></form></search>
${q === null ? '<ul><li>Quince paste</li></ul>' : kind === 'told' ? `<h2>No results for “${esc(q)}”</h2><p><a href="/search/told">Show all recipes</a></p>` : '<ul></ul>'}</main>`)

const server = createServer((request, response) => {
  const url = new URL(request.url, 'http://x')
  const send = (status, html) => response.writeHead(status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private' }).end(html)
  if (url.pathname === '/settings') return send(200, settings())
  if (url.pathname.startsWith('/search/')) return send(200, search(url.searchParams.get('q'), url.pathname.split('/')[2]))
  let body = ''
  request.on('data', (chunk) => { body += chunk })
  request.on('end', () => {
    posts++
    const v = Object.fromEntries(new URLSearchParams(body))
    v.news = 'news' in v
    if (mode === 'refused') return send(422, settings(v, 'That email is already in use.'))
    if (mode === 'linked') return send(422, settings(v, 'That email is already in use.', true))
    if (mode === '500') return send(500, doc('500', '<h1>Something went wrong</h1>'))
    if (mode === 'empty500') { response.writeHead(500); return response.end() }
    if (mode === 'dropped') return request.socket.destroy()
    if (mode === '204') { response.writeHead(204); return response.end() }
    if (mode === 'slow') return setTimeout(() => send(200, settings(v)), 1500)
    send(200, settings(v))
  })
})
await new Promise((done) => server.listen(0, '127.0.0.1', done))
const at = `http://127.0.0.1:${server.address().port}`

await probe('plain settings and search', async ({ page, engine, see, expect, ax }) => {
  // WebKit's plain Tab passes over boxes and buttons, as Safari does by default: Alt+Tab (Option+Tab) reaches them.
  const key = (k) => page.keyboard.press(k === 'Tab' && engine === 'webkit' ? 'Alt+Tab' : k)
  const focus = () => page.evaluate(() => { const e = document.activeElement; return !e || e === document.body ? 'body' : e.name || e.textContent.trim() || e.tagName }).catch(() => 'no page')
  const values = () => page.evaluate(() => [...document.querySelectorAll('input')].map((i) => i.type === 'checkbox' ? i.checked : i.value)).catch(() => 'no page')
  const settle = (ms = 700) => page.waitForTimeout(ms)
  // Every change is typed: Tab to the field, select all, type.
  const fill = async (email) => {
    await page.goto(`${at}/settings`)
    await key('Tab'); await key('ControlOrMeta+a'); await page.keyboard.type('Grace')
    await key('Tab'); await key('ControlOrMeta+a'); await page.keyboard.type(email)
    await key('Tab'); await page.keyboard.type('s3cret-test')
    await key('Tab'); await key('Space')
    posts = 0
  }

  await page.goto(`${at}/settings`)
  const order = []
  for (let i = 0; i < 6; i++) { await key('Tab'); order.push(await focus()) }
  see('Tab order from load', order)
  if (engine === 'webkit') {
    await page.goto(`${at}/settings`)
    const plain = []
    for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); plain.push(await focus()) }
    see('plain Tab from load', plain)
  }

  for (const [label, email] of [['empty email', ''], ['malformed email', 'grace']]) {
    mode = 'ok'; await fill(email || 'x'); if (!email) { await page.focus('[name=email]'); await key('ControlOrMeta+a'); await key('Backspace') }
    await page.focus('[name=password]'); await key('Enter'); await settle()
    see(`${label}: posts, focus, message`, [posts, await focus(), await page.$eval('[name=email]', (i) => i.validationMessage)])
    see(`${label}: tree`, await ax('form'))
  }

  for (mode of ['ok', 'refused', 'linked']) {
    await fill('grace@example.org'); await key('Enter'); await settle()
    see(`${mode}: posts, title, focus, values`, [posts, await page.title(), await focus(), await values()])
    if (mode === 'ok') expect('control: a valid form is posted once', posts, 1)
    see(`${mode}: live regions`, await page.evaluate(() => document.querySelectorAll('[role=alert],[role=status],[aria-live],output').length))
    if (mode !== 'ok') see(`${mode}: tree`, await ax('body'))
  }

  for (mode of ['500', 'empty500', 'dropped']) {
    await fill('grace@example.org'); await key('Enter'); await settle(1500)
    see(`${mode}: posts, url, text`, [posts, page.url().replace(at, ''), await page.evaluate(() => document.body.innerText.slice(0, 160)).catch((e) => e.message.split('\n')[0])])
    await page.goBack({ timeout: 5000 }).catch((e) => see(`${mode}: back failed`, e.message.split('\n')[0])); await settle()
    see(`${mode}: after Back, url, values, focus`, [page.url().replace(at, ''), await values(), await focus()])
  }

  mode = '204'; await fill('grace@example.org'); await key('Enter'); await settle(1500)
  see('204: posts, title, focus, values', [posts, await page.title(), await focus(), await values()])

  mode = 'slow'; await fill('grace@example.org'); await page.focus('[name=password]')
  for (let i = 0; i < 3; i++) { await key('Enter'); await settle(250) }
  await settle(3000)
  see('slow: posts after three presses of Enter', posts)
  await fill('grace@example.org'); await page.focus('[name=password]'); await key('Enter'); await settle(250)
  see('slow: button disabled or form busy while waiting', await page.evaluate(() => [document.querySelector('button').disabled, document.querySelector('form').matches('[aria-busy]')]).catch((e) => e.message.split('\n')[0]))
  await settle(2000)

  for (const kind of ['bare', 'told']) {
    await page.goto(`${at}/search/${kind}`)
    let tabs = 0
    while (kind === 'bare' && (await focus()) !== 'q' && tabs < 6) { await key('Tab'); tabs++ }
    await page.keyboard.type('zzz'); await key('Enter'); await settle()
    see(`${kind} search: title, focus`, [await page.title(), await focus()])
    see(`${kind} search: tree`, await ax('body'))
    let back = 0
    while ((await focus()) !== 'q' && back < 6) { await key('Tab'); back++ }
    see(`${kind} search: Tabs from landing to the field`, back)
    const before = page.url()
    await page.focus('input'); await key('Escape'); await settle()
    see(`${kind} search: after Escape, value, url unchanged, heading`, [await page.inputValue('input'), page.url() === before, await page.evaluate(() => document.querySelector('h2')?.textContent ?? 'none')])
  }

  await page.setContent(doc('list', '<label>Fruit <input list="f"></label><datalist id="f"><option value="Quince"><option value="Medlar"></datalist>'))
  await page.focus('input'); await page.keyboard.type('zzz'); await key('ArrowDown'); await settle(300)
  see('datalist with no match: value, tree', [await page.inputValue('input'), await ax('body')])
}, {})
server.closeAllConnections(); server.close()
