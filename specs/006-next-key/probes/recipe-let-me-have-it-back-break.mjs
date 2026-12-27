// Tries to make recipes/let-me-have-it-back.md false. Its own markup, a small server, the keyboard, and changes a real author might make.
// An `expect` states what happens now. A line that begins `limit` is a break that still works, and the recipe warns of it.
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const text = readFileSync(new URL('../recipes/let-me-have-it-back.md', import.meta.url), 'utf8')
const [whole] = [...text.matchAll(/```html\n([^]*?)```/g)].map((m) => m[1])
const [onLine, offLine] = whole.match(/<li [^]*?<\/li>/g)
const names = { 1: 'Quince paste, 12 jars', 2: 'Quince jelly, 8 jars' }

// to: where the 303 sends her. edit: the author's change to the page.
async function serve(run, { to = () => '/', edit = (html) => html } = {}) {
  const off = { 1: false, 2: false }, posts = []
  let focus = ''
  const line = (n) => (off[n] ? offLine.replaceAll('batch-2', `batch-${n}`).replaceAll('/2/', `/${n}/`).replaceAll(names[2], names[n]) : onLine.replaceAll('batch-1', `batch-${n}`).replaceAll('/1/', `/${n}/`).replaceAll(names[1], names[n]))
    .replace(/ tabindex="-1" autofocus/, '').replace('>', focus === n ? ' tabindex="-1" autofocus>' : '>')
  const server = createServer(async (request, response) => {
    if (request.method === 'POST') {
      for await (const _ of request) ;
      posts.push(request.url)
      const [, n, act] = request.url.match(/^\/batches\/(\d)\/(\w+)$/) ?? []
      if (n) { off[n] = act === 'remove'; focus = n }
      const saved = request.url === '/notes'
      return response.writeHead(303, { location: saved ? '/?saved' : to(n) }).end()
    }
    let html = whole.replace(/<ul>[^]*<\/ul>/, `<ul>${line('1')}${line('2')}</ul>`)
    if (request.url === '/?saved') html = html.replace('<h2>Notes</h2>', '<h2>Notes</h2><p id="saved">Note saved.</p>')
    response.writeHead(200, { 'content-type': 'text/html' }).end(edit(html))
    focus = ''
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  try { await run(`http://127.0.0.1:${server.address().port}/`, { off, posts }) } finally { server.closeAllConnections(); server.close() }
}
const at = (page) => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'body' : e.id || e.getAttribute('href') || e.textContent.trim().slice(0, 40) })
const press = async (page, key) => { await page.keyboard.press(key); await page.waitForTimeout(400) }
const hold = async (page, n) => { for (let i = 0; i <= n; i++) { await page.keyboard.down('Enter'); await page.waitForTimeout(40) } await page.keyboard.up('Enter'); await page.waitForTimeout(500) }

await probe('the answering page: does autofocus reach the line, and what is one Tab away', async ({ page, see, expect, engine }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const link = (html) => html.replace(/(<li id="batch-(\d)"[^>]*>)([^<]*)/g, '$1<a href="/batches/$2">$3</a>')
  const search = (html) => html.replace('<h1>', '<form action="/find"><input name="q" id="q" aria-label="Find" autofocus></form><h1>')
  const back = `Put back: ${names[1]}`
  for (const [name, options, want = ['batch-1', back]] of [
    ['CONTROL as written', {}],
    ['redirect to the line, /#batch-1, to keep the scroll', { to: (n) => `/#batch-${n}` }],
    ['limit: redirect to the section, /#shelf', { to: () => '/#shelf', edit: (h) => h.replace('<h2>Batches', '<h2 id="shelf">Batches') }, ['body', back]],
    ['the batch name is a link, and comes first', { edit: link }, ['batch-1', '/batches/1']],
    ['limit: a search box with autofocus higher up', { edit: search }, ['q', back]],
  ]) await serve(async (home, server) => {
    await page.goto('about:blank'); await page.goto(home); await page.focus('#batch-1 button'); await press(page, 'Enter')
    const first = await at(page); await press(page, tab); const next = await at(page)
    see(name, { focus: first, oneTab: next })
    expect(`${name}: focus, then one Tab`, [first, next], want)
  }, options)
})

await probe('the question: does Cancel still take the focus', async ({ page, see, expect }) => {
  const what = 'No copy is kept.</p>'
  const pages = Array.from({ length: 14 }, (_, i) => `<li>Page ${i + 1}</li>`).join('')
  for (const [name, edit] of [
    ['CONTROL as written', (h) => h],
    ['a link in the description', (h) => h.replace(what, 'No copy is kept. <a href="/export">Export it first</a>.</p>')],
    ['the fourteen pages listed in a box that scrolls', (h) => h.replace(what, `${what}<ul id="list" style="max-height:5em;overflow:auto">${pages}</ul>`)],
    ['CONTROL the repair: link and list, with autofocus on Cancel', (h) => h.replace(what, `No copy is kept. <a href="/export">Export it first</a>.</p><ul style="max-height:5em;overflow:auto">${pages}</ul>`).replace('<button formmethod="dialog">', '<button formmethod="dialog" autofocus>')],
    ['a long title', (h) => h.replace('the Quince notebook?', 'the Quince, medlar and late-pear preserving notebook of the whole allotment?')],
  ]) await serve(async (home, server) => {
    await page.goto(home); await page.focus('button[commandfor="delete"]'); await press(page, 'Enter')
    const focus = await at(page)
    see(name, focus); expect(`${name}: Cancel has the focus`, focus, 'Cancel')
    await page.goto(home); await page.focus('button[commandfor="delete"]'); await hold(page, 5)
    see(`${name}, Enter held`, { url: new URL(page.url()).pathname, posts: server.posts, open: await page.evaluate(() => document.getElementById('delete')?.open ?? null) })
  }, { edit })
})

await probe('the draft: held until the server has it', async ({ page, see, expect }) => {
  await serve(async (home) => {
    const other = await page.context().newPage()
    await page.goto(home); await other.goto(home)
    const write = async (p, words) => { await p.click('#write'); await p.fill('#words', words) }
    await write(page, 'Half a long note about the north side')
    await write(other, 'Buy lids'); await other.click('#note button:not([type])'); await other.waitForTimeout(500)
    await page.goto('about:blank'); await page.goto(home)
    const back = await page.inputValue('#words')
    see('first tab after the second tab saved another note, then reload', back)
    expect('second tab: the first draft survives', back, 'Half a long note about the north side')
    await other.close(); await page.evaluate(() => localStorage.clear()); await page.goto(home)
    await write(page, 'alone'); await page.goto('about:blank'); await page.goto(home)
    expect('CONTROL one tab: the draft survives', await page.inputValue('#words'), 'alone')
  })
})

await probe('the figure: script that is late, and after the exchange', async ({ page, see, expect }) => {
  const late = (h) => h.replace('<script type="module">', '<script type="module">await new Promise((done) => setTimeout(done, 1500))\n')
  await serve(async (home, server) => {
    await page.goto(home, { waitUntil: 'commit' }); await page.waitForSelector('[data-done]')
    await page.focus('[data-done]'); await press(page, 'Enter'); await page.waitForTimeout(1500)
    see('Keep mine pressed before the script: notice still there, posts', [await page.isVisible('#other'), server.posts])
    await page.focus('[data-swap]'); await press(page, 'Enter')
    await page.focus('[data-done]'); await press(page, 'Enter')
    see('after Take theirs then Close: field, anywhere the old figure still is', [await page.inputValue('#sugar'), await page.evaluate(() => document.body.innerText.includes('600 g'))])
    expect('after Take theirs, Close lets the old figure go', await page.locator('#other').count(), 0)
  }, { edit: late })
})
