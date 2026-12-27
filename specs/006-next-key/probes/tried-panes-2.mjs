// Second pass on elements/panes.md: the doubts tried-panes-1.mjs left.
//   READY=<folder> FOCUS=<folder> node specs/006-next-key/probes/tried-panes-2.mjs
// The folders are the built copies tried-panes-1.mjs describes. `edit` rewrites the served shell.js, never a file.
import { readFileSync, existsSync } from 'node:fs'
import { extname, join } from 'node:path'
import { probe } from './browser.mjs'

const { READY, FOCUS } = process.env
if (!READY || !FOCUS) throw new Error('READY and FOCUS must name built copies')
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
const serve = async (page, kit, edit = (s) => s) => {
  await page.unrouteAll()
  if (kit) await page.route(/\/(dist|dev)\//, (route) => {
    const path = new URL(route.request().url()).pathname, file = join(kit, path)
    if (!existsSync(file)) return route.continue()
    const body = path.endsWith('shell.js') ? edit(readFileSync(file, 'utf8')) : readFileSync(file)
    return route.fulfill({ body, contentType: types[extname(file)] ?? 'application/octet-stream' })
  })
}
const must = (source, from, to) => { if (!source.includes(from)) throw new Error(`not in shell.js: ${from}`); return source.replace(from, to) }

// The repair tried for the second button: only a dock's button may say a pane is closed.
const dockOnly = (s) => must(s, '!buttons.some(', "!buttons.filter((b) => b.closest('insufferable-toolbar')).some(")
// The waiting plan built from its words alone, on the ready part.
const prose = (s) => must(must(s,
  "set(pane, 'popover', 'auto');\n                for (const button of buttons)\n                    set(button, 'aria-expanded', 'false');",
  `const active = this.getRootNode().activeElement, dock = buttons.find((b) => b.closest('insufferable-toolbar')), held = !!dock && pane.contains(active);
   set(pane, 'popover', 'auto');
   if (held) pane.showPopover({ source: dock });
   for (const button of buttons) set(button, 'aria-expanded', String(held && button === dock));
   if (held) active.focus();`), 'narrow ?', 'narrow ?')

const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 150)))))
const size = async (page, width, height = 700) => { await page.setViewportSize({ width, height }); await settle(page) }
const where = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id || a.getAttribute('aria-controls') || a.textContent.trim().slice(0, 30) })
const state = (page, id) => page.evaluate((id) => { const p = document.getElementById(id); return p.hasAttribute('popover') ? (p.matches(':popover-open') ? 'over' : 'closed') : p.hidden ? 'hidden' : 'row' }, id)
const scripts = (...n) => n.map((x) => `<script type="module" src="/dist/components/${x}.js"></script>`).join('')
const btn = (id, open, name) => `<button type="button" id="${name ?? `${id}-button`}" aria-expanded="${open}" aria-controls="${id}">${id}</button>`
const shell = ({ attr = '', main = '', order = ['toolbar', 'splitter', 'shell'] } = {}) => `<style>html,body{block-size:100%;margin:0;max-inline-size:none}insufferable-shell{block-size:100%}</style>
<insufferable-shell><insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Left">${btn('left', true)}${btn('extra', false)}</insufferable-toolbar>
<aside class="pane" id="left"><input id="name" aria-label="Name" ${attr}></aside><insufferable-splitter aria-controls="left"></insufferable-splitter>
<aside class="pane" id="extra"><p>Extra</p></aside><main class="pane">${main}<input id="find" aria-label="Find"></main></insufferable-shell>${scripts(...order)}`

await probe('tried panes 2', async ({ page, base, blank, see, expect }) => {
  const open = async (options, width = 1300) => { await size(page, width); await blank(shell(options)); await settle(page) }

  // 1. The second button.
  for (const [name, edit] of [['ready', undefined], ['dock button only', dockOnly]]) {
    await serve(page, READY, edit)
    await open({ main: btn('left', false, 'second') }); await size(page, 900); await size(page, 1300)
    see(`second button says false, ${name}: the open pane after narrow and wide`, await state(page, 'left'))
    await open({ main: btn('extra', false, 'second') }); await page.click('#extra-button'); await settle(page); await size(page, 900); await size(page, 1300)
    see(`opened by its dock, second button stale, ${name}`, await state(page, 'extra'))
    await open({ order: ['shell', 'splitter', 'toolbar'] }, 900); await size(page, 1300)
    see(`case: shell script first, ${name}: closed pane`, await state(page, 'extra'))
  }

  // 2. The waiting plan from its words.
  await serve(page, READY, prose)
  await open(); await page.focus('#name'); await page.keyboard.type('two bru'); await size(page, 900); await page.keyboard.type('ised')
  see('words only: letters, pane', [await page.inputValue('#name'), await state(page, 'left')])
  await page.keyboard.press('Escape'); await settle(page)
  see('words only: after Escape, focus, pane, button', [await where(page), await state(page, 'left'), await page.getAttribute('#left-button', 'aria-expanded')])
  await open(); await page.focus('#name'); await size(page, 900); await size(page, 1300)
  see('words only: wide again, focus', await where(page))

  // 3. The waiting plan as patched: what it does not name.
  await serve(page, FOCUS)
  await open({ attr: 'autofocus' }, 900); await page.waitForTimeout(500)
  see('loaded narrow with autofocus in a side pane: pane, focus', [await state(page, 'left'), await where(page)])
  await open({ order: ['shell', 'splitter', 'toolbar'] }); await page.focus('#name'); await size(page, 900)
  expect('shell script first, focus held: pane, focus, button', [await state(page, 'left'), await where(page), await page.getAttribute('#left-button', 'aria-expanded')], ['over', 'name', 'true'])
  await page.keyboard.press('Escape'); await settle(page)
  expect('... then Escape', [await state(page, 'left'), await where(page), await page.getAttribute('#left-button', 'aria-expanded')], ['closed', 'left-button', 'false'])

  await size(page, 1300); await page.goto(`${base}/dev/shell.html`); await settle(page)
  await page.addStyleTag({ content: 'body > insufferable-shell { --ins-size-shell-narrow: 74rem }' })
  await page.locator('#structure [role=treeitem]').first().focus(); const row = await where(page); await size(page, 900)
  expect('dev/shell.html, on a tree row, narrow: pane and focus', [await state(page, 'structure'), await where(page)], ['over', row])
  await page.keyboard.press('ArrowDown'); see('  Down then goes to', await where(page))
  await page.keyboard.press('Escape'); await settle(page)
  expect('... then Escape: focus', await where(page), 'structure')

  // 4. Widths: the plan says 802 or more at 1013, and at least 322 beside.
  await serve(page, READY)
  for (const width of [1013, 1183, 1184, 1185, 1200]) {
    await size(page, width); await page.goto(`${base}/dev/shell.html`); await settle(page)
    see(`dev/shell.html at ${width}: shell, main, pane`, await page.evaluate(() => [document.querySelector('insufferable-shell').getBoundingClientRect().width, document.querySelector('main').getBoundingClientRect().width, document.querySelector('aside.pane').hasAttribute('popover') ? 'behind' : 'beside']))
  }

  // 5. Firefox sent input and change from a splitter already at its end: what moved?
  for (const [name, kit] of [['as built', null], ['ready', READY]]) {
    await serve(page, kit); await open()
    const bar = 'insufferable-splitter'
    await page.evaluate(() => { window.heard = []; for (const t of ['input', 'change']) document.addEventListener(t, (e) => heard.push(`${t}:${e.target.value}`)) })
    for (const by of [900, 60, 60]) {
      const b = await page.locator(bar).boundingBox(), x = b.x + b.width / 2
      await page.evaluate(() => { heard.length = 0 }); await page.mouse.move(x, 300); await page.mouse.down(); await page.mouse.move(x + by, 300, { steps: 4 }); await page.mouse.up(); await settle(page)
      see(`${name}, drag ${by} from x=${Math.round(x)}`, await page.evaluate(() => [...new Set(heard)]))
    }
  }
})
