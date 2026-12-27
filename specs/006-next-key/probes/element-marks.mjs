// marks: the plans for divider, count and avatar, tried on the built sheet with their rules changed in place.
// Run: node specs/006-next-key/probes/element-marks.mjs
// Once the plans are built and `pnpm build` has run, add --built: it then holds dist/ itself to them.
// The shipped files are not touched: dist/insufferable.css is read, altered in memory, and written into a blank page.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const today = readFileSync(new URL('../../../dist/insufferable.css', import.meta.url), 'utf8')
const swap = (css, from, to) => { if (!from.test(css)) throw new Error(`the built sheet has no ${from}`); return css.replace(from, to) }
const built = process.argv.includes('--built')
let planned = built ? today : swap(today, /\n  hr \{\n/, '\n  hr {\n    margin-inline: 0;\n    align-self: stretch;\n    justify-self: stretch;\n')
if (!built) planned = swap(planned, /\n  hr \+ hr \{[^}]*\}/, '\n  hr:not([hidden]) + hr { display: none; }')
if (!built) planned = swap(planned, /\n  :is\(button, summary, label, legend, insufferable-tree li > span\) > data \{\n/,
  '\n  :is(button, summary, label, legend, insufferable-tree li > span) > data,\n  header > :is(h1, h2, h3, h4, h5, h6) > data {\n    unicode-bidi: isolate;\n')
const sheets = built ? { planned } : { today, planned }
const width = 400

await probe('divider', async ({ page, blank, see, expect, engine }) => {
  const box = (style, inner) => `<div style="inline-size:${width}px;${style}">${inner}</div>`
  const two = '<p>A</p><hr><p>B</p>'
  const places = {
    block: ['', width, width], grid: ['display:grid', 0, width], 'grid, items at the start': ['display:grid;justify-items:start', 0, width],
    'grid, items centred': ['display:grid;justify-items:center', 0, width], 'grid of two columns': ['display:grid;grid-template-columns:1fr 1fr', 0, width / 2],
    column: ['display:flex;flex-direction:column', 0, width], 'column, items at the start': ['display:flex;flex-direction:column;align-items:start', 0, width],
    'column, items centred': ['display:flex;flex-direction:column;align-items:center', 0, width],
  }
  const upright = '<style>insufferable-toolbar.bubble>hr{align-self:stretch;margin:var(--ins-space-1);border:0;border-inline-start:var(--ins-border-1) solid var(--ins-color-line)}</style><insufferable-toolbar class="bubble"><button>A</button><hr><button>B</button></insufferable-toolbar>'
  const pairs = { one: '<hr>', 'two together': '<hr><hr>', 'three together': '<hr><hr><hr>', 'the first hidden': '<hr hidden><hr>', 'a hidden part between': '<hr><div hidden>x</div><hr>', 'the part and its line hidden': '<div hidden>x</div><hr hidden><hr>' }
  for (const [name, css] of Object.entries(sheets)) {
    const after = name === 'planned'
    const show = (html) => blank(`<style>${css}</style>${html}`, { css: false })
    const size = () => page.$eval('hr', (h) => { const r = h.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)] })
    for (const [place, [style, was, will]] of Object.entries(places)) {
      await show(box(style, two))
      expect(`${name}, ${place}: length`, (await size())[0], after ? will : was)
    }
    await show(upright)
    expect(`${name}, the app's upright line in a toolbar`, await size(), [1, 24])
    await show(`<style>hr{inline-size:50%}</style>${box('', two)}`)
    expect(`${name}, a short line the app made: its start`, await page.$eval('hr', (h) => Math.round(h.getBoundingClientRect().left - h.parentElement.getBoundingClientRect().left)), after ? 0 : width / 4)
    // lines drawn, and the room from A to B, where one line is the measure
    const seen = {}
    for (const [style, where] of [['', 'block'], ['display:grid;gap:10px', 'grid with a gap']]) for (const [pair, inner] of Object.entries(pairs)) {
      await show(`<style>hr{inline-size:100%}</style>${box(style, `<p id="a">A</p>${inner}<p id="b">B</p>`)}`)
      seen[`${where}, ${pair}`] = await page.evaluate(() => [
        [...document.querySelectorAll('hr')].filter((h) => h.getBoundingClientRect().width && parseFloat(getComputedStyle(h).borderTopWidth)).length,
        Math.round(document.querySelector('#b').getBoundingClientRect().top - document.querySelector('#a').getBoundingClientRect().bottom)])
    }
    see(`${name}, lines and room`, seen)
    for (const where of ['block', 'grid with a gap']) {
      const same = (pair) => JSON.stringify(seen[`${where}, ${pair}`]) === JSON.stringify(seen[`${where}, one`])
      for (const pair of ['two together', 'three together', 'the first hidden', 'the part and its line hidden']) expect(`${name}, ${where}, ${pair}: the same as one`, same(pair), after)
      expect(`${name}, ${where}, a hidden part between: still two lines`, seen[`${where}, a hidden part between`][0], 2)
    }
    // the price: the auto margins also pushed what followed to the far end of a row
    for (const [where, open, close] of [['a flex row', `<div style="display:flex;inline-size:${width}px">`, '</div>'], ['a toolbar', `<insufferable-toolbar style="display:flex;inline-size:${width}px">`, '</insufferable-toolbar>']]) {
      const gap = async (style) => { await show(`${open}<button id="a">A</button><hr><button id="b" style="${style}">B</button>${close}`); return page.evaluate(() => Math.round(document.querySelector('#b').getBoundingClientRect().left - document.querySelector('#a').getBoundingClientRect().right)) }
      expect(`${name}, ${where}: a bare hr pushes the next button to the far end`, await gap('') > width / 2, !after)
      expect(`${name}, ${where}: the button's own auto margin does`, await gap('margin-inline-start:auto') > width / 2, true)
    }
    const menu = async (inner) => { await show(`<insufferable-menu popover><button id="a">One</button>${inner}<button id="b">Two</button></insufferable-menu>`); return page.evaluate(() => { document.querySelector('insufferable-menu').showPopover(); const h = document.querySelector('hr').getBoundingClientRect(), m = document.querySelector('#a').getBoundingClientRect(); return [Math.round(document.querySelector('#b').getBoundingClientRect().top - m.bottom), Math.round(h.width) === Math.round(m.width)] }) }
    expect(`${name}, menu: room at one line, and it is whole`, await menu('<hr>'), [11, true])
    expect(`${name}, menu: room at two`, (await menu('<hr><hr>'))[0], after ? 11 : 21)
    if (engine === 'chromium') {
      await show('<p>A</p><hr><hr><p>B</p>')
      const { nodes } = await (await page.context().newCDPSession(page)).send('Accessibility.getFullAXTree')
      expect(`${name}, Chromium's tree: separators for a pair`, nodes.filter((n) => !n.ignored && /splitter|separator/i.test(n.role?.value)).length, after ? 1 : 2)
    }
  }
})

await probe('count', async ({ page, blank, expect, see }) => {
  const hosts = (n) => `<insufferable-tabs><button aria-selected="true">${n} <data value="37">37</data></button></insufferable-tabs><insufferable-tabs class="pill"><button>${n} <data value="37">37</data></button></insufferable-tabs>
    <fieldset><legend>${n} <data value="37">37</data></legend></fieldset><aside class="pane"><header><h2>${n} <data value="37">37</data></h2></header></aside>
    <button>${n} <data value="37">37</data></button><p>${n} <data value="37">37</data></p>`
  // the side of the page the count stands on, and whether the name reads as it does alone
  const sides = () => page.$$eval('data', (all) => all.map((d) => { const r = document.createRange(); r.selectNodeContents(d.previousSibling.nodeType === 3 ? d.previousSibling : d.previousElementSibling); return d.getBoundingClientRect().left > r.getBoundingClientRect().left ? 'right' : 'left' }))
  for (const [name, css] of Object.entries(sheets)) for (const [dir, word, want] of [['ltr', 'سفرجل', 'right'], ['rtl', 'Champion', 'left'], ['ltr', 'Champion', 'right'], ['rtl', 'سفرجل', 'left']]) {
    await blank(`<style>${css}</style><script>document.documentElement.dir='${dir}'</script>${hosts(word)}`, { css: false })
    const foreign = (word === 'Champion') === (dir === 'rtl'), other = want === 'right' ? 'left' : 'right'
    const got = await sides()
    expect(`${name}, ${dir}, ${word}: tab, pill, legend, pane heading, button`, got.slice(0, 5), foreign && name === 'today' ? [other, other, other, other, want] : [want, want, want, want, want])
    expect(`${name}, ${dir}, ${word}: running text is left alone`, got[5], foreign ? other : want)
    if (dir === 'ltr' && word === 'Champion') {
      const look = await page.$$eval('data', (all) => all.map((d) => { const s = getComputedStyle(d); return `${s.fontWeight} ${s.fontVariantNumeric}` }))
      see(`${name}, weight and figures: tab, pill, legend, pane heading, button, text`, look)
      expect(`${name}, the pane heading's count is drawn as the tab's`, look[3] === look[0], name === 'planned')
      expect(`${name}, the count in text is not`, look[5] === look[0], false)
    }
  }
})

await probe('count: a foreign name that ends in a full stop', async ({ page, blank, expect }) => {
  const at = (n) => `<insufferable-tabs><button class="t">${n}</button></insufferable-tabs><fieldset><legend class="t">${n}</legend></fieldset><header><h2 class="t">${n}</h2></header><button class="t">${n}</button>`
  // is the stop drawn at the end of the name, in the name's own direction, and the count after the name, in the page's?
  const read = (dir) => page.$$eval('.t', (all, dir) => all.map((e) => {
    const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), t = w.nextNode(), end = t.textContent.trimEnd().length
    const box = (from, to) => { const r = document.createRange(); r.setStart(t, from); r.setEnd(t, to); return r.getBoundingClientRect() }
    const stop = box(end - 1, end).left > box(end - 2, end - 1).left === /[a-z]/i.test(t.textContent)
    const d = e.querySelector('data'), count = !d || (d.getBoundingClientRect().left > box(0, end).left) === (dir === 'ltr')
    return `${stop ? 'stop right' : 'stop wrong'}, ${count ? 'count right' : 'count wrong'}`
  }), dir)
  const number = ' <data value="37">37</data>', every = (s) => Array(4).fill(s)
  for (const [name, css] of Object.entries(sheets)) for (const [dir, word] of [['rtl', 'Crate no.'], ['ltr', 'سفرجل.']]) {
    const show = async (n) => { await blank(`<style>${css}</style><div dir="${dir}">${at(n)}</div>`, { css: false }); return read(dir) }
    expect(`${name}, ${dir}, no count: tab, legend, heading, button`, await show(word), every('stop wrong, count right'))
    expect(`${name}, ${dir}, with a count`, await show(word + number), name === 'today' ? [...every('stop right, count wrong').slice(1), 'stop wrong, count right'] : every('stop wrong, count right'))
    if (name === 'planned') expect(`${name}, ${dir}, with a count, the name in a bdi`, await show(`<bdi>${word}</bdi>${number}`), every('stop right, count right'))
  }
})

await probe('avatar', async ({ page, blank, expect, see }) => {
  const img = (label, text) => `<span class="avatar" role="img" aria-label="${label}">${text}</span>`
  const mute = '<span class="avatar" aria-hidden="true">PE</span>'
  await blank(`<ul class="avatars" aria-label="Editors: Paola Esempio, Giulio Rossi and 2 more" id="was"><li>${img('Paola Esempio', 'PE')}</li><li>${img('Giulio Rossi', 'GR')}</li><li><span class="avatar" aria-hidden="true">+2</span></li></ul>
    <ul class="avatars" aria-label="Editors" id="will"><li>${img('Paola Esempio', 'PE')}</li><li>${img('Giulio Rossi', 'GR')}</li><li>${img('Anna Verdi and Marta Bianchi', '+2')}</li></ul>
    <button id="twice">${img('Paola Esempio', 'PE')} Paola Esempio</button><button id="once">${mute} Paola Esempio</button><ul id="item"><li>${mute} Paola Esempio</li></ul>`)
  const { nodes } = await (await page.context().newCDPSession(page)).send('Accessibility.getFullAXTree')
  const by = new Map(nodes.map((n) => [n.nodeId, n]))
  const leaves = (n) => (n.childIds ?? []).flatMap((id) => { const c = by.get(id); const deep = leaves(c); return !c.ignored && c.name?.value && /image|img|StaticText/i.test(c.role.value) ? [c.name.value.trim()] : deep }).filter(Boolean)
  const lists = nodes.filter((n) => !n.ignored && n.role?.value === 'list').map((n) => [n.name?.value ?? '', ...leaves(n)])
  see('lists', lists)
  expect('the group, as shipped', lists[0], ['Editors: Paola Esempio, Giulio Rossi and 2 more', 'Paola Esempio', 'Giulio Rossi'])
  expect('the group, as planned', lists[1], ['Editors', 'Paola Esempio', 'Giulio Rossi', 'Anna Verdi and Marta Bianchi'])
  expect('beside its name in a list', lists[2].filter((t) => t !== '•'), ['', 'Paola Esempio'])
  expect('buttons', nodes.filter((n) => n.role?.value === 'button').map((n) => n.name.value), ['Paola Esempio Paola Esempio', 'Paola Esempio'])
}, { engines: ['chromium'] })
