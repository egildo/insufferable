// The two proposed rules for a closed `details`, inside the kit's own layer, on the kit's stylesheet; and a required field in a closed fold.
// The Chromium PDFs are left in the OS temp folder as element-disclosure-*.pdf.
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const kit = (css) => `<style>@layer ins.components { ${css} }</style>`
const PAPER = kit('@media print { details::details-content { content-visibility: visible } }')
const MEND = kit('@media print { details:not([open]) { padding-block-end: var(--ins-disclosure-open-padding-block-end, 13px) } }')
const margin = (v) => kit(`details :target { scroll-margin-block-start: ${v} }`)
const wait = (page) => page.waitForTimeout(300)
const lines = (n, w = 'step') => Array.from({ length: n }, (_, i) => `<p>${w} ${i + 1}. Stir from the bottom of the pan.</p>`).join('')

// ---- 1. paper ----
const folds = `<details id="a"><summary>Ordinary</summary><p>Alpha.</p></details>
<p>between</p>
<details id="bare"><summary>Bare text</summary>Bravo.</details>
<p>between</p>
<details id="outer"><summary>Outer</summary><p>Charlie.</p><details id="inner"><summary>Inner</summary><p>Delta.</p></details></details>
<p>between</p>
<details id="g1" name="g" open><summary>Group one</summary><p>Echo.</p></details>
<details id="g2" name="g"><summary>Group two</summary><p>Foxtrot.</p></details>
<p>between</p>
<details id="t1"><summary>Touching one</summary><p>Golf.</p></details>
<details id="t2"><summary>Touching two</summary><p>Hotel.</p></details>
<p>between</p>
<details class="answers" id="ans"><summary>Answers</summary><p>Secret.</p></details>`
const words = ['Alpha', 'Bravo', 'Charlie', 'Delta', 'Echo', 'Foxtrot', 'Golf', 'Hotel', 'Secret']
const keep = '<style>@media print { .answers::details-content { content-visibility: hidden } }</style>'
// what is painted, and the space from the last line of each fold to its border box's edge
const printed = (page) => page.evaluate((words) => {
  const out = { words: [], gap: {} }
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  for (let n; (n = walk.nextNode());) {
    const w = words.find((w) => n.textContent.includes(w + '.'))
    if (w && n.parentElement.checkVisibility({ contentVisibilityAuto: true }) ) {
      const r = document.createRange(); r.selectNodeContents(n)
      if (r.getBoundingClientRect().height && r.getBoundingClientRect().bottom <= n.parentElement.closest('details').getBoundingClientRect().bottom + 1) { out.words.push(w); const d = n.parentElement.closest('details'); out.gap[d.id] = Math.round((d.getBoundingClientRect().bottom - r.getBoundingClientRect().bottom) * 10) / 10 }
    }
  }
  const t = [t1.getBoundingClientRect(), t2.getBoundingClientRect()]
  out.touching = Math.round(t[1].top - t[0].bottom)
  return out
}, words)
const pdf = async (page, name) => (await page.emulateMedia({ media: null }), page).pdf({ path: join(tmpdir(), `element-disclosure-${name}.pdf`), format: 'A4', margin: { top: '15mm', bottom: '15mm', left: '15mm', right: '15mm' } })
  .then(() => ({ pages: Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [join(tmpdir(), `element-disclosure-${name}.pdf`)]).toString())[1]), text: execFileSync('pdftotext', ['-layout', join(tmpdir(), `element-disclosure-${name}.pdf`), '-']).toString() }))

await probe('paper', async ({ page, blank, see, expect, engine }) => {
  for (const [name, css] of [['control', ''], ['rule', PAPER], ['rule, answers kept', PAPER + keep], ['rule and mend', PAPER + MEND]]) {
    await blank(css + folds); await page.emulateMedia({ media: 'print' }); await wait(page)
    const p = await printed(page); see(name, p)
    if (name === 'control') expect('control prints the open one only', p.words, ['Echo'])
    if (name === 'rule') expect('rule prints all nine', p.words, words)
    if (name === 'rule, answers kept') expect('unlayered exception keeps the answers', p.words, words.slice(0, -1))
    if (name === 'rule') expect('closed paragraph gap equals the open one (its own margin)', p.gap.a > p.gap.g1, false)
    await page.emulateMedia({ media: 'screen' })
    expect(`${name}: screen shows the open one only`, (await printed(page)).words, ['Echo'])
  }
  if (engine !== 'chromium') return
  console.log(' -- six folds and one of 300 rows')
  const rows = `<table><tbody>${Array.from({ length: 300 }, (_, i) => `<tr><td>row ${i + 1}</td><td>16:0${i % 10}</td><td>file moved</td></tr>`).join('')}</tbody></table>`
  const big = Array.from({ length: 6 }, (_, i) => `<details><summary>Fold ${i + 1}</summary><p>A short paragraph about part ${i + 1} of the method.</p></details>`).join('') + `<details><summary>Log</summary>${rows}</details>`
  for (const [name, css] of [['before', ''], ['after', PAPER]]) { await blank(css + big); const n = (await pdf(page, `big-${name}`)).pages; see(`pages ${name}`, n); expect(`pages ${name}: more than one`, n > 1, name === 'after') }
  // the same folds inside an app that does not scroll the document, as both tools are laid out
  for (const [name, css] of [['before', ''], ['after', PAPER]]) {
    await blank(css + `<style>html,body{block-size:100%;margin:0;overflow:hidden} main{block-size:100vh;overflow:auto}</style><main>${big}</main>`)
    expect(`pages ${name}, in a shell of one window's height`, (await pdf(page, `shell-${name}`)).pages, 1)
  }
})

// ---- 2. the linked passage ----
const long3 = 'Spain: carne de membrillo, as it is made in Puente Genil and set in tins'
const doc = ({ title = 'Spain', before = 0, css = '' }) => `${css}<p><a id="go" href="#es">the Spanish way</a></p>${lines(12, 'intro')}
<details><summary>${title}</summary>${lines(before, 'earlier')}<div id="es"><p>Dulce de membrillo.</p></div>${lines(12)}</details><div style="block-size:2000px"></div>`
const where = (page, pane) => page.evaluate((pane) => {
  const t = document.getElementById('es').getBoundingClientRect(), s = document.querySelector('summary').getBoundingClientRect()
  const view = pane ? document.getElementById('pane').getBoundingClientRect() : { top: 0, bottom: innerHeight }
  const header = document.querySelector('header'), top = header ? header.getBoundingClientRect().bottom : view.top
  return { need: Math.round(t.top - s.top), title: Math.round(s.height), titleSeen: s.top >= top - 1 && s.bottom <= view.bottom, targetAt: Math.round(t.top - view.top), targetSeen: t.top >= top - 1 && t.bottom <= view.bottom }
}, pane)

await probe('linked passage', async ({ page, blank, see, expect }) => {
  const go = async (html, pane) => { await page.goto('about:blank'); await blank(html); await page.click('#go'); await wait(page); return where(page, pane) }
  const cases = [
    ['one line, 800', 800, 700, {}],
    ['three lines, 320', 320, 700, { title: long3 }],
    ['root 200%, 800', 800, 700, { css: '<style>html{font-size:200%}</style>' }],
    ['root 200%, three lines, 320', 320, 700, { title: long3, css: '<style>html{font-size:200%}</style>' }],
    ['far down a long fold', 800, 700, { before: 30 }],
    ['far down, root 200%, short window', 800, 400, { before: 30, css: '<style>html{font-size:200%}</style>' }],
  ]
  for (const [name, width, height, o] of cases) {
    await page.setViewportSize({ width, height })
    for (const v of ['', '8rem', '4lh', '6lh']) {
      const got = await go(doc({ ...o, css: (o.css ?? '') + (v ? margin(v) : '') }))
      see(`${name} · ${v || 'control'}`, got)
      if (name.startsWith('one line') || name === 'three lines, 320') {
        if (!v) expect(`${name}: control hides the title`, got.titleSeen, false)
        if (v === '8rem') expect(`${name}: 8rem shows the title`, got.titleSeen, true)
      }
      if (name === 'root 200%, three lines, 320' && v) expect(`${name} ${v}: title seen`, got.titleSeen, v !== '4lh')
    }
  }
  await page.setViewportSize({ width: 800, height: 700 })
  console.log(' -- a pane that scrolls by itself')
  for (const [name, size, root] of [['pane 300px', 300, ''], ['pane 250px, root 200%', 250, '<style>html{font-size:200%}</style>']]) for (const v of ['', '8rem', '4lh']) {
    const html = `${root}${v ? margin(v) : ''}<div id="pane" style="block-size:${size}px;overflow:auto">${doc({})}</div>`
    const got = await go(html, true); see(`${name} · ${v || 'control'}`, got)
    if (name === 'pane 300px') expect(`${name} ${v || 'control'}: title seen`, got.titleSeen, v !== '')
    else expect(`${name} ${v || 'control'}: target seen`, got.targetSeen, v !== '8rem')
  }
  console.log(' -- under a sticky header of 4rem')
  const header = '<header style="position:sticky;inset-block-start:0;block-size:4rem;background:Canvas">app</header>'
  const own = '<style>:target { scroll-margin-block-start: 4rem }</style>', padding = '<style>html { scroll-padding-block-start: 4rem }</style>'
  for (const [name, css, want] of [['app :target margin, no kit rule', own, false], ['app :target margin, kit 8rem', own + margin('8rem'), false], ['app root scroll-padding, kit 8rem', padding + margin('8rem'), true]]) {
    const got = await go(css + header + doc({})); see(name, got)
    expect(`${name}: title seen`, got.titleSeen, want)
  }
})

// ---- 3. a required field in a closed fold ----
const form = (inner) => `<form><p><input name="who" value="x" aria-label="Who"></p>${inner}<button id="save">Save</button></form>
<script>window.sent = 0; document.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); sent++ })</script>`
const field = (id, attr = '') => `<details ${attr}><summary>${id}</summary><p><input id="${id}" required aria-label="${id}"></p></details>`
const open1 = (then) => `<script>addEventListener('invalid', (e) => { const el = e.target; if (el !== el.form?.querySelector(':is(input, select, textarea):invalid')) return; for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; ${then} }, true)</script>`
const every = `<script>addEventListener('invalid', (e) => { for (let d = e.target.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; e.target.offsetHeight }, true)</script>`
const first = `<script>addEventListener('invalid', (e) => { const el = e.target; if (el !== el.form?.querySelector(':is(input, select, textarea):invalid')) return; for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true }, true)</script>`

await probe('required in a closed fold', async ({ page, blank, see, expect, engine }) => {
  const webkit = engine === 'webkit'
  const run = async (html, enter) => {
    await page.goto('about:blank'); await blank(html)
    if (enter) { await page.focus('[name=who]'); await page.keyboard.press('Enter') } else await page.click('#save')
    await wait(page)
    return page.evaluate(() => ({ sent, open: [...document.querySelectorAll('details')].map((d) => d.open), focus: document.activeElement.id || document.activeElement.tagName }))
  }
  for (const [name, html, want] of [
    ['closed, no listener', form(field('jar')), { sent: 0, open: [false], focus: null }],
    ['open, no listener (control)', form(field('jar', 'open')), { sent: 0, open: [true], focus: 'jar' }],
    ['closed, listener', form(field('jar')) + every, { sent: 0, open: [true], focus: 'jar' }],
    ['fold in a fold, listener', form(`<details><summary>more</summary>${field('jar')}</details>`) + every, { sent: 0, open: [true, true], focus: 'jar' }],
    ['two named folds, open every one', form(field('jar', 'name="g"') + field('lid', 'name="g"')) + every, null],
    ['two named folds, open the first only', form(field('jar', 'name="g"') + field('lid', 'name="g"')) + first, { sent: 0, open: [true, false], focus: webkit ? 'BODY' : 'jar' }],
  ]) {
    const got = await run(html); see(name, got)
    if (want) expect(name, got, { ...want, focus: want.focus ?? got.focus })
    if (name === 'closed, no listener') expect(`${name}: focus did not reach the field`, got.focus === 'jar', false)
  }
  console.log(' -- two required fields, WebKit')
  const fix = first.replace('el.offsetHeight', 'el.focus()')
  for (const [name, html] of [['two unnamed folds, layout read', form(field('jar') + field('lid')) + first], ['two unnamed folds, focus()', form(field('jar') + field('lid')) + fix], ['two named folds, focus()', form(field('jar', 'name="g"') + field('lid', 'name="g"')) + fix], ['two fields, no fold (control)', form('<p><input id="jar" required></p><p><input id="lid" required></p>')]]) {
    const got = await run(html); see(name, got)
    if (name.includes('control')) expect(name, got.focus, 'jar')
    else expect(`${name}: focus`, got.focus, webkit ? 'BODY' : 'jar')
  }
  for (const [name, script] of [['two unnamed folds, open every one', every], ['two unnamed folds, focus() after a task', first.replace('el.offsetHeight', 'setTimeout(() => el.focus())')], ['two unnamed folds, reportValidity() after a task', first.replace('el.offsetHeight', 'setTimeout(() => el.reportValidity())')]]) {
    const got = await run(form(field('jar') + field('lid')) + script); see(name, got)
    expect(`${name}: focus`, got.focus, webkit && name.includes('after a task') ? 'BODY' : 'jar')
  }
  console.log(' -- what else WebKit needs')
  for (const [name, then] of [['open and read layout', 'el.offsetHeight'], ['open and focus()', 'el.focus()'], ['open and focus() after a task', 'setTimeout(() => el.focus())'], ['open and reportValidity() after a task', 'setTimeout(() => el.reportValidity())']]) see(name, await run(form(field('jar')) + open1(then)))
  see('open only, nothing else (WebKit fails here)', await run(form(field('jar')) + open1('')))
  const got = await run(form(field('jar')) + every, true); see('Enter in another field, listener', got)
  expect('Enter opens and focuses', [got.open, got.focus], [[true], 'jar'])
})
