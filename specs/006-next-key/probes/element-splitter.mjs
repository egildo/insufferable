// The splitter: its events beside a native range, modified keys, late parts, value against drawn width,
// collapse and restore, dragging, forced colours. CASE=events,keys,arrival,width,collapse,drag,forced runs some.
// `see` records, `expect` holds what was observed on the base build (faults included) and the controls.
import { readFileSync } from 'node:fs'
import { probe as run } from './browser.mjs'

const only = process.env.CASE?.split(',')
const probe = async (name, steps, options) => (!only || only.includes(name)) && run(`splitter ${name}`, steps, { viewport: { width: 1400, height: 700 }, hasTouch: true, ...options })
const built = readFileSync(new URL('../../../dist/components/splitter.js', import.meta.url), 'utf8').replace("'../keys.js'", "'/dist/keys.js'")
const define = (page) => page.evaluate(() => import('/dist/components/splitter.js'))
const wait = (page) => page.waitForTimeout(120)

// A shell of the kit's own names: a pane, a splitter, the main pane, a splitter, a pane.
const SHELL = `<style>body{margin:0;max-inline-size:none} insufferable-shell{block-size:600px}</style>
<insufferable-shell><aside class="pane" id="l"><p>Left pane words that can be selected by a drag, several of them in a row.</p></aside>
<insufferable-splitter aria-controls="l"></insufferable-splitter>
<main class="pane"><p>Main pane words that can be selected by a drag, several of them in a row.</p></main>
<insufferable-splitter aria-controls="r"></insufferable-splitter>
<aside class="pane" id="r"><p>Right pane words.</p></aside></insufferable-shell>`
const open = async ({ page, blank }, html = SHELL) => {
  await blank(html)
  await page.evaluate(() => {
    window.heard = []
    for (const t of ['input', 'change']) document.addEventListener(t, (e) => heard.push(`${t} ${e.target.value}`), true)
    window.$$ = (id) => document.querySelector(`insufferable-splitter[aria-controls=${id}]`)
    window.width = (id) => Math.round(document.getElementById(id).getBoundingClientRect().width * 10) / 10
    window.expected = (id) => { const c = getComputedStyle(document.getElementById(id)), a = parseFloat(c.minInlineSize), b = parseFloat(c.maxInlineSize); return Math.round((a + ($$(id).value / 100) * (b - a)) * 10) / 10 }
  })
  await define(page)
  await wait(page)
}
const read = (page, id = 'l') => page.evaluate((id) => ({ value: $$(id).value, expected: expected(id), drawn: width(id) }), id)
const taken = (page) => page.evaluate(() => heard.splice(0))
const kinds = (list) => list.map((s) => s.split(' ')[0]).filter((k, i, all) => k !== all[i - 1])
const centre = async (page, sel) => { const b = await page.locator(sel).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, ...{ box: b } } }
const L = 'insufferable-splitter[aria-controls=l]'
const R = 'insufferable-splitter[aria-controls=r]'

for (const repaired of [false, true]) {
  await probe('events', async (t) => {
    const { page, see, expect, engine } = t
    if (repaired) {
      // The smallest repair, on a served copy: `change` after a drag only if the value is not the one the press found.
      const fixed = built
        .replace('this.#drag = { x: event.clientX,', 'this.#drag = { from: this.value, x: event.clientX,')
        .replace(/this\.#drag = null;\n(\s+)if \(this\.hasPointerCapture/, 'const { from } = this.#drag;\n$1this.#drag = null;\n$1if (this.hasPointerCapture')
        .replace(/(releasePointerCapture\(event\.pointerId\);\n\s+)this\.dispatchEvent/, '$1if (this.value !== from) this.dispatchEvent')
      if (!fixed.includes('this.value !== from')) throw new Error('repair did not apply')
      await page.route('**/dist/components/splitter.js', (route) => route.fulfill({ contentType: 'text/javascript', body: fixed }))
      see('REPAIRED copy', 'served')
    }
    await open(t, SHELL.replace('<p>Left pane', '<input type="range" id="n" min="0" max="100" value="50"><p>Left pane'))
    await page.evaluate(() => $$('l').value = 50)
    const spots = { splitter: () => centre(page, L), range: () => centre(page, '#n') }
    const got = {}
    for (const [name, at] of Object.entries(spots)) {
      const reset = () => page.evaluate(() => { $$('l').value = 50; n.value = 50; heard.length = 0 })
      const g = got[name] = {}
      await reset(); let p = await at(); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.up(); await wait(page)
      g.still = kinds(await taken(page))
      await reset(); p = await at(); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 40, p.y, { steps: 4 }); await page.mouse.move(p.x, p.y, { steps: 4 }); await page.mouse.up(); await wait(page)
      g.outAndBack = kinds(await taken(page))
      await reset(); p = await at(); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 40, p.y, { steps: 4 }); await page.mouse.up(); await wait(page)
      g.drag = kinds(await taken(page))
      await page.evaluate(() => { $$('l').value = 100; n.value = 100; heard.length = 0 })
      await page.focus(name === 'range' ? '#n' : L); await page.keyboard.press(name === 'range' ? 'ArrowRight' : 'ArrowRight'); g.arrowAtLimit = kinds(await taken(page))
      await reset(); await page.focus(name === 'range' ? '#n' : L); await page.keyboard.press('ArrowRight'); g.arrow = kinds(await taken(page))
      if (engine === 'chromium') {
        // A real cancelled touch, through the protocol: down, move, cancel.
        const cdp = await page.context().newCDPSession(page)
        for (const move of [0, 40]) {
          await reset(); p = await at()
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y }] })
          if (move) for (let i = 1; i <= 4; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: p.x + i * 10, y: p.y }] })
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); await wait(page)
          g[move ? 'movedThenCancelled' : 'cancelled'] = { heard: kinds(await taken(page)), value: await page.evaluate((n2) => n2 === 'range' ? Number(n.value) : $$('l').value, name) }
        }
      }
      see(name, g)
    }
    expect('control: a plain arrow and a drag speak alike', [got.splitter.arrow, got.splitter.drag], [got.range.arrow, got.range.drag])
    expect('arrow at the limit: splitter silent; the native range too, except in Firefox', [got.splitter.arrowAtLimit, got.range.arrowAtLimit], [[], engine === 'firefox' ? ['change'] : []])
    expect('press that does not move', got.splitter.still, repaired ? [] : ['change'])
    expect('  the native range', got.range.still, [])
    expect('drag out and back', got.splitter.outAndBack, repaired ? ['input'] : ['input', 'change'])

    // Tabularius's own guard, read from its source (read only) and run on a pane given less than it asked for.
    let source
    try { source = readFileSync('/Volumes/dev/Codeberg/tabularius/src/inspect/app.js', 'utf8') } catch { return see('tabularius', 'not on this machine') }
    const code = source.slice(source.indexOf('/** How far a pane is drawn'), source.indexOf('/** Wire the page'))
    await open(t)
    await page.addStyleTag({ content: 'insufferable-shell{inline-size:700px} aside.pane{flex-shrink:1!important} main.pane{min-inline-size:250px!important}' })
    await page.evaluate((code) => {
      localStorage.clear()
      const keep = new Function('chosen', '$', `${code}; return keepWidth`)(new Map(), (id) => document.getElementById(id))
      $$('l').value = 90; $$('r').value = 90
      keep($$('l')); keep($$('r')); heard.length = 0
    }, code)
    const stored = () => page.evaluate(() => localStorage.getItem('inspect:l'))
    see('shrunk pane: value, expected, drawn', await read(page))
    let p = await centre(page, L); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x, p.y); await page.mouse.up(); await wait(page)
    expect('guard: a press that does not move stores nothing', await stored(), null)
    p = await centre(page, L); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x - 30, p.y, { steps: 3 }); await page.mouse.up(); await wait(page)
    see('guard: after a drag of -30, stored', await stored())
    expect('guard: a real drag is stored', (await stored()) !== null, true)
    p = await centre(page, L); await page.mouse.dblclick(p.x, p.y); await wait(page)
    expect('guard: double click puts the first width back and stores it', await stored(), '90')
  })
}

await probe('keys', async (t) => {
  const { page, see, expect } = t
  await open(t, SHELL.replace('<p>Left pane', '<input type="range" id="n" min="0" max="100" value="50"><p>Left pane'))
  await page.evaluate(() => addEventListener('keydown', (e) => { window.last = e.defaultPrevented; if (window.hold) e.preventDefault() }))
  const press = async (sel, key) => {
    await page.evaluate((sel) => { $$('l').value = 50; n.value = 50; window.last = null; window.hold = sel !== '#n' }, sel)
    // preventDefault above keeps the browser from leaving the page; `last` was read before it.
    await page.focus(sel); await page.keyboard.press(key)
    return page.evaluate((sel) => ({ cancelled: window.last, value: sel === '#n' ? Number(n.value) : $$('l').value }), sel)
  }
  for (const key of ['ArrowLeft', 'Alt+ArrowLeft', 'Meta+ArrowLeft', 'Control+Home', 'Meta+ArrowRight', 'Control+Enter', 'Shift+ArrowLeft']) {
    const s = await press(L, key), n = await press('#n', key)
    see(key, { splitter: s, range: n })
    if (key === 'ArrowLeft') expect('control: plain arrow taken', s.cancelled, true)
    else if (key !== 'Shift+ArrowLeft') expect(`${key} cancelled by the splitter`, s.cancelled, key !== 'Control+Enter' ? true : s.cancelled)
  }
})

await probe('arrival', async (t) => {
  const { page, see, expect, blank } = t
  const state = () => page.evaluate(() => { const s = document.querySelector('insufferable-splitter'), p = document.getElementById(s.getAttribute('aria-controls')); return { shown: getComputedStyle(s).display !== 'none', value: s.value, valueAttr: s.getAttribute('aria-valuenow'), name: s.getAttribute('aria-labelledby'), pane: p && getComputedStyle(p).display !== 'none' ? Math.round(p.getBoundingClientRect().width) : null, inline: p?.style.inlineSize } })
  const host = '<style>body{margin:0;max-inline-size:none} insufferable-shell{block-size:600px}</style><insufferable-shell></insufferable-shell>'
  const parts = `const main = Object.assign(document.createElement('main'), { className: 'pane' })
    const s = document.createElement('insufferable-splitter'); s.setAttribute('aria-controls', 'r')
    const pane = Object.assign(document.createElement('aside'), { className: 'pane', id: 'r' }); pane.setAttribute('aria-labelledby', 'h'); pane.innerHTML = '<h2 id="h">Right</h2>'`
  for (const atOnce of [true, false]) {
    await blank(host); await define(page)
    await page.evaluate(`{ ${parts}; const sh = document.querySelector('insufferable-shell'); if (${atOnce}) sh.append(main, s, pane); else { sh.append(main); sh.append(s); sh.append(pane) } }`)
    await wait(page)
    const a = await state(); see(atOnce ? 'control: parts added at once' : 'parts added one by one', a)
    expect(atOnce ? 'sized and named' : 'neither sized nor named', [a.value, a.name], atOnce ? [31, 'h'] : [50, null])
  }
  await page.evaluate(() => document.getElementById('r').hidden = true); await wait(page)
  expect('late pane hidden: splitter still shown', (await state()).shown, true)
  await page.evaluate(() => document.getElementById('r').hidden = false)
  await page.focus('insufferable-splitter'); await page.keyboard.press('ArrowLeft'); see('  first arrow after late arrival (mends the width)', await state())
  await page.evaluate(() => document.getElementById('r').hidden = true); await wait(page)
  expect('  still not watching hidden', (await state()).shown, true)

  // The stylesheet after the script.
  for (const css of ['before', 'after']) {
    await blank(SHELL, { css: false })
    const link = () => page.evaluate(() => new Promise((done) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/dist/insufferable.css'; l.onload = done; document.head.append(l) }))
    if (css === 'before') await link()
    await define(page)
    if (css === 'after') await link()
    await wait(page)
    const got = await page.evaluate(() => [...document.querySelectorAll('insufferable-splitter')].map((s) => { const p = document.getElementById(s.getAttribute('aria-controls')); return { value: s.value, drawn: Math.round(p.getBoundingClientRect().width), inline: p.style.inlineSize } }))
    see(`stylesheet ${css} the script`, got)
    expect(`stylesheet ${css}: values`, got.map((g) => g.value), css === 'before' ? [31, 31] : [0, 0])
  }

  // Removed, replaced, repointed.
  await open(t)
  await page.evaluate(() => { window.old = document.getElementById('r'); $$('r').value = 80; }); await wait(page)
  await page.evaluate(() => old.remove()); await wait(page)
  expect('pane removed: splitter still shown', await page.evaluate(() => getComputedStyle($$('r')).display !== 'none'), true)
  await page.evaluate(() => { const fresh = old.cloneNode(true); fresh.removeAttribute('style'); document.querySelector('insufferable-shell').append(fresh) }); await wait(page)
  const again = await read(page, 'r'); see('pane redrawn under the same id (value, expected, drawn)', again)
  expect('  new pane not sized', Math.abs(again.expected - again.drawn) > 20, true)
  await page.evaluate(() => document.getElementById('r').hidden = true); await wait(page)
  expect('  nor watched: hidden, splitter shown', await page.evaluate(() => getComputedStyle($$('r')).display !== 'none'), true)

  await open(t)
  await page.evaluate(() => { const two = document.getElementById('r').cloneNode(true); two.id = 'two'; two.removeAttribute('style'); document.querySelector('insufferable-shell').append(two); document.getElementById('r').hidden = true }); await wait(page)
  await page.evaluate(() => { document.getElementById('r').hidden = false; document.querySelectorAll('insufferable-splitter')[1].setAttribute('aria-controls', 'two') }); await wait(page)
  see('aria-controls changed: old and new inline sizes', await page.evaluate(() => [document.getElementById('r').style.inlineSize, document.getElementById('two').style.inlineSize]))
  await page.evaluate(() => document.getElementById('two').hidden = true); await wait(page)
  expect('  new pane hidden: splitter still shown', await page.evaluate(() => getComputedStyle(document.querySelectorAll('insufferable-splitter')[1]).display !== 'none'), true)

  // Loaded narrow (the shell defined first), then widened.
  await page.setViewportSize({ width: 800, height: 700 })
  await blank(SHELL); await page.evaluate(() => import('/dist/components/shell.js')); await wait(page); await define(page); await wait(page)
  see('loaded narrow, shell first', await page.evaluate(() => [...document.querySelectorAll('insufferable-splitter')].map((s) => ({ hidden: s.hidden, value: s.value }))))
  await page.setViewportSize({ width: 1400, height: 700 })
})

await probe('width', async (t) => {
  const { page, see, expect } = t
  await open(t)
  let worst = 0
  for (const dir of ['ltr', 'rtl']) for (const id of ['l', 'r']) for (const v of [0, 33, 100]) {
    await page.evaluate(([dir, id, v]) => { document.documentElement.dir = dir; $$(id).value = v }, [dir, id, v]); await wait(page)
    const got = await read(page, id); worst = Math.max(worst, Math.abs(got.expected - got.drawn)); see(`${dir} ${id}`, got)
  }
  expect('both sides, both directions: within a pixel', worst <= 1, true)
  for (const size of ['20px', '32px', '12px']) {
    await page.evaluate(() => { document.documentElement.dir = 'ltr'; document.documentElement.style.fontSize = '16px'; $$('l').value = 49; $$('l').value = 50 })
    await wait(page); await page.evaluate((s) => document.documentElement.style.fontSize = s, size); await wait(page)
    const got = await read(page); see(`root text to ${size} after loading`, got)
    expect(`  ${size}: value and width disagree`, Math.abs(got.expected - got.drawn) > 20, true)
  }
  // A pane allowed to shrink.
  await open(t)
  await page.addStyleTag({ content: 'insufferable-shell{inline-size:700px} aside.pane{flex-shrink:1!important} main.pane{min-inline-size:250px!important}' })
  await page.evaluate(() => $$('l').value = 100); await wait(page)
  const a = await read(page); see('shrinkable pane in 700px', a)
  expect('  value overstates the width', a.expected - a.drawn > 20, true)
  await page.focus(L); await page.evaluate(() => heard.length = 0); await page.keyboard.press('ArrowLeft'); const b = await read(page)
  see('  one arrow narrower: heard, and width before and after', [await taken(page), a.drawn, b.drawn])
  // A theme's largest width.
  for (const max of ['50%', 'none', '40rem']) {
    await open(t)
    await page.addStyleTag({ content: `aside.pane{max-inline-size:${max}!important}` })
    await page.evaluate(() => $$('l').value = 80); await wait(page)
    see(`max-inline-size ${max}, value 80`, await read(page))
    await page.focus(L); await page.keyboard.press('End'); const got = await read(page); see('  End', got)
    if (max === '40rem') expect('control: a length in rem holds', Math.abs(got.expected - got.drawn) <= 1, true)
    else expect(`  ${max}: at End the pane is at or near its smallest`, got.drawn < 260, true)
  }
})

await probe('collapse', async (t) => {
  const { page, see, expect } = t
  const v = () => page.evaluate(() => $$('l').value)
  const fresh = async (value) => { await open(t); await page.evaluate((x) => $$('l').value = x, value); await page.focus(L) }
  const keys = async (...k) => { for (const key of k) await page.keyboard.press(key) }
  await fresh(70); await keys('Enter', 'Enter'); expect('Enter, Enter from 70', await v(), 70)
  await fresh(70); await keys('Home', 'Enter'); expect('Home, Enter from 70', await v(), 70)
  await fresh(20); await keys(...Array(4).fill('ArrowLeft')); expect('  arrows from 20 to the smallest', await v(), 0); await keys('Enter'); expect('  then Enter: the last step, not 20', await v(), 5)
  await fresh(70); const p = await centre(page, L); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x - 400, p.y, { steps: 5 }); await page.mouse.up()
  expect('dragged to the smallest', await v(), 0); await page.focus(L); await keys('Enter'); expect('  then Enter: not 70 but the built-in 50', await v(), 50)
  await fresh(0); await keys('Enter'); expect('loaded with a stored 0, Enter', await v(), 50)
})

await probe('drag', async (t) => {
  const { page, see, expect } = t
  await open(t)
  const selected = () => page.evaluate(() => { const s = String(getSelection()).trim().length; getSelection().removeAllRanges(); return s })
  const text = await page.locator('main p').boundingBox()
  await page.mouse.move(text.x + 1, text.y + 8); await page.mouse.down(); await page.mouse.move(text.x + 200, text.y + 8, { steps: 5 }); await page.mouse.up()
  expect('control: a drag across words selects', (await selected()) > 0, true)
  await page.evaluate(() => { document.querySelectorAll('.pane p').forEach((p) => p.style.marginBlockStart = '270px') })
  let p = await centre(page, L); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 250, p.y + 20, { steps: 8 }); await page.mouse.move(p.x - 100, p.y - 10, { steps: 8 })
  see('characters selected while dragging the splitter', await selected()); await page.mouse.up()
  await page.evaluate(() => { $$('l').value = 20; heard.length = 0; window.path = []; for (const t of ['pointermove', 'pointerup', 'lostpointercapture']) $$('l').addEventListener(t, (e) => path.push(`${t} ${Math.round(e.clientX)}`)) })
  p = await centre(page, L); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 50, p.y, { steps: 3 }); await page.mouse.move(1500, 800, { steps: 5 }); await page.mouse.up(); await wait(page)
  see('released outside the viewport (emulated): value, events', [await page.evaluate(() => $$('l').value), kinds(await taken(page))])
  see('  pointer events at the splitter (last 4)', await page.evaluate(() => path.slice(-4)))
  p = await centre(page, L); await page.mouse.move(p.x + 1, p.y); await page.mouse.move(p.x + 2, p.y); see('  then a hover over the splitter, heard', await taken(page))
  // Capture lost with no pointerup: the app hides the pane during a drag (a shortcut, a timer).
  await page.evaluate(() => { $$('l').value = 20 }); p = await centre(page, L); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 20, p.y)
  await page.evaluate(() => document.getElementById('l').hidden = true); await wait(page)
  await page.mouse.move(700, 100); await page.mouse.up(); await wait(page)
  await page.evaluate(() => document.getElementById('l').hidden = false); await wait(page); await page.evaluate(() => heard.length = 0)
  p = await centre(page, L); await page.mouse.move(p.x + 1, p.y, { steps: 3 })
  see('pane hidden mid-drag, shown again, then only a hover: value, events', [await page.evaluate(() => $$('l').value), await taken(page)])
})

// Forced colours: count the pixels of the splitter's box that differ from its corner.
await probe('forced', async (t) => {
  const { page, see, expect, engine } = t
  await open(t)
  const ink = async () => {
    const b = await page.locator(L).boundingBox()
    const png = (await page.screenshot({ clip: { x: b.x + b.width / 2 - 2, y: b.y + 20, width: 4, height: b.height - 40 } })).toString('base64')
    return page.evaluate(async (png) => {
      const img = new Image(); img.src = `data:image/png;base64,${png}`; await img.decode()
      const c = new OffscreenCanvas(img.width, img.height).getContext('2d'); c.drawImage(img, 0, 0)
      const d = c.getImageData(0, 0, img.width, img.height).data; let n = 0, colour = null
      for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - d[0]) + Math.abs(d[i + 1] - d[1]) + Math.abs(d[i + 2] - d[2]) > 20) { n++; colour ??= `${d[i]},${d[i + 1]},${d[i + 2]}` }
      return { pixels: n, colour, ground: `${d[0]},${d[1]},${d[2]}` }
    }, png)
  }
  const both = async () => {
    await page.evaluate(() => document.activeElement.blur()); await page.mouse.move(700, 650); await wait(page); const rest = await ink()
    await page.focus('main'); await page.locator(L).focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft'); await wait(page); const focus = await ink()
    const outline = await page.$eval(L, (e) => [e.matches(':focus-visible'), getComputedStyle(e).outlineStyle])
    return { rest, focus, outline }
  }
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme, forcedColors: 'none' })
    const plain = await both(); see(`${scheme}, ordinary`, plain)
    expect('control: visible at rest, focus longer', [plain.rest.pixels > 0, plain.focus.pixels > plain.rest.pixels], [true, true])
    await page.emulateMedia({ colorScheme: scheme, forcedColors: 'active' })
    expect('  forced colours emulated', await page.evaluate(() => matchMedia('(forced-colors: active)').matches), true)
    const forced = await both(); see(`${scheme}, forced`, forced)
    if (engine === 'chromium') expect('  grip gone at rest and focused', [forced.rest.pixels, forced.focus.pixels], [0, 0])
    else expect('  grip still painted (is anything forced in this emulation?)', forced.rest.pixels > 0, true)
    see('  author colours forced? background of a red box', await page.evaluate(() => { const d = document.body.appendChild(document.createElement('div')); d.style.background = 'red'; const c = getComputedStyle(d).backgroundColor; d.remove(); return c }))
  }
  // Would a common rule for the ring reach it?
  for (const [where, css] of [['in ins.base', '@layer ins.base { :focus-visible { outline: 2px solid Highlight } }'], ['in ins.components', '@layer ins.components { :focus-visible { outline: 2px solid Highlight } }'], ['in no layer', ':focus-visible { outline: 2px solid Highlight }']]) {
    const tag = await page.addStyleTag({ content: `@media (forced-colors: active) { ${css} }` })
    const got = await both(); see(`ring rule ${where}: outline, pixels focused`, [got.outline[1], got.focus.pixels])
    await tag.evaluate((e) => e.remove())
  }
  // One candidate for the element's own grip.
  await page.addStyleTag({ content: '@media (forced-colors: active) { insufferable-splitter::before { background-color: CanvasText } insufferable-splitter:focus-visible::before { background-color: Highlight } }' })
  const tried = await both(); see('system colours on the grip', tried)
  expect('  candidate: visible at rest, focus longer', [tried.rest.pixels > 0, tried.focus.pixels > tried.rest.pixels], [true, true])
}, { engines: ['chromium', 'firefox'] })
