// What a person is told between asking and having. One server path per question, held, failed or answered out of order by the probe.
// Run all: node telling-wait-and-fail.mjs   One case: CASES=2 node telling-wait-and-fail.mjs
import { probe } from './browser.mjs'

const want = (process.env.CASES ?? '1,2,3,4,5,6,7').split(',')
const shots = process.env.SHOTS

await probe('telling: wait and fail', async ({ page, base, engine, see, expect, ax, blank }) => {
  const sleep = (ms) => page.waitForTimeout(ms)
  const held = [] // routes waiting for the probe
  await page.route('**/save*', (route) => { held.push(route) })
  await page.route('**/q?*', (route) => { held.push(route) })
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  // Chromium's own tree. ariaSnapshot is Playwright reading the DOM, not the engine.
  const native = async (selector) => {
    if (!cdp) return 'n/a'
    const { result } = await cdp.send('Runtime.evaluate', { expression: `document.querySelector(${JSON.stringify(selector)})` })
    const { nodes: [n] } = await cdp.send('Accessibility.getPartialAXTree', { objectId: result.objectId, fetchRelatives: false })
    return { role: n.role?.value, name: n.name?.value, description: n.description?.value, value: n.value?.value, ...Object.fromEntries((n.properties ?? []).filter((p) => /busy|disabled|valuetext|valuemax|invalid/.test(p.name)).map((p) => [p.name, p.value.value])) }
  }
  const attempt = async (what, fn) => { try { see(what, await Promise.race([fn(), sleep(6000).then(() => 'no reply in 6s')])) } catch (e) { see(what, `threw: ${e.message.split('\n')[0]}`) } }
  const form = (extra = '') => `<form action="/save" method="post"><label>Note <input name="note"></label> <button class="solid">Save</button></form>${extra}`
  const fill = async (text) => { await page.getByLabel('Note').fill(text) }

  if (want.includes('1')) {
    see('--- 1 bare form', '')
    for (const failure of ['connectionfailed', 'timedout', '500', 'offline']) {
      held.length = 0
      await blank(form(), { css: false })
      await fill('quince, 2 kg')
      // A route answers even offline, so it is taken away for this one.
      if (failure === 'offline') { await page.unroute('**/save*'); await page.context().setOffline(true) }
      await page.evaluate(() => setTimeout(() => document.querySelector('form').requestSubmit(), 0))
      await sleep(700)
      if (failure !== 'offline') {
        await attempt(`held (${failure}): the page meanwhile`, () => Promise.race([page.evaluate(() => ({ text: document.querySelector('input')?.value, button: document.querySelector('button')?.disabled, ready: document.readyState })), sleep(3000).then(() => 'no reply')]))
        if (failure === '500') await held[0].fulfill({ status: 500, contentType: 'text/html', body: '' })
        else await held[0].abort(failure)
        await sleep(700)
      }
      see(`${failure}: url after`, page.url().replace(base, ''))
      await attempt(`${failure}: page text after`, () => page.evaluate(() => document.body.innerText.slice(0, 120)))
      await page.context().setOffline(false)
      if (failure === 'offline') await page.route('**/save*', (route) => { held.push(route) })
      await attempt(`${failure}: after Back, field`, async () => { await page.goBack({ timeout: 5000 }).catch((e) => see('goBack', e.message.split('\n')[0])); await sleep(500); return page.evaluate(() => ({ url: location.pathname, value: document.querySelector('input')?.value ?? null })) })
    }
    held.length = 0
    await blank(form(), { css: false })
    await fill('once?')
    // Both clicks are set up at once: a second evaluate would wait for the navigation that is held.
    await page.evaluate(() => { for (const at of [0, 400]) setTimeout(() => document.querySelector('button').click(), at) })
    await sleep(1200)
    see('bare form, two clicks 400ms apart while held: requests', held.length)
    for (const r of held) await r.abort().catch(() => {})
    await sleep(1000) // Chromium then goes to its error page, which would interrupt the next case
  }

  const app = (mode) => `<script>
    const f = document.querySelector('form'), b = f.querySelector('button'); window.n = 0
    f.onsubmit = (e) => { e.preventDefault(); window.n++
      if (${mode === 'guard'} && b.getAttribute('aria-busy') === 'true') { window.n--; return }
      ${mode === 'disabled' ? 'b.disabled = true' : "b.setAttribute('aria-busy','true')"}
      ${mode === 'aria' || mode === 'guard' ? "b.setAttribute('aria-disabled','true')" : ''}
      fetch('/save', { method: 'POST', body: f.note.value }).then(r => { window.ok = r.ok }).catch(e => { window.err = e.name }).finally(() => { b.disabled = false; b.removeAttribute('aria-busy'); b.removeAttribute('aria-disabled') }) }
  </script>`
  if (want.includes('2')) {
    see('--- 2 busy button', '')
    for (const mode of ['busy', 'aria', 'disabled', 'guard']) {
      held.length = 0
      await blank(form(app(mode)))
      await fill('quince')
      await page.getByRole('button').focus()
      await page.keyboard.press('Enter') // first press, on the button
      await sleep(300)
      see(`${mode}: focus after first press`, await page.evaluate(() => document.activeElement.tagName))
      if (mode === 'aria') { see('busy button: playwright tree', await ax('button')); see('busy button: chromium tree', await native('button')) }
      await page.keyboard.press('Space'); await sleep(200)
      const afterSpace = await page.evaluate(() => window.n)
      await page.getByLabel('Note').focus(); await page.keyboard.press('Enter'); await sleep(200)
      see(`${mode}: submits after Enter on button, Space again, Enter in field`, [1, afterSpace, await page.evaluate(() => window.n)])
      for (const r of held) await r.fulfill({ status: 204 })
      await sleep(400)
      see(`${mode}: focus after the answer (field had it)`, await page.evaluate(() => document.activeElement.tagName))
    }
    held.length = 0
    await blank(form(app('disabled')))
    await page.getByRole('button').focus(); await page.keyboard.press('Enter'); await sleep(400)
    const during = await page.evaluate(() => document.activeElement.tagName)
    await held[0].fulfill({ status: 204 }); await sleep(400)
    see('disabled, focus left on button: during, after re-enable', [during, await page.evaluate(() => document.activeElement.tagName)])

    see('--- counter case: immediate success', '')
    await page.unroute('**/save*')
    await page.route('**/save*', (route) => route.fulfill({ status: 204 }))
    await blank(form(app('aria')))
    await page.getByRole('button').click(); await sleep(500)
    expect('no waiting state left', await page.$eval('button', (b) => ({ ok: window.ok, busy: b.getAttribute('aria-busy'), off: b.getAttribute('aria-disabled'), disabled: b.disabled })), { ok: true, busy: null, off: null, disabled: false })
    await page.unroute('**/save*')
    await page.route('**/save*', (route) => { held.push(route) })

    see('--- what script learns of a failure', '')
    await blank('<p>x</p>')
    for (const how of ['refused 409', 'network', 'timeout', 'cancel', 'offline']) {
      held.length = 0
      if (how === 'offline') await page.context().setOffline(true)
      await page.evaluate((how) => {
        const c = new AbortController()
        window.c = c
        const signal = how === 'timeout' ? AbortSignal.timeout(300) : c.signal
        window.out = fetch('/save', { method: 'POST', body: 'x', signal }).then((r) => ({ status: r.status })).catch((e) => ({ error: e.name, reason: signal.reason?.name })).then((o) => ({ ...o, onLine: navigator.onLine }))
      }, how)
      await sleep(600)
      const reached = held.length
      if (how === 'refused 409') await held[0].fulfill({ status: 409 })
      if (how === 'network') await held[0].abort('connectionfailed')
      if (how === 'cancel') await page.evaluate(() => c.abort())
      if (how === 'offline') for (const r of held) await r.continue().catch(() => {})
      see(how, { ...(await Promise.race([page.evaluate(() => window.out), sleep(5000).then(() => ({ error: 'no answer in 5s' }))])), requestsThatReachedServer: reached })
      await page.context().setOffline(false)
    }
  }

  if (want.includes('3')) {
    see('--- 3 progress', '')
    const bars = { 'none': '<progress></progress>', 'zero': '<progress value="0" max="100"></progress>', 'full': '<progress value="100" max="100"></progress>', 'spinner': '<progress class="spinner"></progress>' }
    for (const labelled of [false, true]) {
      await blank(Object.entries(bars).map(([id, h]) => labelled ? `<label>${id} ${h.replace('<progress', `<progress id="${id}"`)}</label>` : h.replace('<progress', `<progress id="${id}"`)).join(''))
      for (const id of Object.keys(bars)) see(`${labelled ? 'labelled' : 'unlabelled'} ${id}`, { playwright: await ax(`#${id}`), chromium: await native(`#${id}`) })
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await blank('<div style="inline-size:300px;padding:8px"><progress></progress><br><progress value="0" max="100"></progress><br><progress value="100" max="100"></progress><br><progress class="spinner"></progress><br><button aria-busy="true">Save</button></div>')
    const running = () => page.evaluate(() => [...document.querySelectorAll('progress, button')].map((e) => `${e.localName}${e.className && '.' + e.className}${e.getAttribute('value') === null ? '' : '=' + e.value}: ${e.getAnimations({ subtree: true }).map((a) => a.animationName).join() || 'still'}`))
    await sleep(300)
    see('reduced motion: animations running', await running())
    if (shots) await page.locator('div').screenshot({ path: `${shots}/progress-${engine}.png`, timeout: 5000 }).catch((e) => see('no screenshot', e.message.split('\n')[0]))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await sleep(300)
    see('control, with motion: animations running', await running())
  }

  if (want.includes('4')) {
    see('--- 4 skeleton', '')
    await page.route('**/dev/page.js', (r) => r.fulfill({ contentType: 'text/javascript', body: '' }))
    await page.goto(`${base}/dev/skeleton.html`)
    see('start', { tree: await ax('#region'), chromium: await native('#region') })
    await page.evaluate(() => { region.innerHTML = '<p>Could not load the card. <button>Try again</button></p>' })
    see('failure written, aria-busy forgotten', { attrs: await page.$eval('#region', (e) => [e.getAttribute('aria-busy'), e.getAttribute('aria-labelledby'), !!document.getElementById('who')]), tree: await ax('#region'), chromium: await native('#region') })
    if (cdp) {
      const { nodes } = await cdp.send('Accessibility.getFullAXTree')
      see('chromium full tree still holds the failure words', nodes.some((n) => !n.ignored && /Could not load/.test(n.name?.value ?? '')))
    }
    await page.evaluate(() => region.removeAttribute('aria-busy'))
    see('aria-busy taken off', { tree: await ax('#region'), chromium: await native('#region') })
    await page.context().setOffline(false)
    await blank('<article class="card" aria-busy="true" aria-labelledby="who"><div class="skeleton" aria-hidden="true"></div><div class="skeleton" aria-hidden="true"></div></article>')
    await sleep(3000)
    see('no script, after 3s: visible words', await page.evaluate(() => document.body.innerText))
    see('no script: tree', { tree: await ax('article'), chromium: await native('article') })
  }

  if (want.includes('5')) {
    see('--- 5 empty', '')
    let hits = 0
    await page.route('**/recipes**', (r) => { hits++; r.fulfill({ contentType: 'text/html', body: '<p>answered' }) })
    const empty = (id, title, words, action) => `<section class="empty" aria-labelledby="${id}"><h2 id="${id}">${title}</h2><p>${words}</p>${action}</section>`
    const three = [
      ['none', 'No recipes yet', 'Write down the first one.', '<button class="solid">New recipe</button>', '<a class="button" href="/recipes/new">New recipe</a>'],
      ['nomatch', 'Nothing matches “marmalade”', 'The other recipes are still there.', '<button>Clear the search</button>', '<a class="button" href="/recipes">Clear the search</a>'],
      ['failed', 'The recipes could not be loaded', 'Nothing was lost.', '<button>Try again</button>', '<a class="button" href="/recipes">Try again</a>'],
    ]
    for (const [id, title, words, button, link] of three) {
      for (const action of [button, link]) {
        await blank(empty(id, title, words, action))
        if (action === button) see(`${id}: tree`, await ax('section'))
        const before = hits
        await page.locator('section :is(button, a)').click(); await sleep(400)
        see(`${id}: ${action === button ? 'button' : 'link'}, no script, requests sent`, hits - before)
      }
    }
  }

  if (want.includes('6')) {
    see('--- 6 late answer', '')
    for (const abort of [false, true]) {
      held.length = 0
      await blank(`<label>Search <input></label><ul aria-label="Results"></ul><script>
        let c
        window.ask = (q) => { if (${abort}) c?.abort(); c = new AbortController(); document.querySelector('input').value = q
          fetch('/q?x=' + q, { signal: c.signal }).then(r => r.text()).then(t => document.querySelector('ul').innerHTML = '<li>' + t).catch(e => window.err = e.name) }
      </script>`)
      await page.evaluate(() => ask('A')); await sleep(200)
      await page.evaluate(() => ask('B')); await sleep(200)
      await held[1].fulfill({ body: 'result for B' }); await sleep(200)
      await held[0].fulfill({ body: 'result for A' }).catch(() => {}); await sleep(300)
      expect(`${abort ? 'with' : 'without'} abort: field, list`, await page.evaluate(() => [document.querySelector('input').value, document.querySelector('ul').innerText.trim()]), ['B', abort ? 'result for B' : 'result for A'])
    }
    // B held while A's answer stands: the field and the list disagree, and no abort helps.
    held.length = 0
    await page.evaluate(() => ask('A')); await sleep(200)
    await held[0].fulfill({ body: 'result for A' }); await sleep(200)
    await page.evaluate(() => ask('B')); await sleep(300)
    see('B pending: field, list, any busy attribute', await page.evaluate(() => [document.querySelector('input').value, document.querySelector('ul').innerText.trim(), !!document.querySelector('[aria-busy]')]))
  }

  if (want.includes('7')) {
    see('--- 7 old figures', '')
    await blank(`<p id="old">These are <time datetime="2026-12-22">Tuesday 22 December</time>’s prices. We could not refresh them. <a href="">Try again</a></p>
      <table aria-describedby="old"><caption>Prices</caption><tr><th>Quince</th><td>4.20</td></tr></table>`)
    see('note', await ax('#old'))
    see('table', { playwright: await ax('table'), chromium: await native('table') })
    see('time', await native('time'))
    see('cell', await native('td'))
  }
})
