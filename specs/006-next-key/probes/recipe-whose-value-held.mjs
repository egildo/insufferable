// Whose value is this, and can it be held? A: a value only read. B: a value held while a question stands in its row. C: text to take away.
import { probe } from './browser.mjs'

const mark = (n) => `<input type="checkbox" aria-label="Declare ${n}">`
const reset = (n) => `<button type="button" class="plain" aria-label="Reset ${n}">r</button>`
const reads = {
  output: '<div class="property"><label for="v">Fire rating</label><output id="v" name="fire">REI 60</output></div>',
  spans: '<div class="property"><span>Fire rating</span><span id="v">REI 60</span></div>',
  dl: '',
  readonly: '<div class="property"><label for="v">Fire rating</label><input id="v" name="fire" value="REI 60" readonly></div>',
  disabled: '<div class="property"><label for="v">Fire rating</label><input id="v" name="fire" value="REI 60" disabled></div>',
}
const sheet = (kind) => `<button id="before" type="button">Before</button><form><fieldset class="properties"><legend>Element</legend>
  <div class="property">${mark('width')}<label for="above">Width</label><input id="above" name="above" value="200"><select id="unit" aria-label="Unit"><option>mm</option></select>${reset('width')}</div>
  ${reads[kind]}
  <div class="property">${mark('note')}<label for="below">Note</label><input id="below" name="below" value="x">${reset('note')}</div>
  </fieldset>${kind === 'dl' ? '<dl><dt id="name">Fire rating</dt><dd id="v">REI 60</dd></dl>' : ''}</form><button id="after" type="button">After</button>`

const active = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id || a.getAttribute('aria-label') || a.tagName.toLowerCase() })
async function walk(page, key = 'Tab') {
  await page.evaluate(() => document.querySelector('#before').focus())
  const stops = []
  for (let i = 0; i < 14; i++) { await page.keyboard.press(key); const at = await active(page); stops.push(at); if (at === 'after' || at === 'body') break }
  return stops
}
const frame = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
const data = (page) => page.evaluate(() => Object.fromEntries(new FormData(document.querySelector('form'))))

await probe('whose value: read, held, taken', async ({ page, blank, engine, see, expect, ax }) => {
  // known description, to learn whether the snapshot prints it
  await blank('<button aria-describedby="d">Known</button><p id="d">a known description</p>')
  see('snapshot of a button with a description', await ax('button'))

  for (const css of [true, false]) {
    console.log(`\n -- A, kit stylesheet: ${css}`)
    for (const kind of Object.keys(reads)) {
      await blank(sheet(kind), { css })
      console.log(` [${kind}]`)
      expect(`${kind}: the button outside takes focus`, await page.evaluate(() => { document.querySelector('#before').focus(); return document.activeElement.id }), 'before')
      see('Tab stops', await walk(page))
      if (engine === 'webkit') see('Option-Tab stops', await walk(page, 'Alt+Tab'))
      see('tree', await ax(kind === 'dl' ? 'body' : 'form'))
      see('FormData', await data(page))
      // select the value by pointer, then copy
      await page.evaluate(() => { getSelection().removeAllRanges(); window.copied = null; document.addEventListener('copy', () => { const a = document.activeElement; window.copied = a.selectionStart != null ? a.value.slice(a.selectionStart, a.selectionEnd) : String(getSelection()) }) })
      await page.locator('#v').click({ clickCount: 3, force: true })
      await page.keyboard.press('ControlOrMeta+c')
      see('triple click and copy', await page.evaluate(() => window.copied))
      if (css && kind !== 'dl') see('boxes x,width [name, value]; above, read, below', await page.$$eval('div.property', (rows) => rows.map((r) => [r.querySelector('label, span'), r.querySelector('label + *, span + *')].map((e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.width)] }))))
      see('after value changed by script then reset()', await page.evaluate(() => {
        const v = document.querySelector('#v'), prop = 'value' in v ? 'value' : 'textContent'
        v[prop] = 'changed'; document.querySelector('form').reset(); return v[prop]
      }))
    }
    // output: redrawn unchanged, against its text changed
    await blank(sheet('output'), { css })
    see('records, redraw by innerHTML then change of text', await page.evaluate(async () => {
      const box = document.querySelector('fieldset'), records = []
      const seen = new MutationObserver((all) => records.push(...all.map((m) => ({ on: m.target.nodeName, added: [...m.addedNodes].map((n) => n.nodeName).join(' '), removed: m.removedNodes.length }))))
      seen.observe(box, { childList: true, subtree: true, characterData: true })
      const first = box.querySelector('output'), html = box.innerHTML
      box.innerHTML = html; await 0
      const redraw = records.splice(0), same = first === box.querySelector('output')
      const second = box.querySelector('output'); second.textContent = 'REI 90'; await 0
      return { redraw, sameNodeAfterRedraw: same, change: records.splice(0), sameNodeAfterChange: second === box.querySelector('output') }
    }))
  }

  // B
  const options = '<option>A</option><option>B</option><option>C</option>'
  const controls = {
    text: { html: '<input id="c" name="c" value="old">', keys: [['x']] },
    textarea: { html: '<textarea id="c" name="c">old</textarea>', keys: [['x']] },
    select: { html: `<select id="c" name="c">${options}</select>`, keys: [['c'], ['ArrowDown'], ['ArrowDown', 'ArrowDown', 'Enter'], ['Space', 'ArrowDown', 'Enter']] },
    checkbox: { html: '<input id="c" name="c" type="checkbox">', keys: [['Space']] },
    range: { html: '<input id="c" name="c" type="range" min="0" max="10" value="5">', keys: [['ArrowRight']] },
    color: { html: '<input id="c" name="c" type="color" value="#336699">', keys: [] },
  }
  const modes = ['none', 'readOnly property', 'readonly attribute', 'disabled', 'aria-disabled', 'aria-readonly', 'disabled + hidden copy', 'control hidden, text shown']
  const natives = { select: ['other options disabled'], range: ['min and max pinned'] }
  const hold = (mode) => {
    const c = document.querySelector('#c')
    if (mode === 'readOnly property') c.readOnly = true
    if (mode === 'readonly attribute') c.setAttribute('readonly', '')
    if (mode === 'disabled') c.disabled = true
    if (mode === 'aria-disabled') c.setAttribute('aria-disabled', 'true')
    if (mode === 'aria-readonly') c.setAttribute('aria-readonly', 'true')
    if (mode === 'disabled + hidden copy') { if (c.type !== 'checkbox' || c.checked) c.insertAdjacentHTML('afterend', `<input type="hidden" name="c" value="${c.value}">`); c.disabled = true }
    if (mode === 'control hidden, text shown') { c.insertAdjacentHTML('afterend', `<output>${c.type === 'checkbox' ? (c.checked ? 'yes' : 'no') : c.value}</output>`); c.hidden = true }
    if (mode === 'other options disabled') for (const o of c.options) o.disabled = !o.selected
    if (mode === 'min and max pinned') { const v = c.value; c.min = v; c.max = v }
  }
  const value = () => page.evaluate(() => { const c = document.querySelector('#c'); return c.type === 'checkbox' ? String(c.checked) : c.value })
  for (const css of [true, false]) {
    console.log(`\n -- B, kit stylesheet: ${css}`)
    for (const [name, { html, keys }] of Object.entries(controls)) {
      for (const mode of [...modes, ...(natives[name] ?? [])]) {
        const fresh = async () => {
          await blank(`<button id="before" type="button">Before</button><form><label for="c">Field</label> ${html} <span id="ask">Change? <button type="button" id="go">Go on</button> <button type="button" id="no">No</button></span> <input id="next" aria-label="Next"></form><button id="after" type="button">After</button>`, { css })
          await page.locator('#c').focus()
          await page.evaluate(hold, mode)
          await frame(page)
        }
        await fresh()
        const start = await value()
        const focus = await active(page)
        const form = await data(page)
        await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
        const next = await active(page)
        let byKey = 'unknown'
        for (const seq of keys) {
          await fresh()
          // only if it is still there to be typed in; a lost focus is the finding, so try to take it back
          await page.evaluate(() => document.querySelector('#c').focus())
          if (name === 'text' || name === 'textarea') await page.evaluate(() => { const c = document.querySelector('#c'); c.setSelectionRange(c.value.length, c.value.length) })
          for (const k of seq) await page.keyboard.press(k)
          byKey = (await value()) !== start
          if (byKey) break
        }
        let byPointer = 'unknown'
        await fresh()
        const box = await page.locator('#c').boundingBox()
        if (name === 'checkbox' && box) { await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); byPointer = (await value()) !== start }
        if (name === 'range' && box) { await page.mouse.click(box.x + box.width * 0.9, box.y + box.height / 2); byPointer = (await value()) !== start }
        if ((name === 'text' || name === 'textarea') && box) { await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await page.keyboard.press('End'); await page.keyboard.type('x'); byPointer = (await value()) !== start }
        if (name === 'select' && box && await page.evaluate(() => getComputedStyle(document.querySelector('#c')).appearance === 'base-select')) {
          await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
          await page.locator('#c option').nth(2).click({ timeout: 1000, force: true }).catch(() => {})
          byPointer = (await value()) !== start
        }
        if (!box) byPointer = 'not on screen'
        see(`${name} | ${mode}`, { changesByKey: byKey, changesByPointer: byPointer, focusAfterAFrame: focus, nextTab: next, form: form.c ?? null })
        if (mode === 'none') {
          if (name !== 'color') expect(`${name}: control, an editable one changes by key`, byKey, true)
          expect(`${name}: control, focus stays`, focus, 'c')
        }
        if (mode === 'readonly attribute' && (name === 'text' || name === 'textarea')) expect(`${name}: readonly holds, keeps focus, is sent`, [byKey, byPointer, focus, form.c], [false, false, 'c', 'old'])
        if (mode === 'readonly attribute' && (name === 'checkbox' || name === 'range')) expect(`${name}: readonly does not hold`, byKey, true)
        if (mode === 'other options disabled') expect('select held by its options: unchanged, focus, sent', [byKey, focus, form.c], [false, 'c', 'A'])
        if (mode === 'min and max pinned') expect('range held by min and max: unchanged, focus, sent', [byKey, byPointer, focus, form.c], [false, false, 'c', '5'])
      }
    }
  }

  // C
  const line = 'main > article:nth-of-type(2) h2 + p'
  const passage = Array.from({ length: 20 }, (_, i) => `Line ${i + 1} of the passage`).join('\n')
  const takes = {
    'code, one line': [line, `<p>Selector <code id="t">${line}</code></p>`],
    'input readonly, one line': [line, `<input id="t" aria-label="Selector" readonly value="${line}">`],
    'textarea readonly, one line': [line, `<textarea id="t" aria-label="Selector" readonly rows="1">${line}</textarea>`],
    'pre, long': [passage, `<pre id="t" style="max-block-size:6lh;overflow:auto"><code>${passage}</code></pre>`],
    'textarea readonly, long': [passage, `<textarea id="t" aria-label="Passage" readonly rows="6">${passage}</textarea>`],
  }
  console.log('\n -- C')
  for (const [name, [text, html]] of Object.entries(takes)) {
    await blank(`<button id="before" type="button">Before</button><p>Other text on the page</p>${html}<button id="copy" type="button">Copy</button><span role="status"></span> <button id="after" type="button">After</button>
      <script>copy.onclick = () => { const t = document.getElementById('t'); window.asked = t.value ?? t.textContent; const s = document.querySelector('[role=status]'); s.textContent = ''; navigator.clipboard.writeText(window.asked).then(() => s.textContent = 'Copied', (e) => window.refused = e.name) }</script>`)
    console.log(` [${name}]`)
    const stops = await walk(page)
    see('Tab stops', stops)
    if (engine === 'webkit') see('Option-Tab stops', await walk(page, 'Alt+Tab'))
    see('tree', await ax('body'))
    const chosen = () => page.evaluate(() => { const a = document.activeElement; return a.selectionStart != null ? a.value.slice(a.selectionStart, a.selectionEnd) : String(getSelection()) })
    const only = async () => { await page.keyboard.press('ControlOrMeta+a'); const s = await chosen(); return s === text ? 'its text only' : s.includes('Other text') ? 'the whole page' : JSON.stringify(s.slice(0, 60)) }
    await page.locator('#t').click()
    see('click in it, select all', await only())
    if (stops.includes('t')) {
      await page.evaluate(() => { getSelection().removeAllRanges(); document.querySelector('#before').focus() })
      await page.keyboard.press('Tab')
      see('Tab to it, select all', await only())
      await page.evaluate(() => { const t = document.querySelector('#t'); t.scrollTop = 0; t.setSelectionRange?.(0, 0); getSelection().removeAllRanges() })
      for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowDown')
      await page.waitForTimeout(400)
      see('scrollTop after 8 ArrowDown', await page.evaluate(() => Math.round(document.querySelector('#t').scrollTop)))
    }
    await page.locator('#t').click({ clickCount: 3 })
    const triple = await chosen()
    see('triple click takes', triple.trim() === text ? 'all of it' : JSON.stringify(triple.slice(0, 60)))
    // the real clipboard first, then a stub that records, then one that refuses
    const press = async () => { await page.evaluate(() => { window.asked = window.refused = null }); await page.click('#copy'); await page.waitForTimeout(300); return page.evaluate(() => ({ status: document.querySelector('[role=status]').textContent, refused: window.refused })) }
    see('real clipboard', await press())
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (s) => { window.sent = s; return Promise.resolve() } } }))
    expect('granting stub: status', (await press()).status, 'Copied')
    expect('granting stub: the argument is the text', await page.evaluate(() => window.sent), text)
    await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new DOMException('no', 'NotAllowedError')) } }))
    expect('refusing stub: says nothing', await press(), { status: '', refused: 'NotAllowedError' })
  }
})
