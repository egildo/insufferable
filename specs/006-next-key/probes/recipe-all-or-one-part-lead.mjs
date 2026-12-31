// Runs the markup of recipes/all-or-one-part.md itself, taken out of the file: the page of folds, the exception for a quiz,
// and the lines that follow the address into a tab panel. Each has a control that must come out the other way.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const recipe = readFileSync(new URL('../recipes/all-or-one-part.md', import.meta.url), 'utf8').replaceAll('/node_modules/insufferable/dist', '/dist')
const [page1, panel] = [...recipe.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1])
const lines = panel.slice(panel.indexOf('<style>'))
const quiz = recipe.match(/```css\n([\s\S]*?)```/)[1]
const long = 'Spain, where the paste is cooked longest and set in a shallow tin lined with paper'
const tail = '<div style="block-size: 2000px"></div>'
const wait = (page) => page.waitForTimeout(300)

for (const css of [false, true]) await probe(`the page of folds, ${css ? 'with' : 'without'} the kit's stylesheet`, async ({ page, base, blank, see, expect }) => {
  const make = (html) => blank(html, { css })
  const state = () => page.evaluate(() => ({ open: [...document.querySelectorAll('details')].map((d) => d.open), y: Math.round(scrollY) }))
  const title = () => page.evaluate(() => { const t = document.querySelectorAll('summary')[2].getBoundingClientRect(); return t.top >= 0 && t.bottom <= innerHeight })
  for (const [name, html] of [['one word', page1], ['a long title', page1.replace('<summary>Spain', `<summary>${long}`)]]) for (const margin of [true, false]) {
    await make((margin ? html : html.replace(/details :target.*\n/, '')) + tail)
    await page.click('a'); await wait(page)
    expect(`${name}, margin ${margin}: Spain opens, title in view`, [(await state()).open, await title()], [[false, false, true], margin || css]) // the kit's stylesheet keeps the room itself
  }
  await make(page1.replace('<div id="spain">', '<div>').replace('<details>\n    <summary>Spain', '<details id="spain">\n    <summary>Spain') + tail)
  await page.click('a'); await wait(page); expect('control, the id on the details: opens nothing', (await state()).open, [false, false, false])

  await make(page1 + tail); await page.click('a'); await wait(page)
  await page.locator('summary').nth(2).click(); await page.click('a'); await wait(page); expect('the same link again', (await state()).open, [false, false, true])
  await page.locator('summary').nth(0).click(); expect('Portugal too', (await state()).open, [true, false, true])
  await page.goBack(); await wait(page); expect('Back: the address, the folds, the top', [page.url().split('/').pop(), await state()], ['blank.html', { open: [true, false, true], y: 0 }])
  await page.goForward(); await wait(page); see('Forward', await state())
  await page.locator('summary').nth(1).click(); await page.reload(); await wait(page); see('reload at #spain, all three open', await state())
  await make(page1); await page.locator('summary').nth(0).click(); await page.reload(); await wait(page); expect('reload with no fragment, Portugal opened by hand: closed', (await state()).open, [false, false, false])

  const printed = () => page.$$eval('details p', (all) => all.map((p) => p.checkVisibility()))
  for (const [name, html, want] of [['the rule', page1, [true, true, true]], ['control, no rule', page1.replace(/@media print.*\n/, ''), [css, css, css]],
    ['a quiz', page1.replace('</style>', `${quiz}</style>`).replace('<details>', '<details class="answers">'), [false, true, true]]]) {
    await make(html); await page.emulateMedia({ media: 'print' }); expect(`print media, ${name}`, await printed(), want); await page.emulateMedia({ media: 'screen' })
  }
}, { viewport: { width: 320, height: 700 } })

const passage = (n) => `<div id="p${n}"><h2>Passage ${n}</h2><p style="block-size: 900px">Text.</p><p id="t${n}">Target ${n}</p><button id="b${n}">in ${n}</button><p style="block-size: 900px"></p></div>`
const tabs = (script) => `<p><a id="go" href="#t3">See it</a> <a id="bad" href="#%E0">bad</a></p><insufferable-tabs><button type="button" aria-controls="p1">One</button><button type="button" aria-controls="p2">Two</button><button type="button" aria-controls="p3">Three</button></insufferable-tabs>${[1, 2, 3].map(passage).join('')}${script}`
const shipped = '<script type="module" src="/dist/components/tabs.js"></script>'

await probe('the lines for a panel', async ({ page, base, blank, engine, see, expect }) => {
  const ready = async () => { await page.waitForFunction(() => document.querySelector('[role=tab]')); await wait(page) }
  const front = () => page.evaluate(() => [1, 2, 3].find((n) => !document.getElementById(`p${n}`).hidden))
  const target = () => page.evaluate(() => { const t = document.getElementById('t3'), top = t.getBoundingClientRect().top; return t.checkVisibility() && top >= -1 && top < innerHeight })
  const one = () => page.click('[aria-controls=p1]')
  const open = async (script) => { await page.goto('about:blank'); await blank(tabs(script)); await ready() }
  for (const [name, script, follows] of [['control, as shipped', shipped, false], ['the lines', lines, true]]) {
    const want = follows ? 3 : 1
    await open(script); await page.click('#go'); await wait(page); expect(`${name}: the link`, [await front(), await target()], [want, follows])
    if (follows) { await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); expect('the next Tab', await page.evaluate(() => document.activeElement.id), 'b3') }
    await one(); await wait(page); expect(`${name}: tab One stays chosen`, await front(), 1)
    await page.evaluate(() => scrollTo(0, 0)); await page.click('#go'); await wait(page); expect(`${name}: the same link again`, [await front(), await target()], [want, follows])
    await page.goto('about:blank'); await page.goto(`${base}/blank.html#t3`); await ready(); expect(`${name}: a fresh visit`, [await front(), await target()], [want, follows])
    await page.goto('about:blank'); await page.goto(`${base}/blank.html#%E0`); await ready(); await page.click('#go'); await wait(page); expect(`${name}: after a visit at #%E0`, await front(), want)
    await page.emulateMedia({ media: 'print' }); expect(`${name}: panels on paper`, await page.$$eval('[role=tabpanel]', (all) => all.filter((p) => p.checkVisibility()).length), follows ? 3 : 1); await page.emulateMedia({ media: 'screen' })
  }
  // What the lines still do, for good or ill.
  await open(lines); await page.click('#go', { modifiers: ['ControlOrMeta'] }); await wait(page); expect('a link opened in a new tab leaves this page alone', await front(), 1)
  for (const extra of page.context().pages()) if (extra !== page) await extra.close()
  await page.evaluate(() => document.querySelector('#go').addEventListener('click', (e) => e.preventDefault(), { once: true })); await page.click('#go'); await wait(page); expect('a cancelled link', await front(), 1)
  await page.click('#go'); await wait(page); await one(); await wait(page); await page.goBack(); await wait(page); see('link, tab One, Back: panel, hash', [await front(), await page.evaluate(() => location.hash)])
  await page.goForward(); await wait(page); see('Forward: panel, target in view', [await front(), await target()])
  await one(); await wait(page); await page.reload(); await ready(); expect('link, tab One, reload: panel', await front(), 3)
  await page.evaluate(() => scrollTo(0, 300)); await wait(page); await page.reload(); await ready(); { const y = await page.evaluate(() => Math.round(scrollY)); if (engine === 'chromium') see('scrolled to 300, reload: scrollY', y); else expect('scrolled to 300, reload: at the target, not at 300', [y !== 300, await target()], [true, true]) }
  await one(); await wait(page); await page.evaluate(() => history.replaceState(null, '', '?x=1' + location.hash)); await wait(page); expect('tab One, then the app rewrites the address and keeps #t3: panel', await front(), 3)
  await one(); await wait(page); await page.evaluate(() => history.replaceState(null, '', location.pathname)); await wait(page); expect('control, the fragment dropped: panel', await front(), 1)
  await open(lines); await page.evaluate(() => document.addEventListener('command', (e) => e.preventDefault(), true)); await page.click('#go'); await wait(page); see('an app that refuses: panel', await front())
}, { viewport: { width: 800, height: 700 } })

// A reload at #spain, ten times for each place she may have been. Chromium is uneven, so only what never varied is judged.
await probe('the page of folds, reloaded', async ({ page, base, blank, engine, see, expect }) => {
  const spain = () => page.evaluate(() => document.querySelectorAll('details')[2].open)
  for (const [name, html] of [['no scroll', page1], ['a tall page', page1 + tail]]) for (const top of [false, true]) {
    await blank(html, { css: false })
    let arrived = 0, reloaded = 0, again = 0
    for (let i = 0; i < 10; i++) {
      await page.goto('about:blank'); await page.goto(`${base}/blank.html#spain`); await wait(page); if (await spain()) arrived++
      if (top) await page.evaluate(() => scrollTo(0, 0))
      await wait(page); await page.reload(); await wait(page); if (await spain()) reloaded++
      await page.click('a'); await wait(page); if (await spain()) again++
    }
    const where = `${name}, ${top ? 'gone back to the top' : 'left at the passage'}`
    expect(`${where}: opens on arrival, and by the link after the reload`, [arrived, again], [10, 10])
    if (engine !== 'chromium') expect(`${where}: opens on reload`, reloaded, 10)
    else if (top) expect(`${where}: opens on reload`, reloaded, 0)
    else see(`${where}: opens on reload, of 10`, reloaded)
  }
}, { viewport: { width: 1000, height: 700 } })

const nest = (levels) => levels ? `<insufferable-tabs><button type="button" aria-controls="a${levels}">A</button><button type="button" aria-controls="b${levels}">B</button></insufferable-tabs><div id="a${levels}"><p>Other</p></div><div id="b${levels}">${nest(levels - 1)}</div>` : '<p id="deep">Deep</p><p style="block-size: 900px"></p>'
const nearest = lines.replace(/const behind = .*/, "const behind = [target?.closest('[role=tabpanel][hidden]')].filter(Boolean)")
await probe('the panel as printed, and panels inside panels', async ({ page, base, blank, see, expect }) => {
  const shows = (id) => page.evaluate((id) => { const e = document.getElementById(id), r = e.getBoundingClientRect(); return e.checkVisibility() && r.top >= -1 && r.top < innerHeight }, id)
  const ready = async () => { await page.waitForFunction(() => document.querySelector('[role=tab]')); await wait(page) }
  await blank(panel); await ready()
  expect('as printed: the jar is behind', await shows('jar'), false)
  await page.click('a'); await wait(page); expect('as printed: the link shows it', await shows('jar'), true)
  for (const [name, script, first] of [['control, the nearest panel only', nearest, false], ['the lines', lines, true]]) for (const levels of [2, 3]) {
    const label = `${name}, ${levels} deep`
    await page.goto('about:blank'); await blank(`<a href="#deep">Deep</a>${nest(levels)}${script}`); await ready()
    await page.click('a'); await wait(page); expect(`${label}: one follow`, await shows('deep'), first)
    if (!first) continue
    await page.click(`[aria-controls=a${levels}]`); await wait(page); expect(`${label}: the outer tab A stays chosen`, await shows('deep'), false)
    await page.click('a'); await wait(page); expect(`${label}: the same link again`, await shows('deep'), true)
    await page.click(`[aria-controls=a${levels}]`); await page.reload(); await ready(); expect(`${label}: reload`, await page.locator('#deep').isVisible(), true)
    await page.goto('about:blank'); await page.goto(`${base}/blank.html#deep`); await ready(); expect(`${label}: a fresh visit`, await shows('deep'), true)
    await page.goto('about:blank'); await page.goto(`${base}/blank.html`); await ready(); await page.click('a'); await wait(page); await page.goBack(); await wait(page)
    see(`${label}: Back leaves it showing`, await page.locator('#deep').isVisible())
    await page.click(`[aria-controls=a${levels}]`); await page.goForward(); await wait(page); expect(`${label}: Forward`, await page.locator('#deep').isVisible(), true)
  }
  // The script never comes: written by hand, hidden keeps the passage out of reach.
  await page.route('**/dist/components/tabs.js', (route) => route.abort())
  for (const [name, html, want] of [['no hidden in the markup', panel, true], ['hidden by hand', panel.replace('id="in-a-jar"', 'id="in-a-jar" hidden'), false]]) {
    await blank(html); await wait(page); await page.click('a'); await wait(page); expect(`no script, ${name}: the link shows the jar`, await shows('jar'), want)
  }
}, { viewport: { width: 800, height: 700 } })
