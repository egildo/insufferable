// Should the base layer take long lines and the ground of `mark`? The two rules phase 1 proposed, appended to the
// built sheet inside `ins.base`, against the sheet as built. Screen in three engines; paper is Chromium only.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe as run } from './browser.mjs'

// ONLY=word runs the probes whose title holds it.
const probe = async (title, ...rest) => title.includes(process.env.ONLY ?? '') && run(title, ...rest)

const out = process.env.OUT ?? join(tmpdir(), 'element-base')
mkdirSync(out, { recursive: true })
const rules = `@layer ins.base {
  body, :host { overflow-wrap: break-word }
  pre { white-space: pre-wrap }
  @media print { mark { print-color-adjust: exact } }
}`
const sheet = readFileSync(new URL('../../../dist/insufferable.css', import.meta.url), 'utf8')
// Every load of the sheet goes through here, the shadow root's CSS module too.
const patch = async (page) => {
  const state = { on: false }
  await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: state.on ? `${sheet}\n${rules}` : sheet }))
  return state
}
const pdfOptions = { format: 'A4', printBackground: false, margin: { top: '15mm', bottom: '15mm', left: '15mm', right: '15mm' } }

// 1. Every dev page, both widths.
const pages = readdirSync(new URL('../../../dev/', import.meta.url)).filter((f) => f.endsWith('.html') && f !== 'shadow.html')
const measure = () => {
  const controls = 'button, [role=tab], th, td, [role^=menuitem], [class~=tag], input, select, textarea, [class~=field], insufferable-chips li'
  return [...document.body.querySelectorAll('*')].filter((e) => e instanceof HTMLElement).map((e) => ({
    name: e.localName + (e.classList.length ? `.${[...e.classList].join('.')}` : ''), control: e.matches(controls), pre: !!e.closest('pre'), w: e.offsetWidth, h: e.offsetHeight,
  }))
}
const openAll = () => {
  document.querySelectorAll('details').forEach((d) => { d.removeAttribute('name'); d.open = true })
  document.querySelectorAll('[role=tabpanel][hidden]').forEach((p) => { p.hidden = false })
  document.querySelectorAll('dialog').forEach((d) => d.setAttribute('open', ''))
  document.querySelectorAll('[popover]').forEach((p) => { p.popover = 'manual'; try { p.showPopover() } catch {} })
}
for (const width of [320, 1280]) {
  await probe(`every dev page at ${width}`, async ({ page, base, see, expect }) => {
    const state = await patch(page)
    const same = [], controls = [], others = {}, marks = []
    for (const file of pages) {
      const run = async (on) => {
        state.on = on
        await page.goto(`${base}/dev/${file}`)
        await page.evaluate(() => document.fonts.ready)
        await page.waitForTimeout(250)
        const scroll = await page.evaluate(() => document.documentElement.scrollWidth)
        const mark = await page.evaluate(() => !!document.querySelector('mark'))
        await page.evaluate(openAll)
        await page.waitForTimeout(100)
        return { scroll, mark, boxes: await page.evaluate(measure) }
      }
      const before = await run(false), after = await run(true)
      if (before.mark) marks.push(file)
      if (before.boxes.length !== after.boxes.length) { see(`${file}: element count differs, not compared`, [before.boxes.length, after.boxes.length]); continue }
      const changed = before.boxes.map((b, i) => ({ ...b, to: after.boxes[i] })).filter((b) => Math.abs(b.w - b.to.w) > 1 || Math.abs(b.h - b.to.h) > 1)
      if (before.scroll !== after.scroll) see(`${file}: scrollWidth`, `${before.scroll} -> ${after.scroll}`)
      else if (before.scroll > width) see(`${file}: scrolls in both runs`, before.scroll)
      if (!changed.length && before.scroll === after.scroll) { same.push(file); continue }
      const short = (list) => [...new Set(list.map((b) => `${b.name} ${b.w}x${b.h}>${b.to.w}x${b.to.h}`))]
      const hit = changed.filter((b) => b.control && !b.pre)
      if (hit.length) controls.push(`${file}: ${short(hit).slice(0, 6).join(', ')} (${hit.length})`)
      const rest = changed.filter((b) => !b.control)
      others[file] = `${rest.length} boxes, ${rest.filter((b) => b.pre || b.name.startsWith('pre')).length} a pre or inside one; others: ${short(rest.filter((b) => !b.pre && !b.name.startsWith('pre'))).slice(0, 4).join(', ')}`
    }
    see('pages with no change at all', `${same.length} of ${pages.length}: ${same.join(' ')}`)
    see('pages with a mark', marks)
    see('controls that changed size', controls)
    see('other boxes that changed', others)
    expect('negative control: at least one page is identical in both runs', same.length > 0, true)
  }, { viewport: { width, height: 900 }, reducedMotion: 'reduce' })
}

// 1a. Which of the two rules moves the dev pages? Each alone.
for (const width of [320, 1280]) {
  await probe(`which rule moves the dev pages, ${width}`, async ({ page, base, see, expect }) => {
    let extra = ''
    await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: `${sheet}\n${extra}` }))
    const run = async (file, css) => { extra = css; await page.goto(`${base}/dev/${file}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(250); await page.evaluate(openAll); await page.waitForTimeout(100); return (await page.evaluate(measure)).map((b) => `${b.w}x${b.h}`).join(' ') }
    const moved = { wrap: [], pre: [] }
    for (const file of pages) {
      const before = await run(file, '')
      if (before !== await run(file, '@layer ins.base { body, :host { overflow-wrap: break-word } }')) moved.wrap.push(file)
      if (before !== await run(file, '@layer ins.base { pre { white-space: pre-wrap } }')) moved.pre.push(file)
    }
    see('pages moved by pre-wrap alone', moved.pre.length)
    expect('pages moved by overflow-wrap alone', moved.wrap, [])
  }, { engines: ['chromium'], viewport: { width, height: 900 }, reducedMotion: 'reduce' })
}

// 1b. What the dev pages do not hold: long matter in the places the inherited rule reaches.
const address = 'https://example.org/kitchen/archive/2026/november/quinces/membrillo-and-cotognata-compared-in-full-with-notes'
const command = 'node scale-recipe.mjs --fruit 1750 --sugar-ratio 0.8 --lemon 2 --tin 20x30 --print-shopping-list --out ~/kitchen/quince.txt'
const places = {
  'a paragraph': `<p>${address}</p>`,
  'a flex item': `<div style="display:flex"><p>${address}</p></div>`,
  'a grid item': `<div style="display:grid"><p>${address}</p></div>`,
  'a card': `<article class="card"><p>${address}</p></article>`,
  'a table cell': `<table><tr><td>Source</td><td>${address}</td></tr></table>`,
  'a button': `<button>${address}</button>`,
  'a tag': `<span class="tag">${address}</span>`,
  'a command': `<pre><code>${command}</code></pre>`,
  'a command in a flex item': `<div style="display:flex"><pre><code>${command}</code></pre></div>`,
}
const tables = {
  'pre cell beside prose': `<table><tr><td>Quince paste, the long way round</td><td><pre>${command}</pre></td></tr></table>`,
  'short pre cell, room to spare': `<table><tr><td>Scale</td><td><pre>node scale.mjs 2</pre></td></tr></table>`,
}
for (const width of [320, 1280]) {
  await probe(`long matter by place, ${width}`, async ({ page, blank, see }) => {
    const state = await patch(page)
    const run = async (on, html) => { state.on = on; await blank(html); return page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, cells: [...document.querySelectorAll('td')].map((c) => `${c.offsetWidth}x${c.offsetHeight}`).join(' ') })) }
    for (const [name, html] of Object.entries(places)) see(name, `scrollWidth ${(await run(false, html)).scroll} -> ${(await run(true, html)).scroll}`)
    for (const [name, html] of Object.entries(tables)) { const a = await run(false, html), b = await run(true, html); see(name, `cells ${a.cells} -> ${b.cells}, scroll ${a.scroll} -> ${b.scroll}`) }
  }, { viewport: { width, height: 800 } })
}

// 2. Aligned columns, on screen and on paper, and the way out.
const columns = `INGREDIENT            WEIGHT   UNIT   NOTE
quince, cored         1750     g      weigh after coring, keep the skins
sugar, caster         1400     g      eighty parts to a hundred of fruit, warmed`
const aligned = `<pre id="t">${columns}</pre><pre id="c">${command}</pre>`
const outs = {
  'rules, no line of the page': '',
  'page: #t { white-space: pre }': '<style>#t { white-space: pre }</style>',
  'page: the same for screen only, with a scroll': '<style>@media screen { #t { white-space: pre; overflow-x: auto } }</style>',
}
const cases = [[false, 'as built', ''], ...Object.entries(outs).map(([l, c]) => [true, l, c])]
await probe('aligned columns on screen at 320', async ({ page, blank, see, expect }) => {
  const state = await patch(page)
  for (const [on, label, css] of cases) {
    state.on = on
    await blank(css + aligned)
    const got = await page.evaluate(() => ({
      white: getComputedStyle(t).whiteSpace,
      scroll: document.documentElement.scrollWidth,
      linesOfColumns: Math.round(t.scrollHeight / parseFloat(getComputedStyle(t).lineHeight)),
      linesOfCommand: Math.round(c.scrollHeight / parseFloat(getComputedStyle(c).lineHeight)),
      copiedCommandHasBreak: (getSelection().selectAllChildren(c), getSelection().toString().includes('\n')),
    }))
    see(label, got)
    if (on) expect(`${label}: the page's rule wins`, got.white, css ? 'pre' : 'pre-wrap')
    expect(`${label}: a wrapped command is selected as one line`, got.copiedCommandHasBreak, false)
  }
}, { viewport: { width: 320, height: 800 } })
await probe('aligned columns on paper', async ({ page, blank, see }) => {
  const state = await patch(page)
  for (const [on, label, css] of cases) {
    state.on = on
    await blank(`${css}<p>Quinces are hard.</p>${aligned}`)
    const file = join(out, `pre-${cases.findIndex((c) => c[1] === label)}.pdf`)
    await page.pdf({ path: file, ...pdfOptions })
    const text = execFileSync('pdftotext', ['-layout', file, '-']).toString()
    const bbox = execFileSync('pdftotext', ['-bbox', file, '-']).toString()
    const [, from, to] = bbox.match(/<word xMin="([\d.]+)" yMin="[\d.]+" xMax="([\d.]+)" yMax="[\d.]+">Quinces</)
    see(label, { widthOfQuincesInPoints: +(to - from).toFixed(1), commandEndPrinted: text.includes('quince.txt'), tableEndsPrinted: text.includes('warmed'), textLines: text.split('\n').filter((l) => l.trim()).length })
  }
}, { engines: ['chromium'] })

// 3. The ground of `mark` on paper, backgrounds off: count the yellow pixels of the page.
const yellow = (file) => {
  execFileSync('pdftoppm', ['-r', '60', '-f', '1', '-l', '1', '-singlefile', file, file])
  const data = readFileSync(`${file}.ppm`)
  let at = 0
  for (let n = 0; n < 3; n++) at = data.indexOf(10, at) + 1
  let count = 0
  for (; at < data.length; at += 3) if (data[at] > 230 && data[at + 1] > 230 && data[at + 2] < 90) count++
  return count
}
const marked = {
  paragraph: '<p>Use the <mark>ripe quinces</mark> first.</p>',
  pre: '<pre>sugar  <mark>1400 g</mark></pre>',
  'table cell': '<table><tr><td>quince</td><td><mark>1750 g</mark></td></tr></table>',
  'in words, no mark': '<p>Use the ripe quinces first (changed this week).</p>',
}
await probe('mark on paper', async ({ page, blank, see, expect }) => {
  const state = await patch(page)
  for (const [name, html] of Object.entries(marked)) {
    const got = []
    for (const [on, css] of [[false, ''], [true, ''], [false, '<style>@media print { mark { print-color-adjust: exact } }</style>']]) {
      state.on = on
      await blank(css + html)
      const file = join(out, `mark-${name.split(' ')[0]}-${got.length}.pdf`)
      await page.pdf({ path: file, ...pdfOptions })
      got.push(yellow(file))
    }
    see(`${name}: yellow pixels as built, with the rule, with the page's own line`, got)
    expect(`${name}: the ground survives only with a rule`, got.map((n) => n > 0), name.startsWith('in words') ? [false, false, false] : [false, true, true])
  }
  state.on = false
  await blank(marked.paragraph)
  see('text colour of the mark and of the paragraph', await page.evaluate(() => [getComputedStyle(document.querySelector('mark')).color, getComputedStyle(document.querySelector('p')).color]))
}, { engines: ['chromium'] })

// 4. The kit in one shadow root: what reaches the slotted paragraph, and what the cut takes back.
await probe('shadow root', async ({ page, base, blank, see, expect }) => {
  const state = await patch(page)
  state.on = true
  await blank('<div id="app"><p slot="f" id="p">slotted</p><pre slot="f" id="pre">slotted</pre><mark slot="f" id="m">slotted</mark></div>', { css: false })
  await page.evaluate(async (base) => {
    const root = app.attachShadow({ mode: 'open' })
    const kit = new CSSStyleSheet()
    kit.replaceSync(await (await fetch(`${base}/dist/insufferable.css`)).text())
    root.adoptedStyleSheets = [kit]
    root.innerHTML = '<p>inside</p><pre>inside</pre><slot name="f"></slot>'
    window.root = root
  }, base)
  const read = () => page.evaluate(() => {
    const s = (e) => getComputedStyle(e)
    return { inside: [s(root.querySelector('p')).overflowWrap, s(root.querySelector('pre')).whiteSpace], slotted: [s(p).overflowWrap, s(pre).whiteSpace, s(m).printColorAdjust ?? s(m).webkitPrintColorAdjust] }
  })
  const uncut = await read()
  see('uncut', uncut)
  expect('the rules arrive inside', uncut.inside, ['break-word', 'pre-wrap'])
  expect('slotted text inherits the wrapping, and nothing else', uncut.slotted.slice(0, 2), ['break-word', 'pre'])
  const cut = (css) => page.evaluate((css) => { const c = new CSSStyleSheet(); c.replaceSync(css); root.adoptedStyleSheets = [root.adoptedStyleSheets[0], c] }, css)
  const published = ':host { color-scheme: inherit; font: inherit; letter-spacing: inherit; color: inherit; background: none; }'
  await cut(published)
  expect('the cut that dev/shadow.html writes leaves the wrapping', (await read()).slotted[0], 'break-word')
  await cut(`${published} :host { overflow-wrap: inherit }`)
  const after = await read()
  expect('with overflow-wrap: inherit added, slotted text is the document\'s', after.slotted[0], 'normal')
  see('and the app inside, after that cut', after.inside)
})
await probe('dev/shadow.html, its own checks', async ({ page, base, see }) => {
  const state = await patch(page)
  for (const on of [false, true]) {
    state.on = on
    await page.goto(`${base}/dev/shadow.html`)
    try {
      await page.waitForFunction(() => window.proof, null, { timeout: 30_000 })
      see(on ? 'with the rules' : 'as built', await page.evaluate(() => [proof.counts, ...proof.lines.filter((l) => l.startsWith('FAIL'))]))
    } catch { see(on ? 'with the rules' : 'as built', 'the page did not finish') }
  }
}, { viewport: { width: 1280, height: 900 } })
