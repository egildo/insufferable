// One press, and what the wire carries. A Node server of its own logs every arrival (method, body, connection, place on
// that connection, time) and counts the work done apart from the arrivals. A new server, so a new origin and an empty
// connection pool, for every case. Plain HTTP/1.1 on 127.0.0.1, engines under Playwright: not installed browsers, not a network.
// `ONLY=drop,stop,key,reload` and `ENGINE=chromium` run a part; `LOG=1` prints every arrival.
import { createServer } from 'node:http'
import { probe } from './browser.mjs'

const only = process.env.ONLY?.split(',')
const run = (name) => !only || only.includes(name)

// drop: how the first `times` arrivals are failed. '' answers. work: ms between arrival and the save. key: 'none' | 'replay' | 'check'
// held: a repeat of a key still being worked on gets the first answer ('wait') or a refusal ('409').
async function serve({ drop = '', times = Infinity, work = 0, close = false, preconnect = false, key = 'none', held = 'wait', redirect = false, cache = '' } = {}) {
  const log = [], done = [], keys = new Map(), t0 = Date.now()
  let pages = 0, posts = 0
  const server = createServer((request, response) => {
    const socket = request.socket
    socket.nth = (socket.nth ?? 0) + 1
    const url = new URL(request.url, 'http://x')
    let body = ''
    request.on('data', (chunk) => { body += chunk })
    request.on('end', () => {
      const send = (status, html, more = {}) => {
        if (response.destroyed || response.headersSent) return
        response.writeHead(status, { 'content-type': 'text/html', ...(cache && { 'cache-control': cache }), ...(close && { connection: 'close' }), ...more }).end(html)
      }
      const head = `<!doctype html><title>t</title><link rel="icon" href="data:,">${preconnect ? '<link rel="preconnect" href="/">' : ''}`
      if (url.pathname === '/' || url.pathname === '/saved') {
        const id = `page-${++pages}`
        return send(200, `${head}<form method="${url.searchParams.get('m') ?? 'post'}" action="/save">${key === 'none' ? '' : `<input type="hidden" name="key" value="${id}">`}<input name="note" value="first"><button>Save</button></form>`)
      }
      const data = request.method === 'GET' ? url.search.slice(1) : body
      const fields = new URLSearchParams(data)
      const entry = { method: request.method, note: fields.get('note'), key: request.headers['idempotency-key'] ?? fields.get('key'), port: socket.remotePort, nth: socket.nth, age: Date.now() - socket.born, at: Date.now() - t0 }
      log.push(entry)
      response.on('close', () => { if (!response.writableFinished) entry.closed = Date.now() - t0 })
      const fail = ++posts <= times ? drop : ''
      const answer = (status, note) => {
        entry.status = status
        if (redirect && status === 200) return send(303, '', { location: '/saved' })
        send(status, `${head}<p id="answer">${status === 200 ? `saved ${note}` : status === 409 ? 'still working' : 'key already used'}</p>`)
      }
      const save = (then) => setTimeout(() => { done.push({ note: fields.get('note'), at: Date.now() - t0 }); then() }, work)
      // the failure belongs to the connection, the save to the server: a lost connection does not stop the save
      if (fail === 'now') socket.destroy()
      const respond = (status, note) => {
        if (fail === 'after') return socket.destroy()
        if (fail === 'reset') return socket.resetAndDestroy()
        if (fail === 'headers') { response.writeHead(200, { 'content-type': 'text/html', 'content-length': 100 }); response.flushHeaders(); return setTimeout(() => socket.destroy(), 50) }
        if (fail === '408') { response.writeHead(408, { connection: 'close' }); return response.end() }
        if (fail === 'never') return
        answer(status, note)
      }
      if (key === 'none' || !entry.key) return save(() => respond(200, fields.get('note')))
      const first = keys.get(entry.key)
      if (!first) {
        const record = { data, waiting: [], finished: false }
        keys.set(entry.key, record)
        return save(() => { record.finished = true; record.note = fields.get('note'); respond(200, record.note); record.waiting.forEach((give) => give()) })
      }
      const again = () => respond(200, first.note)
      if (key === 'check' && first.data !== data) return respond(422)
      if (first.finished) return again()
      if (held === '409') return respond(409)
      first.waiting.push(again)
    })
  })
  server.on('connection', (socket) => { socket.born = Date.now() })
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  return { log, done, at: `http://127.0.0.1:${server.address().port}`, stop: () => { server.closeAllConnections(); server.close() } }
}

// `SERVE=1 node ...` is for a person with an installed browser: it drops every post after saving and counts the arrivals.
if (process.env.SERVE) {
  const s = await serve({ drop: 'after' })
  console.log(`${s.at}/`)
  let seen = 0
  setInterval(() => { if (s.log.length !== seen) console.log(`arrivals: ${seen = s.log.length}, saves: ${s.done.length}`) }, 1000)
  await new Promise(() => {})
}

await probe('did it take: the wire', async ({ page: first, engine, see, expect }) => {
  const context = first.context()
  const wait = (ms) => first.waitForTimeout(ms)
  const show = (s) => { if (process.env.LOG) for (const e of s.log) console.log('     ', JSON.stringify(e)) }
  const shown = (page) => page.evaluate(() => document.querySelector('#answer')?.textContent ?? (document.querySelector('form') ? 'the form, unchanged' : document.body?.innerText.slice(0, 40) || 'blank page')).catch(() => 'the browser error page')
  const open = async (options, query = '') => {
    const s = await serve(options), page = await context.newPage()
    await page.goto(`${s.at}/${query}`)
    return { s, page, end: async () => { show(s); await page.close(); s.stop() } }
  }
  const post = (page, { method = 'POST', key, note = 'first', abort } = {}) => page.evaluate(async ([method, key, note, abort]) => {
    const controller = new AbortController()
    const signal = abort?.how === 'timeout' ? AbortSignal.timeout(abort.ms) : controller.signal
    const body = `note=${note}`
    const going = fetch(method === 'GET' ? `/save?${body}` : '/save', { method, signal, body: method === 'GET' ? undefined : new URLSearchParams(body), headers: key ? { 'Idempotency-Key': key } : {} })
    if (abort?.how === 'controller') { if (abort.ms === null) controller.abort(); else setTimeout(() => controller.abort(), abort.ms) }
    try { const r = await going; return `${r.status} ${(await r.text()).match(/id="answer">([^<]*)/)?.[1] ?? '(no body)'}` } catch (e) { return `rejected ${e.name}${signal.reason ? `, reason ${signal.reason.name}` : ''}` }
  }, [method, key, note, abort])
  const counts = (s) => ({ arrivals: s.log.length, work: s.done.length, connections: new Set(s.log.map((e) => e.port)).size, placeOnConnection: s.log.map((e) => e.nth).join(','), connectionAgeMs: s.log.map((e) => e.age).join(','), msAfterFirst: s.log.map((e) => e.at - s.log[0].at).join(',') })
  const tried = {}

  // One press, one failure of the connection.
  const press = async (name, options, how, query = '', settle = 3000) => {
    const { s, page, end } = await open(options, query)
    if (options.preconnect) await wait(2000)
    let told
    if (how === 'form') { await page.click('button', { noWaitAfter: true }); await wait(settle); told = await shown(page) }
    else { told = await post(page, { method: how, key: options.fetchKey }); await wait(settle) }
    tried[name] = { ...counts(s), told }
    see(name, tried[name])
    await end()
  }

  if (run('drop')) {
    await press('control: answered form', {}, 'form', '', 500)
    await press('control: answered fetch', {}, 'POST', '', 500)
    expect('control: an answered post arrives once', [tried['control: answered form'].arrivals, tried['control: answered fetch'].arrivals], [1, 1])
    // the three connections: the page's own, none, and one opened ahead and left idle
    for (const [conn, options] of [['used', {}], ['fresh', { close: true }], ['opened ahead', { close: true, preconnect: true }]]) {
      await press(`${conn}: form POST`, { drop: 'after', ...options }, 'form')
      await press(`${conn}: fetch POST`, { drop: 'after', ...options }, 'POST')
      await press(`${conn}: form GET`, { drop: 'after', ...options }, 'form', '?m=get')
      await press(`${conn}: fetch GET`, { drop: 'after', ...options }, 'GET')
    }
    await press('headers then drop: form', { drop: 'headers' }, 'form')
    await press('headers then drop: fetch', { drop: 'headers' }, 'POST')
    await press('saved, 1 s, drop: form', { drop: 'after', work: 1000 }, 'form', '', 14000)
    await press('saved, 1 s, drop: fetch', { drop: 'after', work: 1000 }, 'POST', '', 14000)
    await press('408 on a used connection: form', { drop: '408' }, 'form')
    await press('408 on a used connection: fetch', { drop: '408' }, 'POST')
    for (const [conn, options] of [['used', {}], ['fresh', { close: true }]]) await press(`${conn}, reset instead of close: form POST`, { drop: 'reset', ...options }, 'form')
    await press('one drop only: form', { drop: 'after', times: 1 }, 'form')
    const sent = (...names) => names.map((name) => tried[name].arrivals)
    expect('one press, dropped: arrivals for a form POST on a used and on a fresh connection', sent('used: form POST', 'fresh: form POST'), { chromium: [2, 1], firefox: [10, 10], webkit: [1, 1] }[engine])
    expect('the same for fetch POST', sent('used: fetch POST', 'fresh: fetch POST'), { chromium: [2, 1], firefox: [10, 10], webkit: [1, 1] }[engine])
    expect('the same for form GET', sent('used: form GET', 'fresh: form GET'), { chromium: [2, 1], firefox: [10, 10], webkit: [4, 4] }[engine])
    expect('headers received, then dropped: sent once', sent('headers then drop: form', 'headers then drop: fetch'), [1, 1])
  }

  // Cancel, then try again. The save takes 1 s; the page gives up at 500 ms.
  if (run('stop')) {
    for (const [how, ms] of [['controller', null], ['controller', 0], ['controller', 500], ['timeout', 500]]) {
      const { s, page, end } = await open({ work: 1000 })
      const told = await post(page, { abort: { how, ms } })
      await wait(1500)
      const before = { told, arrivals: s.log.length, serverSawCloseAt: s.log[0]?.closed !== undefined, work: s.done.length }
      see(`abort by ${how} at ${ms ?? 'once'}`, before)
      if (ms === 500) {
        await post(page)
        expect(`abort by ${how}: the save happened, and trying again without a key saves twice`, [before.work, s.done.length], [1, 2])
      }
      await end()
    }
    const { s, page, end } = await open({ work: 1000 })
    await page.click('button', { noWaitAfter: true }); await wait(500)
    // Chromium holds a script until the pending page arrives, so there the stop goes by the protocol the browser's own tools use
    if (engine === 'chromium') await (await context.newCDPSession(page)).send('Page.stopLoading'); else await page.evaluate(() => window.stop())
    await wait(1500)
    see('plain form, window.stop() at 500 ms', { told: await shown(page), arrivals: s.log.length, serverSawClose: s.log[0]?.closed !== undefined, work: s.done.length })
    await page.click('button', { noWaitAfter: true }); await wait(2000)
    expect('stop, then press again: two saves', s.done.length, 2)
    await end()
  }

  if (run('key')) {
    for (const [name, options, how, query] of [
      ['key, dropped form', { drop: 'after' }, 'form'],
      ['key, dropped once, form', { drop: 'after', times: 1 }, 'form'],
      ['key, dropped once, fetch', { drop: 'after', times: 1, fetchKey: 'k1' }, 'POST'],
      ['key, lost at once and repeat waits', { drop: 'now', times: 1, work: 1000, held: 'wait' }, 'form'],
      ['key, lost at once and repeat refused 409', { drop: 'now', times: 1, work: 1000, held: '409' }, 'form'],
    ]) {
      await press(name, { key: 'check', ...options }, how, query, 4000)
      expect(`${name}: one save`, tried[name].work, 1)
    }

    // Two presses while the first is being worked on, then abort and retry with the same key.
    for (const held of ['wait', '409']) {
      const { s, page, end } = await open({ key: 'check', work: 1000, held })
      const gaveUp = await post(page, { key: 'k', abort: { how: 'timeout', ms: 500 } })
      const again = await post(page, { key: 'k' })
      await wait(1500)
      const later = await post(page, { key: 'k' })
      see(`key, abort then retry, held=${held}`, { gaveUp, again, later, work: s.done.length })
      expect(`held=${held}: one save`, s.done.length, 1)
      await end()
    }

    // The same key, a corrected note.
    for (const key of ['replay', 'check']) {
      const { s, page, end } = await open({ key })
      const one = await post(page, { key: 'k', note: 'first' })
      const two = await post(page, { key: 'k', note: 'corrected' })
      see(`same key, corrected note, server ${key === 'replay' ? 'replays' : 'compares'}`, [one, two, s.done.map((d) => d.note)])
      expect(`same key, corrected note, ${key}: the correction is not saved`, s.done.map((d) => d.note), ['first'])
      await end()
    }

    // Save, Back, correct, save: which key does the plain form send?
    for (const [cache, redirect] of [['', false], ['', true], ['no-store', false], ['no-store', true]]) {
      const { s, page, end } = await open({ key: 'check', cache, redirect })
      await page.click('button'); await wait(700)
      await page.goBack(); await wait(700)
      const inField = await page.inputValue('[name=note]')
      await page.fill('[name=note]', 'corrected')
      await page.click('button'); await wait(700)
      expect(`Back with ${cache || 'no cache header'}${redirect ? ', 303' : ''}: what was saved`, s.done.map((d) => d.note), cache || engine === 'webkit' ? ['first', 'corrected'] : ['first'])
      see(`Back, correct, save (${cache || 'no cache header'}, ${redirect ? '303' : 'page'})`, { fieldAfterBack: inField, keys: s.log.map((e) => e.key), statuses: s.log.map((e) => e.status), saved: s.done.map((d) => d.note), told: await shown(page) })
      await end()
    }
  }

  // Reload after a post that succeeded.
  if (run('reload')) {
    for (const redirect of [false, true]) {
      const { s, page, end } = await open({ redirect })
      page.on('dialog', (d) => { see('dialog', d.type()); d.accept() })
      await page.click('button'); await wait(700)
      const failed = await page.reload({ timeout: 8000 }).then(() => '', (e) => e.message.split('\n')[0])
      await wait(700)
      expect(`reload after ${redirect ? '303' : 'a page'}: posts`, s.log.length, redirect ? 1 : 2)
      see(`reload after ${redirect ? '303' : 'a page'}`, { posts: s.log.length, work: s.done.length, ...(failed && { failed }) })
      await end()
    }
  }
}, process.env.ENGINE ? { engines: [process.env.ENGINE] } : {})
