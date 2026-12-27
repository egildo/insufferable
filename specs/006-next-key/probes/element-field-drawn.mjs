// Field, as drawn: does it stay inside a narrow box, and are its states legible in forced colours?
// SHOTS=<folder> writes the pictures. Candidates are unlayered overrides in the probe's own page.
import { probe } from './browser.mjs'

const F = ':where(input:not([type=checkbox], [type=radio], [type=range], [type=color], [type=hidden], [type=button], [type=submit], [type=reset], [type=image])), textarea, select'
const L = 'label:has(> :is(textarea, select, input:not([type=checkbox], [type=radio])))'
const candidates = {
  shipped: '',
  max: `${F} { max-inline-size: 100% }`,
  'max+track': `${F} { max-inline-size: 100% } ${L} { grid-template-columns: minmax(0, 1fr) }`,
  'max+min0': `${F} { max-inline-size: 100%; min-inline-size: 0 }`,
  pair: `${F} { max-inline-size: 100%; max-inline-size: stretch }`,
}
const layered = (css) => `@layer ins.components { ${css} }`
const season = 'Late autumn, after the first hard frost, the quinces stored down in the cellar'
const fields = {
  text: '<input id="x" value="Quince">', number: '<input id="x" type="number" value="4">', date: '<input id="x" type="date" value="2026-10-02">', file: '<input id="x" type="file">',
  textarea: '<textarea id="x">Quince</textarea>', select: `<select id="x"><option>${season}</option></select>`, size8: '<input id="x" size="8" value="Quince">',
  'fixed400 (control)': '<input id="x" style="min-inline-size: 400px">',
}
const forms = { wrap: (f) => `<label>Season ${f}</label>`, for: (f) => `<div><label for="x">Season</label> ${f}</div>` }
const load = async (page, blank, css, html) => {
  await blank(`<style>body { margin: 0 } ${css}</style>${html}`)
  await page.evaluate(() => document.fonts.ready)
}
const measure = (page) => page.evaluate(() => {
  const box = document.getElementById('box').getBoundingClientRect(), r = document.getElementById('x').getBoundingClientRect()
  const past = document.getElementById('box').dir === 'rtl' ? box.left - r.left : r.right - box.right
  return { w: Math.round(r.width), past: Math.max(0, Math.round(past)), page: document.documentElement.scrollWidth - document.documentElement.clientWidth }
})

await probe('widths', async ({ page, blank, see, expect }) => {
  const cases = Object.entries(fields).flatMap(([name, f]) => Object.entries(forms).map(([form, wrap]) => [`${name}/${form}`, wrap(f), '']))
  cases.push(['select/wrap rtl', forms.wrap(fields.select), ' dir="rtl"'], ['select/for rtl', forms.for(fields.select), ' dir="rtl"'])
  for (const [name, css] of Object.entries(candidates)) {
    const rows = {}
    for (const width of [320, 240, 180]) {
      await page.setViewportSize({ width, height: 600 })
      for (const [id, html, dir] of cases) {
        await load(page, blank, layered(css), `<div id="box"${dir} style="width:${width}px">${html}</div>`)
        const m = await measure(page)
        ;(rows[id] ??= []).push(`${m.w}${m.past || m.page ? `(past ${m.past}, page ${m.page})` : ''}`)
      }
    }
    see(`${name}: width at 320 | 240 | 180`, '')
    for (const [id, got] of Object.entries(rows)) console.log(`    ${id}: ${got.join(' | ')}`)
    expect(`${name}: the 400px control overflows`, rows['fixed400 (control)/wrap'].every((s) => s.includes('past')), true)
    const past = Object.entries(rows).filter(([id, got]) => !id.startsWith('fixed400') && got.some((s) => s.includes('past'))).map(([id]) => id)
    if (name === 'max+min0') expect(`${name}: no field passes any box`, past, [])
    if (name === 'shipped') expect(`${name}: some field passes its box`, past.length > 0, true)
    expect(`${name}: the short field fits`, rows['size8/wrap'].every((s) => !s.includes('past')), true)
  }

  // What each candidate changes where nothing should change.
  const long = `<option>${season}</option>`
  const row = (value, unit = '') => `<fieldset class="properties"><legend>Type</legend><div class="property"><input type="checkbox" aria-label="Declare"><label for="x">font-size</label>${value}${unit}<button type="button" class="plain">R</button></div></fieldset>`
  const still = {
    ordinary: [800, Object.values(fields).slice(0, 7).map((f, i) => `<label>Season ${f.replace('id="x"', i ? `id="y${i}"` : 'id="x"')}</label>`).join('')],
    'app inline-size 400 in 800': [800, '<label>A <input id="x" style="inline-size:400px"></label>'],
    'app inline-size 400 in 240': [240, '<label>A <input id="x" style="inline-size:400px"></label>'],
    'app inline-size 5em': [320, '<label>A <input id="x" style="inline-size:5em"></label>'],
    'flex input+button 320': [320, '<div style="display:flex;gap:8px"><input id="x" aria-label="q"><button>Search</button></div>'],
    'flex input+button 180': [180, '<div style="display:flex;gap:8px"><input id="x" aria-label="q"><button>Search</button></div>'],
    'flex labels 320': [320, `<div style="display:flex;gap:8px"><label>A <select id="x">${long}</select></label><label>B <input id="y1"></label></div>`],
    'properties 320': [320, row('<input id="x" value="11">', '<select id="y1"><option>pt</option></select>')],
    'properties long select 320': [320, row(`<select id="x">${long}</select>`)],
    'listbox 320': [320, `<label>Season <select id="x" size="4">${long}<option>Winter</option></select></label>`],
    'listbox 180': [180, `<label>Season <select id="x" size="4">${long}<option>Winter</option></select></label>`],
    'textarea cols 60 in 240': [240, '<label>Notes <textarea id="x" cols="60"></textarea></label>'],
  }
  const base = {}
  for (const [name, css] of Object.entries(candidates)) {
    for (const [id, [width, html]] of Object.entries(still)) {
      await page.setViewportSize({ width, height: 900 })
      await load(page, blank, layered(css), `<div id="box" style="width:${width}px">${html}</div>`)
      const got = await page.$$eval('#box :is(input, select, textarea, button)', (all) => all.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.width), Math.round(r.height)].join(',') }))
      const scroll = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      if (name === 'shipped') { base[id] = got; see(`still ${id} shipped (x,w,h; page scroll)`, `${got.join(' ')}; ${scroll}`) }
      else if (got.join(' ') !== base[id].join(' ')) console.log(`    ${name} changes ${id}: ${got.join(' ')}; ${scroll}`)
    }
  }

  // The kit's own page, as it stands.
  await page.setViewportSize({ width: 800, height: 900 })
  await page.goto(page.url().replace('blank.html', 'dev/field.html'))
  see('dev/field.html .narrow: box, then each field past it', await page.$eval('.narrow', (b) => { const s = getComputedStyle(b), right = b.getBoundingClientRect().right - parseFloat(s.paddingRight); return [parseFloat(s.width), [...b.querySelectorAll('input, textarea')].map((e) => Math.round(e.getBoundingClientRect().right - right))] }))
})

// ---- states
const ring = '@layer ins.tokens, ins.base, ins.components, ins.forced; @layer ins.forced { @media (forced-colors: active) { :not(:focus-visible, :has(:focus-visible), :user-invalid, [aria-invalid=true]) { outline-style: none } } }'
const bad = ':is(input, textarea, select):is(:user-invalid, [aria-invalid=true])'
const unringed = `${bad}:not(:focus-visible) { outline-style: none }`
const thick = (by) => `${bad} { border-width: ${by}px; padding-block: calc(var(--ins-field-padding-block) - ${by}px); padding-inline: calc(var(--ins-field-padding-inline) - ${by}px) }`
const forced = (css) => `@media (forced-colors: active) { ${css} }`
const looks = {
  shipped: '',
  ring,
  'ring+edge2': ring + forced(thick(2) + unringed),
  'ring+edge3': ring + forced(thick(3) + unringed),
  'ring+dashed': ring + forced(`${bad} { border-style: dashed }` + unringed),
  'ring+edge3, outline kept': ring + forced(thick(3)),
}
const one = (id, attrs, label = id) => `<label>${label} <input id="${id}" value="Quince" ${attrs}></label>`
const states = `<div id="box" style="display:grid;grid-template-columns:auto auto;gap:14px;padding:12px;justify-content:start">
  ${one('rest', '')}${one('aria', 'aria-invalid="true"', 'aria-invalid')}<label>user-invalid <input id="user" pattern="[0-9]+"></label>${one('off', 'disabled', 'disabled')}
  ${one('soft', 'aria-disabled="true"', 'aria-disabled')}${one('ro', 'readonly', 'readonly')}${one('both', 'disabled aria-invalid="true"', 'disabled+invalid')}${one('other', '', 'rest 2')}
  <label>select <select id="sel" aria-invalid="true"><option>Quince</option></select></label><label>textarea <textarea id="area" rows="2" aria-invalid="true">Quince</textarea></label></div>`
const three = `<div id="box" style="display:grid;gap:14px;padding:12px;justify-content:start">${one('r1', 'aria-invalid="true"', 'Name')}${one('r2', 'aria-invalid="true"', 'Grower')}${one('r3', 'aria-invalid="true"', 'Season')}${one('s1', '', 'Notes')}</div>`

const differ = (page, a, b) => page.evaluate(async (two) => {
  const [p, q] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }))
  let n = 0; for (let k = 0; k < p.length; k += 4) if (Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 60) n++
  return n
}, [a.toString('base64'), b.toString('base64')])

for (const mode of ['none', 'active']) {
  await probe(`states, forced colours ${mode}`, async ({ page, blank, engine, see, expect }) => {
    for (const [name, css] of Object.entries(looks)) {
      if (mode === 'none' && name !== 'shipped' && name !== 'ring') continue
      const shot = async (what, clip) => page.screenshot({ ...(process.env.SHOTS ? { path: `${process.env.SHOTS}/${engine}-${mode}-${name.replace(/\W+/g, '-')}-${what}.png` } : {}), ...(clip ? { clip } : {}) })
      const around = async (id) => { const r = await page.locator(`#${id}`).boundingBox(); return page.screenshot({ clip: { x: r.x - 6, y: r.y - 6, width: r.width + 12, height: r.height + 12 } }) }
      const sizes = () => page.$$eval('#box :is(input, select, textarea)', (all) => all.map((e) => `${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`).join(' '))
      const still = '* { transition: none !important; caret-color: transparent !important }'
      await load(page, blank, css + still, states)
      await page.locator('#user').pressSequentially('Quince'); await page.keyboard.press('Tab'); await page.evaluate(() => document.activeElement.blur())
      await shot('states', await page.locator('#box').boundingBox())
      const look = await page.evaluate(() => Object.fromEntries(['rest', 'aria', 'user', 'off', 'soft', 'ro', 'both'].map((id) => { const s = getComputedStyle(document.getElementById(id)); return [id, `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor} bg ${s.backgroundColor} ink ${s.color} outline ${s.outlineStyle} ${s.outlineColor}`] })))
      if (name === 'shipped') { for (const [id, v] of Object.entries(look)) console.log(`    ${id}: ${v}`) }
      expect(`${name}: :user-invalid holds`, await page.$eval('#user', (e) => e.matches(':user-invalid')), true)
      expect(`${name}: readonly is drawn as rest`, look.ro === look.rest, true)
      const size = await sizes()
      const rest = await around('rest'), refused = await around('aria')
      await page.focus('#rest'); const focused = await around('rest'); await shot('focus-rest', await page.locator('#box').boundingBox())
      await page.focus('#aria'); const bothNow = await around('aria'); await shot('focus-refused', await page.locator('#box').boundingBox())
      const px = [await differ(page, rest, refused), await differ(page, refused, focused), await differ(page, refused, bothNow)]
      see(`${name}: pixels, refused vs sound | refused vs focused sound | refused vs refused focused`, px)
      if (mode === 'active' && engine === 'firefox' && name === 'ring') expect('ring alone: focus on a refused field changes nothing', px[2], 0)
      if (mode === 'active' && name === 'ring+edge3') expect(`${name}: focus on a refused field can be seen`, px[2] > 1000, true)
      see(`${name}: sizes`, size)
      await load(page, blank, css + still, three)
      await page.focus('#r2')
      await shot('three', await page.locator('#box').boundingBox())
    }
  }, { engines: mode === 'active' ? ['chromium', 'firefox'] : ['chromium', 'firefox', 'webkit'], forcedColors: mode, viewport: { width: 560, height: 700 }, deviceScaleFactor: 2 })
}

// ---- one glance: which labels the stacking rule takes
await probe('labels the rule takes', async ({ page, blank, see, expect }) => {
  await blank(`<div id="box" style="padding:12px;display:grid;gap:14px;justify-content:start">
    <label id="plain"><input type="checkbox"> Ripe only</label><label id="hid"><input type="hidden" name="ripe" value="0"><input type="checkbox" name="ripe"> Ripe only</label>
    <label id="col">Colour <input type="color"></label><label id="ran">Amount <input type="range"></label><label id="fil">Photo <input type="file"></label></div>`)
  see('display of plain checkbox, hidden+checkbox, color, range, file', await page.$$eval('label', (all) => all.map((l) => `${l.id} ${getComputedStyle(l).display} ${Math.round(l.getBoundingClientRect().height)}px`)))
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/labels-${page.context().browser().browserType().name()}.png`, clip: await page.locator('#box').boundingBox() })
  expect('control: a plain checkbox label is not stacked', await page.$eval('#plain', (l) => getComputedStyle(l).display !== 'grid'), true)
})
