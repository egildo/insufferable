// The trials the account of telling rests on: one Escape for one layer, a scope in a shadow root, the focus and the state
// in forced colours with a rule for each, and a menu whose unavailable item can be reached.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

await probe('one Escape, one layer; the scope in a shadow root', async ({ page, blank, engine, expect }) => {
  for (const kind of ['hint', 'manual']) {
    await blank(`<dialog id="d" aria-label="Edit"><button>control</button><div id="n" popover="${kind}">hint</div></dialog>`)
    await page.evaluate(() => { d.showModal(); n.showPopover() }); await page.keyboard.press('Escape'); await page.waitForTimeout(100)
    expect(`popover="${kind}": the dialog is open, the hint is open`, await page.evaluate(() => [d.open, n.matches(':popover-open')]), kind === 'hint' ? [true, false] : [false, true])
  }
  const matched = (css) => page.evaluate((text) => {
    const host = document.body.appendChild(document.createElement('div')), root = host.attachShadow({ mode: 'open' }), sheet = new CSSStyleSheet()
    root.innerHTML = '<b>x</b><i><b>y</b></i>'; sheet.replaceSync(text); root.adoptedStyleSheets = [sheet]
    return [...root.querySelectorAll('b')].map((b) => getComputedStyle(b).color === 'rgb(1, 2, 3)')
  }, css)
  expect('@scope rooted at :host', await matched('@scope (:root, :host) to (i) { b { color: rgb(1, 2, 3) } }'), [engine !== 'firefox', false])
  expect('an ordinary selector', await matched('b:not(i b) { color: rgb(1, 2, 3) }'), [true, false])
})

// The ring's rule sits in a layer after the kit's own, so an app's unlayered outline wins without a contest.
const ring = '@layer ins.tokens, ins.base, ins.components, ins.forced; @layer ins.forced { @media (forced-colors: active) { :not(:focus-visible, :has(:focus-visible), :user-invalid, [aria-invalid=true]) { outline-style: none } } }'
const state = '@media (forced-colors: active) { :is([role=tab][aria-selected=true], [aria-pressed=true], [aria-current], label:has(> input:checked)) { text-decoration: underline 3px } insufferable-combobox [role=option][aria-selected=true] { outline: 2px solid; outline-offset: -2px } }'
const parts = `<button id="button">Go</button> <input id="field" aria-label="Field"> <input type="checkbox" id="check" aria-label="Check"> <a id="link" href="#x">Link</a> <button id="own" style="outline: 3px dotted">The app's own</button>
  <details><summary id="summary">More</summary>x</details><fieldset class="segmented"><legend>View</legend><label id="B"><input id="segment" type="radio" name="v">List</label><label><input type="radio" name="v" checked>Grid</label></fieldset>
  <insufferable-toolbar aria-label="Format"><button id="toggle" aria-pressed="false">Bold</button></insufferable-toolbar>
  <insufferable-tabs aria-label="Tabs"><button>One</button><button id="tab">Two</button></insufferable-tabs><p><a id="current" href="#a">Here</a></p>
  <insufferable-combobox><label>Fruit <input id="i" list="v"></label><datalist id="v"><option value="Champion"><option value="Chinese"></datalist></insufferable-combobox>
  ${['tabs', 'toolbar', 'combobox'].map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')}`
await probe('forced colours', async ({ page, blank, engine, see, expect }) => {
  const box = (id, by = 6) => page.evaluate(([i, by]) => { const r = document.getElementById(i).getBoundingClientRect(); return { x: Math.max(0, r.x - by), y: Math.max(0, r.y - by), width: r.width + 2 * by, height: r.height + 2 * by } }, [id, by])
  const changed = async (clip, act) => {
    const before = await page.screenshot({ clip }); await act(); await page.waitForTimeout(100); const after = await page.screenshot({ clip })
    return page.evaluate(async (two) => {
      const [p, q] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }))
      let n = 0; for (let k = 0; k < p.length; k += 4) if (Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 200) n++
      return n
    }, [before.toString('base64'), after.toString('base64')])
  }
  for (const mended of [false, true]) {
    await blank(`<style>${mended ? ring + state : ''} * { transition: none !important; caret-color: transparent !important }</style>${parts}`)
    await page.waitForFunction(() => ['tabs', 'toolbar', 'combobox'].every((n) => customElements.get(`insufferable-${n}`))); await page.waitForTimeout(200)
    const focus = {}; for (const id of ['button', 'field', 'check', 'link', 'summary', 'segment', 'toggle', 'tab']) {
      await page.evaluate(() => document.activeElement.blur())
      focus[id] = await changed(await box(id === 'segment' ? 'B' : id), () => page.evaluate((i) => document.getElementById(i).focus({ focusVisible: true }), id))
    }
    await page.evaluate(() => document.activeElement.blur())
    see(`${mended ? 'mended' : 'as shipped'}: pixels changed by the focus`, focus)
    if (mended) expect('every focus can be seen', Object.values(focus).every((n) => n > 100), true)
    else if (engine === 'firefox') expect('the focus of a button cannot be seen', focus.button, 0)
    const states = {}
    for (const [name, id, act] of [['toggle', 'toggle', () => toggle.setAttribute('aria-pressed', 'true')], ['tab', 'tab', () => { tab.click(); document.activeElement.blur() }], ['segment', 'B', () => { segment.checked = true }], ['current link', 'current', () => current.setAttribute('aria-current', 'page')], ['invalid field', 'field', () => field.setAttribute('aria-invalid', 'true')]]) states[name] = await changed(await box(id, id === 'field' ? 6 : 0), () => page.evaluate(act))
    await page.focus('#i'); await page.keyboard.type('ch'); await page.waitForTimeout(200)
    const list = await page.locator('[role=listbox]').boundingBox()
    states['combobox option'] = await changed({ x: list.x, y: list.y, width: list.width, height: list.height }, () => page.keyboard.press('ArrowDown'))
    see(`${mended ? 'mended' : 'as shipped'}: pixels changed by the state`, states)
    if (mended) expect('the refused field and the current option can be seen', Math.min(states['invalid field'], states['combobox option']) > 100, true)
    else expect('the current option cannot be told', states['combobox option'], 0)
    expect("the app's own outline is still drawn", await page.$eval('#own', (b) => getComputedStyle(b).outlineStyle), 'dotted')
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/forced-${engine}-${mended ? 'mended' : 'shipped'}.png` })
  }
}, { engines: ['chromium', 'firefox'], forcedColors: 'active', viewport: { width: 520, height: 620 } })

// aria-disabled: here, and refusing. disabled: not here for the keyboard.
for (const reachable of [false, true]) {
  await probe(`an unavailable menu item, ${reachable ? 'reachable' : 'as shipped'}`, async ({ page, blank, expect }) => {
    if (reachable) {
      let code = readFileSync(new URL('../../../dist/components/menu.js', import.meta.url), 'utf8')
      for (const from of ['const enabled = items.map(isEnabled)', 'items.map(isEnabled), false, true)']) { if (!code.includes(from)) throw new Error(`menu.js no longer holds ${from}`); code = code.replace(from, from.replace('isEnabled', '(item) => !item.hidden && !item.disabled')) }
      await page.route('**/dist/components/menu.js', (r) => r.fulfill({ contentType: 'text/javascript', body: code }))
    }
    await blank(`<button id="o" commandfor="m" command="toggle-popover">Edit</button><insufferable-menu id="m" popover><button id="cut">Cut</button><button id="gone" disabled>Copy</button><button id="paste" aria-disabled="true">Paste <small>nothing copied yet</small></button><button id="all">Select all</button></insufferable-menu><script type="module" src="/dist/components/menu.js"></script>`)
    await page.waitForFunction(() => customElements.get('insufferable-menu')); await page.focus('#o'); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(200); await page.keyboard.press('ArrowDown')
    expect('Down from Cut goes to', await page.evaluate(() => document.activeElement.id), reachable ? 'paste' : 'all')
    if (reachable) { await page.keyboard.press('Enter'); await page.waitForTimeout(150); expect('Enter on it leaves the menu open', await page.$eval('#m', (m) => m.matches(':popover-open')), true) }
  })
}
