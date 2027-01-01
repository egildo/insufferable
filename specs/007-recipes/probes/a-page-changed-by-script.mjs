// The page's router as printed, on a server of its own, with each of its lines taken out in turn; the tab after the #; the mistake.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [page_, router, tabs], wrong: [mistake] } = printed('a-page-changed-by-script')

const filler = '<div style="height:3000px"></div>'
const view = (name, extra = '') => page_.replace('Pantry · Notebook', `${name} · Notebook`).replace(' aria-current="page"', '')
  .replace(`href="/${name.toLowerCase()}"`, `href="/${name.toLowerCase()}" aria-current="page"`)
  .replace('<h1 tabindex="-1">Pantry</h1>', `<h1 tabindex="-1">${name}</h1>`)
  .replace('</main>', `<p><a href="/recipes" id="deep">More recipes</a> <a href="#end">to the end</a> <a href="/slow">slow</a> <a href="/other">other</a> <a href="/moved">moved</a> <a href="/gone">gone</a> <a href="/recipes" download>file</a> <a href="/script">script</a> <a href="/nonav">nonav</a></p><form method="post" action="/sent"><button>Send</button></form><form action="/recipes"><button>Filter</button></form>${filler}<p id="end">end</p></main>`) + extra
let variant = router
const site = await serve(async ({ path, query, request }) => {
  if (path === '/slow') await new Promise((done) => setTimeout(done, 800))
  if (path === '/nonav') return '<!doctype html><title>No nav</title><main><h1>No nav</h1></main>'
  if (path === '/other') return '<!doctype html><title>Other</title><h1>no main here</h1>'
  if (path === '/moved') return { status: 302, headers: { location: '/recipes' } }
  if (path === '/gone') return request.socket.destroy(), ''
  if (path === '/bare') return view('Pantry')
  if (path === '/tabs') return `<!doctype html><title>tabs</title>${tabs}`
  if (path === '/hash') return `<!doctype html><title>hash</title>${tabs.replace("location.replace(`#${button.value}`)", 'location.hash = button.value')}`
  if (path === '/wrong') return `<!doctype html><title>Pantry</title>${mistake}`
  if (path === '/script') return view('Scripted', variant).replace('</main>', '<script>window.ran = true</script></main>')
  const name = { '/recipes': 'Recipes', '/slow': 'Slow', '/sent': 'Sent' }[path] ?? 'Pantry'
  return view(name, variant)
})

await probe('a page changed by script', async ({ page, engine, expect }) => {
  const path = () => page.url().replace(site.at, '')
  const focus = () => page.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.textContent)
  const title = () => page.title()
  const marked = () => page.locator('[aria-current=page]').textContent()
  const same = () => page.evaluate(() => window.mark === 1).catch(() => false)
  const y = () => page.evaluate(() => scrollY)
  const start = async (script = router) => {
    variant = script
    await page.goto('about:blank'); await page.goto(`${site.at}/pantry`)
    await page.evaluate(() => { window.mark = 1 })
    server.length = 0
  }
  const server = site.log
  const follow = async (name) => { await page.locator(`text=${name}`).first().focus(); await page.keyboard.press('Enter') }
  const arrive = (name) => settles(title, `${name} · Notebook`)

  console.log(' -- the router')
  await start()
  expect('the browser has the Navigation API', await page.evaluate(() => 'navigation' in window), true)
  await page.evaluate(() => scrollTo(0, 600))
  await page.locator('#deep').evaluate((a) => { a.focus({ preventScroll: true }); a.click() })
  await arrive('Recipes')
  expect('no load, and the address, title and mark', [await same(), path(), await title(), await marked()], [true, '/recipes', 'Recipes · Notebook', 'Recipes'])
  expect('the focus on the new heading, at the top', [await settles(focus, 'Recipes'), await settles(y, 0)], ['Recipes', 0])
  await page.goBack(); await arrive('Pantry')
  expect('Back: the page, its title and mark, no load', [await same(), path(), await marked()], [true, '/pantry', 'Pantry'])
  expect('Back: the scroll', await settles(y, 600), 600)
  expect('Back: the focus on a link to the page left', await settles(() => page.evaluate(() => document.activeElement.getAttribute('href')), '/recipes'), '/recipes')
  await page.goForward(); await arrive('Recipes')
  expect('Forward: the heading', await settles(focus, 'Recipes'), 'Recipes')
  await page.reload()
  expect('reload: the same page, loaded', [await title(), await same()], ['Recipes · Notebook', false])

  await start()
  const other = page.context().waitForEvent('page', { timeout: 30000 }).catch(() => null)
  await page.click('nav >> text=Recipes', { modifiers: ['ControlOrMeta'] })
  const tab = await other
  await tab?.waitForLoadState()
  expect('Ctrl or Cmd with a click: a new tab, and this one stays', [tab && await tab.title(), path()], ['Recipes · Notebook', '/pantry'])
  await tab?.close()

  await start()
  await page.click('text=to the end'); await page.waitForTimeout(300)
  expect('a link to # is the browser’s: nothing asked for', [path(), server.length, await y() > 2000], ['/pantry#end', 0, true])
  await start()
  await follow('Send'); await arrive('Sent')
  expect('a sent form is the browser’s: loaded', [await same(), [...server]], [false, ['POST /sent']])

  await start()
  await follow('Filter'); await arrive('Recipes')
  expect('a form sent with GET is swapped', await same(), true)
  await start()
  await page.evaluate(() => { history.replaceState(null, '', '?seen=1'); history.pushState(null, '', '?open=2') }); await page.waitForTimeout(500)
  expect('an address your script writes: nothing asked for', [path(), server.length], ['/pantry?open=2', 0])
  await start()
  await follow('nonav'); await settles(title, 'No nav')
  expect('a page with no nav is loaded by the browser', [await title(), await same()], ['No nav', false])

  await start()
  await page.locator('a[href="/slow"]').evaluate((a) => a.click()); await page.waitForTimeout(100)
  await page.click('nav >> text=Recipes'); await page.waitForTimeout(1300)
  expect('two quick clicks: the newer wins', [await title(), path(), await same()], ['Recipes · Notebook', '/recipes', true])

  await start()
  await follow('other'); await settles(title, 'Other')
  expect('a page with no main is loaded by the browser', [await title(), path(), await same()], ['Other', '/other', false])
  await start()
  await follow('moved'); await arrive('Recipes')
  expect('a redirect: the browser loads it, and the address is the new one', [path(), await same()], ['/recipes', false])
  await start()
  await follow('gone'); await page.waitForTimeout(1000)
  expect('no answer: the browser is left to load it', server.filter((line) => line === 'GET /gone').length > 1, true)
  await start()
  await follow('file'); await page.waitForTimeout(500)
  expect('a download is the browser’s: the page stays', [path(), await title(), await same()], ['/pantry', 'Pantry · Notebook', true])

  await start()
  await follow('script'); await arrive('Scripted')
  expect('a script in the new main does not run', [await same(), await page.evaluate(() => window.ran === true)], [true, false])

  console.log(' -- a line at a time')
  await start(router.replace("|| event.navigationType === 'reload'", ''))
  await follow('other'); await page.waitForTimeout(1000)
  expect('without the reload line, it asks again and again', server.filter((line) => line === 'GET /other').length > 5, true)
  await start(router.replace('if (event.signal.aborted) return\n', '\n'))
  await page.locator('a[href="/slow"]').evaluate((a) => a.click()); await page.waitForTimeout(100)
  await page.click('nav >> text=Recipes'); await page.waitForTimeout(1300)
  expect('without the abort line, the late answer replaces the newer page', await page.locator('h1').textContent(), 'Slow')
  await start(router.replace('document.title = page.title', ''))
  await follow('Recipes'); await settles(marked, 'Recipes')
  expect('without the title line, the old name', await title(), 'Pantry · Notebook')
  await start(router.replace("['nav', 'main']", "['main']"))
  await follow('Recipes'); await arrive('Recipes')
  expect('without nav, the mark stays behind', await marked(), 'Pantry')
  await start(router.replace('if (!response.redirected) ', ''))
  await follow('moved'); await arrive('Recipes')
  expect('without the redirect test, the old address stays', path(), '/moved')

  console.log(' -- no script')
  await start('')
  await follow('Recipes'); await arrive('Recipes')
  expect('links load pages', [path(), await same()], ['/recipes', false])

  await start(router.replace('window.navigation?.', 'window.absent?.'))
  await follow('Recipes'); await arrive('Recipes')
  expect('a browser without the API, as imitated: links load pages', [path(), await same()], ['/recipes', false])

  console.log(' -- after the #')
  const first = page
  page = await first.context().newPage() // Chromium keeps 50 entries of history, and the first tab is full
  for (const [at, steps, then] of [['/tabs', 0, 'about:blank'], ['/hash', 3, `${site.at}/hash#variety`]]) {
    await page.goto('about:blank'); await page.goto(site.at + at)
    const before = await page.evaluate(() => history.length)
    for (const name of ['By date', 'By variety', 'By date']) await page.click(`text=${name}`)
    await settles(() => page.textContent('#shown'), 'Showing: date')
    expect(`${at}: steps added by three choices`, await page.evaluate(() => history.length) - before, steps)
    if (at === '/tabs') {
      await page.reload()
      expect('a reload opens on the same tab', await page.textContent('#shown'), 'Showing: date')
    }
    await page.goBack(); await page.waitForTimeout(300)
    expect(`${at}: one Back`, page.url().replace(/#date$/, ''), steps ? `${site.at}/hash#variety` : then)
  }

  await page.close(); page = first

  console.log(' -- the mistake')
  await page.goto('about:blank'); await page.goto(`${site.at}/wrong`)
  await page.click('a'); await settles(() => page.locator('h1').textContent(), 'Recipes')
  expect('the words arrive, the address and title stay', [await page.locator('h1').textContent(), path(), await title()], ['Recipes', '/wrong', 'Pantry'])
  const opened = page.context().waitForEvent('page', { timeout: 5000 }).then((p) => p.close().then(() => true), () => false)
  await page.click('a', { modifiers: ['ControlOrMeta'] })
  expect('Ctrl or Cmd with a click opens no tab', await opened, false)
  await page.reload()
  expect('a reload shows the old page', await page.locator('main').textContent(), 'Damson jam')
  await page.click('a'); await settles(() => page.locator('h1').textContent(), 'Recipes'); await page.goBack(); await page.waitForTimeout(500)
  expect('Back leaves for what was before', page.url(), 'about:blank')
}, { viewport: { width: 1000, height: 600 } })
site.close()
