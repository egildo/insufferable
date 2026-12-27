// recipes/refused-and-corrected.html as corrected, and the code printed in recipes/refused-and-corrected.md, read from that file.
// Controls, each of which must come out the other way: BREAK=input (nothing rechecks on input), BREAK=click (pairs not checked before sending), BREAK=server (the server's answer is not compared), BREAK=late (the answer compared is the present one, not the one sent).
import { existsSync, readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const at = (name) => new URL(`../recipes/refused-and-corrected.${name}`, import.meta.url)
const path = '/specs/006-next-key/recipes/refused-and-corrected.html'
const breaks = {
  input: ["document.addEventListener('input', ({ target }) => tellAll(target.form))", ''],
  click: ["form.addEventListener('click', agree)", ''],
  server: ['same ? refused.words', 'refused ? refused.words'],
  late: ['answer: answerTo(question, sent)', 'answer: answerTo(question, new FormData(question.form))'],
}[process.env.BREAK]
const cut = (text) => { if (!breaks) return text; if (!text.includes(breaks[0])) throw new Error('the break did not apply'); return text.replace(...breaks) }
const file = cut(readFileSync(at('html'), 'utf8'))
const blocks = existsSync(at('md')) ? [...readFileSync(at('md'), 'utf8').matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1]) : []
const shots = process.env.SHOTS

await probe('the specimen', async ({ page, base, engine, see, expect }) => {
  await page.route('**' + path, (route) => route.fulfill({ body: file, contentType: 'text/html' }))
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  const tree = async (selector) => {
    const { root } = await cdp.send('DOM.getDocument')
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector })
    const { nodes: [n] } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })
    return [n.role?.value, n.description?.value ?? '', n.properties?.find((p) => p.name === 'invalid')?.value.value ?? 'none']
  }
  const open = async () => {
    await page.goto(base + path)
    await page.evaluate(() => { window.sent = 0; document.addEventListener('submit', (e) => { e.preventDefault(); sent++ }) })
  }
  const field = (name, form = '#batch') => page.locator(`${form} [name=${name}]`).first()
  const press = (form = '#batch') => page.locator(`${form} button:not([type])`).click()
  const whys = (form = '#batch') => page.locator(form).evaluate((f) => [...f.querySelectorAll('.why')].filter((n) => n.checkVisibility()).map((n) => n.textContent))
  const marks = (form = '#batch') => page.locator(form).evaluate((f) => [...f.querySelectorAll('[aria-invalid=true]')].map((e) => e.name || 'group'))
  const type = async (name, text, form) => { await field(name, form).focus(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Backspace'); if (text) await page.keyboard.type(text) }
  const date = async (name, iso) => {
    const [y, m, d] = iso.split('-')
    await field(name).focus(); await page.keyboard.type(m + d + y)
    if (await field(name).inputValue() !== iso) { see(`${name} typed gave`, await field(name).inputValue()); await field(name).fill(iso) }
  }
  const fillRest = async () => { await type('name', 'Orchard'); await type('crates', '3'); await type('email', 'a@x.it'); await type('again', 'a@x.it'); await field('variety').selectOption({ index: 1 }); await field('how').check(); await field('checked').check() }

  console.log(' -- refused')
  await open(); await press()
  expect('nine marks', await marks(), ['name', 'crates', 'email', 'again', 'picked', 'cook', 'variety', 'group', 'checked'])
  expect('nine reasons', (await whys()).length, 9)
  expect('first is ours', (await whys())[0], 'Give the batch a name.')
  expect('focus', await page.evaluate(() => document.activeElement.name), 'name')
  if (shots) await page.screenshot({ path: `${shots}/${engine}.png`, fullPage: true })
  if (cdp) {
    see('tree: name', await tree('#batch [name=name]'))
    see('tree: crates', await tree('#batch [name=crates]'))
    see('tree: group', await tree('#batch fieldset[role=radiogroup]'))
    see('tree: first radio', await tree('#batch [name=how]'))
  }

  console.log(' -- repaired')
  for (const [value, want] of [['25', 'Choose at most 8 crates.'], ['1.5', 'Count whole crates.'], ['', 'Say how many crates.'], ['5', '']]) {
    await type('crates', value)
    expect(`crates ${value || 'empty'}`, await field('crates').evaluate((e) => document.getElementById(e.getAttribute('aria-describedby').split(' ').at(-1)).textContent), want)
  }
  await type('crates', '1e'); see('crates 1e', [await field('crates').evaluate((e) => [e.validity.badInput, e.validity.valueMissing]), (await whys())[1]])
  await type('crates', '5')
  if (cdp) { expect('tree: only the hint again', await tree('#batch [name=crates]'), ['spinbutton', 'Whole crates, from 1 to 8.', 'false']) }
  await fillRest(); await date('picked', '2026-10-03'); await date('cook', '2026-10-01')
  expect('only the pair is left', await marks(), ['cook'])
  await field('how').focus()
  await date('picked', '2026-09-30')
  expect('first date repaired, nothing left', [await marks(), await whys()], [[], []])
  await press(); expect('sent', await page.evaluate(() => sent), 1)

  console.log(' -- a pair changed by a script, then Add')
  await page.evaluate(() => { document.forms.batch.elements.picked.value = '2026-12-01' })
  await press(); expect('refused before sending', [await page.evaluate(() => sent), await marks()], [1, ['cook']])
  await page.evaluate(() => { document.forms.batch.elements.picked.value = '2026-09-30' })
  await field('cook').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
  see('repaired by a script, Enter in a date', await page.evaluate(() => sent))
  await press(); see('and Add', await page.evaluate(() => sent))

  console.log(' -- Clear')
  await type('name', ''); await press(); await page.locator('#batch [type=reset]').click(); await page.waitForTimeout(80)
  expect('nothing left', [await marks(), await whys()], [[], []])
  await press(); expect('and refuses again, one element each', [(await whys()).length, await page.locator('#batch .why').count()], [9, 9])

  console.log(' -- the server')
  const taken = 'That name is already in the notebook.', pan = 'The pan is in use this week.'
  await open()
  expect('arrives', [await marks('#returned'), await whys('#returned')], [['name', 'group'], [taken, pan]])
  await type('name', 'Orchard row 4', '#returned')
  expect('another name', await whys('#returned'), [pan])
  await type('name', 'Orchard row 3', '#returned')
  expect('the refused name again', await whys('#returned'), [taken, pan])
  await type('name', '', '#returned'); await press('#returned')
  expect('emptied, then Add: one reason', [(await marks('#returned')), (await whys('#returned')).length], [['name', 'group'], 2])
  await type('name', 'Orchard row 4', '#returned')
  await page.locator('#returned [value=jam]').check()
  expect('both corrected', [await marks('#returned'), await whys('#returned')], [[], []])
  await page.locator('#returned [type=reset]').click(); await page.waitForTimeout(80)
  expect('Clear brings back answer and reason', await whys('#returned'), [taken, pan])
  await press('#returned'); expect('a server reason does not block', await page.evaluate(() => sent), 1)
  await type('name', 'Orchard row 4', '#returned'); await page.reload(); await page.waitForTimeout(300)
  const agrees = async (when) => { const kept = await field('name', '#returned').inputValue(); see(when, kept); expect(`${when}: words only beside the refused name`, (await whys('#returned')).includes(taken), kept === 'Orchard row 3') }
  await agrees('typed, then reload')
  await type('name', 'Orchard row 4', '#returned'); await page.goto(`${base}/dev/field.html`); await page.goBack(); await page.waitForTimeout(400)
  await agrees('typed, then Back')

  console.log(' -- 320 px, both directions')
  await page.setViewportSize({ width: 320, height: 700 })
  for (const dir of ['ltr', 'rtl']) {
    await open(); await page.evaluate((d) => { document.documentElement.dir = d }, dir); await press()
    expect(`${dir}: no sideways scroll`, await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true)
  }
})

if (blocks.length) await probe('the printed code', async ({ page, blank, see, expect }) => {
  const script = (text) => text.match(/<script>\n\{\n  const told[\s\S]*?<\/script>/)?.[0].replaceAll(/\s+/g, ' ')
  expect('the printed script is the specimen\'s', blocks.some((b) => script(b) && script(b) === script(readFileSync(at('html'), 'utf8'))), true)
  for (const css of [true, false]) {
    console.log(` -- ${css ? 'with' : 'without'} the kit`)
    await blank(cut(blocks[0] + blocks[1]).replace('const refuse =', 'const refuse = window.refuse ='), { css })
    await page.evaluate(() => { window.sent = 0; document.addEventListener('submit', (e) => { e.preventDefault(); sent++ }) })
    const whys = () => page.evaluate(() => [...document.querySelectorAll('.why')].filter((n) => n.checkVisibility()).map((n) => n.textContent))
    const press = () => page.locator('form button').first().click()
    await press(); see('refused', await whys())
    await page.fill('[name=name]', 'Orchard'); await page.fill('[name=crates]', '25'); await page.fill('[name=picked]', '2026-10-05'); await page.fill('[name=cook]', '2026-10-01'); await page.locator('[name=how]').first().check()
    see('25, and the dates crossed', await whys())
    await press(); expect('not sent', await page.evaluate(() => sent), 0)
    await page.fill('[name=crates]', '5'); await page.fill('[name=picked]', '2026-09-30')
    expect('clean', await whys(), [])
    await press(); expect('sent', await page.evaluate(() => sent), 1)
    await page.evaluate(() => refuse(document.forms[0].elements.name, 'That name is taken.', new FormData(document.forms[0])))
    expect('refused after a fetch', await whys(), ['That name is taken.'])
    await press(); expect('and yet it can be sent', await page.evaluate(() => sent), 2)
    await page.fill('[name=name]', 'Orchard 2'); expect('another name', await whys(), [])
  }
})

// What two strangers found, on the printed script. Each case stands beside one that differs by the thing in question.
if (blocks.length && process.env.BREAK !== 'click') await probe('where it broke', async ({ page, blank, see, expect, ax }) => {
  const style = blocks[0].match(/<style>[\s\S]*?<\/style>/)[0], script = cut(blocks[1])
  const module = script.replace(/^<script>\n\{\n/, '').replace(/\}\n<\/script>\s*$/, '').replace('const refuse =', 'export const refuse =')
  await page.route('**/refuse.js', (route) => route.fulfill({ body: module, contentType: 'text/javascript' }))
  const open = async (form, css = true) => {
    await blank(style + form + '<script type="module">import { refuse } from "/refuse.js"; window.refuse = refuse</script>', { css })
    await page.waitForFunction(() => window.refuse)
    await page.evaluate(() => { window.posted = 0; document.addEventListener('submit', (e) => { e.preventDefault(); posted++ }) })
  }
  const add = () => page.locator('button').last().click()
  const type = async (id, text) => { await page.focus('#' + id); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Backspace'); await page.keyboard.type(text) }
  const whys = () => page.evaluate(() => [...document.querySelectorAll('.why')].filter((n) => n.checkVisibility()).map((n) => n.textContent))
  const button = '<button>Add</button>'

  console.log(' -- a late reply')
  for (const next of ['', 'Orchard row 4']) {
    await open(`<form><p><label>Name <input id="n" name="name" required value="Orchard row 3"></label></p>${button}</form>`)
    await page.evaluate(() => document.forms[0].addEventListener('submit', () => { const sent = new FormData(document.forms[0]); setTimeout(() => { refuse(document.getElementById('n'), 'Taken.', sent); window.replied = true }, 600) }))
    await add(); if (next) await type('n', next)
    await page.waitForFunction(() => window.replied)
    expect(next ? 'she typed on: no words beside the new name' : 'nothing typed: the words', await whys(), next ? [] : ['Taken.'])
    if (next) { await type('n', 'Orchard row 3'); expect('the refused name again', await whys(), ['Taken.']) }
  }

  // The two lines printed for an app that sends by fetch, set into the listener printed in Did it take?, with a server that takes half a second to refuse.
  const [first, after] = readFileSync(at('md'), 'utf8').match(/```js\n([\s\S]*?)```/)[1].split('\n')
  const taking = readFileSync(new URL('../recipes/did-it-take.md', import.meta.url), 'utf8').match(/```html\n([\s\S]*?)```/)[1]
  const joined = taking.replace(/<script>/, `<script type="module">\n${first}`).replace(/^ *words = reply\.words$/m, (line) => `${line}\n${after}`)
  expect('both lines found their place', [joined.includes(first), joined.includes(after)], [true, true])
  let judged = 0
  await page.route('**/batches', async (route) => { await new Promise((done) => setTimeout(done, 500)); judged++; await route.fulfill({ status: 422, contentType: 'application/json', body: JSON.stringify({ field: 'fruit', words: 'Taken.' }) }) })
  for (const next of ['', 'Medlar']) {
    await blank(style + joined)
    await type('batch [name=fruit]', 'Quince'); await page.fill('[name=kilos]', '9')
    const before = judged
    await page.locator('#batch button').first().dblclick(); if (next) await type('batch [name=fruit]', next)
    await page.waitForFunction(() => document.getElementById('said').textContent === 'Taken.')
    expect(`joined with Did it take?, double click, ${next ? 'typed on' : 'nothing typed'}: posts, words beside the field`, [judged - before, await whys()], [1, next ? [] : ['Taken.']])
    if (next) { await type('batch [name=fruit]', 'Quince'); expect('the refused one again', await whys(), ['Taken.']) }
  }

  console.log(' -- disabled, and removed')
  for (const [name, change, clean] of [['the script', (t) => t, true], ['control, willValidate not asked', (t) => t.replace('field.willValidate && ', ''), false]]) {
    await blank(`${style}<form><p><label>Crates <input id="c" name="c" type="number" max="8" data-range-overflow="At most 8."></label></p><p><label><input id="off" type="checkbox"> No crates</label></p>${button}</form><script>document.getElementById('off').addEventListener('input', (e) => { document.getElementById('c').disabled = e.target.checked })</script>${change(script)}`)
    await type('c', '25'); await add(); expect(`${name}: refused`, await whys(), ['At most 8.'])
    await page.check('#off'); expect(`${name}: then disabled`, [await whys(), await page.evaluate(() => document.forms[0].matches(':valid'))], [clean ? [] : ['At most 8.'], true])
  }
  for (const [name, change, stops] of [['the script', (t) => t, 0], ['control, isConnected not asked', (t) => t.replace('question.isConnected && ', ''), 1]]) {
    const errors = [], on = (e) => errors.push(e.message); page.on('pageerror', on)
    await blank(`${style}<form><p id="row"><label>Name <input id="n" name="name" value="Orchard" aria-invalid="true" aria-describedby="w"></label> <small id="w" class="why">Taken.</small></p>${button}</form><p><label>Elsewhere <input id="e"></label></p>${change(script)}`)
    await page.waitForTimeout(100); await page.evaluate(() => document.getElementById('row').remove()); await page.focus('#e'); await page.keyboard.type('x')
    expect(`${name}: its row removed, then typing outside any form: errors`, errors.length, stops); page.off('pageerror', on)
  }

  console.log(' -- fieldsets')
  const radios = (n) => `<label><input type="radio" name="${n}" value="a" required> A</label><label><input type="radio" name="${n}" value="b"> B</label>`
  for (const [what, inside] of [['alone', radios('how')], ['a text field first', `<label>For whom <input name="whom"></label>${radios('how')}`]]) {
    await open(`<form><fieldset role="radiogroup"><legend>Cooking</legend>${inside}</fieldset>${button}</form>`)
    await add(); expect(`${what}: one reason`, [(await whys()).length, await page.locator('fieldset[aria-invalid=true]').count()], [1, 1])
    await page.check('[value=b]'); expect(`${what}: chosen, none`, await whys(), [])
    await page.evaluate(() => refuse(document.forms[0].elements.how, 'The oven is cold.', new FormData(document.forms[0])))
    expect(`${what}: refused by its name, marked on the group`, [await whys(), await page.evaluate(() => [...document.querySelectorAll('[aria-invalid]')].map((e) => e.localName))], [['The oven is cold.'], ['fieldset']])
  }

  await open(`<form><fieldset role="radiogroup"><legend>Cooking</legend>${radios('how').replace('value="a"', 'value="a" disabled')}</fieldset>${button}</form>`)
  await add(); expect('its first button disabled: one reason', [(await whys()).length, await page.locator('fieldset[aria-invalid=true]').count()], [1, 1])

  console.log(' -- where the hint stands, and whether the reason is under the field')
  const crates = (hint = '', id = 'c') => `<label>Crates <input id="${id}" name="${id}" type="number" max="8" aria-describedby="room">${hint}</label>`
  const hint = '<small id="room">From 1 to 8.</small>'
  for (const css of [true, false]) for (const [what, form] of [['after the label', `<p>${crates()} ${hint}</p>`], ['in the label', `<p>${crates(hint)}</p>`], ['above, shared', `<p>${hint}</p><p>${crates()}</p><p>${crates('', 'j')}</p>`], ['below, shared', `<p>${crates()}</p><p>${crates('', 'j')} ${hint}</p>`]]) {
    await open(`<form>${form}${button}</form>`, css); await type('c', '25'); await add()
    expect(`${css ? 'kit' : 'no kit'}, ${what}: under its field, before the next, outside the label`, await page.evaluate(() => {
      const box = (e) => e?.getBoundingClientRect(), why = document.querySelector('.why'), next = document.getElementById('j')
      return [box(why).top >= box(document.getElementById('c')).bottom - 1, !next || box(why).bottom <= box(next).top + 1, !why.closest('label')]
    }), [true, true, true])
  }
  for (const css of [true, false]) {
    await open(`<form><fieldset role="radiogroup"><legend>Cooking</legend>${radios('how')}</fieldset>${button}</form>`, css); await add()
    expect(`${css ? 'kit' : 'no kit'}: under the radio buttons`, await page.evaluate(() => document.querySelector('.why').getBoundingClientRect().top >= document.querySelector('[value=b]').getBoundingClientRect().bottom - 1), true)
  }

  console.log(' -- marked by the server, in other places')
  const name = (more = '') => `<p><label>Name <input id="n" ${more} name="name" value="Orchard row 3" aria-invalid="true" aria-describedby="w"></label> <small id="w" class="why">Taken.</small></p>`
  for (const [what, form, late] of [['in the form', `<form id="f">${name()}${button}</form>`], ['outside it, by form=', `${name('form="f"')}<form id="f">${button}</form>`], ['inserted late', '<div id="here"></div>', `<form id="g">${button}</form><form id="f">${name()}${button}</form>`]]) {
    await open(form); if (late) await page.evaluate((h) => { document.getElementById('here').innerHTML = h }, late)
    await page.waitForTimeout(100)
    expect(`${what}: arrives`, await whys(), ['Taken.'])
    await type('n', 'Orchard row 4'); expect(`${what}: another name`, await whys(), [])
    await type('n', 'Orchard row 3'); expect(`${what}: the refused one`, await whys(), ['Taken.'])
  }

  console.log(' -- a file')
  await open(`<form><label>Photo <input id="p" type="file" name="photo"></label>${button}</form>`)
  const photo = (size) => page.setInputFiles('#p', { name: 'quince.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(size) })
  await photo(900); await page.evaluate(() => refuse(document.getElementById('p'), 'Too big.', new FormData(document.forms[0])))
  expect('refused', await whys(), ['Too big.'])
  await photo(90); expect('a smaller one of the same name', await whys(), [])

  console.log(' -- where it still ends')
  await open(`<form><fieldset role="radiogroup"><legend>Cooking</legend>${radios('how')}${radios('when')}</fieldset>${button}</form>`)
  await page.check('[name=how]'); await add(); see('two groups in one fieldset, the second refused', [await whys(), await page.evaluate(() => posted)])
  await open(`<form><p><label>First <input id="a" name="tree" value="Vranja"></label></p><p><label>Second <input id="b" name="tree" value="Champion" aria-invalid="true" aria-describedby="w"></label> <small id="w" class="why">No such tree.</small></p>${button}</form>`)
  await page.waitForTimeout(100); await type('a', 'Leskovac'); see('two rows of one name, the first edited', await whys())
  await open(`<form><label>Name <input id="n" name="name" required></label>${button}</form>`)
  await page.evaluate(() => document.forms[0].matches(':valid')); see(':valid asked', (await whys()).length)
  await page.evaluate(() => document.forms[0].checkValidity()); see('checkValidity() asked', (await whys()).length)
})
