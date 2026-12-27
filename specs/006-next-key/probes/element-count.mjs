// count: does the number stay beside its name, and does the control keep a usable name, in every host and through a change?
// Run: node specs/006-next-key/probes/element-count.mjs [direction names zeros change narrow reach]
import { probe } from './browser.mjs'

const only = process.argv.slice(2).length ? process.argv.slice(2) : ['direction', 'names', 'zeros', 'change', 'narrow', 'reach']
const scripts = '<script type="module" src="/dist/components/tabs.js"></script><script type="module" src="/dist/components/tree.js"></script>'
const ready = (page) => page.evaluate(async () => { await Promise.all(['insufferable-tabs', 'insufferable-tree'].filter((n) => document.querySelector(n)).map((n) => customElements.whenDefined(n))); await document.fonts.ready })

// Every host the brief names. `n` is the name's markup, `c` the count element (or ''), `k` keeps ids apart.
const hosts = {
  button: (n, c, k) => `<button id="${k}">${n} ${c}</button>`,
  tab: (n, c, k) => `<insufferable-tabs aria-label="t"><button aria-controls="${k}-o">Uno</button><button id="${k}" aria-controls="${k}-p">${n} ${c}</button></insufferable-tabs><div id="${k}-o">o</div><div id="${k}-p">p</div>`,
  pill: (n, c, k) => `<insufferable-tabs class="pill" aria-label="t"><button id="${k}" aria-controls="${k}-p">${n} ${c}</button></insufferable-tabs><div id="${k}-p">p</div>`,
  summary: (n, c, k) => `<details><summary id="${k}">${n} ${c}</summary><p>x</p></details>`,
  label: (n, c, k) => `<label id="${k}"><input type="checkbox"> ${n} ${c}</label>`,
  legend: (n, c, k) => `<fieldset><legend id="${k}">${n} ${c}</legend><label><input type="checkbox"> x</label></fieldset>`,
  choices: (n, c, k) => `<fieldset class="choices"><legend>g</legend><label id="${k}"><input type="radio" name="${k}"> <span>${n}</span> <small>d</small> ${c}</label></fieldset>`,
  segmented: (n, c, k) => `<fieldset class="segmented"><legend>g</legend><label id="${k}"><input type="radio" name="${k}" checked> ${n} ${c}</label></fieldset>`,
  tree: (n, c, k) => `<insufferable-tree aria-label="r"><ul><li aria-expanded="false"><span id="${k}"><span>${n}</span> ${c}</span><ul><li><span>x</span></li></ul></li></ul></insufferable-tree>`,
  treeBare: (n, c, k) => `<insufferable-tree aria-label="r"><ul><li><span id="${k}">${n} ${c}</span></li></ul></insufferable-tree>`,
  heading: (n, c, k) => `<aside class="pane" aria-label="${k}"><header><h2 id="${k}">${n} ${c}</h2></header></aside>`,
}
const data = (v, text = v) => `<data value="${v}">${text}</data>`
// What holds today. FLEX hosts put the count in a box of its own; in the others it shares a line of text with the name.
const INLINE = ['heading', 'legend', 'pill', 'tab']
const FLEX = ['button', 'choices', 'label', 'segmented', 'summary', 'tree', 'treeBare']
const EVERY = [...FLEX, ...INLINE].sort()
const ARABIC = { rtl: [], ltr: INLINE } // Arabic-Indic figures are right-to-left themselves
const WANT = {
  bare: { plain: { count: INLINE, name: [] }, bracket: { count: INLINE, name: [] }, stop: { count: INLINE, name: FLEX } },
  css: { plain: { count: [], name: [] }, bracket: { count: [], name: [] }, stop: { count: [], name: EVERY } },
  unspacedButton: 'button "Messages 3"', unspacedTab: 'tab "Messages3"',
  gap: ['button', 'summary', 'label', 'segmented', 'tree', 'treeBare'],
  narrow: ['button', 'tab', 'choices', 'word'], page: 320,
}

// The characters of an element from left to right, line by line, as drawn (from telling-makers-tools.mjs), spaces dropped;
// and the side of the name the count stands on.
const drawn = (el) => {
  const out = []
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let node; (node = walk.nextNode());) {
    if (node.parentElement.closest('small')) continue
    for (let i = 0; i < node.length; i++) {
      const range = document.createRange(); range.setStart(node, i); range.setEnd(node, i + 1)
      const r = range.getBoundingClientRect()
      if (r.width && node.data[i].trim()) out.push({ x: r.left + r.width / 2, y: Math.round(r.top / 12), c: node.data[i], count: !!node.parentElement.closest('data') })
    }
  }
  const text = (list) => list.sort((a, b) => a.y - b.y || a.x - b.x).map((c) => c.c).join('')
  const name = out.filter((c) => !c.count), count = out.filter((c) => c.count)
  const min = Math.min(...name.map((c) => c.x)), max = Math.max(...name.map((c) => c.x))
  const side = count.every((c) => c.x > max) ? 'right' : count.every((c) => c.x < min) ? 'left' : 'inside'
  return { side, name: text(name) }
}

// ---------- 1. direction
if (only.includes('direction')) await probe('1. direction', async ({ page, blank, see, expect, engine }) => {
  const pages = { 'rtl page, Latin': ['rtl', 'Champion'], 'ltr page, Arabic': ['ltr', 'سفرجل'], 'ltr page, Latin (control)': ['ltr', 'Champion'], 'rtl page, Arabic (control)': ['rtl', 'سفرجل'] }
  const ends = { plain: () => '', bracket: (n) => n === 'Champion' ? ' (B)' : ' (ب)', stop: () => '.' }
  const repairs = { bare: {}, bdi: { bdi: true }, css: { css: true }, both: { bdi: true, css: true } }
  const table = {}
  for (const [where, [dir, word]] of Object.entries(pages)) {
    for (const [end, tail] of Object.entries(ends)) {
      const name = word + tail(word)
      for (const [repair, how] of Object.entries(repairs)) {
        const n = how.bdi ? `<bdi>${name}</bdi>` : name
        await blank(`${scripts}${how.css ? '<style>:is(button, summary, label, legend, h2, insufferable-tree li > span) > data { unicode-bidi: isolate }</style>' : ''}
          <script>document.documentElement.dir='${dir}'</script><span id="ref" dir="auto">${name}</span>
          ${Object.entries(hosts).map(([h, make]) => make(n, data('37'), h)).join('')}`)
        await ready(page)
        const ref = (await page.locator('#ref').evaluate(drawn)).name
        for (const host of Object.keys(hosts)) {
          const got = await page.locator(`#${host}`).evaluate(drawn)
          const wrong = [got.side === (dir === 'ltr' ? 'right' : 'left') ? '' : 'count', got.name === ref ? '' : 'name'].filter(Boolean).join('+') || 'ok'
          ;((table[`${where} | ${end} | ${repair}`] ??= {})[wrong] ??= []).push(host)
          if (process.env.SHOW && wrong !== 'ok') see(`    ${where}, ${end}, ${repair}, ${host}`, `${got.side} ${got.name} (alone: ${ref})`)
        }
      }
    }
  }
  for (const [key, got] of Object.entries(table)) see(`  ${key}`, got)
  // Arabic-Indic figures, as an Arabic page writes them; and a name with a full stop and no count at all
  for (const [dir, word] of [['rtl', 'Champion'], ['ltr', 'سفرجل']]) {
    await blank(`${scripts}<script>document.documentElement.dir='${dir}'</script><span id="ref" dir="auto">${word}.</span><button id="none">${word}.</button>`)
    expect(`${dir} page: a name ending in a full stop is misdrawn with no count at all`, (await page.locator('#none').evaluate(drawn)).name === (await page.locator('#ref').evaluate(drawn)).name, false)
    for (const css of ['', '<style>data { unicode-bidi: isolate }</style>']) {
      await blank(`${scripts}${css}<script>document.documentElement.dir='${dir}'</script>${Object.entries(hosts).map(([h, make]) => make(word, data(37, '٣٧'), h)).join('')}`)
      await ready(page)
      const off = []
      for (const host of Object.keys(hosts)) if ((await page.locator(`#${host}`).evaluate(drawn)).side !== (dir === 'ltr' ? 'right' : 'left')) off.push(host)
      expect(`${dir} page, ${word}, Arabic-Indic count, ${css ? 'isolated' : 'bare'}: hosts with the count misplaced`, off.sort(), css ? [] : ARABIC[dir])
    }
  }
  // what holds today
  const bad = (key, kind) => Object.entries(table[key]).filter(([w]) => w.includes(kind)).flatMap(([, h]) => h).sort()
  const all = Object.keys(table)
  expect('controls are right in every host, under every repair', all.filter((k) => k.includes('(control)')).every((k) => table[k].ok?.length === Object.keys(hosts).length), true)
  expect('with bdi, or both, nothing is wrong', all.filter((k) => /\| (bdi|both)$/.test(k)).every((k) => table[k].ok?.length === Object.keys(hosts).length), true)
  for (const where of ['rtl page, Latin', 'ltr page, Arabic']) {
    for (const end of Object.keys(ends)) {
      expect(`${where}, ${end}, bare: hosts with the count misplaced`, bad(`${where} | ${end} | bare`, 'count'), WANT.bare[end].count)
      expect(`${where}, ${end}, bare: hosts with the name misdrawn`, bad(`${where} | ${end} | bare`, 'name'), WANT.bare[end].name)
      expect(`${where}, ${end}, css: hosts with the count misplaced`, bad(`${where} | ${end} | css`, 'count'), WANT.css[end].count)
      expect(`${where}, ${end}, css: hosts with the name misdrawn`, bad(`${where} | ${end} | css`, 'name'), WANT.css[end].name)
    }
  }
}, { viewport: { width: 900, height: 900 } })

// ---------- 2. the name
const cdp = async (page) => {
  const c = await page.context().newCDPSession(page)
  const { root } = await c.send('DOM.getDocument', { depth: -1 })
  const { nodes } = await c.send('Accessibility.getFullAXTree')
  const of = async (selector) => {
    const { nodeId } = await c.send('DOM.querySelector', { nodeId: root.nodeId, selector })
    const { node } = await c.send('DOM.describeNode', { nodeId })
    const hit = nodes.find((n) => n.backendDOMNodeId === node.backendNodeId && !n.ignored)
    return hit ? `${hit.role.value} "${hit.name?.value ?? ''}"` : 'no node'
  }
  return { of }
}
// which element carries the computed name of each host
const named = { button: '#h', tab: '#h', pill: '#h', summary: '#h', label: '#h input', legend: 'fieldset:has(> #h)', choices: '#h input', segmented: '#h input', tree: 'li:has(> #h)', treeBare: 'li:has(> #h)', heading: '#h' }
const names = async ({ page, engine, ax }, selector) => engine === 'chromium' ? (await cdp(page)).of(selector) : (await ax(selector)).split('\n')[0]

if (only.includes('names')) await probe('2. names', async (t) => {
  const { page, blank, see, expect, engine } = t
  see('source of the name', engine === 'chromium' ? "Chromium's own tree, CDP getFullAXTree" : "Playwright's computation, not the engine's")
  const got = {}
  for (const [host, make] of Object.entries(hosts)) {
    for (const [how, html] of [['spaced', make('Messages', data(3), 'h')], ['unspaced', make('Messages', data(3), 'h').replace('Messages <data', 'Messages<data').replace('</span> <data', '</span><data').replace('</small> <data', '</small><data')]]) {
      await blank(`${scripts}${html}`)
      await ready(page)
      got[`${host} ${how}`] = await names(t, named[host])
      see(`  ${host}, ${how}`, got[`${host} ${how}`])
    }
  }
  if (engine === 'chromium') {
    expect('button, spaced', got['button spaced'], 'button "Messages 3"')
    expect('button, unspaced', got['button unspaced'], WANT.unspacedButton)
    expect('tab, unspaced', got['tab unspaced'], WANT.unspacedTab)
  }
  // icon button, against a button with words
  await blank(`<script type="module" src="/dist/components/icon.js"></script>
    <button id="ib" aria-label="Messages"><insufferable-icon name="inbox"></insufferable-icon>${data(3)}</button>
    <button id="ib1000" aria-label="Messages"><insufferable-icon name="inbox"></insufferable-icon>${data(1284, '1,284')}</button>
    <button id="ib3" aria-label="Messages 3"><insufferable-icon name="inbox"></insufferable-icon>${data(3)}</button>
    <button id="nolabel"><insufferable-icon name="inbox"></insufferable-icon>${data(3)}</button>
    <button id="alone" aria-label="Messages"><insufferable-icon name="inbox"></insufferable-icon></button>`)
  await page.evaluate(() => document.fonts.ready)
  for (const id of ['ib', 'ib1000', 'ib3', 'nolabel', 'alone']) {
    const box = await page.locator(`#${id}`).evaluate((b) => {
      const r = b.getBoundingClientRect(), d = b.querySelector('data')?.getBoundingClientRect()
      const i = b.querySelector('insufferable-icon').getBoundingClientRect()
      return { w: Math.round(r.width), h: Math.round(r.height), past: d ? Math.round(Math.max(0, d.right - r.right)) : 0, iconPast: Math.round(Math.max(0, r.left - i.left)) }
    })
    got[id] = box
    see(`  icon button ${id}`, [await names(t, `#${id}`), box])
  }
  expect('icon button with a count stays square', [got.ib.w, got.ib.h], [got.alone.w, got.alone.h])
  expect('one digit is held, four figures spill on both sides', [got.ib.past, got.ib1000.past > 0, got.ib1000.iconPast > 0], [0, true, true])
  if (engine === 'chromium') expect('aria-label hides the count from the name', await names(t, '#ib'), 'button "Messages"')
})

// ---------- 3. zero, one, many, none
if (only.includes('zeros')) await probe('3. zero and none', async (t) => {
  const { page, blank, see, expect, engine } = t
  const values = { 'no data': '', empty: '<data value=""></data>', 0: data(0), 1: data(1), '1,284': data(1284, '1,284'), '3 unread': data(3, '3 unread') }
  const all = {}
  for (const [v, c] of Object.entries(values)) {
    for (const [host, make] of Object.entries(hosts)) {
      await blank(`${scripts}<div style="display:flex;flex-direction:column;align-items:start">${make('Messages', c, 'h')}</div>`)
      await ready(page)
      ;(all[host] ??= {})[v] = await page.locator('#h').evaluate((el) => {
        const node = [...(el.querySelector(':scope > span') ?? el).childNodes].find((n) => n.textContent.includes('Messages'))
        const range = document.createRange(); range.setStart(node.firstChild ?? node, 0); range.setEnd(node.firstChild ?? node, 8)
        const d = el.querySelector('data')
        return { w: +el.getBoundingClientRect().width.toFixed(1), name: +(range.getBoundingClientRect().left - el.getBoundingClientRect().left).toFixed(1), shown: d ? getComputedStyle(d).display !== 'none' && d.getBoundingClientRect().width > 0 : null }
      })
      if (v === '0' || v === '3 unread') see(`  ${host}, ${v}: name`, await names(t, named[host]))
    }
  }
  for (const [host, got] of Object.entries(all)) see(`  ${host} width/name-offset`, Object.entries(got).map(([v, g]) => `${v}: ${g.w}/${g.name}`).join(' · '))
  const gap = Object.fromEntries(Object.entries(all).map(([h, g]) => [h, +(g.empty.w - g['no data'].w).toFixed(1)]))
  see('  width an empty data adds, px', gap)
  see('  name moved by an empty data, px', Object.fromEntries(Object.entries(all).map(([h, g]) => [h, +(g.empty.name - g['no data'].name).toFixed(1)])))
  see('  width "3 unread" adds over "1", px', Object.fromEntries(Object.entries(all).map(([h, g]) => [h, +(g['3 unread'].w - g[1].w).toFixed(1)])))
  expect('zero is drawn in every host', Object.values(all).every((g) => g[0].shown), true)
  expect('hosts where an empty data widens the host', Object.keys(gap).filter((h) => gap[h] >= 1), WANT.gap)
})

// ---------- 4. it changes
if (only.includes('change')) await probe('4. change', async (t) => {
  const { page, blank, see, expect } = t
  const tabs = `<insufferable-tabs aria-label="t"><button id="a" aria-controls="pa">Inbox <data value="3">3</data></button><button id="b" aria-controls="pb">Drafts <data value="9">9</data></button><button id="c" aria-controls="pc">Sent</button></insufferable-tabs><div id="pa">1</div><div id="pb">2</div><div id="pc">3</div>
    <div><button id="d">Print <data value="9">9</data></button> <button id="e">Next</button></div>`
  const rects = () => page.evaluate(() => Object.fromEntries(['a', 'b', 'c', 'd', 'e'].map((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [id, [+r.left.toFixed(2), +r.width.toFixed(2)]] })))
  const set = (id, v) => page.evaluate(([id, v]) => { const d = document.querySelector(`#${id} data`); d.value = v; d.textContent = v }, [id, v])
  for (const [where, focus] of [['focus on the tab', '#a'], ['focus elsewhere', '#e']]) {
    await blank(`${scripts}${tabs}`)
    await ready(page)
    await page.focus(focus)
    for (const [id, to] of [['a', '4'], ['b', '10'], ['d', '10']]) {
      const before = await rects()
      await set(id, to)
      const after = await rects()
      const moved = Object.fromEntries(Object.keys(before).map((k) => [k, [+(after[k][0] - before[k][0]).toFixed(2), +(after[k][1] - before[k][1]).toFixed(2)]]).filter(([, [x, w]]) => x || w))
      see(`  ${where}, #${id} to ${to}: [left, width] moved by`, moved)
      if (id === 'a') expect(`${where}: 3 to 4 moves nothing`, moved, {})
      if (id === 'b') expect(`${where}: 9 to 10 widens its tab, moves the next and not the one before`, [moved.a, moved.b?.[1] > 6, moved.c?.[0] > 6], [undefined, true, true])
    }
    expect(`${where}: focus stays`, await page.evaluate(() => document.activeElement.id), focus.slice(1))
    see(`  ${where}: tab name`, await names(t, '#a'))
    see(`  ${where}: panel name`, await names(t, '#pa'))
    expect(`${where}: the panel is named by its tab`, await page.getAttribute('#pa', 'aria-labelledby'), 'a')
  }
  expect('nothing round the count is a live region', await page.evaluate(() => !!document.querySelector('#a data').closest('[aria-live], [role=status], [role=log], [role=alert]')), false)
})

// ---------- 5. narrow
if (only.includes('narrow')) await probe('5. narrow, 320 px', async ({ page, base, blank, see, expect }) => {
  const long = 'Benachrichtigungseinstellungen und offene Rückfragen'
  const c = data(1284, '1,284')
  await blank(`<meta name="viewport" content="width=device-width, initial-scale=1">${scripts}<body style="margin:0">
    ${hosts.button(long, c, 'button')}${hosts.tab(long, c, 'tab')}${hosts.choices(long, c, 'choices')}
    <fieldset class="choices"><legend>g</legend><label id="word"><input type="radio" name="w"> <span>Benachrichtigungseinstellungsrückfragenübersicht</span> ${c}</label></fieldset>`)
  await ready(page)
  const got = {}
  for (const id of ['button', 'tab', 'choices', 'word']) {
    got[id] = await page.locator(`#${id}`).evaluate((el) => {
      const d = el.querySelector('data').getBoundingClientRect(), h = el.getBoundingClientRect()
      const strip = el.closest('insufferable-tabs')
      return { host: Math.round(h.width), hostRight: Math.round(h.right), countRight: Math.round(d.right), lines: d.height > 30 ? 'count wraps' : 'count on one line', pastViewport: Math.max(0, Math.round(d.right - innerWidth)), strip: strip ? `${strip.scrollWidth} in ${strip.clientWidth}` : null }
    })
    see(`  ${id}`, got[id])
  }
  see('  page scrollWidth', await page.evaluate(() => document.documentElement.scrollWidth))
  if (got.tab.strip) await page.focus('#tab')
  see('  tab focused, count past the viewport by', await page.locator('#tab data').evaluate((d) => Math.max(0, Math.round(d.getBoundingClientRect().right - innerWidth))))
  see('  button width, px, with its count taken away', await page.locator('#button').evaluate((b) => { b.querySelector('data').remove(); return Math.round(b.getBoundingClientRect().width) }))
  expect('hosts whose count starts past 320 px', Object.keys(got).filter((k) => got[k].pastViewport > 0), WANT.narrow)

  // dev/count.html: what makes it scroll sideways
  await page.goto(`${base}/dev/count.html`)
  await ready(page)
  const width = () => page.evaluate(() => document.documentElement.scrollWidth)
  const whole = await width()
  const without = async (what) => { await page.goto(`${base}/dev/count.html`); await ready(page); await page.evaluate((s) => document.querySelectorAll(s).forEach((e) => e.remove()), what); return width() }
  const r = { whole, 'no count anywhere': await without('data'), 'no table of states': await without('#states table'), 'no long-text section': await without('#long-text'), 'neither of those two': await without('#states table, #long-text') }
  see('  dev/count.html scrollWidth at 320', r)
  expect('the counts are not the cause', r['no count anywhere'] > 320, true)
  expect('without the table and the long-text section', r['neither of those two'], WANT.page)
}, { viewport: { width: 320, height: 800 } })

// ---------- 6. reach: hosts the selector does not go to
if (only.includes('reach')) await probe('6. reach', async ({ page, blank, see, expect }) => {
  await blank(`<button id="ok">a ${data(3)}</button>
    <aside class="pane"><header><h2 id="h2">Decisions <data id="deccount">5 waiting</data></h2></header></aside>
    <button class="plain" id="span"><span>z-files · <data value="">0</data> loaded</span></button>
    <div class="head" id="sib"><h2>Voice</h2><data value="12">12</data></div>
    <a href="#x" id="a">Inbox ${data(3)}</a>`)
  const got = {}
  for (const id of ['ok', 'h2', 'span', 'sib', 'a']) {
    got[id] = await page.locator(`#${id} data`).evaluate((d) => { const s = getComputedStyle(d), p = getComputedStyle(d.parentElement); return { weight: s.fontWeight, around: p.fontWeight, figures: s.fontVariantNumeric } })
    see(`  ${id}`, got[id])
  }
  expect('in a button', got.ok.figures, 'tabular-nums')
  for (const id of ['h2', 'span', 'sib', 'a']) expect(`${id}: no tabular figures`, got[id].figures, 'normal')
  expect('h2: the count keeps the heading weight', got.h2.weight === got.h2.around, true)
}, { engines: ['chromium', 'firefox', 'webkit'] })
