// What stands round the combobox's list: the current option in forced colours, disabled options, a held field,
// a moved element, a removed one, and the "empty" line. node element-combobox-marks.mjs [marks|checks]
// The candidates are style elements, the cures a module patched through page.route. Pictures go beside the note.
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { probe } from './browser.mjs'

const notes = fileURLToPath(new URL('../notes/elements/', import.meta.url))
const source = readFileSync(new URL('../../../dist/components/combobox.js', import.meta.url), 'utf8').replace("from '../keys.js'", "from '/dist/keys.js'")
const patch = (...pairs) => pairs.reduce((code, [from, to]) => { const out = code.replace(from, to); if (out === code) throw new Error(`combobox.js no longer holds ${from}`); return out }, source)
const cures = {
  disabled: patch(["this.#datalist?.options ?? []", "this.#datalist?.querySelectorAll('option') ?? []"], ['this.#announce(this.#shown.length);', 'this.#announce(this.#shown.filter((i) => !this.#choices[i].disabled).length);']),
  held: patch(['if (event.target !== input || !input)', 'if (event.target !== input || !input || input.readOnly)']),
  moved: patch(['this.#datalistObserver.disconnect();\n        this.#close();', 'this.#datalistObserver.disconnect();\n        this.#datalist = null;\n        this.#close();']),
  removed: patch(
    ["set(input, 'role', 'combobox');", "if (input.getAttribute('role') !== 'combobox') this.was = input.getAttribute('autocomplete');\n        set(input, 'role', 'combobox');"],
    ['this.#list.remove();\n        this.#status.remove();', "this.#list.remove();\n        this.#status.remove();\n        for (const name of ['role', 'aria-autocomplete', 'aria-haspopup', 'aria-controls', 'aria-expanded']) this.#input?.removeAttribute(name);\n        if (this.was == null) this.#input?.removeAttribute('autocomplete'); else this.#input?.setAttribute('autocomplete', this.was);"]),
}
const module = '<script type="module" src="/dist/components/combobox.js"></script>'
const ready = (page) => page.waitForFunction(() => customElements.get('insufferable-combobox'))
const only = process.argv[2]

// ---------- the mark
const item = 'insufferable-combobox > ul[role=listbox] > li'
const candidates = {
  shipped: '',
  a: `${item}[aria-selected=true]{outline:var(--ins-ring-width) solid var(--ins-color-clear);outline-offset:var(--ins-ring-inset)}`,
  b: `${item}[aria-selected=true]{border-inline-start:var(--ins-border-2) solid var(--ins-color-clear);padding-inline-start:calc(var(--ins-space-3) - var(--ins-border-2))}`,
  // control: the kit's ring habit, a clear outline there at rest
  atRest: `${item}{outline:var(--ins-ring-width) solid var(--ins-color-clear);outline-offset:var(--ins-ring-inset)}`,
}
const long = 'Chaenomeles, the flowering quince of the rose family, picked late in October and left on the sill until the whole kitchen smells of it'
if (only !== 'checks') await probe('the current option', async ({ page, blank, see, expect, engine }) => {
  // pixels that differ at all, and the box round them in CSS pixels of the list
  const differ = (a, b) => page.evaluate(async ([a, b]) => {
    const load = async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height) }
    const x = await load(a), y = await load(b)
    if (x.width !== y.width || x.height !== y.height) return { n: -1 }
    let n = 0, l = 1e9, t = 1e9, r = 0, bottom = 0
    for (let k = 0; k < x.data.length; k += 4) if (x.data[k] !== y.data[k] || x.data[k + 1] !== y.data[k + 1] || x.data[k + 2] !== y.data[k + 2]) {
      n++; const px = (k / 4) % x.width, py = Math.floor(k / 4 / x.width); l = Math.min(l, px); r = Math.max(r, px); t = Math.min(t, py); bottom = Math.max(bottom, py)
    }
    return n ? { n, box: [l, t, r + 1, bottom + 1].map((v) => v / 2) } : { n }
  }, [a.toString('base64'), b.toString('base64')])

  const take = async (css, { dir = 'ltr', current = true, hover = null, short = false } = {}) => {
    await blank(`<style>*{caret-color:transparent!important}${css}</style><div style="width:260px" dir="${dir}"><insufferable-combobox results="{n}" empty="None"><label>Fruit <input list="v"></label><datalist id="v"><option value="Champion"><option value="Chinese quince"><option value="Cherry">${short ? '' : `<option value="${long}">`}</datalist></insufferable-combobox></div>${module}`)
    await ready(page)
    await page.mouse.move(600, 600)
    await page.focus('input'); await page.keyboard.type('ch'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown')
    if (hover === 'long') await page.keyboard.press('ArrowUp'), await page.keyboard.press('ArrowUp') // from the second, round to the last
    if (!current) await page.evaluate(() => document.querySelector('[aria-selected]')?.removeAttribute('aria-selected'))
    if (hover === 'long') expect('the long option is the current one, on two lines or more', await page.$eval('[aria-selected=true]', (li) => [li.textContent.startsWith('Chaen'), li.clientHeight > 60]), [true, true])
    if (typeof hover === 'number') await page.locator('[role=option]').nth(hover).hover()
    const geometry = await page.$$eval('[role=option]', (all) => all.map((li) => { const range = document.createRange(); range.selectNodeContents(li); return [li.getBoundingClientRect(), range.getBoundingClientRect()].map((r) => [r.x, r.y, r.width, r.height].map(Math.round)) }))
    const rows = await page.$$eval('[role=option]', (all) => { const top = all[0].parentElement.getBoundingClientRect().y; return all.map((li) => [li.getBoundingClientRect().y - top, li.getBoundingClientRect().bottom - top].map(Math.round)) })
    return { png: await page.locator('[role=listbox]').screenshot(), geometry, rows }
  }

  for (const [forced, scheme] of [['active', 'light'], ['active', 'dark'], ['none', 'light'], ['none', 'dark']]) {
    await page.emulateMedia({ forcedColors: forced, colorScheme: scheme })
    const mode = `${forced === 'active' ? 'forced' : 'ordinary'} ${scheme}`
    const shipped = { on: await take(''), off: await take('', { current: false }) }
    expect(`${mode}: the emulation is on`, await page.evaluate(() => matchMedia('(forced-colors: active)').matches), forced === 'active')
    see(`${mode}: canvas`, await page.evaluate(() => { const s = document.body.appendChild(document.createElement('i')); s.style.background = 'Canvas'; return getComputedStyle(s).backgroundColor }))
    see(`${mode}: rows (top, bottom)`, shipped.on.rows)
    see(`${mode}: shipped, current against not`, await differ(shipped.on.png, shipped.off.png))
    for (const name of ['a', 'b', 'atRest']) {
      const css = candidates[name]
      const on = await take(css), off = await take(css, { current: false })
      const mark = await differ(on.png, off.png), rest = await differ(off.png, shipped.off.png), vs = await differ(on.png, shipped.on.png)
      see(`${mode} ${name}: current against not`, mark)
      see(`${mode} ${name}: at rest against shipped`, rest)
      see(`${mode} ${name}: with a current option, against shipped`, vs)
      expect(`${mode} ${name}: nothing moves`, on.geometry, shipped.on.geometry)
      if (name === 'atRest') { expect(`${mode} control: a ring at rest is painted only when forced`, rest.n > 0, forced === 'active'); continue }
      expect(`${mode} ${name}: nothing at rest`, rest.n, 0)
      expect(`${mode} ${name}: drawn when forced, unseen otherwise`, vs.n > 0, forced === 'active')
      for (const [what, options] of [['pointer on the current', { hover: 1 }], ['pointer on another', { hover: 2 }], ['long option wrapped', { hover: 'long' }], ['right to left', { dir: 'rtl' }]]) {
        const got = await take(css, options), bare = await take('', options), d = await differ(got.png, bare.png)
        see(`${mode} ${name}, ${what}: against shipped`, d)
        expect(`${mode} ${name}, ${what}: nothing moves`, got.geometry, bare.geometry)
        expect(`${mode} ${name}, ${what}: drawn only when forced`, d.n > 0, forced === 'active')
      }
      // one picture of each candidate, kept beside the note; PICTURES names a folder for the rest
      if (forced === 'active') {
        const png = (await take(css, { short: true })).png
        if (engine === 'chromium' && scheme === 'light') writeFileSync(`${notes}combobox-marks-${name}.png`, png)
        if (process.env.PICTURES) writeFileSync(`${process.env.PICTURES}/${name}-${engine}-${scheme}.png`, png)
      }
    }
  }
}, { engines: ['chromium', 'firefox'], deviceScaleFactor: 2, viewport: { width: 700, height: 700 } })

// ---------- the five checks
if (only !== 'marks') await probe('round the list', async ({ page, blank, see, expect, engine }) => {
  const route = async (cure) => { await page.unroute('**/dist/components/combobox.js'); if (cure) await page.route('**/dist/components/combobox.js', (r) => r.fulfill({ contentType: 'text/javascript', body: cures[cure] })) }
  const each = async (cure, run) => { for (const cured of [false, true]) { await route(cured && cure); await run(cured, `${cure} ${cured ? 'cured' : 'shipped'}`) } }
  const key = (...keys) => keys.reduce((p, k) => p.then(() => page.keyboard.press(k)), Promise.resolve())
  const shown = () => page.$$eval('[role=option]', (all) => all.map((o) => o.textContent))

  // 1. disabled
  await each('disabled', async (cured, what) => {
    await blank(`<insufferable-combobox filter="none" results="{n}" empty="None"><label>F <input list="v"></label><datalist id="v"><option value="" label="The first 2 of 9" disabled><option value="Champion"><option value="Smyrna" disabled></datalist></insufferable-combobox>${module}`)
    await ready(page); await page.focus('input'); await page.keyboard.type('c')
    see(`${what}: datalist.options, querySelectorAll`, await page.evaluate(() => [v.options.length, v.querySelectorAll('option').length]))
    see(`${what}: drawn`, await shown()); see(`${what}: announced`, await page.textContent('[role=status]'))
    if (cured) { expect('cured: all three drawn', (await shown()).length, 3); expect('cured: one counted', await page.textContent('[role=status]'), '1') }
    await key('ArrowDown', 'Enter'); expect(`${what}: Down, Enter takes the enabled one`, await page.inputValue('input'), 'Champion')
  })

  await each('disabled', async (cured, what) => {
    await blank(`<insufferable-combobox filter="none" results="{n}" empty="No name matches"><label>F <input list="v"></label><datalist id="v"><option value="" label="Reading the record" disabled></datalist></insufferable-combobox>${module}`)
    await ready(page); await page.focus('input'); await page.keyboard.type('c')
    see(`${what}, a message alone: lines, announced`, [await page.$$eval('[role=listbox] li', (all) => all.map((li) => li.textContent)), await page.textContent('[role=status]')])
  })

  // 2. held
  await each('held', async (cured, what) => {
    for (const [held, filter] of [['readonly', ''], ['readonly', 'filter="none"'], ['', 'filter="none"']]) {
      await blank(`<insufferable-combobox ${filter}><label>F <input ${held} value="Vranja" list="v"></label><datalist id="v"><option value="Champion"><option value="Vranja"></datalist></insufferable-combobox>${module}`)
      await ready(page); await page.focus('input'); await key('ArrowDown'); const list = await shown(); await key('Enter')
      const value = await page.inputValue('input'); await key('Escape', 'Escape')
      see(`${what}, ${held || 'control, free'} ${filter}: list, after Enter, after Escape twice`, [list, value, await page.inputValue('input')])
      if (held && cured) expect('cured: held', [value, await page.inputValue('input')], ['Vranja', 'Vranja'])
      if (held && !cured && filter) expect('shipped: a readonly value is changed', value, 'Champion')
    }
  })
  await route()
  for (const held of ['readonly', '']) {
    await blank(`<input ${held} list="v" style="margin:20px"><datalist id="v"><option value="Champion"><option value="Vranja"></datalist>`, { css: false })
    await page.click('input'); await page.waitForTimeout(200); await key('ArrowDown'); await page.waitForTimeout(200); await key('Enter')
    see(`bare datalist, ${held || 'control, free'}: value after click, Down, Enter`, await page.inputValue('input'))
  }

  // 3. moved
  for (const where of ['inside', 'outside']) await each('moved', async (cured, what) => {
    const list = '<datalist id="v"><option value="Champion"></datalist>'
    await blank(`<div id="p"><insufferable-combobox filter="none" results="{n}" empty="None"><label>F <input list="v"></label>${where === 'inside' ? list : ''}</insufferable-combobox><p>x</p></div>${where === 'outside' ? list : ''}${module}`)
    await ready(page)
    const rewrite = async (name) => { await page.evaluate((name) => v.replaceChildren(new Option(name)), name); return shown() }
    await page.focus('input'); await page.keyboard.type('c')
    expect(`${what}, ${where}, before the move`, await rewrite('Cherry'), ['Cherry'])
    await page.evaluate(() => p.append(p.querySelector('insufferable-combobox')))
    await page.focus('input'); await page.keyboard.type('h')
    const after = await rewrite('Chokeberry')
    expect(`${what}, ${where}, after the move`, after, cured ? ['Chokeberry'] : ['Cherry'])
    await page.keyboard.type('o'); see(`${what}, ${where}, one more letter`, await shown())
  })

  // 4. removed
  await each('removed', async (cured, what) => {
    for (const written of ['', 'autocomplete="address-level2"']) {
      await blank(`<insufferable-combobox><label>F <input ${written} list="v"></label><datalist id="v"><option value="Champion"></datalist></insufferable-combobox>${module}`)
      await ready(page); await page.focus('input'); await key('ArrowDown', 'ArrowDown')
      await page.evaluate(() => { const box = document.querySelector('insufferable-combobox'); box.replaceWith(box.querySelector('label'), box.querySelector('datalist')) })
      const left = await page.$eval('input', (i) => Object.fromEntries([...i.attributes].map((a) => [a.name, a.value])))
      see(`${what} ${written || 'no autocomplete'}: left on the field`, left)
      see(`${what}: in the tree`, await page.locator('body').ariaSnapshot())
      if (cured) expect('cured: as written', left, written ? { autocomplete: 'address-level2', list: 'v' } : { list: 'v' })
    }
  })
  await route()

  // 5. the empty line
  for (const [what, empty, under] of [['empty line', 'empty="No matches"', ''], ['control: hint, no empty', '', '<small>Any name will do</small>']]) {
    await blank(`<form id="f"><insufferable-combobox results="{n}" ${empty}><label>F <input id="i" list="v"></label><datalist id="v"><option value="Champion"></datalist></insufferable-combobox>${under}<p style="margin:0"><button>Send</button></p></form><p id="away" style="margin-top:200px">away</p>
      <script>window.sent = 0; f.addEventListener('submit', (e) => { e.preventDefault(); sent++ })</script>${module}`)
    await ready(page); await page.focus('#i'); await page.keyboard.type('zz')
    const b = await page.locator('button').boundingBox()
    see(`${what}: points of the button under the list, of 9`, await page.evaluate((b) => [.1, .5, .9].flatMap((x) => [.1, .5, .9].map((y) => !!document.elementFromPoint(b.x + b.width * x, b.y + b.height * y).closest('[role=listbox]'))).filter(Boolean).length, b))
    const click = async () => { await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(100) }
    for (let n = 0; n < 3; n++) await click()
    expect(`${what}: sent after three clicks`, await page.evaluate(() => sent), empty ? 0 : 3)
    if (!empty) continue
    await page.click('#away'); await click(); expect(`${what}: after a click elsewhere, then Send`, await page.evaluate(() => sent), 1)
    await page.focus('#i'); await page.keyboard.type('z'); await key('Enter'); expect(`${what}: Enter in the field sends`, await page.evaluate(() => sent), 2)
    await key('Tab'); expect(`${what}: Tab shuts the list`, await page.locator('[role=listbox]').isVisible(), false)
  }
})
