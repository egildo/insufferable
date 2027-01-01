// Tries the plan for Properties (elements/panes.md): each case as written, then pushes, then the neighbours choice, field, callout.
// Every `expect` states what must hold AFTER the change, so on the kit as built the faults FAIL.
//   node specs/006-next-key/probes/tried-panes-properties.mjs [cases pushes neighbours]
// KIT=<folder> serves that folder's dist/ and dev/: see tried-panes-tree.mjs for how to make one.
import { existsSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { probe } from './browser.mjs'

const only = process.argv.slice(2)
const kit = process.env.KIT
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' }
const group = (name, steps) => (!only.length || only.includes(name)) && probe(`tried properties: ${name} [${kit ? 'patched' : 'as built'}]`, async (tools) => {
  if (kit) await tools.page.route(/\/(dist|dev)\//, (route) => {
    const file = join(kit, new URL(route.request().url()).pathname)
    return existsSync(file) ? route.fulfill({ body: readFileSync(file), contentType: types[extname(file)] ?? 'text/plain' }) : route.continue()
  })
  await steps(tools)
}, { viewport: { width: 1000, height: 900 } })

const icon = '<insufferable-icon name="restore"></insufferable-icon>'
const reset = `<button type="button" class="plain" aria-label="Reset">${icon}</button>`
const mark = (id, on = '') => `<input type="checkbox" id="${id}" aria-label="Declare ${id}" ${on}>`
const unit = '<select aria-label="Unit"><option>pt</option></select>'
const words = (w = '.name') => `<p class="source"><small>unticked: 700 from <code>${w}</code></small></p>`
const row = (p) => `<div class="property">${p}</div>`
const set = (rows, width = 254, dir = 'ltr', css = '') => `<style>${css}</style><div dir="${dir}" id="pane" style="inline-size:${width}px"><fieldset class="properties"><legend>Type</legend>${rows}</fieldset></div><script type="module" src="/dist/components/icon.js"></script>`
const marked = (name, id = 'a') => row(`${mark(id, 'checked')}<label for="v${id}">${name}</label><input id="v${id}" value="11">${unit}${reset}`)
const noreset = row(`${mark('c')}<label for="vc">color</label><input id="vc" value="black">${words()}`)
const withreset = row(`${mark('b')}<label for="vb">font-weight</label><select id="vb"><option>700</option></select>${reset}${words()}`)
const unmarked = row('<label for="vd">width</label><input id="vd" value="120"><small id="mm">mm</small>') + row('<label for="ve">Page</label><output id="ve">1 of 3</output>')
const measure = (page) => page.evaluate(async () => {
  await document.fonts.ready
  const f = document.querySelector('fieldset'), F = f.getBoundingClientRect(), rtl = getComputedStyle(f).direction === 'rtl'
  const of = (e) => { const r = e.getBoundingClientRect(); return { start: Math.round(rtl ? F.right - r.right : r.left - F.left), top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height) } }
  const all = (s) => [...f.querySelectorAll(s)].map(of)
  const out = [...f.querySelectorAll('*')].reduce((m, e) => { const r = e.getBoundingClientRect(); return r.width ? Math.max(m, rtl ? F.left - r.left : r.right - F.right) : m }, 0)
  const P = document.getElementById('pane').getBoundingClientRect().width
  return { names: all('label'), values: all('[id^=v]'), words: all('.source'), small: all('#mm'), buttons: all('button'), over: Math.max(0, Math.round(out), Math.round(F.width - P), f.scrollWidth - f.clientWidth) }
})

await group('cases', async ({ page, base, blank, see, expect, engine }) => {
  for (const dir of ['ltr', 'rtl']) {
    await blank(set(marked('font-size') + withreset + noreset + unmarked, 292, dir))
    const m = await measure(page), [n1, , , n4, n5] = m.names, [v1, v2, v3, v4, v5] = m.values
    expect(`${dir}: words under their value, with reset and without`, [m.words[0].top >= v2.bottom, m.words[1].top >= v3.bottom], [true, true])
    expect(`${dir}: unmarked names under the others`, [n4.start - n1.start, n5.start - n1.start], [0, 0])
    expect(`${dir}: unmarked values under the others`, [v4.start - v1.start, v5.start - v1.start], [0, 0])
    expect(`${dir}: control, unit in a small beside its value`, m.small[0].top < v4.bottom, true)
  }
  // The long name, one word, in a pane of 254.
  for (const name of ['text-decoration-thickness', 'LoadBearingThermalTransmittance', 'Waermedurchgangskoeffizient']) {
    await blank(set(marked(name) + withreset, 254)); const m = await measure(page)
    expect(`254 px, "${name}": how far past the pane`, m.over, 0); see('  value widths', m.values.map((v) => v.w))
  }
  // The two lines the document gives for names on their own line, taken as written.
  const own = 'fieldset.properties > div.property > label { grid-column: 2 / -1; } fieldset.properties > div.property > label + * { grid-column-start: 3; }'
  await blank(set(marked('LoadBearingThermalTransmittance') + withreset + noreset + unmarked, 254, 'ltr', own)); let m = await measure(page)
  see('own-line rules: value widths [unit+reset, reset, mark only, unmarked input, output]', m.values.map((v) => v.w))
  see('own-line rules: is the value under its name? per row', m.values.map((v, i) => v.top >= m.names[i].bottom))
  see('own-line rules: past the pane', m.over)

  if (engine !== 'webkit') {
    await blank(set(marked('font-size') + withreset, 292)); await page.emulateMedia({ forcedColors: 'active' }); await measure(page)
    const shot = async (id) => (await page.locator(`#${id}`).screenshot()).toString('base64')
    const clear = await shot('b'); await page.evaluate(() => { document.getElementById('b').checked = true })
    expect('forced colours: ticked is not clear', await shot('b') !== clear, true)
    await page.evaluate(() => { document.getElementById('b').checked = false }); await page.focus('#vb'); await page.keyboard.press('Shift+Tab')
    expect('forced colours: focused mark is not a resting one', [await page.evaluate(() => document.activeElement.id), await shot('b') !== clear], ['b', true])
    await page.evaluate(() => { const b = document.getElementById('b'); b.blur(); b.disabled = true }); see('forced colours: disabled clear mark differs', await shot('b') !== clear)
    await page.emulateMedia({ forcedColors: 'none' })
  }

  const errors = []; page.on('pageerror', (e) => errors.push(e.message))
  for (const [answer, value] of [['Theirs', '131,04 €'], ['Yours', '130,72 €']]) {
    await page.goto(`${base}/dev/properties.html`); await page.waitForTimeout(500); errors.length = 0
    const before = await page.getAttribute('#amount', 'aria-describedby')
    await page.getByRole('radio', { name: new RegExp(`^${answer}`) }).first().check(); await page.waitForTimeout(300)
    expect(`dev page, ${answer}: [value, described, notice]`, await page.evaluate(() => { const a = document.getElementById('amount'); return [a.value, a.getAttribute('aria-describedby'), !!document.getElementById('amount-conflict')] }), [value, 'amount-source amount-conflict', true])
    see('  described before', before); expect('  no error', errors, [])
  }
  await page.goto(`${base}/dev/properties.html`); await page.waitForTimeout(500)
  await page.getByRole('radio', { name: /^Theirs/ }).nth(1).check(); expect('dev page, a field described by its notice alone', await page.getAttribute('#spacing', 'aria-describedby'), 'spacing-conflict')
})

await group('pushes', async ({ page, blank, see, expect }) => {
  // overflow-wrap: anywhere lets a name give way before the value does. Do short names now break?
  const short = marked('font-size', 'a') + marked('line-height', 'f') + marked('letter-spacing', 'g') + withreset
  for (const width of [320, 292, 254, 220, 200]) {
    await blank(set(short, width)); const m = await measure(page)
    see(`${width}px short names [start, width, height] / values / past`, [m.names.map((n) => [n.start, n.w, n.h]), m.values.map((v) => v.w), m.over])
  }
  // A long word in the source paragraph, which spans the value's columns.
  await blank(set(marked('font-size') + row(`${mark('b')}<label for="vb">color</label><input id="vb" value="black">${reset}${words('.chapter-opening-paragraph-first-line')}`), 254))
  let m = await measure(page); see('254px, long selector in the words: past the pane, value widths', [m.over, m.values.map((v) => v.w)])
  await blank(set(marked('font-size') + row(`${mark('b')}<label for="vb">color</label><input id="vb" value="black">${reset}<p class="source"><small>unticked: red from the quince's own chapter opening, which is a long sentence</small></p>`), 254))
  m = await measure(page); see('254px, a long sentence in the words: past, value widths, words width/height', [m.over, m.values.map((v) => v.w), m.words.map((w) => [w.w, w.h])])
  // Words and a notice in one row.
  await blank(set(row(`${mark('b')}<label for="vb">color</label><input id="vb" value="black">${reset}${words()}<div role="alert" class="warn" id="n"><p>Changed</p><div><button type="button">Take theirs</button></div></div>`), 292))
  expect('words above the notice, notice across the row', await page.evaluate(() => { const p = document.querySelector('.source').getBoundingClientRect(), n = document.getElementById('n').getBoundingClientRect(), f = document.querySelector('fieldset').getBoundingClientRect(); return [p.bottom <= n.top, Math.round(f.width - n.width)] }), [true, 0])
  // A notice that is itself a paragraph.
  await blank(set(row(`${mark('b')}<label for="vb">color</label><input id="vb" value="black">${reset}<p role="note" id="n">Replaced</p>`), 292))
  see('<p role="note">: width short of the fieldset, margin', await page.evaluate(() => { const n = document.getElementById('n'); return [Math.round(document.querySelector('fieldset').getBoundingClientRect().width - n.getBoundingClientRect().width), getComputedStyle(n).margin] }))
  // A row whose first child is a label that wraps the mark.
  await blank(set(marked('font-size') + row('<label><input type="checkbox" id="w"> small-caps</label><input id="vz" value="x">'), 292)); m = await measure(page)
  see('a label first that wraps its box: name starts', m.names.map((n) => n.start))
})

// Neighbours: choice, field and callout. Their pages, as pictures, in normal and forced colours.
await group('neighbours', async ({ page, base, see, engine }) => {
  for (const forced of engine === 'webkit' ? ['none'] : ['none', 'active']) {
    await page.emulateMedia({ forcedColors: forced })
    for (const file of ['choice', 'field', 'callout', 'properties']) {
      await page.goto(`${base}/dev/${file}.html`); await page.waitForTimeout(600); await page.evaluate(() => document.fonts.ready)
      await page.screenshot({ fullPage: true, animations: 'disabled', path: `${process.env.SHOTS ?? (await import('node:os')).tmpdir()}/${file}-${forced}-${engine}-${kit ? 'patched' : 'built'}.png` })
    }
    if (forced === 'none') see('properties page, row by row [mark, name, value, unit, reset] left and width', await page.evaluate(() => [...document.querySelectorAll('div.property')].slice(0, 7).map((r) => [...r.children].filter((c) => !c.matches('[role], p')).map((c) => { const b = c.getBoundingClientRect(); return `${Math.round(b.left)}+${Math.round(b.width)}` }).join(' '))))
  }
})

// A second look: the overflow measured against the pane, the focus ring with room around it, short names with nothing else in the rows.
await group('again', async ({ page, blank, see, expect, engine }) => {
  for (const name of ['LoadBearingThermalTransmittance', 'Waermedurchgangskoeffizient', 'text-decoration-thickness']) {
    await blank(set(marked(name) + row(`${mark('b')}<label for="vb">font-weight</label><select id="vb"><option>700</option></select>${reset}`), 254))
    const m = await measure(page); expect(`254 px, "${name}": past the pane`, m.over, 0); see('  [name width, height], values', [[m.names[0].w, m.names[0].h], m.values.map((v) => v.w)])
  }
  const short = marked('font-size', 'a') + marked('line-height', 'f') + marked('letter-spacing', 'g')
  for (const dir of ['ltr', 'rtl']) for (const width of [320, 292, 254, 220, 200]) {
    await blank(set(short, width, dir)); const m = await measure(page)
    see(`${dir} ${width}px: names [width, height] / value / past`, [m.names.map((n) => [n.w, n.h]), m.values[0].w, m.over])
  }
  const own = 'fieldset.properties > div.property > label { grid-column: 2 / -1; } fieldset.properties > div.property > label + * { grid-column-start: 3; }'
  await blank(set(marked('font-size') + row('<label for="vd">LoadBearingThermalTransmittance</label><input id="vd" value="1">'), 254, 'ltr', own))
  const m = await measure(page); see('own-line rules, a long name in a row with no mark: names [width, height]', m.names.map((n) => [n.w, n.h]))
  if (engine !== 'webkit') {
    await blank(set(marked('font-size') + row(`${mark('b')}<label for="vb">font-weight</label><select id="vb"><option>700</option></select>${reset}`), 292)); await page.emulateMedia({ forcedColors: 'active' }); await measure(page)
    const around = async () => { const b = await page.locator('#b').boundingBox(); return page.screenshot({ clip: { x: b.x - 8, y: b.y - 8, width: b.width + 16, height: b.height + 16 } }) }
    const states = { rest: await around() }
    await page.focus('#vb'); await page.keyboard.press('Shift+Tab'); states.focus = await around()
    await page.evaluate(() => { const b = document.getElementById('b'); b.blur(); b.checked = true }); states.ticked = await around()
    expect('forced colours, 8px around the mark: focus and ticked differ from rest', [!states.focus.equals(states.rest), !states.ticked.equals(states.rest)], [true, true])
    const { writeFileSync } = await import('node:fs')
    for (const [k, v] of Object.entries(states)) writeFileSync(`${process.env.SHOTS ?? (await import('node:os')).tmpdir()}/mark-${k}-${engine}-${kit ? 'patched' : 'built'}.png`, v)
  }
})
