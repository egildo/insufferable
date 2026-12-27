// What rows `fieldset.properties` can lay out, which single rules would hold the rest, the focus after a reset,
// Take theirs beside a second description, and the mark in forced colours. An `expect` states what happens now.
import { probe } from './browser.mjs'

const mark = (n, on = '') => `<input type="checkbox" aria-label="Declare ${n}" ${on}>`
const reset = (n, extra = '') => `<button type="button" class="plain" aria-label="Reset ${n}" ${extra}><insufferable-icon name="restore"></insufferable-icon></button>`
const unit = '<select aria-label="Unit"><option>pt</option><option>rem</option></select>'
const source = '<small class="src">unticked: 700 from <code>.name</code></small>'
const notice = '<div role="alert" class="warn"><p>Changed elsewhere to <data value="12">12 pt</data></p><div><button type="button" class="plain">Take theirs</button></div></div>'
const row = (parts, cls = '') => `<div class="property ${cls}">${parts}</div>`
const lab = (id, n = 'font-size') => `<label for="${id}">${n}</label>`
const input = '<input id="v" class="val" value="14.63">'
const marked = (value, after = reset('x'), n = 'font-size') => mark(n) + lab('v', n) + value + after

// real: a row practical-pig's inspector writes (read in app/pick.html). recipe: the row of whose-value.md. The rest are made up.
export const rows = {
  'input, reset': marked(input),
  'input, unit, reset': marked(input + unit),
  'input, no reset': marked(input, ''),
  'input, unit, no reset': marked(input + unit, ''),
  'select, reset': marked('<select id="v" class="val"><option>400</option></select>'),
  'textarea, reset': marked('<textarea id="v" class="val" rows="2">A longer passage of words</textarea>'),
  'output, reset': marked('<output id="v" class="val">12 pages</output>'),
  'plain text, reset': marked('<span id="v" class="val">12 pages</span>'),
  'colour, reset': marked('<input type="color" id="v" class="val" value="#336699">'),
  'recipe: select, reset, source': marked('<select id="v" class="val"><option>700</option></select>', reset('x') + source),
  'unit, reset, source': marked(input + unit, reset('x') + source),
  'recipe without reset: input, source': marked(input, source),
  'notice': marked(input, reset('x') + notice),
  'unit, reset, source, notice': marked(input + unit, reset('x') + source + notice),
  'real: no mark, input, small unit': lab('v') + input + '<small class="unit">mm</small>',
  'real: no mark, input, unit, shared': lab('v') + input + '<small class="unit">mm</small><small class="shared">shared by 12</small>',
  'real: no mark, input, shared, no unit': lab('v') + input + '<small class="shared">shared by 12</small>',
  'real: no mark, output, small unit': lab('v') + '<output id="v" class="val">12.5</output><small class="unit">m2, area</small>',
  'real: no mark, output, words inside': '<label>Wall</label><output class="val">W-01<small> its type\'s</small></output>',
  'real: no mark, input, unit, status': lab('v') + input + '<small class="unit">mm</small><div role="status" class="warn"><p>12 waits in the overlay</p></div>',
}
const reference = `<div class="property ref">${mark('line-height')}<label for="r">line-height</label><input id="r" class="val" value="11">${unit}${reset('line-height')}</div>`
// Lines 78 to 86 of practical-pig's app/pick.html, without the rules for its datums pane.
const pig = `fieldset.properties{column-gap:var(--ins-space-2);row-gap:var(--ins-space-1)}
fieldset.properties>div.property>label{grid-column:2;overflow-wrap:anywhere}
fieldset.properties>div.property>input{inline-size:100%;box-sizing:border-box}
fieldset.properties>div.property>[role]{grid-column:1/-1}
fieldset.properties>div.property>output{min-inline-size:0;overflow-wrap:anywhere;font:var(--ins-typography-small)}
fieldset.properties>div.property>output>small{color:var(--ins-color-text-2)}`
const candidates = {
  none: '',
  recipe: 'div.property > small { grid-column: 3 / -1 }',
  afterReset: 'div.property > button ~ small { grid-column: 3 / -1 }',
  lastChild: 'div.property > small:last-child { grid-column: 3 / -1 }',
  paragraph: 'div.property > p { grid-column: 3 / -1; margin: 0 }',
}
const set = (body, css = '', dir = 'ltr') => `<style>${css}</style><div dir="${dir}"><fieldset class="properties"><legend>Type</legend>${body}</fieldset></div>`
const widths = [280, 320, 480]

// Where each part of a row stands, measured from the fieldset's start edge.
const measure = (page) => page.evaluate(async () => {
  await document.fonts.ready
  const f = document.querySelector('fieldset'), box = f.getBoundingClientRect(), rtl = getComputedStyle(f).direction === 'rtl'
  const at = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { start: Math.round(rtl ? box.right - r.right : r.left - box.left), width: Math.round(r.width), end: Math.round(rtl ? box.right - r.left : r.right - box.left), mid: r.top + r.height / 2, top: r.top, bottom: r.bottom } }
  const read = (row) => {
    const value = at(row.querySelector('.val'))
    const line = (sel) => { const p = at(row.querySelector(sel)); return p && (p.top >= value.bottom - 1 ? 'below' : 'beside') }
    return { name: at(row.querySelector('label')), value, reset: at(row.querySelector(':scope > button')),
      unit: line(':scope > select:not(.val), :scope > .unit'), words: line(':scope > .src, :scope > .shared') }
  }
  const [ref, it] = [document.querySelector('.ref'), document.querySelector('.it')]
  // The fieldset against its box, so that an overflow to the left, right to left, counts too.
  return { over: Math.round(f.scrollWidth > box.width ? f.scrollWidth - box.width : box.width - f.parentElement.getBoundingClientRect().width), ref: ref && read(ref), it: it && read(it) }
})
const cell = ({ over, ref, it }) => {
  const off = [it.name.start !== ref.name.start && 'name', it.value.start !== ref.value.start && 'value', it.reset && it.reset.end !== ref.reset.end && 'reset'].filter(Boolean)
  return `${it.value.width}${over > 0 ? ` over ${over}` : ''}${it.unit === 'below' ? ' UNIT-BELOW' : ''}${it.words ? ` words-${it.words}` : ''}${off.length ? ` off:${off}` : ''}`
}

await probe('1, 2, 3. each row beside a full row: value width, overflow, lines', async ({ page, blank, see, expect }) => {
  const got = {}
  for (const [base, patch] of [['shipped', ''], ['pig', pig]]) {
    for (const [name, html] of Object.entries(rows)) {
      for (const [c, css] of Object.entries(candidates)) {
        const body = reference + row(c === 'paragraph' ? html.replace(source, source.replace(/small/g, 'p')) : html, 'it')
        const out = []
        for (const width of widths) {
          await page.setViewportSize({ width, height: 900 })
          const two = []
          for (const dir of ['ltr', 'rtl']) { await blank(set(body, patch + css, dir)); two.push(cell(await measure(page))) }
          out.push(two[0] === two[1] ? two[0] : `${two[0]} | rtl ${two[1]}`)
        }
        got[`${base}/${name}/${c}`] = out
      }
      const all = Object.keys(candidates).map((c) => got[`${base}/${name}/${c}`].join(' ; '))
      see(`${base} · ${name}`, all.every((v) => v === all[0]) ? `all candidates: ${all[0]}` : Object.fromEntries(Object.keys(candidates).map((c, i) => [c, all[i]])))
    }
  }
  const at320 = (key) => got[key][1]
  expect('the recipe rule drops practical-pig\'s unit to a second line', at320('pig/real: no mark, input, small unit/recipe').includes('UNIT-BELOW'), true)
  expect('control: without it the unit stays', at320('pig/real: no mark, input, small unit/none').includes('UNIT-BELOW'), false)
  expect('last-child drops the unit too', at320('pig/real: no mark, input, small unit/lastChild').includes('UNIT-BELOW'), true)
  expect('button ~ small leaves it', at320('pig/real: no mark, input, small unit/afterReset').includes('UNIT-BELOW'), false)
  expect('button ~ small serves the recipe row', at320('shipped/recipe: select, reset, source/afterReset').includes('words-below'), true)
  expect('button ~ small misses a source with no reset', at320('shipped/recipe without reset: input, source/afterReset').includes('words-beside'), true)
  expect('a paragraph is below with no reset', at320('shipped/recipe without reset: input, source/paragraph').includes('words-below'), true)
  expect('a paragraph leaves the small unit', at320('pig/real: no mark, input, small unit/paragraph').includes('UNIT-BELOW'), false)

  // A unit added and removed by script.
  await page.setViewportSize({ width: 320, height: 900 })
  await blank(set(reference + row(rows['input, reset'], 'it')))
  const before = cell(await measure(page))
  await page.evaluate((u) => document.querySelector('.it .val').insertAdjacentHTML('afterend', u), unit)
  const added = cell(await measure(page))
  await page.evaluate(() => document.querySelector('.it .val + select').remove())
  expect('unit added then removed by script returns to where it was', [cell(await measure(page)) === before, added !== before], [true, true])
  see('before, with unit', [before, added])

  // 3. The name in the second column, in a fieldset with no marks at all.
  const bare = row(lab('v') + input, 'it') + row('<label for="w">font-weight</label><input id="w" value="700">')
  const second = 'fieldset.properties > div.property > label { grid-column: 2 }'
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 })
    for (const dir of ['ltr', 'rtl']) {
      const out = []
      for (const css of ['', second]) { await blank(set(bare, css, dir)); const { over, it } = await measure(page); out.push({ name: it.name.start, value: [it.value.start, it.value.width], over }) }
      see(`${width} ${dir}, no marks at all, as shipped then name in column 2`, out)
      if (dir === 'ltr' && width === 320) expect('column 2 indents an unmarked fieldset by the column gap', [out[0].name, out[1].name], [0, 8])
    }
  }
})

await probe('4. a long name', async ({ page, blank, see, expect }) => {
  const r = (n, i, value = `<input id="i${i}" class="val" value="14.63">${unit}`) => row(mark(n) + lab(`i${i}`, n) + value + reset(n), i === 0 ? 'it' : '')
  const short = r('font-size', 0) + r('font-weight', 1, '<select id="i1"><option>700</option></select>') + r('letter-spacing', 2)
  const long = (n) => r('font-size', 0) + r(n, 1) + r('letter-spacing', 2)
  const cap = 'fieldset.properties { grid-template-columns: auto fit-content(40%) minmax(0, 1fr) auto auto }'
  const wrap = 'fieldset.properties > div.property > label { overflow-wrap: anywhere }'
  const floor = 'fieldset.properties { grid-template-columns: auto fit-content(40%) minmax(6ch, 1fr) auto auto }'
  const tries = { shipped: '', wrap, ceiling: cap, 'ceiling+wrap': cap + wrap, 'floor+ceiling+wrap': floor + wrap,
    'name of 16ch': 'fieldset.properties > div.property > label { max-inline-size: 16ch; overflow-wrap: break-word }' }
  const boxes = () => page.$$eval('fieldset *:not(option)', (all) => all.map((e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].map(Math.round).join() }))
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 })
    for (const dir of ['ltr', 'rtl']) {
      const out = {}, same = {}
      for (const [key, css] of Object.entries(tries)) {
        for (const n of ['text-decoration-thickness', 'ShutterBoxOuterLeafThickness']) {
          await blank(set(long(n), css, dir)); const { over, it } = await measure(page)
          ;(out[key] ??= []).push(`${it.value.width}${over > 0 ? ` over ${over}` : ''}`)
        }
        await blank(set(short, '', dir)); const was = await boxes()
        await blank(set(short, css, dir)); same[key] = JSON.stringify(was) === JSON.stringify(await boxes())
      }
      see(`${width} ${dir}: font-size value width [hyphenated name, one-word name]`, out)
      see(`${width} ${dir}: short names unmoved`, same)
      expect(`${width} ${dir}: a name of 16ch leaves short names unmoved and overflows nothing`, [same['name of 16ch'], out['name of 16ch'].some((v) => v.includes('over'))], [true, false])
      if (width === 320 && dir === 'ltr') expect('ceiling+wrap gives the value more than shipped and leaves short names', [parseInt(out['ceiling+wrap'][0]) > parseInt(out.shipped[0]), same['ceiling+wrap']], [true, true])
    }
  }
})

await probe('5. a reset that spends itself', async ({ page, blank, see, expect, engine }) => {
  const body = row(mark('font-size') + lab('v') + input + reset('font-size', 'id="reset"')) + '<button type="button">After</button>'
  for (const way of ['disabled', 'focus the value, then disabled', 'aria-disabled']) {
    await blank(set(body) + `<p id="count">0</p>`)
    await page.evaluate((way) => {
      const b = document.getElementById('reset'), v = document.getElementById('v')
      let n = 0
      b.onclick = () => {
        if (b.getAttribute('aria-disabled') === 'true') return
        document.getElementById('count').textContent = ++n
        v.value = '11'
        if (way === 'aria-disabled') b.setAttribute('aria-disabled', 'true')
        else { if (way !== 'disabled') v.focus(); b.disabled = true }
      }
    }, way)
    const where = () => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.getAttribute('aria-label') || a.id || a.textContent })
    await page.focus('#reset'); await page.keyboard.press('Enter')
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
    await page.waitForTimeout(100)
    const after = await where()
    await page.keyboard.press('Enter')
    const acts = await page.textContent('#count')
    const look = await page.$eval('#reset', (b) => getComputedStyle(b).color)
    await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
    const next = await where()
    see(`${way}: reset's colour`, look)
    expect(`${way}: focus after Enter, acts after a second Enter, next Tab`, [after, acts, next], [way === 'disabled' ? 'body' : way === 'aria-disabled' ? 'Reset font-size' : 'v', '1', 'After'])
  }
})

await probe('6. Take theirs beside a source', async ({ page, base, see, expect }) => {
  const run = async (describe, fix) => {
    await page.goto(`${base}/dev/properties.html`)
    if (describe) await page.evaluate(() => document.getElementById('amount').setAttribute('aria-describedby', 'amount-source amount-conflict'))
    if (fix) await page.evaluate(() => document.addEventListener('command', (event) => {
      const notice = event.source.closest('[role=alert]'), field = event.target
      if (!notice || event.command !== '--accept') return
      field.value = notice.querySelector('data').textContent
      const rest = field.getAttribute('aria-describedby').split(' ').filter((id) => id !== notice.id).join(' ')
      rest ? field.setAttribute('aria-describedby', rest) : field.removeAttribute('aria-describedby')
      notice.role = 'note'; notice.tabIndex = -1
      notice.querySelector('p').textContent = 'Replaced: 130,72 €.'
      notice.querySelector('[command="--accept"]').textContent = 'Put 130,72 € back'
      notice.querySelector('[command="--accept"]').removeAttribute('command')
      notice.focus()
    }, true))
    await page.click('#amount-conflict button[command="--accept"]')
    return page.evaluate(() => ({ value: document.getElementById('amount').value, notice: document.getElementById('amount-conflict')?.role ?? null, described: document.getElementById('amount').getAttribute('aria-describedby'), focus: document.activeElement.id || document.activeElement.localName }))
  }
  const control = await run(false, false), two = await run(true, false), fixed = await run(true, true)
  see('one description, as shipped', control); see('two descriptions, as shipped', two); see('two descriptions, own handler beside the dead one', fixed)
  expect('as shipped, two ids: nothing is taken', two.value, control.value === '131,04 €' ? '130,72 €' : control.value)
  expect('the correction takes, keeps the source id, and holds the notice', [fixed.value, fixed.described, fixed.focus], ['131,04 €', 'amount-source', 'amount-conflict'])
})

const sheet = []
await probe('7. the mark in forced colours', async ({ page, blank, see, expect, engine }) => {
  sheet.length = 0
  const back = '@media (forced-colors: active) { fieldset.properties > div.property > input[type=checkbox] { appearance: auto; background-image: none } }'
  const body = (checked) => row(mark('font-size', `id="m" ${checked}`) + lab('v') + input) 
  const shots = {}
  // Pixels in and around the box that differ from the ground: 0 means nothing is drawn.
  const ink = async (id) => {
    const b = await page.locator(id).boundingBox()
    const png = await page.screenshot({ clip: { x: b.x - 6, y: b.y - 6, width: b.width + 12, height: b.height + 12 } })
    shots[id] = png.toString('base64')
    return page.evaluate(async (data) => {
      const img = new Image(); img.src = data; await img.decode()
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height
      const x = c.getContext('2d'); x.drawImage(img, 0, 0)
      const p = x.getImageData(0, 0, c.width, c.height).data
      let n = 0
      for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - p[0]) + Math.abs(p[i + 1] - p[1]) + Math.abs(p[i + 2] - p[2]) > 60) n++
      return n
    }, `data:image/png;base64,${png.toString('base64')}`)
  }
  for (const [forced, scheme] of [['none', 'light'], ['active', 'light'], ['active', 'dark']]) {
    await page.emulateMedia({ forcedColors: forced, colorScheme: scheme })
    for (const [fix, css] of [['shipped', ''], ['box back', back]]) {
      const out = {}, seen = {}
      for (const state of ['', 'checked']) for (const focused of [false, true]) {
        await blank(set(body(state), css) + `<p><label><input type="checkbox" id="c" ${state}> control</label></p>`)
        if (focused) { await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab') }
        const has = await page.evaluate(() => document.activeElement.id)
        out[`${state || 'clear'}${focused ? ` focused(${has})` : ''}`] = [await ink('#m'), await ink('#c')]
        if (!focused) (seen[state || 'clear'] = { ...shots })
      }
      if (forced === 'active') for (const id of ['#m', '#c']) sheet.push(`<figure><img src="data:image/png;base64,${seen.clear[id]}" width="128"> <img src="data:image/png;base64,${seen.checked[id]}" width="128"><figcaption>${engine} ${scheme} ${fix} ${id === '#m' ? 'mark' : 'plain checkbox'}: clear, ticked</figcaption></figure>`)
      if (forced === 'active') expect(`${scheme}, ${fix}: ticked differs from clear [mark, plain]`, [seen.clear['#m'] !== seen.checked['#m'], seen.clear['#c'] !== seen.checked['#c']], [fix === 'box back', true])
      const matches = await page.evaluate(() => matchMedia('(forced-colors: active)').matches)
      see(`forced ${forced} ${scheme} (matches ${matches}), ${fix}: [mark, plain checkbox] pixels`, out)
    }
  }
  if (process.env.SHEET) {
    await page.emulateMedia({ forcedColors: 'none' })
    await page.setViewportSize({ width: 340, height: 100 })
    await blank(`<style>img{image-rendering:pixelated}figure{margin:4px}</style>${sheet.join('')}`, { css: false })
    await page.screenshot({ path: `${process.env.SHEET}/forced-${engine}.png`, fullPage: true })
  }
}, { engines: ['chromium', 'firefox'] })
