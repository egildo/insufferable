// Five orders that disagree: can a person leave a field alone, change it or empty it, and can the server tell? Run: node recipe-all-of-these-disagree.mjs
// Each form is sent for real (method=get), so what is printed is the whole entry list that left the page. macOS.
import { probe } from './browser.mjs'

const ids = [1, 2, 3, 4, 5].map((n) => `<input type="hidden" name="id" value="${n}">`).join('')
const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'].map((s) => `<option>${s}</option>`).join('')
const form = (body, buttons = '<button>Save 5 orders</button> <button type="reset">Reset</button>') =>
  `<form id="f" method="get" action="/sent">${ids}<p>5 orders: 2 ripe, 3 not ripe</p>${body}<p>${buttons}</p></form>`
const radios = (name, legend, options) => `<fieldset><legend>${legend}</legend><label><input type="radio" name="${name}" value="" checked> Leave as they are</label>${options.map((o) => `<label><input type="radio" name="${name}" value="${o}"> ${o}</label>`).join('')}</fieldset>`

const A = form(`<label>Ripe <select name="ripe"><option value="">Leave as they are</option><option>Yes</option><option>No</option></select></label>
<label>Season <select name="season"><option value="">Leave as they are</option>${seasons}</select></label>
<label>Note <input name="note" placeholder="Leave as they are"></label>`)
const Ar = form(`${radios('ripe', 'Ripe', ['Yes', 'No'])}${radios('season', 'Season', ['Spring', 'Summer', 'Autumn', 'Winter'])}<label>Note <input name="note" placeholder="Leave as they are"></label>`)
const sync = (reset) => `<script>const sync = () => { for (const s of f.querySelectorAll('fieldset')) s.disabled = !s.querySelector('legend input').checked }
f.addEventListener('change', sync); ${reset ? "f.addEventListener('reset', () => setTimeout(sync));" : ''} sync()</script>`
const part = (name, label, field) => `<fieldset><legend><label><input type="checkbox" name="change" value="${name}"> Change ${label}</label></legend>${field}</fieldset>`
const Bbody = part('ripe', 'ripe', '<label><input type="checkbox" name="ripe"> Ripe</label>') +
  part('season', 'the season', `<label>Season <select name="season">${seasons}</select></label>`) +
  part('note', 'the note', '<label>Note <input name="note"></label>')
const B = form(Bbody) + sync(true)
const C = form('<label><input type="checkbox" id="ripe" name="ripe"> Ripe</label>') + '<script>ripe.indeterminate = true</script>'
const D = form('', '<button name="ripe" value="Yes">Mark 5 as ripe</button> <button name="ripe" value="No">Mark 5 as not ripe</button>')

const ff = (query) => [...new URLSearchParams(query)].filter(([k]) => k !== 'id').map(([k, v]) => `${k}=${v}`).join('&')
const tools = ({ page, blank, engine }) => {
  const TAB = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  let keys = 0
  const press = async (key) => { keys++; await page.keyboard.press(key) }
  const open = async (html) => { await blank(html); keys = 0 }
  const tabTo = async (selector) => { for (let i = 0; i < 30; i++) { if (await page.evaluate((s) => document.activeElement.matches(s), selector)) return; await press(TAB) } throw new Error(`Tab never reached ${selector}`) }
  const sent = async (act) => {
    const before = page.url()
    await act()
    await page.waitForURL((u) => u.pathname === '/sent', { timeout: 1500 }).catch(() => {})
    if (page.url() === before) return 'NOT SENT'
    const q = new URL(page.url()).search
    const n = new URLSearchParams(q).getAll('id').length
    return `${n} ids; ${ff(q) || '(no fields)'}`
  }
  const save = () => sent(() => page.click('form button:not([type=reset], [type=button])'))
  const data = () => page.evaluate(() => new URLSearchParams(new FormData(f)).toString()).then(ff)
  return { press, open, tabTo, sent, save, data, count: () => keys }
}

await probe('disagree', async (t) => {
  const { page, see, expect, ax, engine } = t
  const { press, open, tabTo, sent, save, data, count } = tools(t)
  const forms = { A, Ar, B, C, D }

  for (const [name, html] of Object.entries(forms)) {
    await open(html); see(`1 ${name} untouched, button`, await save())
    await open(html); see(`9 ${name} tree`, '\n' + await ax('form'))
  }
  await open(A); expect('1 A untouched sends three empties', await save(), '5 ids; ripe=&season=&note=')
  await open(B); expect('1 B untouched sends no field', await save(), '5 ids; (no fields)')

  // 2 one field changed (season), by keyboard from the start of the form, then sent with Enter or the button
  const toButton = async () => { await tabTo('form button:not([type=reset])'); return sent(() => press('Enter')) }
  const season = {
    A: async () => { await tabTo('[name=season]'); await press('KeyA') },
    Ar: async () => { await tabTo('[name=season]'); for (let i = 0; i < 3; i++) await press('ArrowDown') },
    B: async () => { await tabTo('[value=season]'); await press('Space'); await tabTo('select'); await press('KeyA') },
  }
  const ripe = {
    A: async () => { await tabTo('[name=ripe]'); await press('KeyY') },
    Ar: async () => { await tabTo('[name=ripe]'); await press('ArrowDown') },
    B: async () => { await tabTo('[value=ripe]'); await press('Space'); await tabTo('[name=ripe]'); await press('Space') },
  }
  const note = {
    A: async () => { await tabTo('[name=note]'); await page.keyboard.type('x') },
    Ar: async () => { await tabTo('[name=note]'); await page.keyboard.type('x') },
    B: async () => { await tabTo('[value=note]'); await press('Space'); await tabTo('[name=note]'); await page.keyboard.type('x') },
  }
  for (const k of ['A', 'Ar', 'B']) {
    await open(forms[k]); await season[k](); const one = await toButton(); see(`2 ${k} season only (${count()} keys, Enter included)`, one)
    await open(forms[k]); await ripe[k](); await season[k](); await note[k](); const three = await toButton(); see(`2 ${k} three fields (${count()} keys, typing not counted)`, three)
  }
  await open(D); const d = await toButton(); see(`2 D ripe (${count()} keys)`, d)

  // 3 change season, think again, put it back
  for (const [k, back] of [['A', () => press('KeyL')], ['Ar', async () => { for (let i = 0; i < 3; i++) await press('ArrowUp') }], ['B', async () => { await press('Shift+' + (engine === 'webkit' ? 'Alt+' : '') + 'Tab'); await press('Space') }]]) {
    await open(forms[k]); await season[k](); const changed = await data(); await page.waitForTimeout(1500); await back(); if (k !== 'B') expect(`3 ${k} back to leave`, await data(), 'ripe=&season=&note=')
    see(`3 ${k} changed, then back`, `${changed || '(none)'} -> ${await data() || '(none)'} | sent ${await save()}`)
  }
  await open(C)
  const cs = () => page.evaluate(() => `indeterminate=${ripe.indeterminate} checked=${ripe.checked}`)
  for (let i = 0; i < 3; i++) { see(`3 C after ${i} Space`, `${await cs()} data="${await data()}"`); await tabTo('#ripe'); await press('Space') }

  // 4 empty the note on purpose, against never touched
  for (const k of ['A', 'B']) {
    await open(forms[k]); const untouched = await save()
    await open(forms[k])
    if (k === 'B') await page.check('[value=note]')
    await page.fill('[name=note]', 'x'); await page.fill('[name=note]', '')
    const emptied = await save()
    expect(`4 ${k} untouched and emptied arrive ${k === 'A' ? 'identical' : 'different'}`, untouched === emptied, k === 'A')
    see(`4 ${k} untouched | emptied`, `${untouched} | ${emptied}`)
  }

  // 5 Reset, and Enter from each field
  for (const [k, html] of [['A', A], ['Ar', Ar], ['B', B], ['B without the reset listener', form(Bbody) + sync(false)], ['C', C]]) {
    await open(html)
    if (k.startsWith('B')) for (const v of ['ripe', 'season', 'note']) await page.check(`[value=${v}]`)
    if (k === 'C') await page.click('#ripe')
    else if (k === 'Ar') { await page.check('[name=season][value=Autumn]'); await page.fill('[name=note]', 'x') }
    else { await page.selectOption('[name=season]', 'Autumn'); await page.fill('[name=note]', 'x') }
    await page.click('[type=reset]'); await page.waitForTimeout(50)
    const left = await page.evaluate(() => [...f.elements].filter((e) => !['hidden', 'fieldset', 'submit', 'reset'].includes(e.type)).filter((e) => e.type !== 'radio' || e.checked).map((e) => `${e.name}:${e.type === 'checkbox' ? (e.indeterminate ? 'mixed' : e.checked) : JSON.stringify(e.value)}${e.matches(':disabled') ? '(off)' : ''}`).join(' '))
    see(`5 ${k} after Reset`, `${left} | sent ${await save()}`)
  }
  for (const [k, stops] of [['A', ['[name=ripe]', '[name=season]', '[name=note]']], ['Ar', ['[name=ripe]', '[name=note]']], ['B', ['[value=ripe]', '[value=note]']], ['C', ['#ripe']]]) {
    for (const s of stops) { await open(forms[k]); await page.focus(s); see(`5 ${k} Enter on ${s}`, await sent(() => press('Enter'))) }
  }
  for (const s of ['[name=ripe]', '[name=season]', '[name=note]']) { await open(B); for (const v of ['ripe', 'season', 'note']) await page.check(`[value=${v}]`); await page.focus(s); see(`5 B ticked, Enter on ${s}`, await sent(() => press('Enter'))) }
  await open(form('<label>Note <input name="note"></label>', '<button name="ripe" value="Yes">Mark 5 as ripe</button>')); await page.focus('[name=note]'); see('5 D with a note field, Enter in it', await sent(() => press('Enter')))

  // 6 a required or refused field that the person leaves alone
  const req = (html) => html.replace('name="note"', 'name="note" required')
  await open(req(A)); expect('6 A required note, left alone, blocks', await save(), 'NOT SENT')
  await open(req(B)); expect('6 B required note, left alone, is sent', await save(), '5 ids; (no fields)')
  await open(A.replace('name="season"', 'name="season" required')); see('6 A required select, "Leave" has value=""', await save())
  await open(A.replace('name="season"', 'name="season" required').replaceAll('<option value="">', '<option value="leave">')); see('6 A required select, "Leave" has value="leave"', await save())
  await open(A.replace('name="note"', 'name="note" pattern="[0-9]+"')); see('6 A pattern, left alone', await save())
  await open(A.replace('name="note"', 'name="note" pattern="[0-9]+"')); await page.fill('[name=note]', 'x'); see('6 A pattern, refused value', await save())
  await page.fill('[name=note]', ''); see('6 A pattern, erased', await save())
  await open(B.replace('name="note"', 'name="note" pattern="[0-9]+"')); await page.check('[value=note]'); await page.fill('[name=note]', 'x'); see('6 B pattern, refused value, ticked', await save()); await page.uncheck('[value=note]'); see('6 B pattern, unticked again', await save())
})

// 7 no script
await probe('disagree, no script', async (t) => {
  const { page, see, expect } = t
  const { open, save } = tools(t)
  for (const [name, html] of Object.entries({ A, Ar, B, C, D })) {
    await open(html)
    see(`7 ${name} untouched`, `${await save()}`)
  }
  await open(B); await page.selectOption('[name=season]', 'Autumn'); see('7 B season changed, box not ticked', await save())
  await open(B); expect('7 B without script sends values nobody chose', await save(), '5 ids; season=Spring&note=')
  await open(C); see('7 C the box', await page.evaluate(() => `indeterminate=${f.ripe.indeterminate} checked=${f.ripe.checked}`))
}, { javaScriptEnabled: false })

// Near miss: all and none over a group outside a table. Two buttons (BelType's testbench) against one box.
const boxes = `<fieldset id="g"><legend>Rows</legend>${'abcde'.split('').map((r) => `<label><input type="checkbox" name="row" value="${r}"> ${r}</label>`).join('')}</fieldset>`
const two = form(boxes + '<p><button type="button" id="all">all</button> <button type="button" id="none">none</button></p>') +
  `<script>all.onclick = () => g.querySelectorAll('input').forEach((i) => (i.checked = true)); document.getElementById('none').onclick = () => g.querySelectorAll('input').forEach((i) => (i.checked = false))</script>`
const one = form('<label><input type="checkbox" id="all"> All rows</label>' + boxes) +
  `<script>const b = [...g.querySelectorAll('input')]; const s = () => { const n = b.filter((i) => i.checked).length; all.checked = n === b.length; all.indeterminate = n > 0 && n < b.length }
g.onchange = s; all.onchange = () => b.forEach((i) => (i.checked = all.checked))</script>`

await probe('all and none', async (t) => {
  const { page, see, expect, ax } = t
  const { open, save, data } = tools(t)
  const got = () => page.evaluate(() => [...g.querySelectorAll('input')].filter((i) => i.checked).map((i) => i.value).join(''))
  const some = async () => { await page.check('[value=a]'); await page.check('[value=c]') }
  const starts = { none: async () => {}, some, all: async () => { for (const r of 'abcde') await page.check(`[value=${r}]`) } }
  for (const [start, set] of Object.entries(starts)) for (const goal of ['abcde', '', 'abde']) {
    for (const [name, html] of [['buttons', two], ['box', one]]) {
      await open(html); await set()
      let n = 0
      const click = async (s) => { n++; await page.click(s) }
      // the fewest clicks a person who knows the control would use
      if (await got() !== goal) {
        const whole = goal === '' ? '' : 'abcde'
        if (name === 'box') while (await got() !== whole) await click('#all')
        else if (await got() !== whole) await click(whole ? '#all' : '#none')
        if (goal === 'abde') await click('[value=c]')
      }
      if (start === 'all' && goal === 'abde') expect(`${name} unticks one`, n, 1)
      see(`${name} from ${start} to ${goal || 'nothing'}`, `${n} clicks, holds ${await got() === goal}`)
    }
  }
  for (const [name, html] of [['buttons', two], ['box', one]]) {
    const shows = () => page.evaluate(() => { const x = document.querySelector('#all'); return x.type === 'checkbox' ? `box ${x.indeterminate ? 'mixed' : x.checked}` : 'two words, no state' })
    await open(html); await some(); see(`${name} with a, c ticked`, await shows()); see(`${name} tree`, '\n' + await ax('form'))
    see(`${name} sent with some`, await save())
    await open(html); await some(); await page.click('[type=reset]'); await page.waitForTimeout(50); see(`${name} after Reset from some`, `${await shows()}, ticked "${await got()}"`)
    await open(html); await page.click('#all'); await page.click('[type=reset]'); await page.waitForTimeout(50); see(`${name} after Reset from all`, `${await shows()}, ticked "${await got()}"`)
    await open(html); await page.evaluate(() => { document.querySelector('#all').name = 'pick' }); await page.click('#all'); see(`${name} named "pick", all, sent`, await save())
    await open(html); await some(); await page.evaluate(() => { document.querySelector('#all').name = 'pick' }); see(`${name} named "pick", some, entries`, await data())
  }
  await open(two.replaceAll('type="button" ', '').replace('<script>', '<script type="none">')); see('buttons without type="button", press "none"', await (async () => { const { sent } = tools(t); return sent(() => page.click('#none')) })())
  await open(one); await some(); expect('a mixed box sends nothing of its own', await data(), 'row=a&row=c')
})
