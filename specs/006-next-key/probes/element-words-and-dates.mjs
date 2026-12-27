// Who speaks when the author of a page forgets a word, writes a phrase wrong for two, or passes a date that is not one?
// ONLY=promise,phrase,bidi,dates,temporal picks a part. The Polish phrases have not been read by a translator.
import { probe } from './browser.mjs'

const only = (process.env.ONLY ?? 'promise,phrase,bidi,dates,temporal').split(',')
const script = (names) => names.map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
const up = async (page, names) => { for (const n of names) await page.waitForFunction((t) => customElements.get(t), `insufferable-${n}`); await page.waitForTimeout(60) }
const listen = (page) => {
  const said = []
  page.on('console', (m) => said.push(`${m.type()}: ${m.text()}`))
  page.on('pageerror', (e) => said.push(`error: ${e.message}`))
  return said
}
// The engine's own tree in Chromium; elsewhere Playwright's computation, which is not the engine's.
async function names(page, engine, ax, roles) {
  if (engine !== 'chromium') return ax('body')
  const cdp = await page.context().newCDPSession(page)
  const { nodes } = await cdp.send('Accessibility.getFullAXTree')
  return nodes.filter((n) => !n.ignored && roles.includes(n.role?.value)).map((n) => `${n.role.value} "${n.name?.value ?? ''}"${n.description?.value ? ` (${n.description.value})` : ''}`).join(', ')
}

// ---------- 1. the promise: each module with all its words, then with none
const sign = (label) => `<insufferable-icon name="home"${label ? ` aria-label="${label}"` : ''}></insufferable-icon>`
const cases = {
  calendar: { roles: ['button'], html: (w) => `<insufferable-calendar value="2026-12-07" ${w ? 'previous="Previous month" next="Next month"' : ''}></insufferable-calendar>`, mods: ['calendar', 'icon'], filter: (s) => s.split(', ').slice(0, 2).join(', ') },
  combobox: { roles: ['combobox', 'listbox', 'status'], html: (w) => `<insufferable-combobox ${w ? 'results="Results: {n}" empty="No matches"' : ''}><label>Fruit <input list="l"></label><datalist id="l"><option value="Apple"><option value="Pear"></datalist></insufferable-combobox>`, mods: ['combobox'] },
  icon: { roles: ['button', 'image'], html: (w) => `<button>${sign(w && 'Home')}</button>`, mods: ['icon'] },
  menu: { roles: ['button', 'menu', 'menuitem'], html: (w) => `<button id="o" commandfor="m" command="toggle-popover">${w ? 'Actions' : sign()}</button><insufferable-menu id="m" popover><button>${w ? 'Copy' : sign()}</button></insufferable-menu>`, mods: ['menu', 'icon'], open: '#o' },
  shell: { roles: ['complementary', 'main', 'button', 'toolbar', 'separator'], html: (w) => `<insufferable-shell><insufferable-toolbar class="dock" aria-orientation="vertical" ${w ? 'aria-label="Panes"' : ''}><button aria-expanded="true" aria-controls="s">${sign()}${w ? '<span>Tree</span>' : ''}</button></insufferable-toolbar><aside class="pane" id="s" ${w ? 'aria-labelledby="st"' : ''}><h2 id="st">Structure</h2></aside><insufferable-splitter aria-controls="s"></insufferable-splitter><main class="pane" ${w ? 'aria-label="Document"' : ''}>x</main></insufferable-shell>`, mods: ['shell', 'toolbar', 'splitter', 'icon'] },
  splitter: { roles: ['splitter', 'separator'], html: (w) => `<div style="display:flex"><aside id="s" ${w ? 'aria-labelledby="st"' : ''} style="min-inline-size:100px;max-inline-size:200px"><h2 id="st">Structure</h2></aside><insufferable-splitter aria-controls="s"></insufferable-splitter></div>`, mods: ['splitter'] },
  table: { roles: ['grid', 'table', 'checkbox'], html: (w) => `<insufferable-table><table ${w ? 'aria-label="Fruit"' : ''}><thead><tr><th><input type="checkbox" ${w ? 'aria-label="Select all"' : ''}></th><th>Variety</th></tr></thead><tbody><tr><td><input type="checkbox" ${w ? 'aria-label="Select Champion"' : ''}></td><td>Champion</td></tr></tbody></table></insufferable-table>`, mods: ['table'] },
  tabs: { roles: ['tablist', 'tab', 'tabpanel'], html: (w) => `<insufferable-tabs ${w ? 'aria-label="Fruit"' : ''}><button id="t" aria-controls="p" aria-selected="true">One</button></insufferable-tabs><div id="p">x</div>`, mods: ['tabs'] },
  toolbar: { roles: ['toolbar', 'button'], html: (w) => `<insufferable-toolbar ${w ? 'aria-label="Format"' : ''}><button>${w ? 'Bold' : sign()}</button></insufferable-toolbar>`, mods: ['toolbar', 'icon'] },
  tooltip: { roles: ['button', 'tooltip'], html: (w) => `<button interestfor="h" ${w ? 'aria-label="Search"' : ''}>${sign()}</button><insufferable-tooltip id="h" popover="hint">Search the record</insufferable-tooltip>`, mods: ['tooltip', 'icon'] },
  tree: { roles: ['tree', 'treeitem'], html: (w) => `<insufferable-tree ${w ? 'aria-label="Structure"' : ''}><ul><li><span>${w ? 'Walls' : sign()}</span></li></ul></insufferable-tree>`, mods: ['tree', 'icon'] },
}
if (only.includes('promise')) await probe('the promise: with every word, then with none', async ({ page, engine, blank, see, expect, ax }) => {
  const said = listen(page)
  for (const [name, c] of Object.entries(cases)) for (const words of [true, false]) {
    said.length = 0
    await blank(c.html(words) + script(c.mods))
    await up(page, c.mods)
    if (c.open) await page.locator(c.open).click()
    if (name === 'combobox') { await page.locator('input').pressSequentially('p'); await page.waitForTimeout(50) }
    const label = `${name} ${words ? 'with words' : 'without'}`
    const tree = await names(page, engine, ax, c.roles)
    see(label, c.filter ? c.filter(tree) : tree)
    if (words) expect(`${label}: console`, said, [])
    else expect(`${label}: console`, said.length, name === 'calendar' ? 1 : 0)
  }
}, { viewport: { width: 1000, height: 700 } })

// ---------- 2. the phrase
const fruit = ['a1', 'b1', 'b2', 'c1', 'c2', 'c3', 'c4', 'c5'].concat(Array.from({ length: 14 }, (_, i) => `d${i}`))
const box = (attrs, lang = 'en', opts = fruit) => `<div lang="${lang}"><insufferable-combobox ${attrs}><label>Fruit <input list="l"></label><datalist id="l">${opts.map((o) => `<option value="${o}">`).join('')}</datalist></insufferable-combobox></div>${script(['combobox'])}`
// Typing that leaves 0, 1, 2, 5 and 22 of the 22 options.
const typed = { 0: 'zz', 1: 'a', 2: 'b', 5: 'c', 22: '' }
const status = (page) => page.evaluate(() => document.querySelector('[role=status]').textContent)
async function type(page, text) {
  const input = page.locator('input')
  await input.fill(text || 'x')
  if (!text) await input.fill('')
  await page.waitForTimeout(20)
}
if (only.includes('phrase')) await probe('the phrase in the status line', async ({ page, blank, see, expect }) => {
  for (const [lang, phrase] of [['en', 'Results: {n}'], ['pl', 'Liczba wyników: {n}'], ['ar', 'النتائج: {n}']]) {
    await blank(box(`results="${phrase}" empty="—"`, lang))
    await up(page, ['combobox'])
    const got = {}
    for (const [n, text] of Object.entries(typed)) { await type(page, text); got[n] = await status(page) }
    see(lang, got)
    expect(`${lang}: nothing in the status line at 0`, got[0], '')
  }
  await type(page, 'zz')
  see('at 0, the list', await page.evaluate(() => [...document.querySelectorAll('[role=listbox] > li')].map((li) => `${li.getAttribute('role')}: ${li.textContent}`)))
  await blank(box(''))
  await up(page, ['combobox'])
  await type(page, 'zz')
  expect('no words, at 0: list open, status', await page.evaluate(() => [document.querySelector('[role=listbox]').matches(':popover-open'), document.querySelector('[role=status]').textContent]), [false, ''])
  // tabularius: a line of the app's own, as a disabled option, while it reads
  await blank(box('filter="none" results="{n} results"', 'en', []))
  await up(page, ['combobox'])
  await page.evaluate(() => document.querySelector('input').addEventListener('input', () => { document.querySelector('datalist').innerHTML = '<option value="" label="Reading the record…" disabled>' }, { capture: true }))
  await page.locator('input').pressSequentially('a')
  await page.waitForTimeout(30)
  see('a disabled line of the app, counted', await status(page))
  const formats = await page.evaluate(() => Object.fromEntries(['en', 'pl', 'ar', 'ar-EG', 'ar-SA', 'fa', 'he', 'de'].map((l) => [l, [22, 12345].map((n) => new Intl.NumberFormat(l).format(n)).join(' | ')])))
  see('Intl.NumberFormat', formats)
  see('a malformed lang', await page.evaluate(() => ['en_US', 'english!', ''].map((l) => { try { new Intl.NumberFormat(l || undefined); return `${JSON.stringify(l)} fine` } catch (e) { return `${JSON.stringify(l)} ${e.name}` } })))
  const said = listen(page)
  await blank(`<div lang="en_US"><insufferable-calendar value="2026-12-07" previous="P" next="N"></insufferable-calendar></div>${script(['calendar', 'icon'])}`)
  await up(page, ['calendar'])
  see('calendar under lang="en_US": days drawn', await page.locator('td button').count())
  see('console', said)
})

// ---------- 3. a name in another script, with a count
const hosts = {
  tab: (n) => `<insufferable-tabs aria-label="x"><button aria-controls="p" aria-selected="true">${n} <data value="3">3</data></button></insufferable-tabs><div id="p">x</div>`,
  button: (n) => `<button>${n} <data value="3">3</data></button>`,
  'tree row, bare': (n) => `<insufferable-tree aria-label="x"><ul><li><span>${n} <data value="3">3</data></span></li></ul></insufferable-tree>`,
  summary: (n) => `<details><summary>${n} <data value="3">3</data></summary>x</details>`,
}
if (only.includes('bidi')) await probe('a name from the other direction, then a count', async ({ page, blank, see, expect }) => {
  for (const [lang, name] of [['he', 'חבוש'], ['ar', 'سفرجل'], ['en (control)', 'Quince']]) for (const [host, html] of Object.entries(hosts)) {
    const got = {}
    for (const bdi of [false, true]) {
      await blank(html(bdi ? `<bdi>${name}</bdi>` : name) + script(['tabs', 'tree']))
      await up(page, ['tabs', 'tree'])
      // Right: the figure is drawn after the name, to its right in a left-to-right page.
      got[bdi ? 'bdi' : 'bare'] = await page.evaluate((name) => {
        const data = document.querySelector('data')
        const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
        let node
        while ((node = walk.nextNode()) && !node.data.includes(name));
        const range = document.createRange()
        range.setStart(node, node.data.indexOf(name)); range.setEnd(node, node.data.indexOf(name) + name.length)
        return data.getBoundingClientRect().left >= range.getBoundingClientRect().right - 1 ? 'right' : 'WRONG SIDE'
      }, name)
    }
    see(`${lang} · ${host}`, got)
    expect(`${lang} · ${host} with bdi`, got.bdi, 'right')
  }
})

// ---------- 4. dates that are not dates
if (only.includes('dates')) await probe('a date that is not one', async ({ page, blank, see, expect }) => {
  const said = listen(page)
  const draw = async (attrs) => {
    said.length = 0
    await blank(`<insufferable-calendar ${attrs} previous="P" next="N"></insufferable-calendar>${script(['calendar', 'icon'])}`)
    await up(page, ['calendar'])
    return page.evaluate(() => ({ title: document.querySelector('h2').textContent, chosen: document.querySelector('[aria-selected=true] button')?.value ?? null, days: document.querySelectorAll('td button').length, unavailable: document.querySelectorAll('td button[aria-disabled]').length, nonsense: /NaN|Invalid/.test(document.querySelector('insufferable-calendar').innerHTML) }))
  }
  await page.clock.setFixedTime('2026-12-27T12:00:00Z')
  for (const attrs of ['value="2026-11-02"', 'value="02/11/2026"', 'value="2026-02-30"', 'value="nonsense"', 'month="2026-13"', 'month="2026-11" min="2026-11-10"', 'month="2026-11" min="2026-11-9"', 'month="2026-11" max="30.11.2026"', 'month="2026-11" min="2026-11-20" max="2026-11-10"', 'month="2026-11" firstday="Monday"']) {
    const got = await draw(attrs)
    see(attrs, got)
    expect(`${attrs}: silent, no NaN`, [said, got.nonsense], [[], false])
  }
  // the platform's own field, given the same mistakes
  said.length = 0
  await blank('<input type="date" id="a" min="2026-11-9" value="2026-11-02"><input type="date" id="b" value="02/11/2026">')
  await page.waitForTimeout(100)
  see('native date field', await page.evaluate(() => ({ underflowWithBadMin: a.validity.rangeUnderflow, badValueBecomes: b.value })))
  see('native date field, console', said)
  // words written a moment after the element is in the page, as a script that builds it might
  said.length = 0
  await blank(script(['calendar', 'icon']))
  await up(page, ['calendar'])
  await page.evaluate(() => { const c = document.createElement('insufferable-calendar'); document.body.append(c); c.setAttribute('previous', 'P'); c.setAttribute('next', 'N') })
  await page.waitForTimeout(50)
  expect('words set just after appending: warned although both buttons are named', [said.length, await page.locator('header button[aria-label]').count()], [1, 2])
  see('dates.js on nonsense', await page.evaluate(async () => {
    const d = await import('/dist/dates.js')
    return { addDays: d.addDays('nonsense', 1), addMonths: d.addMonths('x', 1), shiftMonths: d.shiftMonths('nonsense', 1), isDate: d.isDate('nonsense') }
  }))
}, { timezoneId: 'Europe/Rome' })

// ---------- 5. the platform's own
if (only.includes('temporal')) await probe('what day is it tomorrow, at 00:30 in Rome', async ({ page, blank, see }) => {
  await page.clock.setFixedTime('2027-01-15T00:30:00+01:00')
  await blank('')
  see('tomorrow', await page.evaluate(async () => {
    const { addDays } = await import('/dist/dates.js')
    const now = new Date()
    const local = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    const out = {
      'Date says it is': String(now).slice(0, 24),
      'toISOString slice, meant as today': now.toISOString().slice(0, 10),
      'kit, from that slice': addDays(now.toISOString().slice(0, 10), 1),
      'kit, from local parts': addDays(local, 1),
      Temporal: typeof globalThis.Temporal,
    }
    if (globalThis.Temporal) {
      out['Temporal from the faked instant'] = Temporal.Instant.fromEpochMilliseconds(Date.now()).toZonedDateTimeISO(Temporal.Now.timeZoneId()).toPlainDate().add({ days: 1 }).toString()
      out['Temporal.Now (does the fake clock reach it?)'] = Temporal.Now.plainDateISO().toString()
      try { Temporal.PlainDate.from('2026-02-30', { overflow: 'reject' }); out.reject = 'accepted' } catch (e) { out.reject = e.name }
      try { out['from nonsense'] = Temporal.PlainDate.from('nonsense').toString() } catch (e) { out['from nonsense'] = e.name }
      out['from 2026-02-30, default'] = (() => { try { return Temporal.PlainDate.from('2026-02-30').toString() } catch (e) { return e.name } })()
    }
    return out
  }))
}, { timezoneId: 'Europe/Rome' })
