// Tries the plan for Tree (elements/panes.md): each case as written, then pushes, then the neighbours count and tag.
// Every `expect` states what must hold AFTER the change, so on the kit as built the faults FAIL.
//   node specs/006-next-key/probes/tried-panes-tree.mjs [keys rows pushes neighbours]
// KIT=<folder> serves that folder's dist/ and dev/. To make one: `git archive cda1976 | tar -x -C <folder>`, link node_modules,
// add `notOurs` (places.md) to src/keys.ts, `git init`, `git apply --include='*tree*' --include='*keys*' --include='*properties*'
// --include=dev/page.js panes-ready.patch`, `npm run build`.
import { existsSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { probe } from './browser.mjs'

const only = process.argv.slice(2)
const kit = process.env.KIT
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' }
const group = (name, steps) => (!only.length || only.includes(name)) && probe(`tried tree: ${name} [${kit ? 'patched' : 'as built'}]`, async (tools) => {
  if (kit) await tools.page.route(/\/(dist|dev)\//, (route) => {
    const file = join(kit, new URL(route.request().url()).pathname)
    return existsSync(file) ? route.fulfill({ body: readFileSync(file), contentType: types[extname(file)] ?? 'text/plain' }) : route.continue()
  })
  await steps(tools)
}, { viewport: { width: 1000, height: 700 } })

const settle = (page) => page.evaluate(() => new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(d, 100)))))
const where = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id || a.localName })
const list = (...names) => `<ul>${names.map((n) => n.startsWith('<') ? n : `<li id="${n.replaceAll(' ', '-')}"><span>${n}</span></li>`).join('')}</ul>`
const tree = (rows, attrs = '') => `<div style="block-size:120vh"></div><button id="before">before</button><insufferable-tree id="t" aria-label="Parts" ${attrs}>${rows}</insufferable-tree><button id="after">after</button><div style="block-size:200vh"></div><script type="module" src="/dist/components/tree.js"></script>`
const listen = (page) => page.evaluate(() => { window.sent = []; document.addEventListener('command', (e) => sent.push(`${e.command} ${e.source.id}`), true) })
const opener = (page, blank) => async (rows, first, attrs) => { await blank(tree(rows, attrs)); await settle(page); await listen(page); if (first) await page.focus(`#${first}`); await page.evaluate(() => scrollTo(0, 700)) }
const state = async (page) => { await page.waitForTimeout(250); return page.evaluate(() => [sent.join(), document.activeElement.id, scrollY - 700]) }
const press = async (page, ...keys) => { for (const k of keys) await page.keyboard.press(k); await settle(page) }

await group('keys', async ({ page, blank, see, expect }) => {
  const open = opener(page, blank)
  const fruit = list('Fruit', 'Quince jelly', 'Quince paste', 'Sugar')
  await open(fruit, 'Fruit'); await press(page, 'Space'); expect('Space chooses, page stays', await state(page), ['--select Fruit', 'Fruit', 0])
  await open(fruit, 'Fruit'); await page.keyboard.type('quince p'); expect('"quince p" reaches the paste, chooses nothing', await state(page), ['', 'Quince-paste', 0])
  await open(fruit, 'Sugar'); await press(page, 'ArrowDown'); expect('Down on the last row: nothing moves', await state(page), ['', 'Sugar', 0])
  await open(fruit, 'Fruit'); for (let i = 0; i < 6; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); expect('held Enter chooses once', (await state(page))[0], '--select Fruit')
  await open(fruit, 'Fruit'); for (let i = 0; i < 6; i++) await page.keyboard.down('Space'); await page.keyboard.up('Space'); expect('held Space chooses once', (await state(page))[0], '--select Fruit')
  const boxed = list(`<li id="Jars" aria-expanded="true"><span><input type="checkbox" id="box" aria-label="Show jars"> <span id="word">Jars</span></span>${list('Lids')}</li>`, 'Sugar')
  for (const how of ['Space', 'click']) {
    await open(boxed, 'box'); how === 'click' ? await page.click('#box') : await press(page, 'Space')
    expect(`box in a row, ${how}: [ticked, branch, sent]`, [await page.isChecked('#box'), await page.getAttribute('#Jars', 'aria-expanded'), (await state(page))[0]], [true, 'true', ''])
  }
  await open(boxed, 'Sugar'); await page.click('#word'); expect('control: click on the words chooses', (await state(page))[0], '--select Jars')
  await open(fruit, 'Fruit'); await press(page, 'ArrowDown'); expect('control: plain arrow moves', await where(page), 'Quince-jelly')
  await open(fruit, 'Fruit'); await press(page, 'Shift+S'); expect('control: Shift+letter searches', await where(page), 'Sugar')
  await open(fruit, 'Fruit'); await press(page, 'Enter'); expect('control: Enter chooses', (await state(page))[0], '--select Fruit')
  await open(fruit, 'Fruit'); expect('Alt/Control/Meta+Down left alone', await page.evaluate(() => ['altKey', 'ctrlKey', 'metaKey'].map((m) => { const e = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true, [m]: true }); document.activeElement.dispatchEvent(e); return [e.defaultPrevented, document.activeElement.id] })), [[false, 'Fruit'], [false, 'Fruit'], [false, 'Fruit']])
})

await group('rows', async ({ page, blank, expect, engine }) => {
  const open = opener(page, blank)
  const names = async () => {
    if (engine !== 'chromium') return (await page.locator('#t').ariaSnapshot()).match(/treeitem "[^"]*"/g).map((l) => l.slice(10, -1)).sort()
    const cdp = await page.context().newCDPSession(page); const { nodes } = await cdp.send('Accessibility.getFullAXTree'); await cdp.detach()
    return nodes.filter((n) => !n.ignored && n.role?.value === 'treeitem').map((n) => n.name?.value).sort()
  }
  const add = async (at, name) => { await page.evaluate(([at, name]) => document.querySelector(at).insertAdjacentHTML('afterbegin', `<li id="${name}"><span>${name}</span></li>`), [at, name]); await settle(page) }
  await open(list('Ada', '<li id="Bruno" aria-expanded="true"><span>Bruno</span><ul></ul></li>', 'Carla'))
  await add('#Bruno > ul', 'Dario'); expect('folder filled as it opens', await names(), ['Ada', 'Bruno', 'Carla', 'Dario'])
  await add('#t > ul', 'Elena'); expect('a row put first', await names(), ['Ada', 'Bruno', 'Carla', 'Dario', 'Elena'])

  const flat = list('Ada', 'Bruno', 'Carla')
  const hide = async (sel, on = true) => { await page.evaluate(([s, on]) => { document.querySelector(s).hidden = on }, [sel, on]); await settle(page) }
  await open(flat, 'Ada'); await hide('#Bruno'); await press(page, 'ArrowDown'); expect('arrow passes a hidden row', await where(page), 'Carla')
  await open(flat, 'Ada'); await hide('#Ada'); await page.focus('#before'); await press(page, 'Tab'); expect('focused row hidden: Tab enters', await where(page), 'Bruno')

  // "A thousand rows put before three thousand took a third of a second"
  await open(list(...Array.from({ length: 3000 }, (_, i) => `n${i}`)))
  const ms = await page.evaluate(async () => { const t = performance.now(); document.querySelector('#t > ul').insertAdjacentHTML('afterbegin', Array.from({ length: 1000 }, (_, i) => `<li><span>m${i}</span></li>`).join('')); await null; await null; return Math.round(performance.now() - t) })
  expect('1000 rows before 3000: under 1 s', ms < 1000, true); console.log(`  ms: ${ms}`)
  expect('  and no id twice', await page.evaluate(() => { const ids = [...document.querySelectorAll('#t [id]')].map((e) => e.id); return ids.length - new Set(ids).size }), 0)
})

// Pushing on the proposal.
await group('pushes', async ({ page, blank, see, expect, engine }) => {
  const open = opener(page, blank)
  const flat = list('Ada', 'Bruno', 'Carla')
  const hide = async (sel, on = true) => { await page.evaluate(([s, on]) => { document.querySelectorAll(s).forEach((e) => { e.hidden = on }) }, [sel, on]); await settle(page) }
  const tabIn = async () => { await page.focus('#before'); await press(page, 'Tab'); return where(page) }

  await open(flat); await hide('#t li'); expect('all rows filtered out: Tab passes the tree', await tabIn(), 'after')
  await hide('#t li', false); expect('  and back', await tabIn(), 'Ada')
  await open(list('<li id="P" aria-expanded="true"><span>P</span><ul><li id="C"><span>C</span></li></ul></li>', 'Q'), 'P'); await hide('#C'); await press(page, 'ArrowRight'); expect('Right on an open row whose children are all filtered: stays', await where(page), 'P')
  await open(list('<li id="P" aria-expanded="true"><span>P</span><ul id="g"><li id="C"><span>C</span></li></ul></li>', 'Q'), 'P'); await hide('#g'); await press(page, 'ArrowDown'); see('hidden on the group, not the rows: Down goes to', await where(page))

  // Space after a search: what the person who types slowly, or who has just pressed Enter, gets.
  const two = list('Ada', 'Quince jelly', 'Quince paste')
  await open(two, 'Ada'); await page.keyboard.type('q'); await press(page, 'Space'); see('"q", Space at once', await state(page))
  await open(two, 'Ada'); await page.keyboard.type('q'); await page.waitForTimeout(700); await press(page, 'Space'); expect('"q", pause, Space chooses the row reached', (await state(page))[0], '--select Quince-jelly')
  await open(two, 'Ada'); await page.keyboard.type('q'); await press(page, 'Enter', 'Space'); see('"q", Enter, Space at once: sent', (await state(page))[0])
  await open(two, 'Ada'); await page.keyboard.type('quince'); await page.waitForTimeout(700); await page.keyboard.type(' p'); see('"quince", 0.7 s, " p"', await state(page))

  // The guard on clicks: what else counts as a control.
  for (const [what, inner] of [['a link', '<a id="x" href="#there">Jars</a>'], ['a label around the words', '<label id="x">Jars</label>'], ['a label around box and words', '<label><input type="checkbox"> <span id="x">Jars</span></label>'], ['a role=button span', '<span role="button" id="x">more</span>'], ['a summary-less contenteditable name', '<span contenteditable="true" id="x">Jars</span>']]) {
    await open(list(`<li id="R"><span>${inner}</span></li>`, 'Sugar'), 'Sugar'); await page.click('#x'); see(`click on ${what}: sent`, (await state(page))[0] || 'nothing')
  }
  // The whole tree inside a <label>: closest() finds it, but it is outside the row.
  await blank(`<label><insufferable-tree id="t" aria-label="x">${flat}</insufferable-tree></label><script type="module" src="/dist/components/tree.js"></script>`); await settle(page); await listen(page); await page.click('#Bruno > span'); expect('tree inside a label: a click still chooses', await page.evaluate(() => sent.join()), '--select Bruno')

  // Inside a shadow root, and taken out and put back.
  await blank('<div id="h"></div><script type="module">await import("/dist/components/tree.js"); const r = h.attachShadow({mode:"open"}); r.innerHTML = `<insufferable-tree><ul><li><span>A</span></li><li><span>B</span></li></ul></insufferable-tree>`; window.done = 1</script>'); await page.waitForFunction(() => window.done); await settle(page)
  expect('shadow root: two ids', await page.evaluate(() => { const ids = [...h.shadowRoot.querySelectorAll('span')].map((s) => s.id); return [ids.every(Boolean), new Set(ids).size] }), [true, 2])
  const errors = []; page.on('pageerror', (e) => errors.push(e.message))
  await open(flat); await page.evaluate(() => { const t = document.getElementById('t'); const u = t.querySelector('ul'); u.insertAdjacentHTML('beforeend', '<li><span>D</span></li>'); t.remove(); document.body.append(t) }); await settle(page)
  expect('rows added and tree moved in one go: no error', errors, [])

  // The composed key, faked: an input method's Enter must not choose.
  await open(flat, 'Ada'); await page.evaluate(() => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }))); expect('composing Enter chooses nothing', (await state(page))[0], '')
})

// Neighbours: count (the data at a row's end) and tag (left out of type-ahead), and the two dev pages.
await group('neighbours', async ({ page, base, blank, see, expect, engine }) => {
  const open = opener(page, blank)
  await open(list('<li id="Box" aria-expanded="false"><span><small class="tag">zed</small> <span>Jars</span><data value="3">3</data></span><ul><li><span>a</span></li></ul></li>', 'Sugar'), 'Sugar')
  const shown = () => page.evaluate(() => getComputedStyle(document.querySelector('#Box > span > data')).display !== 'none')
  const a = await shown(); await page.focus('#Box'); await press(page, 'ArrowRight'); expect('count shows while closed, goes when open', [a, await shown()], [true, false])
  await open(list('Ada', '<li id="Box"><span><small class="tag">zed</small>Jars</span></li>'), 'Ada'); await press(page, 'j'); expect('tag is left out of the name typed', await where(page), 'Box')
  for (const [file, sel] of [['tree', 'insufferable-tree'], ['count', 'body']]) {
    await page.goto(`${base}/dev/${file}.html`); await page.waitForTimeout(500); await page.evaluate(() => document.fonts.ready)
    const shot = await page.locator(sel).first().screenshot({ animations: 'disabled', path: `${process.env.SHOTS ?? (await import('node:os')).tmpdir()}/${file}-${engine}-${kit ? 'patched' : 'built'}.png` })
    see(`dev/${file}.html picture bytes`, shot.length)
  }
  await page.goto(`${base}/dev/tree.html`); await page.waitForTimeout(500)
  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page); const { nodes } = await cdp.send('Accessibility.getFullAXTree'); await cdp.detach()
    expect('dev/tree.html: no row name carries the chevron', nodes.filter((n) => n.role?.value === 'treeitem' && /\uea61/.test(n.name?.value ?? '')).length, 0)
  }
  see('chevron content', await page.evaluate(() => getComputedStyle(document.querySelector('li[aria-expanded] > span'), '::before').content))
})
