// empty: can the one example be copied for all four nothings, is every heading level drawn, what arrives late, where the focus goes, and is there room?
// Run: node specs/006-next-key/probes/element-empty.mjs [acts levels late table room]
// SHOTS=<folder> also saves a picture of the four sentences and the bare ones.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const only = process.argv.slice(2).length ? process.argv.slice(2) : ['acts', 'levels', 'late', 'table', 'room']
const ALL = ['chromium', 'firefox', 'webkit']

// The four sentences, as the note prints them.
const FOUR = `<div class="empty" id="first">
  <h2>No recipes yet</h2>
  <p>Write down the first one.</p>
  <p><a href="?new">New recipe</a></p>
</div>
<div class="empty" id="match">
  <h2>No recipe matches “marmalade”</h2>
  <p><a href="?">Show all recipes</a></p>
</div>
<div class="empty" id="denied">
  <h2>You cannot see these recipes</h2>
  <p>Ada keeps this notebook. Ask her for access.</p>
  <p><a href="mailto:ada@example.org">Write to Ada</a></p>
</div>
<div class="empty" id="failed">
  <h2>We could not load the recipes</h2>
  <p>There may be some.</p>
  <p><a href="?q=marmalade">Try again</a></p>
</div>`

// ---------- 1. acts, without script
if (only.includes('acts')) {
  await probe('1. acts without script', async ({ page, base, blank, see, expect }) => {
    const went = async (selector) => {
      await blank(FOUR)
      const href = await page.getAttribute(selector, 'href')
      if (href.startsWith('mailto:')) return href
      await page.click(selector)
      await page.waitForLoadState()
      return new URL(page.url()).search || (page.url().endsWith('?') ? '?' : '(same)')
    }
    expect('first: the link goes', await went('#first a'), '?new')
    expect('match: the link goes', await went('#match a'), '?')
    expect('denied: the link has an address', await went('#denied a'), 'mailto:ada@example.org')
    expect('failed: the link goes', await went('#failed a'), '?q=marmalade')

    // The control: the shipped example's two buttons, on the shipped page.
    await page.goto(`${base}/dev/empty.html`)
    const before = page.url()
    const buttons = page.locator('section.empty').first().getByRole('button')
    see('shipped buttons', await buttons.evaluateAll((all) => all.map((b) => [b.textContent, b.getAttribute('type'), b.form ? 'in a form' : 'no form'])))
    for (const b of await buttons.all()) await b.click()
    await page.waitForTimeout(300)
    expect('shipped buttons go nowhere', page.url(), before)
    // The same button inside a form, as a page may well hold it, sends the form.
    await blank('<form action="/blank.html"><input type="hidden" name="sent" value="1"><section class="empty"><button class="solid">New recipe</button></section></form>')
    await page.click('button'); await page.waitForURL(/sent/)
    expect('the example button in a form sends it', new URL(page.url()).search, '?sent=1')
  }, { engines: ALL, javaScriptEnabled: false })
}

// ---------- 2. levels
const LEVELS = [1, 2, 3, 4, 5, 6]
const levels = (width) => `<div style="inline-size: ${width}px">${LEVELS.map((n) => `<div class="empty"><h${n}>No recipes yet</h${n}><p>Words.</p></div>`).join('')}</div>`
const read = (page) => page.$$eval('.empty', (boxes) => boxes.map((box) => {
  const h = box.firstElementChild, s = getComputedStyle(h)
  return [h.localName, s.color === getComputedStyle(box).color ? 'quiet' : 'text', s.fontSize]
}))
if (only.includes('levels')) await probe('2. heading levels', async ({ page, blank, see, expect }) => {
  // The repair, tried on a copy of the built stylesheet: h4) becomes h4, h5, h6) in the two selectors of empty.
  const css = readFileSync(new URL('../../../dist/insufferable.css', import.meta.url), 'utf8')
  const from = css.indexOf(':is(section, div).empty {'), to = css.indexOf('dialog.drawer', from)
  const mended = css.slice(0, from) + css.slice(from, to).replaceAll('& > :is(h1, h2, h3, h4)', '& > :is(h1, h2, h3, h4, h5, h6)') + css.slice(to)
  expect('selectors changed', (mended.length - css.length) / ', h5, h6'.length, 2)
  // Both copies go in a style element, so only the selectors differ. Colour and font of every element, not the places, which move with the sizes.
  const everything = () => page.$$eval('body *:not(style)', (all) => all.map((el) => { const s = getComputedStyle(el); return [el.localName, s.color, s.font, s.borderColor, s.margin, s.padding].join('|') }))
  for (const width of [600, 280]) {
    await blank(`<style>${css}</style>${levels(width)}`, { css: false })
    const shipped = await read(page)
    see(`${width}px shipped`, shipped)
    expect(`${width}px: h5 and h6 are quiet, the rest are not`, shipped.map((r) => r[1]), ['text', 'text', 'text', 'text', 'quiet', 'quiet'])
    const before = await everything()
    await blank(`<style>${mended}</style>${levels(width)}`, { css: false })
    const after = await read(page)
    see(`${width}px mended`, after)
    expect(`${width}px mended: all in the text colour`, after.map((r) => r[1]), Array(6).fill('text'))
    const now = await everything()
    expect(`${width}px: only h5 and h6 changed`, now.flatMap((row, i) => row === before[i] ? [] : [row.split('|')[0]]), ['h5', 'h6'])
  }
  // The bare sentence, the quiet p the tools write, and what p.empty gets.
  await blank(`<div style="inline-size: 600px"><div class="empty" id="box"><p>Nothing matches “marmalade”.</p></div><p class="empty" id="p">Nothing matches “marmalade”.</p><p id="plain">Nothing matches “marmalade”.</p></div>`)
  const drawn = (id) => page.$eval(`#${id}`, (el) => { const s = getComputedStyle(el); return [s.borderTopStyle, s.textAlign, Math.round(el.getBoundingClientRect().height)] })
  see('div.empty > p: border, align, height', await drawn('box'))
  expect('p.empty is drawn as a plain p', await drawn('p'), await drawn('plain'))
  if (process.env.SHOTS) {
    await blank(`<div style="inline-size: 600px; display: grid; gap: 1rem">${FOUR}<div class="empty"><p>Nothing matches “marmalade”.</p></div></div>`)
    await page.screenshot({ path: `${process.env.SHOTS}/empty-four.png`, fullPage: true })
  }
}, { engines: ALL })

// ---------- 3. late
const LATE = '<section class="empty" aria-labelledby="none"><h2 id="none">We could not load the recipes</h2><p>There may be some.</p><p><button type="button">Try again</button></p></section>'
if (only.includes('late')) await probe('3. arriving late', async ({ page, blank, see, expect }) => {
  const cdp = await page.context().newCDPSession(page)
  // The words Chromium holds under a node of role status.
  const tree = async () => (await cdp.send('Accessibility.getFullAXTree')).nodes
  const live = async () => (await tree()).filter((n) => !n.ignored && n.role.value === 'status')
    .map((n) => n.properties.filter((p) => ['live', 'atomic', 'relevant'].includes(p.name)).map((p) => `${p.name}=${p.value.value}`).join(' '))
  const words = async () => {
    const nodes = await tree(), byId = new Map(nodes.map((n) => [n.nodeId, n]))
    const under = (n) => [...(!n.ignored && n.role.value === 'StaticText' ? [n.name.value] : []), ...(n.role.value === 'StaticText' ? [] : (n.childIds ?? []).flatMap((id) => byId.has(id) ? under(byId.get(id)) : []))]
    return nodes.filter((n) => !n.ignored && n.role.value === 'status').flatMap(under)
  }
  const put = (selector, html) => page.$eval(selector, (el, html) => { el.innerHTML = html }, html)

  await blank('<div id="place"></div>')
  await put('#place', LATE)
  see('a, ordinary div: tree', await page.locator('body').ariaSnapshot())
  expect('a: words in a live region', await words(), [])

  await blank('<div id="place" role="status"></div>')
  await put('#place', LATE)
  see('b, status container: tree', await page.locator('body').ariaSnapshot())
  see('b: the status', await live())
  expect('b: words in a live region', await words(), ['We could not load the recipes', 'There may be some.', 'Try again'])

  await blank('<p id="state" role="status"></p><div id="place"></div>')
  await put('#place', LATE)
  await page.$eval('#state', (el) => { el.textContent = 'We could not load the recipes.' })
  see('c, a line beside it: tree', await page.locator('body').ariaSnapshot())
  see('c: the status', await live())
  expect('c: words in a live region', await words(), ['We could not load the recipes.'])
}, { engines: ['chromium'] })

// ---------- 4. where the list was
const EMPTY = '<div class="empty" id="none"><h2>No recipes yet</h2><p><a href="?new">New recipe</a></p></div>'
const table = (grid) => `<label>New recipe <input id="add"></label>
<insufferable-table ${grid ? 'grid' : ''}><table aria-label="Recipes">
<thead><tr><th>Recipe</th><th>Act</th></tr></thead>
<tbody><tr><th scope="row">Jam</th><td><button type="button" id="remove">Remove</button></td></tr></tbody></table></insufferable-table>
<script type="module" src="/dist/components/table.js"></script>`
const forms = {
  'in place of the table': (EMPTY) => { document.querySelector('insufferable-table').outerHTML = EMPTY },
  'in place of the table element': (EMPTY) => { document.querySelector('table').outerHTML = EMPTY },
  'a spanning cell': (EMPTY) => { document.querySelector('tbody').innerHTML = `<tr><td colspan="2">${EMPTY}</td></tr>` },
  'after an empty table': (EMPTY) => { document.querySelector('tbody').innerHTML = ''; document.querySelector('insufferable-table').insertAdjacentHTML('afterend', EMPTY) },
}
const where = () => { const a = document.activeElement; return a === document.body ? 'body' : `${a.localName}${a.id ? `#${a.id}` : ''} ${a.textContent.trim().slice(0, 20)}` }
if (only.includes('table')) await probe('4. where the list was', async ({ page, blank, see, expect }) => {
  const WANT = {
    plain: { 'in place of the table': 'body', 'in place of the table element': 'body', 'a spanning cell': 'body', 'after an empty table': 'body' },
    grid: { 'in place of the table': 'body', 'in place of the table element': 'body', 'a spanning cell': 'a New recipe', 'after an empty table': 'th Act' },
  }
  for (const grid of [false, true]) for (const [name, form] of Object.entries(forms)) {
    await blank(table(grid))
    await page.evaluate(() => customElements.whenDefined('insufferable-table'))
    await page.focus('#remove')
    await page.evaluate(`(${form})(${JSON.stringify(EMPTY)})`)
    await page.waitForTimeout(100)
    const kind = grid ? 'grid' : 'plain'
    expect(`${kind}, ${name}: the focus`, await page.evaluate(where), WANT[kind][name])
    if (!grid && name === 'a spanning cell') see('spanning cell: tree', await page.locator('table').ariaSnapshot())
  }
  await blank('<div class="empty"><h2 id="bare">No recipes yet</h2><h2 id="stop" tabindex="-1">No recipes yet</h2></div>')
  await page.$eval('#bare', (el) => el.focus())
  expect('a heading without tabindex refuses focus()', await page.evaluate(where), 'body')
  await page.$eval('#stop', (el) => el.focus())
  expect('with tabindex="-1" it takes it', await page.evaluate(where), 'h2#stop No recipes yet')
}, { engines: ALL })

// ---------- 5. room
const LONG = `<div class="empty" id="box"><insufferable-icon name="inbox"></insufferable-icon><h2>Noch keine Rezeptsammlungsverwaltungsunterlagen</h2>
<p>Schreibe das erste Rezept auf, oder lies eine Datei ein. ${'x'.repeat(60)}</p>
<p><button type="button" class="solid">Rezeptsammlungsverwaltung neu anlegen</button> <a class="button" href="?">Rezeptsammlungsunterlagen</a></p></div>`
// What sticks out of the box, and whether the page scrolls sideways.
const fit = (page) => page.evaluate(() => {
  const box = document.querySelector('#box').getBoundingClientRect()
  return {
    out: [...document.querySelectorAll('#box *')].filter((el) => { const r = el.getBoundingClientRect(); return r.width && (r.right > box.right + 0.5 || r.left < box.left - 0.5 || el.scrollWidth > el.clientWidth + 1 && el.clientWidth) }).map((el) => el.localName),
    sideways: document.documentElement.scrollWidth > innerWidth,
  }
})
if (only.includes('room')) await probe('5. room', async ({ page, blank, see, expect, engine }) => {
  const script = '<script type="module" src="/dist/components/icon.js"></script>'
  const good = { out: [], sideways: false }
  await blank(`<div style="inline-size: 280px">${LONG}</div>${script}`)
  expect('280px box', await fit(page), good)
  await page.setViewportSize({ width: 320, height: 700 })
  await blank(`<style>html { font-size: 200% }</style>${LONG}${script}`)
  expect('320px page, root font 200%', await fit(page), good)
  await blank(`<style>html { font-size: 200% }</style>${LONG.replace('class="empty"', '')}${script}`)
  see('control without the class', await fit(page))
  expect('control: the page scrolls sideways', (await fit(page)).sideways, true)
  if (engine !== 'webkit') {
    await page.emulateMedia({ forcedColors: 'active' })
    await blank(LONG)
    expect('forced colours: the edge', await page.$eval('#box', (el) => { const s = getComputedStyle(el); return [s.borderTopStyle, parseFloat(s.borderTopWidth) > 0] }), ['dashed', true])
  }
}, { engines: ALL })
