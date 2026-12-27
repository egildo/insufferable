// The toast against the callout for tabularius's two toasts that hold a control; then words-only toasts: typing, replacing, piling.
import { probe } from './browser.mjs'

const prose = (n) => Array.from({ length: n }, (_, i) => `<p class="prose">${i}. Quince keeps for weeks in a cool place. Cook it slowly, stir often, and let it set overnight before cutting it.</p>`).join('')

// `where`: toast | beside (callout after the copy button) | shown (beside, and scrolled to) | head (callout at the head of what scrolls) | sticky | line (a row that does not scroll)
const markup = (where) => `<style>
  body { margin: 0 } main { padding-inline: 13px }
  ${where === 'line' ? 'body { display: flex; flex-direction: column; block-size: 100vh } main { flex: 1; min-block-size: 0; overflow: auto }' : ''}
  textarea { box-sizing: border-box; inline-size: 100% }
</style>
<header><button id="refresh">Refresh the page</button></header>
<div id="line"></div>
<main><div id="head"></div>${prose(40)}
  <p id="value"><label>Note <input id="note"></label> <code>/Volumes/dev/quince</code> <button class="plain" id="copy" type="button">Copy the path</button></p>
  <p><a href="#a">One link</a> <a href="#b">another</a></p>
  ${prose(14)}</main>
<div class="toasts" role="status"></div>
<script>
  const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el }
  const show = (words, kids) => {
    const el = ${where === 'toast'}
      ? make('div', { className: 'toast warn', id: 'msg' }, make('p', { textContent: words }), ...kids)
      : make('div', { className: 'warn', id: 'msg', role: 'alert' }, make('p', { textContent: words }), ...kids)
    const where = '${where}'
    if (where === 'toast') document.querySelector('.toasts').append(el)
    else if (where === 'beside' || where === 'shown') document.getElementById('value').append(el)
    else if (where === 'line') document.getElementById('line').append(el)
    else document.getElementById('head').replaceWith(el)
    if (where === 'sticky') Object.assign(el.style, { position: 'sticky', insetBlockStart: '0' })
    return el
  }
  // the two messages, with tabularius's words and handlers
  window.refused = () => {
    const text = make('textarea', { readOnly: true, rows: 3, ariaLabel: 'The text to copy', value: '/Volumes/dev/quince' })
    const close = make('button', { type: 'button', id: 'act', textContent: 'Close', onclick: () => { el.remove(); document.getElementById('copy').focus() } })
    const el = show('The browser refused the clipboard. This is the text, selected:', [text, close])
    text.select()
    if ('${where}' === 'shown') el.scrollIntoView({ block: 'nearest' })
  }
  window.stale = () => show('The shadow changed. This page still shows what was read before.', [make('button', { type: 'button', id: 'act', textContent: 'Refresh', onclick: () => { document.getElementById('refresh').focus(); document.getElementById('msg').remove() } })])
  document.getElementById('copy').onclick = window.refused
</script>`

const measure = (page, used) => page.evaluate((used) => {
  const m = document.getElementById('msg').getBoundingClientRect(), u = document.getElementById(used).getBoundingClientRect()
  const area = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top))
  const win = { left: 0, top: 0, right: innerWidth, bottom: innerHeight }
  return { inView: Math.round(100 * area(m, win) / (m.width * m.height)), covers: Math.round(100 * area(m, u) / (u.width * u.height)), focus: document.activeElement.id || document.activeElement.tagName }
}, used)

await probe('toast or callout: the two messages that hold a control', async ({ page, engine, blank, see, expect }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  for (const width of [1200, 390]) {
    await page.setViewportSize({ width, height: 700 })
    for (const [news, places] of [['refused', ['toast', 'beside', 'shown']], ['stale', ['toast', 'head', 'sticky', 'line']]]) {
      for (const where of places) for (const block of ['start', 'end']) {
        const at = `${width} ${news} ${where}, copy button near ${block === 'start' ? 'top' : 'bottom'}`
        await blank(markup(where))
        await page.$eval('#value', (el, block) => el.scrollIntoView({ block }), block)
        const used = news === 'refused' ? 'copy' : 'note'
        if (news === 'stale') await page.$eval('#note', (el) => el.focus({ preventScroll: true }))
        // the paragraph she is reading: the first one wholly in the window
        const read = await page.evaluateHandle(() => [...document.querySelectorAll('.prose, #value')].find((p) => p.getBoundingClientRect().top >= 60))
        const top = () => read.evaluate((p) => Math.round(p.getBoundingClientRect().top))
        const before = await top()
        if (news === 'refused') { const b = await page.locator('#copy').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2) }
        else await page.evaluate(() => window.stale())
        await page.waitForTimeout(400)
        const got = await measure(page, used)
        got.textMoved = (await top()) - before
        // presses of Tab, or of Shift+Tab, from the control in use to the message's own control
        const walk = async (key) => {
          await page.$eval('#' + used, (el) => el.focus({ preventScroll: true }))
          for (let n = 1; n <= 8; n++) {
            await page.keyboard.press(key)
            if (await page.evaluate(() => document.activeElement.id) === 'act') return n
          }
        }
        const forward = await walk(tab), back = forward <= 2 ? undefined : await walk('Shift+' + tab)
        got.tabs = forward === undefined || back < forward ? `${back} back` : `${forward}`
        if (got.tabs.endsWith('back')) await walk('Shift+' + tab)
        else await walk(tab)
        await page.keyboard.press('Enter')
        got.focusAfter = await page.evaluate(() => document.activeElement.id || document.activeElement.tagName)
        see(at, got)
        if (where === 'toast') expect(`${at}: the toast is in view`, got.inView, 100)
        if (where === 'line' || where === 'sticky') expect(`${at}: the callout is in view`, got.inView, 100)
        if (where === 'head') expect(`${at}: a callout at the head of a scrolled page is out of view`, got.inView, 0)
        if (where === 'beside') expect(`${at}: beside, one or two Tabs and nothing covered`, [['1', '2'].includes(got.tabs), got.covers], [true, 0])
        if (where === 'beside' && block === 'end') expect(`${at}: as tabularius's code stands, it comes below the window`, got.inView, 0)
        if (where === 'shown') expect(`${at}: with one line more it is in view`, got.inView, 100)
      }
    }
  }
})

const EXAMPLE = '/specs/006-next-key/notes/elements/toast-example.html'
const open = async (page, base) => {
  await page.goto(base + EXAMPLE)
  await page.evaluate(() => document.querySelector('form').insertAdjacentHTML('beforebegin', '<p><label>Method <textarea id="method"></textarea></label></p>'))
  await page.fill('[name=batch]', 'Quince paste')
}

await probe('words only: two messages, then twelve, while somebody types', async ({ page, base, see, expect }) => {
  for (const n of [2, 12]) for (const mode of ['replace', 'pile', 'control: the message takes the focus']) {
    await open(page, base)
    await page.click('#method')
    await page.keyboard.type('abcd')
    await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft')
    await page.evaluate(([n, mode]) => {
      const region = document.querySelector('.toasts')
      for (let i = 0; i < n; i++) setTimeout(() => {
        if (mode === 'replace') return document.querySelector('form').requestSubmit()
        region.insertAdjacentHTML('beforeend', `<div class="toast" tabindex="-1"><p>Saved batch ${i}.</p></div>`)
        if (mode.startsWith('control')) region.lastElementChild.focus()
      }, i * 100)
    }, [n, mode])
    await page.keyboard.type('efghijklmnopqrstuvwxyz', { delay: 70 })
    await page.waitForTimeout(300)
    const got = await page.$eval('#method', (t) => ({ value: t.value, caret: t.selectionStart, focused: document.activeElement === t }))
    const toasts = await page.locator('.toast').count()
    see(`${n} messages, ${mode}`, { ...got, toasts })
    if (mode.startsWith('control')) expect(`${n}, control: typing is lost when the message takes the focus`, got.value === 'abefghijklmnopqrstuvwxyzcd', false)
    else expect(`${n}, ${mode}: words, caret, focus`, got, { value: 'abefghijklmnopqrstuvwxyzcd', caret: 24, focused: true })
    if (mode !== 'control: the message takes the focus') expect(`${n}, ${mode}: toasts showing`, toasts, mode === 'replace' ? 1 : n)
  }
  await open(page, base)
  await page.evaluate(() => document.querySelector('form').requestSubmit())
  expect('one timer: the toast is there', await page.locator('.toast').count(), 1)
  await page.waitForTimeout(6500)
  expect('one timer: the last toast goes', await page.locator('.toast').count(), 0)
})

await probe('words only: a pile in a short window', async ({ page, base, see, expect }) => {
  const WORDS = { short: 'Quince paste saved.', long: 'The shadow changed. This page still shows what was read before.' }
  const add = (words) => page.evaluate((words) => document.querySelector('.toasts').insertAdjacentHTML('beforeend', `<div class="toast"><p>${words}</p></div>`), words)
  const top = () => page.$eval('.toast', (t) => Math.round(t.getBoundingClientRect().top))
  for (const [width, height] of [[1200, 500], [390, 700]]) {
    await page.setViewportSize({ width, height })
    for (const [name, words] of Object.entries(WORDS)) {
      await open(page, base)
      let cut, gone
      for (let n = 1; n <= 30; n++) {
        await add(words)
        await page.waitForTimeout(280)
        const box = await page.$eval('.toast', (t) => t.getBoundingClientRect().toJSON())
        if (!cut && box.top < 0) cut = n
        if (!gone && box.bottom <= 0) gone = n
        if (n === 10) see(`${width}x${height} ${name}: top of the first of ten`, Math.round(box.top))
        if (gone && n >= 10) break
      }
      see(`${width}x${height} ${name}: the first is cut from, wholly gone from`, [cut, gone])
      const before = await top()
      await page.mouse.move(width - 40, height - 40)
      await page.mouse.wheel(0, -2000)
      await page.waitForTimeout(300)
      expect(`${width}x${height} ${name}: the wheel does not bring it back`, await top(), before)
    }
    await open(page, base)
    for (let i = 0; i < 30; i++) await page.evaluate(() => document.querySelector('form').requestSubmit())
    await page.waitForTimeout(400)
    expect(`${width}x${height} control, thirty replaced: one toast, in the window`, [await page.locator('.toast').count(), (await top()) > 0], [1, true])
  }
})

await probe('control: the present example and its Undo', async ({ page, base, expect }) => {
  await page.goto(`${base}/dev/toast.html`)
  await page.click('#saved')
  await page.waitForTimeout(400)
  await page.locator('.toast').hover()
  await page.getByRole('button', { name: 'Undo' }).focus()
  await page.mouse.move(0, 0)
  await page.waitForTimeout(3500)
  expect('pointer left, focus still on Undo: the toast and the focus', [await page.locator('.toast').count(), await page.evaluate(() => document.activeElement.tagName)], [0, 'BODY'])
})
