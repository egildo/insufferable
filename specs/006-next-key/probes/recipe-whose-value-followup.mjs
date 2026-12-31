// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// Follow-up to recipe-whose-value-held.mjs: an empty mark on a read row, pointer selection in a disabled field, keyboard scroll of a read-only textarea, a checked box held by a hidden copy.
import { probe } from './browser.mjs'

await probe('whose value: follow-up', async ({ page, blank, see, expect }) => {
  const row = (value, lead = '<span></span>') => `<div class="property">${lead}<label>Name</label>${value}<button type="button">r</button></div>`
  await blank(`<fieldset class="properties">${row('<input value="1"><select><option>mm</option></select>', '<input type="checkbox">')}${row('<input id="in" value="REI 60">')}${row('<output id="out">REI 60</output>')}</fieldset>`)
  const at = await page.$$eval('div.property', (rows) => rows.map((r) => [...r.children].slice(1, 3).map((e) => { const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.width)] })))
  see('x,width of name and value: with unit, input without, output without', at)
  expect('with an empty first cell the names line up', [at[1][0][0], at[2][0][0]], [at[0][0][0], at[0][0][0]])
  expect('an output takes the unit column as an input does', at[2][1][1] === at[1][1][1], false)

  for (const state of ['readonly', 'disabled']) {
    await blank(`<p>Before</p><input id="v" value="REI-60" ${state}>`)
    const b = await page.locator('#v').boundingBox()
    const sel = () => page.evaluate(() => [String(getSelection()), v.selectionStart, v.selectionEnd])
    await page.mouse.click(b.x + 20, b.y + b.height / 2, { clickCount: 3 })
    see(`${state}: triple click [document selection, start, end]`, await sel())
    await page.evaluate(() => { getSelection().removeAllRanges(); v.setSelectionRange(0, 0) })
    await page.mouse.move(b.x + 2, b.y + b.height / 2); await page.mouse.down(); await page.mouse.move(b.x + b.width - 2, b.y + b.height / 2, { steps: 8 }); await page.mouse.up()
    see(`${state}: drag`, await sel())
  }

  await blank(`<textarea id="t" readonly rows="6">${Array.from({ length: 40 }, (_, i) => `Line ${i + 1}`).join('\n')}</textarea>`)
  for (const key of ['ArrowDown', 'PageDown', 'End', 'ControlOrMeta+ArrowDown', 'Space']) {
    await page.evaluate(() => { t.blur(); t.scrollTop = 0; t.focus(); t.setSelectionRange(0, 0) })
    for (let i = 0; i < (key === 'ArrowDown' ? 20 : 1); i++) await page.keyboard.press(key)
    await page.waitForTimeout(400)
    see(`textarea readonly, focused, ${key}: scrollTop`, await page.evaluate(() => Math.round(t.scrollTop)))
  }

  await blank('<form><input id="c" name="c" type="checkbox" checked><input type="hidden" name="c" value="on"></form>')
  await page.evaluate(() => { c.disabled = true })
  expect('checked box disabled, hidden copy sends it', await page.evaluate(() => new FormData(document.forms[0]).getAll('c')), ['on'])
  await page.evaluate(() => { document.forms[0].reset(); c.disabled = false })
  see('released without removing the copy, sent twice', await page.evaluate(() => new FormData(document.forms[0]).getAll('c')))
})

await probe('whose value: where the thumb of a pinned range sits', async ({ page, blank, see, expect }) => {
  await blank('<input id="r" type="range" min="0" max="10" value="8" style="width:200px">')
  const before = await page.locator('#r').screenshot()
  await page.evaluate(() => { r.min = r.max = r.value })
  expect('the value is kept', await page.evaluate(() => r.value), '8')
  expect('the drawing changes', !before.equals(await page.locator('#r').screenshot()), true)
  if (process.env.SHOTS) { await page.locator('#r').screenshot({ path: `${process.env.SHOTS}/range-${page.context().browser().browserType().name()}.png` }) }
})
