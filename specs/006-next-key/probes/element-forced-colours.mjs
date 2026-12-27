// Does one rule in a last layer show the focus on every control in forced colours, and does it hide any?
// Columns are pixels changed by real keyboard focus. SHOTS=<folder> keeps a crop of each focused control under each rule.
// Emulated forced colours, not a Windows contrast theme.
import { writeFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const layered = (not) => `@layer ins.tokens, ins.base, ins.components, ins.forced; @layer ins.forced { @media (forced-colors: active) { :not(${not}) { outline-style: none } } }`
const base = ':focus-visible, :has(:focus-visible), :user-invalid, [aria-invalid=true]'
const rules = {
  shipped: '',
  rule: layered(base),
  // smallest correction: name the two rings the rule cannot see and the one Firefox paints clear
  named: layered(`${base}, [role=treeitem]:focus-visible > span`) + '@layer ins.forced { @media (forced-colors: active) { insufferable-splitter:focus-visible { outline-style: solid } button[aria-busy=true]:focus-visible { outline-color: CanvasText } } }',
  // the general form of the same correction
  anyChild: layered(`${base}, :focus-visible > *`),
}
// one candidate for telling a refused control with the focus from one without it
rules.thicker = rules.named + '@layer ins.forced { @media (forced-colors: active) { :is(:user-invalid, [aria-invalid=true]):focus-visible { outline-width: 4px } } }'
const quiet = '*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important } body { padding: 30px; font-size: 16px } #s { position: fixed; top: 2px; right: 2px }'

const grid = `<insufferable-table grid><table><caption>Orders</caption><thead><tr><th scope="col">Pick</th><th scope="col">Order</th></tr></thead><tbody><tr><td id="cbcell"><input type="checkbox" aria-label="Select 41" id="gcb"></td><td id="cell">Forty one</td></tr><tr><td><input type="checkbox" aria-label="Select 42"></td><td id="cell2">Forty two</td></tr></tbody></table></insufferable-table>`
const bar = (inner) => `<insufferable-toolbar aria-label="Format">${inner}<button>Other</button></insufferable-toolbar>`
// name: [markup, the element that takes the focus, what is pictured, keys after arriving, keys that leave it (instead of going to the sentinel)]
const cases = {
  'link': ['<a id="t" href="#x">A link in words</a>'],
  'button': ['<button id="t">Go on</button>'],
  'button solid': ['<button id="t" class="solid">Go on</button>'],
  'button plain': ['<button id="t" class="plain">Go on</button>'],
  'button busy': ['<button id="t" aria-busy="true">Saving</button>'],
  'button pressed': ['<button id="t" aria-pressed="true">Bold</button>'],
  'button aria-disabled': ['<button id="t" aria-disabled="true">Paste</button>'],
  'field': ['<input id="t" aria-label="Field">'],
  'select': ['<select id="t" aria-label="Season"><option>Autumn</option></select>'],
  'textarea': ['<textarea id="t" aria-label="Note">Words</textarea>'],
  'listbox option': ['<select id="box" size="4" aria-label="Fruit"><option selected>Apple</option><option>Pear</option></select>', '#box, #box option', '#box'],
  'checkbox': ['<label><input id="t" type="checkbox"> Gift</label>'],
  'radio': ['<label><input id="t" type="radio" name="r"> Post</label>'],
  'switch': ['<label><input id="t" type="checkbox" role="switch"> Notify</label>'],
  'segmented': ['<fieldset class="segmented" id="seg"><legend>View</legend><label><input id="t" type="radio" name="v" checked> List</label><label><input type="radio" name="v"> Grid</label></fieldset>', '#t', '#seg'],
  'choice row': ['<fieldset class="choices" id="ch"><legend>Plan</legend><label id="row"><input id="t" type="radio" name="p" checked><span>Small</span><small>One crate</small></label></fieldset>', '#t', '#row'],
  'slider': ['<input id="t" type="range" aria-label="Amount" style="width:200px">'],
  'summary': ['<details style="width:200px"><summary id="t">More</summary>x</details>'],
  'tab': ['<insufferable-tabs aria-label="Fruit"><button id="t" aria-controls="a">Apple</button><button aria-controls="b">Pear</button></insufferable-tabs><div id="a">A</div><div id="b">B</div>'],
  'toolbar button': [bar('<button id="t" class="plain">Clear</button>')],
  'menu item': ['<button id="o" commandfor="m" command="toggle-popover">Edit</button><insufferable-menu id="m" popover><button id="t">Cut</button><button>Copy</button></insufferable-menu>', '#t', '#t', ['o', 'ArrowDown'], ['ArrowDown']],
  'chip remove': ['<ul class="chips" id="c" aria-label="Rules"><li><code>hyphens</code> <button id="t" commandfor="c" command="--remove" aria-label="Remove hyphens"><insufferable-icon name="x"></insufferable-icon></button></li></ul>'],
  'property mark': ['<fieldset class="properties"><legend>Type</legend><div class="property"><input id="t" type="checkbox" aria-label="Declare font-size" checked><label for="size">font-size</label><input id="size" value="11"></div></fieldset>'],
  'sort button': ['<insufferable-table><table><thead><tr><th scope="col" aria-sort="none"><button id="t">Variety</button></th></tr></thead><tbody><tr><td>Champion</td></tr></tbody></table></insufferable-table>'],
  'grid cell': [grid, '#cell', '#cell', ['Control+Home', 'ArrowDown', 'ArrowRight'], ['ArrowDown']],
  'grid cell with checkbox': [grid, '#gcb', '#cbcell', ['Control+Home', 'ArrowDown'], ['ArrowDown']],
  'tree row': ['<insufferable-tree aria-label="Doc" style="width:220px"><ul><li id="t"><span id="row">Section</span></li><li><span>Paragraph</span></li></ul></insufferable-tree>', '#t', '#row'],
  'tree row selected': ['<insufferable-tree aria-label="Doc" style="width:220px"><ul><li id="t" aria-selected="true"><span id="row">Section</span></li><li><span>Paragraph</span></li></ul></insufferable-tree>', '#t', '#row'],
  'splitter': ['<div style="display:flex;height:120px;gap:8px"><div id="pane" style="width:80px">Pane</div><insufferable-splitter id="t" aria-controls="pane"></insufferable-splitter><div>Main</div></div>'],
  'calendar day': ['<insufferable-calendar value="2026-11-02" previous="Previous" next="Next"></insufferable-calendar>', 'td[aria-selected=true] > button', 'td[aria-selected=true] > button'],
  'pagination item': ['<nav aria-label="Pages"><ul class="pagination"><li><a id="t" href="?p=1">1</a></li><li><a href="?p=2">2</a></li></ul></nav>'],
  'combobox field': ['<insufferable-combobox results="{n} results" empty="None"><label>Variety <input id="t" list="v"></label><datalist id="v"><option value="Champion"></datalist></insufferable-combobox>'],
  'file input': ['<input id="t" type="file" aria-label="File">'],
  'date input (extra)': ['<input id="t" type="date" aria-label="Day" value="2026-11-02">'],
  'breadcrumb link (extra)': ['<nav aria-label="Breadcrumb"><ol class="breadcrumb"><li><a id="t" href="#x">Home</a></li><li><a href="#y" aria-current="page">Here</a></li></ol></nav>'],
}
const elements = ['tabs', 'toolbar', 'menu', 'table', 'tree', 'splitter', 'calendar', 'combobox', 'icon']
const scripts = elements.map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')

const counter = (page) => (p, q) => page.evaluate(async (two) => {
  const [a, b] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }))
  let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]) > (window.threshold ?? 200)) n++
  return n
}, [p.toString('base64'), q.toString('base64')])

// One control on a page of its own: the picture away from it, the picture with the keyboard on it.
async function pictures({ page, blank, engine }, name, css, refused) {
  const [html, target = '#t', pictured = target, after = [], away] = cases[name]
  await blank(`<style>${quiet}${css}</style><button id="s">s</button>${html}${scripts}`)
  await page.waitForFunction((names) => names.every((n) => customElements.get(`insufferable-${n}`)), elements); await page.waitForTimeout(80)
  if (refused) await page.locator(target).first().evaluate((e) => e.setAttribute('aria-invalid', 'true'))
  const at = () => page.evaluate((t) => !!document.activeElement?.matches(t), target)
  const press = async (keys) => { for (const k of keys) { if (k === 'o') { await page.focus('#o') } else await page.keyboard.press(k); await page.waitForTimeout(60) } }
  const arrive = async () => {
    await page.focus('#s')
    if (after[0] === 'o') return press(after)
    // WebKit and roving widgets aside, Tab is enough
    for (let i = 0; i < 6 && !(await at()) && !(await page.evaluate((t) => !!document.querySelector(t)?.closest('insufferable-table[grid]')?.contains(document.activeElement), target)); i++) await press(['Tab'])
    await press(after)
  }
  await arrive(); await page.waitForTimeout(80)
  const how = (await at()) ? 'keyboard' : 'script'
  if (how === 'script') await page.locator(target).first().evaluate((e) => e.focus({ focusVisible: true }))
  const r = await page.locator(pictured).first().boundingBox()
  const clip = { x: Math.max(0, r.x - 7), y: Math.max(0, r.y - 7), width: r.width + 14, height: r.height + 14 }
  if (away) await press(away); else await page.focus('#s')
  await page.waitForTimeout(80); const rest = await page.screenshot({ clip })
  if (away) await press(away.map((k) => k === 'ArrowDown' ? 'ArrowUp' : k)); else if (how === 'script') await page.locator(target).first().evaluate((e) => e.focus({ focusVisible: true })); else await arrive()
  await page.waitForTimeout(80); const focused = await page.screenshot({ clip })
  return { rest, focused, how, ok: await at() }
}

const viewport = { width: 420, height: 460 }
await probe('1 and 2: forced colours, every control', async (t) => {
  const { page, engine, see, expect } = t, count = counter(page), table = {}, lost = []
  for (const name of Object.keys(cases)) {
    const row = {}
    for (const [key, css] of Object.entries(rules)) {
      for (const refused of [false, true]) {
        const { rest, focused, how, ok } = await pictures(t, name, css, refused)
        row[refused ? `refused ${key}` : key] = await count(rest, focused)
        if (!refused) { row.how = how; if (!ok) lost.push(`${name}/${key}`) }
        if (process.env.SHOTS) for (const [when, png] of [['rest', rest], ['focus', focused]]) writeFileSync(`${process.env.SHOTS}/${engine}-${name.replace(/\W+/g, '-')}-${key}${refused ? '-refused' : ''}-${when}.png`, png)
      }
    }
    table[name] = row
  }
  console.log(`  ${'control'.padEnd(26)}how       ${Object.keys(rules).map((k) => k.padEnd(9)).join('')}| refused: ${Object.keys(rules).join(' ')}`)
  for (const [name, r] of Object.entries(table)) console.log(`  ${name.padEnd(26)}${r.how.padEnd(10)}${Object.keys(rules).map((k) => String(r[k]).padEnd(9)).join('')}| ${Object.keys(rules).map((k) => String(r[`refused ${k}`]).padEnd(8)).join('')}`)
  if (lost.length) see('focus did not land', lost)
  const under = (key) => Object.keys(table).filter((n) => table[n][key] <= 100)
  for (const key of Object.keys(rules)) see(`${key}: 100 pixels or fewer`, under(key))
  for (const key of Object.keys(rules)) see(`${key}: went down from shipped`, Object.keys(table).filter((n) => table[n][key] < table[n].shipped))
  expect('the rule as written erases the tree ring', table['tree row'].rule, 0)
  expect('with the two rings named, no line is at or under 100', under('named'), [])
}, { engines: ['chromium', 'firefox'], forcedColors: 'active', viewport })

await probe('3 and 4: the app\'s own outline; a shadow root', async ({ page, blank, engine, expect, see }) => {
  const css = `@layer app { .layered { outline: 3px dashed } } .own { outline: 3px dotted }`
  await blank(`<style>${rules.named}</style><style>${css}</style><button id="s">s</button> <button class="own" id="o">Own</button> <button class="layered" id="l">Layered</button>`)
  const styles = () => page.evaluate(() => [o, l].map((e) => `${getComputedStyle(e).outlineStyle} ${getComputedStyle(e).outlineWidth}`))
  expect('at rest: unlayered, and in a layer of the app\'s declared after the kit', await styles(), ['dotted 3px', 'dashed 3px'])
  await page.focus('#s'); await page.keyboard.press('Tab'); expect('focused: unlayered', (await styles())[0], 'dotted 3px')
  // a layer the app declares before the kit's sheet ranks under it
  await blank(`<style>@layer app { .layered { outline: 3px dashed } }</style><link rel="stylesheet" href="/dist/insufferable.css"><style>${rules.named}</style><button class="layered" id="l">Layered</button>`, { css: false })
  expect('at rest: a layer the app declared before the kit', await page.$eval('#l', (e) => getComputedStyle(e).outlineStyle), 'none')

  for (const adopted of [false, true]) {
    await blank('<button id="s">s</button><div id="host"></div>', { css: false })
    await page.evaluate(async ([rule, adopted]) => {
      const root = host.attachShadow({ mode: 'open' }), sheet = new CSSStyleSheet()
      sheet.replaceSync(await (await fetch('/dist/insufferable.css')).text() + (adopted ? rule : ''))
      root.adoptedStyleSheets = [sheet]; root.innerHTML = '<button id="a">One</button> <fieldset class="segmented"><legend>V</legend><label><input type="radio" name="v" checked>List</label></fieldset>'
    }, [rules.named.replace('@layer ins.tokens, ins.base, ins.components, ins.forced;', ''), adopted])
    const inside = () => page.evaluate(() => ['button', 'fieldset'].map((q) => getComputedStyle(host.shadowRoot.querySelector(q)).outlineStyle))
    const rest = await inside(); await page.focus('#s'); await page.keyboard.press('Tab'); const one = await inside(); await page.keyboard.press('Tab'); const two = await inside()
    // Firefox: the kit's @scope around the button rules matches nothing in a shadow root, so its button has the browser's own ring
    const ff = engine === 'firefox', on = ff ? 'auto' : 'solid', off = ff ? 'none' : 'solid'
    expect(`shadow root, rule ${adopted ? 'adopted' : 'only outside'}: rest, on button, on segment`, [rest, one, two], adopted ? [['none', 'none'], [on, 'none'], ['none', 'solid']] : [[off, 'solid'], [on, 'solid'], [off, 'solid']])
  }
}, { engines: ['chromium', 'firefox'], forcedColors: 'active', viewport })

await probe('5: ordinary colours, nothing changes', async (t) => {
  const { page, see, expect } = t, count = counter(page), differs = {}
  for (const name of Object.keys(cases)) {
    const a = await pictures(t, name, rules.shipped), seen = await count(a.rest, a.focused)
    await page.evaluate(() => { window.threshold = 0 })
    for (const key of ['rule', 'named', 'anyChild']) {
      const b = await pictures(t, name, rules[key]); await page.evaluate(() => { window.threshold = 0 })
      const d = [await count(a.rest, b.rest), await count(a.focused, b.focused)]; if (d[0] || d[1]) differs[`${name}/${key}`] = d
    }
    if (!seen) see('no focus change in ordinary colours', name)
  }
  expect('pixels that differ from shipped, at rest and focused', differs, {})
}, { engines: ['chromium', 'firefox'], viewport })

await probe('6: does it hide any? and the option itself in a list box', async (t) => {
  const { page, blank, engine, see, expect } = t, count = counter(page)
  // pixels of a picture that differ from its own corner: 0 is a blank patch
  const drawn = (png) => page.evaluate(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); const d = c.getImageData(0, 0, i.width, i.height).data; let n = 0; for (let k = 0; k < d.length; k += 4) if (Math.abs(d[k] - d[0]) + Math.abs(d[k + 1] - d[1]) + Math.abs(d[k + 2] - d[2]) > 40) n++; return n }, png.toString('base64'))
  for (const name of ['property mark', 'slider']) {
    const left = {}
    for (const key of ['shipped', 'rule']) { const { rest } = await pictures(t, name, rules[key]); left[key] = await drawn(rest) }
    see(`${name} at rest, pixels drawn`, left)
    if (name === 'property mark') expect('the mark is gone under the rule', [left.shipped > 100, left.rule], [true, 0])
  }
  for (const key of ['shipped', 'rule', 'named']) {
    await blank(`<style>${quiet}${rules[key]}</style><button id="s">s</button><select multiple size="4" aria-label="Fruit" style="width:160px"><option>Apple</option><option id="two">Pear</option><option>Quince</option></select>`)
    await page.focus('#s'); await page.keyboard.press('Tab')
    const box = await page.locator('#two').boundingBox(), clip = { x: box.x, y: box.y, width: box.width, height: box.height }
    const away = await page.screenshot({ clip }); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(100)
    see(`${key}: focused element, and pixels changed inside the second option when the focus reaches it`, [await page.evaluate(() => document.activeElement.textContent.trim().slice(0, 12)), await count(away, await page.screenshot({ clip }))])
  }
}, { engines: ['chromium', 'firefox'], forcedColors: 'active', viewport })
