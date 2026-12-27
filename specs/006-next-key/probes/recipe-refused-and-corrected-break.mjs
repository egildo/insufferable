// Tries to make recipes/refused-and-corrected.md false, running the code printed there.
// An `expect` states what happens now. A line that begins `limit` is a break that still works, and the recipe warns of it.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const md = readFileSync(new URL('../recipes/refused-and-corrected.md', import.meta.url), 'utf8')
const change = [...md.matchAll(/```html\n([\s\S]*?)```/g)][1][1].replace('const refuse =', 'const refuse = window.refuse =')
const style = '<style>.why{color:#b3261e}</style>'

await probe('refused and corrected: breaks', async ({ page, blank, see, expect, ax }) => {
  const open = async (form, script = change) => {
    await blank(style + form + script)
    await page.evaluate(() => { window.sent = 0; document.addEventListener('submit', (e) => { e.preventDefault(); sent++ }) })
  }
  const add = async () => { await page.focus('#add'); await page.keyboard.press('Enter') }
  const retype = async (selector, text) => { await page.focus(selector); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Backspace'); await page.keyboard.type(text) }
  const whys = () => page.evaluate(() => [...document.querySelectorAll('.why')].filter((n) => n.checkVisibility()).map((n) => n.textContent))
  const invalid = () => page.evaluate(() => [...document.querySelectorAll('[aria-invalid=true]')].map((e) => e.id || e.name || e.localName))

  // 1. The server answers late, and she has gone on typing.
  for (const [label, typed] of [['control: nothing typed while waiting', ''], ['typed while waiting', '4']]) {
    console.log(` -- late server: ${label}`)
    await open('<form><p><label>Name <input id="n" name="name" required value="Orchard row 3"></label></p><button id="add">Add</button></form>')
    await page.evaluate(() => { document.forms[0].addEventListener('submit', (e) => { const sent = new FormData(e.target); setTimeout(() => refuse(document.getElementById('n'), 'That name is already in the notebook.', sent), 600) }) })
    await add()
    if (typed) await retype('#n', 'Orchard row ' + typed)
    await page.waitForTimeout(900)
    const value = await page.inputValue('#n')
    see('in the field', value)
    expect('words only beside the refused name', (await whys()).length > 0, value === 'Orchard row 3')
    if (typed) { await retype('#n', 'Orchard row 3'); expect('the name the server did refuse, typed again, has its reason', await whys(), ['That name is already in the notebook.']) }
  }

  // 2. Radio buttons share their fieldset with another field, or with a second group.
  const radios = (n) => `<label><input type="radio" name="${n}" value="a" required> A</label><label><input type="radio" name="${n}" value="b"> B</label>`
  for (const [label, inside, want] of [
    ['control: one group alone', radios('how'), 1],
    ['a text field before the group', `<label>For whom <input name="whom"></label>${radios('how')}`, 1],
    ['limit: two groups in one fieldset', radios('how') + radios('when'), 0],
  ]) {
    console.log(` -- fieldset: ${label}`)
    await open(`<form><fieldset id="q" role="radiogroup"><legend>Cooking</legend>${inside}</fieldset><button id="add">Add</button></form>`)
    if (label.startsWith('limit')) { await page.focus('[name=how]'); await page.keyboard.press('Space') }
    await add()
    see('words', await whys())
    expect(`${label}: marked, and says why`, [(await whys()).length, (await invalid()).length], [want, want])
    expect('not sent', await page.evaluate(() => sent), 0)
  }

  // 3. Where the author puts the hint.
  for (const [label, form] of [
    ['control: hint after the label', '<form><p><label>Crates <input id="c" name="crates" type="number" max="8" aria-describedby="room"></label> <small id="room">From 1 to 8.</small></p><button id="add">Add</button></form>'],
    ['hint inside the label', '<form><p><label>Crates <input id="c" name="crates" type="number" max="8" aria-describedby="room"> <small id="room">From 1 to 8.</small></label></p><button id="add">Add</button></form>'],
    ['one hint for two fields, at the top', '<form><p id="room">From 1 to 8.</p><p><label>Crates <input id="c" name="crates" type="number" max="8" aria-describedby="room"></label></p><p><label>Jars <input id="j" name="jars" type="number" max="8" aria-describedby="room"></label></p><button id="add">Add</button></form>'],
  ]) {
    console.log(` -- hint: ${label}`)
    await open(form)
    await retype('#c', '25')
    await add()
    const place = await page.evaluate(() => { const c = document.getElementById('c').getBoundingClientRect(); const w = document.querySelector('.why').getBoundingClientRect(); return { fieldTop: Math.round(c.top), whyTop: Math.round(w.top), inLabel: !!document.querySelector('label .why') } })
    see('places', place)
    expect('the reason is under its field', place.whyTop >= place.fieldTop, true)
    expect('the reason is not part of the label', place.inLabel, false)
    see('tree', await ax('form'))
  }

  // 4. A second copy of a field: two rows with one name, and the server refuses the second.
  for (const [label, first] of [['control: rows named apart', 'tree1'], ['rows share a name', 'tree']]) {
    console.log(` -- ${label}`)
    const second = first === 'tree' ? 'tree' : 'tree2'
    await open(`<form><p><label>First tree <input id="a" name="${first}" value="Vranja"></label></p><p><label>Second tree <input id="b" name="${second}" value="Champion" aria-invalid="true" aria-describedby="w"></label> <small id="w" class="why">No such tree.</small></p><button id="add">Add</button></form>`)
    await retype('#a', 'Leskovac')
    expect(first === 'tree' ? 'limit: editing one drops the reason of the other' : 'the second is untouched, so its reason stands', await whys(), first === 'tree' ? [] : ['No such tree.'])
  }

  // 5. A refused field that stands outside its form and names it with form=.
  for (const [label, inside] of [['control: inside the form', true], ['outside, with form=', false]]) {
    console.log(` -- server-refused field ${label}`)
    const field = '<p><label>Name <input id="n" form="f" name="name" value="Orchard row 3" aria-invalid="true" aria-describedby="w"></label> <small id="w" class="why">Taken.</small></p>'
    await open(`<form id="f">${inside ? field : ''}<button id="add">Add</button></form>${inside ? '' : field}`)
    await retype('#n', 'Orchard row 4')
    expect('another name clears the words', await whys(), [])
  }

  // 6. The server's reply is put into the page by a script, after this one ran.
  for (const [label, late] of [['control: in the HTML', false], ['inserted late', true]]) {
    console.log(` -- server's form ${label}`)
    const form = '<form><p><label>Name <input id="n" name="name" value="Orchard row 3" aria-invalid="true" aria-describedby="w"></label> <small id="w" class="why">Taken.</small></p><button id="add">Add</button></form>'
    await open(late ? '<div id="here"></div>' : form)
    if (late) await page.evaluate((h) => { document.getElementById('here').innerHTML = h }, form)
    await retype('#n', 'Orchard row 4')
    expect('another name clears the words', await whys(), [])
  }

  // 7. The script twice on one page.
  console.log(' -- the script included twice')
  await open('<form><p><label>Name <input id="n" name="name" required></label></p><button id="add">Add</button></form>', change + change)
  await add()
  expect('one reason', (await whys()).length, 1)
  await retype('#n', 'x')
  expect('none after repair', [await whys(), await invalid()], [[], []])

  // 8. A long name, a long reason, right to left, 320 px.
  console.log(' -- long words, right to left, narrow')
  await page.setViewportSize({ width: 320, height: 700 })
  await open('<form dir="rtl"><p><label>Name of the batch as it is written on the paper label <input id="n" name="the_name_of_the_batch_as_on_the_label" required data-value-missing="Give the batch the name that is written on its paper label, all of it, however long it is."></label></p><button id="add">Add</button></form>')
  await add()
  expect('one reason, no sideways scroll', [(await whys()).length, await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)], [1, true])
  await page.setViewportSize({ width: 1280, height: 720 })
})
