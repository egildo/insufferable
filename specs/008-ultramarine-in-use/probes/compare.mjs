// The matters of taste, each as one picture: the same content now and under each alternative, light above dark.
//
//   node specs/008-ultramarine-in-use/probes/compare.mjs [name…]
//
// The alternatives are an app's own rules over the kit's sheet, so nothing in the kit changes. The pictures go to
// comparisons/<name>.png, and the rules are in comparisons/<name>.css, one after the other. `pnpm build` first.
import { mkdirSync, writeFileSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const out = new URL('../comparisons/', import.meta.url).pathname
mkdirSync(out, { recursive: true })
const wanted = process.argv.slice(2)
const desk = { width: 1440, height: 920 }, phone = { width: 390, height: 844 }, wide = { width: 900, height: 900 }
const studio = '/dev/studio.html', notebook = '/specs/005-quince-notebook/study.html', app = '/examples/app/index.html'
const box = (selector) => (page) => page.locator(selector).first()
/** Only what stands from one element's top to another's foot. */
const part = (holder, height) => async (page) => { const b = await page.locator(holder).first().boundingBox(); return { x: b.x, y: b.y, width: b.width, height: Math.min(height, b.height) } }
const narrowest = (pane) => async (page) => { await page.evaluate((pane) => { const e = document.querySelector('#studio').shadowRoot.querySelector(pane); e.style.inlineSize = '0px' }, pane) }

const form = `<style>body{margin:0;padding:1rem;inline-size:19rem}form{display:grid;gap:var(--ins-space-3);justify-items:start}</style>
<form><label>Variety <input value="Champion"></label>
<fieldset><legend>Kept in</legend> <label><input type="radio" name="a" checked> Cellar</label> <label><input type="radio" name="a"> Loft</label> <label><input type="radio" name="a"> Kitchen</label></fieldset>
<label>Kilograms <input value="12"></label>
<fieldset style="display:grid;gap:var(--ins-space-3)"><legend>Grower</legend> <label>Name <input value="Paola Esempio"></label> <label>Town <input value="Borgo Esempio"></label></fieldset></form>`
const solid = `<style>body{margin:0;padding:1rem;inline-size:25rem}p{display:flex;gap:1rem;margin:0}span{display:grid;gap:.5rem;justify-items:center}</style>
<p><span><button class="solid">Save</button><small>at rest</small></span><span><button class="solid" data-force="hover">Save</button><small>pointer over</small></span><span><button class="solid" data-force="hover active">Save</button><small>mouse down</small></span><span><button class="solid" data-force="active">Save</button><small>finger down</small></span></p>`
const words = `<meta name="viewport" content="width=device-width"><style>body{margin:0;padding:1rem}</style><main lang="de"><h1>Benachrichtigungen</h1><p>Wir schreiben nur, wenn ein Gerät fehlt.</p>
<table><thead><tr><th>Gerät</th><th>Da</th><th>Ausgeliehen</th></tr></thead><tbody><tr><th scope="row">Akkuschlagbohrmaschinenkoffer</th><td><input size="3" value="2" aria-label="Da"></td><td>1</td></tr><tr><th scope="row">Leiter</th><td><input size="3" value="4" aria-label="Da"></td><td>0</td></tr></tbody></table></main>`
const force = async (page) => {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('DOM.enable'); await cdp.send('CSS.enable')
  const { root } = await cdp.send('DOM.getDocument', { depth: -1 })
  const { nodeIds } = await cdp.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-force]' })
  const states = await page.locator('[data-force]').evaluateAll((all) => all.map((e) => e.dataset.force.split(' ')))
  for (const [n, nodeId] of nodeIds.entries()) await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: states[n] })
}

const stays = `:is(aside, main, section).pane > header { position: sticky; inset-block-start: calc(-1 * var(--ins-pane-padding)); z-index: 1; margin: calc(-1 * var(--ins-pane-padding)) calc(-1 * var(--ins-pane-padding)) 0; padding: var(--ins-pane-padding); background-color: var(--ins-pane-background-color); }
:is(aside, main, section).pane { scroll-padding-block-start: calc(2 * var(--ins-pane-padding) + var(--ins-pane-head-min-block-size) + var(--ins-ring-width) + var(--ins-ring-outset)); }`
const name = ':is(header > :is(h1, h2, h3, h4, h5, h6), insufferable-tabs button, legend)'
// A fieldset with no class and outside a notice. The space round it is the page's, as round a field.
const bare = 'fieldset:not([class], [role=note] *)'
const boxed = `${bare} { margin: 0; min-inline-size: 0; padding: var(--ins-space-2) var(--ins-space-3); border: 1px solid var(--ins-color-line); border-radius: var(--ins-radius-1); }
${bare} > legend { padding: 0 var(--ins-space-1); font: var(--ins-typography-label); }
${bare} > label:has(> input:is([type=checkbox], [type=radio])) { margin-inline-end: var(--ins-space-3); }`
const comparisons = {
  tree: {
    title: 'A tree row: what gives way when the pane is narrow',
    options: [['Now', ''], ['A. The code gives way first, and the name keeps room for two letters', `insufferable-tree li > span > code { flex: 0 100 auto; min-inline-size: 4ch; overflow: hidden; text-overflow: ellipsis; text-align: end; }
insufferable-tree li > span > span { min-inline-size: 3ch; }`]],
    shots: [{ path: studio, viewport: desk, clip: part('#structure', 420) }, { path: studio, viewport: desk, steps: narrowest('#structure'), clip: part('#structure', 420) }],
  },
  count: {
    title: 'A count after a name',
    options: [['Now', ''], ['A. As far from the name as on a button', `${name} > data { margin-inline-start: var(--ins-space-1); }`],
      ['B. A, and grey in a pane’s heading', `${name} > data { margin-inline-start: var(--ins-space-1); }
header > :is(h1, h2, h3, h4, h5, h6) > data { color: var(--ins-color-text-2); }`]],
    shots: [{ path: studio, viewport: desk, clip: part('#structure', 60) }, { path: studio, viewport: desk, clip: part('#styles', 60) }, { path: notebook, viewport: wide, clip: box('insufferable-tabs') }],
  },
  select: {
    title: 'The arrow of a select',
    options: [['Now', ''], ['A. The chevron of the other marks', `select::picker-icon { content: ''; box-sizing: border-box; inline-size: 0.5em; block-size: 0.5em; border: 0 solid var(--ins-color-text-2); border-inline-end-width: 2px; border-block-end-width: 2px; rotate: 45deg; align-self: center; margin-block-end: 0.2em; flex: none; }
select:dir(rtl)::picker-icon { rotate: -45deg; }
select:disabled::picker-icon { border-color: currentColor; }`]],
    shots: [{ path: studio, viewport: desk, clip: box('#styles fieldset.properties') }, { path: app, viewport: wide, steps: async (page) => page.getByRole('tab', { name: 'Pantry' }).click(), clip: box('label:has(select)') }],
  },
  held: {
    title: 'The solid button held down',
    options: [['Now: as at rest', ''], ['A. It keeps the pointer’s ink', ':root, :host { --ins-button-solid-active-background-color: var(--ins-color-ink-strong); --ins-button-solid-active-border-color: var(--ins-color-ink-strong); }'],
      ['B. One step further, as every other button', ':root, :host { --ink-deep: light-dark(#585654, #bbb9b6); --ins-button-solid-active-background-color: var(--ink-deep); --ins-button-solid-active-border-color: var(--ink-deep); }']],
    shots: [{ html: solid, viewport: { width: 420, height: 110 }, steps: force }],
  },
  question: {
    title: 'A question, and a group of fields, in plain HTML',
    options: [['Now: the browser’s box', ''], ['A. A question has no box; a group of fields has the house’s line', `${boxed}
${bare}:not(:has(fieldset, select, textarea, input:not([type=radio], [type=checkbox], [type=hidden]))) { padding: 0; border: 0; }
${bare}:not(:has(fieldset, select, textarea, input:not([type=radio], [type=checkbox], [type=hidden]))) > legend { padding: 0; margin-block-end: var(--ins-space-1); }`],
      ['B. Both have the house’s line', boxed]],
    shots: [{ html: form, viewport: { width: 336, height: 440 } }],
  },
  words: {
    title: 'A long word on a phone: what a window of 390 px shows',
    options: [['Now', ''], ['A. In a heading and a row’s name, a word of twelve letters or more may break', `:is(h1, h2, h3, h4, h5, h6, th[scope=row]) { overflow-wrap: break-word; hyphens: auto; hyphenate-limit-chars: 12 5 5; -webkit-hyphenate-limit-before: 6; -webkit-hyphenate-limit-after: 5; }
:is(code, samp, kbd, a[href^="mailto:"]) { hyphens: manual; }`]],
    shots: [{ html: words, viewport: { width: 390, height: 430 } }],
  },
  narrow: {
    title: 'The inspector at its narrowest',
    options: [['Now: 233 px', ''], ['A. No narrower than its rows need: 304 px', `aside.pane:has(fieldset.properties) { min-inline-size: 19rem; }
insufferable-shell:state(phone) > aside.pane:popover-open { min-inline-size: 0; }`],
      ['B. Still 233 px: under 304 px the value goes below its name', `insufferable-shell > aside.pane { container-type: inline-size; }
@container (inline-size < 19rem) {
  fieldset.properties > div.property { row-gap: var(--ins-space-1); }
  fieldset.properties > div.property > label { grid-column: 2 / -2; }
  fieldset.properties > div.property > label + :is(input, select, textarea, output, meter, progress, insufferable-combobox):not([type=checkbox]) { grid-column: 2 / -2; grid-row: 2; }
  fieldset.properties > div.property > label + input:not([type=checkbox]):has(+ :is(select, small)) { grid-column: 2 / 4; }
  fieldset.properties > div.property > input + :is(select, small) { grid-column: 4; grid-row: 2; }
  fieldset.properties > div.property > button { grid-column: -2; grid-row: 2; }
}`]],
    shots: [{ path: studio, viewport: desk, steps: narrowest('#styles'), clip: box('#styles fieldset.properties') }],
  },
  head: {
    title: 'A pane’s head when the pane has been scrolled',
    options: [['Now: it goes with the rest', ''], ['A. It stays, over the pane’s ground', stays],
      ['B. A, with a line under it', `${stays}
:is(aside, main, section).pane > header { border-block-end: 1px solid var(--ins-color-line); }`]],
    shots: [{ path: studio, viewport: { width: 1440, height: 520 }, steps: async (page) => { await page.locator('#styles').evaluate((e) => { e.scrollTop = 190 }) }, clip: box('#styles') }],
  },
  warm: {
    title: 'A terracotta brand: one box refused, one with the focus',
    options: [['Now: the ring is in the accent', ''], ['A. The ring in the ink, as the guide could advise', ':root, :host { --ins-ring-color: var(--ins-color-text-1); }']],
    shots: [{ path: app, viewport: wide, steps: async (page) => {
      await page.getByRole('tab', { name: 'Pantry' }).click()
      await page.locator('[name=ripe]').evaluate((e) => e.setAttribute('aria-invalid', 'true'))
      await page.locator('[name=ripe]').focus(); await page.keyboard.press('Tab')
    }, clip: async (page) => { const a = await page.locator('label:has([name=ripe])').boundingBox(), b = await page.locator('label:has([name=remind])').boundingBox(); return { x: a.x - 12, y: a.y - 10, width: 260, height: b.y + b.height - a.y + 20 } } }],
  },
}

for (const [name, { title, options, shots }] of Object.entries(comparisons)) {
  if (wanted.length && !wanted.includes(name)) continue
  writeFileSync(`${out}${name}.css`, `/* ${title}. Tried over the kit's sheet, as an app's own rules. */\n\n${options.filter(([, css]) => css).map(([label, css]) => `/* ${label} */\n${css}\n`).join('\n')}`)
  await probe(name, async ({ page, base, blank, see }) => {
    const rows = []
    for (const scheme of ['light', 'dark']) for (const { path, html, viewport, steps, clip } of shots) {
      const row = []
      for (const [, css] of options) {
        await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
        await page.setViewportSize(viewport)
        if (html) await blank(html); else await page.goto(base + path)
        await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200)
        await page.evaluate((css) => {
          const sheet = new CSSStyleSheet(); sheet.replaceSync(css)
          for (const at of [document, ...[...document.querySelectorAll('*')].map((e) => e.shadowRoot).filter(Boolean)]) at.adoptedStyleSheets = [...at.adoptedStyleSheets, sheet]
        }, css)
        await steps?.(page); await page.waitForTimeout(150)
        const at = await clip?.(page)
        row.push((await (at?.screenshot ? at.screenshot() : page.screenshot(at ? { clip: at } : {}))).toString('base64'))
      }
      rows.push(row)
    }
    const sheet = `<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:24px;background:#dcdad7;font:600 17px/1.3 system-ui;color:#1c1a18;inline-size:max-content}h1{font-size:22px;margin:0 0 16px}table{border-spacing:0}td,th{padding:0 20px 18px 0;text-align:start;vertical-align:top}th{padding-bottom:10px;max-inline-size:20rem}img{display:block;border-radius:6px}</style>
<h1>${title}</h1><table><tr>${options.map(([label]) => `<th>${label}</th>`).join('')}</tr>${rows.map((row) => `<tr>${row.map((shot) => `<td><img src="data:image/png;base64,${shot}"></td>`).join('')}</tr>`).join('')}</table>`
    await page.setViewportSize({ width: 1600, height: 900 })
    await page.setContent(sheet)
    await page.locator('img').evaluateAll((all) => all.forEach((e) => { e.style.inlineSize = `${e.naturalWidth / 2}px` }))
    await page.locator('body').screenshot({ path: `${out}${name}.png` })
    see(name, 'drawn')
  }, { engines: ['chromium'], deviceScaleFactor: 2 })
}
