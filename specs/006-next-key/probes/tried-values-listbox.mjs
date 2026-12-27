// The listbox plan of elements/values.md, tried as handed: the proposed rule as a style element over the shipped kit,
// then in the containers the plan does not name.
//   node tried-values-listbox.mjs
import { probe } from './browser.mjs'

const L = 'select:is([multiple], [size]:not([size=\'1\']))'
const fix = `@layer ins.components { ${L} { max-inline-size: calc(100% - 2 * var(--ins-space-3)); max-inline-size: stretch; min-inline-size: 0 } }`
const long = 'Cydonia oblonga, the common quince of the rose family, picked in October'
const list = (first, attrs = 'size="3"') => `<select ${attrs}><option selected>${first}<option>Pear<option>Fig</select>`
const shapes = {
  label: (s) => `<label>Fruit ${s}</label>`,
  bare: (s) => s,
  fieldset: (s) => `<fieldset><label>Fruit ${s}</label></fieldset>`,
  'flex row': (s) => `<div style="display:flex"><label>Fruit ${s}</label></div>`,
  'flex row, two': (s) => `<div style="display:flex;gap:8px"><label>Fruit ${s}</label><label>Name <input></label></div>`,
  'flex column start': (s) => `<div style="display:flex;flex-direction:column;align-items:start"><label>Fruit ${s}</label></div>`,
  'grid auto columns': (s) => `<div style="display:grid;grid-template-columns:auto auto;justify-content:start"><span>Fruit</span>${s}</div>`,
  'table cell': (s) => `<table><tr><th>Fruit<td>${s}</table>`,
  'inline-block': (s) => `<div style="display:inline-block">${s}</div>`,
  float: (s) => `<div style="float:left">${s}</div>`,
  absolute: (s) => `<div style="position:absolute">${s}</div>`,
  'max-content': (s) => `<div style="inline-size:max-content">${s}</div>`,
  'modal dialog': (s) => `<dialog><label>Fruit ${s}</label></dialog><script>document.querySelector('dialog').showModal()</script>`,
}
const ready = async (page, css) => { if (css) await page.addStyleTag({ content: css }); await page.evaluate(() => document.fonts.ready) }
const over = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)

for (const width of [320, 390]) await probe(`the failing case, ${width}`, async ({ page, base, see, expect, engine }) => {
  const got = []
  for (const css of ['', fix]) { await page.goto(`${base}/dev/listbox.html`, { waitUntil: 'networkidle' }); await ready(page, css); got.push(width + await over(page)) }
  see('page width, shipped then fixed', got)
  expect('fixed is as wide as the window', got[1], width)
  if (engine !== 'chromium') expect('control: shipped is wider', got[0] > width, true)
}, { viewport: { width, height: 800 } })

await probe('containers', async ({ page, blank, see, expect }) => {
  see('supports stretch, -webkit-fill-available', await page.evaluate(() => [CSS.supports('max-inline-size', 'stretch'), CSS.supports('max-inline-size', '-webkit-fill-available')]))
  for (const [shape, wrap] of Object.entries(shapes)) {
    const row = {}
    for (const [kind, first] of [['short', 'Apple'], ['long', long]]) for (const [which, css] of [['shipped', ''], ['fixed', fix]]) {
      await blank(wrap(list(first))); await ready(page, css)
      row[`${kind} ${which}`] = [await page.$eval('select', (s) => Math.round(s.getBoundingClientRect().width)), await over(page)]
    }
    see(`${shape} [list width, page overflow]`, row)
    expect(`${shape}: short list keeps its width`, row['short fixed'][0], row['short shipped'][0])
    if (shape !== 'max-content') expect(`${shape}: long list does not widen the page`, row['long fixed'][1], 0) // max-content asks for the width
    if (shape === 'modal dialog') see('modal dialog scrolls sideways by, fixed', await page.$eval('dialog', (d) => d.scrollWidth - d.clientWidth))
  }
  // Can the chosen long option still be read whole once the list is narrow?
  await blank(shapes.label(list(long))); await ready(page, fix)
  see('narrow list: heights of chosen long and plain option; scrollWidth, clientWidth of list', await page.$eval('select', (s) => [s.options[0].getBoundingClientRect().height, s.options[1].getBoundingClientRect().height, s.scrollWidth, s.clientWidth]))
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/narrow-${page.context().browser().browserType().name()}.png`, clip: { x: 0, y: 0, width: 320, height: 160 } })
}, { viewport: { width: 320, height: 700 } })

await probe('neighbours and keys', async ({ page, base, blank, see, expect, engine }) => {
  // The field and the closed select share the field's rule.
  const rects = async (css) => { await page.goto(`${base}/dev/field.html`, { waitUntil: 'networkidle' }); await ready(page, css); return page.$$eval('input, select, textarea', (all) => all.map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join() })) }
  const before = await rects(''), after = await rects(fix)
  expect(`neighbour dev/field.html: ${before.length} controls unmoved`, after.filter((x, i) => x !== before[i]), [])

  // The second fault, in the words: what one stray key or click does to a set of two.
  for (const [name, css] of [['shipped', ''], ['fixed', fix], ['no stylesheet', null]]) {
    const got = []
    for (const key of ['ArrowDown', 'ArrowUp', 'KeyP', 'click']) {
      await blank('<select multiple size="4"><option selected>Apple<option>Pear<option selected>Quince<option>Medlar</select>', { css: css !== null })
      if (css) await ready(page, css)
      try {
        if (key === 'click') await page.locator('option').nth(3).click({ timeout: 3000 })
        else { await page.focus('select'); await page.keyboard.press(key) }
        got.push(`${key}: ${await page.$eval('select', (s) => [...s.selectedOptions].map((o) => o.text).join('+'))}`)
      } catch { got.push(`${key}: could not be driven`) }
    }
    see(`${name}, from Apple+Quince`, got.join(' | '))
  }
})
