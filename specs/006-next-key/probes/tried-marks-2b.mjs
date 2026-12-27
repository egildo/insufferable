// What tried-marks-2.mjs turned up, looked at closely: a name's final stop, the tree row with its script, the checked row.
//   node specs/006-next-key/probes/tried-marks-2b.mjs
// The first probe expects the plan's sentence about the full stop to hold, and it does not. This one states what happens.
import { readFileSync } from 'node:fs'
import { contrast } from '../../../dist/color.js'
import { probe } from './browser.mjs'

const today = readFileSync(new URL('../../../dist/insufferable.css', import.meta.url), 'utf8')
const planned = today.replace(/\n  :is\(button, summary, label, legend, insufferable-tree li > span\) > data \{\n/, '\n  :is(button, summary, label, legend, insufferable-tree li > span) > data,\n  header > :is(h1, h2, h3, h4, h5, h6) > data {\n    unicode-bidi: isolate;\n')
if (planned === today) throw new Error('the built sheet no longer has the count rule of cda1976')

await probe('a name that ends in a stop, with and without a count', async ({ page, blank, expect }) => {
  const num = ' <data value="37">37</data>'
  const hosts = (name, c) => `<insufferable-tabs><button id="tab">${name}${c}</button></insufferable-tabs><fieldset><legend id="legend">${name}${c}</legend></fieldset><header><h2 id="heading">${name}${c}</h2></header><button id="button">${name}${c}</button>`
  // is the stop drawn where the name's own direction ends it?
  const stops = () => page.$$eval('#tab, #legend, #heading, #button', (all) => Object.fromEntries(all.map((e) => {
    const t = [...e.childNodes].find((x) => x.nodeType === 3), s = t.textContent.trimEnd().length
    const x = (i) => { const r = document.createRange(); r.setStart(t, i); r.setEnd(t, i + 1); return r.getBoundingClientRect().left }
    const latin = /[a-z]/i.test(t.textContent)
    return [e.id, (latin ? x(s - 1) > x(s - 2) : x(s - 1) < x(s - 2)) ? 'right' : 'WRONG']
  })))
  for (const [dir, name] of [['rtl', 'Crate no.'], ['ltr', 'سفرجل.']]) {
    const got = {}
    for (const [k, css, c] of [['no count', today, ''], ['count, today', today, num], ['count, planned', planned, num]]) {
      await blank(`<style>${css}</style><div dir="${dir}">${hosts(name, c)}</div>`, { css: false })
      got[k] = await stops()
    }
    expect(`${dir} "${name}", no count`, got['no count'], { tab: 'WRONG', legend: 'WRONG', heading: 'WRONG', button: 'WRONG' })
    expect(`${dir} "${name}", count, today`, got['count, today'], { tab: 'right', legend: 'right', heading: 'right', button: 'WRONG' })
    expect(`${dir} "${name}", count, planned`, got['count, planned'], { tab: 'WRONG', legend: 'WRONG', heading: 'WRONG', button: 'WRONG' })
  }
})

await probe('the tree row, with its script', async ({ page, base, see }) => {
  for (const [k, css] of Object.entries({ today, planned })) {
    await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: css }))
    await page.goto(`${base}/dev/count.html`, { waitUntil: 'networkidle' })
    see(k, await page.evaluate(() => [['rtl', 'Quinces'], ['ltr', 'سفرجل']].flatMap(([dir, word]) => [false, true].map((own) => {
      const tree = document.createElement('insufferable-tree'); tree.dir = dir; tree.setAttribute('aria-label', 'x')
      tree.innerHTML = `<ul><li><span>${own ? `<span>${word}</span>` : word} <data value="37">37</data></span></li></ul>`
      document.body.prepend(tree)
      const d = tree.querySelector('data'), r = document.createRange(); r.selectNodeContents(own ? d.previousElementSibling : d.previousSibling)
      const after = dir === 'ltr' ? d.getBoundingClientRect().left >= r.getBoundingClientRect().right - 1 : d.getBoundingClientRect().right <= r.getBoundingClientRect().left + 1
      const out = `${dir} ${word}${own ? ', name in a span' : ''}: ${after ? 'after' : 'before'} (row is ${getComputedStyle(d.parentElement).display})`
      tree.remove(); return out
    }))))
    await page.unrouteAll()
  }
})

await probe('pages: what moves', async ({ page, base, see }) => {
  for (const at of ['shell', 'studio', 'log']) {
    const got = []
    for (const css of [today, planned]) {
      await page.unrouteAll()
      await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: css }))
      await page.goto(`${base}/dev/${at}.html`, { waitUntil: 'networkidle' })
      got.push(await page.$$eval('header > :is(h1,h2,h3) > data', (all) => all.map((d) => `${d.closest('h1,h2,h3').textContent.trim()} ${getComputedStyle(d).fontWeight} ${getComputedStyle(d).fontVariantNumeric} ${Math.round(d.getBoundingClientRect().width)}px`)))
    }
    see(at, { today: got[0], planned: got[1] })
  }
}, { engines: ['chromium'] })

await probe('tag: the checked row and a held default button', async ({ page, blank, see }) => {
  const t = '<small class="tag">String</small>'
  for (const scheme of ['light', 'dark']) {
    await blank(`<style>html{color-scheme:${scheme}}</style><insufferable-table><table><tbody><tr><td><input type="checkbox" checked></td><td id="cell">x ${t}</td></tr></tbody></table></insufferable-table><button id="held">held ${t}</button>`)
    const b = await page.locator('#held').boundingBox()
    await page.mouse.move(b.x + 5, b.y + 5); await page.mouse.down(); await page.waitForTimeout(600)
    const colours = await page.evaluate(() => ['cell', 'held'].map((id) => {
      const tag = document.querySelector(`#${id} small`), c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), chain = []
      for (let e = tag; e; e = e.parentElement) chain.unshift(getComputedStyle(e).backgroundColor)
      const hex = (list) => { c.fillStyle = getComputedStyle(document.documentElement).colorScheme === 'dark' ? '#000' : '#fff'; c.fillRect(0, 0, 1, 1); for (const k of list) { c.fillStyle = k; c.fillRect(0, 0, 1, 1) } return '#' + [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('') }
      return [id, hex([getComputedStyle(tag).color]), hex(chain)]
    }))
    await page.mouse.up()
    see(`${scheme}`, Object.fromEntries(colours.map(([id, fg, bg]) => [id, `${bg} ${contrast(fg, bg).toFixed(2)}`])))
  }
})
