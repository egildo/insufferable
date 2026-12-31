// The specimen "Pantry": the marks of place, in ordinary and in forced colours, and the folded menu.
import { probe } from './browser.mjs'

const dir = '/specs/006-next-key/recipes/'
const at = `${dir}place-answer-or-view.html`
const other = `${dir}place-answer-or-view/recipes.html`
const SHOTS = process.env.SHOTS
const viewport = { width: 1000, height: 700 }
const style = (page, selector) => page.$eval(selector, (e) => { const s = getComputedStyle(e); return { color: s.color, bg: s.backgroundColor, weight: s.fontWeight, line: s.textDecorationLine, thick: s.textDecorationThickness, under: `${s.borderBottomStyle} ${s.borderBottomColor}`, outline: `${s.outlineStyle} ${s.outlineColor}` } })
const rect = (page, selector) => page.$eval(selector, (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((n) => Math.round(n * 10) / 10) })

await probe('previous page, weight, forced colours', async ({ page, base, engine, see, expect, ax }) => {
  const prev = 'ul.pagination li:first-child a'
  for (const published of [false, true]) {
    const name = published ? 'published (the failing case)' : 'specimen'
    const load = async () => {
      await page.goto(base + at); await page.waitForFunction(() => document.querySelector('[role=tab]'))
      if (published) await page.$eval(prev, (a) => { a.removeAttribute('role'); a.setAttribute('href', '?page=1') })
    }
    for (const [how, act] of [
      ['click', () => page.click(prev, { force: true })],
      ['Enter', async () => { await page.focus(prev); await page.keyboard.press('Enter') }],
      ['modified click', () => page.click(prev, { force: true, modifiers: ['Meta'] })],
    ]) {
      await load(); const opened = []; const on = (p) => opened.push(p); page.context().on('page', on)
      const before = page.url()
      await act(); await page.waitForTimeout(700); page.context().off('page', on)
      // Playwright's Firefox opens no tab for a modified click, on a bare page without the kit too, so there it says nothing.
      if (engine === 'firefox' && how === 'modified click') see(`${name}, ${how}: leads somewhere`, page.url() !== before || opened.length > 0)
      else expect(`${name}, ${how}: leads somewhere`, page.url() !== before || opened.length > 0, published)
      for (const p of opened) await p.close()
    }
    await load()
    const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
    await page.focus('input[id=shelf]'); await page.keyboard.press(tab)
    expect(`${name}: Tab after the text field reaches`, await page.evaluate(() => document.activeElement.getAttribute('aria-label') ?? document.activeElement.textContent), published ? 'Previous page' : '1')
    if (engine === 'chromium') {
      const c = await page.context().newCDPSession(page)
      const { nodes } = await c.send('Accessibility.getFullAXTree'); await c.detach()
      see(`${name}: tree`, nodes.filter((n) => n.name?.value === 'Previous page' && !n.ignored).map((n) => [n.role.value, n.properties?.map((p) => `${p.name}=${p.value.value}`)]))
    } else see(`${name}: ariaSnapshot (Playwright's own)`, await ax('ul.pagination li:first-child'))
  }
  await page.goto(base + at); const one = 'ul.pagination li:nth-child(2) a'
  const current = 'ul.pagination [aria-current]'
  const kept = await rect(page, current); await page.$eval('ul.pagination li', (li) => li.remove()); const left = await rect(page, current)
  expect('left out, "1" moves toward the start', left[0] < kept[0], true); see('x of "1": item kept, item left out', [kept[0], left[0]])

  const links = 'nav[aria-label=Notebook] a'
  const boxes = () => page.$$eval(links, (a) => a.map((e) => { const r = e.getBoundingClientRect(); return [e.textContent, +r.x.toFixed(2), +r.width.toFixed(2)] }))
  await page.goto(base + at); see('Notebook links on Pantry [name, x, width]', await boxes())
  await page.goto(base + other); see('Notebook links on Recipes', await boxes())

  await page.emulateMedia({ forcedColors: 'active' }); await page.goto(base + at); await page.waitForFunction(() => document.querySelector('[role=tab]'))
  see('forced-colors matches', await page.evaluate(() => matchMedia('(forced-colors: active)').matches))
  for (const [name, current, plain] of [
    ['place', `${links}[aria-current]`, `${links}:not([aria-current])`],
    ['breadcrumb', '.breadcrumb [aria-current]', '.breadcrumb a:not([aria-current])'],
    ['pagination', one, 'ul.pagination li:nth-child(3) a'],
    ['tabs', '[role=tab][aria-selected=true]', '[role=tab][aria-selected=false]'],
    ['segmented', 'label:has(input:checked)', 'label:has(input:not(:checked))'],
    ['step', 'main ol:not([class]) li[aria-current]', 'main ol:not([class]) li:not([aria-current])'],
  ]) {
    const [a, b] = [await style(page, current), await style(page, plain)]
    const differs = Object.fromEntries(Object.keys(a).filter((k) => a[k] !== b[k]).map((k) => [k, [a[k], b[k]]]))
    see(`forced, ${name}: what differs`, differs)
    // Playwright's WebKit keeps the kit's colours under forced colours, so a mark it shows says nothing of forced colours there.
    if (name === 'place') expect('forced, the current link is underlined more thickly', a.thick !== b.thick, true)
    if (name === 'tabs' && engine !== 'webkit') expect('forced, the selected tab has a line under it and the others none to see', a.under !== b.under, true)
    if (name === 'pagination' && engine !== 'webkit') expect('forced, the current page number alone is underlined', [a.line, b.line], ['underline', 'none'])
    if (name === 'segmented' && engine !== 'webkit') expect('forced, the radio buttons of a segmented control are drawn', await page.$$eval('input[name=part]', (all) => all.map((i) => i.checkVisibility({ opacityProperty: true }) && i.getBoundingClientRect().width > 1)), [true, true])
  }
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/forced-${engine}.png`, fullPage: true })
}, { viewport })

await probe('the folded menu', async ({ page, base, engine, see, expect }) => {
  const menu = '#site-menu'
  const info = () => page.$eval(menu, (n) => { const s = getComputedStyle(n); const r = n.getBoundingClientRect(); return { position: s.position, box: [r.x, r.y, r.width, r.height].map(Math.round), border: s.borderTopStyle, padding: s.padding, margin: s.margin, bg: s.backgroundColor, color: s.color, overflow: s.overflow } })
  const trail = () => rect(page, 'nav[aria-label=Breadcrumb]').then((r) => Math.round(r[1]))
  const swap = (css) => page.evaluate((css) => { document.querySelector('style').textContent = document.querySelector('style').textContent.replace('#site-menu:not(:popover-open) { all: unset; display: block }', css) }, css)
  const styles = { essay: '#site-menu { display: block; position: static }', specimen: '#site-menu:not(:popover-open) { all: unset; display: block }', contents: '#site-menu { all: unset; display: contents }' }

  await page.goto(base + at); await page.$eval(menu, (n) => n.removeAttribute('popover'))
  const control = [await info(), await trail()]; see('control, no popover attribute at 1000', control)
  for (const [name, css] of Object.entries(styles)) {
    await page.setViewportSize({ width: 1000, height: 700 }); await page.goto(base + at); await swap(css)
    if (name === 'specimen') expect('specimen at rest equals the control', [await info(), await trail()], control)
    else see(`${name} at rest, breadcrumb y`, [await info(), await trail()])
    await page.setViewportSize({ width: 390, height: 700 }); await page.goto(base + at); await swap(css)
    await page.click('[popovertarget]'); see(`${name} open at 390`, await info())
    await page.setViewportSize({ width: 1000, height: 700 })
    see(`${name} opened narrow, widened: still open, box, breadcrumb y`, [await page.$eval(menu, (n) => n.matches(':popover-open')), await info(), await trail()])
    if (name === 'specimen') expect('widened while open: still a box of its own over the page', [(await info()).position, (await info()).border, await trail()], ['fixed', 'solid', 48])
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/widened-${name}-${engine}.png` })
  }

  await page.setViewportSize({ width: 390, height: 700 }); await page.goto(base + at)
  await page.click('[popovertarget]'); await page.click(`${menu} a >> text=All recipes`); await page.waitForURL('**/recipes.html')
  expect('menu link to another page: open on arrival', await page.$eval(menu, (n) => n.matches(':popover-open')), false)
  await page.goBack(); await page.waitForTimeout(500); see('Back: menu open again?', await page.$eval(menu, (n) => n.matches(':popover-open')))

  for (const way of ['ltr', 'rtl']) for (const width of [320, 390, 1000]) for (const path of [at, other]) {
    await page.setViewportSize({ width, height: 700 }); await page.goto(base + path)
    await page.$eval('html', (h, way) => { h.dir = way }, way)
    if (width === 320 || way === 'rtl') expect(`${way} ${width} ${path === at ? 'Pantry' : 'Recipes'}: scrollWidth`, await page.evaluate(() => document.documentElement.scrollWidth), width)
    if (SHOTS && engine === 'chromium' && way === 'rtl' && path === at) await page.screenshot({ path: `${SHOTS}/rtl-${width}.png`, fullPage: true })
  }
  await page.goto(base + at); await page.$eval('html', (h) => { h.dir = 'rtl' }); await page.waitForFunction(() => document.querySelector('[role=tab]'))
  await page.focus('[role=tab][aria-selected=true]'); await page.keyboard.press('ArrowLeft')
  expect('rtl: Left goes to the next tab', await page.$eval('[aria-selected=true]', (e) => e.textContent), 'By date')
}, { viewport })
