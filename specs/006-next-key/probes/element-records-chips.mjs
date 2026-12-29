// A long value must stay in its chip, and a short one must not be broken by a neighbour that wants room. Which declaration does both?
// Each candidate is laid over the rules of 0.5.5, written out in `before`, so the answer is the same whether or not the change is in the kit.
// Once it is in and built, add the word chips, and the built sheet is judged as it stands: node …/element-records-chips.mjs chips
// Then come the cases found at the join of wave 5: chips of two parts, a swatch, and the boxes the kit draws as grids.
import { probe } from './browser.mjs'

const before = 'article.card > ul.chips { min-inline-size: auto } ul.chips > li { min-inline-size: auto; overflow-wrap: normal } ul.chips > li > :is(code, span) { min-inline-size: auto; overflow-wrap: inherit }'
const styles = {
  shipped: before,
  anywhere: `${before} ul.chips > li { overflow-wrap: anywhere }`,
  'anywhere, not in a cell': `${before} ul.chips > li { overflow-wrap: anywhere } :is(td, th) ul.chips > li { overflow-wrap: normal }`,
  'the value gives way': `${before} article.card > ul.chips { min-inline-size: 0 } ul.chips > li { min-inline-size: 0 } ul.chips > li > :is(code, span) { min-inline-size: 0; overflow-wrap: break-word }`,
  'the kit as built': '',
}
if (!process.argv.includes('chips')) delete styles['the kit as built']
const cure = [true, true, true, false, true]
const button = '<button type="button" aria-label="Remove"><insufferable-icon name="x"></insufferable-icon></button>'
const list = (value) => `<ul class="chips" aria-label="Fruit"><li>${value} ${button}</li></ul>`
const LONG = 'Quittenverarbeitungsgenossenschaftsversammlungsprotokoll' // no hyphen or slash: Firefox breaks at those by itself
const words = 'Picked late in the season from the old orchard by the river, and kept in the cellar until the frost had gone, then cooked whole'
const code = list(`<code>${LONG}</code>`)
const long = { 'in code': code, 'in a span': list(`<span>${LONG}</span>`), 'in code, in a card': `<article class="card">${code}</article>`, bare: list(LONG) }
const short = (v) => ({
  'cell beside a long text, 600 px': `<div style="width:600px"><table><tbody><tr><td>${words}</td><td>${list(v)}</td></tr></tbody></table></div>`,
  'flex row beside a long text, 300 px': `<div style="width:300px;display:flex;gap:8px"><p>${words}</p>${list(v)}</div>`,
  'card, 300 px': `<div style="width:300px"><article class="card"><p>${words}</p>${list(v)}</article></div>`,
})
// What the document tells a page to do where the list still grows to its longest word.
const limits = {
  'flex row': [`<div style="display:flex">${code}</div>`, 'ul.chips { min-inline-size: 12rem }'],
  fieldset: [`<fieldset><legend>Fruit</legend>${code}</fieldset>`, 'fieldset { min-inline-size: 0 }'],
  'table cell': [`<table><tbody><tr><td>${code}</td></tr></tbody></table>`, 'table { table-layout: fixed; inline-size: 100% }'],
}

await probe('chips: long and short', async ({ page, base, blank, see, expect }) => {
  const held = () => page.evaluate(() => { const pane = document.getElementById('pane').getBoundingClientRect(); const li = document.querySelector('li').getBoundingClientRect(); const b = document.querySelector('li button').getBoundingClientRect(); return li.right <= pane.right + 1 && b.right <= pane.right + 1 && b.width >= 20 && document.documentElement.scrollWidth <= innerWidth })
  const quince = () => page.evaluate(() => { const w = document.createTreeWalker(document.querySelector('.chips li'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.data.includes('Quince')) { const r = document.createRange(); const at = n.data.indexOf('Quince'); r.setStart(n, at); r.setEnd(n, at + 6); return new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size } })
  for (const [name, css] of Object.entries(styles)) {
    console.log(` -- ${name}`)
    const fits = []
    for (const html of Object.values(long)) { await blank(`<style>${css}</style><div id="pane" style="width:280px">${html}</div>`); fits.push(await held()) }
    const lines = {}
    for (const [kind, value] of [['bare', 'Quince'], ['span', '<span>Quince</span>']]) for (const [where, html] of Object.entries(short(value))) { await blank(`<style>${css}</style>${html}`); lines[`${where}, ${kind}`] = await quince() }
    see('lines that “Quince” takes', lines)
    await page.goto(`${base}/dev/chips.html`); await page.waitForTimeout(150)
    // The page's own long word in a span, once it is there, is meant to move.
    await page.$$eval('.chips li:has(> span)', (all) => all.forEach((li) => li.remove()))
    const rects = () => page.$$eval('.chips li', (all) => all.map((li) => { const r = li.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(' ') }).join(' | '))
    const now = css && await page.addStyleTag({ content: css }); const after = await rects()
    if (now) await now.evaluate((style, css) => { style.textContent = css }, before); else await page.addStyleTag({ content: before })
    expect('dev/chips.html does not move', after === await rects(), true)
    expect('long values held in 280 px: code, span, code in a card, bare; “Quince” whole everywhere', [fits[0], fits[1], fits[2], fits[3], Object.values(lines).every((n) => n === 1)],
      { shipped: [false, false, false, false, true], anywhere: [true, true, true, true, false], 'anywhere, not in a cell': [true, true, true, true, false] }[name] ?? cure)
    if (!cure.every((want, n) => want === [...fits, Object.values(lines).every((lines) => lines === 1)][n])) continue
    for (const [where, [html, css2]] of Object.entries(limits)) {
      const got = []
      for (const more of ['', css2]) { await blank(`<style>${css} ${more}</style><div id="pane" style="width:280px">${html}</div>`); got.push(await held()) }
      expect(`${where}: held as it is, and with the page's own limit`, got, [false, true])
    }
  }
}, { viewport: { width: 700, height: 700 } })

if (process.argv.includes('chips')) await probe('chips: two parts, a swatch, and the boxes that are grids', async ({ page, blank, expect }) => {
  const sentence = 'Quinces that fell before they were ripe and medlars'
  const lines = () => page.evaluate(() => { const w = document.createTreeWalker(document.querySelector('.chips li'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const at = n.data.indexOf('Label'); if (at < 0) continue; const r = document.createRange(); r.setStart(n, at); r.setEnd(n, at + 5); return new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size } })
  const reach = () => page.evaluate(() => { const box = (document.querySelector('dialog') ?? document.getElementById('box')); return [...document.querySelectorAll('.chips button')].every((b) => b.getBoundingClientRect().right + box.scrollLeft <= box.getBoundingClientRect().right) && box.scrollWidth <= box.clientWidth })
  for (const [name, value, whole] of [
    ['a name, then words', `<span>Label</span> <span>${sentence}</span>`, true],
    ['words, then a name', `<span>${sentence}</span> <span>Label</span>`, true],
    ['a name and a long word in one span', `<span><code>Label</code> <code>${LONG}</code></span>`, true],
    ['a bare name, then a long word', `Label <span>${LONG}</span>`, true],
  ]) for (const width of [150, 220, 300]) {
    await blank(`<div id="box" style="width:${width}px">${list(value)}</div>`)
    expect(`${name}, ${width} px: the short word whole, the button in reach`, [await lines(), await reach()], [1, whole])
  }
  await blank(`<div id="box" style="width:300px">${list(`<span class="swatch" style="display:inline-block;inline-size:12px;block-size:12px"></span> Quince`)}</div>`)
  expect('an empty span with a width of its own keeps it', await page.$eval('.swatch', (e) => e.getBoundingClientRect().width), 12)
  const boxes = { card: `<section class="card" id="box"><h2>T</h2>${code}</section>`, empty: `<section class="empty" id="box"><h2>T</h2>${code}</section>`, dialog: `<dialog><header><h2>T</h2></header>${code}</dialog>`, 'a form in a dialog': `<dialog><form method="dialog"><header><h2>T</h2></header>${code}<footer><button>OK</button></footer></form></dialog>` }
  for (const [name, html] of Object.entries(boxes)) {
    await blank(html); await page.evaluate(() => document.querySelector('dialog')?.showModal())
    expect(`${name}: the long word folds and the button is in reach`, [await reach(), await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)], [true, true])
  }
}, { viewport: { width: 320, height: 640 } })
