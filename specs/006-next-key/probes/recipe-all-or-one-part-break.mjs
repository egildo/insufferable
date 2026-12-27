// Tries to break recipes/all-or-one-part.md with the keyboard and with changes an author might make.
// Markup is taken out of the recipe; an `expect` states what happens now.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const recipe = readFileSync(new URL('../recipes/all-or-one-part.md', import.meta.url), 'utf8').replaceAll('/node_modules/insufferable/dist', '/dist')
const [page1, lines] = [...recipe.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1])
const tail = '<div style="block-size: 2000px"></div>'
const wait = (page) => page.waitForTimeout(350)
const active = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id || a.textContent.trim().slice(0, 30) })
const open = (page) => page.$$eval('details', (all) => all.map((d) => d.open))
const inView = (page, sel) => page.locator(sel).first().evaluate((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight })

// controls in the passages, so that "the next Tab" has somewhere to land
const stops = page1.replace('<a href="#spain">', '<a id="go" href="#spain">')
  .replace('Weigh the pulp', '<button id="in-italy">t</button> Weigh the pulp')
  .replace('blend, then add the sugar.', 'blend, then add the sugar. <button id="in-spain">timer</button>') + tail

await probe('folds, keyboard only', async ({ page, base, blank, see, expect, engine }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const back = engine === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab'
  await blank(stops, { css: false })
  await page.keyboard.press(tab)
  see('first stop', await active(page))
  await page.keyboard.press('Enter'); await wait(page)
  expect('Enter on the link opens Spain', await open(page), [false, false, true])
  await page.keyboard.press(tab)
  expect('next Tab starts from the passage', await active(page), 'in-spain')
  await page.keyboard.press(back)
  see('back once', await active(page))
  await page.keyboard.press('Space'); await wait(page)
  expect('Space on the title closes Spain', await open(page), [false, false, false])
  for (let i = 0; i < 6 && await active(page) !== 'go'; i++) await page.keyboard.press(back)
  await page.keyboard.press('Enter'); await wait(page)
  expect('the same link again reopens', await open(page), [false, false, true])
  await page.keyboard.press(tab)
  expect('and the next Tab starts from the passage again', await active(page), 'in-spain')

  await page.goto('about:blank'); await page.goto(`${base}/blank.html#spain`); await wait(page)
  await page.keyboard.press(tab)
  expect('arriving with #spain, the first Tab is in the passage', await active(page), 'in-spain')

  await page.goto(`${base}/blank.html`); await wait(page)
  await page.locator('summary').nth(0).focus(); await page.keyboard.press('Enter'); await wait(page)
  await page.reload(); await wait(page)
  expect('a fold opened by keyboard is closed after reload', await open(page), [false, false, false])
})

await probe('folds, author changes', async ({ page, base, blank, see, expect }) => {
  await page.setViewportSize({ width: 390, height: 700 })
  // nested folds, no name: a step folded inside Spain
  const nested = page1.replace('blend, then add the sugar.</p>', 'blend.</p><details><summary>If it will not set</summary><p id="set">Cook it longer.</p></details>').replace('href="#spain"', 'href="#set"') + tail
  await blank(nested, { css: false })
  await page.click('a'); await wait(page)
  expect('nested, unnamed: the link opens both', await open(page), [false, false, true, true])
  expect('nested: the inner title is in view', await inView(page, 'details details summary'), true)
  await page.emulateMedia({ media: 'print' }); await page.reload(); await wait(page)
  expect('nested, closed: paper has the inner passage', await page.locator('#set').evaluate((e) => e.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true })), true)
  await page.emulateMedia({ media: 'screen' })

  // the reader's text at twice the size, narrow window, a title a cook would write
  for (const [name, title, size] of [
    ['one word', 'Spain', '200%'],
    ['a full name', 'Spain: carne de membrillo, as made in Puente Genil', '100%'],
    ['a full name', 'Spain: carne de membrillo, as made in Puente Genil', '200%'],
  ]) {
    await page.setViewportSize({ width: 320, height: 700 })
    await blank(page1.replace('<summary>Spain', `<summary>${title}`) + `<style>html{font-size:${size}}</style>` + tail, { css: false })
    await page.click('a'); await wait(page)
    see(`${name} at ${size}: title height`, await page.locator('summary').nth(2).evaluate((e) => Math.round(e.getBoundingClientRect().height)))
    expect(`${name} at ${size}: title in view`, await inView(page, 'details:nth-of-type(3) summary'), true)
  }
  // another direction
  await page.setViewportSize({ width: 390, height: 700 })
  await blank('<div dir="rtl">' + page1 + tail + '</div>', { css: false })
  await page.click('a'); await wait(page)
  expect('right to left: opens, title in view', [await open(page), await inView(page, 'details:nth-of-type(3) summary')], [[false, false, true], true])
  // a non-ASCII id
  await blank(page1.replace('href="#spain"', 'href="#españa"').replace('id="spain"', 'id="españa"') + tail, { css: false })
  await page.click('a'); await wait(page)
  expect('an id with ñ', await open(page), [false, false, true])
})

// ---- the panel's lines ----
const script = lines.replace("'/dist/components/tabs.js' // where your page keeps it", "'/dist/components/tabs.js'")
const tabs = (p, ids, extra = {}) => `<insufferable-tabs aria-label="${p}">${ids.map((id) => `<button aria-controls="${id}">${id}</button>`).join('')}</insufferable-tabs>`
const ready = async (page) => { await page.waitForFunction(() => customElements.get('insufferable-tabs')); await wait(page) }
const shown = (page, sel) => page.locator(sel).evaluate((e) => e.checkVisibility())

await probe('panels, author changes', async ({ page, blank, see, expect, engine }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  // a panel inside a panel: country, then region
  const two = `<p><a href="#galicia">Galicia</a></p>${tabs('Country', ['pt', 'es'])}<div id="pt">Portugal</div><div id="es">${tabs('Region', ['andalusia', 'gal'])}<div id="andalusia">Andalusia</div><div id="gal"><p id="galicia">Galicia: honey.</p></div></div>${script}`
  await blank(two, { css: false }); await ready(page)
  await page.click('a'); await wait(page)
  expect('nested tabs, both panels behind: the passage shows', await shown(page, '#galicia'), true)
  await page.click('a'); await wait(page)
  see('a second follow of the same link shows it', await shown(page, '#galicia'))

  // control: one level
  await blank(`<p><a href="#galicia">Galicia</a></p>${tabs('C', ['pt', 'es'])}<div id="pt">P</div><div id="es"><p id="galicia">G</p></div>${script}`, { css: false }); await ready(page)
  await page.click('a'); await wait(page)
  expect('control, one level', await shown(page, '#galicia'), true)

  // a fold inside a panel that is behind
  await blank(`<p><a href="#galicia">Galicia</a></p>${tabs('C', ['pt', 'es'])}<div id="pt">P</div><div id="es"><details><summary>Galicia</summary><p id="galicia">G</p></details></div>${script}`, { css: false }); await ready(page)
  await page.click('a'); await wait(page)
  expect('a fold in a panel behind', await shown(page, '#galicia'), true)

  // a link in the panel in front, pointing into another panel, by keyboard
  await blank(`${tabs('C', ['pt', 'es'])}<div id="pt"><a id="go" href="#spain">see Spain</a></div><div id="es"><p id="spain">S <button id="in-spain">timer</button></p></div>${script}`, { css: false }); await ready(page)
  await page.focus('#go'); await page.keyboard.press('Enter'); await wait(page)
  expect('a link between panels shows Spain', await shown(page, '#spain'), true)
  await page.keyboard.press(tab)
  expect('and the next Tab is in the passage', await active(page), 'in-spain')

  // two tab lists on one page, one link each: a second dish
  await blank(`<p><a href="#a2">a</a> <a href="#b2">b</a></p>${tabs('A', ['x1', 'x2'])}<div id="x1">1</div><div id="x2"><p id="a2">a2</p></div>${tabs('B', ['y1', 'y2'])}<div id="y1">1</div><div id="y2"><p id="b2">b2</p></div>${script}`, { css: false }); await ready(page)
  await page.click('a[href="#a2"]'); await wait(page); await page.click('a[href="#b2"]'); await wait(page)
  expect('two tab lists', [await shown(page, '#a2'), await shown(page, '#b2')], [true, true])
})
