// A second press, eight ways of stopping it, on a form that navigates and one sent by fetch. Requests are counted where they arrive.
// Run all: node recipe-did-it-take-second-press.mjs   Parts: CASES=press,refusal,back,look   SHOTS=<folder> saves the look.
import { createServer } from 'node:http'
import { probe } from './browser.mjs'

const want = (process.env.CASES ?? 'press,refusal,back,look').split(',')
let arrived = [], focused = [], first = 800
const modes = ['a', 'b', 'c', 'd', 'e', 'e-all', 'f-timeout', 'f-formdata', 'g', 'h']

// One script for every candidate. kind: nav | fetch. on: the event the state is set in. order: read the form before or after the state is set.
const app = ({ mode, kind, on = 'submit', order = 'read-first', repair = false }) => `
const f = document.forms[0], box = f.querySelector('fieldset'), all = [...f.querySelectorAll('button')]
const mode = '${mode}', kind = '${kind}'
window.busy = false; window.submits = 0; let target
const set = (b) => {
  target = b
  if ('bcd'.includes(mode)) busy = true
  if (mode === 'c' || mode === 'd') b.setAttribute('aria-busy', 'true')
  if (mode === 'd') b.setAttribute('aria-disabled', 'true')
  if (mode === 'e') b.disabled = true
  if (mode === 'e-all') all.forEach((x) => x.disabled = true)
  if (mode === 'f-timeout') setTimeout(() => b.disabled = true, 0)
  if (mode === 'g') box.disabled = true
  if (mode === 'h') f.inert = true
}
const clear = () => { busy = false; f.inert = false; box.disabled = false; all.forEach((x) => { x.disabled = false; x.removeAttribute('aria-busy'); x.removeAttribute('aria-disabled') }) }
if (mode === 'f-formdata') f.addEventListener('formdata', () => { if (target) target.disabled = true })
if ('${on}' === 'click') all.forEach((b) => b.addEventListener('click', (e) => { if (busy) return e.preventDefault(); set(b) }))
f.addEventListener('submit', (e) => {
  submits++
  if (busy && '${on}' === 'submit') return e.preventDefault()
  const b = e.submitter
  target = b
  if (kind === 'nav') {
    if ('${on}' === 'submit') set(b)
    // Playwright cannot read a page while its navigation is pending, so the page reports its own focus.
    setTimeout(() => navigator.sendBeacon('/log', document.activeElement?.id || 'body'), 300); return
  }
  e.preventDefault()
  if ('${order}' === 'set-first') set(b)
  const body = new URLSearchParams(mode === 'f-formdata' || '${order}' === 'set-first' ? new FormData(f, b) : new FormData(f, b))
  if ('${order}' === 'read-first' && '${on}' === 'submit') set(b)
  fetch('/go', { method: 'POST', body, headers: { 'x-fetch': '1' } }).then((r) => r.text()).then((t) => { document.querySelector('#out').textContent = t }).finally(clear)
})
addEventListener('pageshow', (e) => { sessionStorage.shows = (sessionStorage.shows || '') + e.persisted + ' '; ${repair ? 'if (e.persisted) clear()' : ''} })
`
const html = (q) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>form</title>
<form method="post" action="/go"><fieldset><label>Variety <input id="field" name="variety" value="${q.empty ? '' : 'quince'}"${q.empty ? ' required' : ''}></label>
<button id="print" name="do" value="print">Print these</button> <button id="discard" name="do" value="discard">Discard these</button></fieldset>
<input id="next" aria-label="Next"></form><p id="out"></p><script>${app(q)}</script>`

const server = createServer((request, response) => {
  const url = new URL(request.url, 'http://x')
  if (url.pathname === '/form') return response.writeHead(200, { 'content-type': 'text/html' }).end(html(Object.fromEntries(url.searchParams)))
  if (url.pathname === '/log') { let t = ''; request.on('data', (c) => { t += c }); return request.on('end', () => { focused.push(t); response.writeHead(204).end() }) }
  if (url.pathname !== '/go') return response.writeHead(404).end()
  let body = ''
  request.on('data', (c) => { body += c })
  request.on('end', () => {
    const v = new URLSearchParams(body)
    arrived.push(`${v.get('do') ?? '-'}:${v.get('variety') ?? '-'}`)
    const text = `answer to #${arrived.length} ${v.get('do') ?? '(no do)'}`
    // The first request is the slow one, so that its answer would be the late one.
    setTimeout(() => response.writeHead(200, { 'content-type': 'text/html' }).end(request.headers['x-fetch'] ? text : `<!doctype html><title>answer</title><p id="out">${text}</p>`), arrived.length === 1 ? first : 350)
  })
})
await new Promise((done) => server.listen(0, '127.0.0.1', done))
const at = `http://127.0.0.1:${server.address().port}`

await probe('did it take: second press', async ({ page, engine, see, expect, blank }) => {
  const sleep = (ms) => page.waitForTimeout(ms)
  const open = async (q) => { arrived = []; focused = []; await page.goto(`${at}/form?${new URLSearchParams(q)}`) }
  const race = (p) => Promise.race([p.catch((e) => `threw ${e.message.split('\n')[0]}`), sleep(2000).then(() => 'no reply')])
  const run = (fn) => race(page.evaluate(fn))
  const focus = () => run(() => document.activeElement?.id || document.activeElement?.tagName.toLowerCase())
  const centre = async (id) => { const b = await page.locator(`#${id}`).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  const tree = async (id) => {
    if (!cdp) return undefined
    return race((async () => {
      const { result } = await cdp.send('Runtime.evaluate', { expression: `document.getElementById('${id}')` })
      const { nodes: [n] } = await cdp.send('Accessibility.getPartialAXTree', { objectId: result.objectId, fetchRelatives: false })
      return n.ignored ? 'ignored' : [n.role?.value, n.name?.value, ...(n.properties ?? []).filter((p) => /busy|disabled|focused|focusable/.test(p.name)).map((p) => `${p.name}=${p.value.value}`)].join(' ')
    })())
  }
  const gestures = {
    'double click': async (at1) => { await page.mouse.click(...at1.print); await sleep(100); await page.mouse.down({ clickCount: 2 }); await page.mouse.up({ clickCount: 2 }) },
    'Enter twice in field': async () => { await page.focus('#field'); await page.keyboard.press('Enter'); await sleep(100); await page.keyboard.press('Enter') },
    'click then Space': async (at1) => { await page.mouse.click(...at1.print); await sleep(100); await page.keyboard.press('Space') },
    'Print then Discard': async (at1) => { await page.mouse.click(...at1.print); await sleep(100); await page.mouse.click(...at1.discard) },
    'Discard then Print': async (at1) => { await page.mouse.click(...at1.discard); await sleep(100); await page.mouse.click(...at1.print) },
    'Discard then Enter in field': async (at1) => { await page.mouse.click(...at1.discard); await sleep(100); await page.mouse.click(...at1.field); await page.keyboard.press('Enter') }, // mouse, not page.focus, which waits for the navigation
  }

  if (want.includes('press')) {
    for (const kind of (process.env.KIND ?? 'nav,fetch').split(',')) {
      for (const mode of modes) {
        see(`--- ${mode} · ${kind}`, '')
        for (const [name, gesture] of Object.entries(gestures)) {
          await open({ mode, kind })
          const at1 = { print: await centre('print'), discard: await centre('discard'), field: await centre('field') }
          await gesture(at1)
          await sleep(120)
          const during = kind === 'fetch' ? await focus() : undefined
          const pressed = name.startsWith('Discard') ? 'discard' : 'print'
          const ax = name === 'double click' || name === 'Enter twice in field' ? await tree(pressed) : undefined
          await sleep(1100)
          const shown = await run(() => document.querySelector('#out')?.textContent)
          see(name, { got: arrived.join(' '), shown, focus: kind === 'fetch' ? during : focused[0] ?? 'not reported', ...(kind === 'fetch' ? { after: await focus() } : {}), ...(ax ? { ax } : {}) })
          if (mode === 'a' && name === 'double click') expect(`control: ${kind} with nothing sends two`, arrived.length >= 2, true)
          if (kind === 'fetch' && name === 'double click') {
            const n = arrived.length
            await page.mouse.click(...at1.print); await sleep(600)
            expect(`${mode}: a plain press after the answer is taken`, arrived.length - n, 1)
          }
        }
      }
    }
    see('--- set before the form is read, fetch', '') // always fetch
    for (const mode of ['e', 'g']) { await open({ mode, kind: 'fetch', order: 'set-first' }); await page.click('#print'); await sleep(900); see(`${mode} set first`, arrived.join(' ')) }
    see('--- control: two clicks in one task, navigating', '')
    await open({ mode: 'a', kind: 'nav' })
    await run(() => { const b = document.querySelector('#print'); b.click(); b.click() }); await sleep(1100)
    see('a, b.click() twice with no gap', arrived.join(' '))
  }

  if (want.includes('refusal')) {
    see('--- refusal by the browser: empty required field, then filled and pressed again', '')
    for (const kind of ['nav', 'fetch']) for (const on of ['click', 'submit']) for (const mode of modes.slice(1)) {
      if (on === 'click' && mode === 'f-formdata') continue
      await open({ mode, kind, on, empty: 1 })
      await page.click('#print'); await sleep(200)
      const state = await run(() => { const b = document.querySelector('#print'); return [busy && 'flag', b.getAttribute('aria-busy') && 'aria-busy', b.getAttribute('aria-disabled') && 'aria-disabled', b.disabled && 'disabled', b.matches(':disabled') && !b.disabled && 'disabled by fieldset', document.forms[0].inert && 'inert'].filter(Boolean).join(' ') || 'none' })
      const sentEmpty = arrived.length
      const filled = await page.fill('#field', 'quince', { timeout: 800 }).then(() => 'yes', () => 'no')
      await page.click('#print', { timeout: 800, force: true }).catch(() => {}); await sleep(1100)
      see(`${mode} · ${kind} · set on ${on}`, { sentEmpty, stateAfterRefusal: state, couldFill: filled, thenGot: arrived.join(' ') || 'nothing' })
    }
    see('--- set on click, field valid from the start', '')
    for (const kind of ['nav', 'fetch']) for (const mode of modes.slice(1).filter((m) => m !== 'f-formdata')) {
      await open({ mode, kind, on: 'click' }); await page.click('#print'); await sleep(1100)
      see(`${mode} · ${kind} · one press`, arrived.join(' ') || 'nothing')
    }
  }

  if (want.includes('back')) {
    see('--- Back after the navigating form', '')
    const state = () => run(() => { const b = document.querySelector('#print'); return { flag: busy, busy: b.getAttribute('aria-busy'), ariaDisabled: b.getAttribute('aria-disabled'), disabled: b.disabled, matches: b.matches(':disabled'), inert: document.forms[0].inert, field: document.querySelector('#field').value, shows: sessionStorage.shows.trim() } })
    for (const mode of modes) {
      await open({ mode, kind: 'nav' }); await run(() => { sessionStorage.shows = sessionStorage.shows.split(' ').slice(-2).join(' ') })
      await page.fill('#field', 'medlar')
      await page.click('#print'); await page.waitForURL('**/go'); await sleep(200)
      await page.goBack(); await sleep(500)
      const back = await state()
      const n = arrived.length
      await page.click('#print', { timeout: 800, force: true }).catch(() => {}); await sleep(600)
      see(`${mode}: after Back`, { ...back, pressAgainSends: arrived.length - n })
    }
    see('--- reload while the state is set (the request held)', '')
    for (const mode of ['a', 'e', 'e-all', 'g', 'h']) {
      first = 4000
      await open({ mode, kind: 'fetch' }); await page.click('#print'); await sleep(200)
      await page.reload(); await sleep(400)
      const s = await state()
      see(`${mode}: after reload`, { disabled: s.disabled, matches: s.matches, inert: s.inert })
      first = 800
    }
    see('--- the pageshow handler tried by hand (not the browser)', '')
    for (const mode of modes.slice(1)) {
      await open({ mode, kind: 'fetch', repair: true }) // fetch: chromium cannot be read while a navigation is pending
      first = 3000
      await page.mouse.click(...await centre('print')); await sleep(200) // page.click would wait for the navigation
      const s = await run(() => { dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); const b = document.querySelector('#print'); return [busy, b.getAttribute('aria-busy'), b.getAttribute('aria-disabled'), b.matches(':disabled'), document.forms[0].inert] })
      expect(`${mode}: cleared by pageshow`, s, [false, null, null, false, false])
      first = 800; await sleep(200)
    }
  }

  if (want.includes('look')) {
    see('--- the look', '')
    const kinds = { outlined: '', solid: 'class="solid"', pressed: 'aria-pressed="true"' }
    const states = { rest: '', busy: 'aria-busy="true"', 'busy + aria-disabled': 'aria-busy="true" aria-disabled="true"', 'busy + disabled': 'aria-busy="true" disabled', 'aria-disabled': 'aria-disabled="true"' }
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
      await blank(`<style>body{padding:12px;margin:0} table{border-spacing:12px} th{text-align:start;font:12px sans-serif}</style><table><tr><th></th>${Object.keys(states).map((s) => `<th>${s}</th>`).join('')}</tr>${Object.entries(kinds).map(([k, a]) => `<tr><th>${k}</th>${Object.entries(states).map(([s, b]) => `<td><button id="${k}-${Object.keys(states).indexOf(s)}" ${a} ${b}>Save</button></td>`).join('')}</tr>`).join('')}</table>`)
      if (process.env.SHOTS) await page.locator('table').screenshot({ path: `${process.env.SHOTS}/look-${scheme}-${engine}.png` })
      for (const k of Object.keys(kinds)) for (const [i, s] of Object.keys(states).entries()) {
        see(`${scheme} · ${k} · ${s}`, await page.$eval(`#${k}-${i}`, (b) => { const c = getComputedStyle(b), a = getComputedStyle(b, '::after'); return { words: c.color, ground: c.backgroundColor, edge: c.borderTopColor, ...(a.content === 'none' ? {} : { arc: a.borderTopColor, track: a.borderRightColor }), cursor: c.cursor } }))
      }
      await page.focus('#outlined-0'); await page.keyboard.press('Tab')
      see(`${scheme}: focus ring on a busy + aria-disabled button`, await page.evaluate(() => { document.querySelector('#outlined-0').focus(); return null }) ?? await (async () => { await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); return page.evaluate(() => { const b = document.activeElement, c = getComputedStyle(b); return { id: b.id, outline: `${c.outlineStyle} ${c.outlineWidth} ${c.outlineColor}`, visible: b.matches(':focus-visible') } }) })())
      if (process.env.SHOTS) await page.locator('table').screenshot({ path: `${process.env.SHOTS}/look-focus-${scheme}-${engine}.png` })
    }
  }
})
server.closeAllConnections(); server.close()
