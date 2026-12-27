// The listbox: does a long option widen the page, what is the smallest rule that stops it, and what one key does to a set.
// Run: node element-listbox.mjs
import { probe } from './browser.mjs'

const L = 'select:is([multiple], [size]:not([size=\'1\']))'
const LABEL = `label:has(> ${L})`
const calc = 'max-inline-size: calc(100% - 2 * var(--ins-space-3))'
const list = (extra = '') => `${L} { ${calc}; max-inline-size: stretch; ${extra} }`
// From the smallest up.
const repairs = {
  'A calc': list(),
  'A0 min-inline-size 0 alone': `${L} { min-inline-size: 0 }`,
  'B calc + min-inline-size 0': list('min-inline-size: 0;'),
  'C vendor fill keywords': `${L} { ${calc}; max-inline-size: -moz-available; max-inline-size: -webkit-fill-available; max-inline-size: stretch; }`,
  'D label minmax(0,auto) alone': `${LABEL} { grid-template-columns: minmax(0, auto) }`,
  'E calc + label minmax(0,auto)': `${list()} ${LABEL} { grid-template-columns: minmax(0, auto) }`,
  'F calc + label minmax(0,1fr)': `${list()} ${LABEL} { grid-template-columns: minmax(0, 1fr) }`,
}
const CHOSEN = 'B calc + min-inline-size 0'

const long = 'Cydonia oblonga, the common quince of the rose family, picked in October'
const options = (n, first = long) => `<option>${first}</option>` + Array.from({ length: n - 1 }, (_, i) => `<option>Fruit ${i}</option>`).join('')
const sel = (attrs = 'size="3"', inner = options(8)) => `<select id="s" name="f" ${attrs}>${inner}</select>`
const shapes = {
  wrap: (s) => `<label>Fruit ${s}</label>`,
  for: (s) => `<label for="s">Fruit</label> ${s}`,
  stack: (s) => `<div style="display:flex;flex-direction:column;align-items:start"><label>Fruit ${s}</label></div>`,
  row: (s) => `<div style="display:flex;flex-wrap:wrap"><label>Fruit ${s}</label></div>`,
  fieldset: (s) => `<fieldset><label>Fruit ${s}</label></fieldset>`,
}

const style = async (page, css) => { if (css) await page.addStyleTag({ content: css }); await page.evaluate(() => document.fonts.ready) }
const width = (page) => page.evaluate(() => {
  const w = document.documentElement.clientWidth
  const past = [...document.querySelectorAll('body *:not(option):not(script)')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > w + 0.5 || r.left < -0.5) })
  return { scroll: document.documentElement.scrollWidth, window: w, past: [...new Set(past.map((e) => `${e.closest('section')?.id ?? ''} ${e.localName}${e.className ? '.' + e.className : ''} ${Math.round(e.getBoundingClientRect().width)}px`))].slice(0, 6) }
})
const measure = (page) => page.evaluate(() => {
  const s = document.querySelector('#s'), c = getComputedStyle(s), b = s.getBoundingClientRect()
  const top = b.top + parseFloat(c.borderTopWidth), bottom = b.bottom - parseFloat(c.borderBottomWidth)
  const last = s.options[s.size - 1]?.getBoundingClientRect()
  const intoPadding = last && +Math.max(0, last.bottom - (bottom - parseFloat(c.paddingBottom))).toFixed(2)
  const whole = [...s.options].filter((o) => { const r = o.getBoundingClientRect(); return r.height && r.top >= top - 0.5 && r.bottom <= bottom + 0.5 }).length
  return { width: +b.width.toFixed(2), height: +b.height.toFixed(2), whole, intoPadding, track: s.closest('label') && getComputedStyle(s.closest('label')).gridTemplateColumns }
})

for (const w of [320, 390]) await probe(`width ${w}`, async ({ page, base, blank, see, expect, engine }) => {
  for (const dir of ['ltr', 'rtl']) for (const [name, css] of [['shipped', ''], [CHOSEN, repairs[CHOSEN]]]) {
    await page.goto(`${base}/dev/listbox.html`, { waitUntil: 'networkidle' }); await style(page, css)
    await page.evaluate((d) => { document.documentElement.dir = d }, dir)
    const got = await width(page)
    see(`1 dev page ${dir} ${name}`, got)
    if (name !== 'shipped') expect(`dev page ${dir} repaired is as wide as the window`, got.scroll, got.window)
  }
  for (const [shape, wrap] of Object.entries(shapes)) for (const [name, css] of [['shipped', ''], ...Object.entries(repairs)]) {
    await blank(wrap(sel())); await style(page, css)
    const got = await width(page)
    see(`3 ${shape} | ${name}`, `${got.scroll}/${got.window} ${JSON.stringify(await measure(page))}`)
    if (name === CHOSEN) expect(`${shape} repaired is as wide as the window`, got.scroll, got.window)
    // The control: the same check, with the repair taken out, has to fail.
    if (name === 'shipped' && shape === 'wrap' && engine !== 'chromium') expect('control: shipped plain label and select overflows', got.scroll > got.window, true)
  }
  // 2. Each part taken away by itself.
  for (const [name, css] of [['no padding and edge', `${L} { padding-inline: 0; border-inline-width: 0 }`], ['label not a grid', `${LABEL} { display: block }`]]) {
    await blank(shapes.wrap(sel())); await style(page, css)
    const got = await width(page)
    see(`2 wrap, ${name}`, `${got.scroll}/${got.window} ${JSON.stringify(await measure(page))}`)
  }
}, { viewport: { width: w, height: 800 } })

await probe('what must not change', async ({ page, base, blank, see, expect, engine }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  const all = async (css) => {
    const out = {}
    for (const n of [3, 5]) { await blank(shapes.wrap(sel(`size="${n}"`, options(8)))); await style(page, css); out[`size ${n}`] = await measure(page) }
    for (const shape of Object.keys(shapes)) for (const [kind, attrs] of [['single', 'size="3"'], ['multiple', 'multiple size="3"']]) {
      await blank(shapes[shape](sel(attrs, options(4, 'Pear')))); await style(page, css); out[`short ${kind} ${shape}`] = +(await measure(page)).width.toFixed(1) // Firefox differs by 0.01 px in a flex parent
    }
    return out
  }
  const before = await all(''), after = await all(repairs[CHOSEN])
  for (const n of [3, 5]) {
    see(`size ${n} shipped`, before[`size ${n}`]); see(`size ${n} repaired`, after[`size ${n}`])
    expect(`size ${n}: list height unchanged`, after[`size ${n}`].height, before[`size ${n}`].height)
    expect(`size ${n}: whole rows`, after[`size ${n}`].whole, n)
  }
  for (const key of Object.keys(before).filter((k) => k.startsWith('short'))) expect(`${key}: width`, after[key], before[key])

  // The ring: outline outside the list stays inside the window.
  await blank(shapes.wrap(sel())); await style(page, repairs[CHOSEN]); await page.focus('#s')
  const ring = await page.evaluate(() => { const s = document.querySelector('#s'), e = document.activeElement.localName === 'option' ? s : document.activeElement, c = getComputedStyle(e), r = e.getBoundingClientRect(); const out = parseFloat(c.outlineWidth) + parseFloat(c.outlineOffset); return { out, left: r.left - out, right: r.right + out, window: document.documentElement.clientWidth } })
  see('ring', ring); expect('ring inside the window', ring.left >= 0 && ring.right <= ring.window, true)

  // Every other field, where the label rule could reach.
  for (const file of ['field', 'slider', 'demo']) for (const w of [390, 1280]) {
    await page.setViewportSize({ width: w, height: 900 })
    const rects = async (css) => {
      await page.goto(`${base}/dev/${file}.html`, { waitUntil: 'networkidle' }); await style(page, css)
      return page.evaluate(() => [...document.querySelectorAll('input, select, textarea')].map((e) => { const r = e.getBoundingClientRect(); return `${e.localName}[${e.type}] ${[r.x, r.y, r.width, r.height].map(Math.round)}` }))
    }
    const a = await rects(''), b = await rects(repairs[CHOSEN])
    expect(`${file}.html ${w}: ${a.length} controls unmoved`, b.filter((x, i) => x !== a[i]), [])
  }
})

const data = (page) => page.evaluate(() => new URLSearchParams(new FormData(document.forms[0])).toString())
await probe('several', async ({ page, base, blank, see, expect, engine }) => {
  const boxes = `<form><fieldset style="max-block-size:6em;overflow:auto"><legend>Fruit</legend>${[...'ABCDEF'].map((f) => `<label style="display:block"><input type="checkbox" name="m" value="${f}" ${'ACE'.includes(f) ? 'checked' : ''}> ${f}</label>`).join('')}</fieldset></form>`
  await blank(boxes)
  see('fieldset scrolls', await page.evaluate(() => { const f = document.querySelector('fieldset'); return [f.scrollHeight, f.clientHeight] }))
  await page.focus('input')
  await page.keyboard.press('ArrowDown'); expect('fieldset: ArrowDown keeps the set', await data(page), 'm=A&m=C&m=E')
  await page.keyboard.press('KeyF'); expect('fieldset: a letter keeps the set', await data(page), 'm=A&m=C&m=E')
  await page.locator('label').nth(1).click(); expect('fieldset: a click on B adds B', await data(page), 'm=A&m=B&m=C&m=E')

  // The specimens that hold a list of several: she picks three, then one stray key.
  for (const [name, q] of [['variants "Several"', '#variants select[multiple]'], ['composition basket', '#basket select'], ['events "Several"', '#fruit select[name=several]']]) {
    const got = []
    for (const key of ['ArrowDown', 'KeyP', 'click']) {
      await page.goto(`${base}/dev/listbox.html`, { waitUntil: 'networkidle' })
      const chosen = () => page.$eval(q, (s) => [...s.selectedOptions].map((o) => o.text).join('+'))
      await page.$eval(q, (s) => [...s.options].forEach((o, i) => { o.selected = i < 3 }))
      try {
        if (key === 'click') await page.locator(`${q} option`).nth(3).click({ timeout: 3000 })
        else { await page.focus(q); await page.keyboard.press(key) }
        got.push(`${key} -> ${await chosen()}`)
      } catch { got.push(`${key} -> could not be driven`) }
    }
    see(`${name}: first three chosen`, got.join(' | '))
  }
})
