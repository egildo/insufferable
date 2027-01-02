// A dialog and a drawer on a phone: the room at their sides, and no sideways scroll, with the text at its own size and at
// twice that. A browser that enlarges a page by two halves the window the page sees, so 195 px is a phone of 390 at 200%.
//   SLOTS=3 node specs/008-ultramarine-in-use/probes/phone-dialogs.mjs [number…]
import { probe } from '../../006-next-key/probes/browser.mjs'

const only = process.argv.slice(2).map(Number)
const phone = async (n, title, steps) => { if (!only.length || only.includes(n)) await probe(`${n} ${title}`, steps, { reducedMotion: 'reduce' }) }
const view = '<meta name="viewport" content="width=device-width,initial-scale=1">'
const script = (...names) => names.map((name) => `<script type="module" src="/dist/components/${name}.js"></script>`).join('')
const close = '<button type="button" class="plain" aria-label="Close"><insufferable-icon name="x"></insufferable-icon></button>'
const dialog = (title, body, foot, attributes = '') => `<dialog ${attributes} aria-labelledby="t"><header><h2 id="t">${title}</h2>${close}</header>${body}<form method="dialog"><footer>${foot}</footer></form></dialog>`
const fields = '<label>Name of the group <input name="name"></label><label>What you will do <textarea rows="3"></textarea></label><label>Room <select><option>The large hall, with the stage and the kitchen</option></select></label><label>Day <input type="date"></label><label>Plan <input type="file"></label><fieldset><legend>Heating</legend><label><input type="radio" name="h"> On from the morning</label> <label><input type="radio" name="h"> Not needed</label></fieldset>'
const table = '<insufferable-table><table><thead><tr><th scope="col">Name</th><th scope="col">Was</th><th scope="col">Will be</th></tr></thead><tbody><tr><th scope="row">Quinces</th><td>12.5 kg</td><td>13.0 kg</td></tr></tbody></table></insufferable-table>'
const answers = '<button class="plain">Cancel</button><button>Refuse the request</button><button class="solid">Accept and send</button>'
const cases = {
  'a question': dialog('Delete the Quince notebook?', '<p>All fourteen pages go, for everyone who reads it. No copy is kept.</p>', '<button class="plain">Keep it</button><button class="solid">Delete the notebook</button>', 'class="small" role="alertdialog"'),
  'a form': dialog('Request for the village hall', fields, answers),
  'a drawer': dialog('Filters', fields, '<button class="plain">Clear all the filters</button><button class="solid">Show the results</button>', 'class="drawer"'),
  'long words': dialog('Veranstaltungsanfrage ablehnen?', `${table}<p>Reference <code>REQ-2026-000000118-HALL</code>, by <a href="#">margherita.esempio@example.org</a>.</p><button>Add another day to the request</button>`, '<button class="plain">Abbrechen</button><button class="solid">Veranstaltungsanfrage endgültig ablehnen</button>', 'class="large"'),
}
const open = async ({ page, blank }, html, width, height = 700) => {
  await page.setViewportSize({ width, height }); await blank(`${view}${script('icon', 'table', 'calendar')}${html}`)
  await page.evaluate(() => { document.querySelector('dialog').showModal(); return document.fonts.ready }); await page.waitForTimeout(80)
}
const sides = (page) => page.evaluate(() => {
  const d = document.querySelector('dialog'), b = d.getBoundingClientRect(), left = b.left + d.clientLeft, right = left + d.clientWidth
  const at = (s) => { const r = d.querySelector(s).getBoundingClientRect(); return [Math.round(r.left - left), Math.round(right - r.right)] }
  return { body: at('#body'), header: at('header'), footer: at('footer'), title: Math.round(d.querySelector('h2').getBoundingClientRect().left - left), sideways: d.scrollWidth - d.clientWidth }
})

await phone(1, 'less room at the sides, on a phone only', async (kit) => {
  const { page, expect } = kit
  for (const [kind, attributes] of [['a dialog', ''], ['a drawer', 'class="drawer"']]) {
    const html = dialog('Title', '<div id="body">words</div>', '<button>Close it</button>', attributes)
    for (const [width, room] of [[1280, 34], [481, 34], [480, 21], [390, 21], [195, 21]]) {
      await open(kit, html, width)
      expect(`${kind} at ${width} px: the words, and a head and a foot that reach both sides`, await sides(page), { body: [room, room], header: [0, 0], footer: [0, 0], title: room, sideways: 0 })
    }
    await open(kit, `<style>:root { --ins-dialog-padding: 8px; --ins-drawer-padding: 8px }</style>${html}`, 390)
    expect(`${kind} whose app asks for 8 px keeps them`, (await sides(page)).body, [8, 8])
  }
})

await phone(2, 'nothing scrolls sideways', async (kit) => {
  const { page, expect } = kit
  for (const [name, html] of Object.entries(cases)) for (const width of [390, 320, 195, 160]) {
    await open(kit, html, width)
    expect(`${name} at ${width} px`, await page.evaluate(() => { const d = document.querySelector('dialog'); d.scrollLeft = 99; return [d.scrollWidth - d.clientWidth, d.scrollLeft] }), [0, 0])
  }
  await open(kit, `<style>html { font-size: 200% }</style>${cases['a form']}`, 390)
  expect('a form whose page doubles the text by itself, which no media query sees', await page.evaluate(() => { const d = document.querySelector('dialog'); return d.scrollWidth - d.clientWidth }), 0)
})

// What three checkers broke in the mend as it was first written, and in its repairs.
await phone(6, 'words that are boxes of their own break too, and nothing is lost past the start', async (kit) => {
  const { page, expect } = kit
  const address = 'margherita.esempio.di.quartiere@example.org', word = 'Veranstaltungsanfragegenehmigungsverfahren'
  const held = {
    'a word in a footer\'s button': ['', `<button class="solid">${word}</button>`],
    'a word in a button of the dialog\'s own': [`<button>${word}</button>`, '<button>Close it</button>'],
    'an address in a footer\'s checkbox': ['', `<label><input type="checkbox"> Copy to ${address}</label><button>Send</button>`],
    'an address in a checkbox, a radio button, a label, a legend and a summary': [`<label><input type="checkbox"> ${address}</label><label>${address} <input></label><fieldset><legend>${address}</legend><label><input type="radio"> ${address}</label></fieldset><details open><summary>${address}</summary>text</details>`, '<button>Close it</button>'],
  }
  const spilt = () => page.evaluate(() => {
    const d = document.querySelector('dialog'), b = d.getBoundingClientRect(), left = b.left + d.clientLeft, right = left + d.clientWidth, out = []
    const walk = document.createTreeWalker(d, NodeFilter.SHOW_TEXT)
    while (walk.nextNode()) { const r = document.createRange(); r.selectNodeContents(walk.currentNode); for (const x of r.getClientRects()) if (x.width && (x.left < left + 20 || x.right > right - 20)) out.push(walk.currentNode.data.trim().slice(0, 20)) }
    return [d.scrollWidth - d.clientWidth, out]
  })
  for (const [name, [body, foot]] of Object.entries(held)) for (const width of [320, 195]) for (const attributes of width === 320 ? [''] : ['', 'class="drawer"', 'dir="rtl"']) {
    await open(kit, dialog('Title', body, foot, attributes), width)
    expect(`${name} at ${width} px${attributes && ', '}${attributes}`, await spilt(), [0, []])
  }
  for (const dir of ['ltr', 'rtl']) {
    await open(kit, dialog('Title', '', '<span><button id="own">Accept it and send the answer to the whole committee</button></span>', `dir="${dir}"`), 320)
    expect(`a button in an app's own wrapper can be scrolled to, ${dir}`, await page.evaluate((dir) => { const d = document.querySelector('dialog'), e = document.querySelector('#own').getBoundingClientRect(), b = d.getBoundingClientRect(); return [dir === 'ltr' ? e.left >= b.left + 20 : e.right <= b.right - 20, d.scrollWidth > d.clientWidth] }, dir), [true, true])
  }
})

await phone(7, 'an app\'s second column, and its tight rows, are as they were', async (kit) => {
  const { page, expect } = kit
  const wide = (...names) => page.evaluate((names) => names.map((s) => Math.round(document.querySelector(s).getBoundingClientRect().width)), names)
  await open(kit, '<dialog><p id="a">Label words</p><p id="b" style="grid-column:2">Value</p></dialog>', 1280)
  const [a, b] = await wide('#a', '#b')
  expect('what is left over is shared between the two columns', Math.abs(a - b) < 60, true)
  await open(kit, dialog('Title', '<div style="display:flex;gap:8px"><span id="day">Saturday</span><button>Change the day</button></div><insufferable-table><table><tr><th scope="row"><label id="plan"><input type="radio"> Household</label></th><td><code>aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa</code></td></tr></table></insufferable-table>', '<button>Close it</button>'), 195)
  const lines = (...names) => page.evaluate((names) => names.map((s) => { const r = document.createRange(); r.selectNodeContents([...document.querySelector(s).childNodes].findLast((n) => n.nodeType === 3 && n.data.trim())); return r.getClientRects().length }), names)
  expect('a word in them keeps its one line', await page.evaluate(() => ['#day', '#plan'].map((s) => { const r = document.createRange(); r.selectNodeContents(document.querySelector(s).lastChild); return r.getClientRects().length })), [1, 1])
  const view = '<fieldset class="segmented"><legend>View</legend><label id="seg"><input type="radio" name="v" checked> Calendar</label><label><input type="radio" name="v"> Timeline</label></fieldset>'
  await open(kit, dialog('Title', `<insufferable-table><table><tr><th scope="row">Hall</th><td>${view}</td><td><details><summary id="sum">History</summary>text</details></td><td><code>${'a'.repeat(70)}</code></td></tr></table></insufferable-table>`, '<button>Close it</button>'), 1280)
  expect('nor are a segmented control and a summary in a table crushed', await lines('#seg', '#sum'), [1, 1])
  await open(kit, dialog('Title', '<label id="switch"><input type="checkbox" role="switch"> Reminders <small>One the day before, and one in the morning, by post to whoever asked.</small></label>', '<button>Close it</button>'), 320)
  expect('nor a name beside its description', await page.evaluate(() => { const r = document.createRange(); r.selectNodeContents([...document.querySelector('#switch').childNodes].find((n) => n.nodeType === 3 && n.data.trim())); return r.getClientRects().length }), 1)
})

await phone(8, 'a title breaks a long word, and not a short one', async (kit) => {
  const { page, expect } = kit
  for (const title of ['Veranstaltungsanfrage ablehnen?', 'Misunderstandings cleared']) {
    await open(kit, dialog(title, '', '<button>Close it</button>'), 160)
    expect(title, await page.evaluate(() => { const d = document.querySelector('dialog'), h = document.querySelector('h2'); return [d.scrollWidth - d.clientWidth, h.scrollWidth - h.clientWidth] }), [0, 0])
  }
  await open(kit, dialog('Request for the village hall', '', '<button>Close it</button>'), 195)
  expect('no hyphen in village', await page.evaluate(() => { const t = document.querySelector('h2').firstChild, n = t.data.indexOf('village'), r = document.createRange(); r.setStart(t, n); r.setEnd(t, n + 7); return r.getClientRects().length }), 1)
})

await phone(3, 'what cannot break goes past the edge alone', async (kit) => {
  const { page, expect } = kit
  await open(kit, dialog('Request for the village hall', `<div id="body">words</div><div style="inline-size:600px;block-size:20px;background:tan"></div>${fields}`, answers), 390)
  const { body, title, header } = await sides(page)
  expect('the title, the words and the head keep their width', [title, body, header], [21, [21, 21], [0, 0]])
  await open(kit, cases['long words'], 160)
  expect('a table scrolls in its own box, and breaks no word', await page.evaluate(() => { const box = document.querySelector('insufferable-table'), name = document.querySelector('tbody th'); const r = document.createRange(); r.selectNodeContents(name); return [box.scrollWidth > box.clientWidth, r.getClientRects().length] }), [true, 1])
})

await phone(4, 'a long button wraps, and a short one is as it was', async (kit) => {
  const { page, expect } = kit
  const tall = (selector) => page.locator(selector).first().evaluate((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)] })
  await open(kit, cases['long words'], 320)
  const long = await page.locator('footer .solid').evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); const w = r.getBoundingClientRect(), b = e.getBoundingClientRect(); return [w.height > 30, w.top - b.top >= 3, b.bottom - w.bottom >= 3] })
  expect('two lines, with room over and under them', long, [true, true, true])
  const row = '<div style="display:flex;gap:8px;align-items:start"><input aria-label="Find" style="min-inline-size:0;flex:1 1 300px"><button id="find">Find a room</button></div>'
  for (const control of ['', '<style>:root { --ins-size-control: 1.8125rem; --ins-font-size-md: 0.8125rem }</style>']) {
    const high = control ? 29 : 34
    await open(kit, `${control}${dialog('Title', `${row}<button id="only" aria-label="Help"><insufferable-icon name="x"></insufferable-icon></button>`, '<button id="short">Save</button><button id="icon"><insufferable-icon name="x"></insufferable-icon> Close</button><button id="key">Save <kbd>S</kbd></button>')}`, 320)
    expect(`controls of ${high} px: a short button is no taller, with an icon or a key beside its words too, one in an app's own row keeps its line, an icon's is square`, [(await tall('#short'))[1], (await tall('#icon'))[1], (await tall('#key'))[1], (await tall('#find'))[1], await tall('#only')], [high, high, high, high, [high, high]])
  }
})

await phone(5, 'the foot still covers what scrolls beneath it, to both sides', async (kit) => {
  const { page, expect } = kit
  for (const attributes of ['', 'class="drawer"', 'dir="rtl"']) {
    await open(kit, dialog('Request for the village hall', fields.repeat(3), answers, attributes), 390)
    expect(attributes || 'a dialog', await page.evaluate(() => {
      const d = document.querySelector('dialog'), f = document.querySelector('footer').getBoundingClientRect(), b = d.getBoundingClientRect()
      return [Math.round(b.bottom - f.bottom) <= 1, ...[b.left + d.clientLeft + 1, b.left + d.clientLeft + d.clientWidth - 2].map((x) => !!document.elementFromPoint(x, f.top + 4)?.closest('footer'))]
    }), [true, true, true])
  }
})
