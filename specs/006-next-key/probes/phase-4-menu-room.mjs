// A menu and a popover that fit the window but neither above nor below their button: are they in the window, with the item
// the End key reaches? In a scrolled page too, where Chromium and Safari let what is placed by an anchor past the edge.
import { probe } from './browser.mjs'
const items = (n) => Array.from({ length: n }, (_, i) => `<button type="button" commandfor="m" command="--do">Item ${i + 1}</button>`).join('')
const kinds = {
  menu: (n) => `<insufferable-menu id="m" popover>${items(n)}</insufferable-menu>`,
  popover: (n) => `<div id="m" popover>${items(n)}</div>`,
}
const cases = [
  // [name, width, height, items, how far down the window the button stands, whether the page is scrolled to it]
  ['a low window', 320, 256, 4, 111, false], ['a low window, scrolled', 320, 256, 4, 111, true],
  ['a desktop', 1000, 600, 9, 283, false], ['a desktop, scrolled', 1000, 600, 9, 283, true],
  ['a desktop, button low, scrolled', 1000, 600, 9, 480, true], ['a desktop, button high, scrolled', 1000, 600, 9, 60, true],
  ['a desktop, thirty items, scrolled', 1000, 600, 30, 200, true],
  ['a low window, nine items', 320, 256, 9, 111, false], ['a low window, nine items, scrolled', 320, 256, 9, 111, true],
  ['a phone on its side at 400%, nine items, scrolled', 320, 200, 9, 83, true],
]
await probe('a menu and a popover with no room on either side', async ({ page, blank, see, expect }) => {
  for (const [kind, html] of Object.entries(kinds)) for (const [name, width, height, n, top, scrolled] of cases) {
    await page.setViewportSize({ width, height })
    await blank(`<script type="module" src="/dist/components/menu.js"></script><style>body{margin:0}#o{margin:${scrolled ? 1600 : top}px 40px ${scrolled ? 1600 : 0}px}</style><button type="button" id="o" commandfor="m" command="toggle-popover">Actions</button>${html(n)}`)
    if (scrolled) await page.evaluate((top) => scrollTo(0, document.querySelector('#o').getBoundingClientRect().top + scrollY - top), top)
    await page.focus('#o'); await page.keyboard.press('Enter'); await page.waitForTimeout(150)
    if (kind === 'menu') await page.keyboard.press('End'); else await page.evaluate(() => document.querySelector('#m > :last-child').focus())
    await page.waitForTimeout(150)
    const got = await page.evaluate(() => { const box = (node) => { const at = node.getBoundingClientRect(); return [Math.round(at.top), Math.round(at.bottom)] }; const m = document.querySelector('#m'); return { button: box(document.querySelector('#o')), box: box(m), last: box(document.activeElement), whole: m.scrollHeight <= m.clientHeight } })
    const inside = ([from, to]) => from >= 0 && to <= height
    see(`${kind}, ${name}`, got)
    expect(`${kind}, ${name}: it is in the window, and so is its last item`, [inside(got.box), inside(got.last)], [true, true])
    // Under 20rem it may lie over its button, and then it takes what it needs of the window's height, and not a line or two.
    const clear = got.box[0] >= got.button[1] || got.box[1] <= got.button[0]
    if (height > 320) expect(`${kind}, ${name}: its button is seen`, clear, true)
    else expect(`${kind}, ${name}: beside its button, or as tall as it needs`, clear || got.whole || got.box[1] - got.box[0] === height - 10, true)
  }
  // A button nearly as tall as the window: a few lines are shown, and not a sliver. In a scrolled page they may go past the edge.
  for (const [kind, html] of Object.entries(kinds)) {
    await page.setViewportSize({ width: 390, height: 400 })
    await blank(`<script type="module" src="/dist/components/menu.js"></script><style>body{margin:0}#o{margin-block:20px;block-size:360px}</style><button type="button" id="o" commandfor="m" command="toggle-popover">Actions</button>${html(30)}`)
    await page.focus('#o'); await page.keyboard.press('Enter'); await page.waitForTimeout(150)
    expect(`${kind}, a button of 360 px in a window of 400: its height`, await page.evaluate(() => Math.round(document.querySelector('#m').getBoundingClientRect().height)), 128)
  }
  // Opened by a script, with no button: it still shows, and is no taller than the window. WebKit hangs it 3 px out at the
  // foot, as it did before there was a limit, so its place is told and not held.
  for (const [kind, html] of Object.entries(kinds)) {
    await blank(`<script type="module" src="/dist/components/menu.js"></script>${html(30)}`)
    await page.evaluate(() => document.querySelector('#m').showPopover()); await page.waitForTimeout(100)
    const got = await page.evaluate(() => { const at = document.querySelector('#m').getBoundingClientRect(); return [Math.round(at.top), Math.round(at.bottom), innerHeight] })
    see(`${kind}, opened by a script: top, bottom, window`, got)
    expect(`${kind}, opened by a script: it shows, no taller than the window`, got[0] >= 0 && got[1] - got[0] <= got[2] && got[1] - got[0] > 100, true)
  }
})
