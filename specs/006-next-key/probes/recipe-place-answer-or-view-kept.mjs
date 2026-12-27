// Back with the page kept alive. Playwright turns the back-forward cache off; this probe turns it on again and asks where the
// keyboard is after a followed link and Back. The controls: the journey as Playwright starts it, and a page that forbids keeping.
// The page reports by itself, because Playwright loses hold of a page that comes back alive.
import { createServer } from 'node:http'
import { probe } from './browser.mjs'

const report = `<script>addEventListener('pageshow', (e) => setTimeout(() => { const a = document.activeElement; fetch('/report', { method: 'POST', body: JSON.stringify({ persisted: e.persisted, focus: a.id || a.localName, ring: a.matches('a:focus-visible'), y: Math.round(scrollY), why: performance.getEntriesByType('navigation')[0].notRestoredReasons?.reasons?.map((r) => r.reason) }) }) }, 300))
document.addEventListener('focusin', (e) => fetch('/report', { method: 'POST', body: JSON.stringify({ focusin: e.target.textContent }) }))</script>`
const list = `<!doctype html><html lang="en"><meta charset="utf-8"><title>List</title>${report}<p><a href="/first">First</a></p>${'<p>line</p>'.repeat(40)}<p><a id="go" href="/there">There</a></p><p><a href="/next">Next</a></p>${'<p>line</p>'.repeat(40)}`
const there = '<!doctype html><html lang="en"><meta charset="utf-8"><title>There</title><h1>There</h1>'
const on = { ignoreDefaultArgs: ['--disable-back-forward-cache'], firefoxUserPrefs: { 'browser.sessionhistory.max_total_viewers': -1, 'fission.bfcacheInParent': true } }

await probe('Back, with the page kept', async ({ page: first, engine, see, expect }) => {
  const type = first.context().browser().browserType()
  await first.context().browser().close() // one browser at a time: this probe holds one place
  const cases = [['as Playwright starts it', {}, {}, false]]
  if (engine === 'chromium') cases.push(['cache on, whole Chromium', { ...on, channel: 'chromium' }, {}, true], ['cache on, no-store', { ...on, channel: 'chromium' }, { 'cache-control': 'no-store' }, false])
  if (engine === 'firefox') cases.push(['cache on', on, {}, true])
  for (const [name, options, headers, kept] of cases) {
    if (engine !== 'firefox') delete options.firefoxUserPrefs
    const said = []
    const server = createServer(async (q, r) => {
      if (q.url === '/report') { let body = ''; for await (const part of q) body += part; said.push(JSON.parse(body)); return r.writeHead(204).end() }
      r.writeHead(200, { 'content-type': 'text/html', ...headers }).end(q.url === '/list' ? list : there)
    })
    await new Promise((done) => server.listen(0, '127.0.0.1', done))
    let browser
    try {
      browser = await type.launch({ timeout: 120_000, ...options })
      const page = await (await browser.newContext({ viewport: { width: 600, height: 500 } })).newPage()
      page.setDefaultTimeout(10_000)
      await page.goto(`http://127.0.0.1:${server.address().port}/list`)
      await page.focus('#go'); await page.waitForTimeout(500)
      await page.keyboard.press('Enter'); await page.waitForURL('**/there'); await page.waitForTimeout(500)
      said.length = 0
      await page.evaluate(() => { setTimeout(() => history.back(), 50) }); await page.waitForTimeout(1500)
      const back = said.find((s) => 'persisted' in s); said.length = 0
      see(name, back)
      expect(`${name}: kept, focus`, [back?.persisted, back?.focus], [kept, kept ? 'go' : 'body'])
      await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab').catch((e) => see('Tab', e.message.split('\n')[0])); await page.waitForTimeout(400)
      if (engine === 'firefox' && kept) see('the next Tab', 'not known: Playwright no longer reaches a page that came back alive')
      else expect(`${name}: the next Tab reaches`, said.at(-1)?.focusin, kept ? 'Next' : 'First')
    } catch (error) { expect(`${name}: could be tried`, error.message.split('\n')[0], '') } finally { await browser?.close(); server.closeAllConnections(); server.close() }
  }
})
