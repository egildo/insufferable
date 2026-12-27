// A link that loads a page, against the same link swapping <main>: what each browser does for nothing.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const dir = '/specs/006-next-key/probes/reading-page-or-view'
const index = readFileSync(new URL('./reading-page-or-view/index.html', import.meta.url), 'utf8')

// The server side of the search: q=twelve gives twelve recipes, anything else none.
const results = async (route) => {
  const q = new URL(route.request().url()).searchParams.get('q')
  const n = q === 'twelve' ? 12 : 0
  const items = index.match(/^ {2}<li>.*$/gm).slice(0, n).join('\n')
  const html = index.replace('<title>Recipes', `<title>${n} results for ${q}`)
    .replace(/<ul>[\s\S]*<\/ul>/, `<p data-count>${n} results for ${q}</p>\n<ul>\n${items}\n</ul>`)
  await route.fulfill({ contentType: 'text/html', body: html })
}

await probe('page or view', async ({ page: first, base, engine, see, expect }) => {
  const browser = first.context().browser()
  const tabKey = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const open = async (version, extra = {}) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 600 }, ...extra })
    await context.addInitScript((v) => {
      window.VERSION = v
      addEventListener('pageshow', (e) => { window.persisted = e.persisted })
    }, version)
    const page = await context.newPage()
    page.on('pageerror', (e) => console.log(`  page error: ${e.message}`))
    await page.goto(`${base}${dir}/index.html`)
    await page.waitForLoadState('load')
    return page
  }
  const settle = (page) => page.waitForTimeout(500)
  const describe = () => {
    const a = document.activeElement
    return !a || a === document.body ? 'body' : `${a.localName}${a.textContent ? ` "${a.textContent.trim().slice(0, 24)}"` : `[${a.type ?? ''}]`}`
  }
  const state = async (page) => {
    const now = await page.evaluate((d) => ({
      url: location.pathname.split('/').pop(), h1: document.querySelector('h1').textContent, title: document.title.replace(' · Notebook', ''),
      focus: new Function(`return (${d})()`)(), y: Math.round(scrollY), field: document.querySelector('input').value, fromMemory: window.persisted,
    }), describe.toString())
    await page.keyboard.press(tabKey)
    now.nextTab = await page.evaluate(describe)
    return now
  }
  const follow = async (page) => {
    await page.fill('input', 'typed')
    const link = page.getByRole('link', { name: 'Recipe 20', exact: true })
    await link.evaluate((a) => { a.scrollIntoView({ block: 'center' }); a.focus({ preventScroll: true }) })
    const y = await page.evaluate(() => Math.round(scrollY))
    await page.keyboard.press('Enter')
    await settle(page)
    return y
  }
  // Scroll the recipe down before leaving it, so that Forward and reload have something to restore.
  const down = async (page) => { await page.evaluate(() => scrollTo(0, 300)); await settle(page) }

  for (const version of ['documents', 'push', 'intercept', 'repaired']) {
    if (version === 'intercept') see('has the Navigation API', await first.evaluate(() => 'navigation' in window))
    const v = version === 'documents' ? undefined : version
    for (const stage of ['followed', 'back', 'forward', 'reload']) {
      const page = await open(v)
      const listY = await follow(page)
      if (stage !== 'followed') {
        await down(page)
        if (stage === 'reload') await page.reload()
        else {
          await page.goBack(); await settle(page)
          if (stage === 'forward') { await page.goForward(); await settle(page) }
        }
        await settle(page)
      }
      const now = await state(page)
      see(`${version} ${stage} (list was at ${listY})`, now)
      if (version === 'repaired') {
        const want = { followed: ['Recipe 20', 0], back: ['Recipes', listY], forward: ['Recipe 20', 300], reload: ['Recipe 20', 300] }[stage]
        expect(`${stage}: heading and scroll`, [now.h1, now.y], want)
        expect(`${stage}: title follows`, now.title, want[0])
      }
      // The case that must come out the other way: the bare swap keeps the wrong title.
      if (version === 'push' && stage === 'followed') expect('bare swap keeps the list title', now.title, 'Recipes')
      await page.context().close()
    }
    const page = await open(v)
    const tabs = []
    page.context().on('page', (p) => tabs.push(p))
    await page.getByRole('link', { name: 'Recipe 20', exact: true }).click({ modifiers: ['ControlOrMeta'] })
    await page.waitForTimeout(1500)
    see(`${version} modified click`, { newTabs: tabs.length, hereNow: await page.evaluate(() => document.querySelector('h1').textContent) })
    await page.context().close()
  }

  // Back to the list with the recipe reached by pointer, for a list whose scroll came from the wheel and not from focus.
  for (const v of [undefined, 'push', 'intercept', 'repaired']) {
    const page = await open(v)
    await page.getByRole('link', { name: 'Recipe 20', exact: true }).click(); await settle(page)
    see(`${v ?? 'documents'} pointer click`, await page.evaluate((d) => ({ focus: new Function(`return (${d})()`)(), y: scrollY }), describe.toString()))
    await page.context().close()
  }

  const off = await open(undefined, { javaScriptEnabled: false })
  await off.getByRole('link', { name: 'Recipe 20', exact: true }).click(); await settle(off)
  see('script off, after the link', await off.title())
  await off.goBack(); await settle(off)
  see('script off, after Back', await off.title())
  await off.context().close()

  for (const [label, v, extra] of [['documents'], ['intercept', 'intercept'], ['list swapped, nothing added', undefined, false], ['list swapped, with role=status', undefined, true]]) {
    for (const q of ['twelve', 'none']) {
      const page = await open(v)
      await page.context().route('**/index.html?*', results)
      if (extra !== undefined) {
        await page.evaluate((s) => { window.STATUS = s }, extra)
        await page.addScriptTag({ url: `${base}${dir}/search.js`, type: 'module' })
      }
      await page.fill('input', q)
      await page.press('input', 'Enter')
      await page.waitForTimeout(1000)
      see(`search ${label}, ${q}`, await page.evaluate((d) => ({
        title: document.title, focus: new Function(`return (${d})()`)(), field: document.querySelector('input').value,
        items: document.querySelectorAll('main li').length,
        countInPage: document.querySelector('[data-count]')?.textContent ?? null,
        liveRegion: document.querySelector('[role=status], [aria-live]')?.textContent ?? null,
      }), describe.toString()))
      await page.context().close()
    }
  }

  // The kit's demo: Recipes, Pantry and Notes as tabs.
  const demo = await (await browser.newContext({ viewport: { width: 390, height: 600 } })).newPage()
  await demo.goto(`${base}/dev/demo.html`)
  await demo.waitForFunction(() => customElements.get('insufferable-tabs'))
  const where = () => demo.evaluate(() => ({
    hash: location.hash, title: document.title, history: history.length, y: Math.round(scrollY),
    selected: document.querySelector('[role=tab][aria-selected=true]').textContent.trim(), typed: document.querySelector('#pantry input[placeholder]').value,
  }))
  await demo.getByRole('tab', { name: /Pantry/ }).click()
  await demo.fill('#pantry input[placeholder]', 'Portugal')
  await demo.getByRole('tab', { name: /Notes/ }).click()
  await demo.getByRole('tab', { name: /Pantry/ }).click()
  see('demo, Pantry to Notes and back', await where())
  await demo.reload(); await demo.waitForFunction(() => customElements.get('insufferable-tabs')); await settle(demo)
  see('demo, after reload', await where())
  await demo.goto(`${base}/dev/demo.html#pantry`); await demo.reload(); await settle(demo)
  see('demo, address ending #pantry', await where())
  await demo.goBack(); await settle(demo)
  see('demo, Back', await demo.evaluate(() => location.href.split('/').pop()))
}, { viewport: { width: 390, height: 600 } })
