// Second round: a candidate repair for the refused opening, and what `overflow-wrap: anywhere` does to other content.
//   node tried-overlays-2.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { probe } from './browser.mjs'
import { cases, copy, focused, press, script, serve, wait } from './tried-overlays-1-lib.mjs'

const after = copy()
// The candidate: the patched menu.js, with the focus put back when somebody later refused. A timeout, not a microtask:
// after a real click a microtask runs between two listeners, before the app has spoken.
const fixed = copy()
const file = join(fixed, 'dist/components/menu.js')
const from = 'if (source instanceof HTMLElement)\n            source.focus({ preventScroll: true });'
const js = readFileSync(file, 'utf8')
const pattern = /if \(source instanceof HTMLElement\)\s+source\.focus\(\{ preventScroll: true \}\);/
if (!pattern.test(js)) throw new Error('the line to repair is not in menu.js')
writeFileSync(file, js.replace(pattern, `if (source instanceof HTMLElement) {
            const before = document.activeElement;
            source.focus({ preventScroll: true });
            setTimeout(() => event.defaultPrevented && before?.focus({ preventScroll: true }));
        }`))
console.log(`after: ${after}\nfixed: ${fixed}`)

const html = '<input id="field"><button type="button" id="o" commandfor="m" command="toggle-popover">More</button><insufferable-menu id="m" popover><button type="button">Cut</button></insufferable-menu>'
await probe('refused opening, repaired', async (t) => {
  for (const [when, at] of [['patched', after], ['repaired', fixed]]) {
    const it = cases(t, at)
    for (const how of ['script', 'click']) {
      await serve(t.page, at); await t.blank(html + script(['menu'])); await t.page.waitForFunction(() => customElements.get('insufferable-menu'))
      await t.page.evaluate(() => m.addEventListener('beforetoggle', (e) => e.preventDefault()))
      await t.page.focus('#field')
      if (how === 'click') await t.page.click('#o'); else await t.page.evaluate(() => m.showPopover({ source: o }))
      await wait(t.page)
      t.see(`${when}, refused by ${how}: focus`, await focused(t.page))
    }
  }
  const it = cases(t, fixed)
  await it('repaired, control: opening not refused, Escape', { html, names: ['menu'], is: 'o', run: async (page) => { await page.focus('#field'); await page.evaluate(() => m.showPopover({ source: o })); await wait(page); await press(page, 'Escape'); return focused(page) } })
})

// Content a popover or a menu may hold: does a word now break in the middle?
// For each word of the element, the number of lines it lies on; a word on two lines is split.
const split = (sel) => (page) => page.evaluate((sel) => {
  const p = document.querySelector(sel); p.showPopover({ source: document.querySelector('[commandfor]') })
  const out = [], walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
  for (let n; (n = walk.nextNode());) for (const m of n.data.matchAll(/\S+/g)) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); if (new Set([...r.getClientRects()].map((b) => Math.round(b.y))).size > 1) out.push(m[0]) }
  return { split: out.length, first: out.slice(0, 4), width: Math.round(p.getBoundingClientRect().width), scrollsSideways: p.scrollWidth > p.clientWidth }
}, sel)
const at = (inner) => `<button type="button" commandfor="p" command="toggle-popover">Do</button><div id="p" popover role="group" aria-label="x">${inner}</div>`
const table = `<table><thead><tr><th>Ingredient</th><th>Quantity</th><th>Supplier</th><th>Delivered</th><th>Remarks</th></tr></thead><tbody><tr><td>Quinces</td><td>4 kilograms</td><td>Orchard</td><td>Wednesday</td><td>Unripe, bruised</td></tr></tbody></table>`
await probe('words in a popover', async (t) => {
  const it = cases(t, after)
  for (const [name, inner] of [['a table of five columns', table], ['a row of three buttons', '<div style="display:flex;gap:8px"><button type="button">Cancel</button><button type="button">Save a draft</button><button type="button">Publish everywhere</button></div>']])
    for (const size of [[1000, 700], [320, 600]]) await it(`${name} at ${size.join(' by ')}`, { html: at(inner), size, run: split('#p') })
  // the calendar, the likeliest neighbour of a popover (a date picker)
  await it('a calendar at 1280 by 800', { html: at('<insufferable-calendar value="2026-12-27"></insufferable-calendar>'), names: ['calendar'], size: [1280, 800], run: split('#p') })
  await it('a calendar at 320 by 600', { html: at('<insufferable-calendar value="2026-12-27"></insufferable-calendar>'), names: ['calendar'], size: [320, 600], run: split('#p') })
})
