// The plans of elements/overlays.md, before and after. Each case states both answers, so it fails if a fault was never there.
//   node element-overlays-lead.mjs [toolbar menu popover dialog drawer tooltip reach]   builds a copy of the base with the patches, in a folder of its own
//   node element-overlays-lead.mjs --built [...]   holds the repository's own dist/ to the answers after; leave out what is not built yet
// The copy is built from the commit the study reads, so the case before is still there when the kit has changed.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { probe } from './browser.mjs'

const root = fileURLToPath(new URL('../../..', import.meta.url))
const args = process.argv.slice(2)
const built = args.includes('--built')
const parts = args.filter((a) => !a.startsWith('--'))
const want = (part) => (parts.length ? parts.includes(part) : true)

// ---- two builds ----
const notOurs = `/** Whether a key belongs to somebody else: already used, being composed, or a chord of the browser's or the app's. */
export const notOurs = (event: KeyboardEvent) =>
  event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey;
`
function copy(patches) {
  const at = mkdtempSync(join(tmpdir(), 'overlays-'))
  const run = (command, list, options = {}) => execFileSync(command, list, { cwd: at, stdio: ['pipe', 'pipe', 'inherit'], maxBuffer: 1e9, ...options })
  run('tar', ['x'], { input: execFileSync('git', ['-C', root, 'archive', 'cda1976'], { maxBuffer: 1e9 }) })
  symlinkSync(join(root, 'node_modules'), join(at, 'node_modules'))
  if (patches.length) writeFileSync(join(at, 'src/keys.ts'), readFileSync(join(at, 'src/keys.ts'), 'utf8') + '\n' + notOurs)
  for (const name of patches) run('patch', ['-p1', '-s'], { input: readFileSync(new URL(`../elements/overlays-${name}.patch`, import.meta.url)) })
  run('node_modules/.bin/tsc', [])
  run('node', ['scripts/build.mjs'])
  return at
}
const before = built ? null : copy([])
const after = built ? root : copy(['toolbar', 'menu', 'popover', 'dialog', 'drawer', 'tooltip'])
const reached = built ? root : want('reach') ? copy(['toolbar', 'menu', 'popover', 'dialog', 'drawer', 'tooltip', 'reach']) : null
if (!built) console.log(`before: ${before}\nafter: ${after}\nreach: ${reached}`)

const types = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.html': 'text/html', '.ttf': 'font/ttf' }
const serve = async (page, at) => {
  await page.unrouteAll()
  await page.route(/\/(dist|dev)\//, (route) => {
    const file = join(at, new URL(route.request().url()).pathname)
    if (!existsSync(file)) return route.fulfill({ status: 404, body: '' })
    return route.fulfill({ contentType: types[extname(file)] ?? 'text/plain', body: readFileSync(file) })
  })
}
const script = (names) => names.map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
const wait = (page, ms = 150) => page.waitForTimeout(ms)
const focused = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id || a.localName })

// Runs one case on both builds. `run` returns what happened; `was` and `is` say what must have.
const cases = (t, now = after) => async (what, { html, names = [], size = [1000, 700], run, was, is }) => {
  const { page, blank, expect } = t
  for (const [when, at, answer] of [['before', before, was], ['after', now, is]]) {
    if (!at || answer === undefined) continue
    await serve(page, at)
    await page.setViewportSize({ width: size[0], height: size[1] })
    await page.mouse.move(0, size[1] - 1)
    await blank(html + script(names))
    await page.waitForFunction((all) => all.every((n) => customElements.get(`insufferable-${n}`)), names)
    await page.evaluate(() => document.fonts.ready); await wait(page, 60)
    expect(`${when}: ${what}`, await run(page), answer)
  }
}
const press = async (page, ...keys) => { for (const key of keys) { await page.keyboard.press(key); await wait(page) } }
const stops = (page) => page.$$eval('insufferable-toolbar > button', (all) => all.filter((b) => b.tabIndex === 0).map((b) => b.id).join() || 'none')

// ---- toolbar ----
if (want('toolbar')) await probe('toolbar', async (t) => {
  const { page, expect, engine } = t
  const it = cases(t)
  const bar = (a = '', b = '', c = '') => `<insufferable-toolbar aria-label="Edit"><button id="a" ${a}>Undo</button><button id="b" ${b}>Redo</button><button id="c" ${c}>Bold</button></insufferable-toolbar><input id="after">`
  const off = 'aria-disabled="true"'
  await it('Undo spends itself under the focus: focus, stop', { html: bar(), names: ['toolbar'], was: ['a', 'b'], is: ['a', 'a'], run: async () => { await page.focus('#a'); await page.evaluate(() => a.setAttribute('aria-disabled', 'true')); await wait(page); return [await focused(page), await stops(page)] } })
  await it('nothing is available: stop', { html: bar(off, off, off), names: ['toolbar'], was: 'none', is: 'a', run: () => stops(page) })
  await it('the first is hidden: stop', { html: bar('hidden'), names: ['toolbar'], was: 'a', is: 'b', run: () => stops(page) })
  await it('the focused one is disabled (control): stop', { html: bar(), names: ['toolbar'], was: 'b', is: 'b', run: async () => { await page.focus('#a'); await page.evaluate(() => { a.disabled = true }); await wait(page); return stops(page) } })
  await it('Bold inside a form: pressed, sent', { html: `<form id="f">${bar('', '', 'aria-pressed="false"')}</form><script>window.sent = 0; f.onsubmit = (e) => { e.preventDefault(); sent++ }</script>`, names: ['toolbar'], was: ['false', 0], is: ['true', 0], run: async () => { await page.click('#c'); await wait(page); return page.evaluate(() => [c.ariaPressed, sent]) } })
  await it('a typed Send inside a form still sends (control)', { html: `<form id="f">${bar('', '', 'type="submit" aria-pressed="false"')}</form><script>window.sent = 0; f.onsubmit = (e) => { e.preventDefault(); sent++ }</script>`, names: ['toolbar'], was: 1, is: 1, run: async () => { await page.click('#c'); await wait(page); return page.evaluate(() => sent) } })
  await it('Alt, Control, Command with Right: cancelled', { html: bar() + '<script>window.took = []; addEventListener("keydown", (e) => { if (e.key === "ArrowRight") took.push(e.defaultPrevented) })</script>', names: ['toolbar'], was: [true, true, true, true], is: [false, false, false, true], run: async () => { await page.focus('#a'); for (const more of [{ altKey: true }, { ctrlKey: true }, { metaKey: true }, {}]) await page.evaluate((m) => a.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true, ...m })), more); return page.evaluate(() => took) } })
  // Watching `hidden` could wake the observer for ever, when what a button shows stands inside the toolbar.
  await it('what a button shows stands inside the toolbar', { html: `<insufferable-toolbar aria-label="x"><button id="a" aria-expanded="false" aria-controls="z">Find</button><span id="z">Found</span></insufferable-toolbar>`, names: ['toolbar'], was: [true, false], is: [true, false], run: async () => { const closed = await page.evaluate(() => z.hidden); await page.click('#a'); await wait(page); return [closed, await page.evaluate(() => z.hidden)] } })
  // Escape in a pane of a narrow shell.
  for (const [when, at, count] of [['before', before, 1], ['after', after, 0]]) {
    if (!at) continue
    await serve(page, at); await page.setViewportSize({ width: 900, height: 700 })
    const errors = []; const hear = (e) => errors.push(e.message); page.on('pageerror', hear)
    await t.blank(`<insufferable-shell><insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Panes"><button id="d" type="button" aria-expanded="false" aria-controls="p">Files</button></insufferable-toolbar><aside id="p" class="pane" aria-label="Files"><input id="note"></aside><main class="pane">Text</main></insufferable-shell>${script(['toolbar', 'splitter', 'shell'])}`)
    await page.waitForFunction(() => document.getElementById('p').hasAttribute('popover')); await wait(page, 300)
    await page.focus('#d'); await press(page, 'Enter'); await page.focus('#note'); errors.length = 0
    await press(page, 'Escape')
    expect(`${when}: Escape from a pane: focus, closed, errors`, [await focused(page), await page.evaluate(() => !document.getElementById('p').matches(':popover-open')), Math.min(1, errors.length)], ['d', true, count])
    page.off('pageerror', hear)
  }
})

// ---- menu ----
const nine = (more = '') => `<insufferable-menu id="m" popover>${Array.from({ length: 9 }, (_, i) => `<button type="button" id="i${i}">Send reminder number ${i} (no address)</button>`).join('')}</insufferable-menu>${more}`
const opener = (n = '') => `<button type="button" id="o${n}" commandfor="m" command="toggle-popover" aria-label="More for ${n}">More</button>`
const place = (line, top, inner) => `<div style="position:absolute;inset-inline:8px;top:${top};display:flex;justify-content:${line}">${inner}</div>`
const tops = ['0px', 'calc(50dvh - 1.5rem)', 'calc(100dvh - 11rem)', 'calc(100dvh - 3rem)']
// Opens `what` from twelve places in the window. For each: is all of it inside, can its last control be pressed, does it cover its button.
const room = (what, last) => async (page) => {
  const out = []
  for (const top of tops) for (const line of ['start', 'center', 'end']) out.push(await page.evaluate(async ([top, line, what, last]) => {
    stage.style.cssText = `position:absolute;inset-inline:8px;top:${top};display:flex;justify-content:${line}`
    const o = document.querySelector('#stage button'), p = document.querySelector(what), frame = () => new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d)))
    // The menu takes the focus at `toggle`, which comes later than the opening: the last control is focused after it.
    const opened = new Promise((d) => p.addEventListener('toggle', d, { once: true }))
    o.click(); await opened; await frame()
    const end = p.querySelector(last); end.focus(); await frame()
    const r = p.getBoundingClientRect(), b = end.getBoundingClientRect(), a = o.getBoundingClientRect()
    const hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)
    p.hidePopover(); await frame()
    return { box: [r.x, r.y, r.width, r.height].map(Math.round).join(), whole: r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5, pressed: !!hit && end.contains(hit) && b.bottom <= innerHeight + 0.5 && b.right <= innerWidth + 0.5, covers: r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top }
  }, [top, line, what, last]))
  return out
}
const tally = (all) => [all.filter((m) => m.whole).length, all.filter((m) => m.pressed).length]
// The same boxes before and after, in an ordinary window.
const same = async (t, name, html, names, what, last, widest) => {
  if (built) return
  const got = []
  for (const at of [before, after]) {
    await serve(t.page, at); await t.page.setViewportSize({ width: 1280, height: 800 })
    await t.blank(html + script(names)); await t.page.waitForFunction((all) => all.every((n) => customElements.get(`insufferable-${n}`)), names)
    await t.page.evaluate(() => document.fonts.ready); await wait(t.page, 200)
    got.push((await room(what, last)(t.page)).map((m) => m.box.split(',').map(Number)))
  }
  const most = Math.max(...got[0].flatMap((box, i) => box.map((n, j) => Math.abs(n - got[1][i][j]))))
  t.expect(`1280 by 800, ${name}: no edge moves by more than ${widest} px`, most <= widest, true)
}
if (want('menu')) await probe('menu', async (t) => {
  const { page, engine } = t
  const it = cases(t)
  const acts = `${opener()}<insufferable-menu id="m" popover><button type="button" id="ask">Delete</button><button type="button" id="cmd" commandfor="d" command="show-modal">Ask</button><button type="button" id="own" commandfor="box" command="--copy">Copy</button></insufferable-menu>
    <dialog id="d"><button type="button">Keep</button></dialog><div id="box"></div><script>window.heard = []; ask.onclick = () => d.showModal(); box.addEventListener('command', (e) => heard.push(e.command))</script>`
  const through = (how, item) => async () => {
    await page.focus('#o'); await press(page, 'ArrowDown')
    if (how === 'click') await page.click(item); else { await page.focus(item); await press(page, how) }
    await wait(page); const open = await page.evaluate(() => d.open); await press(page, 'Escape')
    return [open, await focused(page)]
  }
  for (const how of ['Enter', 'click']) for (const item of ['#ask', '#cmd']) await it(`${item} by ${how} opens a dialog, then Escape: opened, focus`, { html: acts, names: ['menu'], was: [true, 'body'], is: [true, 'o'], run: through(how, item) })
  await it('a custom command still goes out, and the menu is closed', { html: acts, names: ['menu'], was: [['--copy'], false], is: [['--copy'], false], run: async () => { await page.focus('#o'); await press(page, 'ArrowDown'); await page.click('#own'); await wait(page); return page.evaluate(() => [heard, m.matches(':popover-open')]) } })
  await it('the button is clicked, then Escape: focus', { html: acts, names: ['menu'], was: engine === 'webkit' ? 'body' : 'o', is: 'o', run: async () => { await page.click('#o'); await wait(page); await press(page, 'Escape'); return focused(page) } })
  await it('an app refuses the opening: focus, open', { html: `<input id="field">${acts}<script>m.addEventListener('beforetoggle', (e) => e.preventDefault()); addEventListener('beforetoggle', (e) => e.preventDefault(), true)</script>`, names: ['menu'], was: ['field', false], is: ['field', false], run: async () => { await page.focus('#field'); await page.evaluate(() => m.showPopover({ source: o })); await wait(page); return [await focused(page), await page.evaluate(() => m.matches(':popover-open'))] } })
  await it('three buttons, the second opens it: name', { html: `${opener('Ada')}${opener('Bruno')}${opener('Cleo')}${nine()}`, names: ['menu'], was: 'More for Ada', is: 'More for Bruno', run: async () => { await page.focus('#oBruno'); await press(page, 'Enter'); return page.evaluate(() => document.getElementById(m.getAttribute('aria-labelledby')).ariaLabel) } })
  await it('three buttons with no id, each opens it: ids', { html: [1, 2, 3].map((n) => opener(n).replace(/id="o\d" /, '')).join('') + nine(), names: ['menu'], is: ['m-opener', 'm-opener-2', 'm-opener-3'], run: async () => { for (const n of [0, 1, 2]) { await page.locator('[commandfor=m]').nth(n).focus(); await press(page, 'Enter', 'Escape') } return page.$$eval('[commandfor=m]', (all) => all.map((b) => b.id.replace(/-1$/, ''))) } }) // the shared freeId, once built, calls the first one m-opener-1
  await it('a row opens it: the app\'s name stands', { html: `<ul><li id="row" tabindex="0">plan.ifc</li></ul><insufferable-menu id="m" popover aria-label="plan.ifc"><button type="button">Show</button></insufferable-menu>`, names: ['menu'], was: [null, 'row'], is: [null, 'row'], run: async () => { await page.focus('#row'); await page.evaluate(() => m.showPopover({ source: row })); await wait(page); const by = await page.evaluate(() => m.getAttribute('aria-labelledby')); await press(page, 'Escape'); return [by, await focused(page)] } })
  await it('Down on its button in a vertical toolbar: focus, open', { html: `<insufferable-toolbar aria-orientation="vertical" aria-label="x"><button type="button" id="o" commandfor="m" command="toggle-popover">More</button><button type="button" id="next">Next</button></insufferable-toolbar>${nine()}`, names: ['toolbar', 'menu'], is: ['next', false], run: async () => { await page.focus('#o'); await press(page, 'ArrowDown'); return [await focused(page), await page.evaluate(() => m.matches(':popover-open'))] } })
  await it('a chord on an item: cancelled', { html: acts + '<script>window.took = []; addEventListener("keydown", (e) => { if (e.key === "ArrowDown") took.push(e.defaultPrevented) })</script>', names: ['menu'], was: [true, true], is: [false, true], run: async () => { await page.focus('#o'); await press(page, 'Enter'); for (const altKey of [true, false]) await page.evaluate((altKey) => document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', altKey, bubbles: true, cancelable: true })), altKey); return page.evaluate(() => took) } })
  const spent = `${opener()}<insufferable-menu id="m" popover><button type="button" id="one">Cut</button><button type="button" id="no" disabled>Paste <small>words</small></button><hr id="line"><button type="button" id="two">All</button></insufferable-menu><p id="out" style="margin-top:20rem">Out</p>`
  for (const [at, down] of [['#no', 0], ['#line', 0], ['#line', 3]]) await it(`a press on ${at}${down ? ', just under it' : ''}, then Down: open, focus`, { html: spent, names: ['menu'], was: [true, 'body'], is: [true, 'two'], run: async () => { await page.focus('#o'); await press(page, 'ArrowDown'); const b = await page.locator(at).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2 + down); await wait(page); await press(page, 'ArrowDown'); return [await page.evaluate(() => m.matches(':popover-open')), await focused(page)] } })
  await it('a press outside still closes it', { html: spent, names: ['menu'], was: false, is: false, run: async () => { await page.click('#o'); await wait(page); await page.click('#out'); await wait(page); return page.evaluate(() => m.matches(':popover-open')) } })
  const stage = (html) => `<div id="stage"><button type="button" id="o" commandfor="m" command="toggle-popover">Do</button></div>${html}`
  await it('320 by 256, nine items, twelve places: whole, last one pressable', { html: stage(nine()), names: ['menu'], size: [320, 256], was: [0, 0], is: [12, 12], run: async () => tally(await room('#m', 'button:last-of-type')(page)) })
  const long = `<insufferable-menu id="m" popover><button type="button">By the date they were last cooked, newest first of all <kbd>P</kbd></button><button type="button">Copy the link <kbd>⌘L</kbd></button></insufferable-menu>`
  await it('320 by 700, one item wider than the window: whole, pressable', { html: stage(long), names: ['menu'], size: [320, 700], was: [0, 0], is: [12, 12], run: async () => { const all = await room('#m', 'button:first-of-type')(page); return tally(all) } })
  await it('390 by 700, nine items: places where it covers its button', { html: stage(nine()), names: ['menu'], size: [390, 700], was: 2, is: 0, run: async () => (await room('#m', 'button:last-of-type')(page)).filter((m) => m.covers).length })
  await same(t, 'nine items', stage(nine()), ['menu'], '#m', 'button:last-of-type', 0)
  await same(t, 'two short items', stage('<insufferable-menu id="m" popover><button type="button">Cut</button><button type="button">Copy</button></insufferable-menu>'), ['menu'], '#m', 'button:last-of-type', 0)
  await same(t, 'an item with a key', stage(long), ['menu'], '#m', 'button:last-of-type', 2)

  // Repairs made in the kit after the plans: held against the repository's own dist/, built or not.
  const mended = cases(t, root)
  const inside = `<button type="button" commandfor="pop" command="toggle-popover" id="po">Open</button><div id="pop" popover>${opener()}<insufferable-menu id="m" popover><button type="button" id="one">Cut</button></insufferable-menu></div><script>window.had = 'never'; one.onclick = () => { had = document.activeElement.id }</script>`
  const within = (then) => async () => {
    await page.click('#po'); await wait(page); await page.focus('#o'); await press(page, 'Enter')
    const got = await then()
    return [...got, await focused(page), await page.evaluate(() => pop.matches(':popover-open'))]
  }
  await mended('a menu in a popover, after Escape: focus, popover open', { html: inside, names: ['menu'], was: ['body', true], is: ['o', true], run: within(async () => { await press(page, 'Escape'); return [] }) })
  await mended('a menu in a popover, after an item: focus as the item acts, after, popover open', { html: inside, names: ['menu'], was: ['one', 'body', true], is: ['o', 'o', true], run: within(async () => { await press(page, 'Enter'); return [await page.evaluate(() => had)] }) })
  await mended('a menu in a popover, after hidePopover(): focus at once, later, popover open', { html: inside, names: ['menu'], was: ['one', 'body', true], is: ['o', 'o', true], run: within(async () => { const now = await page.evaluate(() => { m.hidePopover(); return document.activeElement.id }); await wait(page); return [now] }) })
  await mended('a menu in a shadow root, opened by script from a field outside it, then Escape: open, focus', {
    html: `<input id="field"><div id="host"></div><script>const r = host.attachShadow({ mode: 'open' }); r.innerHTML = '<button type="button" id="o" commandfor="m" command="toggle-popover">More</button><insufferable-menu id="m" popover><button type="button">Cut</button></insufferable-menu>'</script>`,
    names: ['menu'], was: [true, engine === 'chromium' ? 'body' : 'field'], is: [true, 'field'],
    run: async () => { await page.focus('#field'); await page.evaluate(() => host.shadowRoot.getElementById('m').showPopover({ source: host.shadowRoot.getElementById('o') })); await wait(page); const open = await page.evaluate(() => host.shadowRoot.getElementById('m').matches(':popover-open')); await press(page, 'Escape'); return [open, await focused(page)] },
  })
  await mended('a menu in a popover, closed and opened again at once by togglePopover(), then Escape: focus, popover open', { html: inside, names: ['menu'], was: ['body', true], is: ['o', true], run: within(async () => { await page.evaluate(() => { m.togglePopover(); m.togglePopover() }); await wait(page); await press(page, 'Escape'); return [] }) })
  // The app's listener comes after the element's own, which has by then seen the focus in the menu.
  for (const [how, close] of [['Escape', () => press(page, 'Escape')], ['an item', () => press(page, 'Enter')], ['hidePopover()', () => page.evaluate(() => m.hidePopover())]])
    await mended(`the app moves the focus as ${how} closes the menu: focus`, { html: opener() + nine('<input id="field">'), names: ['menu'], was: 'field', is: 'field', run: async () => { await page.evaluate(() => m.addEventListener('beforetoggle', (e) => { if (e.newState === 'closed') field.focus() })); await page.focus('#o'); await press(page, 'Enter'); await close(); await wait(page); return focused(page) } })
  // WebKit gives a clicked button's focus to whatever around it can take it, here beyond the shadow root; Chromium gives nothing back in one.
  await mended('a menu in a shadow root inside a focusable main, opened by a click, then Escape: focus in the root', {
    html: `<main id="main" tabindex="-1"><div id="host"></div></main><script>host.attachShadow({ mode: 'open' }).innerHTML = '<button type="button" id="o" commandfor="m" command="toggle-popover">More</button><insufferable-menu id="m" popover><button type="button">Cut</button></insufferable-menu>'</script>`,
    names: ['menu'], was: engine === 'firefox' ? 'o' : 'none', is: 'o',
    run: async () => { await page.click('#o'); await wait(page); await press(page, 'Escape'); return page.evaluate(() => host.shadowRoot.activeElement?.id ?? 'none') },
  })
  // Where the focus is when a script opens the menu, and the element around the button is not what has it.
  const byScript = (focus) => async () => { await page.evaluate(focus); await page.evaluate(() => m.showPopover({ source: o })); await wait(page); await press(page, 'Escape'); return page.evaluate(() => { let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; return a.id || a.localName }) }
  const unit = opener() + '<insufferable-menu id="m" popover><button type="button" id="one">Cut</button></insufferable-menu>'
  await mended('opened by script from a field in the shadow root the button is slotted into, then Escape: focus', { html: `<div id="host">${unit}</div><script>host.attachShadow({ mode: 'open' }).innerHTML = '<input id="field"><slot></slot>'</script>`, names: ['menu'], was: 'field', is: 'field', run: byScript(() => host.shadowRoot.getElementById('field').focus()) })
  await mended('opened by script from the editable text the button stands in, then Escape: focus', { html: `<div id="text" contenteditable>Some words ${unit}</div>`, names: ['menu'], was: 'text', is: 'text', run: byScript(() => text.focus()) })
  await mended('slotted into a focusable main, opened by a click, then Escape: focus', { html: `<div id="host">${unit}</div><script>host.attachShadow({ mode: 'open' }).innerHTML = '<main id="main" tabindex="-1"><slot></slot></main>'</script>`, names: ['menu'], was: engine === 'webkit' ? 'main' : 'o', is: 'o', run: async () => { await page.click('#o'); await wait(page); await press(page, 'Escape'); return page.evaluate(() => (host.shadowRoot.activeElement ?? document.activeElement).id) } })
  await mended('a shadow root in a shadow root inside a focusable main, opened by a click, then Escape: focus', {
    html: `<div id="outer"></div><script>outer.attachShadow({ mode: 'open' }).innerHTML = '<main id="main" tabindex="-1"><div id="inner"></div></main>'; outer.shadowRoot.getElementById('inner').attachShadow({ mode: 'open' }).innerHTML = '${unit.replace(' aria-label="More for "', '')}'</script>`,
    names: ['menu'], was: { chromium: 'body', firefox: 'o', webkit: 'main' }[engine], is: 'o',
    run: async () => { await page.click('#o'); await wait(page); await press(page, 'Escape'); return page.evaluate(() => { let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement; return a.id || a.localName }) },
  })
  await mended('Up is refused once by the app, then a click: item', { html: opener() + nine(), names: ['menu'], was: 'i8', is: 'i0', run: async () => { await page.evaluate(() => m.addEventListener('beforetoggle', (e) => e.preventDefault(), { once: true })); await page.focus('#o'); await press(page, 'ArrowUp'); await page.click('#o'); await wait(page); return focused(page) } })
  await mended('the app empties the menu in toggle, once it has closed: the item has acted, items left', { html: opener() + `<insufferable-menu id="m" popover><button type="button" commandfor="out" command="--cut">Cut</button></insufferable-menu><output id="out"></output>`, names: ['menu'], was: ['--cut', 0], is: ['--cut', 0], run: async () => { await page.evaluate(() => { out.addEventListener('command', (e) => { out.value = e.command }); m.addEventListener('toggle', (e) => { if (e.newState === 'closed') m.replaceChildren() }) }); await page.focus('#o'); await press(page, 'Enter', 'Enter'); return page.evaluate(() => [out.value, m.children.length]) } })
  await mended('Control+Down leaves it open, Control+Tab closes it: open after each', { html: opener() + nine(), names: ['menu'], was: [true, false], is: [true, false], run: async () => { await page.focus('#o'); await press(page, 'Enter'); const open = () => page.evaluate(() => m.matches(':popover-open')); await press(page, 'Control+ArrowDown'); const first = await open(); await press(page, 'Control+Tab'); return [first, await open()] } })
})

// ---- popover ----
const words = 'A batch is what goes into the pan at one time, and it is never more than four kilos of fruit.'
if (want('popover')) await probe('popover', async (t) => {
  const { page } = t
  const it = cases(t)
  const stage = (inner) => `<div id="stage"><button type="button" commandfor="p" command="toggle-popover">Do</button></div><div id="p" popover role="group" aria-label="x">${inner}<button type="button">Send</button></div>`
  const tall = stage(`<p>${words}</p>`.repeat(3))
  await it('320 by 256, three paragraphs: whole, last control pressable', { html: tall, size: [320, 256], was: [0, 0], is: [12, 12], run: async () => tally(await room('#p', 'button:last-child')(page)) })
  await it('320 by 256, narrowest of the twelve is wider than 250 px', { html: tall, size: [320, 256], was: false, is: true, run: async () => Math.min(...(await room('#p', 'button:last-child')(page)).map((m) => +m.box.split(',')[2])) > 250 })
  await it('390 by 700: places where it covers its button', { html: tall, size: [390, 700], was: 1, is: 0, run: async () => (await room('#p', 'button:last-child')(page)).filter((m) => m.covers).length })
  await it('a word longer than the window: scrolls sideways', { html: stage('<h3>Grundstücksverkehrsgenehmigungszuständigkeitsübertragungsverordnung</h3>'), size: [320, 600], was: true, is: false, run: async () => page.evaluate(() => { p.showPopover({ source: document.querySelector('#stage button') }); return p.scrollWidth > p.clientWidth }) })
  await same(t, 'three paragraphs', tall, [], '#p', 'button:last-child', 0)
  await same(t, 'a short form', stage('<h3>Share</h3><label>Send to <input></label>'), [], '#p', 'button:last-child', 0)
})

// ---- dialog and drawer ----
const title = 'What to do with the quinces that fell from the old tree before they were ripe'
const body = Array.from({ length: 6 }, () => '<p>Gather them, wipe off the down, and leave them on a cool shelf, apart.</p>').join('')
const fields = [1, 2, 3, 4, 5, 6].map((n) => `<label>Field ${n} <input name="f${n}"></label>`).join('')
const dialog = (kind, inner) => `<dialog id="d" class="${kind}" aria-labelledby="h"><header><h2 id="h">${title}</h2><button type="button" class="plain" aria-label="Close" commandfor="d" command="close">x</button></header><form method="dialog">${inner}<footer><button type="button" class="plain">Keep it for later</button><button value="s" class="solid">Save</button></footer></form></dialog>`
// How many of the paragraphs can be seen whole at some scroll position.
const seen = (page) => page.evaluate(() => {
  const all = [...d.querySelectorAll('p')], whole = new Set(); d.showModal(); d.getAnimations().forEach((a) => a.finish())
  for (let s = 0; s <= d.scrollHeight; s += 4) { d.scrollTop = s; const box = d.getBoundingClientRect()
    for (const e of all) { const r = e.getBoundingClientRect(); if (r.top >= box.top && r.bottom <= box.bottom && [r.top + 2, r.bottom - 2].every((y) => document.elementFromPoint(r.left + 4, y) === e)) whole.add(e) } }
  return whole.size
})
// How many fields, reached by Tab, are left with some part under the title or the actions.
const covered = async (page, engine) => {
  await page.evaluate(() => { d.showModal(); d.getAnimations().forEach((a) => a.finish()); d.querySelector('header button').focus() })
  let out = 0
  for (let n = 1; n <= 6; n++) { await page.keyboard.press('Tab'); await wait(page, 60); out += await page.evaluate((n) => { const e = document.activeElement; if (e.name !== `f${n}`) return 100; const r = e.getBoundingClientRect(), b = d.getBoundingClientRect(); return r.top >= b.top - 0.5 && r.bottom <= b.bottom + 0.5 && [r.top + 2, r.bottom - 2].every((y) => document.elementFromPoint(r.left + r.width / 2, y) === e) ? 0 : 1 }, n) }
  return out
}
for (const kind of ['dialog', 'drawer']) if (want(kind)) await probe(kind, async (t) => {
  const { page, expect, blank, engine } = t
  const it = cases(t)
  const name = kind === 'drawer' ? 'drawer' : ''
  await it('320 by 256, paragraphs that can be seen whole', { html: dialog(name, body), size: [320, 256], was: 0, is: 6, run: seen })
  await it('320 by 256, fields left covered after Tab', { html: dialog(name, fields), size: [320, 256], is: 0, run: (p) => covered(p, engine) })
  await it('1280 by 500, title and actions stick (control)', { html: dialog(name, body), size: [1280, 500], was: 'sticky', is: 'sticky', run: () => page.evaluate(() => getComputedStyle(d.querySelector('footer')).position) })
  if (kind === 'dialog') {
    await it('a word longer than the title\'s line: scrolls sideways', { html: dialog('', body).replace(title, 'Grundstücksverkehrsgenehmigungszuständigkeitsübertragungsverordnung'), size: [390, 700], was: true, is: false, run: () => page.evaluate(() => { d.showModal(); return d.scrollWidth > d.clientWidth }) })
    // The document's example, as written there.
    const example = (at) => /```html\n(<button[\s\S]*?)```/.exec(readFileSync(join(at, 'src/components/dialog.md'), 'utf8'))[1]
    for (const [when, at, enter, land] of [['before', before, [true, '', false], 'button'], ['after', after, [false, 'save', true], 'title']]) {
      if (!at) continue
      await serve(page, at); await page.setViewportSize({ width: 1000, height: 700 })
      await blank(example(at)); await page.click('[command=show-modal]'); await wait(page)
      expect(`${when}: the example: opens on`, await page.evaluate(() => document.activeElement.name || document.activeElement.localName), land)
      await page.focus('[name=title]'); await page.keyboard.type('Quince'); await press(page, 'Enter')
      expect(`${when}: the example, Enter in the field: open, answer, in the form`, await page.evaluate(() => { const d = document.getElementById('edit'); return [d.open, d.returnValue, new FormData(d.querySelector('form')).get('title') === 'Quince'] }), enter)
      await page.evaluate(() => { const d = document.getElementById('edit'); d.returnValue = ''; if (!d.open) d.showModal() }); await page.click('footer .plain'); await wait(page)
      expect(`${when}: the example, Cancel: open, answer, words kept`, await page.evaluate(() => { const d = document.getElementById('edit'); return [d.open, d.returnValue, d.querySelector('[name=title]').value] }), [false, when === 'before' ? 'cancel' : '', 'Quince'])
    }
  } else for (const [when, at, answer] of [['before', before, [false, true]], ['after', after, [true, false]]]) {
    if (!at) continue
    await serve(page, at); await page.setViewportSize({ width: 1000, height: 700 }); await page.goto(`${t.base}/dev/drawer.html`)
    await page.click('[commandfor=filters][command=show-modal]'); await wait(page, 500); await page.check('[name=cooked]'); await page.click('#filters footer .plain'); await wait(page, 500)
    expect(`${when}: Reset on the page: still open, box still ticked`, await page.evaluate(() => [document.getElementById('filters').open, document.querySelector('[name=cooked]').checked]), answer)
  }
})

// ---- tooltip ----
const hinted = (more = '') => `<button type="button" id="b" interestfor="t" aria-label="Icon" ${more}>I</button><insufferable-tooltip id="t" popover="hint">Words of the hint</insufferable-tooltip>`
if (want('tooltip')) await probe('tooltip', async (t) => {
  const { page, engine } = t
  const it = cases(t)
  const up = () => page.evaluate(() => document.getElementById('t').matches(':popover-open'))
  const chromium = engine === 'chromium' // it has interestfor, and closes both layers itself
  await it('hint inside a dialog, one Escape: hint, dialog', { html: `<dialog id="d"><button type="button">First</button>${hinted()}</dialog>`, names: ['tooltip'], was: [false, false], is: [false, !chromium], run: async () => { await page.evaluate(() => d.showModal()); await page.keyboard.press('Shift'); await page.focus('#b'); await wait(page, 700); if (!await up()) return 'the hint never showed'; await press(page, 'Escape'); return [await up(), await page.evaluate(() => d.open)] } })
  await it('the pointer goes to the hint and rests there: shown', { html: `<p style="padding:3rem">${hinted()}</p>`, names: ['tooltip'], was: chromium, is: true, run: async () => { await page.hover('#b'); await wait(page, 700); const r = await page.locator('#t').boundingBox(); await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 2 }); await wait(page, 700); return up() } })
  await it('then leaves: shown', { html: `<p style="padding:3rem">${hinted()}</p>`, names: ['tooltip'], was: false, is: false, run: async () => { await page.hover('#b'); await wait(page, 700); const r = await page.locator('#t').boundingBox(); await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 2 }); await wait(page, 300); await page.mouse.move(600, 600); await wait(page, 700); return up() } })
  await it('Tab reaches it: shown', { html: `<input id="x">${hinted()}`, names: ['tooltip'], was: true, is: true, run: async () => { await page.focus('#x'); await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); await wait(page, 700); return up() } })
  // The repairs of wave 2, which the patches do not hold: with --built alone.
  const rest = async (between) => { await page.hover('#b'); await wait(page, 50); await between(); await wait(page, 700); return up() }
  const beside = `<p style="padding:3rem">${hinted()}</p>`
  await it('a bare popover: the open menu, the hint', { html: `<div id="m" popover>Menu</div>${beside.replace('popover="hint"', 'popover')}`, names: ['tooltip'], is: built ? [true, true] : undefined, run: async () => { await page.evaluate(() => m.showPopover()); const shown = await rest(async () => {}); return [await page.evaluate(() => m.matches(':popover-open')), shown] } })
  await it('the control removed before the delay: shown', { html: beside, names: ['tooltip'], is: built ? false : undefined, run: () => rest(() => page.evaluate(() => b.remove())) })
  await it('a press before the delay: shown', { html: beside, names: ['tooltip'], is: built && !chromium ? false : undefined, run: () => rest(async () => { await page.mouse.down(); await page.mouse.up() }) })
  await it('a press before the delay, then onto the icon: shown', { html: beside.replace('</button>', '<i id="icon" style="display:inline-block;width:3rem;height:1rem"></i></button>'), names: ['tooltip'], is: built && !chromium ? false : undefined, run: async () => { const box = await page.locator('#b').boundingBox(); await page.mouse.move(box.x + 3, box.y + 3); await wait(page, 50); await page.mouse.down(); await page.mouse.up(); await page.hover('#icon'); await wait(page, 700); return up() } })
  if (!chromium) await it('no hint is written on the platform\'s kind', { html: hinted(), names: ['tooltip'], was: 'manual', is: 'hint', run: () => page.evaluate(() => document.getElementById('t').popover) })
})
if (want('tooltip')) await probe('tooltip, a tap', async (t) => {
  const { page, engine } = t
  await cases(t)('tapped: shown', { html: `<p style="padding:3rem">${hinted()}</p>`, names: ['tooltip'], was: engine === 'firefox', is: false, run: async () => { await page.tap('#b'); await wait(page, 700); return page.evaluate(() => document.getElementById('t').matches(':popover-open')) } })
}, { hasTouch: true })
if (want('tooltip')) await probe('tooltip, forced colours', async (t) => {
  const { page } = t
  await cases(t)('an edge', { html: `<p style="padding:3rem">${hinted()}</p>`, names: ['tooltip'], was: '0px', is: '1px', run: async () => { await page.hover('#b'); await wait(page, 700); return page.evaluate(() => getComputedStyle(document.getElementById('t')).borderBlockStartWidth) } })
}, { engines: ['chromium', 'firefox'], forcedColors: 'active' })

// ---- the item and the button that are not available ----
if (want('reach')) await probe('reach', async (t) => {
  const { page } = t
  const it = cases(t, reached)
  const off = 'aria-disabled="true"'
  await it('Right three times over an unavailable button', { html: `<insufferable-toolbar aria-label="x"><button type="button" id="a">A</button><button type="button" id="b" ${off}>B</button><button type="button" id="z" disabled>Z</button><button type="button" id="c">C</button></insufferable-toolbar>`, names: ['toolbar'], was: ['c', 'a', 'c'], is: ['b', 'c', 'a'], run: async () => { const out = []; await page.focus('#a'); for (let i = 0; i < 3; i++) { await press(page, 'ArrowRight'); out.push(await focused(page)) } return out } })
  await it('pressed there, a toggle: state, command heard', { html: `<insufferable-toolbar aria-label="x"><button type="button" id="b" aria-pressed="false" ${off}>B</button></insufferable-toolbar><script>window.heard = []; document.addEventListener('command', (e) => heard.push(e.command), true)</script>`, names: ['toolbar'], was: ['false', ['--press']], is: ['false', ['--press']], run: async () => { await page.focus('#b'); await press(page, 'Enter'); return page.evaluate(() => [b.ariaPressed, heard]) } })
  const items = `${opener()}<insufferable-menu id="m" popover><button type="button" id="one">Cut</button><button type="button" id="no" ${off} commandfor="d" command="show-modal">Send <small>(no address)</small></button><button type="button" id="z" disabled>Z</button><button type="button" id="two">All</button></insufferable-menu><dialog id="d"></dialog>
    <script>window.heard = []; no.addEventListener('click', (e) => heard.push(e.defaultPrevented))</script>`
  await it('Down three times in the menu', { html: items, names: ['menu'], was: ['one', 'two', 'one'], is: ['one', 'no', 'two'], run: async () => { const out = []; await page.focus('#o'); for (let i = 0; i < 3; i++) { await press(page, 'ArrowDown'); out.push(await focused(page)) } return out } })
  for (const how of ['Enter', 'Space', 'click']) await it(`the unavailable item by ${how}: dialog, menu open, focus, click heard as cancelled`, { html: items, names: ['menu'], was: [true, false, [false]], is: [false, true, [true], 'no'], run: async () => {
    await page.focus('#o'); await press(page, 'ArrowDown')
    if (how === 'click') await page.click('#no', { force: true }); // Playwright waits for ever for an unavailable item
    else { await page.focus('#no'); await press(page, how) }
    await wait(page); const got = await page.evaluate(() => [d.open, m.matches(':popover-open'), heard]); return got[0] ? got : [...got, await focused(page)]
  } })
  await it('the reason is not in the item\'s faint colour', { html: items, names: ['menu'], was: true, is: false, run: async () => { await page.focus('#o'); await press(page, 'ArrowDown'); return page.evaluate(() => getComputedStyle(document.querySelector('#no small')).color === getComputedStyle(no).color) } })
  if (!built) return // what follows came after the patches
  const log = `<script>window.heard = []; document.addEventListener('command', (e) => heard.push(e.command), true); document.addEventListener('submit', (e) => { e.preventDefault(); heard.push('submit') }, true)</script>`
  for (const [what, button, sent] of [
    ['a button that closes the toolbar itself', 'type="button" commandfor="bar" command="hide-popover"', []],
    ['a toggle written to send the form', 'type="submit" aria-pressed="false"', []],
    ["the app's command to another target", 'type="button" commandfor="a" command="--x"', ['--x']],
    ["control: the app's own command to the toolbar", 'type="button" commandfor="bar" command="--undo"', ['--undo']],
  ]) await it(`unavailable, ${what}: sent, toolbar still open`, { html: `<form><insufferable-toolbar id="bar" popover aria-label="x"><button type="button" id="a">A</button><button id="b" ${off} ${button}>B</button></insufferable-toolbar></form>${log}`, names: ['toolbar'], is: [sent, true], run: async () => { await page.evaluate(() => bar.showPopover()); await page.focus('#a'); await press(page, 'ArrowRight', 'Enter'); return page.evaluate(() => [heard, bar.matches(':popover-open')]) } })
  for (const [host, open, close] of [['toolbar', '<insufferable-toolbar id="host">', '</insufferable-toolbar>'], ['menu', '<insufferable-menu id="host" popover="manual">', '</insufferable-menu>']]) for (const [what, command, sent] of [["the app's command", '--x', ['--x']], ['a dialog', 'show-modal', []]])
    await it(`unavailable, in a ${host}, ${what} to another target: sent, dialog open`, { html: `${open}<button type="button" id="b" ${off} commandfor="d" command="${command}">B</button>${close}<dialog id="d"></dialog>${log}`, names: [host], is: [sent, false], run: async () => { await page.evaluate(() => { if (host.popover) host.showPopover() }); await wait(page); await page.focus('#b'); await press(page, 'Enter'); return page.evaluate(() => [heard, d.open]) } })
  for (const how of ['Enter', 'Space', 'ArrowDown', 'ArrowUp', 'click']) await it(`a menu's own button, unavailable, by ${how}: open, page scrolled`, { html: `${opener().replace('id=', `${off} id=`)}<insufferable-menu id="m" popover><button type="button">Cut</button></insufferable-menu><div style="block-size: 3000px"></div>`, names: ['menu'], is: [false, 0], run: async () => { await page.focus('#o'); if (how === 'click') await page.click('#o', { force: true }); else await press(page, how); await wait(page); return page.evaluate(() => [m.matches(':popover-open'), scrollY]) } })
})
