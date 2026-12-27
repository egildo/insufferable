// Card: should `li` join the selector? Four markups, what each kind is in the tree, and the Share button's name.
//   node specs/006-next-key/probes/element-card.mjs
// The expectations state what happens at cda1976. FAILS means the kit or a browser has changed.
// "patched" serves a copy of dist/insufferable.css with a word added to the card's selector; dist/ is not touched.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const kit = readFileSync(new URL('../../../dist/insufferable.css', import.meta.url), 'utf8')
const FROM = 'section, article, aside, div).card'
if (kit.split(FROM).length !== 5) throw new Error('the card selector no longer stands four times')
const patched = (word) => kit.replaceAll(FROM, `section, article, aside, div, ${word}).card`)

// The stylesheet the next page will get.
let css = kit
const serve = async (page) => page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: css }))

// Chromium's own accessibility tree, not Playwright's reading of the DOM.
async function tree(page) {
  const cdp = await page.context().newCDPSession(page)
  const { nodes } = await cdp.send('Accessibility.getFullAXTree')
  await cdp.detach()
  return nodes.filter((n) => !n.ignored).map((n) => ({ role: n.role.value, name: n.name?.value ?? '', props: Object.fromEntries((n.properties ?? []).map((p) => [p.name, p.value.value])) }))
}
const count = (nodes, role) => nodes.filter((n) => n.role === role).length

const inside = (i, t) => `<h2 id="t${i}"><a href="#r${i}">${t}</a></h2><p>Hard raw, rose-red cooked.</p><p><small class="tag">Autumn</small></p><p><button type="button" id="s${i}" aria-labelledby="s${i} t${i}">Share</button></p>`
const three = (one) => ['Quince paste', 'Quince jelly', 'Medlar cheese'].map((t, i) => one(i, inside(i, t))).join('')
const ways = {
  'div.cards > article.card': three((i, x) => `<article class="card">${x}</article>`).replace(/^/, '<div class="cards" id="box">') + '</div>',
  'ul.cards > li > article.card': `<ul class="cards" id="box">${three((i, x) => `<li><article class="card">${x}</article></li>`)}</ul>`,
  'ul.cards > li.card': `<ul class="cards" id="box">${three((i, x) => `<li class="card">${x}</li>`)}</ul>`,
  'ul with a gap > li.card': `<ul id="box" style="display:grid; gap:1rem">${three((i, x) => `<li class="card">${x}</li>`)}</ul>`,
}
const look = (page) => page.$$eval('.card', (all) => all.map((e) => {
  const s = getComputedStyle(e), r = e.getBoundingClientRect()
  return { edge: s.borderTopStyle, top: s.borderTopLeftRadius, bottom: s.borderBottomLeftRadius, pull: s.marginTop, display: s.display, x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) }
}))
const drawn = (cards) => cards.every((c) => c.edge === 'solid')
const joins = (cards) => cards[1].pull === '-1px' && cards[1].top === '0px' && cards[0].bottom === '0px'
const list = (page) => page.$eval('#box', (b) => ({ paddingStart: getComputedStyle(b).paddingLeft, marginTop: getComputedStyle(b).marginTop, listStyle: getComputedStyle(b).listStyleType, itemDisplay: getComputedStyle(b.firstElementChild).display }))

const want = {
  'div.cards > article.card': { shipped: [true, true], patched: [true, true], lists: 0, items: 0, articles: 3 },
  'ul.cards > li > article.card': { shipped: [true, false], patched: [true, false], lists: 1, items: 3, articles: 3 },
  'ul.cards > li.card': { shipped: [false, false], patched: [true, true], lists: 1, items: 3, articles: 0 },
  'ul with a gap > li.card': { shipped: [false, false], patched: [true, false], lists: 1, items: 3, articles: 0 },
}

await probe('1. the same three recipes, four ways', async ({ page, blank, see, expect, engine }) => {
  await serve(page)
  for (const [name, html] of Object.entries(ways)) {
    for (const sheet of ['shipped', 'patched']) {
      css = sheet === 'shipped' ? kit : patched('li')
      await blank(html)
      const cards = await look(page)
      expect(`${name}, ${sheet}: [drawn, joins]`, [drawn(cards), drawn(cards) && joins(cards)], want[name][sheet])
    }
    see(`${name}: what the list brings`, await list(page))
    if (engine === 'chromium') {
      const nodes = await tree(page)
      expect(`${name}: [lists, listitems, articles] in Chromium's tree`, ['list', 'listitem', 'article'].map((r) => count(nodes, r)), [want[name].lists, want[name].items, want[name].articles])
    }
    // Bullets and indent taken off by hand: is the list still a list in Chromium?
    await page.addStyleTag({ content: 'ul { list-style: none; margin: 0; padding: 0 }' })
    if (engine === 'chromium') expect(`${name}, list-style none: listitems`, count(await tree(page), 'listitem'), want[name].items)
    // A grid of three, then a narrow pane.
    await page.addStyleTag({ content: '#box { display: grid; grid-template-columns: repeat(3, 1fr) }' })
    const grid = await look(page)
    see(`${name}, grid of three`, grid.map((c) => `${c.x},${c.y} ${c.w}x${c.h} pull ${c.pull} corners ${c.top}/${c.bottom}`))
    await page.addStyleTag({ content: '#box { grid-template-columns: none; inline-size: 200px }' })
    see(`${name}, 200px pane`, { widths: (await look(page)).map((c) => c.w), overflow: await page.$eval('#box', (b) => b.scrollWidth - b.clientWidth) })
  }
  // The other route: keep li > article.card, and join through the li. Not the one word.
  css = kit
  await blank(`<style>.cards > li + li > .card { margin-block-start: -1px; border-start-start-radius: 0; border-start-end-radius: 0 } .cards > li:has(+ li) > .card { border-end-start-radius: 0; border-end-end-radius: 0 }</style>${ways['ul.cards > li > article.card']}`)
  expect('two more rules of one\'s own join li > article.card', joins(await look(page)), true)
  // A heading after a list of cards: the card's own rule cannot reach it.
  for (const name of ['div.cards > article.card', 'ul.cards > li > article.card']) {
    await blank(`${ways[name]}<h2 id="after">Below</h2>`)
    see(`${name}, gap before a following heading`, await page.evaluate(() => Math.round(after.getBoundingClientRect().top - box.getBoundingClientRect().bottom)))
  }
})

await probe('1b. li.card where an li already has a job', async ({ page, blank, see, expect }) => {
  await serve(page)
  const style = () => page.$eval('#x', (e) => { const s = getComputedStyle(e); return [s.display, s.borderTopStyle, s.borderTopLeftRadius, s.paddingTop, s.backgroundColor, s.rowGap].join(' | ') })
  const places = {
    'in .chips': '<ul class="chips"><li class="card" id="x">one <button type="button">x</button></li></ul>',
    'in a tree': '<insufferable-tree><ul role="tree"><li class="card" id="x" role="treeitem"><span>one</span></li></ul></insufferable-tree>',
    'in a plain list in a menu (not the menu\'s markup)': '<insufferable-menu id="m"><ul><li class="card" id="x">one</li></ul></insufferable-menu>',
    'in pagination': '<ol class="pagination"><li class="card" id="x"><a href="#">1</a></li></ol>',
  }
  for (const [name, html] of Object.entries(places)) {
    css = kit; await blank(html); const before = await style()
    css = patched('li'); await blank(html); const after = await style()
    see(`${name}: shipped`, before); see(`${name}: patched`, after)
    expect(`${name}: the word changes it`, before !== after, true)
  }
})

// practical-pig's shape (app/pick.html, spec()): summary, then several paragraphs, with its own .dec rules.
const dec = `<style>details.dec{margin-block-end:var(--ins-space-2);overflow-wrap:anywhere} details.dec>summary{cursor:pointer}</style>
  <details class="card dec" id="d" open><summary><small class="status">fail</small> <b>Walls have a fire rating</b></summary><p id="a">Every wall.</p><p id="b">Instructions: set the property.</p><p>Three fail.</p></details>`
await probe('1c. details.card, shipped and patched', async ({ page, blank, see, expect }) => {
  await serve(page)
  const read = () => page.evaluate(() => ({ edge: getComputedStyle(d).borderTopStyle, betweenParagraphs: Math.round(b.getBoundingClientRect().top - a.getBoundingClientRect().bottom), height: Math.round(d.getBoundingClientRect().height) }))
  css = kit; await blank(dec); const before = await read()
  css = patched('details'); await blank(dec); const after = await read()
  see('shipped', before); see('patched', after)
  expect('shipped: the disclosure already gives it an edge, and paragraphs stand apart', [before.edge, before.betweenParagraphs > 0], ['solid', true])
  expect('patched: the paragraphs touch', [after.edge, after.betweenParagraphs], ['solid', 0])
  await page.click('summary'); expect('patched: a press on the summary closes it', await page.evaluate(() => d.open), false)
})

const twelve = (one) => Array.from({ length: 12 }, (_, i) => one(i, `<h2 id="h${i}">Recipe ${i}</h2><p>A line.</p>`)).join('')
const kinds = {
  'section.card named': [twelve((i, x) => `<section class="card" aria-labelledby="h${i}">${x}</section>`), { region: 12, article: 0, listitem: 0 }],
  'section.card unnamed': [twelve((i, x) => `<section class="card">${x}</section>`), { region: 0, article: 0, listitem: 0 }],
  'article.card named': [twelve((i, x) => `<article class="card" aria-labelledby="h${i}">${x}</article>`), { region: 0, article: 12, listitem: 0 }],
  'div.card': [twelve((i, x) => `<div class="card">${x}</div>`), { region: 0, article: 0, listitem: 0 }],
  'ul > li.card': [`<ul>${twelve((i, x) => `<li class="card">${x}</li>`)}</ul>`, { region: 0, article: 0, listitem: 12 }],
}
await probe('2. twelve cards in Chromium\'s tree', async ({ page, blank, see, expect }) => {
  for (const [name, [html, n]] of Object.entries(kinds)) {
    await blank(html)
    const nodes = await tree(page)
    expect(name, Object.fromEntries(Object.keys(n).map((r) => [r, count(nodes, r)])), n)
    see(`${name}: names`, [...new Set(nodes.filter((x) => ['region', 'article', 'listitem'].includes(x.role)).map((x) => x.name))].slice(0, 3))
  }
}, { engines: ['chromium'] })

await probe('2b. every heading level in a card', async ({ page, blank, see, expect }) => {
  await blank([1, 2, 3, 4, 5, 6].map((n) => `<article class="card"><h${n}>Level ${n}</h${n}><p>A line.</p></article><h${n} class="after">After</h${n}>`).join(''))
  const got = await page.$$eval('.card > :first-child', (all) => all.map((h) => { const s = getComputedStyle(h); return { size: s.fontSize, color: s.color, margin: s.marginTop, gap: Math.round(h.nextElementSibling.getBoundingClientRect().top - h.getBoundingClientRect().bottom) } }))
  see('h1 to h6 in a card', got)
  expect('no margin inside, one gap, at every level', got.map((g) => [g.margin, g.gap]), Array(6).fill(['0px', got[0].gap]))
  expect('a heading after a card keeps its gap at every level', await page.$$eval('.after', (all) => all.map((h) => getComputedStyle(h).marginTop)), Array(6).fill(await page.$eval('.after', (h) => getComputedStyle(h).marginTop)))
  await blank('<div style="inline-size:200px"><article class="card" id="c"><h1>Quittenbrotzubereitung</h1></article></div>')
  see('a long word in an h1, 200px: overflow', await page.$eval('#c', (c) => c.scrollWidth - c.clientWidth))
  await blank('<div id="c" style="inline-size:200px"><h1>Quittenbrotzubereitung</h1></div>')
  see('the same with no card', await page.$eval('#c', (c) => c.scrollWidth - c.clientWidth))
})

// The candidate example for card.md.
const item = (id, title, line) => `<li><article class="card">
  <h2 id="${id}"><a href="#${id}">${title}</a></h2>
  <p>${line}</p>
  <p><button type="button" id="share-${id}" aria-labelledby="share-${id} ${id}">Share</button></p>
</article></li>`
const example = `<ul>${item('paste', 'Quince paste', 'Set hard, cut in squares.')}${item('jelly', 'Quince jelly', 'Clear and rose-red.')}</ul>`
await probe('3. the title is the link, Share is beside it', async ({ page, blank, expect, engine }) => {
  await blank(`<form action="/sent">${example}</form>`)
  if (engine === 'chromium') {
    const nodes = await tree(page)
    const names = (role) => nodes.filter((n) => n.role === role).map((n) => n.name)
    expect('button names', names('button'), ['Share Quince paste', 'Share Quince jelly'])
    expect('link names', names('link'), ['Quince paste', 'Quince jelly'])
  }
  await page.click('#share-paste'); await page.waitForTimeout(200)
  expect('type="button": the form stays', new URL(page.url()).pathname, '/blank.html')
  // the other way out: without the type, the same press submits
  await blank(`<form action="/sent">${example.replaceAll(' type="button"', '')}</form>`)
  await page.click('#share-paste'); await page.waitForTimeout(200)
  expect('without it: the form is sent', new URL(page.url()).pathname, '/sent')
  await page.goto(page.url().replace(/sent.*/, 'dev/card.html'))
  expect('dev/card.html: buttons in a card\'s rows with no type', await page.$$eval('.card p.row button:not([type])', (all) => all.map((b) => b.textContent)), ['Open', 'Share'])
})
