// The markup of recipes/let-me-have-it-back.md, copied out of the page and used, with a small server that holds the batches.
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const text = readFileSync(new URL('../recipes/let-me-have-it-back.md', import.meta.url), 'utf8')
const blocks = (kind) => [...text.matchAll(new RegExp('```' + kind + '\\n([^]*?)```', 'g'))].map((m) => m[1])
const [whole, asking] = blocks('html')
const [onLine, offLine] = whole.match(/<li [^]*?<\/li>/g)
const names = { 1: 'Quince paste, 12 jars', 2: 'Quince jelly, 8 jars' }

// to: where the redirect goes. edit: a change to the page. note: what the server does to the words of a note.
// refuse: given a post, may return a change to the page, which is then sent back in place of a redirect.
async function serve(run, { delay = 100, toggle = false, to = () => '/', edit = (html) => html, note = (words) => words, refuse = () => null } = {}) {
  const off = { 1: false, 2: false }, posts = []
  let focus = '', saved = '', deleted = false
  const line = (n) => (off[n] ? offLine.replaceAll('batch-2', `batch-${n}`).replaceAll('/2/', `/${n}/`).replaceAll(names[2], names[n]) : onLine.replaceAll('batch-1', `batch-${n}`).replaceAll('/1/', `/${n}/`).replaceAll(names[1], names[n]))
    .replace(/ tabindex="-1" autofocus/, '').replace('>', focus === n ? ` tabindex="-1" autofocus>${off[n] ? '' : 'Back on the shelf: '}` : '>')
  const html = () => edit(whole.replace(/<ul>[^]*<\/ul>/, `<ul>${line('1')}${line('2')}</ul>`).replace('<h2>Notes</h2>', `<h2>Notes</h2>${saved}`))
  const server = createServer(async (request, response) => {
    if (request.method === 'POST') {
      let body = ''; for await (const part of request) body += part
      posts.push(`${request.url} ${body}`.trim())
      const [, n, act] = request.url.match(/^\/batches\/(\d)\/(\w+)$/) ?? []
      if (n) { off[n] = toggle ? !off[n] : act === 'remove'; focus = n }
      if (request.url === '/notes') saved = `<blockquote id="saved">${note(new URLSearchParams(body).get('words')).replaceAll('<', '&lt;')}</blockquote>`
      if (request.url.endsWith('/delete')) deleted = true
      await new Promise((done) => setTimeout(done, delay))
      const again = refuse(request.url, new URLSearchParams(body))
      if (again) return response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(again(html()))
      return response.writeHead(303, { location: n ? to(n) : '/' }).end()
    }
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(html())
    focus = saved = ''
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  try { await run(`http://127.0.0.1:${server.address().port}/`, { off, posts, deleted: () => deleted }) } finally { server.closeAllConnections(); server.close() }
}
const at = (page) => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'body' : e.id || e.textContent.trim() })
const hold = async (page, key, n, gap = 40) => { for (let i = 0; i <= n; i++) { await page.keyboard.down(key); await page.waitForTimeout(gap) } await page.keyboard.up(key); await page.waitForTimeout(400) }

for (const javaScriptEnabled of [true, false]) await probe(`the document, scripts ${javaScriptEnabled ? 'on' : 'off'}`, async ({ page, see, expect, engine }) => {
  const tab = () => page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
  await serve(async (home, server) => {
    await page.goto(home)
    expect('first visit: focus', await at(page), 'body')
    await page.focus('#batch-1 button'); await hold(page, 'Enter', 25)
    see('held Enter, 25 repeats over a second, the answer after 0.1 s: posts', server.posts.length)
    expect('held Enter: only the first batch, whatever was sent', [server.off, [...new Set(server.posts)]], [{ 1: true, 2: false }, ['/batches/1/remove']])
    expect('focus on the line', await at(page), 'batch-1')
    await tab(); expect('one Tab', await at(page), `Put back: ${names[1]}`)
    await page.reload(); await page.click('#batch-1 button'); await page.waitForTimeout(400)
    expect('put back after a reload', [server.off[1], await at(page), await page.evaluate(() => document.activeElement.firstChild.data.trim())], [false, 'batch-1', `Back on the shelf: ${names[1]}`])
    await page.reload(); expect('the next page says nothing twice', await at(page), 'body')

    const open = '[commandfor="delete"][command]'
    await page.focus(open); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
    expect('notebook: focus', await at(page), 'Cancel')
    await page.keyboard.press('Enter'); await page.waitForTimeout(100)
    expect('a second Enter cancels', [server.deleted(), await page.isVisible('#delete')], [false, false])
    await page.focus(open); await hold(page, 'Enter', 5); expect('held Enter never deletes', server.deleted(), false)
    if (!await page.isVisible('#delete')) await page.click(open)
    await page.click('#delete button:not([formmethod])'); await page.waitForTimeout(400); expect('Delete posts', server.deleted(), true)

    await page.click('#write'); await page.fill('#words', 'Ripe on the north side'); await page.keyboard.press('Escape'); await page.click('#write')
    expect('the note after Escape', await page.inputValue('#words'), 'Ripe on the north side')
    await page.click('#note [command=close]')
    if (!javaScriptEnabled) return
    expect('the opener says so', await page.textContent('#write'), 'Write a note (a draft is waiting)')
    await page.goto('about:blank'); await page.goto(home); expect('the note after leaving', await page.inputValue('#words'), 'Ripe on the north side')
    await page.click('#write'); await page.click('#note button:not([type])'); await page.waitForTimeout(400)
    expect('saved: the draft is gone', [await page.inputValue('#words'), await page.textContent('#write')], ['', 'Write a note'])

    const swap = '[data-swap]', sent = () => server.posts.filter((p) => p.startsWith('/batches ')).length
    for (const n of [0, 1, 5]) {
      await page.goto(home); await page.fill('#sugar', '610 g'); await page.focus(swap); await hold(page, 'Enter', n)
      expect(`Take theirs, ${n} repeats`, [await page.inputValue('#sugar'), await at(page), await page.textContent('#other p'), sent()], ['650 g', 'other', 'Replaced: 610 g.', 0])
    }
    await page.fill('#sugar', '655 g'); await page.click(swap)
    expect('put back, and the edited one is held', [await page.inputValue('#sugar'), await page.textContent('#other p')], ['610 g', 'Replaced: 655 g.'])
    await page.focus('[data-done]'); await hold(page, 'Enter', 5)
    expect('Close, held: the field, nothing sent', [await at(page), sent(), await page.locator('#other').count()], ['sugar', 0, 0])
    expect('the version she saw is sent with it', await page.inputValue('[name=seen]'), '650 g')
    await page.keyboard.press('Enter'); await page.waitForTimeout(400); expect('a fresh Enter sends', sent(), 1)
    // Control: without the guard, the same held key sends the form.
    await page.goto(home); await page.evaluate(() => addEventListener('keydown', (e) => e.stopImmediatePropagation(), true)); await page.focus('[data-done]')
    await hold(page, 'Enter', 5); expect('CONTROL no guard: sent', sent() > 1, true)

    // Undo and redo after the exchange: no words that nobody wrote. Then a later letter can be undone.
    const allowed = ['650 g', '610 g', '600 g', '']
    for (const fresh of [true, false]) {
      await page.goto(home); await page.click('#sugar'); await page.keyboard.press('Meta+a'); await page.keyboard.press('Backspace'); await page.keyboard.type('610 g')
      if (fresh) await page.click(swap); else await page.evaluate(() => { sugar.value = '650 g' })
      await page.focus('#sugar'); const got = []
      for (const k of ['Meta+z', 'Meta+z', 'Meta+z', 'Meta+Shift+z', 'Meta+Shift+z', 'Meta+Shift+z']) { await page.keyboard.press(k); got.push(await page.inputValue('#sugar')) }
      see(fresh ? 'fresh field: undo, undo, redo, redo' : 'CONTROL the same field', got)
      if (!fresh) expect('CONTROL words nobody wrote, but for Firefox', got.every((v) => allowed.includes(v)), engine === 'firefox')
      if (fresh) {
        expect('nothing nobody wrote', got.every((v) => allowed.includes(v)), true)
        await page.focus('#sugar'); await page.keyboard.press('End'); await page.keyboard.type('x'); await page.keyboard.press('Meta+z')
        expect('a later letter is undone', await page.inputValue('#sugar'), '650 g')
      }
    }
  })
}, { javaScriptEnabled })

await probe('a held key that is still down when the new page arrives', async ({ page, see, expect }) => {
  for (const toggle of [false, true]) await serve(async (home, server) => {
    await page.goto(home); await page.focus('#batch-1 button'); await hold(page, 'Enter', 6, 250)
    see(toggle ? 'CONTROL an address that toggles' : 'an address that names the act', { posts: server.posts, off: server.off, focus: await at(page) })
    if (!toggle) expect('one post, one batch, focus on its line', [server.posts, server.off, await at(page)], [['/batches/1/remove'], { 1: true, 2: false }, 'batch-1'])
  }, { delay: 0, toggle })
  await serve(async (home, server) => {
    const ends = []
    for (const n of [4, 5]) { await page.goto(home); server.off[1] = false; await page.goto(home); await page.focus('#batch-1 button'); await hold(page, 'Enter', n); ends.push([n, server.off[1]]) }
    see('CONTROL a toggling address, the answer slower than the key: repeats, off', ends)
    expect('CONTROL it turns on the count', ends[0][1] !== ends[1][1], true)
  }, { toggle: true })
})

// Changes a real author might make. FAULT lines are the ones the recipe warns of; the line after shows its repair.
const jelly = '#batch-2 button', wayBack = `Put back: ${names[2]}`, another = `Take off: ${names[1]}`
await probe('the line, on a page that changed', async ({ page, expect, engine }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const search = (rest) => (html) => html.replace('<h1>', `<form action="/find"><input name="q" aria-label="Find"${rest(html)}></form><h1>`)
  const link = (after) => (html) => html.replace(/(<li id="batch-2"[^>]*>)([^<]*)(<form[^]*?<\/form>)/, after ? '$1$2$3<a href="/jelly">History</a>' : '$1<a href="/jelly">$2</a>$3')
  for (const [name, options, want] of [
    ['as written', {}, wayBack],
    ['redirect to the line', { to: (n) => `/#batch-${n}` }, wayBack],
    ['FAULT redirect to the section', { to: () => '/#shelf', edit: (h) => h.replace('<h2>Batches', '<h2 id="shelf">Batches') }, another],
    ['FAULT autofocus on a search field', { edit: search(() => ' autofocus') }, another],
    ['the search field gives way in the page that answers', { edit: search((h) => (/<li[^>]* autofocus/.test(h) ? '' : ' autofocus')) }, wayBack],
    ['FAULT a link before the button', { edit: link(false) }, names[2]],
    ['a link after the button', { edit: link(true) }, wayBack],
  ]) await serve(async (home) => {
    await page.goto('about:blank'); await page.goto(home); await page.focus(jelly); await page.keyboard.press('Enter'); await page.waitForTimeout(400); await page.keyboard.press(tab)
    expect(`${name}: one Tab`, (await page.evaluate(() => document.activeElement.textContent.trim())).replace('Taken off: ', '').replace(/\. Kept.*/, ''), want)
  }, options)
})

const noNotice = (h) => h.replace(/  <div id="other"[^]*?<\/div>\n/, '')
await probe('a page with no notice', async ({ page, expect }) => {
  for (const [name, edit, want] of [
    ['as written', noNotice, ['Half a note', 'Write a note (a draft is waiting)', 0]],
    ['CONTROL a script that counts on the notice', (h) => noNotice(h).replaceAll('other?.', 'other.'), ['', 'Write a note', 1]],
  ]) await serve(async (home, server) => {
    await page.goto(home); await page.evaluate(() => localStorage.clear()); expect(`${name}: the notice is not there`, await page.locator('#other').count(), 0)
    await page.click('#write'); await page.fill('#words', 'Half a note'); await page.keyboard.press('Escape'); await page.goto('about:blank'); await page.goto(home)
    const found = [await page.inputValue('#words'), await page.textContent('#write')]
    await page.focus('#sugar'); await page.evaluate(() => { window.heard = 0; addEventListener('keydown', (e) => { if (e.repeat && !e.defaultPrevented) { heard++; e.preventDefault() } }) })
    await page.evaluate(() => sugar.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true, bubbles: true, cancelable: true })))
    expect(`${name}: the note after leaving, the button, repeated Enters let through`, [...found, await page.evaluate(() => heard)], want)
    await page.evaluate(() => localStorage.clear())
  }, { edit })
})

// The figure changed again while she was choosing: the server compares `seen` with what it holds, and sends the form back.
await probe('a save that is refused', async ({ page, expect, engine }) => {
  const held = '700 g'
  const refuse = (url, sent) => url === '/batches' && sent.get('seen') !== held && ((h) => h
    .replace('<title>', '<title>Not saved: ').replaceAll('650 g', held).replace('value="600 g"', `value="${sent.get('sugar')}"`).replace('role="alert" tabindex="-1"', 'role="alert" tabindex="-1" autofocus'))
  for (const n of [0, 5]) await serve(async (home, server) => {
    await page.goto('about:blank'); await page.goto(home); await page.fill('#sugar', '610 g'); await page.focus('#next button:not([type])'); await hold(page, 'Enter', n)
    expect(`Save, ${n} repeats: posts, title, focus, her figure, theirs`, [server.posts.length, await page.title(), await at(page), await page.inputValue('#sugar'), await page.textContent('#other p')], [1, 'Not saved: The quince ledger', 'other', '610 g', 'Changed elsewhere to 700 g.'])
    await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); expect('one Tab', await at(page), 'Take theirs, 700 g')
    await page.click('#next button:not([type])'); await page.waitForTimeout(400); expect('Save again, having seen it: accepted', [server.posts.at(-1), await page.title()], ['/batches seen=700+g&sugar=610+g', 'The quince ledger'])
  }, { refuse, delay: 0 })
})

// The whole page is a form already. HTML drops a form inside a form.
await probe('a form around the page', async ({ page, expect }) => {
  const around = (h) => h.replace('<h1>', '<form action="/outer" method="post"><h1>').replace('<script type="module">', '</form><script type="module">')
  const tied = (h) => h.replace(/<form action="\/batches\/(\d)\/(\w+)" method="post">\s*<button>/g, '<button form="$2-$1">').replaceAll('</button></form></li>', '</button></li>')
    .replace('<h1>', '<form action="/outer" method="post"><h1>').replace('<h2>The next batch', '</form><form id="remove-1" action="/batches/1/remove" method="post"></form><form id="restore-2" action="/batches/2/restore" method="post"></form><h2>The next batch')
  for (const [name, edit, want] of [['CONTROL as written', around, '/outer'], ['tied by form', tied, '/batches/1/remove']]) await serve(async (home, server) => {
    await page.goto(home); await page.click('#batch-1 button'); await page.waitForTimeout(400)
    expect(`${name}: Take off posts to`, server.posts[0]?.split(' ')[0], want)
  }, { edit })
})

await probe('the question, with more in it', async ({ page, expect, engine }) => {
  const what = 'No copy is kept.</p>', list = `${what}<ul id="list" style="max-height:5em;overflow:auto">${'<li>Page</li>'.repeat(14)}</ul>`, link = 'No copy is kept. <a href="/export">Export it first</a>.</p>'
  const bare = (h) => h.replace('formmethod="dialog" autofocus', 'formmethod="dialog"')
  for (const [name, edit, want] of [
    ['a link', (h) => h.replace(what, link), 'Cancel'], ['a list that scrolls', (h) => h.replace(what, list), 'Cancel'],
    ['FAULT no autofocus, a link', (h) => bare(h).replace(what, link), 'Export it first'], ['FAULT no autofocus, a list', (h) => bare(h).replace(what, list), engine === 'chromium' ? 'list' : 'Cancel'],
  ]) await serve(async (home, server) => {
    await page.goto(home); await page.focus('button[commandfor=delete]'); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
    expect(`${name}: focus`, await at(page), want)
    if (want !== 'Cancel') return
    await page.goto(home); await page.focus('button[commandfor=delete]'); await hold(page, 'Enter', 5); expect(`${name}: held Enter`, [new URL(page.url()).pathname, server.posts], ['/', []])
  }, { edit })
})

await probe('the note, twice', async ({ page, expect }) => {
  const write = async (p, words) => { await p.click('#write'); await p.fill('#words', words) }
  const send = async (p) => { await p.click('#note button:not([type])'); await p.waitForTimeout(400) }
  const again = async (p, home) => { await p.goto('about:blank'); await p.goto(home); return p.inputValue('#words') }
  const long = 'Two lines,\nwith <b> & "marks" '
  for (const [name, edit, want] of [['as written', (h) => h, 'Half a long note'], ['CONTROL without pagehide', (h) => h.replace("addEventListener('pagehide'", "void ('pagehide'"), '']]) await serve(async (home) => {
    const other = await page.context().newPage()
    await page.goto(home); await page.evaluate(() => localStorage.clear()); await other.goto(home); await write(page, 'Half a long note'); await write(other, 'Buy lids'); await send(other)
    expect('the second tab saved: its draft is gone', await other.inputValue('#words'), '')
    expect(`${name}: the first tab's own words after a reload`, await again(page, home), want)
    await other.close(); if (!want) return await page.evaluate(() => localStorage.clear()); await page.goto('about:blank'); await page.goto(home); await write(page, long); await send(page)
    expect('two lines and marks, saved: the draft is gone', await again(page, home), '')
  }, { edit })
  await serve(async (home) => {
    await page.goto(home); await write(page, long); await send(page)
    expect('the server altered the words: hers stay', await again(page, home), long)
  }, { note: (words) => words.trim() })
  // The page that says "saved" is opened again, over a later draft.
  await serve(async (home) => {
    await page.goto(home); await page.evaluate(() => localStorage.clear()); await page.goto('about:blank'); await page.goto(home)
    await write(page, 'A later one'); expect('an old "saved" does not delete a later draft', await again(page, home), 'A later one')
  }, { edit: (h) => h.replace('<h2>Notes</h2>', '<h2>Notes</h2><blockquote id="saved">An old one</blockquote>') })
})

await probe('closing must ask', async ({ page, blank, see, expect }) => {
  const press = async (k) => { await page.keyboard.press(k); await page.waitForTimeout(60) }
  const state = () => page.evaluate(() => [!!document.getElementById('key')?.open, document.getElementById('leave').open, document.activeElement.textContent])
  await blank(asking, { css: false }); expect('modal, focus on Close', [await page.evaluate(() => document.getElementById('key').matches(':modal')), ...await state()], [true, true, false, 'Close'])
  for (let i = 0; i < 4; i++) await press('Escape'); expect('four Escapes do nothing', await state(), [true, false, 'Close'])
  await press('Enter'); expect('Close asks, focus on Go back', await state(), [true, true, 'Go back'])
  await press('Escape'); expect('Escape goes back', await state(), [true, false, 'Close'])
  await press('Enter'); await press('Enter'); expect('Enter twice goes back', await state(), [true, false, 'Close'])
  for (const n of [1, 2, 5]) { await hold(page, 'Enter', n); see(`held Enter, ${n} repeats`, await state()); expect('the key is still there', (await state())[0], true); if ((await state())[1]) await press('Escape') }
  await press('Enter'); await page.click('[value=leave]'); await page.waitForTimeout(100)
  expect('Close for good: the key has left the page, focus on the line', [await state(), await page.locator('code').count(), await page.evaluate(() => document.elementFromPoint(20, 20)?.localName !== 'dialog')], [[false, false, 'Key made on 26 December.'], 0, true])
  await blank(asking.replace(' closedby="none"', ''), { css: false }); for (let i = 0; i < 6; i++) await press('Escape')
  expect('CONTROL without closedby, six Escapes close it', (await state()).slice(0, 2), [false, false])
})
await probe('closing must ask, scripts off', async ({ page, blank, expect }) => {
  await blank(asking, { css: false }); expect('the key is shown', await page.isVisible('code'), true)
  await page.click('[command="request-close"]'); expect('Close closes, and nothing asks', [await page.isVisible('code'), await page.isVisible('#leave')], [false, false])
}, { javaScriptEnabled: false })

// Asked again after an Escape, is the focus still on the safe button?
await probe('a question asked again', async ({ page, blank, expect, engine }) => {
  const [question] = whole.match(/<button type="button" commandfor="delete"[^]*?<\/dialog>/g)
  for (const [name, html, opener, want] of [
    ['on the page', question, '[commandfor=delete]', 'Cancel'],
    ['on the page, no autofocus', question.replace(' autofocus', ''), '[commandfor=delete]', 'Cancel'],
    ['over a dialog', asking, '[command="request-close"]', 'Go back'],
    ['CONTROL over a dialog, no autofocus', asking.replace('<button autofocus>', '<button>'), '[command="request-close"]', engine === 'webkit' ? 'the question itself, at least once' : 'Go back'],
  ]) {
    await blank(html, { css: false }); await page.focus(opener); const seen = new Set()
    for (let i = 0; i < 4; i++) { await page.keyboard.press('Enter'); await page.waitForTimeout(80); seen.add(await page.evaluate(() => document.activeElement.localName === 'dialog' ? 'the question itself, at least once' : document.activeElement.textContent)); await page.keyboard.press('Escape'); await page.waitForTimeout(80) }
    if (name.startsWith('CONTROL')) expect(name, seen.has(want), true); else expect(name, [...seen], [want])
  }
})

// Why the recipe leaves Reset out: the short way back, and three ways it fails.
await probe('CONTROL a copied reset', async ({ page, blank, see, expect }) => {
  for (const [name, steps, want] of [
    ['one press', async () => { await page.click('[type=reset]') }, ['x', 'y']],
    ['two presses', async () => { await page.click('[type=reset]'); await page.click('[type=reset]') }, ['old', 'old']],
    ['a chosen file', async () => { await page.setInputFiles('#f', { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('x') }); await page.click('[type=reset]') }, ['x', 'old']],
    ['a field exchanged since', async () => { await page.click('[type=reset]'); await page.evaluate(() => { const fresh = t.cloneNode(true); fresh.value = 'theirs'; t.replaceWith(fresh) }) }, ['theirs', 'y']],
  ]) {
    await blank(`<form><input id="t" value="old"><input type="file" id="f"><input id="a" value="old"><button type="reset">Reset</button><button type="button" id="back">Put back</button></form><script>let kept = []
      const form = document.forms[0]
      form.addEventListener('reset', () => { kept = [...form.querySelectorAll('input')].map((c) => [c, c.value]) })
      back.addEventListener('click', () => { for (const [c, value] of kept) c.value = value })</script>`, { css: false })
    await page.fill('#t', 'x'); await page.fill('#a', 'y'); await steps(); await page.click('#back')
    expect(name, await page.evaluate(() => [t.value, a.value]), want)
  }
})
