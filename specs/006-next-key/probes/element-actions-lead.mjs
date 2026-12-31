// The plans of elements/actions.md, built and looked at: the three patches in notes/elements/ (link, button, icon) are
// applied to a copy of the base commit in the system's temporary folder, built there, and its stylesheet is served in
// place of dist/insufferable.css. The shipped files are only read. `unavailable` adds button-unavailable.patch.
// `replies` is the exception: it takes no patched copy, and runs on the repository's own dist/, after building.
//   node element-actions-lead.mjs [link|button|unavailable|squeeze|icon|pages|replies ...]
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { probe } from './browser.mjs'

const root = fileURLToPath(new URL('../../..', import.meta.url)), notes = new URL('../notes/elements/', import.meta.url)
const only = process.argv.slice(2), want = (name) => !only.length || only.includes(name)

const copy = mkdtempSync(join(tmpdir(), 'ins-actions-'))
process.on('exit', () => rmSync(copy, { recursive: true, force: true }))
execFileSync('sh', ['-c', `git -C "${root}" archive cda1976 | tar -x -C "${copy}"`])
symlinkSync(join(root, 'node_modules'), join(copy, 'node_modules'))
execFileSync('node_modules/.bin/tsc', { cwd: copy })
execFileSync('node', ['scripts/build.mjs'], { cwd: copy })
const SHIPPED = readFileSync(join(copy, 'dist/insufferable.css'), 'utf8')
for (const folder of ['dev', 'dist']) cpSync(join(copy, folder), join(copy, 'shipped', folder), { recursive: true })
for (const name of ['link', 'button']) execFileSync('patch', ['-p1', '-s', '-i', fileURLToPath(new URL(`${name}.patch`, notes))], { cwd: copy })
// The icon's as it was for that commit: today's is made for a later kit.
execFileSync('patch', ['-p1', '-s'], { cwd: copy, input: execFileSync('git', ['-C', root, 'show', 'b8c6e38:specs/006-next-key/notes/elements/icon.patch']) })
execFileSync('node_modules/.bin/tsc', { cwd: copy })
execFileSync('node', ['scripts/build.mjs'], { cwd: copy })
const BUILT = readFileSync(join(copy, 'dist/insufferable.css'), 'utf8')
execFileSync('patch', ['-p1', '-s', '-i', fileURLToPath(new URL('button-unavailable.patch', notes))], { cwd: copy })
execFileSync('node', ['scripts/build.mjs'], { cwd: copy })
const GREY = readFileSync(join(copy, 'dist/insufferable.css'), 'utf8')

const serve = async (page, css) => {
  await page.unroute('**/dist/insufferable.css')
  await page.route('**/dist/insufferable.css', (route) => route.fulfill({ contentType: 'text/css', body: css }))
}
const still = '<style>*, *::before, *::after { transition: none !important }</style>'
const all = (page, selector, names) => page.$$eval(selector, (found, names) => found.map((e) => { const s = getComputedStyle(e); return names.map((n) => s.getPropertyValue(n)).join(' | ') }), names)
// Chromium's own tree; elsewhere Playwright's reading of the page.
const nameOf = async (page, engine, selector) => {
  if (engine !== 'chromium') return (await page.locator(selector).ariaSnapshot()).match(/"(.*?)"/)?.[1] ?? ''
  const cdp = await page.context().newCDPSession(page)
  const { root: { nodeId } } = await cdp.send('DOM.getDocument')
  const { nodeId: at } = await cdp.send('DOM.querySelector', { nodeId, selector })
  const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId: at, fetchRelatives: false })
  return nodes[0].name?.value ?? ''
}

if (want('link')) await probe('link: where the reader already is', async ({ page, blank, see, expect }) => {
  const look = ['color', 'font-weight', 'text-decoration-line', 'text-decoration-thickness', 'background-color']
  const html = `${still}<nav id="menu"><a href="/1">Pantry</a> <a href="/2" aria-current="page">Harvest</a> <a href="/3" aria-current="false">Recipes</a> <a href="/4" aria-current="">Settings</a> <a href="/5" aria-current="step">Third</a></nav>
    <ul class="pagination"><li><a href="/1">1</a></li><li><a href="/2" aria-current="page">2</a></li></ul>
    <ol class="breadcrumb"><li><a href="/1">Pantry</a></li><li><a href="/2" aria-current="page">Harvest</a></li></ol>`
  const at = async (css, more = '') => {
    await serve(page, css); await blank(html + more)
    return { menu: await all(page, '#menu a', look), others: await all(page, '.pagination a, .breadcrumb a', look) }
  }
  const before = await at(SHIPPED), after = await at(BUILT)
  expect('as shipped the current link is like its neighbour', before.menu[1] === before.menu[0], true)
  see('built, neighbour', after.menu[0]); see('built, current', after.menu[1])
  expect('built, it is not', after.menu[1] !== after.menu[0], true)
  expect('its line is the thicker one', after.menu[1].split(' | ')[3], '2px')
  expect('false and an empty value stay plain', [after.menu[2], after.menu[3]], [after.menu[0], after.menu[0]])
  expect('a step is marked too', after.menu[4], after.menu[1])
  expect('pagination and breadcrumb are as they were', after.others, before.others)
  await page.hover('#menu a:nth-child(2)')
  expect('under the pointer the current link is as it was', (await all(page, '#menu a', look))[1], after.menu[1])
  await page.hover('#menu a:nth-child(1)')
  expect('control: its neighbour is not', (await all(page, '#menu a', look))[0] === after.menu[0], false)
  const own = await at(BUILT, '<style>nav a { color: rgb(1, 2, 3); font-weight: 700; text-decoration: none }</style>')
  expect("a page's own rule wins", own.menu[1], own.menu[0])
  const heavy = await at(BUILT.replace(/a:any-link:where\(\[aria-current\]:not\((.*?)\)\) \{/, 'a:any-link[aria-current]:not($1) {'))
  expect('control: the same rule with weight does change the others', heavy.others.join() === before.others.join(), false)
})

const icon = '<insufferable-icon name="mail"></insufferable-icon>'
// Nine buttons: three variants, each an icon, a word, and both. One picture of each, its ring stopped partway.
const nine = async (page, blank, css, attr) => {
  const inside = [icon, 'Bold', `${icon} Bold`]
  await serve(page, css)
  await blank(`<style>*, *::after { transition: none !important; animation-play-state: paused !important; animation-delay: -250ms !important }</style>${['', 'solid', 'plain'].map((k) => inside.map((w) => `<button class="${k}" ${w === icon ? 'aria-label="Bold"' : ''} ${attr}>${w}</button>`).join(' ')).map((r) => `<p>${r}</p>`).join('')}<script type="module" src="/dist/components/icon.js"></script>`)
  await page.evaluate(() => Promise.all([document.fonts.ready, customElements.whenDefined('insufferable-icon')]))
  const out = []
  for (const b of await page.locator('button').all()) out.push((await b.screenshot({ animations: 'allow' })).toString('base64'))
  return out
}
// Pixels in which two pictures differ by more than a quarter of the range: a smoothed edge that shimmers does not count.
const apart = (page, a, b) => page.evaluate(async (two) => {
  const read = async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }
  const [p, q] = await Promise.all(two.map(read))
  let n = p.length === q.length ? 0 : Infinity; for (let k = 0; k < p.length; k++) if (k % 4 < 3 && Math.abs(p[k] - q[k]) > 64) n++
  return n
}, [a, b])
const alike = async (page, a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (await apart(page, a[i], b[i]) < 20) n++; return n }
const BUTTONS = { words: 'Status', span: '<span>Status</span>', 'icon, span, title': `${icon}<span>Status</span>`, count: 'Status <data value="3">3</data>', key: 'Status <kbd>S</kbd>' }
const row = (busy) => Object.entries(BUTTONS).map(([kind, inside], i) => `<p><button id="b${i}" ${kind.includes('title') ? 'title="What is running"' : ''} ${busy ? 'aria-busy="true"' : ''}>${inside}</button></p>`).join('')
if (want('button')) {
  await probe('button: its name while it waits', async ({ page, blank, engine, see, expect }) => {
    const read = async (css, busy) => {
      await serve(page, css); await blank(still + row(busy) + '<script type="module" src="/dist/components/icon.js"></script>')
      await page.evaluate(() => Promise.all([document.fonts.ready, customElements.whenDefined('insufferable-icon')]))
      const names = []
      for (const i of Object.keys(Object.keys(BUTTONS))) names.push((await nameOf(page, engine, `#b${i}`)).trim())
      return { names, sizes: await page.$$eval('button', (all) => all.map((b) => { const q = b.getBoundingClientRect(); return [q.width.toFixed(1), q.height.toFixed(1)].join('x') })) }
    }
    const idle = await read(BUILT, false), shipped = await read(SHIPPED, true), built = await read(BUILT, true)
    see('idle', idle.names); see('shipped, busy', shipped.names)
    expect('as shipped the busy button in a span has lost its word', shipped.names[1].includes('Status'), false)
    expect('built, every name is what it was', built.names, idle.names)
    expect('and every size', built.sizes, idle.sizes)
  })
  await probe('button: in a shadow root', async ({ page, blank, engine, expect }) => {
    await blank('', { css: false })
    const ground = (css) => page.evaluate((css) => {
      const host = document.body.appendChild(document.createElement('div')), tree = host.attachShadow({ mode: 'open' }), sheet = new CSSStyleSheet()
      sheet.replaceSync(css); tree.adoptedStyleSheets = [sheet]
      tree.innerHTML = '<button>a</button><div><button>b</button></div><insufferable-tabs><button>t</button></insufferable-tabs>'
      const got = [...tree.querySelectorAll('button')].map((b) => getComputedStyle(b).display === 'inline-flex' && getComputedStyle(b).borderRadius === '8px'); host.remove(); return got
    }, css)
    expect('as shipped', await ground(SHIPPED), engine === 'firefox' ? [false, false, false] : [true, true, false])
    expect('built: drawn, and the tab is not', await ground(BUILT), [true, true, false])
  })
  await probe('button: forced colours', async ({ page, blank, see, expect }) => {
    for (const more of ['', 'aria-busy="true"', 'aria-disabled="true"', 'disabled']) for (const [tag, css] of [['shipped', SHIPPED], ['built', BUILT]]) {
      const n = await alike(page, await nine(page, blank, css, `aria-pressed="false" ${more}`), await nine(page, blank, css, `aria-pressed="true" ${more}`))
      see(`${tag}, ${more || 'at rest'}: toggles that look the same on and off, of 9`, n)
      expect(`${tag}, ${more || 'at rest'}: all can be told`, n === 0, tag === 'built')
    }
    // The ring: with the words out of the way, two moments of its turn.
    const turn = async (css) => {
      await serve(page, css)
      const at = []
      for (const delay of ['0ms', '-250ms']) {
        await blank(`<style>*, *::after { animation-play-state: paused !important; animation-delay: ${delay} !important }</style><button aria-busy="true"><span>Status</span></button>`)
        await page.evaluate(() => document.fonts.ready); at.push((await page.locator('button').screenshot({ animations: 'allow' })).toString('base64'))
      }
      await blank('<button aria-busy="true"><span>Status</span></button><style>button::after { content: none !important }</style>')
      await page.evaluate(() => document.fonts.ready)
      const bare = (await page.locator('button').screenshot()).toString('base64')
      // Pixels that change by more than half the way from black to white: a smoothed edge that shimmers does not count.
      const count = (a, b) => page.evaluate(async (two) => {
        const [p, q] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }))
        let n = 0; for (let k = 0; k < p.length; k += 4) if (Math.abs(p[k] - q[k]) > 128) n++
        return n
      }, [a, b])
      return { drawn: await count(at[0], bare), turns: await count(at[0], at[1]) }
    }
    const was = await turn(SHIPPED), is = await turn(BUILT)
    see('the ring, pixels drawn and pixels changed by a quarter turn, as shipped and built', [was, is])
    expect('as shipped it is not seen to turn', was.turns, 0)
    expect('built, it is drawn and seen to turn', is.drawn > 0 && is.turns > 0, true)
  }, { engines: ['chromium', 'firefox'], forcedColors: 'active' })
}

if (want('unavailable')) await probe('button, unavailable, in forced colours', async ({ page, blank, see, expect }) => {
  const no = 'aria-disabled="true"', busy = 'aria-busy="true"'
  for (const [tag, css] of [['shipped', SHIPPED], ['built', BUILT], ['with the grey', GREY]]) {
    for (const more of ['', 'aria-pressed="true"']) {
      const n = await alike(page, await nine(page, blank, css, more), await nine(page, blank, css, `${more} ${no}`))
      expect(`${tag}${more && ', pressed'}: looks as if it could be pressed, of 9`, n, css === GREY ? 0 : 9)
    }
  }
  expect('busy as well: only the ring, as without it', await alike(page, await nine(page, blank, GREY, busy), await nine(page, blank, GREY, `${busy} ${no}`)), 9)
  const loose = GREY.replace(/&\[aria-disabled='true'\]:not\(\[aria-busy='true'\]\)/, "&[aria-disabled='true']")
  expect('the control landed', loose === GREY, false)
  see('control, the rule without its exception: busy and unavailable that look as they did, of 9', await alike(page, await nine(page, blank, GREY, busy), await nine(page, blank, loose, `${busy} ${no}`)))
  const others = '<insufferable-menu><button ATTR>Delete</button></insufferable-menu><insufferable-tabs><button ATTR>Notes</button></insufferable-tabs><ul class="pagination"><li><button ATTR>2</button></li></ul><table><tr><th aria-sort="none"><button ATTR>Name</button></th></tr></table>'
  const read = async (css, attr) => { await serve(page, css); await blank(`<style>* { transition: none !important }</style>${others.replaceAll('ATTR', attr)}`); await page.evaluate(() => document.fonts.ready); const out = []; for (const b of await page.locator('button').all()) out.push((await b.screenshot()).toString('base64')); return out }
  for (const [tag, css] of [['built', BUILT], ['with the grey', GREY]]) {
    const [on, off] = [await read(css, ''), await read(css, no)], moved = []
    for (let i = 0; i < on.length; i++) moved.push(await apart(page, on[i], off[i]))
    see(`${tag}: menu item, tab, pagination button, sort button, pixels that say it is unavailable`, moved)
  }
}, { engines: ['chromium', 'firefox'], forcedColors: 'active' })

if (want('squeeze')) for (const width of [1280, 800]) await probe(`button: a short label beside prose at ${width}`, async ({ page, blank, see, expect }) => {
  const prose = 'The delivery of quinces from the garden behind the old school arrived on Tuesday and is waiting in the kitchen, where somebody should look at it before the weekend and sort the ones that are bruised from the ones that will keep until the new year without any trouble at all.'
  const wraps = 'button { white-space: normal; max-inline-size: 100%; flex-shrink: 0; padding-block: var(--ins-space-1) }'
  const lines = async (css, html) => { await serve(page, SHIPPED); await blank(`<style>${css}</style>${html}`); await page.evaluate(() => document.fonts.ready); return page.$eval('#b', (b) => { const r = document.createRange(); r.selectNodeContents(b); return new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size }) }
  const cell = `<table style="inline-size:100%"><tr><td>${prose}</td><td><button id="b">Take theirs</button></td></tr></table>`
  const actions = `<div style="display:flex;gap:8px"><p>${prose}</p><div><button id="b">Take theirs</button> <button>Keep mine</button></div></div>`
  expect('as shipped, one line in the cell and in the row', [await lines('', cell), await lines('', actions)], [1, 1])
  expect('were every button to wrap, two in the cell', await lines(wraps, cell), 2)
  see('and in the row', await lines(wraps, actions))
  // The writer's own two declarations, on the one long label.
  await blank('<div style="inline-size:200px"><button id="b" style="white-space: normal; max-inline-size: 100%">Save the draft and send it to the whole kitchen</button></div>')
  expect('the writer wraps one long label', await page.$eval('#b', (b) => b.getBoundingClientRect().width <= 200), true)
  // A close button beside a title that wants the whole row.
  const close = async (css) => { await serve(page, css); await blank(`<div style="display:flex;inline-size:260px"><h2 style="white-space:nowrap">Discard the draft and everything in it?</h2><button class="plain" aria-label="Close">${icon}</button></div>`); return page.$eval('button', (b) => Math.round(b.getBoundingClientRect().width)) }
  expect('as shipped the icon button is squeezed', await close(SHIPPED) < 34, true)
  expect('built, it stays square', await close(BUILT), 34)
}, { viewport: { width, height: 700 } })

if (want('icon')) await probe('icon: the name before its script', async ({ page, blank, engine, see, expect }) => {
  const read = async (css) => { await serve(page, css); await blank(`<button>${icon} Messages</button>`); await page.evaluate(() => document.fonts.ready); return { name: (await nameOf(page, engine, 'button')).trim(), shot: (await page.locator('button').screenshot()).toString('base64') } }
  const shipped = await read(SHIPPED), built = await read(BUILT)
  see('as shipped, its first character', shipped.name.codePointAt(0).toString(16))
  expect('as shipped it does not begin with the word', shipped.name.startsWith('Messages'), false)
  expect('built, the name is the word', built.name, 'Messages')
  expect('and not a pixel differs', built.shot === shipped.shot, true)
})

// On the repository's own dist/: nothing is served in its place. The app stops itself, so the page never hangs.
if (want('replies')) await probe('icon: an app that replies to what it writes', async ({ page, blank, expect }) => {
  // Watches one attribute, writes `name` back as it is, and counts its wakes as the label goes and comes.
  const told = async (attribute, label, steps) => {
    await blank(`<insufferable-icon name="mail" ${label}></insufferable-icon><script type="module" src="/dist/components/icon.js"></script>`)
    await page.evaluate(() => customElements.whenDefined('insufferable-icon'))
    return page.evaluate(async ([attribute, steps]) => {
      const icon = document.querySelector('insufferable-icon'), got = []
      let times = 0
      const watch = new MutationObserver(() => { if (++times > 99) return watch.disconnect(); icon.setAttribute('name', icon.getAttribute('name')) })
      watch.observe(icon, { attributeFilter: [attribute] })
      for (const value of steps) {
        times = 0
        if (value === null) icon.removeAttribute('aria-label'); else icon.setAttribute('aria-label', value)
        await new Promise((done) => setTimeout(done, 100))
        got.push([times, icon.getAttribute(attribute)])
      }
      watch.disconnect(); return got
    }, [attribute, steps])
  }
  expect('watching `aria-hidden`, a label given and taken: [wakes, the attribute] each time', await told('aria-hidden', '', ['Mail', null]), [[1, null], [1, 'true']])
  expect('watching `role`, the label taken and given: [wakes, the attribute] each time', await told('role', 'aria-label="Mail"', [null, 'Mail']), [[1, null], [1, 'img']])
})

const PAGES = ['avatar', 'breadcrumb', 'button', 'calendar', 'callout', 'card', 'chips', 'choice', 'choices', 'combobox', 'count', 'demo', 'dialog', 'disclosure', 'divider', 'drawer', 'empty', 'field', 'icon', 'kbd', 'link', 'listbox', 'log', 'menu', 'meter', 'pagination', 'popover', 'progress', 'properties', 'segmented', 'shell', 'skeleton', 'slider', 'status', 'table', 'tabs', 'tag', 'toast', 'toolbar', 'tooltip', 'tree', 'type', 'density', 'index']
const boxes = async (page, base, name, css) => {
  await serve(page, css); await page.goto(`${base}/dev/${name}.html`, { waitUntil: 'load' })
  // The density page writes itself anew after it has loaded, and would lose a style added before.
  await page.waitForTimeout(500)
  await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important; animation: none !important }' })
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(100)
  return page.evaluate(() => {
    const seen = (tag) => [...document.querySelectorAll('body *')].filter((e) => !['SCRIPT', 'STYLE', 'TEMPLATE'].includes(e.tagName)).map((e, i) => { const q = e.getBoundingClientRect(), s = getComputedStyle(e); return [`${tag}${i} ${e.localName} ${e.className} ${(e.ariaLabel ?? e.textContent).trim().replace(/\s+/g, ' ').slice(0, 30)}`, [q.x, q.y, q.width, q.height].map((n) => Math.round(n * 2) / 2).concat(s.display, s.color, s.backgroundColor, s.borderTopColor, s.fontWeight, s.textDecorationThickness).join(' ')] })
    const out = seen('')
    document.querySelectorAll('dialog').forEach((d, n) => { if (d.open) return; d.showModal(); out.push(...seen(`dialog ${n} `)); d.close() })
    return Object.fromEntries(out)
  })
}
const differ = (a, b) => Object.keys(a).filter((key) => a[key] !== b[key])

if (want('pages')) for (const width of [1280, 390]) await probe(`every element on the pages of dev/ at ${width}, shipped against built`, async ({ page, base, see, expect }) => {
  // The pages and the scripts are of that commit too, before the patches: later pages have samples of what they add.
  await page.route(/\/(dev|dist)\//, (route) => { const at = join(copy, 'shipped', new URL(route.request().url()).pathname); return existsSync(at) ? route.fulfill({ path: at }) : route.continue() })
  const moved = {}
  let count = 0
  for (const name of PAGES) {
    const before = await boxes(page, base, name, SHIPPED), again = await boxes(page, base, name, SHIPPED), after = await boxes(page, base, name, BUILT)
    const noise = differ(before, again), off = differ(before, after).filter((key) => !noise.includes(key))
    count += Object.keys(before).length
    if (noise.length) see(`${name}: changes by itself between two loads (left out)`, noise.length)
    if (off.length) moved[name] = off
  }
  see('compared', count)
  for (const [name, keys] of Object.entries(moved)) see(name, [keys.length, keys.slice(0, 8)])
  expect('pages where something changes', Object.keys(moved).filter((name) => !['dialog', 'drawer'].includes(name)), [])
}, { viewport: { width, height: 800 } })
