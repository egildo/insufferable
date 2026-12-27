// Choice rows: four ways of naming a row, rows of checkboxes, an aria-disabled row and a narrow one.
// The tree read in Chromium is the engine's own (debugging protocol). ariaSnapshot in Firefox and WebKit is
// Playwright's reading of the page, and shows names only. Screenshots go to the temporary folder it prints.
import { mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const shots = join(tmpdir(), 'element-choices'); mkdirSync(shots, { recursive: true })
console.log(`screenshots: ${shots}`)

// [value, title, explanation, count]
const sets = {
  plain: [['hard', 'Hard', 'one goes into the other'], ['clearance', 'Clearance', 'nearer than a distance'], ['duplicates', 'Duplicates', 'the same thing twice']],
  kit: [['this', 'This paragraph', '<code>#riepilogo-s1-p2</code>', '1'], ['name', 'By name', '<code>#riepilogo-s1 p</code>', '4']],
}

function row(way, group, [value, title, why, count], { type = 'radio', attrs = '', unit = '' } = {}) {
  const t = `${group}-${value}-t`, d = `${group}-${value}-d`, n = `${group}-${value}-n`
  const by = count ? `${d} ${n}` : d
  const aria = { a: '', b: ` aria-labelledby="${t}" aria-describedby="${by}"`, c: ` aria-describedby="${by}"`, d: ` aria-describedby="${by}"` }[way]
  const input = `<input type="${type}" name="${group}" value="${value}"${aria}${attrs}>`
  const id = (x, ways) => ways.includes(way) ? ` id="${x}"` : ''
  const span = `<span${id(t, 'b')}>${title}</span>`
  const small = `<small${id(d, 'bcd')}>${why}</small>`
  const data = count ? `<data${id(n, 'bcd')} value="${count}">${count}${unit}</data>` : ''
  return way === 'd' ? `<label>${input} ${span}</label> ${small} ${data}` : `<label>${input} ${span} ${small} ${data}</label>`
}
const set = (way, group, rows, o) => `<fieldset class="choices"><legend>${group}</legend>${rows.map((r) => row(way, group, r, o)).join('\n')}</fieldset>`
const page20 = (html) => `<form style="inline-size: 24rem">${html}</form>`

async function radios(page) {
  const cdp = await page.context().newCDPSession(page)
  const { nodes } = await cdp.send('Accessibility.getFullAXTree')
  await cdp.detach()
  return nodes.filter((n) => !n.ignored && ['radio', 'checkbox'].includes(n.role?.value)).map((n) => [n.name?.value ?? '', n.description?.value ?? ''])
}

await probe('1: four ways of naming', async ({ page, blank, engine, see, expect, ax }) => {
  for (const [content, rows] of Object.entries(sets)) for (const way of 'abcd') {
    const tag = `${content} (${way})`
    const load = () => blank(page20(set(way, 'g', rows)))
    await load()
    if (engine === 'chromium') see(`${tag} tree [name, description]`, await radios(page))
    else see(`${tag} snapshot`, (await ax('fieldset')).replace(/\n/g, ' | '))
    const checked = () => page.isChecked('input >> nth=0')
    const clicks = {}
    for (const [part, sel] of [['title', 'span'], ['explanation', 'small'], ['count', 'data']]) {
      if (part === 'count' && !rows[0][3]) continue
      await load(); await page.locator(sel).first().click(); clicks[part] = await checked()
    }
    expect(`${tag} click chooses`, clicks, Object.fromEntries(Object.keys(clicks).map((k) => [k, k === 'title' || way !== 'd'])))
    // select the explanation by dragging across it, copy, paste
    await load(); await blank(page20(set(way, 'g', rows)) + '<textarea></textarea>')
    const small = page.locator('small').first()
    const box = await small.evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height } })
    await page.mouse.move(box.x + 1, box.y + box.h / 2); await page.mouse.down(); await page.mouse.move(box.x + box.w, box.y + box.h / 2, { steps: 8 }); await page.mouse.up()
    const selected = await page.evaluate(() => String(getSelection()))
    const chose = await checked()
    await page.keyboard.press('ControlOrMeta+c'); await page.focus('textarea'); await page.keyboard.press('ControlOrMeta+v')
    see(`${tag} drag across explanation`, { selected, pasted: await page.inputValue('textarea'), rowGotChosen: chose })
    await load(); await page.locator('input').nth(1).check()
    expect(`${tag} sent`, await page.evaluate(() => [...new FormData(document.forms[0])].join()), `g,${rows[1][0]}`)
  }
  // drawing
  await blank([...'abcd'].map((w) => `<p>(${w})</p>` + page20(set(w, `g${w}`, sets.kit).replace('value="this"', 'value="this" checked'))).join(''))
  await page.screenshot({ path: join(shots, `naming-${engine}.png`), fullPage: true })
  see('small: offset from its row\'s left, (a) and (d)', await page.$$eval('fieldset', (all) => [all[0], all[3]].map((f) => Math.round(f.querySelector('small').getBoundingClientRect().x - f.querySelector('label').getBoundingClientRect().x))))
  // price per row
  const cost = (way) => sets.kit.map((r) => row(way, 'clashkind', r).length - row('a', 'clashkind', r).length)
  see('extra characters per row over (a), ids like clashkind-name-d', { b: cost('b'), c: cost('c'), d: cost('d') })
  // two groups reusing the ids
  const two = (second) => page20(set('b', 'g', sets.plain) + set('b', 'g', second).replaceAll('name="g"', 'name="h"'))
  await blank(two(sets.plain.map(([v, t, w]) => [v, `Second ${t}`, `second: ${w}`])))
  if (engine === 'chromium') see('reused ids, the second group', (await radios(page)).slice(3))
  else see('reused ids, snapshot of the second group', (await page.locator('fieldset').nth(1).ariaSnapshot()).replace(/\n/g, ' | '))
  // control: a slip in the id
  await blank(page20(set('b', 'g', sets.plain)).replace('aria-labelledby="g-hard-t"', 'aria-labelledby="g-hrad-t"').replace('aria-describedby="g-clearance-d"', 'aria-describedby="g-claerance-d"'))
  if (engine === 'chromium') see('control, one labelledby and one describedby point nowhere', await radios(page))
  else see('control, snapshot', (await ax('fieldset')).replace(/\n/g, ' | '))
  // the count with a unit
  for (const way of 'ab') {
    await blank(page20(set(way, 'g', sets.kit, { unit: ' matches' })))
    if (engine === 'chromium') see(`(${way}) count written "4 matches"`, await radios(page))
    if (way === 'a') await page.screenshot({ path: join(shots, `unit-${engine}.png`), fullPage: true })
  }
})

const states = [
  ['plain', '', ''], ['ticked', ' checked', ''], ['ticked2', ' checked', ''], ['disabled', ' disabled', ''], ['tickedDisabled', ' checked disabled', ''],
  ['mixed', '', 'mixed'], ['mixedTicked', ' checked', 'mixed'], ['refused', ' aria-invalid="true"', ''], ['ariaDisabled', ' aria-disabled="true"', ''], ['ariaDisabledTicked', ' aria-disabled="true" checked', ''],
  ['long', '', ''],
]
const boxes = (type, group, extra = '') => `<form id="${group}" ${extra} style="inline-size: 20rem"><fieldset class="choices"><legend>${type}</legend>${states.map(([v, attrs, mixed], i) =>
  `<label><input type="${type}" name="${type === 'radio' ? `${group}${i}` : group}" value="${v}"${attrs}${mixed ? ' data-mixed' : ''}> <span>${v === 'long' ? 'A title long enough to wrap onto a second line in this box' : v}</span> <small>what it does</small> <data value="4">4</data></label>`).join('')}</fieldset></form>`
const mix = (page) => page.$$eval('[data-mixed]', (all) => all.forEach((i) => { i.indeterminate = true }))
const paint = (page, id) => page.$$eval(`#${id} label`, (all) => Object.fromEntries(all.map((l) => {
  const i = l.querySelector('input'), s = (e) => getComputedStyle(e)
  return [i.value, { bg: s(l).backgroundColor, text: s(l).color, why: s(l.querySelector('small')).color, ring: `${s(i).outlineColor} ${s(i).outlineStyle}` }]
})))

await probe('2 and 3: rows of checkboxes, aria-disabled', async ({ page, blank, engine, see, expect }) => {
  await blank(boxes('radio', 'r') + boxes('checkbox', 'c'))
  await mix(page)
  const r = await paint(page, 'r'), c = await paint(page, 'c')
  expect('checkbox rows are painted as radio rows are', c, r)
  see('paint, checkbox rows', c)
  expect('control: a ticked row differs from a plain one', c.ticked.bg !== c.plain.bg, true)
  await page.screenshot({ path: join(shots, `rows-${engine}.png`), fullPage: true })
  await page.evaluate(() => { document.documentElement.dir = 'rtl' })
  await page.screenshot({ path: join(shots, `rows-rtl-${engine}.png`), fullPage: true })
  see('rtl: mark right of the title, count left of it', await page.$$eval('#c label', (all) => all.every((l) => { const x = (s) => l.querySelector(s).getBoundingClientRect().x; return x('input') > x('span') && x('data') < x('span') })))

  // keyboard, against native checkboxes outside the rows
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  await blank(`${boxes('checkbox', 'c')}<form id="o">${['plain', 'ticked', 'plain2'].map((v) => `<label><input type="checkbox" name="o" value="${v}" ${v === 'ticked' ? 'checked' : ''}> ${v}</label>`).join('')}</form>`)
  for (const id of ['c', 'o']) {
    await page.focus(`#${id} input`)
    const at = () => page.evaluate(() => document.activeElement.value)
    const ticks = () => page.$$eval(`#${id} input`, (all) => all.filter((i) => i.checked).map((i) => i.value))
    const before = await ticks(), stops = [await at()]
    for (let i = 0; i < 2; i++) { await page.keyboard.press(tab); stops.push(await at()) }
    see(`${id}: Tab stops in order`, stops)
    await page.focus(`#${id} input`)
    for (const k of ['ArrowDown', 'ArrowRight']) await page.keyboard.press(k)
    expect(`${id}: arrows leave focus and ticks`, [await at(), await ticks()], [stops[0], before])
    await page.keyboard.press('Space')
    expect(`${id}: Space ticks, the others stay`, await ticks(), ['plain', ...before])
    see(`${id}: sent`, await page.evaluate((id) => new FormData(document.getElementById(id)).getAll(id), id))
  }
  // focus ring from the keyboard, radio and checkbox
  const ring = async (type) => {
    await blank(`<button>before</button>${boxes(type, 'k')}`)
    await page.focus('button'); await page.keyboard.press(tab)
    await page.locator('fieldset').screenshot({ path: join(shots, `focus-${type}-${engine}.png`) })
    return page.evaluate(() => { const s = getComputedStyle(document.activeElement); return `${document.activeElement.type} ${s.outlineColor} ${s.outlineStyle} ${s.outlineWidth}` })
  }
  see('focus ring', [await ring('radio'), await ring('checkbox')])

  // can an aria-disabled row still be chosen?
  for (const type of ['radio', 'checkbox']) {
    await blank(boxes(type, 'a'))
    await page.locator('input[value=ariaDisabled]').locator('xpath=..').locator('span').click({ force: true }) // Playwright would wait: it counts aria-disabled as disabled
    expect(`${type}: a click on an aria-disabled row chooses it`, await page.isChecked('input[value=ariaDisabled]'), true)
  }

  // forced colours
  if (engine !== 'webkit') {
    await page.emulateMedia({ forcedColors: 'active' })
    await blank(boxes('radio', 'r') + boxes('checkbox', 'c')); await mix(page)
    const f = await paint(page, 'c')
    see('forced colours: ground of plain, ticked, disabled, tickedDisabled', [f.plain.bg, f.ticked.bg, f.disabled.bg, f.tickedDisabled.bg])
    await page.screenshot({ path: join(shots, `forced-${engine}.png`), fullPage: true })
  }
})

await probe('3: a narrow box', async ({ page, blank, engine, see }) => {
  const long = {
    'selector with spaces': '#riepilogo > section:nth-of-type(1) p',
    'hyphenated id': '#riepilogo-sottosezione-introduttiva-paragrafo-2',
    'unbroken: class with underscores': 'section.paragrafi_introduttivi_della_sottosezione',
  }
  const one = (sel) => `<div style="inline-size: 240px"><fieldset class="choices"><legend>Amend</legend><label><input type="radio" name="n" checked> <span>By name</span> <small><code>${sel}</code></small> <data value="4">4</data></label></fieldset></div>`
  const measure = () => page.evaluate(() => ({ box: 240, fieldset: Math.round(document.querySelector('fieldset').getBoundingClientRect().width), row: Math.round(document.querySelector('label').getBoundingClientRect().width), countRightEdge: Math.round(document.querySelector('data').getBoundingClientRect().right - document.querySelector('div').getBoundingClientRect().left) }))
  for (const [kind, sel] of Object.entries(long)) {
    await blank(one(sel)); see(kind, await measure())
    await page.screenshot({ path: join(shots, `narrow-${kind.split(/\W/)[0]}-${engine}.png`) })
  }
  await blank(one(long['unbroken: class with underscores']))
  await page.addStyleTag({ content: 'fieldset.choices{min-inline-size:0;grid-template-columns:minmax(0,1fr)} fieldset.choices>label{grid-template-columns:auto minmax(0,1fr) auto} small{overflow-wrap:anywhere}' })
  see('unbroken, with min-width and wrapping set in the probe (what a repair would take)', await measure())
})
