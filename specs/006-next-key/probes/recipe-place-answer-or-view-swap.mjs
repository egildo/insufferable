// A real page load, the 28 lines on pushState, and a script on the Navigation API: the same list and recipes under each.
// Pages are made from reading-page-or-view/ and served here, so that each link is its own and a menu says where one is.
// ENGINES=firefox runs one engine. PART=compare or PART=remove runs one half.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const read = (at) => readFileSync(new URL(at, import.meta.url), 'utf8')
const listFile = read('./reading-page-or-view/index.html')
const recipeFile = read('./reading-page-or-view/recipe-20.html')
const script = read('./recipe-place-answer-or-view-script.mjs')
const repaired = read('./reading-page-or-view/repaired.js')

const menu = (at) => `<nav aria-label="Menu">${[['index.html', 'Recipes'], ['about.html', 'About']].map(([href, name]) => `<a href="${href}"${href === at ? ' aria-current="page"' : ''}>${name}</a>`).join(' ')}</nav>`
const shell = (html, at, version) => html.replace(/<nav>.*<\/nav>/, menu(at))
  .replace('<script type="module" src="app.js"></script>', version === 'real' ? '' : '<script type="module" src="app.js"></script>')
const extras = '<p><a href="#end">To the end</a> <a href="notes.txt" download>Download</a> <a href="about.html" target="_blank">New window</a> <a href="OTHER">Elsewhere</a> <a href="italian.html">Italiano</a> <a href="bare.html">Bare</a></p><form method="post" action="about.html"><button>Send</button></form><p id="end">End.</p>'

async function open(browser, base, version, { source = script, world = {} } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 600 }, acceptDownloads: true })
  const other = base.replace('127.0.0.1', 'localhost')
  const log = { errors: [], posts: 0, downloads: 0, tabs: 0 }
  await context.route(/\/v\//, async (route) => {
    const url = new URL(route.request().url())
    const name = url.pathname.split('/').pop()
    const html = (body, status = 200) => route.fulfill({ status, contentType: 'text/html', body })
    if (route.request().method() === 'POST') log.posts++
    if (world.delay?.[name]) await new Promise((done) => setTimeout(done, world.delay[name]))
    if (name === world.dead) return route.abort('connectionrefused').catch(() => {})
    if (name === world.status?.[0]) return html(`<!doctype html><title>${world.status[1]}</title><h1>${world.status[1]}</h1>`, world.status[1]).catch(() => {})
    if (name === 'app.js') return route.fulfill({ contentType: 'text/javascript', body: version === 'swap' ? source : repaired })
    if (name === 'notes.txt') return route.fulfill({ contentType: 'text/plain', body: 'notes' })
    if (name === 'index.html') {
      let n = 0
      let page = shell(listFile, 'index.html', version).replace(/href="recipe-\d+\.html"/g, () => `href="recipe-${++n}.html"`).replace('<ul>', `${extras.replace('OTHER', `${other}/v/about.html`)}\n<ul>`)
      if (world.gone) page = page.replace(/^.*>Recipe 30<.*\n/m, '')
      if (world.added) page = page.replace('<ul>', `<ul>\n${'<li>New<br><small>today</small></li>\n'.repeat(8)}`)
      return html(page).catch(() => {})
    }
    const n = name.match(/recipe-(\d+)/)?.[1]
    const title = n ? `Recipe ${n}` : name === 'about.html' ? 'About' : name === 'italian.html' ? 'Ricetta' : 'Bare'
    let page = shell(recipeFile.replaceAll('Recipe 20', title), name, version)
    if (name === 'italian.html') page = page.replace('lang="en"', 'lang="it"').replace('<header>', '<style>h1 { font-style: italic }</style>\n<header>')
    if (name === 'bare.html') page = '<!doctype html><html lang="en"><title>Bare</title><h1>Bare</h1>'
    return html(page).catch(() => {})
  })
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  page.on('pageerror', (e) => log.errors.push(e.message))
  page.on('download', () => log.downloads++)
  context.on('page', () => log.tabs++)
  await page.goto(`${base}/v/index.html`)
  await page.waitForLoadState('load')
  await page.evaluate(() => { window.kept = true })
  return { page, context, log, world }
}

const wait = (page, ms = 350) => page.waitForTimeout(ms)
const link = (page, name) => page.getByRole('link', { name, exact: true })
const describe = () => {
  const a = document.activeElement
  return !a || a === document.body ? 'body' : `${a.localName} ${a.textContent.trim().slice(0, 20)}`
}
const state = (page) => page.evaluate((d) => ({
  url: location.pathname.split('/').pop(), h1: document.querySelector('h1')?.textContent ?? null, title: document.title.replace(' · Notebook', ''),
  focus: new Function(`return (${d})()`)(), y: Math.round(scrollY), current: document.querySelector('nav [aria-current]')?.textContent ?? null,
  ring: document.activeElement !== document.body && document.activeElement.matches(':focus-visible'),
  inView: (() => { const r = document.activeElement.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight })(),
  kept: !!window.kept, lang: document.documentElement.lang,
}), describe.toString())
// Playwright's own click waits for the navigation it starts, which hides a slow answer. This one does not.
const tap = (page, name) => link(page, name).evaluate((a) => a.click())
const nextTab = async (page, engine) => { await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); return page.evaluate(describe) }
const back = async (page) => { await page.goBack(); await wait(page) }
const follow = async (page, name = 'Recipe 30', how = 'keyboard') => {
  const a = link(page, name)
  await a.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  const y = await page.evaluate(() => Math.round(scrollY))
  if (how === 'keyboard') { await a.focus(); await page.keyboard.press('Enter') } else await a.click()
  await wait(page)
  return y
}

const statusThenBack = async ({ page, world }, status) => {
  world.status = ['recipe-30.html', status]; await follow(page); await wait(page, 700)
  const there = (await state(page)).h1; await back(page); await wait(page, 400)
  return there === String(status) && (await state(page)).h1 === 'Recipes'
}

// One check per promise. Each returns true when the page does what a person needs.
const checks = {
  'title follows': async ({ page }) => { await follow(page); return (await state(page)).title === 'Recipe 30' },
  'menu mark follows': async ({ page }) => { await follow(page, 'About'); return (await state(page)).current === 'About' },
  'heading has focus where there is no link to return to': async ({ page, world }) => {
    await follow(page); const first = (await state(page)).focus
    world.gone = true; await back(page)
    return first === 'h1 Recipe 30' && (await state(page)).focus === 'h1 Recipes'
  },
  'Back returns to the followed link, in view': async ({ page }) => {
    const y = await follow(page); await back(page); const s = await state(page)
    return s.focus === 'a Recipe 30' && s.y === y && s.inView
  },
  'Back with a longer list keeps the link in view': async ({ page, world }) => {
    await follow(page); world.added = true; await back(page); const s = await state(page)
    return s.focus === 'a Recipe 30' && s.inView
  },
  'Forward restores the recipe scroll': async ({ page }) => {
    await follow(page); await page.evaluate(() => scrollTo(0, 300)); await wait(page)
    await back(page); await page.goForward(); await wait(page)
    const s = await state(page); return s.h1 === 'Recipe 30' && s.y === 300
  },
  'the second of two quick links stands, app kept': async ({ page, world }) => {
    for (const first of ['Recipe 2', 'Bare']) {
      world.delay = { 'recipe-2.html': 900, 'bare.html': 900 }
      // Both clicks from inside the page: WebKit under Playwright holds a second call back until the first answer is in.
      await page.evaluate((name) => {
        const a = (text) => [...document.links].find((l) => l.textContent === text)
        const about = a('About')
        a(name).click()
        setTimeout(() => about.click(), 100)
      }, first)
      await wait(page, 1600)
      const s = await state(page)
      if (!(s.url === 'about.html' && s.h1 === 'About' && s.title === 'About' && s.kept)) return false
      await back(page)
    }
    return true
  },
  'the address waits for the answer': async ({ page, world }) => {
    world.delay = { 'recipe-30.html': 1500 }
    await tap(page, 'Recipe 30'); await wait(page, 600)
    return (await state(page)).url === 'index.html'
  },
  '404 shows what the server sent, and Back the list': async (at) => statusThenBack(at, 404),
  '500 shows what the server sent, and Back the list': async (at) => statusThenBack(at, 500),
  'a dead connection does not leave the old page under the new address': async ({ page, world }) => {
    world.dead = 'recipe-30.html'; await follow(page); await wait(page, 700)
    return page.evaluate(() => location.pathname.endsWith('index.html') || document.querySelector('h1')?.textContent !== 'Recipes').catch(() => true)
  },
  'another lang and stylesheet arrive': async ({ page }) => {
    await follow(page, 'Italiano'); await wait(page, 500)
    return page.evaluate(() => document.documentElement.lang === 'it' && getComputedStyle(document.querySelector('h1')).fontStyle === 'italic')
  },
  'a page without the shell is loaded, and Back shows the list': async ({ page }) => {
    await follow(page, 'Bare'); await wait(page, 500); const s = await state(page)
    await back(page); await wait(page, 400)
    return s.h1 === 'Bare' && !s.kept && (await state(page)).h1 === 'Recipes'
  },
  'a fragment link stays in this document, unswapped': async ({ page }) => {
    await page.evaluate(() => { window.main = document.querySelector('main') })
    await link(page, 'To the end').click(); await wait(page)
    return page.evaluate(() => location.hash === '#end' && window.main === document.querySelector('main'))
  },
  'a download downloads, and the next link still swaps': async ({ page, log }) => {
    await Promise.all([page.waitForEvent('download', { timeout: 5000 }), link(page, 'Download').click()]); await wait(page, 500)
    const s = await state(page); if (!(log.downloads === 1 && s.h1 === 'Recipes' && s.url === 'index.html')) return false
    await follow(page, 'About'); await wait(page, 500); const next = await state(page); return next.h1 === 'About' && next.kept
  },
  'another origin raises no error': async ({ page, log }) => { await link(page, 'Elsewhere').click(); await wait(page, 700); return log.errors.length === 0 },
  'a POST form is sent as a POST': async ({ page, log }) => { await page.getByRole('button', { name: 'Send' }).click(); await wait(page, 700); return log.posts === 1 },
  'a reload the app asks for loads the page': async ({ page }) => {
    await follow(page); await page.evaluate(() => { setTimeout(() => location.reload()) }); await wait(page, 800)
    const s = await state(page); return s.h1 === 'Recipe 30' && !s.kept
  },
}

async function run(browser, base, version, names, source) {
  const result = {}
  for (const name of names) {
    const at = await open(browser, base, version, { source })
    try { result[name] = await checks[name](at) } catch (e) { result[name] = false }
    await at.context.close()
  }
  return result
}

const engines = process.env.ENGINES?.split(',') ?? ['chromium', 'firefox', 'webkit']
const part = process.env.PART

await probe('swap', async ({ page: first, base, engine, see, expect }) => {
  const browser = first.context().browser()
  if (part !== 'remove') {
    for (const version of ['real', 'repaired', 'swap']) {
      const { page, context, world } = await open(browser, base, version)
      const listY = await follow(page)
      const at = async (stage) => see(`${version} ${stage}`, { ...await state(page), nextTab: await nextTab(page, engine) })
      see(`${version} list scroll when leaving`, listY)
      await at('1 followed')
      // The Tab above moved focus; leave and return from a fresh visit.
      await page.evaluate(() => { document.activeElement.blur(); scrollTo(0, 300) }); await wait(page)
      await back(page); await at('2 back')
      await page.goForward(); await wait(page); await at('3 forward')
      await page.reload(); await wait(page); await at('4 reload')
      await context.close()

      for (const how of ['keyboard', 'pointer']) {
        const v = await open(browser, base, version)
        await follow(v.page, 'Recipe 30', how); const forward = await state(v.page)
        await back(v.page); const s = await state(v.page)
        see(`${version} ${how}: ring on forward, ring on Back`, { forward: [forward.focus, forward.ring], back: [s.focus, s.ring, s.inView] })
        await v.context.close()
      }
      for (const change of ['gone', 'added']) {
        const v = await open(browser, base, version)
        const y = await follow(v.page); v.world[change] = true; await back(v.page)
        see(`${version} Back, list ${change} (left at ${y})`, { ...await state(v.page), nextTab: await nextTab(v.page, engine) })
        await v.context.close()
      }
      {
        const v = await open(browser, base, version)
        v.world.delay = { 'recipe-30.html': 2000 }
        await link(v.page, 'Recipe 30').evaluate((a) => { a.scrollIntoView(); a.click() }); await wait(v.page, 1000)
        see(`${version} one second into a slow answer`, { address: v.page.url().split('/').pop(), ...await v.page.evaluate(() => ({ h1: document.querySelector('h1').textContent, busy: document.querySelectorAll('[aria-busy], progress, [role=status]').length, transition: !!window.navigation?.transition })).catch((e) => ({ page: e.message.split('\n')[0] })) })
        await v.context.close()
      }
      for (const [label, set] of [['404', { status: ['recipe-30.html', 404] }], ['dead', { dead: 'recipe-30.html' }]]) {
        const v = await open(browser, base, version)
        Object.assign(v.world, set); await follow(v.page); await wait(v.page, 700)
        see(`${version} ${label}`, await state(v.page).catch(() => ({ browserPage: v.page.url().split('/').pop() })))
        await v.context.close()
      }
      for (const [label, act] of [
        ['modified click', (p) => link(p, 'Recipe 2').click({ modifiers: ['ControlOrMeta'] })],
        ['target', (p) => link(p, 'New window').click()],
        ['download', (p) => link(p, 'Download').click()],
        ['other origin', (p) => link(p, 'Elsewhere').click()],
        ['fragment', (p) => link(p, 'To the end').click()],
        ['GET form', async (p) => { await p.fill('input', 'x'); await p.press('input', 'Enter') }],
        ['POST form', (p) => p.getByRole('button', { name: 'Send' }).click()],
      ]) {
        const v = await open(browser, base, version)
        await act(v.page); await wait(v.page, 900)
        const s = await state(v.page)
        see(`${version} ${label}`, { url: s.url, h1: s.h1, sameDocument: s.kept, ...v.log })
        await v.context.close()
      }
      see(`${version} checks failed`, Object.entries(await run(browser, base, version, Object.keys(checks), script)).filter(([, ok]) => !ok).map(([n]) => n))
    }
    for (const way of ['location.reload()', 'location.replace(location.href)']) {
      const source = `addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); history.pushState(null, '', a.href); ${way} })`
      const v = await open(browser, base, 'swap', { source })
      await link(v.page, 'Bare').click(); await wait(v.page, 900); await back(v.page); await wait(v.page, 400)
      const s = await state(v.page)
      see(`pushState, then ${way} onto a page with no script, then Back`, { url: s.url, h1: s.h1 })
      await v.context.close()
    }
    // Where the focus call sits, on Back to a list that has grown above the link and to one that has not, and on Forward.
    const call = 'navigation.transition.finished.then(() => target.focus({ preventScroll: !link }), () => {})'
    for (const line of [call, 'target.focus()', 'target.focus({ preventScroll: true })', 'event.scroll(); target.focus({ preventScroll: !link })']) {
      const source = script.replace(call, line)
      const got = {}
      for (const change of ['same', 'added']) {
        const v = await open(browser, base, 'swap', { source })
        const y = await follow(v.page); v.world[change] = true; await back(v.page); const s = await state(v.page)
        got[`Back, list ${change}`] = { leftAt: y, endsAt: s.y, linkInView: s.inView }
        await v.context.close()
      }
      const v = await open(browser, base, 'swap', { source })
      await follow(v.page); await v.page.evaluate(() => scrollTo(0, 300)); await wait(v.page); await back(v.page); await v.page.goForward(); await wait(v.page)
      got['Forward, recipe left at 300'] = (await state(v.page)).y
      await v.context.close()
      see(line === call ? 'after the navigation has finished' : `in the handler: ${line}`, got)
    }
  }
  if (part !== 'compare') {
    const FIVE = ['404 shows what the server sent, and Back the list', '500 shows what the server sent, and Back the list']
    const RACE = 'the second of two quick links stands, app kept'
    const LINK = ['Back returns to the followed link, in view', 'Back with a longer list keeps the link in view']
    const REAL = [...FIVE, 'another lang and stylesheet arrive', 'a page without the shell is loaded, and Back shows the list']
    const HEAD = 'heading has focus where there is no link to return to'
    const without = {
      'the title': ['document.title = next.title', '', ['title follows', RACE]],
      'the menu': ["document.querySelector('nav[aria-label=Menu]').replaceWith(next.querySelector('nav[aria-label=Menu]'))", '', ['menu mark follows']],
      'the heading focus': ["link || document.querySelector('main h1')", 'link || document.body', [HEAD]],
      'the return to the link': ["event.navigationType === 'traverse' && ", 'false && ', LINK],
      'preventScroll on the heading': ['{ preventScroll: !link }', '', ['Forward restores the recipe scroll']],
      'the wait for the navigation to finish': ['navigation.transition.finished.then(() => target.focus({ preventScroll: !link }), () => {})', 'target.focus({ preventScroll: !link })', ['Back with a longer list keeps the link in view', 'Forward restores the recipe scroll']],
      'the signal': [', { signal: event.signal }', '', [RACE]],
      'the aborted test': ['if (event.signal.aborted) throw error', '', [RACE]],
      'precommit': ['precommitHandler: event.cancelable ? get : undefined, ', '', ['the address waits for the answer', ...FIVE]],
      'the dress test': ['if (dress(next) === mine) return next', 'return next', REAL],
      'leaving': ['leaving || ', '', REAL],
      'canIntercept': ['!event.canIntercept || ', '', ['another origin raises no error']],
      'hashChange': ['event.hashChange || ', '', ['a fragment link stays in this document, unswapped']],
      'the download test': ["event.sourceElement?.hasAttribute('download') || ", '', ['a download downloads, and the next link still swaps']],
      'formData': ['event.formData || ', '', ['a POST form is sent as a POST']],
      'the reload test': [" || event.navigationType === 'reload'", '', ['a reload the app asks for loads the page']],
    }
    // Engines differ in what they forgive; a repair stays if one of them needs it.
    const WAIT = 'the wait for the navigation to finish'
    const HELD = 'the address waits for the answer'
    const NOSHELL = 'a page without the shell is loaded, and Back shows the list'
    const DEAD = 'a dead connection does not leave the old page under the new address'
    if (engine === 'chromium') { without[WAIT][2] = ['Forward restores the recipe scroll']; without.precommit[2] = [RACE, HELD, ...FIVE, NOSHELL] }
    if (engine === 'firefox') { without[WAIT][2] = []; without.precommit[2] = [RACE, HELD] }
    if (engine === 'webkit') {
      without[WAIT][2] = ['Back with a longer list keeps the link in view']; without.precommit[2] = [RACE, HELD, ...FIVE, DEAD, NOSHELL]
      without['the signal'][2] = []; without.canIntercept[2] = []
    }
    for (const [label, [from, to, breaks]] of Object.entries(without)) {
      if (!script.includes(from)) throw new Error(`not in the script: ${from}`)
      const got = Object.entries(await run(browser, base, 'swap', Object.keys(checks), script.replace(from, to))).filter(([, ok]) => !ok).map(([n]) => n)
      expect(`without ${label}`, got, breaks)
    }
    expect('with everything', Object.entries(await run(browser, base, 'swap', Object.keys(checks), script)).filter(([, ok]) => !ok).map(([n]) => n), [])
  }
  see('script lines without comments and blanks', script.split('\n').filter((l) => l.trim() && !l.trim().startsWith('//')).length)
}, { engines })
