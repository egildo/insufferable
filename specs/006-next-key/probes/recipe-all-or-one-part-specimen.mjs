// The five arrangements of recipes/all-or-one-part.html, one errand at a time.
// SHOTS=<folder> also takes a screenshot at 1280 and at 390. Run: node <this file>
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const at = '/specs/006-next-key/recipes/all-or-one-part.html'
const words = ['paiolo', 'chinois', 'spurtle']
const links = ['all-es', 'fold-es', 'one-es', 'tab-es']

// The first line of the Spanish passage: for the tabs, the panel.
const look = (page, id) => page.evaluate((id) => {
  const e = document.getElementById(id), r = e.getBoundingClientRect()
  return { shown: e.checkVisibility({ contentVisibilityAuto: true }) && r.height > 0, inWindow: r.height > 0 && r.top >= -1 && r.top + 20 <= innerHeight, top: Math.round(r.top) }
}, id)
const open = (page, base) => page.goto(base + at).then(() => page.waitForFunction(() => customElements.get('insufferable-tabs')))
// Which of the unusual words are drawn (innerText leaves out what is not rendered, but not what content-visibility skips, so ask each paragraph).
const drawn = (page) => page.evaluate((words) => words.filter((w) => [...document.querySelectorAll('p')].some((p) => p.textContent.includes(w) && p.checkVisibility({ contentVisibilityAuto: true }) && p.getBoundingClientRect().height > 0)), words)

await probe('all or one part', async ({ page, base, engine, see, expect }) => {
  const browser = page.context().browser()
  await page.setViewportSize({ width: 1280, height: 700 })
  await open(page, base)
  for (const w of words) expect(`"${w}" occurs once`, await page.evaluate((w) => document.body.textContent.split(w).length - 1, w), 1)
  expect('ids are unique', await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.length - new Set(ids).size }), 0)

  // 1. links
  for (const id of links) {
    await open(page, base)
    await page.click(`a[href="#${id}"]`)
    await page.waitForTimeout(300)
    const followed = await look(page, id)
    await page.goto('about:blank')
    await page.goto(`${base}${at}#${id}`)
    await page.waitForFunction(() => customElements.get('insufferable-tabs'))
    await page.waitForTimeout(500)
    const fresh = await look(page, id)
    see(`#${id} followed, fresh`, [followed, fresh])
    if (id === 'tab-es') see('fresh #tab-es: scrolled to', await page.evaluate(() => ({ scrollY: Math.round(scrollY), heading: [...document.querySelectorAll('h2')].filter((h) => h.getBoundingClientRect().top < 100).at(-1)?.textContent ?? 'top of page', tabsTop: Math.round(document.querySelector('insufferable-tabs').getBoundingClientRect().top) })))
    const want = id !== 'tab-es'
    expect(`#${id} followed: shown, in window`, [followed.shown, followed.inWindow], [want, want])
    expect(`#${id} fresh: shown, in window`, [fresh.shown, fresh.inWindow], [want, want])
  }

  // 2. no script
  {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 700 } })
    const p = await context.newPage()
    await p.goto(base + at)
    const shown = async () => Object.fromEntries(await Promise.all(['all', 'fold', 'one', 'tab'].map(async (k) => [k, (await Promise.all(['pt', 'it', 'es'].map(async (c) => (await p.locator(`#${k}-${c}`).isVisible()) && c))).filter(Boolean).join(' ')])))
    expect('no script: passages shown', await shown(), { all: 'pt it es', fold: 'pt', one: 'pt', tab: 'pt it es' })
    await p.click('#tab-es-button')
    expect('no script: after pressing Spain tab', (await shown()).tab, 'pt it es')
    expect('no script: tab roles', await p.locator('[role=tab]').count(), 0)
    await p.locator('details').nth(2).locator('summary').click()
    expect('no script: a fold still opens', await p.locator('#fold-es').isVisible(), true)
    await p.goto('about:blank')
    await p.goto(`${base}${at}#tab-es`)
    await p.waitForTimeout(300)
    expect('no script: the tab link lands on the panel', await p.evaluate(() => { const r = document.getElementById('tab-es').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight }), true)
    await context.close()
  }

  // 3. paper, with the page's rule and without
  for (const rule of [true, false]) {
    await page.unrouteAll()
    if (!rule) await page.route(`**${at}`, async (route) => {
      const response = await route.fetch()
      const body = await response.text()
      const stripped = body.replace(/@media print \{ details::details-content[^\n]*\n/, '\n')
      if (stripped === body) throw new Error('print rule not stripped')
      await route.fulfill({ response, body: stripped })
    })
    await page.emulateMedia({ media: 'screen' })
    await open(page, base)
    expect(`screen: words drawn (rule ${rule})`, await drawn(page), [])
    await page.emulateMedia({ media: 'print' })
    await page.waitForTimeout(200)
    expect(`print media, rule ${rule}: words drawn`, await drawn(page), rule ? ['paiolo', 'chinois'] : [])
    if (engine === 'chromium') {
      const dir = mkdtempSync(join(tmpdir(), 'ins-pdf-'))
      await page.pdf({ path: join(dir, 'p.pdf'), format: 'A4' })
      const text = execFileSync('pdftotext', [join(dir, 'p.pdf'), '-'], { encoding: 'utf8' })
      rmSync(dir, { recursive: true })
      expect(`PDF, rule ${rule}: words`, words.filter((w) => text.includes(w)), rule ? ['paiolo', 'chinois'] : [])
    }
  }
  await page.unrouteAll()
  await page.emulateMedia({ media: 'screen' })

  // 4 and 6. comparing, and width
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 700 })
    await open(page, base)
    // Separate folds: open Spain. The group allows one; tabs show one.
    await page.locator('details:not([name])', { hasText: 'Spain' }).locator('summary').click()
    const d = await page.evaluate(() => {
      const top = (e) => e.getBoundingClientRect().top + scrollY
      const gap = (a, b) => (a.checkVisibility({ contentVisibilityAuto: true }) && b.checkVisibility({ contentVisibilityAuto: true }) ? Math.round(top(b) - top(a)) : null)
      const inside = (id) => document.getElementById(id).querySelector('data') ?? document.getElementById(id)
      const all = (k) => document.getElementById(`all-${k}`).parentElement.querySelector('data')
      const cells = (k) => document.querySelector(`td data[data-sugar=${k}]`)
      const table = document.querySelector('table')
      return {
        all: gap(all('pt'), all('es')),
        folds: gap(inside('fold-pt'), inside('fold-es')),
        group: gap(inside('one-pt'), inside('one-es')),
        tabs: gap(document.querySelector('#tab-pt data'), document.querySelector('#tab-es data')),
        table: gap(cells('pt'), cells('es')),
        tableBox: [Math.round(table.getBoundingClientRect().width), Math.round(table.getBoundingClientRect().height), table.getBoundingClientRect().right <= innerWidth],
        sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        page: document.documentElement.scrollHeight,
      }
    })
    see(`${width}: PT to ES sugar, px`, d)
    for (const k of ['all', 'folds', 'table']) see(`${width}: both in one 700 px window, ${k}`, d[k] !== null && d[k] < 680)
    expect(`${width}: group and tabs cannot show both`, [d.group, d.tabs], [null, null])
    expect(`${width}: table inside the window, page not sideways`, [d.tableBox[2], d.sideways], [true, 0])
    if (process.env.SHOTS && engine === 'chromium' && width !== 320) {
      await open(page, base)
      await page.screenshot({ path: join(process.env.SHOTS, `all-or-one-${width}.png`), fullPage: true })
    }
  }

  // 5. keyboard. WebKit on a Mac skips links on plain Tab, so it takes Alt+Tab.
  await page.setViewportSize({ width: 1280, height: 700 })
  await open(page, base)
  // A button after everything marks the end: headless Firefox otherwise leaves the focus on the last stop.
  await page.evaluate(() => document.body.append(Object.assign(document.createElement('button'), { id: 'end', type: 'button', textContent: 'end' })))
  await page.locator('nav a').last().focus()
  const stops = []
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
    const stop = await page.evaluate(() => {
      const e = document.activeElement
      if (!e || e === document.body || e === document.documentElement) return null
      return `${e.closest('section')?.querySelector('h2').textContent}: ${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''} ${e.tagName === 'DIV' ? '' : e.textContent.trim().slice(0, 12)}`
    })
    if (!stop || stop.includes('#end')) break
    stops.push(stop.trim())
  }
  see('stops after the link row', stops)
  expect('stops per arrangement', ['Everything', 'Separate', 'Folds', 'Tabs', 'A table'].map((h) => stops.filter((s) => s.startsWith(h)).length), [0, 3, 3, 2, 0])
})
