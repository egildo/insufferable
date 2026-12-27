// The popover's `overflow-wrap: anywhere` splits words in a table. Two other ways to the same repair, on the patched sheet.
//   node tried-overlays-3.mjs
import { probe } from './browser.mjs'
import { copy, serve, wait } from './tried-overlays-1-lib.mjs'

const after = copy()
const variants = {
  'kit today': [null, ''],
  'as patched (anywhere)': [after, ''],
  'break-word': [after, ':is(div, section)[popover] { overflow-wrap: break-word }'],
  'break-word and a column of minmax(0, 1fr)': [after, ':is(div, section)[popover] { overflow-wrap: break-word; grid-template-columns: minmax(0, 1fr) }'],
}
const contents = {
  table: `<table><thead><tr><th>Ingredient</th><th>Quantity</th><th>Supplier</th><th>Delivered</th><th>Remarks</th></tr></thead><tbody><tr><td>Quinces</td><td>4 kilograms</td><td>Orchard</td><td>Wednesday</td><td>Unripe, bruised</td></tr></tbody></table>`,
  'one long word': '<h3>Grundstücksverkehrsgenehmigungszuständigkeitsübertragungsverordnung</h3>',
}
await probe('popover, ways to wrap', async ({ page, blank, see }) => {
  for (const [content, inner] of Object.entries(contents)) for (const size of [[1280, 800], [320, 600]]) for (const [name, [at, css]] of Object.entries(variants)) {
    await serve(page, at); await page.setViewportSize({ width: size[0], height: size[1] })
    await blank(`<style>@layer ins.components { ${css} }</style><button type="button" commandfor="p" command="toggle-popover">Do</button><div id="p" popover role="group" aria-label="x">${inner}</div>`)
    await page.evaluate(() => document.fonts.ready); await wait(page, 100)
    see(`${content} at ${size.join(' by ')}, ${name}`, await page.evaluate(() => {
      p.showPopover({ source: document.querySelector('[commandfor]') })
      let split = 0; const walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
      for (let n; (n = walk.nextNode());) for (const m of n.data.matchAll(/\S+/g)) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); if (new Set([...r.getClientRects()].map((b) => Math.round(b.y))).size > 1) split++ }
      return { split, width: Math.round(p.getBoundingClientRect().width), sideways: p.scrollWidth > p.clientWidth }
    }))
  }
})
