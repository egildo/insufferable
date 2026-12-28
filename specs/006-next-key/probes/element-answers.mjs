// The lead's check of the plans in elements/answers.md: field, choice, segmented, choices.
// Each sketch holds its own before and after, so what is proposed there is what runs here. SHOTS=<folder> keeps pictures.
// After building, `--built` holds the kit's own sheet to the plans, and `--ring` with it the rule for a refused control in forced colours.
// Names choose the parts, for whoever built only some: `--built segmented choices`. With none, all four.
// `--pages` compares instead the size of every control on the pages of dev/, today and with the four proposals.
import { readdirSync, readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const parts = process.argv.slice(2).filter((word) => !word.startsWith('--')), wanted = (part) => !parts.length || parts.includes(part)
if (parts.some((part) => !['field', 'choice', 'segmented', 'choices'].includes(part))) throw new Error(`No such part among: ${parts}`)
const built = process.argv.includes('--built'), ringed = process.argv.includes('--ring') || (!built && !parts.length)
const mended = built ? 'before' : 'after' // the side that must be right

const sketch = (name) => `/specs/006-next-key/sketches/${name}.html`
// The rules a sketch proposes, without the @scope that shows both sides, to put on a page of the probe's own.
const proposed = (name) => built ? '' : readFileSync(new URL(`../sketches/${name}.html`, import.meta.url), 'utf8').match(/<style id="proposed">([\s\S]*?)<\/style>/)[1].replaceAll('@scope (.after)', '@media all')
const ring = built && ringed ? '' : '@layer ins.tokens, ins.base, ins.components, ins.forced; @layer ins.forced { @media (forced-colors: active) { :not(:focus-visible, :has(:focus-visible)) { outline-style: none } } }'
const kept = built ? '' : `${ring.slice(0, -3)} :is(input, select, textarea):is(:user-invalid, [aria-invalid=true], [role=radiogroup][aria-invalid=true] [type=radio]) { outline-style: solid } } }`
const still = '* { transition: none !important; caret-color: transparent !important }'
const width = (page, selector) => page.$eval(selector, (e) => Math.round(e.getBoundingClientRect().width))
const differ = (page, a, b) => page.evaluate(async (two) => {
  const [p, q] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }))
  let n = 0; for (let k = 0; k < p.length; k += 4) if (Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 60) n++
  return n
}, [a.toString('base64'), b.toString('base64')])

if (process.argv.includes('--pages')) {
  const all = ['field', 'choice', 'segmented', 'choices'].map(proposed).join('\n')
  // These two draw themselves late, by script, and cannot be compared at a given moment.
  const pages = readdirSync(new URL('../../../dev/', import.meta.url)).filter((file) => file.endsWith('.html') && !['density.html', 'shadow.html'].includes(file))
  await probe('the pages of dev/', async ({ page, base, engine, see, expect }) => {
    for (const wide of [1280, 320]) {
      await page.setViewportSize({ width: wide, height: 900 })
      const moved = {}
      for (const file of pages) {
        await page.goto(`${base}/dev/${file}`); await page.evaluate(() => document.fonts.ready)
        const sizes = () => page.$$eval('input, select, textarea, fieldset, button, label', (found) => found.map((e) => { const r = e.getBoundingClientRect(); return `${e.localName} ${Math.round(r.width)}x${Math.round(r.height)}` }))
        const before = await sizes()
        await page.evaluate((css) => document.head.appendChild(document.createElement('style')).append(css), `${still} ${all}`)
        const after = await sizes(), changed = before.flatMap((was, i) => was === after[i] ? [] : `${was} -> ${after[i]}`)
        if (changed.length) moved[file] = [...new Set(changed)]
      }
      see(`changed at ${wide}`, moved)
      expect(`pages that change at ${wide}`, Object.keys(moved), engine === 'webkit' ? ['field.html', 'listbox.html', 'segmented.html'] : ['field.html', 'segmented.html'])
    }
  })
  process.exit()
}

await probe('ordinary colours', async ({ page, base, blank, engine, see, expect }) => {
  const open = async (name) => { await page.goto(base + sketch(name)); await page.addStyleTag({ content: still }); await page.evaluate(() => document.fonts.ready); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${engine}-${name}.png`, fullPage: true }) }
  const past = (side) => page.$$eval(`.${side} .box`, (boxes) => boxes.map((b) => { const right = b.getBoundingClientRect().right; return Math.max(0, ...[...b.querySelectorAll('input, select, textarea, fieldset')].map((e) => Math.round(e.getBoundingClientRect().right - right))) }))

  const size = (side, n) => page.locator(`.${side} fieldset`).nth(n).evaluate((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height].map((v) => Math.round(v * 10) / 10) })

  if (wanted('field')) {
  await open('field')
  see('field: px past the 320 and the 180 box, before and after', [await past('before'), await past('after')])
  if (!built) expect('field, before: something leaves the 180 box', (await past('before'))[1] > 0, true)
  if (!built) expect('field, before: a long select leaves the 320 box', (await past('before'))[0] > 0, engine !== 'chromium')
  expect('field, after: nothing leaves either', await past(mended), [0, 0])
  const prose = 'The paste sets harder in a cold room, and the jars must be warm before it is poured, or the glass will crack along the shoulder.'
  for (const [what, cell, changes] of [['named by aria-label', '<input id="x" aria-label="Kg">', false], ['inside its label', '<label>Kg <input id="x"></label>', true]]) {
    const got = []
    for (const css of ['', proposed('field')]) { await blank(`<style>${css}</style><div style="width: 500px"><table><tr><td>${cell}</td><td>${prose}</td></tr></table></div>`); await page.evaluate(() => document.fonts.ready); got.push(await width(page, '#x')) }
    see(`field in a crowded table, ${what}: width before and after`, got)
    if (!built) expect(`field in a crowded table, ${what}: gives way`, got[0] !== got[1], changes)
  }
  const row = '<div style="display: flex; gap: 8px; width: 200px"><input id="x" type="date"><select id="y"><option>Autumn</option></select><button>Add this variety</button></div>', squeezed = []
  for (const css of ['', proposed('field')]) { await blank(`<style>${css}</style>${row}`); await page.evaluate(() => document.fonts.ready); squeezed.push([await width(page, '#x'), await width(page, '#y'), await page.$eval('div', (e) => e.scrollWidth)]) }
  see('field in a row of 200 px that cannot wrap: date, select, what the row holds; before and after', squeezed)
  expect('field, after: that row holds what is in it', squeezed[1][2] <= 200, true)
  // The lesser rule, which would spare that row: shrink only in a label, limit everywhere. A field alone in a narrow grid then leaves it.
  const bare = [], lesser = ':is(input, select, textarea) { max-inline-size: 100% } label > :is(input, select, textarea) { min-inline-size: 0 }'
  for (const css of [lesser, proposed('field')]) { await blank(`<style>${css}</style><div style="display: grid; width: 180px"><select><option>Late autumn, after the first hard frost, the quinces stored down in the cellar</option></select><input></div>`); await page.evaluate(() => document.fonts.ready); bare.push(await page.$eval('div', (box) => Math.max(...[...box.children].map((e) => Math.round(e.getBoundingClientRect().right - box.getBoundingClientRect().right))))) }
  see('field alone in a grid of 180 px, px past it: shrinking only in a label, and as proposed', bare)
  if (!built) expect('field, the lesser rule: it leaves the grid', bare[0] > 0, true)
  expect('field, after: it does not', bare[1] <= 0, true)
  // A closed select, a long word that cannot break. The sketch does not hold this rule: with --built alone.
  if (built) {
    const long = `<label>Season <select><option>${'Quittenbrot'.repeat(5)}</option></select></label>`, size = page.viewportSize()
    for (const [wide, html] of [[320, long], [1280, `<div style="display: grid; grid-template-columns: 1fr 1fr">${long}<span></span></div>`.replace('Quittenbrot'.repeat(5), 'Quittenbrot'.repeat(30))]]) {
      await page.setViewportSize({ width: wide, height: 600 }); await blank(html); await page.evaluate(() => document.fonts.ready)
      expect(`field, a closed select with a long word, ${wide} px: [the page is no wider, the columns are even]`, await page.evaluate(() => { const grid = document.querySelector('div'); return [document.documentElement.scrollWidth <= innerWidth, !grid || new Set(getComputedStyle(grid).gridTemplateColumns.split(' ').map(parseFloat).map(Math.round)).size === 1] }), [true, true])
    }
    await page.setViewportSize(size)
  }
  }

  if (wanted('choice')) {
  await open('choice')
  const rings = (side) => page.$$eval(`.${side} fieldset input`, (all) => { const why = getComputedStyle(document.querySelector('small.why')).color; return all.map((e) => getComputedStyle(e).outlineColor === why) })
  if (!built) expect('choice, before: the marked group rings nothing', await rings('before'), [false, false])
  expect('choice, after: it rings both radio buttons', await rings(mended), [true, true])
  await page.locator(`.${mended} fieldset input`).first().focus()
  if (engine !== 'webkit') expect('choice, after: the one in focus keeps the accent ring', await page.evaluate(() => { document.activeElement.focus({ focusVisible: true }) }).then(() => rings(mended)), [false, true])
  const radios = (group) => `<form action="/blank.html"><fieldset ${group}><legend>Cook</legend><label><input type="radio" name="a" required> Baked</label> <label><input type="radio" name="a"> Jam</label></fieldset><button>Add</button></form>`
  const look = async (group, press) => { await blank(`<style>${proposed('choice')}${still}</style>${radios(group)}`); if (press) { await page.click('button'); await page.evaluate(() => document.activeElement.blur()) } return page.locator('fieldset').screenshot() }
  const byServer = await look('role="radiogroup" aria-invalid="true"'), byBrowser = await look('role="radiogroup"', true), sound = await look('role="radiogroup"')
  expect('choice, after: refused by the server and by the browser look the same', await differ(page, byServer, byBrowser), 0)
  expect('choice, control: a sound group is another picture', await differ(page, byServer, sound) > 0, true)
  // A question may hold more than its radio buttons. The mark on the group is about them alone.
  await blank(`<style>${proposed('choice')}${still}</style><fieldset role="radiogroup" aria-invalid="true"><legend>Cook</legend><label><input type="radio" name="a"> Another way</label> <label>Which? <input></label> <label><input type="checkbox"> Tell me later</label></fieldset>`)
  expect('choice, after: in a marked group the radio button alone is ringed', await page.evaluate(() => { const i = document.body.appendChild(document.createElement('i')); i.style.color = 'var(--ins-color-danger)'; const red = getComputedStyle(i).color; return [...document.querySelectorAll('input')].map((e) => getComputedStyle(e).outlineColor === red) }), [true, false, false])
  }

  if (wanted('segmented')) {
  await open('segmented')
  const clipped = (side) => page.$$eval(`.${side} fieldset`, (all) => all.map((f) => { const g = f.getBoundingClientRect(); return [...f.querySelectorAll('label')].filter((l) => { const r = l.getBoundingClientRect(); return r.right > g.right + 0.5 || r.left < g.left - 0.5 }).length }).slice(0, 4))
  see('segmented: clipped segments, before', await clipped('before'))
  if (!built) expect('segmented, before: five words and German lose something', (await clipped('before')).slice(0, 2).every(Boolean), true)
  expect('segmented, after: nothing is clipped', await clipped(mended), [0, 0, 0, 0])
  expect('segmented: List and Grid as before', await size('after', 3), await size('before', 3))
  // Sizes alone would pass here: a segment that takes a second row keeps its own. So its place is read too.
  const beside = async (css, wide) => { await page.setViewportSize({ width: wide, height: 640 }); await page.goto(`${base}/dev/segmented.html`); if (css) await page.addStyleTag({ content: css }); await page.evaluate(() => document.fonts.ready); return page.$$eval('#states fieldset', (all) => all.filter((f) => { const [one, two] = [...f.querySelectorAll('label')].map((l) => l.getBoundingClientRect().y); return one === two }).length) }
  const alone = 'fieldset.segmented { flex-wrap: wrap }'
  for (const wide of [320, 1100]) {
    const got = [await beside('', wide), await beside(alone, wide), await beside(proposed('segmented'), wide)]
    see(`segmented: of the four groups in the state table of its page at ${wide}, those on one row: shipped, wrap alone, proposed`, got)
    if (!built) expect(`segmented: wrap alone puts List over Grid at ${wide}`, got[1] < 4, true)
    expect(`segmented: shipped and proposed do not at ${wide}`, [got[0], got[2]], [4, 4])
  }
  // A repair of wave 2, which the sketch does not hold: with --built alone.
  if (built) {
    await page.setViewportSize({ width: 1280, height: 640 })
    const group = '<fieldset class="segmented"><legend>View</legend><label><input type="radio" name="v" checked> List</label><label><input type="radio" name="v"> Grid</label></fieldset>'
    const long = 'Everything that was picked, weighed and put down in the cellar this autumn, with the day it was done and the hands that did it, row by row, shelf by shelf'
    const rows = async (html) => { await blank(html); await page.evaluate(() => document.fonts.ready); return page.$$eval('label', (all) => new Set(all.map((l) => Math.round(l.getBoundingClientRect().y))).size) }
    const past = () => page.$eval('div', (row) => Math.max(0, Math.round(row.scrollWidth - row.clientWidth)))
    const six = `<fieldset class="segmented"><legend>When</legend>${['Spring', 'Summer', 'Early autumn', 'Late autumn', 'Winter', 'All year'].map((word) => `<label><input type="radio" name="w"> ${word}</label>`).join('')}</fieldset>`
    await blank(`<div style="display: flex; gap: 8px; width: 320px"><h2>${long}</h2>${six}</div>`); expect('six segments beside a long heading at 320: past the row', await past(), 0)
    await blank(`<div style="display: flex; gap: 8px; width: 320px"><span>Season</span>${six}</div>`); expect('six segments beside a word at 320: past the row', await past(), 0)
    expect('the group told not to shrink, beside a long heading at 1280: rows', await rows(`<div style="display: flex; gap: 8px"><h2>${long}</h2>${group.replace('class="segmented"', 'class="segmented" style="flex-shrink: 0"')}</div>`), 1)
    expect('segmented alone in a narrow box and a narrow flex row: rows', [await rows(`<div style="width: 80px">${group}</div>`), await rows(`<div style="display: flex; width: 80px">${group}</div>`)], [2, 2])
  }
  await page.setViewportSize({ width: 1100, height: 900 })
  }

  if (wanted('choices')) {
  await open('choices')
  if (!built) expect('choices, before: a long selector widens the group', await width(page, '.before fieldset') > 240, true)
  expect('choices, after: the group keeps to its box', await width(page, `.${mended} fieldset`) <= 240, true)
  const grey = (side) => page.$eval(`.${side} label:has(:disabled)`, (l) => getComputedStyle(l).color === getComputedStyle(l.querySelector('small')).color)
  if (!built) expect('choices, before: a disabled row is half grey', await grey('before'), false)
  expect('choices, after: it is all grey', await grey(mended), true)
  expect('choices: ordinary rows, of checkboxes, as before', await size('after', 1), await size('before', 1))
  const lines = (side) => page.$eval(`.${side} fieldset:has([name^=beside])`, (f) => [Math.round(f.getBoundingClientRect().width), ...[...f.querySelectorAll('small code')].map((e) => { const n = e.firstChild, text = n.data, tops = [...text].map((_, i) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return Math.round(r.getClientRects()[0].top) }); return [...text].map((c, i) => i && tops[i] > tops[i - 1] ? `/${c}` : c).join('') })])
  see('choices: beside prose, the width of the group and where the selectors break, before and after', [await lines('before'), await lines('after')])
  }
}, { viewport: { width: 1100, height: 900 } })

await probe('forced colours, emulated', async ({ page, blank, engine, see, expect }) => {
  const around = async (id) => { const r = await page.locator(`#${id}`).boundingBox(); return page.screenshot({ clip: { x: r.x - 7, y: r.y - 7, width: r.width + 14, height: r.height + 14 } }) }
  const sizes = () => page.$$eval('input, fieldset', (all) => all.map((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)}` }))

  // A refused control beside the one that has the focus. `kept` is the shared ring rule as first drawn, which spares a refused control.
  const one = { field: (id, a) => `<input id="${id}" size="8" value="Quince" ${a}>`, checkbox: (id, a) => `<input id="${id}" type="checkbox" ${a}>`, switch: (id, a) => `<input id="${id}" type="checkbox" role="switch" ${a}>`, 'radio in a marked group': (id, a) => `<span role="radiogroup" ${a}><input id="${id}" type="radio"></span>` }
  if (ringed) for (const [kind, make] of Object.entries(one)) for (const [name, rule] of [['ring spared', kept], ['dashed', `${ring} ${proposed('field')}`]].slice(built ? 1 : 0)) {
    await blank(`<style>${rule} ${proposed('choice')} ${still} body { padding: 20px; display: grid; gap: 24px; justify-items: start }</style>${make('sound', '')}${make('refused', 'aria-invalid="true"')}`)
    await page.evaluate(() => document.fonts.ready)
    const sound = await around('sound'), refused = await around('refused')
    await page.evaluate(() => sound.focus({ focusVisible: true })); const focused = await around('sound')
    await page.evaluate(() => refused.focus({ focusVisible: true })); const both = await around('refused')
    const px = { 'from sound': await differ(page, refused, sound), 'from a focused neighbour': await differ(page, refused, focused), 'from itself in focus': await differ(page, refused, both) }
    see(`${kind}, ${name}: refused told`, px)
    if (name === 'dashed') expect(`${kind}, dashed: told from all three`, Object.values(px).every((n) => n > 20), true)
    else if (engine === 'firefox') expect(`${kind}, ring spared: focus on a refused one shows nothing`, px['from itself in focus'], 0)
  }

  // In a refused question, the sound text field beside the radio buttons is left alone. A rule that reached all the group holds would dash it.
  if (ringed) for (const [name, reach, both] of [['its radio buttons', '[type=radio]', ['dashed', 'none']], ['all it holds', '*', ['dashed', 'dashed']]].slice(0, built ? 1 : 2)) {
    await blank(`<style>${ring} ${proposed('field').replace('[aria-invalid=true] [type=radio]', `[aria-invalid=true] ${reach}`)}</style><fieldset role="radiogroup" aria-invalid="true"><label><input type="radio" name="a"> Another way</label> <input aria-label="Which?"></fieldset>`)
    expect(`the group's mark reaching ${name}: radio button and sound field`, await page.$$eval('input', (all) => all.map((e) => getComputedStyle(e).outlineStyle)), both)
  }

  // The same control in the same place, turned, so that nothing but the state can differ.
  if (wanted('choice') || wanted('segmented')) for (const [name, css, told] of [['as shipped', ring, false], ['proposed', `${ring} ${proposed('choice')} ${proposed('segmented')}`, true]].slice(built ? 1 : 0)) {
    await blank(`<style>${css} ${still} body { padding: 20px } #at { position: absolute; inset: 20px auto auto 20px; inline-size: 29px }</style>
      <div id="at"><input id="s" type="checkbox" role="switch"></div>
      <fieldset class="segmented" style="margin-block-start: 60px"><legend>View</legend><label id="one"><input type="radio" name="a"> List</label><label><input type="radio" name="a"> Grid</label></fieldset>`)
    await page.evaluate(() => document.fonts.ready)
    const at = () => page.screenshot({ clip: { x: 14, y: 14, width: 44, height: 34 } }), part = () => page.locator('#one').screenshot()
    const off = await at(), clear = await part(), size = await sizes()
    await page.evaluate(() => { s.checked = true; document.querySelector('#one input').checked = true })
    const on = await at(), chosen = await part()
    await page.evaluate(() => { document.getElementById('at').dir = 'rtl'; document.querySelector('fieldset').disabled = true })
    const rtl = await at(), disabled = await part()
    const px = { switch: await differ(page, on, off), segment: await differ(page, chosen, clear), 'segment, disabled': await differ(page, chosen, disabled) }
    see(`${name}: px that tell the state`, px)
    see(`${name}: sizes`, size)
    if (wanted('choice')) expect(`${name}: the switch tells`, px.switch > 20, told)
    if (wanted('segmented')) expect(`${name}: the segment tells`, px.segment > 20, told)
    if (wanted('segmented')) see(`${name}: the words of a disabled segment, and of the page`, await page.evaluate(() => [document.querySelector('#one'), document.body].map((e) => getComputedStyle(e).color)))
    if (told && wanted('choice')) {
      expect('right to left, the tick is not mirrored', await differ(page, on, rtl), 0)
      expect('the switch keeps its size', await page.$eval('#s', (e) => [e.offsetWidth, e.offsetHeight]), [29, 16])
      expect('and its role', (await page.locator('#s').ariaSnapshot()).includes('switch'), true)
    }
  }
}, { engines: ['chromium', 'firefox'], forcedColors: 'active', viewport: { width: 600, height: 500 }, deviceScaleFactor: 2 })
