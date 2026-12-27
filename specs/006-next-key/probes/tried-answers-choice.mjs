// The choice plan and the refused-control rule of elements/answers.md, tried on a built copy.
// The ring's rule and the dashed rule are style elements, word for word from the plan, in a layer named ins.forced.
import { probe } from './browser.mjs'
import { use, still, differ } from './tried-answers-copy.mjs'

const ringRule = '@layer ins.forced { @media (forced-colors: active) { :not(:focus-visible, :has(:focus-visible)) { outline-style: none } } }'
const dashedRule = '@layer ins.forced { @media (forced-colors: active) { :is(input, select, textarea):is(:user-invalid, [aria-invalid=true], [role=radiogroup][aria-invalid=true] *):not(:focus-visible) { outline-style: dashed } } }'
const group = (attrs) => `<form action="/blank.html"><fieldset ${attrs}><legend>Cook</legend><label><input type="radio" name="a" value="b" required> Baked</label> <label><input type="radio" name="a" value="j"> Jam</label></fieldset><button>Add</button></form>`

await probe('choice, ordinary colours', async ({ page, blank, engine, see, expect }) => {
  const load = async (side, html) => { await use(page, side); await blank(`<style>${still} body{padding:20px}</style>${html}`); await page.evaluate(() => document.fonts.ready) }
  const red = () => page.$$eval('input', (all) => { const p = document.body.appendChild(document.createElement('i')); p.style.color = 'var(--ins-color-danger)'; const c = getComputedStyle(p).color; p.remove(); return all.map((e) => getComputedStyle(e).outlineColor === c) })
  const marked = 'role="radiogroup" aria-invalid="true"'
  await load('before', group(marked)); expect('control: shipped, a marked group draws nothing', await red(), [false, false])
  await load('after', group(marked)); expect('planned: both radio buttons ringed', await red(), [true, true])
  const byServer = await page.locator('fieldset').screenshot()
  await page.locator('input').first().evaluate((e) => e.focus({ focusVisible: true })); see('one focused: which are red', await red())
  await page.locator('input').first().evaluate((e) => { e.blur(); e.closest('fieldset').removeAttribute('aria-invalid') }); expect('mark taken away, rings go', await red(), [false, false])
  await load('after', group('role="radiogroup"')); const sound = await page.locator('fieldset').screenshot()
  await page.click('button'); await page.evaluate(() => document.activeElement.blur())
  expect('server and browser refusals are one picture', await differ(page, byServer, await page.locator('fieldset').screenshot()), 0)
  expect('control: a sound group is another', await differ(page, byServer, sound) > 0, true)
  // Neighbours: rows of .choices, a segmented control, and checkboxes inside no radiogroup.
  for (const [what, html] of [['choices rows', '<fieldset class="choices" role="radiogroup"><legend>By</legend><label><input type="radio" name="c" checked> <span>Name</span> <small>x</small></label><label><input type="radio" name="c"> <span>Grower</span></label></fieldset>'], ['segmented', '<fieldset class="segmented" role="radiogroup"><legend>View</legend><label><input type="radio" name="s" checked> List</label><label><input type="radio" name="s"> Grid</label></fieldset>'], ['sound checkbox and switch', '<label><input type="checkbox" checked> Ripe</label> <label><input type="checkbox" role="switch" checked> Sound</label>']]) {
    const shots = []
    for (const side of ['before', 'after']) { await load(side, html); shots.push(await page.locator('body').screenshot()) }
    expect(`neighbour, ${what}: unchanged`, await differ(page, shots[0], shots[1]), 0)
  }
}, { viewport: { width: 700, height: 500 } })

await probe('forced colours', async ({ page, blank, engine, see, expect }) => {
  const load = async (side, html, rules) => { await use(page, side); await blank(`<style>${rules} ${still} body { padding: 20px; display: grid; gap: 24px; justify-items: start }</style>${html}`); await page.evaluate(() => document.fonts.ready) }
  await load('after', '', '')
  see('the media query matches, and a red text is repainted', await page.evaluate(() => { const i = document.body.appendChild(document.createElement('i')); i.style.color = 'rgb(255, 0, 0)'; return [matchMedia('(forced-colors: active)').matches, getComputedStyle(i).color !== 'rgb(255, 0, 0)'] }))
  if (engine === 'webkit') return
  const around = async (id) => { const r = await page.locator(`#${id}`).boundingBox(); return page.screenshot({ clip: { x: r.x - 7, y: r.y - 7, width: r.width + 14, height: r.height + 14 } }) }
  const focus = (id) => page.$eval(`#${id}`, (e) => e.focus({ focusVisible: true }))
  const kinds = {
    text: (id, a) => `<input id="${id}" size="8" value="Quince" ${a}>`,
    select: (id, a) => `<select id="${id}" ${a}><option>Winter</option></select>`,
    textarea: (id, a) => `<textarea id="${id}" rows="2" cols="10" ${a}>Quince</textarea>`,
    checkbox: (id, a) => `<input id="${id}" type="checkbox" ${a}>`,
    'ticked checkbox': (id, a) => `<input id="${id}" type="checkbox" checked ${a}>`,
    switch: (id, a) => `<input id="${id}" type="checkbox" role="switch" ${a}>`,
    'switch on': (id, a) => `<input id="${id}" type="checkbox" role="switch" checked ${a}>`,
    'radio, marked group': (id, a) => `<span role="radiogroup" ${a}><input id="${id}" type="radio" name="${id}"></span>`,
  }
  for (const [kind, make] of Object.entries(kinds)) for (const [name, rules] of [['ring rule alone', ringRule], ['with dashed', ringRule + dashedRule]]) {
    await load('after', make('sound', '') + make('refused', 'aria-invalid="true"'), rules)
    const sound = await around('sound'), refused = await around('refused')
    await focus('sound'); const focused = await around('sound')
    await focus('refused'); const both = await around('refused')
    const px = [await differ(page, refused, sound), await differ(page, refused, focused), await differ(page, refused, both)]
    see(`${kind}, ${name}: refused against sound, focused neighbour, itself in focus`, px)
    if (name === 'with dashed') expect(`${kind}: all three told`, px.every((n) => n > 20), true)
  }
  // Refused by the browser, with no mark: :user-invalid.
  for (const rules of [ringRule, ringRule + dashedRule]) {
    await load('after', '<form action="/blank.html"><input id="r" type="radio" name="a" required><input id="c" type="checkbox" required><input id="t" required size="8"><button>Add</button></form>', rules)
    const was = await Promise.all(['r', 'c', 't'].map(around))
    await page.click('button'); await page.evaluate(() => document.activeElement.blur())
    const px = []; for (const [i, id] of ['r', 'c', 't'].entries()) px.push(await differ(page, was[i], await around(id)))
    see(`browser's own refusal, ${rules === ringRule ? 'ring rule alone' : 'with dashed'}: radio, checkbox, field`, [await page.$$eval('input', (all) => all.map((e) => e.matches(':user-invalid'))), px])
  }
  // What else the dashed rule reaches: a sound text field inside a refused radiogroup.
  await load('after', '<fieldset role="radiogroup" aria-invalid="true"><label><input type="radio" name="o"> Other</label> <input id="o" aria-label="Which"></fieldset>', ringRule + dashedRule)
  see('sound text field inside a refused radiogroup, outline', await page.$eval('#o', (e) => getComputedStyle(e).outlineStyle))

  // A narrower selector for that rule: the group's mark reaches only its radio buttons.
  const narrow = '@layer ins.forced { @media (forced-colors: active) { :is(:is(input, select, textarea):is(:user-invalid, [aria-invalid=true]), [role=radiogroup][aria-invalid=true] input[type=radio]):not(:focus-visible) { outline-style: dashed } } }'
  await load('after', '<fieldset role="radiogroup" aria-invalid="true"><label><input id="p" type="radio" name="o"> Other</label> <input id="o" aria-label="Which"></fieldset>', ringRule + narrow)
  expect('narrower: the radio is dashed, the sound field is not ringed', await page.$$eval('#p, #o', (all) => all.map((e) => getComputedStyle(e).outlineStyle)), ['dashed', 'none'])

  // The switch: the same control in the same place, turned.
  for (const [side, rules] of [['before', ringRule], ['after', ringRule]]) {
    await load(side, '<div style="width:29px"><input id="s" type="checkbox" role="switch"></div>', rules)
    const set = async (o) => { await page.$eval('#s', (e, o) => { e.checked = !!o.on; e.disabled = !!o.disabled; e.dir = o.dir ?? 'ltr'; o.aria ? e.setAttribute('aria-disabled', 'true') : e.removeAttribute('aria-disabled') }, o); return around('s') }
    const off = await set({}), on = await set({ on: 1 }), rtl = await set({ on: 1, dir: 'rtl' }), dOff = await set({ disabled: 1 }), dOn = await set({ on: 1, disabled: 1 }), aria = await set({ aria: 1 })
    const px = { onOff: await differ(page, on, off), rtlMirrored: await differ(page, on, rtl), disabledOnOff: await differ(page, dOn, dOff), offDisabled: await differ(page, off, dOff), offAriaDisabled: await differ(page, off, aria) }
    see(`switch, ${side}: px`, px)
    see(`switch, ${side}: size, role`, [await page.$eval('#s', (e) => [e.offsetWidth, e.offsetHeight]), await page.locator('#s').ariaSnapshot()])
    expect(side === 'before' ? 'control: shipped, on and off are one picture' : 'planned: on and off differ', px.onOff > 20, side === 'after')
  }
  // Neighbours of the dashed rule: segmented and a choices row in focus, and unfocused but marked.
  const near = '<fieldset class="segmented" id="g"><legend>View</legend><label><input id="l" type="radio" name="s" checked> List</label><label><input type="radio" name="s"> Grid</label></fieldset><fieldset class="choices" id="h"><legend>By</legend><label><input id="n" type="radio" name="c" checked> <span>Name</span></label></fieldset>'
  for (const id of ['l', 'n']) {
    const shots = []
    for (const rules of [ringRule, ringRule + dashedRule]) { await load('after', near, rules); await focus(id); shots.push(await page.locator('body').screenshot()) }
    expect(`neighbour, ${id === 'l' ? 'segmented' : 'choices row'} in focus: the dashed rule changes nothing`, await differ(page, shots[0], shots[1]), 0)
  }
  if (process.env.SHOTS) {
    for (const zoom of ['before', 'after']) {
      await load(zoom, ['', 'checked', 'disabled', 'checked disabled', 'aria-invalid="true"', 'checked aria-invalid="true"'].map((a) => `<label><input type="checkbox" role="switch" ${a}> ${a}</label>`).join('') + Object.entries(kinds).map(([k, make], i) => `<span>${k} ${make('z' + i, 'aria-invalid="true"')}</span>`).join(''), ringRule + dashedRule)
      await focus('z3')
      await page.screenshot({ path: `${process.env.SHOTS}/${engine}-${zoom}.png` })
    }
  }
}, { forcedColors: 'active', viewport: { width: 500, height: 800 }, deviceScaleFactor: 2 })
