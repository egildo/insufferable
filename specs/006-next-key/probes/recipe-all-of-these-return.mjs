// When does the header's box stop telling the truth, and what does a browser bring back on Back, Reload and Reset?
// Serves its own pages, so that headers, names, the form and the way out can be varied. Kit as built, beside a
// plain script that recounts on `change` only.
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const dist = new URL('../../../dist', import.meta.url)

const rows = (p, list = [1, 2, 3, 4]) => list.map((n) => `<tr id="r${n}"><td><input type="checkbox" id="b${n}" ${p.has('nonames') ? '' : `name="order" value="${n}"`} ${p.has('checked') ? 'checked' : ''} aria-label="Select ${n}"></td><td>${n < 3 ? 'open' : 'paid'}</td></tr>`).join('')

const script = (p) => `
const boxes = () => [...document.querySelectorAll('tbody input')]
const word = () => all.indeterminate ? 'mixed' : all.checked ? 'ticked' : 'clear'
window.truth = () => { const on = boxes().filter((b) => !b.disabled), n = on.filter((b) => b.checked).length; return n === 0 ? 'clear' : n === on.length ? 'ticked' : 'mixed' }
const ids = (test) => boxes().filter(test).map((b) => b.id.slice(1)).join('')
window.state = () => ({ ticked: ids((b) => b.checked), disabled: ids((b) => b.disabled), hidden: [...document.querySelectorAll('tbody tr[hidden]')].map((r) => r.id.slice(1)).join(''), header: word(), q: window.q?.value, note: window.note?.value })
window.sent = () => window.f ? new FormData(f).getAll('order').join('') : ''
window.moments = {}
const mark = (name) => { moments[name] = state() }
const filter = () => { for (const r of document.querySelectorAll('tbody tr')) { const out = !r.textContent.includes(q.value); r.hidden = out; r.querySelector('input').disabled = out } }
q.addEventListener('input', filter)
${p.has('plain') ? `document.addEventListener('change', (e) => { if (e.target === all) for (const b of boxes()) { if (!b.disabled) b.checked = all.checked }; const t = truth(); all.checked = t === 'ticked'; all.indeterminate = t === 'mixed' })` : ''}
const again = () => { filter(); boxes()[0]?.dispatchEvent(new Event('change', { bubbles: true })) }
mark('end of body')
addEventListener('DOMContentLoaded', () => mark('DOMContentLoaded'))
addEventListener('load', () => mark('load'))
addEventListener('pageshow', () => { mark('pageshow'); ${p.has('repair') ? 'again(); mark("repaired")' : ''}; setTimeout(() => mark('task after pageshow')) })
window.f?.addEventListener('reset', () => { mark('reset listener'); queueMicrotask(() => mark('microtask')); setTimeout(() => { mark('task after reset'); ${p.has('repair') ? 'again(); mark("repaired")' : ''} }) })
`

const html = (p) => {
  const [open, close] = p.has('noform') ? ['<div>', '</div>'] : [`<form id="f" ${p.has('off') ? 'autocomplete="off"' : ''}>`, '</form>']
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>orders</title><link rel="stylesheet" href="/dist/insufferable.css">
${open}<input id="q" name="q" aria-label="Filter"><input id="note" name="note" aria-label="Note">
<insufferable-table><table aria-label="Orders"><thead><tr><th><input type="checkbox" id="all" aria-label="Select all"></th><th>State</th></tr></thead><tbody>${rows(p)}</tbody></table></insufferable-table>
<button type="reset" id="reset">Reset</button>${close}<a id="go" href="/away">away</a>
${p.has('plain') ? '' : '<script type="module" src="/dist/components/table.js"></script>'}<script>${script(p)}</script>`
}

const server = createServer((request, response) => {
  const url = new URL(request.url, 'http://x')
  if (url.pathname === '/page') return response.writeHead(200, { 'content-type': 'text/html', ...(url.searchParams.has('nostore') ? { 'cache-control': 'no-store' } : {}) }).end(html(url.searchParams))
  if (url.pathname === '/away') return response.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><title>away</title>Away')
  if (/^\/dist\/[\w./-]+$/.test(url.pathname)) return response.writeHead(200, { 'content-type': url.pathname.endsWith('.js') ? 'text/javascript' : 'text/css' }).end(readFileSync(new URL(`.${url.pathname.slice(5)}`, `${dist}/`)))
  response.writeHead(404).end()
})
await new Promise((done) => server.listen(0, '127.0.0.1', done))
server.unref()
const site = `http://127.0.0.1:${server.address().port}`

const say = (s) => s ? `ticked=${s.ticked} disabled=${s.disabled} hidden=${s.hidden} header=${s.header} q=${JSON.stringify(s.q)} note=${JSON.stringify(s.note)}` : 'no such moment'

await probe('return', async ({ page, engine, see, expect }) => {
  const fresh = async (flags = '') => {
    await page.goto('about:blank')
    await page.goto(`${site}/page?${flags}&n=${Math.random().toString(36).slice(2)}`)
    await page.waitForFunction((plain) => window.state && (plain || customElements.get('insufferable-table')), flags.includes('plain'))
  }
  const leave = async (how) => {
    await page.evaluate(() => { window.kept = true })
    if (how === 'reload') await page.reload()
    else {
      if (how === 'link') { await page.click('#go'); await page.waitForURL('**/away') }
      else await page.goto(how === 'goto' ? `${site}/away` : 'about:blank')
      await page.goBack()
    }
    await page.waitForFunction(() => window.moments?.['task after pageshow'])
  }
  const choose = async () => { await page.click('#b1'); await page.click('#b3'); await page.fill('#note', 'x'); await page.fill('#q', 'open') }
  const state = () => page.evaluate(() => state())

  console.log(' -- what comes back: ticks of 1 and 3, then a filter "open" that hides and disables 3 and 4')
  const back = {}
  for (const flags of ['', 'nostore', 'nonames', 'noform', 'nostore&nonames']) {
    for (const how of ['link', 'goto', 'blank', 'reload']) {
      await fresh(flags); await choose(); await leave(how); await page.waitForTimeout(300)
      const s = await state()
      back[`${flags || 'plain headers, named, in a form'} · ${how}`] = s
      see(`${flags || 'no cache headers, named'} · ${how}`, `${say(s)} sent=${await page.evaluate(() => sent())} kept=${await page.evaluate(() => window.kept === true)}`)
    }
  }
  // Playwright's request routing, which a probe that alters a module uses, changes what the browser caches.
  await page.route('**/*', (route) => route.continue())
  for (const how of ['link', 'reload']) {
    await fresh(); await choose(); await leave(how); await page.waitForTimeout(300)
    see(`requests routed by the harness · ${how}`, say(await state()))
  }
  await page.unroute('**/*')
  const first = back['plain headers, named, in a form · link']
  expect('a link and Back, no cache headers: the ticks and the filter text', [first.ticked, first.q], { chromium: ['13', 'open'], firefox: ['13', 'open'], webkit: ['13', 'open'] }[engine])
  expect('the disabled boxes and hidden rows after Back', [first.disabled, first.hidden], ['', ''])

  console.log(' -- when the restored values are there (link, Back)')
  for (const flags of ['', 'plain']) {
    await fresh(flags); await choose(); await leave('link'); await page.waitForTimeout(300)
    const m = await page.evaluate(() => moments)
    for (const name of ['end of body', 'DOMContentLoaded', 'load', 'pageshow', 'task after pageshow']) see(`${flags || 'kit'} at ${name}`, say(m[name]))
    see(`${flags || 'kit'} 300 ms on`, say(await state()))
  }

  console.log(' -- autocomplete=off')
  await fresh('off'); await choose(); await leave('link'); await page.waitForTimeout(300)
  const off = await state()
  see('after Back', say(off))
  expect('autocomplete=off loses ticks, filter text and note', [off.ticked, off.q, off.note], ['', '', ''])

  console.log(' -- repair: on pageshow run the filter again and count again')
  for (const how of ['link', 'reload']) for (const flags of ['repair', 'repair&plain']) {
    await fresh(flags); await choose(); await leave(how); await page.waitForTimeout(300)
    const s = await state()
    see(`${flags} · ${how}`, `${say(s)} sent=${await page.evaluate(() => sent())}`)
    expect(`${flags} · ${how}: header is the truth`, s.header, await page.evaluate(() => truth()))
    expect(`${flags} · ${how}: filter and disabled agree`, s.disabled, s.q === 'open' ? '34' : '')
  }

  console.log(' -- reset by button, after ticks of 1 and 3 and the filter')
  for (const flags of ['', 'repair']) {
    await fresh(flags); await choose(); await page.click('#reset'); await page.waitForTimeout(300)
    const m = await page.evaluate(() => moments)
    for (const name of ['reset listener', 'microtask', 'task after reset', 'repaired']) if (m[name]) see(`${flags || 'as shipped'} at ${name}`, say(m[name]))
    const s = await state()
    see(`${flags || 'as shipped'} 300 ms on`, `${say(s)} truth=${await page.evaluate(() => truth())}`)
    if (flags) expect('repaired reset: header, disabled', [s.header, s.disabled], ['clear', ''])
    else expect('as shipped after Reset: header, truth, disabled', [s.header, await page.evaluate(() => truth()), s.disabled], ['clear', 'clear', '34']) // the element counts again; the boxes the filter disabled are the page's
  }

  console.log(' -- header against the real boxes: header/truth at once, after 300 ms, after the next tick')
  const at = () => page.evaluate(() => `${all.indeterminate ? 'mixed' : all.checked ? 'ticked' : 'clear'}/${truth()}`)
  const changes = {
    'row added, all ticked': ['', () => page.click('#all'), () => page.evaluate(() => document.querySelector('tbody').insertAdjacentHTML('beforeend', '<tr id="r5"><td><input type="checkbox" id="b5" aria-label="Select 5"></td><td>open</td></tr>'))],
    'only ticked row removed': ['', () => page.click('#b1'), () => page.evaluate(() => r1.remove())],
    'only unticked row removed': ['', async () => { await page.click('#all'); await page.click('#b4') }, () => page.evaluate(() => r4.remove())],
    'rows replaced by new markup': ['', () => page.click('#all'), () => page.evaluate(() => { const b = document.querySelector('tbody'); b.innerHTML = b.innerHTML })],
    'checked set by script': ['', null, () => page.evaluate(() => { b1.checked = true })],
    'Reset, unticked in markup': ['', async () => { await page.click('#b1'); await page.click('#b3') }, () => page.click('#reset')],
    'Reset, ticked in markup': ['checked', () => page.click('#b1'), () => page.click('#reset')],
    'Reload': ['', async () => { await page.click('#b1'); await page.click('#b3') }, () => leave('reload')],
    'link and Back': ['', async () => { await page.click('#b1'); await page.click('#b3') }, () => leave('link')],
    'fresh load, ticked in markup': ['checked', null, async () => {}],
  }
  const got = {}
  for (const [name, [flags, before, change]] of Object.entries(changes)) for (const who of ['kit', 'plain']) {
    await fresh([flags, who === 'plain' ? 'plain' : ''].filter(Boolean).join('&'))
    if (before) await before()
    await change()
    const once = await at()
    await page.waitForTimeout(300)
    const later = await at()
    await page.click('#b2')
    const next = await at()
    got[`${name} · ${who}`] = later
    see(`${name} · ${who}`, `${once}, ${later}, ${next}`)
  }
  expect('plain script after a row is added', got['row added, all ticked · plain'], 'ticked/mixed')
  expect('kit after a row is added', got['row added, all ticked · kit'], 'mixed/mixed')
  expect('kit after checked is set by script', got['checked set by script · kit'], 'clear/mixed')
  expect('kit after Reset of ticked markup', got['Reset, ticked in markup · kit'], 'ticked/ticked')
  expect('kit after Reset of unticked markup', got['Reset, unticked in markup · kit'], 'clear/clear')
  expect('kit after a link and Back', got['link and Back · kit'], 'mixed/mixed')
})
