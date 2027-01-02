// The ten refinements Egildo accepted on 1 January 2027, one probe to each, numbered as on the page of comparisons. Each
// fails on the kit before it. The ninth is advice, which the example app follows, and is read there.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/accepted.mjs [number…]
import { probe } from '../../006-next-key/probes/browser.mjs'

const only = process.argv.slice(2).map(Number)
const accepted = async (n, title, steps, options) => { if (!only.length || only.includes(n)) await probe(`${n} ${title}`, steps, options) }
const script = (...names) => names.map((name) => `<script type="module" src="/dist/components/${name}.js"></script>`).join('')
const style = (page, selector, name, pseudo) => page.locator(selector).first().evaluate((e, [name, pseudo]) => getComputedStyle(e, pseudo)[name], [name, pseudo])
const box = (page, selector) => page.locator(selector).first().boundingBox()
const role = (page, name) => page.evaluate((name) => { const e = document.body.appendChild(document.createElement('i')); e.style.color = `var(${name})`; const c = getComputedStyle(e).color; e.remove(); return c }, name)

await accepted(1, "a tree row's code gives way before its name", async ({ blank, page, expect }) => {
  const node = (name, code) => `<li aria-selected="false"><span><small class="tag">Paragraph</small> <span>${name}</span> <code>${code}</code></span></li>`
  await blank(`${script('tree')}<div style="inline-size:207px"><insufferable-tree aria-label="t"><ul>${node('Paola Esempio', '.name')}${node('To', '.a')}</ul></insufferable-tree></div>`)
  await page.waitForSelector('[role=treeitem]')
  const name = await box(page, 'li > span > span'), code = await box(page, 'li > span > code')
  const four = await page.locator('li > span > code').first().evaluate((e) => { const i = e.parentElement.appendChild(document.createElement('code')); i.style.cssText = 'flex:none;inline-size:4ch;min-inline-size:0;position:absolute'; const w = i.getBoundingClientRect().width; i.remove(); return w })
  expect('the code is down to four characters', Math.round(code.width), Math.round(four))
  expect('the name keeps more room than the code', name.width > code.width, true)
  // Measured in parts of a pixel: a name a hair short of its room is drawn with the dots, and scrollWidth rounds that away.
  const whole = (at) => page.locator(at).evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width <= e.getBoundingClientRect().width + 0.02 })
  const cut = []
  for (let width = 300; width > 207; width -= 1) {
    await page.locator('div').first().evaluate((e, w) => { e.style.inlineSize = `${w}px` }, width)
    if (!await whole('li:first-child > span > code') && (await box(page, 'li > span > code')).width > four + 1) cut.push(await whole('li:first-child > span > span'))
  }
  expect('while the code is being cut the name is whole, at some widths', [cut.length > 3, cut.every(Boolean)], [true, true])
  expect('a short code is whole', await page.locator('li:nth-child(2) code').evaluate((e) => e.scrollWidth <= e.clientWidth), true)
})

await accepted(2, 'a count stands as far from a name in text as on a button', async ({ blank, page, expect }) => {
  await blank(`${script('tabs')}<button>Messages <data value="3">3</data></button><section class="pane"><header><h2>Structure <data value="26">26</data></h2></header></section><fieldset><legend>Toppings <data value="2">2</data></legend><label><input type="checkbox"> Cream</label></fieldset>
    <insufferable-tabs><button type="button" aria-controls="a">Styles <data value="3">3</data></button></insufferable-tabs><div id="a">a</div>`)
  const gap = (selector) => page.locator(`${selector} > data`).first().evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e.previousSibling); const t = e.previousSibling; r.setEnd(t, t.data.trimEnd().length); return Math.round(e.getBoundingClientRect().left - r.getBoundingClientRect().right) })
  const button = await gap('button')
  for (const at of ['h2', 'legend', 'insufferable-tabs button']) expect(`${at}: within a pixel of the button's ${button}`, Math.abs(await gap(at) - button) <= 1, true)
  expect('on the button nothing is added', await style(page, 'button > data', 'marginInlineStart'), '0px')
})

await accepted(3, "a select's arrow is the kit's chevron", async ({ blank, page, expect }) => {
  await blank('<select><option>130,72 €</option></select>')
  expect('the sheet draws it', await page.evaluate(() => [...document.styleSheets].some((s) => { const walk = (rules) => [...rules].some((r) => r.selectorText === 'select::picker-icon' || (r.cssRules && walk(r.cssRules))); return walk(s.cssRules) })), true)
  expect('its two edges, its size and its grey', [await style(page, 'select', 'borderInlineEndWidth', '::picker-icon'), await style(page, 'select', 'inlineSize', '::picker-icon'), await style(page, 'select', 'borderInlineEndColor', '::picker-icon')], ['2px', '8px', await role(page, '--ins-color-text-2')])
  expect('the field is as tall as a button', (await box(page, 'select')).height, 34)
}, { engines: ['chromium'] })

await accepted(4, 'the solid button held down goes one step past the pointer', async ({ blank, page, expect }) => {
  await blank('<button class="solid" style="margin:2rem;transition:none">Save</button>')
  const at = await box(page, 'button')
  const ground = () => style(page, 'button', 'backgroundColor')
  const rest = await ground(); await page.mouse.move(at.x + 9, at.y + 9); await page.waitForTimeout(300)
  const hover = await ground(); await page.mouse.down(); await page.waitForTimeout(300)
  const held = await ground(); await page.mouse.up()
  expect('the deep ink', held, await role(page, '--ins-color-ink-deep'))
  expect('three grounds', new Set([rest, hover, held]).size, 3)
})

await accepted(5, 'a question has no box, and a group of fields has a hairline', async ({ blank, page, expect }) => {
  await blank(`<fieldset id="q"><legend>Size</legend><label><input type="radio" name="s"> Small</label> <label><input type="radio" name="s"> Large</label></fieldset>
    <fieldset id="g"><legend>Address</legend><label>Street <input></label></fieldset>
    <fieldset id="own" class="mine"><legend>Mine</legend><label>Street <input></label></fieldset>
    <label id="beside">Name <input></label>
    <fieldset class="properties"><div class="property"><label for="w">width</label><input id="w"><div role="note" class="warn"><fieldset id="n"><legend>Changed elsewhere</legend><label><input type="radio" name="n"> Yours</label></fieldset></div></div></fieldset>`)
  expect('a question: edge, room, margin', [await style(page, '#q', 'borderTopWidth'), await style(page, '#q', 'paddingLeft'), await style(page, '#q', 'marginLeft')], ['0px', '0px', '0px'])
  expect('a group: edge and its colour', [await style(page, '#g', 'borderTopWidth'), await style(page, '#g', 'borderTopStyle'), await style(page, '#g', 'borderTopColor')], ['1px', 'solid', await role(page, '--ins-color-line')])
  expect("a legend is in a label's style", [await style(page, '#q > legend', 'fontSize'), await style(page, '#q > legend', 'fontWeight')], [await style(page, '#beside', 'fontSize'), await style(page, '#beside', 'fontWeight')])
  const [a, b] = await page.locator('#q label').evaluateAll((all) => all.map((e) => e.getBoundingClientRect()).map((r) => [r.left, r.right]))
  expect('the choices stand apart', b[0] - a[1] >= 13, true)
  expect("an app's own class is left alone", await style(page, '#own', 'borderTopWidth'), '2px')
  expect("a conflict's question is the inspector's to draw", [await style(page, '#n > legend', 'fontWeight'), await style(page, '#n > label', 'marginRight')], ['400', '0px'])
  expect('each is named by its legend', await page.getByRole('group', { name: 'Size' }).count(), 1)
})

await accepted(6, 'a long word in a heading or a row name breaks', async ({ blank, page, expect }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  await blank(`<main lang="de"><h1>Benachrichtigungen</h1><h1 id="whole">notebook narrow</h1><table><tr><th scope="row">Datenschutzeinstellungen</th><td>Ja</td><td>Nein</td><td>Später</td></tr></table><h2><code>benachrichtigungen</code></h2></main>`)
  expect('the page scrolls one way only', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  expect('code takes no hyphen', await page.locator('h2 code').evaluate((e) => { const s = getComputedStyle(e); return s.hyphens || s.webkitHyphens }), 'manual')
})

await accepted(7, 'an inspector is never drawn narrower than its rows need', async ({ page, base, expect }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(`${base}/dev/studio.html`); await page.waitForSelector('insufferable-splitter[aria-controls=styles][role=separator]')
  const grip = page.locator('insufferable-splitter[aria-controls=styles]')
  await grip.focus(); await page.keyboard.press('Home'); await page.waitForTimeout(200)
  expect('the pane at its narrowest, its controls 29 px and not 34', Math.round((await box(page, '#styles')).width), 302)
  expect('the splitter says so', await grip.getAttribute('aria-valuenow'), '0')
  expect('every value of a property is whole', await page.locator('#styles div.property > input:not([type=checkbox])').evaluateAll((all) => all.filter((e) => e.checkVisibility() && e.scrollWidth > e.clientWidth).map((e) => e.value)), [])
  const other = page.locator('insufferable-splitter[aria-controls=structure]')
  await other.focus(); await page.keyboard.press('Home'); await page.waitForTimeout(200)
  expect('a pane with no such rows', Math.round((await box(page, '#structure')).width), 233)
  await page.setViewportSize({ width: 280, height: 700 }); await page.waitForTimeout(300)
  await page.click('insufferable-toolbar.dock [aria-controls=styles]'); await page.waitForTimeout(300)
  expect('on a phone the sheet is as wide as the window', Math.round((await box(page, '#styles')).width), 280)
})

await accepted(8, "a pane's head stays while the pane scrolls", async ({ blank, page, expect }) => {
  await blank(`${script('calendar', 'icon')}<section class="pane" style="block-size:20rem;inline-size:22rem"><header><h2>Styles</h2><button class="plain">x</button></header><p id="first">first</p><insufferable-calendar value="2026-11-12" previous="p" next="n"></insufferable-calendar>${'<p>more</p>'.repeat(30)}<button id="late">late</button></section>`)
  const pane = page.locator('section.pane'), at = async (s) => (await box(page, s)).y - (await box(page, 'section.pane')).y
  const head = await at('header h2'), first = await at('#first')
  const before = await page.evaluate(() => { const h = document.querySelector('.pane > header'), s = getComputedStyle(h); h.style.cssText = 'position:static;margin:0;padding:0'; const y = document.querySelector('#first').getBoundingClientRect().y - document.querySelector('.pane').getBoundingClientRect().y; h.style.cssText = ''; return y })
  expect('at rest nothing has moved', Math.round(first), Math.round(before))
  await page.waitForSelector('td[aria-selected=true] > button'); await page.keyboard.press('Shift'); await page.locator('td[aria-selected=true] > button').focus()
  await pane.evaluate((e) => { e.scrollTop = 0 }); const day = await at('td[aria-selected=true] > button')
  await pane.evaluate((e, y) => { e.scrollTop = y }, day - 20)
  expect('the head has not moved', Math.round(await at('header h2')), Math.round(head))
  const over = await page.evaluate(() => { const r = document.querySelector('.pane > header').getBoundingClientRect(), d = document.querySelector('td[aria-selected=true] > button').getBoundingClientRect(); return document.elementFromPoint(d.x + d.width / 2, r.bottom - 4)?.closest('header')?.parentElement.className })
  expect("nothing of the calendar's is over it", over, 'pane')
  await pane.evaluate((e) => { e.scrollTop = e.scrollHeight })
  await page.locator('#late').focus(); await page.evaluate(() => document.querySelector('#first').scrollIntoView())
  expect('a target is brought clear of it', await at('#first') >= (await box(page, '.pane > header')).height - 1, true)
  await page.setViewportSize({ width: 720, height: 375 })
  expect('in a low window it goes with the rest', await style(page, '.pane > header', 'position'), 'static')
})

await accepted(9, "the example app's ring is in the ink", async ({ page, base, expect }) => {
  await page.goto(`${base}/examples/app/index.html`)
  expect('ring', await role(page, '--ins-ring-color'), await role(page, '--ins-color-text-1'))
  expect('and not in the accent', await role(page, '--ins-ring-color') === await role(page, '--ins-color-accent'), false)
})

await accepted(10, 'the lines hardly move when the font lands', async ({ blank, page, expect }) => {
  await blank(`<p id="s" style="inline-size:max-content">The quick brown fox jumps over the lazy dog, 130,72 € each.</p><p id="d" style="inline-size:max-content;font:var(--ins-typography-display)">The quick brown fox jumps over it</p>`)
  await page.evaluate(() => document.fonts.ready)
  // The stand-in takes only letters the house fonts have: any other script is the system's.
  for (const word of ['الرسائل', 'Κυδώνι', 'חבוש']) {
    const wide = (family) => page.evaluate(([word, family]) => { const e = document.body.appendChild(document.createElement('span')); e.textContent = word; if (family) e.style.fontFamily = family; const w = e.getBoundingClientRect().width; e.remove(); return Math.round(w) }, [word, family])
    expect(`${word} is as wide as with no stand-in in the list`, await wide(), await wide('Archivo, system-ui, sans-serif'))
  }
  for (const [id, family] of [['#s', "'Archivo Stand-in'"], ['#d', "'Plex Stand-in'"]]) {
    const house = (await box(page, id)).width
    await page.locator(id).evaluate((e, family) => { e.style.fontFamily = family }, family); await page.waitForTimeout(300)
    const stand = (await box(page, id)).width
    expect(`${family} is within 2 per cent of the house font's width (${(100 * stand / house - 100).toFixed(1)})`, Math.abs(stand / house - 1) < 0.02, true)
  }
})
