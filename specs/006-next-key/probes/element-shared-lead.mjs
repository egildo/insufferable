// shared: what several elements have in common, before and after the plans in elements/shared.md.
// Run from the repository root: node specs/006-next-key/probes/element-shared-lead.mjs [part ...] [--built]
// Parts: ring (exceptions, its second half) hidden paper keys names type small frame. Without a part, all of them.
// Without --built the sheet's proposals are laid over today's sheet and the modules are today's; with it, nothing is added.
import { execFileSync } from 'node:child_process'
import { globSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const built = process.argv.includes('--built')
const asked = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const part = (name) => !asked.length || asked.includes(name)

const forced = `@media (forced-colors: active) {
  :not(:focus-visible, :has(:focus-visible), [role='treeitem']:focus-visible > span, :user-invalid, [aria-invalid='true']) { outline-style: none; }
  insufferable-splitter:focus-visible { outline-style: solid; }
  button[aria-busy='true']:focus-visible { color: initial; }
}`
const hides = `[hidden]:not([hidden='until-found' i]) { display: none; }`
const over = (rules) => `@layer ins.tokens, ins.base, ins.components, ins.last; @layer ins.last { ${rules} }`
const still = '*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important }'

const differ = (page, p, q) => page.evaluate(async (two) => {
  const [a, b] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }))
  let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > 200) n++
  return n
}, [p.toString('base64'), q.toString('base64')])

// Every kind of control on every page of the kit: one of each tag, role, class and state. The scout's probe took 35 made by hand.
if (part('ring')) await probe('ring: forced colours, the controls of every page', async ({ page, base, engine, see, expect }) => {
  const without = ['studio', 'index', 'density', 'demo', 'figcraft']
  const pages = globSync('dev/*.html').map((f) => f.slice(4, -5)).filter((n) => !without.includes(n) && (!process.env.PAGES || process.env.PAGES.split(',').includes(n))).sort()
  const lost = [], lit = []; let seen = 0
  for (const name of pages) {
    await page.goto(`${base}/dev/${name}.html`); await page.waitForTimeout(250)
    await page.addStyleTag({ content: still + (built ? '' : over(forced)) })
    lit.push(...await page.evaluate((name) => [...new Set([...document.querySelectorAll('body *')].filter((e) => { const s = getComputedStyle(e); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) && e.checkVisibility() && !e.matches(':focus-visible, :has(:focus-visible), :user-invalid, [aria-invalid=true], [role=radiogroup][aria-invalid=true] [type=radio], .narrow') }).map((e) => `${name}: ${e.localName}`))], name))
    const all = await page.$$('a[href], button, input, select, textarea, summary, [tabindex]'), kinds = new Set()
    for (const e of all) {
      const kind = await e.evaluate((e) => {
        if (!e.checkVisibility() || e.disabled || e.matches('[type=hidden]') || e.tabIndex < -1) return null
        const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return null
        return [e.localName, e.type ?? '', e.className, ...['role', 'aria-invalid', 'aria-pressed', 'aria-busy', 'aria-disabled', 'aria-selected', 'aria-current'].map((a) => e.getAttribute(a) ?? ''), e.closest('fieldset, ul, table, nav, li, th, td')?.className ?? ''].join('|')
      })
      if (!kind || kinds.has(kind)) continue; kinds.add(kind)
      await e.evaluate((e) => { document.activeElement?.blur(); e.scrollIntoView({ block: 'center' }) })
      // The row, the segment and the strip draw the ring for the control they hold.
      const r = await e.evaluate((e) => { const b = (e.closest('fieldset.segmented, .choices label') ?? e).getBoundingClientRect(); return { x: b.x, y: b.y, width: b.width, height: b.height } })
      const clip = { x: Math.max(0, r.x - 7), y: Math.max(0, r.y - 7), width: Math.min(r.width + 14, 700), height: Math.min(r.height + 14, 300) }
      const rest = await page.screenshot({ clip }).catch(() => null)
      const got = await e.evaluate((e) => { e.focus({ focusVisible: true, preventScroll: true }); return document.activeElement === e && e.matches(':focus-visible') })
      if (!rest || !got) continue
      await page.waitForTimeout(30); seen++
      const n = await differ(page, rest, await page.screenshot({ clip }))
      if (n < 60) lost.push(`${name}: ${kind.replace(/\|+/g, ' ').trim()} ${n}`)
    }
  }
  see('controls focused', seen)
  see('focus changes fewer than 60 pixels', lost)
  expect('outlined with nobody on it', lit, [])
}, { engines: ['chromium', 'firefox'], forcedColors: 'active', viewport: { width: 900, height: 800 } })

// What the general rule cannot see, first without its own line.
if (part('ring') || asked.includes('exceptions')) await probe('ring: the exceptions', async ({ page, blank, engine, see, expect }) => {
  const modules = ['tree', 'splitter'].map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
  const html = `<style>${still} body { padding: 30px }</style><button aria-busy="true" id="busy">Saving</button><p><input id="field" aria-label="Fine"> <input id="refused" aria-label="Refused" aria-invalid="true"></p>
    <insufferable-tree aria-label="Doc" style="width:200px"><ul><li id="row"><span>Section</span></li><li><span>Paragraph</span></li></ul></insufferable-tree>
    <div style="display:flex;height:120px;gap:8px"><div id="pane" style="width:80px">Pane</div><insufferable-splitter id="split" aria-controls="pane"></insufferable-splitter><div>Main</div></div>${modules}`
  const bare = '@media (forced-colors: active) { :not(:focus-visible, :has(:focus-visible), :user-invalid, [aria-invalid=true]) { outline-style: none } }'
  const measure = async (rules) => {
    await blank(html + (rules ? `<style>${over(rules)}</style>` : '')); await page.waitForTimeout(250)
    const out = {}
    for (const id of ['busy', 'field', 'refused', 'row', 'split']) {
      const e = page.locator(`#${id}`), r = await e.boundingBox(), clip = { x: r.x - 7, y: r.y - 7, width: r.width + 14, height: r.height + 14 }
      await page.evaluate(() => document.activeElement.blur()); const rest = await page.screenshot({ clip })
      await e.evaluate((e) => e.focus({ focusVisible: true })); out[id] = await differ(page, rest, await page.screenshot({ clip }))
    }
    return out
  }
  if (!built) {
    see('today', await measure(''))
    const alone = await measure(bare); see('the general rule alone', alone)
    expect('without its line the row shows no focus, in Firefox nor does the busy button', [alone.row, engine === 'firefox' ? alone.busy : 0], [0, 0])
  }
  const last = await measure(built ? '' : forced); see('with its exceptions', last)
  // The plan that waits for the author's look: a refused control is dashed until the focus reaches it.
  const dashed = forced.replace(", :user-invalid, [aria-invalid='true']", '').replace(/\}\s*$/, ":is(input, select, textarea):is(:user-invalid, [aria-invalid='true'], [role='radiogroup'][aria-invalid='true'] [type='radio']):not(:focus-visible) { outline-style: dashed; } }")
  if (!built) expect('dashed, a refused field shows its focus, and still differs from a sound one', await (async () => {
    const seen = (await measure(dashed)).refused > 60
    const [fine, off] = await page.evaluate(() => { document.activeElement.blur(); return ['field', 'refused'].map((id) => getComputedStyle(document.getElementById(id)).outlineStyle) })
    return [seen, fine, off]
  })(), [true, 'none', 'dashed'])
  expect('focus is seen on a field, a busy button, a row and the splitter', ['busy', 'field', 'row', 'split'].filter((id) => last[id] < 60), [])
}, { engines: ['chromium', 'firefox'], forcedColors: 'active' })

// What the list of controls in last.css leaves alone: a ring an app's element draws by :host, and the parent of a focused control.
if (part('ring')) await probe('ring: what the rule leaves alone', async ({ page, blank, expect }) => {
  await blank(`<app-field></app-field><app-box>Mine</app-box>
    <details><summary id="sum"><a id="link" href="#x">Help</a></summary>words</details>
    <insufferable-tree aria-label="Doc"><ul><li><span id="row">Section <button type="button" id="go">Go</button></span></li></ul></insufferable-tree>
    <fieldset class="segmented" id="seg"><legend>View</legend><label><input type="radio" name="v" id="radio" checked> List</label><label><input type="radio" name="v"> Grid</label></fieldset>
    <script>for (const [name, css, inner] of [['app-field', ':host(:focus-within) { outline: 2px solid }', '<input id="in">'], ['app-box', ':host { outline: 2px dashed }', '<slot></slot>']]) customElements.define(name, class extends HTMLElement { constructor() { super(); this.attachShadow({ mode: 'open' }).innerHTML = '<style>' + css + '</style>' + inner } })</script>
    <script type="module" src="/dist/components/tree.js"></script>`)
  await page.waitForFunction(() => customElements.get('insufferable-tree'))
  const styles = (focus, ...read) => page.evaluate(([focus, read]) => {
    const find = (id) => document.getElementById(id) ?? document.querySelector(id) ?? document.querySelector('app-field').shadowRoot.getElementById(id)
    if (focus) find(focus).focus({ focusVisible: true })
    return read.map((id) => getComputedStyle(find(id)).outlineStyle)
  }, [focus, read])
  expect('an app element keeps its permanent dashed ring', await styles(null, 'app-box'), ['dashed'])
  expect("an app element's ring for the focus within", await styles('in', 'app-field'), ['solid'])
  expect('a link in a summary rings alone: link, summary', await styles('link', 'link', 'sum'), ['solid', 'none'])
  expect('a button in a tree row rings alone: button, row', await styles('go', 'go', 'row'), ['solid', 'none'])
  expect('a segmented control rings when its radio has the focus', await styles('radio', 'seg'), ['solid'])
}, { engines: ['chromium', 'firefox'], forcedColors: 'active' })

if (part('paper') && built) await probe('paper: a link in a mark, in a dark app', async ({ page, blank, expect }) => {
  await blank('<style>:root { color-scheme: dark }</style><p><mark>Quinces, <a id="in" href="#x">picked late</a></mark>, and <a id="out" href="#x">medlars</a>.</p>')
  const colour = (id) => page.$eval(`#${id}`, (e) => getComputedStyle(e).color)
  for (const media of ['screen', 'print']) {
    await page.emulateMedia({ media })
    expect(`${media}: it takes the mark's colour, one outside does not`, [await colour('in'), await colour('out') !== 'rgb(0, 0, 0)'], ['rgb(0, 0, 0)', true])
  }
  await page.emulateMedia({ media: 'screen' }); await page.hover('#in')
  expect('under the pointer too', await colour('in'), 'rgb(0, 0, 0)')
})

const paper = '@media print { pre { white-space: pre-wrap; overflow-wrap: break-word; } mark { print-color-adjust: exact; } }'
const inBase = (rules) => `@layer ins.base { ${rules} }`
if (part('paper')) await probe('paper: what a browser prints, A4, backgrounds off', async ({ page, blank, see, expect }) => {
  const command = 'tabularius import ./quince/2026/cones/orchard-and-storage-notes.csv --columns variety,picked,crate,weight --sort weight --descending --limit 40 --last-word-of-the-command'
  const place = `https://example.org/${'orchard-and-storage-notes-'.repeat(7)}last-word-of-the-address`
  const file = join(mkdtempSync(join(tmpdir(), 'shared-paper-')), 'page.pdf')
  const print = async (body, css) => {
    await blank(`<style>${css}</style>${body}`)
    await page.pdf({ path: file, format: 'A4', printBackground: false, margin: { top: '15mm', bottom: '15mm', left: '15mm', right: '15mm' } })
    const text = execFileSync('pdftotext', ['-raw', file, '-']).toString(), size = /<word[^>]*yMin="([\d.]+)"[^>]*yMax="([\d.]+)">Ordinary/.exec(execFileSync('pdftotext', ['-bbox', file, '-']).toString())
    const inside = [...execFileSync('pdftotext', ['-bbox', file, '-']).toString().matchAll(/xMax="([\d.]+)"/g)].every((m) => +m[1] <= 595)
    const ppm = execFileSync('pdftoppm', ['-r', '60', '-singlefile', file]); const at = ppm.indexOf('255\n') + 4
    let tinted = 0; for (let i = at; i + 2 < ppm.length; i += 3) if (Math.max(ppm[i], ppm[i + 1], ppm[i + 2]) - Math.min(ppm[i], ppm[i + 1], ppm[i + 2]) > 60) tinted++
    return { words: text.replace(/\s/g, ''), size: size && +(size[2] - size[1]).toFixed(1), inside, tinted }
  }
  const css = built ? '' : inBase(paper)
  const code = `<p>Ordinary words</p><pre><code>${command}</code></pre>`, marked = '<p>Ordinary words, <mark>and the marked ones</mark>.</p>'
  if (!built) {
    const [c, m] = [await print(code, ''), await print(marked, '')]
    see('today: the text is as tall as', `${c.size} pt beside code, ${m.size} pt without`)
    expect('today: the end of a long command is printed', c.words.includes('last-word-of-the-command') && c.inside, false)
    expect('today: coloured pixels under a mark', m.tinted, 0)
  }
  const [c, m] = [await print(code, css), await print(marked, css)]
  expect('the end of the command is printed, at full size', [c.words.includes('last-word-of-the-command') && c.inside, c.size], [true, m.size])
  const address = `<p>Ordinary words</p><pre><code>https://example.org/${'orchard'.repeat(16)}the_last_letters</code></pre>`, a = await print(address, css)
  expect('an address longer than the sheet breaks', [a.words.includes('the_last_letters') && a.inside, a.size], [true, m.size])
  if (!built) { const b = await print(address, css.replace('overflow-wrap: break-word;', '')); expect('without the second line it is lost', b.words.includes('the_last_letters') && b.inside && b.size === m.size, false) }
  expect('a mark is seen', m.tinted > 100, true)
  for (const [name, more] of [['as proposed', ''], ['with break-word on the body', 'body { overflow-wrap: break-word }']]) {
    for (const [where, html] of [['a paragraph', `<p>Ordinary words. ${place}</p>`], ['a table cell', `<table><tbody><tr><td>Ordinary</td><td>${place}</td></tr></tbody></table>`]]) {
      const got = await print(html, css + inBase(more)); see(`a long address in ${where}, ${name}`, `whole ${got.words.includes('last-word-of-the-address') && got.inside}, ${got.size} pt`)
    }
  }
}, { engines: ['chromium'] })

if (part('hidden')) await probe('hidden: what still shows', async ({ page, blank, expect }) => {
  const kit = ['a href="#x"', 'button', 'input', 'select', 'textarea', 'label', 'details', 'hr', 'table', 'kbd', 'data value="1"', 'progress', 'meter', 'small class="tag"', 'small class="status ok"', 'span class="avatar"', 'div class="skeleton"', 'section class="card"', 'section class="empty"', 'ul class="chips"', 'ul class="pagination"', 'ol class="breadcrumb"', 'ol class="log"', 'ul class="toasts"', 'fieldset class="segmented"', 'fieldset class="choices"', 'fieldset class="properties"', 'div role="note"', 'insufferable-icon', 'insufferable-toolbar', 'insufferable-tabs', 'insufferable-tree', 'insufferable-table', 'insufferable-shell', 'insufferable-splitter', 'insufferable-calendar', 'insufferable-combobox']
  const html = kit.map((t) => `<${t} hidden data-k='${t}'>`.replace(/^<(\S+)( .*)?>$/s, (all, tag) => all + (['input', 'hr'].includes(tag) ? '' : `x</${tag}>`))).join('') + '<div id="found" hidden="until-found">words</div><style>#own { display: flex }</style><div id="own" hidden>the app has said flex</div>'
  const shown = () => page.evaluate(() => [...document.querySelectorAll('[data-k]')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.dataset.k.replace(/ .*"(.*)"/, '.$1')))
  if (!built) { await blank(html); const today = await shown(); expect(`today some still show (${today.join(', ')})`, today.length > 0, true) }
  await blank((built ? '' : `<style>${over(hides)}</style>`) + html)
  expect('nothing of the kit shows', await shown(), [])
  expect('a passage Find can open keeps its box; an app that says its own display still wins', await page.evaluate(() => [getComputedStyle(found).display, getComputedStyle(own).display]), ['block', 'flex'])
})

const load = (...names) => names.map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
const ready = (page, ...names) => page.waitForFunction((names) => names.every((n) => customElements.get(`insufferable-${n}`)), names).then(() => page.waitForTimeout(80))

if (part('keys')) await probe('keys: what belongs to somebody else', async ({ page, blank, expect }) => {
  const html = `<insufferable-tabs aria-label="Fruit"><button aria-controls="a">Apple</button><button aria-controls="b" id="tab">Pear</button><button aria-controls="c">Plum</button></insufferable-tabs><div id="a">A</div><div id="b">B</div><div id="c">C</div>
    <insufferable-toolbar aria-label="Format"><button>One</button><button id="tool">Two</button><button>Three</button></insufferable-toolbar>
    <insufferable-tree aria-label="Doc"><ul><li><span>Section</span></li><li id="row"><span>Paragraph</span></li><li><span>List</span></li></ul></insufferable-tree>
    <div style="display:flex;height:80px"><div id="pane" style="min-inline-size:40px;max-inline-size:300px">Pane</div><insufferable-splitter id="split" aria-controls="pane" aria-valuenow="40"></insufferable-splitter><div>Main</div></div>
    <button id="opener" commandfor="m" command="toggle-popover">File</button><insufferable-menu id="m" popover><button>New</button><button id="item">Open</button><button>Print</button></insufferable-menu>
    ${load('tabs', 'toolbar', 'tree', 'splitter', 'menu')}<script>document.addEventListener('keydown', (e) => { if (window.taken) e.preventDefault() }, true)</script>`
  await blank(html); await ready(page, 'tabs', 'toolbar', 'tree', 'splitter', 'menu')
  const state = () => page.evaluate(() => [document.activeElement.id || document.activeElement.textContent.slice(0, 9), split.getAttribute('aria-valuenow')].join(' '))
  const cases = { tab: 'ArrowRight', tool: 'ArrowRight', row: 'ArrowDown', split: 'ArrowRight', item: 'ArrowDown' }
  const moved = {}
  for (const [how, press] of Object.entries({ plain: (k) => k, Shift: (k) => `Shift+${k}`, Alt: (k) => `Alt+${k}`, Control: (k) => `Control+${k}`, Meta: (k) => `Meta+${k}`, 'already used': (k) => k })) {
    moved[how] = []
    for (const [id, key] of Object.entries(cases)) {
      if (id === 'item') await page.evaluate(() => m.showPopover())
      await page.evaluate((id) => { const e = document.getElementById(id); e.tabIndex = 0; e.focus() }, id)
      const was = await state()
      await page.evaluate((t) => { window.taken = t }, how === 'already used')
      await page.keyboard.press(press(key)); await page.waitForTimeout(30)
      await page.evaluate(() => { window.taken = false })
      if ((await state()) !== was) moved[how].push(id)
      if (id === 'item') await page.evaluate(() => m.hidePopover())
    }
  }
  const all = Object.keys(cases)
  expect('a plain arrow and a Shift arrow move all five', [moved.plain, moved.Shift], [all, all])
  const theirs = Object.fromEntries(['Alt', 'Control', 'Meta', 'already used'].map((k) => [k, moved[k]]))
  if (built) expect('somebody else\'s key moves none', theirs, { Alt: [], Control: [], Meta: [], 'already used': [] })
  else expect(`today somebody else's key moves them (${JSON.stringify(theirs)})`, Object.values(theirs).some((l) => l.length), true)
})

if (part('type')) await probe('type: a command in a form', async ({ page, blank, expect }) => {
  const html = `<form action="/sent"><insufferable-toolbar aria-label="Format"><button id="bold" aria-pressed="false">Bold</button><button id="save">Save</button></insufferable-toolbar>
    <insufferable-tabs aria-label="Fruit"><button aria-controls="a">Apple</button><button id="tab" aria-controls="b">Pear</button></insufferable-tabs><div id="a">A</div><div id="b">B</div>
    <insufferable-table><table><thead><tr><th scope="col" aria-sort="none" id="th"><button id="sort">Kind</button></th></tr></thead><tbody><tr><td>b</td></tr><tr><td>a</td></tr></tbody></table></insufferable-table>
    </form>${load('tabs', 'toolbar', 'table')}`
  await blank(html); await ready(page, 'tabs', 'toolbar', 'table')
  for (const id of ['bold', 'tab', 'sort']) await page.click(`#${id}`)
  const acted = await page.evaluate(() => [bold.getAttribute('aria-pressed'), tab.getAttribute('aria-selected'), th.getAttribute('aria-sort')])
  expect('Bold, the tab and the sort', acted, built ? ['true', 'true', 'ascending'] : ['false', 'false', 'none'])
  await page.click('#save'); await page.waitForTimeout(200)
  expect('a plain Save in the toolbar still sends', new URL(page.url()).pathname, '/sent')
})

if (part('names')) await probe('names: saved markup beside a new strip', async ({ page, blank, expect }) => {
  const strip = (n) => `<insufferable-tabs aria-label="Fruit"><button aria-controls="a${n}">Apple</button><button aria-controls="b${n}">Pear</button></insufferable-tabs><div id="a${n}">A</div><div id="b${n}">B</div>`
  await blank(`<div id="old">${strip(1)}</div>${load('tabs')}`); await ready(page, 'tabs')
  const saved = await page.innerHTML('#old')
  await blank(`<div id="new">${strip(2)}</div><div id="old">${saved}</div>${load('tabs')}`); await ready(page, 'tabs')
  const press = async (where) => { await page.click(`#${where} button:nth-of-type(2)`); return page.evaluate((w) => [...document.querySelectorAll(`#${w} > div`)].map((p) => p.hidden), where) }
  expect('the new strip opens its Pear', await press('new'), [true, false])
  expect('the saved strip opens its Pear', await press('old'), built ? [true, false] : [false, true])
  expect('every name is held once', await page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.length === new Set(ids).size }), built)
  await page.evaluate((html) => { const bar = document.querySelector('#new insufferable-tabs'); bar.remove(); document.body.insertAdjacentHTML('beforeend', html); document.querySelector('#new').prepend(bar) }, `<div id="third">${strip(3)}</div>`); await page.waitForTimeout(80)
  expect('a strip taken out and put back, with a new one made meanwhile', [await press('new'), await press('third')], [[true, false], [true, false]])
})

if (part('small')) await probe('small: all that show, and a password', async ({ page, blank, expect }) => {
  await blank(`<fieldset id="g"><label><input type="checkbox"> Apple</label><label><input type="checkbox" disabled> Quince</label><label hidden style="display:none"><input type="checkbox"> Sloe</label></fieldset><button type="button" id="all">All</button> <output id="o"></output>
    <label>Password <input id="p" type="password" value="quince"></label> <button type="button" id="show" aria-pressed="false">Show</button>
    <script>g.onchange = () => { o.value = g.querySelectorAll(':checked').length }
    all.onclick = () => { for (const box of g.querySelectorAll('input:not(:disabled)')) if (box.checkVisibility()) { box.checked = true; box.dispatchEvent(new Event('change', { bubbles: true })) } }
    show.onclick = () => { const on = p.type === 'password'; p.type = on ? 'text' : 'password'; show.setAttribute('aria-pressed', on) }</script>`)
  await page.click('#all'); expect('All takes the one that shows and is free', await page.evaluate(() => [[...g.querySelectorAll('input')].map((b) => b.checked), o.value]), [[true, false, false], '1'])
  const now = () => page.evaluate(() => [p.type, p.value, show.getAttribute('aria-pressed'), document.activeElement.id])
  await page.focus('#show'); await page.keyboard.press('Enter'); const on = await now(); await page.keyboard.press('Enter')
  expect('Show, and hide again', [on, await now()], [['text', 'quince', 'true', 'show'], ['password', 'quince', 'false', 'show']])
})

if (part('frame')) await probe('frame: the markup under each sample', async ({ page, base, expect }) => {
  const made = {}; let blocks = 0, samples = 0
  for (const name of globSync('dev/*.html').map((f) => f.slice(4, -5)).sort()) {
    await page.goto(`${base}/dev/${name}.html`); await page.waitForTimeout(250)
    const texts = await page.$$eval('[data-sample] + details > pre > code', (all) => all.map((c) => c.textContent))
    blocks += texts.filter(Boolean).length
    samples += await page.$$eval('[data-sample]', (all) => all.length)
    const n = texts.filter((t) => /="ins-[a-z]+-|role="(tab|menuitem|treeitem)"|--select/.test(t)).length
    if (n) made[name] = n
  }
  expect('a filled block under every sample', blocks, samples)
  if (built) expect(`no block shows what a script wrote (${blocks} blocks)`, made, {})
  else expect(`today blocks show names a script made (${blocks} blocks, ${JSON.stringify(made)})`, Object.keys(made).length > 0, true)
})
