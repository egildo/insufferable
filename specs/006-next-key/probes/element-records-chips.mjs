// A long value must stay in its chip, and a short one must not be broken by a neighbour that wants room. Which declaration does both?
// Each candidate is laid over the rules of 0.5.5, written out in `before`, so the answer is the same whether or not the change is in the kit.
// Once it is in and built, add the word chips, and the built sheet is judged as it stands: node …/element-records-chips.mjs chips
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
