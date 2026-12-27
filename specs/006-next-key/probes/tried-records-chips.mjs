// The proposal for chips: the failing case, the cure in the containers chips really sit in, and the document's script.
import { probe } from './browser.mjs'
import { patched, file } from './tried-records-lib.mjs'

const LONG = 'https://quittenverarbeitungsgenossenschaft.example/versammlungsprotokoll'.replace(/\W/g, '')
const chip = (value, at = 'a') => `<li>${value} <button type="button" commandfor="l" command="--remove" value="${at}" aria-label="Remove ${at}"><insufferable-icon name="x"></insufferable-icon></button></li>`
const list = (value) => `<ul class="chips" id="l" aria-label="F">${chip(value)}</ul>`
const places = {
  'block': (l) => l,
  'card (a grid)': (l) => `<article class="card">${l}</article>`,
  'flex column': (l) => `<div style="display:flex;flex-direction:column">${l}</div>`,
  'flex row': (l) => `<div style="display:flex">${l}</div>`,
  'fieldset': (l) => `<fieldset><legend>F</legend>${l}</fieldset>`,
  'table cell': (l) => `<table><tbody><tr><td>${l}</td></tr></tbody></table>`,
}
const blockOf = (language, holds) => [...file('src/components/chips.md').matchAll(/```(\w+)\n([\s\S]*?)```/g)].find(([, l, t]) => l === language && t.includes(holds))[2]

await probe('records: chips', async ({ page, base, blank, see, expect }) => {
  const focus = () => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'page' : e.getAttribute('aria-label') ?? e.name ?? e.localName })
  for (const on of [false, true]) {
    console.log(` == ${on ? 'patched' : 'shipped'}`)
    await patched(page, base, on)
    const fits = {}
    for (const [where, wrap] of Object.entries(places)) {
      await blank(`<div id="pane" style="width:280px">${wrap(list(`<code>${LONG}</code>`))}</div>`)
      fits[where] = await page.evaluate(() => document.querySelector('.chips button').getBoundingClientRect().right <= document.getElementById('pane').getBoundingClientRect().right + 1)
    }
    see('the cross stays in a 280px pane', fits)
    expect('  in a plain block', fits.block, on)
    await blank(`<div style="width:280px">${list('Quince')}</div>`)
    see('a short chip: width, height (control)', await page.$eval('.chips li', (e) => [Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]))
    see('the remove button (neighbour: button.css)', await page.$eval('.chips button', (b) => [Math.round(b.getBoundingClientRect().width), Math.round(b.getBoundingClientRect().height), getComputedStyle(b).borderTopWidth]))
    // no type, in a form
    await blank(`<form>${list('Quince').replace(' type="button"', '')}</form><script>addEventListener('command', () => { document.title = 'heard' }, true)</script>`)
    await page.click('.chips button')
    expect('no type, in a form: the command is', await page.title(), 'probe')
  }

  // the document's example and script, as printed (they are the same words under either stylesheet)
  const script = blockOf('js', '--remove')
  const app = (markup, remove = "document.querySelector(`button[value=${v}]`).closest('li').remove()") => `<form>${markup}<input name="add"></form>
    <script>window.sent = 0; document.forms[0].addEventListener('submit', (e) => { e.preventDefault(); sent++ })
    const field = document.querySelector('[name=add]'); const remove = (v) => { ${remove} }</script><script>${script}</script>`
  const three = `<ul class="chips" id="l" aria-label="F">${chip('A', 'a')}${chip('B', 'b')}${chip('C', 'c')}</ul>`
  const left = () => page.locator('.chips li').count()
  const hold = async (times = 4) => { for (let i = 0; i < times; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter') }

  await blank(app(blockOf('html', 'class="chips"')))
  await page.focus('.chips button'); await page.keyboard.press('Enter')
  expect("document's example, printed: chips, focus", [await left(), await focus()], [0, 'add'])

  await blank(app(three)); await page.focus('[value=b]'); await page.keyboard.press('Enter')
  expect('middle removed: focus', await focus(), 'Remove c')
  await blank(app(three)); await page.focus('[value=a]'); await hold()
  expect('held Enter: chips left, forms sent', [await left(), await page.evaluate(() => sent)], [2, 0])
  await blank(app(three).replace(script, script.replace(/addEventListener\('keydown'[\s\S]*?, true\)\n/, ''))); await page.focus('[value=a]'); await hold()
  expect('  without the keydown lines (control)', await left(), 0)
  await blank(app(list('Quince'))); await page.focus('.chips button'); await hold()
  expect('held Enter on the LAST chip, in a form: chips, forms sent', [await left(), await page.evaluate(() => sent)], [0, 0])

  await blank(app(three, '')); await page.focus('[value=b]'); await page.keyboard.press('Enter')
  expect('refused: focus stays', await focus(), 'Remove b')
  await blank(app(three, "const l = document.getElementById('l'); l.querySelector(`[value=${v}]`).closest('li').remove(); l.outerHTML = l.outerHTML"))
  await page.focus('[value=b]'); await page.keyboard.press('Enter')
  expect('list drawn again with its id: focus', await focus(), 'Remove c')
  await blank(app(list('Quince'), "document.getElementById('l').remove()")); await page.focus('.chips button'); await page.keyboard.press('Enter')
  expect('list not drawn at all when empty: focus', await focus(), 'add')

  // cures for what the patch leaves, on top of the patched sheet; the short value beside a long one must stay whole
  const words = 'Picked late in the season from the old orchard by the river, and kept in the cellar until the frost had gone, then cooked whole'
  const lines = () => page.evaluate(() => { const li = document.querySelector('.chips li'); const w = document.createTreeWalker(li, NodeFilter.SHOW_TEXT); const n = w.nextNode(); const t = n.data.trim() ? n : w.nextNode(); const r = document.createRange(); r.setStart(t, t.data.indexOf('Quince')); r.setEnd(t, t.data.indexOf('Quince') + 6); return new Set([...r.getClientRects()].map((c) => Math.round(c.top))).size })
  for (const [name, css] of Object.entries({ 'patch alone': '', 'plus ul.chips { min-inline-size: 0 }': 'ul.chips { min-inline-size: 0 }', 'plus .card > ul.chips { min-inline-size: 0 }': '.card > ul.chips { min-inline-size: 0 }', 'anywhere on the value only': 'ul.chips > li > :is(code, span) { overflow-wrap: anywhere }' })) {
    const fits = [], whole = []
    for (const wrap of Object.values(places)) {
      await blank(`<style>${css}</style><div id="pane" style="width:280px">${wrap(list(`<code>${LONG}</code>`))}</div>`)
      fits.push(await page.evaluate(() => document.querySelector('.chips button').getBoundingClientRect().right <= document.getElementById('pane').getBoundingClientRect().right + 1))
    }
    for (const html of [`<div style="width:600px"><table><tbody><tr><td>${words}</td><td>${list('<span>Quince</span>')}</td></tr></tbody></table></div>`, `<div style="width:300px;display:flex;gap:8px"><p>${words}</p>${list('<span>Quince</span>')}</div>`]) {
      await blank(`<style>${css}</style>${html}`); whole.push(await lines())
    }
    see(name, { [Object.keys(places).join(' / ')]: fits, 'lines of a short value: cell, flex row': whole })
  }

  // cure for the held Enter after the last chip: ignore the repeats on the field too
  const cured = app(list('Quince')).replace("event.target.closest('.chips button')", "(event.target === field || event.target.closest('.chips button'))")
  await blank(cured); await page.focus('.chips button'); await hold()
  expect('with the field named in the keydown line: chips, forms sent', [await left(), await page.evaluate(() => sent)], [0, 0])
  await page.keyboard.press('Enter')
  expect('  a fresh Enter in the field still sends', await page.evaluate(() => sent), 1)

  // neighbour: the patched dev pages
  await patched(page, base)
  await page.goto(`${base}/dev/card.html`); await page.waitForTimeout(250)
  see('card page: chips that run past their card', await page.$$eval('.card .chips li', (all) => all.filter((li) => li.getBoundingClientRect().right > li.closest('.card').getBoundingClientRect().right).length))
}, { viewport: { width: 900, height: 700 } })
