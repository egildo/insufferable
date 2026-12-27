// Every element waking under a person who has already started: act with the module held, release it, look again.
// ONLY=act,press,hide,again picks parts; ENGINES=webkit picks engines.
import { probe } from './browser.mjs'

const parts = (process.env.ONLY ?? 'act,tick,press,hide,again').split(',')
const lines = (n, text = 'A line of the text being read.') => Array.from({ length: n }, (_, i) => `<p>${i + 1}. ${text}</p>`).join('')
const icon = (name, more = '') => `<insufferable-icon name="${name}" ${more}></insufferable-icon>`

const menu = `<button id="opener" commandfor="edit" command="toggle-popover">Edit ${icon('chevron-down')}</button>
<insufferable-menu id="edit" popover><button id="cut">Cut</button><button id="copy">Copy</button><hr><button disabled>Paste</button></insufferable-menu><button id="after">after</button>`
const toolbar = `<button id="before">before</button><insufferable-toolbar aria-label="Format"><button id="bold" class="plain" aria-pressed="false">Bold</button><button id="italic" class="plain" aria-pressed="true">Italic</button><button id="clear" class="plain">Clear</button></insufferable-toolbar><button id="after">after</button>`
const disclosure = (hidden = '') => `<insufferable-toolbar aria-label="Panes"><button id="n" aria-expanded="false" aria-controls="notes">Notes</button></insufferable-toolbar><div id="notes" ${hidden}><textarea id="note"></textarea></div><p id="mark">below</p>`
const tree = (b = '') => `<insufferable-tree aria-label="Structure"><ul>
<li aria-expanded="true"><span>Envelope</span><ul><li aria-selected="true"><span>Name</span></li></ul></li>
<li ${b}><span>How the total is made</span><ul>${Array.from({ length: 30 }, (_, i) => `<li id="r${i + 1}"><span>Row ${i + 1}</span></li>`).join('')}</ul></li></ul></insufferable-tree><p id="mark">After the tree.</p>${lines(20)}`
const shell = `<insufferable-shell style="block-size:600px">
<insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Left panes"><button id="ds" aria-expanded="true" aria-controls="structure">Structure</button><button id="dl" aria-expanded="false" aria-controls="log">Print log</button></insufferable-toolbar>
<aside class="pane" id="structure" aria-labelledby="st"><header><h2 id="st">Structure</h2></header><textarea id="ta" aria-label="Note" rows="4"></textarea>${lines(30)}</aside>
<insufferable-splitter aria-controls="structure"></insufferable-splitter>
<aside class="pane" id="log" aria-labelledby="lt"><header><h2 id="lt">Print log</h2></header><textarea id="tl" aria-label="Log note"></textarea></aside>
<main class="pane" aria-labelledby="dt"><header><h1 id="dt">The bill</h1></header><p id="mark">The main text.</p></main></insufferable-shell>`
const split = (now = '') => `<div style="display:flex;block-size:400px;gap:13px"><aside class="pane" id="structure" aria-label="Structure" style="inline-size:322px;min-inline-size:200px;max-inline-size:500px"><textarea id="ta" aria-label="Note"></textarea></aside><insufferable-splitter aria-controls="structure" ${now}></insufferable-splitter><main class="pane" style="flex:1"><p id="mark">The main text.</p></main></div>`
const tooltip = `<button id="s" class="plain" aria-label="Search" interestfor="hint">${icon('search')}</button><insufferable-tooltip id="hint" popover="hint">Search the notebook</insufferable-tooltip><button id="after">after</button>`
const icons = `<button id="s">${icon('search')} Search</button> <button id="h">${icon('heart', 'aria-label="Favourite"')}</button><p id="mark">below</p>`
const calendar = `<insufferable-calendar previous="Previous" next="Next" value="2026-11-02"><label>Day <input type="date" id="d" name="d"></label></insufferable-calendar>${lines(30)}<p id="mark">The paragraph being read.</p>${lines(30)}`
const tabs = `<insufferable-tabs aria-label="Fruit"><button id="t1" aria-controls="p1">Apple</button><button id="t2" aria-controls="p2">Pear</button><button id="t3" aria-controls="p3">Quince</button></insufferable-tabs>${[1, 2, 3].map((n) => `<div id="p${n}">Panel ${n}. ${'Words of a panel. '.repeat(20)}</div>`).join('')}<p id="mark">after the panels</p>`

await probe('upgrade', async ({ page, base, blank, engine, see, expect }) => {
  let mode = 'pass', held = []
  await page.route('**/dist/components/*.js', async (r) => {
    if (mode === '404') return r.fulfill({ status: 404, body: '' })
    if (mode === 'hold') await new Promise((done) => held.push(done))
    await r.continue()
  })
  let html = ''
  await page.route('**/u.html', (r) => r.fulfill({ contentType: 'text/html', body: html }))
  const doc = (body, mods, head = '') => `<!doctype html><html lang="en"><meta charset="utf-8"><title>u</title><link rel="stylesheet" href="/dist/insufferable.css">${head}<body>${body}<i id="end"></i>${mods.map((m) => `<script type="module" src="/dist/components/${m}.js"></script>`).join('')}`
  const load = async (body, mods, how = 'hold', head = '') => {
    await page.goto('about:blank'); mode = how; held = []; html = doc(body, mods, head)
    await page.goto(`${base}/u.html`, { waitUntil: 'commit' })
    await page.waitForSelector('#end', { state: 'attached' })
    await page.waitForFunction(() => document.styleSheets.length > 0)
    if (how === 'hold') while (held.length < mods.length) await page.waitForTimeout(20)
    else if (how === 'pass') await defined(mods)
    await page.waitForTimeout(100)
  }
  const defined = async (mods) => { await page.waitForFunction((m) => m.every((n) => customElements.get(`insufferable-${n}`)), mods); await page.waitForTimeout(300) }
  const release = async (mods) => { mode = 'pass'; held.forEach((done) => done()); await defined(mods) }
  const focus = () => page.evaluate(() => { const e = document.activeElement; return e.id || e.getAttribute('aria-label') || e.tagName })
  const visible = (sel) => page.evaluate((s) => document.querySelector(s)?.checkVisibility() ?? 'gone', sel)
  const top = (sel) => page.evaluate((s) => Math.round(document.querySelector(s).getBoundingClientRect().top), sel)
  const left = (sel) => page.evaluate((s) => Math.round(document.querySelector(s).getBoundingClientRect().left), sel)
  const attr = (sel, a) => page.evaluate(([s, a]) => document.querySelector(s)?.getAttribute(a) ?? null, [sel, a])
  const value = (sel) => page.evaluate((s) => document.querySelector(s)?.value ?? 'gone', sel)
  const press = async (...keys) => { for (const k of keys) { await page.keyboard.press(k); await page.waitForTimeout(80) } }
  const at = (sel) => page.evaluate((s) => document.querySelector(s).focus(), sel)

  // By coordinates: page.click and page.hover wait for animation frames, which WebKit may not run while a module is held.
  const middle = (sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] }, sel)
  const hover = async (sel) => page.mouse.move(...(await middle(sel)))

  if (parts.includes('act')) {
    await page.setViewportSize({ width: 1200, height: 700 })
    // menu
    const open = () => page.evaluate(() => document.querySelector('#edit').matches(':popover-open'))
    for (const [how, inside] of [['menu, focus on the opener', false], ['menu, she has tabbed to an item', true]]) {
      await load(menu, ['menu'])
      await at('#opener'); await press('Enter'); if (inside) await at('#cut')
      see(`${how}: before`, { open: await open(), focus: await focus() })
      await release(['menu'])
      see(`${how}: after`, { open: await open(), focus: await focus() })
      await press('ArrowDown'); see(`${how}: after Down`, { open: await open(), focus: await focus() })
      expect(`${how}: Down moves along the menu`, await focus() === 'copy', inside)
      if (!inside) { await press('Tab'); see(`${how}: then Tab`, { open: await open(), focus: await focus() }); await at('#opener'); await press('Escape', 'Enter'); see(`${how}: Escape, Enter`, { open: await open(), focus: await focus() }) }
    }
    await load(menu, ['menu'], 'pass'); expect('control: menu from the start is closed', await open(), false)
    await at('#opener'); await press('ArrowDown'); expect('control: Down opens on the first item', await focus(), 'cut')

    // toolbar
    await load(toolbar, ['toolbar'])
    await at('#clear'); await release(['toolbar'])
    see('toolbar: after', { focus: await focus(), tabindex: await attr('#clear', 'tabindex'), stop: await attr('#bold', 'tabindex') })
    await press('ArrowLeft'); see('toolbar: Left', await focus())
    expect('toolbar: the focused button lost the tab stop', await attr('#clear', 'tabindex'), '-1')
    await load(toolbar, ['toolbar']); await at('#clear'); await release(['toolbar']); await at('#after'); await press('Shift+Tab'); see('toolbar: back in from below lands on', await focus())
    for (const [how, hidden] of [['target not hidden in the markup', ''], ['target hidden in the markup', 'hidden']]) {
      await load(disclosure(hidden), ['toolbar'])
      const was = await visible('#note'); if (was === true) { await at('#note'); await page.keyboard.type('two bruised') }
      const y = await top('#mark'); await release(['toolbar'])
      see(`disclosure, ${how}`, { visibleBefore: was, visibleAfter: await visible('#note'), focus: await focus(), value: await value('#note'), moved: (await top('#mark')) - y })
      expect(`disclosure, ${how}: visible after`, await visible('#note'), false)
    }

    // tree
    for (const [how, b] of [['parent without aria-expanded', ''], ['control, aria-expanded="true" written', 'aria-expanded="true"']]) {
      await load(tree(b), ['tree'])
      await page.evaluate(() => document.querySelector('#r20').scrollIntoView({ block: 'center' }))
      const before = { row: await visible('#r20 > span'), rowTop: await top('#r20'), markTop: await top('#mark'), scrollY: await page.evaluate(() => Math.round(scrollY)) }
      await release(['tree'])
      see(`tree, ${how}: before`, before)
      expect(`tree, ${how}: the row read is still there`, await visible('#r20 > span'), b !== '')
      see(`tree, ${how}: after`, { row: await visible('#r20 > span'), rowTop: await top('#r20'), markTop: await top('#mark'), scrollY: await page.evaluate(() => Math.round(scrollY)), focus: await focus() })
    }

    // shell
    const mods = ['toolbar', 'splitter', 'shell']
    for (const [width, field] of [[900, '#ta'], [1200, '#tl'], [1200, '#ta']]) {
      await page.setViewportSize({ width, height: 700 })
      await load(shell, mods)
      await at(field); await page.keyboard.type('two bruised')
      const x = await left('#mark'), was = { structure: await visible('#structure'), log: await visible('#log') }
      await release(mods)
      const after = { focus: await focus(), fieldVisible: await visible(field), structure: await visible('#structure'), log: await visible('#log'), mainMoved: (await left('#mark')) - x }
      await page.keyboard.type(' two more')
      expect(`shell ${width}px, ${field}: the next words land`, (await value(field)).endsWith('two more'), width === 1200 && field === '#ta')
      see(`shell ${width}px, typing in ${field}`, { before: was, after, value: await value(field) })
    }
    await page.setViewportSize({ width: 900, height: 700 })
    await load(shell, mods, 'pass'); expect('control: narrow from the start, both panes closed', [await visible('#structure'), await visible('#log')], [false, false])
    await page.setViewportSize({ width: 1200, height: 700 })
    await load(shell, mods, 'pass'); expect('control: wide from the start, the markup', [await visible('#structure'), await visible('#log')], [true, false])

    // splitter
    for (const [how, now] of [['no value written', ''], ['aria-valuenow="80" written', 'aria-valuenow="80"']]) {
      await load(split(now), ['splitter'])
      await at('#ta'); await page.keyboard.type('half a word')
      const x = await left('#mark'), w = await page.evaluate(() => document.querySelector('#structure').offsetWidth)
      await release(['splitter'])
      see(`splitter, ${how}`, { focus: await focus(), value: await value('#ta'), width: [w, await page.evaluate(() => document.querySelector('#structure').offsetWidth)], mainMoved: (await left('#mark')) - x })
    }
    // Playwright's WebKit stops answering when the module arrives under a held button, so it is left out.
    if (engine !== 'webkit') {
    await load(split(), ['splitter'])
    const box = await page.locator('insufferable-splitter').boundingBox(), sx = box.x + box.width / 2, sy = box.y + box.height / 2
    await page.mouse.move(sx, sy); await page.mouse.down(); await page.mouse.move(sx + 60, sy)
    await release(['splitter']); const w0 = await page.evaluate(() => document.querySelector('#structure').offsetWidth)
    await page.mouse.move(sx + 120, sy); await page.mouse.up()
    see('splitter, pointer already held on it', { widthAtRelease: w0, widthAfterMoreDrag: await page.evaluate(() => document.querySelector('#structure').offsetWidth), selection: await page.evaluate(() => String(getSelection()).length) })
    }

    // tooltip
    // No pointer under a held module in Playwright's WebKit: the mouse call never returns.
    for (const how of engine === 'webkit' ? ['keyboard focus'] : ['keyboard focus', 'pointer at rest']) {
      await load(tooltip, ['tooltip'])
      if (how === 'keyboard focus') await at('#s'); else await hover('#s')
      await page.waitForTimeout(600); const was = await visible('#hint')
      await release(['tooltip']); await page.waitForTimeout(700)
      const now = await visible('#hint')
      see(`tooltip, ${how}`, { before: was, after: now, focus: await focus(), describedby: await attr('#s', 'aria-describedby') })
      if (how === 'pointer at rest') { await page.mouse.move(400, 400); await page.mouse.move(0, 0); await hover('#s'); await page.waitForTimeout(700); see('tooltip, out and in again', await visible('#hint')) }
    }

    // icon
    await load(icons, ['icon'])
    await at('#s'); const iy = await top('#mark'); await release(['icon'])
    see('icon', { focus: await focus(), moved: (await top('#mark')) - iy, hidden: await attr('#s insufferable-icon', 'aria-hidden'), labelledRole: await attr('#h insufferable-icon', 'role') })

    // calendar round a date field
    await load(calendar, ['calendar', 'icon'])
    await at('#d'); await page.locator('#d').evaluate((e) => { e.value = '2026-11-19' })
    const cy = await top('#mark'); await release(['calendar', 'icon'])
    expect('calendar: the date field inside is gone', await visible('#d'), 'gone')
    see('calendar, date field focused', { field: await visible('#d'), value: await value('#d'), focus: await focus(), moved: (await top('#mark')) - cy })
    await load(calendar, ['calendar', 'icon'])
    await page.evaluate(() => scrollTo(0, document.querySelector('#mark').offsetTop - 100))
    const ry = await top('#mark'); await release(['calendar', 'icon'])
    see('calendar, reading below it', { markTop: [ry, await top('#mark')], scrollY: await page.evaluate(() => Math.round(scrollY)) })
    await load(calendar, ['calendar', 'icon'], 'pass'); expect('control: calendar from the start has no date field', await visible('#d'), 'gone')
  }

  if (parts.includes('tick')) {
    // Ticked before the module: two rows, or the header's box alone.
    const table = `<insufferable-table><table aria-label="y"><thead><tr><th><input type="checkbox" id="all" aria-label="Select all"></th><th>Variety</th></tr></thead><tbody>${[1, 2, 3].map((n) => `<tr><td><input type="checkbox" class="row" id="x${n}" aria-label="Select ${n}"></td><td>row ${n}</td></tr>`).join('')}</tbody></table></insufferable-table>`
    const boxes = () => page.evaluate(() => ({ header: all.indeterminate ? 'mixed' : all.checked, rows: [...document.querySelectorAll('.row')].map((b) => b.checked) }))
    for (const [how, ids] of [['two rows ticked', ['x1', 'x2']], ['Select all ticked', ['all']]]) {
      await load(table, ['table'])
      await page.evaluate((ids) => ids.forEach((id) => document.getElementById(id).click()), ids)
      const before = await boxes(); await release(['table']); const after = await boxes()
      see(how, { before, after })
      expect(`${how}: the header's box after`, after.header, ids[0] === 'all' ? false : 'mixed')
    }
  }

  if (parts.includes('press')) {
    await page.setViewportSize({ width: 800, height: 700 })
    for (const type of ['', 'type="button"']) {
      const form = `<form><insufferable-tabs aria-label="x"><button id="tab" ${type} aria-controls="pa">Tab</button></insufferable-tabs><div id="pa">a</div>
<insufferable-table><table aria-label="y"><thead><tr><th aria-sort="none"><button id="sort" ${type}>Name</button></th></tr></thead><tbody><tr><td>a</td></tr></tbody></table></insufferable-table>
<insufferable-toolbar aria-label="z"><button id="toggle" ${type} aria-pressed="false">Bold</button></insufferable-toolbar>
<insufferable-tree aria-label="t"><ul><li id="row"><span>Parent</span><ul><li><span>Child</span></li></ul></li></ul></insufferable-tree></form>`
      const mods = ['tabs', 'table', 'toolbar', 'tree']
      await load(form, mods)
      await page.evaluate(() => { window.sent = []; document.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); sent.push(e.submitter?.id ?? 'none') }) })
      see('painted before the module', await page.evaluate(() => performance.getEntriesByType('paint').length > 0))
      for (const sel of ['#tab', '#sort', '#toggle', '#row > span']) engine === 'webkit' ? await page.evaluate((s) => document.querySelector(s).click(), sel) : await page.mouse.click(...(await middle(sel)))
      const sent = await page.evaluate(() => sent)
      await release(mods)
      see(`early presses, ${type || 'no type'}`, { sent, after: { tabSelected: await attr('#tab', 'aria-selected'), sort: await attr('th', 'aria-sort'), pressed: await attr('#toggle', 'aria-pressed'), rowExpanded: await attr('#row', 'aria-expanded'), rowSelected: await attr('#row', 'aria-selected') } })
      expect(`early presses that sent the form, ${type || 'no type'}`, sent, type ? [] : ['tab', 'sort', 'toggle'])
    }
  }

  if (parts.includes('hide')) {
    await page.setViewportSize({ width: 800, height: 700 })
    const ways = {
      shipped: '', 'not([role])': 'insufferable-tabs:not([role]){display:none}', 'not(:defined)': 'insufferable-tabs:not(:defined){display:none}',
      'scripting: none': '@media (scripting: none){insufferable-tabs{display:none}}', 'visibility (extra)': 'insufferable-tabs:not(:defined){visibility:hidden}',
    }
    const state = () => page.evaluate(() => ({ strip: document.querySelector('insufferable-tabs').checkVisibility({ visibilityProperty: true }), wired: !!document.querySelector('[role=tab]'), panels: [1, 2, 3].filter((n) => document.getElementById('p' + n).checkVisibility()).length, p1: Math.round(document.getElementById('p1').getBoundingClientRect().top) }))
    for (const [way, css] of Object.entries(ways)) {
      const head = `<style>${css}</style>`
      await load(tabs, ['tabs'], 'pass', head); const onTime = await state()
      await load(tabs, ['tabs'], 'hold', head); await page.waitForTimeout(2000); const late = await state(); await release(['tabs']); const came = await state()
      await load(tabs, ['tabs'], '404', head); await page.waitForTimeout(500); const gone = await state()
      await blank(`<style>${css}</style><body>${tabs}<script type="module" src="/dist/components/tabs.js"></script>`)
      const context = await page.context().browser().newContext({ javaScriptEnabled: false, viewport: { width: 800, height: 700 } })
      const bare = await context.newPage(); await bare.goto(`${base}/blank.html`)
      const off = await bare.evaluate(() => ({ strip: document.querySelector('insufferable-tabs').checkVisibility({ visibilityProperty: true }), panels: [1, 2, 3].filter((n) => document.getElementById('p' + n).checkVisibility()).length, p1: Math.round(document.getElementById('p1').getBoundingClientRect().top), matchesNone: matchMedia('(scripting: none)').matches }))
      await context.close()
      const covers = way === 'shipped' || way === 'scripting: none'
      expect(`${way}: dead strip late, after a 404`, [late.strip, gone.strip], [covers, covers])
      expect(`${way}: every panel readable late, 404, off`, [late.panels, gone.panels, off.panels], [3, 3, 3])
      see(`${way}: on time`, onTime); see(`${way}: late`, late); see(`${way}: then`, { ...came, jump: came.p1 - late.p1 }); see(`${way}: 404`, gone); see(`${way}: scripting off`, off)
    }
    const table = `<form><insufferable-table><table aria-label="y"><thead><tr><th scope="col" aria-sort="none"><button id="sort">Variety</button></th><th scope="col">Kg</th></tr></thead><tbody><tr><td>Champion</td><td>12</td></tr></tbody></table></insufferable-table></form><p id="mark">below</p>`
    for (const [way, css] of Object.entries({
      shipped: '', 'display none': 'insufferable-table:not(:defined) th button{display:none}', 'visibility hidden': 'insufferable-table:not(:defined) th button{visibility:hidden}',
      'drawn as words': 'insufferable-table:not(:defined) th button{all:unset}',
    })) {
      await load(table, ['table'], 'hold', `<style>${css}</style>`)
      await page.evaluate(() => { window.sent = 0; document.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); sent++ }) })
      const before = await page.evaluate(() => ({ title: document.querySelector('th').innerText.trim(), th: Math.round(document.querySelector('th').offsetWidth), mark: Math.round(document.querySelector('#mark').getBoundingClientRect().top) }))
      await at('#sort'); const focusable = (await focus()) === 'sort'; if (focusable) await press('Enter')
      const sent = await page.evaluate(() => sent)
      await release(['table'])
      see(`sort button, ${way}`, { before, focusable, enterSendsForm: sent > 0, after: await page.evaluate(() => ({ th: Math.round(document.querySelector('th').offsetWidth), mark: Math.round(document.querySelector('#mark').getBoundingClientRect().top) })) })
    }
  }

  if (parts.includes('again')) {
    await page.setViewportSize({ width: 900, height: 700 })
    const scroll = (sel) => page.evaluate((s) => Math.round(document.querySelector(s).scrollTop), sel)
    const cases = {
      tabs: [tabs, ['tabs'], 'insufferable-tabs', async () => { await page.click('#t2'); await at('#t2') }, async () => ({ focus: await focus(), selected: await attr('#t2', 'aria-selected'), panel: await visible('#p2') })],
      table: [`<insufferable-table grid style="block-size:200px"><table aria-label="y"><thead><tr><th aria-sort="none"><button id="sort">Name</button></th><th>Pick</th></tr></thead><tbody>${Array.from({ length: 30 }, (_, i) => `<tr><td id="c${i}">row ${i}</td><td><input type="checkbox" id="x${i}"></td></tr>`).join('')}</tbody></table></insufferable-table>`, ['table'], 'insufferable-table', async () => { await page.click('#x20'); await at('#x20') }, async () => ({ focus: await focus(), checked: await page.isChecked('#x20'), scroll: await scroll('insufferable-table'), stop: await attr('#x20', 'tabindex') })],
      combobox: [`<insufferable-combobox><label>Variety <input id="v" list="l"></label><datalist id="l"><option value="Champion"><option value="Cortland"></datalist></insufferable-combobox>`, ['combobox'], 'insufferable-combobox', async () => { await at('#v'); await page.keyboard.type('C'); await press('ArrowDown') }, async () => ({ focus: await focus(), value: await value('#v'), expanded: await attr('#v', 'aria-expanded'), active: !!(await attr('#v', 'aria-activedescendant')) })],
      menu: [menu, ['menu'], 'insufferable-menu', async () => { await at('#opener'); await press('ArrowDown', 'ArrowDown') }, async () => ({ focus: await focus(), open: await page.evaluate(() => document.querySelector('#edit').matches(':popover-open')) })],
      toolbar: [toolbar, ['toolbar'], 'insufferable-toolbar', async () => { await at('#clear') }, async () => ({ focus: await focus(), stop: await attr('#clear', 'tabindex') })],
      tree: [`<div style="block-size:200px;overflow:auto" id="box">${tree('aria-expanded="true"')}</div>`, ['tree'], 'insufferable-tree', async () => { await at('#r20') }, async () => ({ focus: await focus(), stop: await attr('#r20', 'tabindex'), scroll: await scroll('#box') })],
      shell: [shell, ['toolbar', 'splitter', 'shell'], 'insufferable-shell', async () => { await page.click('#ds'); await at('#ta'); await page.keyboard.type('two bruised'); await page.locator('#structure').evaluate((e) => { e.scrollTop = 150 }) }, async () => ({ focus: await focus(), open: await visible('#structure'), value: await value('#ta'), scroll: await scroll('#structure') })],
      splitter: [split('aria-valuenow="70"'), ['splitter'], 'insufferable-splitter', async () => { await at('insufferable-splitter'); await press('ArrowRight') }, async () => ({ focus: await focus(), value: await attr('insufferable-splitter', 'aria-valuenow') })],
      tooltip: [tooltip, ['tooltip'], 'insufferable-tooltip', async () => { await at('#after'); await press('Shift+Tab'); await at('#s'); await page.hover('#s'); await page.waitForTimeout(700) }, async () => ({ focus: await focus(), shown: await visible('#hint') })],
      icon: [icons, ['icon'], '#s insufferable-icon', async () => { await at('#s') }, async () => ({ focus: await focus() })],
      calendar: [`<insufferable-calendar previous="Previous" next="Next" value="2026-11-02"></insufferable-calendar>`, ['calendar', 'icon'], 'insufferable-calendar', async () => { await at('button[value="2026-11-02"]'); await press('PageDown', 'ArrowRight') }, async () => ({ focus: await focus(), month: await attr('insufferable-calendar', 'month') })],
    }
    const canMove = await page.evaluate(() => 'moveBefore' in Element.prototype)
    see('moveBefore exists', canMove)
    // Control for what a move loses with no element of the kit: a plain box that scrolls, with a field in it.
    if (canMove) {
      await blank('<div id="w"><div id="pop" style="height:200px;overflow:auto"><textarea id="t"></textarea><div style="height:900px">x</div></div></div>')
      const moved = await page.evaluate(async () => {
        t.focus(); pop.scrollTop = 150
        document.body.moveBefore(w, null); await new Promise((d) => setTimeout(d, 300))
        return [document.activeElement.id || 'BODY', pop.scrollTop]
      })
      expect('no kit, moveBefore: focus and scroll', moved, engine === 'firefox' ? ['BODY', 150] : ['t', 0])
    }
    for (const [name, [body, mods, sel, act, snap]] of Object.entries(cases)) {
      for (const how of canMove ? ['remove and append', 'moveBefore'] : ['remove and append']) {
        await load(body, mods, 'pass'); await act(); await page.waitForTimeout(200)
        const before = await snap()
        await page.evaluate(([s, how]) => { const el = document.querySelector(s), parent = el.parentNode, next = el.nextSibling; if (how === 'moveBefore') parent.moveBefore(el, next); else { el.remove(); parent.insertBefore(el, next) } }, [sel, how])
        await page.waitForTimeout(300)
        const after = await snap()
        if (before.focus) expect(`${name}, ${how}: focus kept`, after.focus === before.focus, (how === 'moveBefore' && !(name === 'shell' && engine === 'firefox')) || name === 'icon' || name === 'tooltip')
        see(`${name}, ${how}`, Object.fromEntries(Object.keys(before).map((k) => [k, before[k] === after[k] ? before[k] : `${before[k]} -> ${after[k]}`])))
      }
    }
  }
}, { engines: (process.env.ENGINES ?? 'chromium,firefox,webkit').split(',') })
