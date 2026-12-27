// The corrections made to the panes plan after its trials, each on the kit before the correction and after it.
// Make four built copies of cda1976 (git archive, git apply, pnpm build) and name them:
//   READY0, FOCUS0  the patches as received (shared-keys, panes-ready; FOCUS0 also panes-focus)
//   READY, FOCUS    the same with the corrected patches
//   LAST            READY with shared-last.patch, the ring's rule in forced colours
//   READY0=… FOCUS0=… READY=… FOCUS=… LAST=… node specs/006-next-key/probes/tried-panes.mjs
import { existsSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { probe } from './browser.mjs'

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' }
let kit
const use = async (page, name) => {
  kit = name && process.env[name]
  if (name && !kit) throw new Error(`${name} names no folder`)
  await page.unrouteAll()
  if (kit) await page.route(/\/(dist|dev)\//, (route) => {
    const file = join(kit, new URL(route.request().url()).pathname)
    return existsSync(file) ? route.fulfill({ body: readFileSync(file), contentType: types[extname(file)] ?? 'text/plain' }) : route.continue()
  })
}
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 200)))))
const size = async (page, width) => { await page.setViewportSize({ width, height: 700 }); await settle(page) }
const scripts = (...names) => names.map((name) => `<script type="module" src="/dist/components/${name}.js"></script>`).join('')
const button = (id, open) => `<button type="button" aria-expanded="${open}" aria-controls="${id}">${id}</button>`
const shell = ({ note = '', main = '', order = ['toolbar', 'shell'] } = {}) => `<style>html,body{block-size:100%;margin:0;max-inline-size:none}insufferable-shell{block-size:100%}</style>
<insufferable-shell><insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Left">${button('left', true)}${button('extra', false)}</insufferable-toolbar>
<aside class="pane" id="left"><input id="name" ${note} aria-label="Name"></aside><aside class="pane" id="extra">Extra</aside><main class="pane">${main}<p>The document.</p></main></insufferable-shell>${scripts(...order)}`
const pane = (page, id) => page.evaluate((id) => { const p = document.getElementById(id); return p.hasAttribute('popover') ? (p.matches(':popover-open') ? 'over' : 'closed') : p.hidden ? 'hidden' : 'row' }, id)

await probe('tried panes: a second button outside the dock', async ({ page, blank, expect }) => {
  for (const [name, want] of [['READY0', 'hidden'], ['READY', 'row']]) {
    await use(page, name); await size(page, 1300)
    await blank(shell({ main: button('left', false) })); await settle(page); await size(page, 900); await size(page, 1300)
    expect(`${name}: the open pane after narrow and wide`, await pane(page, 'left'), want)
    await size(page, 900); await blank(shell({ order: ['shell', 'toolbar'] })); await settle(page); await size(page, 1300)
    expect(`${name}, control, the shell's script first: the closed pane`, await pane(page, 'extra'), 'hidden')
  }
})

await probe('tried panes: autofocus on a narrow page', async ({ page, blank, expect }) => {
  for (const [name, want] of [['FOCUS0', 'over'], ['FOCUS', 'closed']]) {
    await use(page, name); await size(page, 900); await blank(shell({ note: 'autofocus' })); await page.waitForTimeout(500)
    expect(`${name}: loaded narrow, the pane with autofocus`, await pane(page, 'left'), want)
    await size(page, 1300); await blank(shell()); await settle(page); await page.focus('#name'); await page.keyboard.type('two bru'); await size(page, 900); await page.keyboard.type('ised')
    expect(`${name}, control, typing while it narrows`, [await pane(page, 'left'), await page.inputValue('#name')], ['over', 'two bruised'])
  }
})

const rows = (long) => ['font-size', 'line-height', long].map((n, i) => `<div class="property"><input type="checkbox" aria-label="Declare ${n}" id="m${i}"><label for="v${i}">${n}</label><input id="v${i}" value="11"><select aria-label="Unit"><option>pt</option></select><button type="button" class="plain" aria-label="Reset">x</button></div>`).join('')
const set = (width, long, css = '') => `<style>${css}</style><div id="p" style="inline-size:${width}px"><fieldset class="properties"><legend>Type</legend>${rows(long)}</fieldset></div>`
const columns = (page) => page.evaluate(async () => { await document.fonts.ready; const f = document.querySelector('fieldset'); return { names: [...f.querySelectorAll('label')].map((l) => Math.round(l.getBoundingClientRect().width)), past: Math.max(0, Math.round(f.scrollWidth - document.getElementById('p').clientWidth)) } })
const OWN = 'fieldset.properties > div.property > label { grid-column: 2 / -1; overflow-wrap: anywhere; } fieldset.properties > div.property > label + * { grid-column-start: 3; }'

await probe('tried panes: short names in a narrow pane', async ({ page, blank, see, expect }) => {
  const short = {}
  for (const name of [null, 'READY0', 'READY']) {
    await use(page, name); await blank(set(200, 'letter-spacing'))
    short[name] = (await columns(page)).names
    see(`${name ?? 'as built'}: name widths at 200 px`, short[name])
  }
  expect('READY0 squeezes the short names', short.READY0[0] < short.null[0], true)
  expect('READY leaves them as built', short.READY, short.null)
  await use(page, 'READY'); await blank(set(254, 'LoadBearingThermalTransmittance'))
  see('READY: a long word with no hyphen runs past the pane by (the price)', (await columns(page)).past)
  await blank(set(254, 'LoadBearingThermalTransmittance', OWN)); expect('READY with the document\'s own-line rules: past the pane', (await columns(page)).past, 0)
})

await probe('tried panes: the mark under focus in forced colours', async ({ page, blank, see, expect }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  for (const name of ['READY', 'LAST']) {
    await use(page, name); await blank(set(254, 'letter-spacing')); await settle(page)
    const clip = await page.locator('#m0').evaluate((e) => { const r = e.getBoundingClientRect(); return { x: r.x - 8, y: r.y - 8, width: r.width + 16, height: r.height + 16 } })
    const rest = await page.screenshot({ clip })
    await page.locator('#v0').focus(); await page.keyboard.press('Shift+Tab'); await settle(page)
    const held = await page.evaluate(() => document.activeElement.id)
    const differs = !rest.equals(await page.screenshot({ clip }))
    see(`${name}: focus on ${held}, outline at rest of the next mark`, await page.locator('#m1').evaluate((e) => getComputedStyle(e).outlineStyle))
    if (name === 'LAST') expect('with the shared rule: a focused mark differs from a resting one', differs, true)
    else see('without it: differs', differs)
  }
}, { engines: ['chromium', 'firefox'] })
