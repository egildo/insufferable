// The dialog's sample in a narrow window with large text: does the title keep a line that holds a word, does the dialog
// scroll sideways, and is the focused field in sight? The text is enlarged in two ways, since they differ: `html` in CSS
// does not move the rem of a media query, and the browser's own setting does (Chromium only, by its protocol).
// MEND=<file.css> lays a sheet over the page, to try a mend before it is written.
import { probe } from './browser.mjs'
import { existsSync, readFileSync } from 'node:fs'
const sample = readFileSync(new URL('../../../src/components/dialog.md', import.meta.url), 'utf8').match(/```html\n(.*?)```/s)[1]
const over = process.env.MEND && existsSync(process.env.MEND) ? `<style>${readFileSync(process.env.MEND, 'utf8')}</style>` : ''
const measure = () => {
  const dialog = document.querySelector('dialog'), title = dialog.querySelector('h2'), field = document.activeElement, close = dialog.querySelector('header button')
  const box = (node) => node.getBoundingClientRect(), at = box(field)
  const hit = document.elementFromPoint(at.left + at.width / 2, at.top + at.height / 2)
  const longest = Math.max(...title.textContent.split(/\s+/).map((word) => { const c = document.createElement('canvas').getContext('2d'); c.font = getComputedStyle(title).font; return c.measureText(word).width }))
  return { title: Math.round(box(title).width), high: Math.round(box(title).height), longest: Math.round(longest), sideways: dialog.scrollWidth - dialog.clientWidth, focused: field.localName, hit: hit?.localName ?? null, seen: !!hit && field.contains(hit), beside: Math.abs(box(close).top + box(close).height / 2 - box(title).top - box(title).height / 2) < 2, atEnd: Math.round(box(dialog).right - box(close).right), padding: getComputedStyle(dialog).paddingInlineStart }
}
const SIZES = [[320, 568], [320, 1100], [390, 844], [521, 800], [1280, 800]]
const run = async ({ page, see, expect, blank }, way, sizes) => {
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h })
    await blank('<meta name="viewport" content="width=device-width,initial-scale=1">' + over + sample)
    if (way === 'css') await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
    await page.click('button'); await page.waitForTimeout(250)
    const m = await page.evaluate(measure)
    see(`${way} ${w}x${h}`, m)
    // 320 px with `html` at 200% is an app's own doing, which no media query sees: measured, and owed nothing.
    if (way === 'css' && w === 320) continue
    expect(`${way} ${w}x${h}: the title's line holds its longest word`, m.title + 1 >= m.longest, true)
    expect(`${way} ${w}x${h}: no sideways scroll`, m.sideways, 0)
    expect(`${way} ${w}x${h}: the focused field is in sight`, m.seen, true)
    if (way === 'plain') expect(`${way} ${w}x${h}: the button is beside the title`, m.beside, true)
  }
}
if (!process.env.ONLY || process.env.ONLY === 'css') await probe('dialog, plain text and html at 200%', async (kit) => { await run(kit, 'plain', SIZES); await run(kit, 'css', SIZES) })
if (!process.env.ONLY || process.env.ONLY === 'setting') await probe('dialog, the browser\'s own text at 200%', async (kit) => {
  const cdp = await kit.page.context().newCDPSession(kit.page)
  await cdp.send('Page.enable')
  await cdp.send('Page.setFontSizes', { fontSizes: { standard: 32, fixed: 26 } })
  await run(kit, 'setting', SIZES)
}, { engines: ['chromium'] })
