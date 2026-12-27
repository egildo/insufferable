// The ways out of a dialog holding typed words; the same with no question and a copy kept; reload, Back, a link, beforeunload.
// The page reports by console.log, so nothing is evaluated (evaluate grants user activation) while a way out is tried.
import { probe } from './browser.mjs'

const keeps = {
  none: '',
  sessionStorage: `f.value = sessionStorage.draft ?? f.defaultValue
  f.addEventListener('input', () => { sessionStorage.draft = f.value })`,
  localStorage: `f.value = localStorage.draft ?? f.defaultValue
  f.addEventListener('input', () => { localStorage.draft = f.value })`,
}
const html = ({ attrs = '', keep = 'none', refuse = true, extra = '' } = {}) => `<a href="/blank.html?before">before</a>
<button id="t" autofocus commandfor="a" command="show-modal">Edit</button>
<dialog id="a" aria-label="Edit" ${attrs}><form method="dialog" id="w"><input id="f" name="title" autofocus>
<button type="button" commandfor="a" command="close">close</button>
<button type="button" commandfor="a" command="request-close">request-close</button>
<button value="ok">submit</button>
<button type="button" onclick="a.close()">script</button>
<a href="/blank.html?away">a link</a></form></dialog>
<script>
  ${keeps[keep]}
  a.addEventListener('cancel', (e) => { console.log('cancel ' + e.cancelable); ${refuse ? 'e.preventDefault()' : ''} })
  a.addEventListener('close', () => { console.log('close') })
  addEventListener('pageshow', (e) => console.log('pageshow persisted=' + e.persisted))
  ${extra}
</script>`

await probe('ways out of a dialog', async ({ page, base, blank, see, expect, engine }) => {
  let said = []
  page.on('console', (m) => said.push(m.text()))
  const wait = (ms = 200) => page.waitForTimeout(ms)
  const key = async (k) => { await page.keyboard.press(k); await wait(120) }
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  // Tab from the field to the nth control after it, then Enter. Keyboard only.
  const to = async (n) => { for (let i = 0; i < n; i++) await key(tab); await key('Enter') }
  const open = async (options) => {
    await page.goto(`${base}/dev/dialog.html`); await page.evaluate(() => { sessionStorage.clear(); localStorage.clear() })
    await blank(html(options)); await wait(); said = []
    await key('Enter'); await page.keyboard.type('quince words')
  }
  const events = () => said.filter((s) => /^(cancel|close)/.test(s)).join(', ') || 'none'
  const back = async () => { // the value the person finds: reopen if closed (focus is on the trigger), then read
    if (!await page.locator('#a').isVisible()) await page.locator('#t').click()
    return await page.inputValue('#f')
  }
  const outside = () => page.mouse.click(5, 300)

  const ways = {
    'Escape': () => key('Escape'),
    'click outside, closedby=any': () => outside(),
    'command=close': () => to(1),
    'command=request-close': () => to(2),
    'submit, form method=dialog': () => to(3),
    'Enter in the field (same form)': () => key('Enter'),
    'the app calls close()': () => to(4),
  }
  see('--- table', 'cancel sent and refused (preventDefault) | events | open after | words on reopening')
  const table = {}
  for (const [name, go] of Object.entries(ways)) {
    await open({ attrs: name.includes('any') ? 'closedby="any"' : '' }); await go(); await wait()
    const ev = events(), still = await page.locator('#a').isVisible()
    table[name] = still
    see(name, `${ev} | ${still ? 'open' : 'closed'} | "${await back()}"`)
  }
  expect('close command asks nobody and closes', table['command=close'], false)
  expect('request-close is refused', table['command=request-close'], true)

  // Refused how many times: the same act four times running.
  for (const [name, attrs, go] of [['request-close button', '', () => key('Enter')], ['click outside, closedby=any', 'closedby="any"', outside]]) {
    await open({ attrs }); if (name.startsWith('request')) { await key(tab); await key(tab) }
    for (let i = 0; i < 4; i++) await go()
    see(`${name}, four times: events`, events()); see(`  open after`, await page.locator('#a').isVisible())
  }
  await open({ attrs: 'closedby="none"' }); await key('Escape'); await key('Escape'); await key('Escape'); await outside()
  expect('closedby=none: three Escapes and a click outside send nothing', [events(), await page.locator('#a').isVisible()], ['none', true])

  see('--- leaving the page', 'nothing stored / sessionStorage / localStorage: words found on return')
  const leave = {
    'Escape, reopen': async () => { await key('Escape') },
    'close button, reopen': () => to(1),
    'reload': async () => { await page.reload() },
    'Back, then Forward': async () => { await page.goBack(); await wait(); await page.goForward() },
    'a link, then Back': async () => { await to(5); await page.waitForURL(/away/); await page.goBack() },
    'the tab closed, the address opened again': async () => { await page.goto(`${base}/dev/dialog.html`); await page.goto(`${base}/blank.html`) },
  }
  const found = {}
  for (const keep of Object.keys(keeps)) for (const [name, go] of Object.entries(leave)) {
    if (name.startsWith('the tab')) continue
    await open({ keep, refuse: false }); await go(); await wait(400)
    ;(found[name] ??= {})[keep] = [await back(), said.filter((s) => s.startsWith('pageshow')).at(-1) ?? '']
  }
  // a new tab of the same context: sessionStorage is the tab's own, localStorage is the origin's
  for (const keep of Object.keys(keeps)) {
    await open({ keep, refuse: false }); const url = page.url()
    const other = await page.context().newPage(); await other.goto(url)
    await other.locator('#t').click()
    ;(found['a new tab at the same address'] ??= {})[keep] = [await other.inputValue('#f'), '']
    await other.close()
  }
  for (const [name, row] of Object.entries(found)) see(name, Object.values(row).map(([v, p]) => `"${v}"${p ? ` (${p})` : ''}`).join(' / '))
  expect('CONTROL nothing stored, reload loses, except where Firefox restores the field', found.reload.none[0], engine === 'firefox' ? 'quince words' : '')
  expect('sessionStorage copy survives a reload', found.reload.sessionStorage[0], 'quince words')

  await open({ refuse: false, extra: `a.addEventListener('close', () => w.reset())` }); await key('Escape'); await wait()
  expect('form.reset() on close: words gone', await back(), '')
  await open({ refuse: false, keep: 'sessionStorage', extra: `a.addEventListener('close', () => w.reset())` }); await key('Escape'); await wait()
  see('form.reset() on close, with a sessionStorage copy: on reopening / after reload', [await back(), (await page.reload(), await wait(), await back())])

  await open({ refuse: false, extra: `history.pushState(1, '', '#step')` }); await page.goBack(); await wait()
  see('Back within the same document (pushState), dialog open', [await page.locator('#a').isVisible(), events()])

  see('--- beforeunload', 'was the browser question shown?')
  const unload = `addEventListener('beforeunload', (e) => { e.preventDefault(); e.returnValue = true; console.log('beforeunload') })`
  const leaving = {
    'tab close': (p) => p.close({ runBeforeUnload: true }),
    'reload': (p) => p.reload(),
    'a link': (p) => p.locator('#go').click(),
    'script sets location': (p) => p.keyboard.press('g'),
    'Back to another document': (p) => p.goBack(),
  }
  for (const touched of [false, true]) for (const [name, go] of Object.entries(leaving)) {
    if (!touched && name === 'a link') continue // a click is itself an interaction
    if (!touched && name === 'script sets location') continue
    const p = await page.context().newPage()
    let asked = false; const heard = []
    p.on('console', (m) => heard.push(m.text()))
    p.on('dialog', (d) => { asked = d.type(); d.accept() })
    await p.goto(`${base}/dev/dialog.html`)
    await blankOn(p, `<a id="go" href="/blank.html?away">go</a><input id="f" autofocus><script>${unload}; f.addEventListener('keydown', (e) => { if (e.key === 'g') location.href = '/blank.html?away' })</script>`)
    await p.waitForTimeout(300)
    if (touched) await p.keyboard.type('words')
    await Promise.resolve(go(p)).catch((e) => heard.push(e.message.split('\n')[0])); await page.waitForTimeout(600)
    see(`${name}, ${touched ? 'after typing' : 'no interaction'}`, `event ${heard.includes('beforeunload') ? 'fired' : 'not fired'}, question ${asked || 'not shown'}`)
    if (!p.isClosed()) await p.close()
  }

  async function blankOn(p, body) { await blank(body, { css: false }); await p.goto(`${base}/blank.html?${Math.random()}`) }
})
