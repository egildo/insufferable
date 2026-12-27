// Tries the dialog's plan in elements/overlays.md on the shipped dist/, the change being a style element.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'
import { join } from 'node:path'
import { open, press, patched, root } from './tried-overlays-lib.mjs'

const copy = patched('dialog')

const fix = `
dialog > header > :is(h1,h2,h3,h4) { min-inline-size: 0; overflow-wrap: anywhere }
@media (max-height: 30rem) {
  dialog > header, dialog > footer, dialog > form > footer { position: static }
  dialog { scroll-padding-block: var(--ins-dialog-padding, var(--ins-space-5)) }
}`
const drawerLine = `@media (max-height: 30rem) { dialog.drawer { scroll-padding-block: var(--ins-drawer-padding, var(--ins-space-5)) } }`
const title = 'What to do with the quinces that fell from the old tree before they were ripe' // sixteen words
const paras = Array.from({ length: 6 }, () => '<p>Gather them, wipe off the down, and leave them on a cool shelf, apart.</p>').join('')
const fields = [1, 2, 3, 4, 5, 6].map((n) => `<label>Field ${n} <input name="f${n}"></label>`).join('')
const short = ['Keep it for later', 'Save']
const dlg = (inner, { cls = '', head = title, buttons = short } = {}) => `<dialog id="d" class="${cls}" aria-labelledby="h"><header><h2 id="h">${head}</h2><button type="button" class="plain" aria-label="Close" commandfor="d" command="close">x</button></header><form method="dialog">${inner}<footer>${buttons.map((b, i) => `<button ${i === buttons.length - 1 ? 'class="solid" value="s"' : 'type="button" class="plain"'}>${b}</button>`).join('')}</footer></form></dialog>`
const show = (page) => page.evaluate(() => { d.showModal(); d.getAnimations().forEach((a) => a.finish()) })
const seen = async (page) => { await show(page); return page.evaluate(() => {
  const whole = new Set()
  for (let s = 0; s <= d.scrollHeight; s += 4) { d.scrollTop = s; const box = d.getBoundingClientRect()
    for (const e of d.querySelectorAll('p')) { const r = e.getBoundingClientRect(); if (r.top >= box.top && r.bottom <= box.bottom && [r.top + 2, r.bottom - 2].every((y) => document.elementFromPoint(r.left + 4, y) === e)) whole.add(e) } }
  return whole.size }) }
// Tab (or Shift Tab) through the six fields; the most pixels of a focused field that are under something or outside the dialog.
const covered = async (page, back = false) => {
  await show(page)
  await page.evaluate((back) => { (back ? d.querySelector('footer button') : d.querySelector('header button')).focus() }, back)
  if (back) await page.evaluate(() => { d.scrollTop = d.scrollHeight })
  let count = 0, worst = 0
  for (let n = 1; n <= 6; n++) {
    await page.keyboard.press(back ? 'Shift+Tab' : 'Tab'); await page.waitForTimeout(60)
    const hidden = await page.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(); let px = 0; for (let y = r.top + 0.5; y < r.bottom; y++) if (document.elementFromPoint(r.left + r.width / 2, y) !== e) px++; return e.localName === 'input' ? px : -1 })
    if (hidden > 1) count++; worst = Math.max(worst, hidden)
  }
  return [count, worst]
}

await probe('dialog', async (t) => {
  const { page, expect, see } = t
  for (const [when, css] of [['before', ''], ['after', fix]]) {
    const at = (size, html) => open(t, html, { css, size })
    await at([320, 256], dlg(paras)); expect(`${when}: 320x256 paragraphs seen whole`, await seen(page), when === 'before' ? 0 : 6)
    await at([320, 256], dlg(fields)); const f = await covered(page); see(`${when}: 320x256 fields by Tab [covered, px]`, f)
    if (when === 'after') expect('after: none covered by Tab', f[0], 0)
    await at([320, 256], dlg(fields)); see(`${when}: 320x256 fields by Shift Tab [covered, px]`, await covered(page, true))
    await at([1280, 500], dlg(paras)); expect(`${when}: 1280x500 sticky (control)`, await page.evaluate(() => getComputedStyle(d.querySelector('footer')).position), 'sticky')
    await at([390, 700], dlg(paras, { head: 'Grundstücksverkehrsgenehmigungszuständigkeitsübertragungsverordnung' })); await show(page)
    expect(`${when}: long word scrolls sideways`, await page.evaluate(() => d.scrollWidth > d.clientWidth), when === 'before')
    await at([320, 640], dlg(fields, { head: 'Edit', buttons: ['Keep it for a later day', 'Send it to everyone who reads', 'Save the changes to the notebook'] }))
    see(`${when}: 320x640 three long labels [covered, px]`, await covered(page))
    // Just over the line, where the two stick again.
    for (const h of [481, 520, 568, 600, 700]) {
      await at([320, h], dlg(paras)); const n = await seen(page)
      await at([320, h], dlg(fields)); const c = await covered(page)
      const box = await page.evaluate(() => [d.querySelector('header').offsetHeight, d.querySelector('footer').offsetHeight, d.clientHeight])
      see(`${when}: 320x${h} sixteen words: paragraphs seen, fields [covered, px], [header, footer, dialog]`, [n, c, box])
    }
    // The neighbour that borrows the header and footer.
    for (const [size, extra, label] of [[[320, 256], '', 'dialog change alone'], [[320, 256], drawerLine, 'with the drawer line'], [[1000, 700], '', 'ordinary']]) {
      if (when === 'before' && extra) continue
      await open(t, dlg(fields, { cls: 'drawer', head: 'Filters' }), { css: css + (css ? extra : ''), size })
      const c = await covered(page)
      see(`${when}: drawer ${size.join('x')} ${label}: fields [covered, px], footer position, sideways`, [c, await page.evaluate(() => getComputedStyle(d.querySelector('footer')).position), await page.evaluate(() => d.scrollWidth > d.clientWidth)])
    }
  }
  // The document's example: as it is, and as the plan's patch leaves it.
  const example = (file) => /```html\n(<button[\s\S]*?)```/.exec(readFileSync(file, 'utf8'))[1]
  const examples = { before: example(join(root, 'src/components/dialog.md')), after: example(join(copy, '../src/components/dialog.md')) }
  for (const [when, html] of Object.entries(examples)) {
    await open(t, html)
    await page.click('[command=show-modal]'); await page.waitForTimeout(200)
    see(`${when}: example opens on`, await page.evaluate(() => document.activeElement.name || document.activeElement.getAttribute('aria-label') || document.activeElement.textContent))
    await page.focus('[name=title]'); await page.keyboard.type('Quince'); await press(page, 'Enter')
    expect(`${when}: Enter: open, answer, field in form`, await page.evaluate(() => [edit.open, edit.returnValue, new FormData(edit.querySelector('form')).get('title') === 'Quince']), when === 'before' ? [true, '', false] : [false, 'save', true])
  }
})
