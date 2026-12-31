// The page printed in recipes/keep-this-beside-me.md, copied out of it, and the specimen beside it: the same steps on both, in a window
// wide, narrow and small, by key and by pointer. Then the drawer, the link that skips, the script blocked. Last, what two strangers changed or
// guessed: bars that stay, another button in a row, a batch listed twice, a row hidden by CSS, a long name, and the shell built from the print alone.
// Last of all the printed shell is narrowed while somebody types. CASE=narrow runs that part alone.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const here = (name) => readFileSync(new URL(`../recipes/${name}`, import.meta.url), 'utf8')
const blocks = [...here('keep-this-beside-me.md').matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1])
const [printed, drawer, wholeShell, skip] = blocks
const printedAt = '/specs/006-next-key/recipes/printed.html', specimen = '/specs/006-next-key/recipes/keep-this-beside-me.html', shell = '/specs/006-next-key/recipes/keep-this-beside-me-shell.html'

const change = (text, ...pairs) => pairs.reduce((now, [from, to]) => { if (!now.includes(from)) throw new Error('no longer holds ' + from); return now.replace(from, () => to) }, text)
const row = (n) => `[aria-label="Show batch ${n}"]`
const where = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id || a.getAttribute('aria-label') || a.textContent.trim() })
const inView = (page, selector) => page.$eval(selector, (el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.top >= -1 && r.bottom <= innerHeight + 1 })
const press = async (page, how, selector) => {
  if (how === 'key') { await page.focus(selector); await page.keyboard.press('Enter') } else await page.click(selector)
  await page.waitForTimeout(150)
}

if (process.env.CASE !== 'narrow') await probe('the page', async ({ page, base, see, expect, ax, engine }) => {
  // What the recipe prints of the pane and the drawer is what the two specimens hold.
  const lines = (text) => text.split('\n').map((l) => l.trim()).filter((l) => l && !/^<\/?(style|script)/.test(l))
  expect('every printed line of the shell is in the shell specimen', lines(wholeShell).filter((l) => !here('keep-this-beside-me-shell.html').includes(l)), [])
  expect('every printed line of the drawer is in the specimen', lines(drawer).filter((l) => !here('keep-this-beside-me.html').includes(l)), [])
  await page.route(`**${printedAt}`, (route) => route.fulfill({ contentType: 'text/html', body: printed }))

  for (const [name, url] of [['printed', printedAt], ['specimen', specimen]]) {
    for (const [width, height] of [[1200, 700], [390, 700], [320, 256]]) for (const how of ['key', 'pointer']) {
      const label = `${name} ${width}x${height} ${how}`
      await page.setViewportSize({ width, height }); await page.goto(base + url)
      await press(page, how, row(3))
      see(`${label}: after Show, focus`, await where(page))
      expect(`${label}: the heading is in view`, await inView(page, '#panel-title'), true)
      if (width === 1200) expect(`${label}: the focus stays`, await where(page), 'Show batch 3')
      if (name === 'specimen' && width < 700) expect(`${label}: taken to the panel`, await where(page), 'panel-title')
      await page.fill('#find', 'meech'); await page.fill('#note', 'two bruised'); await page.fill('#find', '')
      expect(`${label}: note kept, no sideways scroll`, [await page.inputValue('#note'), await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)], ['two bruised', false])
      await press(page, how, row(2))
      expect(`${label}: another batch, its own note`, [await page.textContent('#panel-title'), await page.inputValue('#note'), await page.getAttribute(row(3), 'aria-expanded')], ['Batch 2, Champion', '', 'false'])
      await press(page, how, row(3))
      expect(`${label}: the first again, its note`, await page.inputValue('#note'), 'two bruised')
      await press(page, how, '#close')
      expect(`${label}: Close goes to the row last shown, in view`, [await where(page), await inView(page, row(3)), await page.locator('#panel').isVisible()], ['Show batch 3', true, false])
      await press(page, how, row(3)); await page.fill('#find', 'champion'); await press(page, how, '#close')
      expect(`${label}: Close with the row filtered away`, await where(page), 'find')
    }
    await page.setViewportSize({ width: 1200, height: 700 }); await page.goto(base + url); await press(page, 'key', row(3))
    see(`${name}: role`, (await ax('#panel')).split('\n')[0])
    await press(page, 'key', row(3)); expect(`${name}: the same button puts it away`, await page.locator('#panel').isVisible(), false)
    await press(page, 'key', row(3)); await page.fill('#note', 'two bruised'); await page.evaluate(() => note.setSelectionRange(7, 7))
    for (const width of [390, 1200]) { await page.setViewportSize({ width, height: 700 }); await page.waitForTimeout(200); expect(`${name}: window to ${width} while typing, the note is in view`, await inView(page, '#note'), true) }
    expect(`${name}: narrowed and widened while typing`, await page.evaluate(() => [document.activeElement.id, note.value, note.selectionStart]), ['note', 'two bruised', 7])
    // The list drawn again: Close cannot find its row, and goes to the filter. The note was kept by address.
    await page.evaluate(() => { list.innerHTML = list.innerHTML }); await press(page, 'key', '#close')
    expect(`${name}: list drawn again, Close`, await where(page), 'find')
    await press(page, 'key', row(3)); expect(`${name}: list drawn again, the note`, await page.inputValue('#note'), 'two bruised')
    await page.fill('#find', 'sho'); expect(`${name}: the word on the button is not searched`, await page.locator('#list li:visible').count(), 0)
  }

  // A press on a button whose panel is open but out of sight goes to it, and does not close it.
  await page.setViewportSize({ width: 390, height: 700 }); await page.goto(base + specimen); await press(page, 'key', row(3))
  await page.evaluate(() => scrollTo(0, 0)); await press(page, 'key', row(3))
  expect('open but out of sight, pressed again', [await where(page), await inView(page, '#panel-title')], ['panel-title', true])

  await page.goto(base + specimen); await press(page, 'key', '[commandfor=filters][command=show-modal]')
  await page.check('#ripe'); await page.keyboard.press('Escape'); await page.waitForTimeout(600)
  expect('drawer left by Escape: focus on its button, choice kept', [await where(page), await page.isChecked('#ripe'), 25 - await page.locator('#list li:visible').count()], ['Filters', true, 8])

  // The skip link, put into the shell specimen as the recipe says.
  await page.route('**/keep-this-beside-me-shell.html', async (route) => {
    const response = await route.fetch(), text = await response.text()
    await route.fulfill({ response, body: text.replace('<insufferable-shell>', () => skip.split('\n')[0] + '<insufferable-shell>').replace('<main class="pane"', '<main class="pane" id="document" tabindex="-1"').replace('</html>', () => skip.slice(skip.indexOf('<script'))) })
  })
  await page.setViewportSize({ width: 1200, height: 700 }); await page.goto(`${base}${shell}#/a/record?panel=node`); await page.waitForTimeout(300)
  await press(page, 'key', '#skip')
  expect('skip link: in the document, address untouched', [await where(page), await page.evaluate(() => location.hash)], ['document', '#/a/record?panel=node'])

  const context = await page.context().browser().newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 700 } })
  const bare = await context.newPage(); await bare.goto(base + specimen)
  expect('no script: buttons, filter, panel, links', [await bare.locator('button:visible').count(), await bare.locator('#find').isVisible(), await bare.locator('#panel').isVisible(), await bare.locator('#list a:visible').count()], [0, false, false, 25])
  await context.close()

  // What the strangers changed.
  await page.unrouteAll()
  const load = async (body, width = 1200) => {
    await page.unrouteAll(); await page.route(`**${printedAt}`, (route) => route.fulfill({ contentType: 'text/html', body }))
    await page.setViewportSize({ width, height: 700 }); await page.goto(base + printedAt); await page.waitForTimeout(200)
  }
  const li = (n) => printed.match(new RegExp(`<li [^\\n]*/batches/${n}"[^\\n]*</li>`))[0]
  const many = change(printed, [li(3), li(3) + Array.from({ length: 40 }, (_, i) => li(3).replaceAll('Batch 3', `Batch ${i + 4}`).replace('batch 3', `batch ${i + 4}`).replace('batches/3', `batches/${i + 4}`)).join('\n')])
  const drawn = () => page.evaluate(() => { const t = document.getElementById('panel-title'), r = t.getBoundingClientRect(); return [r.top + 1, r.bottom - 1].every((y) => t.contains(document.elementFromPoint(r.left + 1, y))) })

  const bars = change(many, ['<h1>Quince batches</h1>', '<header style="position:sticky;top:0;z-index:1;background:canvas;block-size:5rem"><h1>Quince batches</h1></header><footer style="position:fixed;inset:auto 0 0;z-index:1;background:canvas;block-size:5rem">Saved</footer>'])
  const cleared = change(bars, ['position: sticky; top: 1rem; max-block-size: calc(100vh - 2rem)', 'position: sticky; top: 6rem; max-block-size: calc(100vh - 12rem)'], ['  body { margin: 1rem; }', '  html { scroll-padding-block: 6rem; }\n  body { margin: 1rem; }'])
  for (const width of [1200, 390]) for (const [name, body] of [['bars, nothing said', bars], ['bars, cleared as the recipe says', cleared]]) {
    await load(body, width); await page.evaluate(() => scrollTo(0, 600)); await press(page, 'key', row(30))
    const now = [await where(page), await drawn()]
    if (name === 'bars, nothing said') see(`${name}, ${width}: focus, heading uncovered`, now)
    else expect(`${name}, ${width}: focus, heading uncovered`, now, [width === 1200 ? 'Show batch 30' : 'panel-title', true])
    if (name === 'bars, nothing said' && width === 1200) expect('  the covered panel is known to be covered', now, ['panel-title', false])
    // Open, scroll the heading under the header, press the row's button again.
    if (width === 390) {
      await page.evaluate(() => scrollTo(0, scrollY + document.getElementById('panel-title').getBoundingClientRect().top - 20)); await press(page, 'key', row(43))
      const again = [await where(page), await drawn()]
      if (body === cleared) expect(`${name}, ${width}: from the last row`, again[1], true); else see(`${name}, ${width}: from the last row`, again)
    }
  }

  await load(change(printed, ['Show</button></li>', 'Show</button> <button type="button" id="print">Print label</button></li>'])); await press(page, 'key', '#print')
  expect('another button in a row does not open the panel', await page.locator('#panel').isVisible(), false)

  await load(change(printed, ['<ul id="list">', '<ul id="list">\n' + li(3).replace('Show batch 3', 'Show batch 3, latest')]))
  await press(page, 'key', '[aria-label="Show batch 3, latest"]'); await page.fill('#note', 'two bruised'); await press(page, 'key', row(3))
  expect('listed twice: one note', await page.inputValue('#note'), 'two bruised')

  await load(printed); await press(page, 'key', row(3)); await page.addStyleTag({ content: '#list li:last-child { display: none }' }); await press(page, 'key', '#close')
  expect('a row hidden by a rule of CSS: Close goes to the filter', await where(page), 'find')

  await load(change(printed, ['Batch 3, Meech', 'Batch 3, Meech_orchardNorth_lot0042_secondPicking_cellarShelf2_checked_final_v2.csv']), 800); await press(page, 'key', row(3))
  expect('a long name at 800: nothing past the window', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)

  // The same rows in a table. The control asks for an li, as an earlier version did.
  const table = change(printed, ['<ul id="list">', '<table><thead><tr><th>Batch</th><th>Panel</th></tr></thead><tbody id="list">'], ['  </ul>', '  </tbody></table>'])
    .replace(/<li (data-weight[^>]*)>(<a.*?<\/a>)(.*?)(<button.*?<\/button>)<\/li>/g, '<tr $1><th>$2$3</th><td>$4</td></tr>')
  for (const [label, body, want] of [['a table', table, ['Batch 3, Meech', true]], ['CONTROL a table, asking for an li', change(table, ["closest('li, tr')", "closest('li')"]), ['Batch', false]]]) {
    await load(body); await press(page, 'key', row(3))
    expect(`${label}: Show`, [await page.textContent('#panel-title'), await page.locator('#panel').isVisible()], want)
    if (!want[1]) continue
    await page.fill('#note', 'two bruised'); await page.fill('#find', 'vranja')
    expect('  filtered, the note kept', [await page.locator('#list tr:visible').count(), await page.inputValue('#note')], [1, 'two bruised'])
    await press(page, 'key', '#close'); expect('  Close, the row filtered away', await where(page), 'find')
  }

  // A form around the first page, and a note that must be filled. The control has not the lines the recipe prints for it.
  const form = change(printed, ['<div class="desk">', '<form id="save" action="/saved"><div class="desk">'], ['</aside>\n</div>', '</aside>\n</div><button id="send">Save</button></form>'], ['<textarea id="note"', '<textarea id="note" name="note" required'])
  const opens = here('keep-this-beside-me.md').match(/```js\n([\s\S]*?)```/)[1]
  for (const [label, body, want] of [['a form around the page', change(form, ['  function filter()', opens + '\n  function filter()']), ['note', true, 'true']], ['CONTROL without the lines', form, ['send', false, 'false']]]) {
    await load(body); await press(page, 'key', row(3)); await press(page, 'key', '#close'); await press(page, 'key', '#send'); await page.waitForTimeout(300)
    expect(`${label}: Save with the note empty and the panel closed`, [await where(page), await page.locator('#panel').isVisible(), await page.getAttribute(row(3), 'aria-expanded')], want)
    if (!want[1]) continue
    await load(body); await press(page, 'key', '#send'); await page.waitForTimeout(300); expect('  before any batch was shown', await where(page), 'note')
    await press(page, 'key', '#close'); expect('  and Close', [await where(page), await page.locator('#panel').isVisible()], ['find', false])
  }

  await page.goto(base + specimen); await press(page, 'key', row(3))
  let tabs = 0; while (await where(page) !== 'note' && tabs < 90) { await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); tabs++ }
  see('presses of Tab from Show batch 3 to the note, of 25 rows', tabs)

  // The shell, from the print alone, with the kit as shipped.
  const kit = '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>x</title><link rel="stylesheet" href="/dist/insufferable.css">' + ['toolbar', 'splitter', 'shell'].map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
  const two = change(wholeShell, ['aria-controls="batch">Batch</button>', 'aria-controls="batch">Batch</button>\n<button type="button" aria-expanded="false" aria-controls="store">Store</button>'],
    ['</insufferable-shell>', '<aside class="pane" id="store" aria-label="Store" hidden><label>Shelf <input name="shelf" form="save" required></label></aside></insufferable-shell>'])
  const name = () => page.evaluate(() => document.activeElement.getAttribute('name') || document.activeElement.textContent.trim().slice(0, 20))
  for (const width of [1200, 900]) for (const [label, body] of [['one pane', wholeShell], ['two panes', two]]) {
    await load(kit + body, width); await page.waitForFunction(() => customElements.get('insufferable-shell') && customElements.get('insufferable-toolbar')); await page.waitForTimeout(200)
    const dock = '.dock button'
    if (width === 900) { await press(page, 'key', dock); await page.waitForTimeout(200) }
    expect(`shell ${label} ${width}: the dock's button and the pane agree`, [await page.locator('#batch').isVisible(), await page.getAttribute(dock, 'aria-expanded')], [true, 'true'])
    if (width === 1200) {
      const wide = () => page.$eval('#batch', (p) => Math.round(p.getBoundingClientRect().width)), before = await wide()
      await press(page, 'key', '[data-by="20"]'); expect(`shell ${label}: Wider`, await wide() - before, 58)
    }
    await page.fill('[name=name]', ''); await press(page, 'key', '[data-closes]'); await page.waitForTimeout(200)
    expect(`shell ${label} ${width}: Close inside`, [await page.locator('#batch').isVisible(), await name()], [false, 'Batch'])
    await press(page, 'key', '#save button'); await page.waitForTimeout(400)
    expect(`shell ${label} ${width}: Save goes to the first empty field`, [await page.locator('#batch').isVisible(), await name()], [true, 'name'])
    if (label === 'two panes') {
      await page.fill('[name=name]', 'Vranja'); if (width === 900) { await page.keyboard.press('Escape'); await page.waitForTimeout(300) }
      await press(page, 'key', '#save button'); await page.waitForTimeout(400)
      expect(`shell ${label} ${width}: then to the second`, await name(), 'shelf')
    }
  }
})

// The shell again, from the print: type in the pane, narrow the window, Escape, Enter, widen. Then Close, refused by the app.
await probe('the shell, narrowed while typing', async ({ page, base, see, expect }) => {
  const kit = '<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>x</title><link rel="stylesheet" href="/dist/insufferable.css">' + ['toolbar', 'splitter', 'shell'].map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
  await page.route(`**${printedAt}`, (route) => route.fulfill({ contentType: 'text/html', body: kit + wholeShell }))
  const open = async (width) => { await page.setViewportSize({ width, height: 700 }); await page.goto(base + printedAt); await page.waitForFunction(() => customElements.get('insufferable-shell') && customElements.get('insufferable-toolbar')); await page.waitForTimeout(300) }
  const size = async (width) => { await page.setViewportSize({ width, height: 700 }); await page.waitForTimeout(300) }
  const now = () => page.evaluate(() => [document.activeElement.getAttribute('name') || document.activeElement.getAttribute('aria-controls') || document.activeElement.dataset.closes || document.activeElement.localName, document.getElementById('batch').checkVisibility(), document.querySelector('.dock button').getAttribute('aria-expanded'), document.querySelector('textarea').value])
  await open(1200); await page.focus('textarea'); await page.keyboard.type('two bruised'); await size(900); await page.keyboard.type('!')
  expect('narrowed while typing: focus, pane shown, button, note', await now(), ['note', true, 'true', 'two bruised!'])
  await page.keyboard.press('Escape'); await page.waitForTimeout(300)
  expect('Escape', await now(), ['batch', false, 'false', 'two bruised!'])
  await page.keyboard.press('Enter'); await page.waitForTimeout(300)
  expect('Enter', (await now()).slice(1), [true, 'true', 'two bruised!'])
  await page.focus('textarea'); await size(1200)
  expect('wide again, in the field', await now(), ['note', true, 'true', 'two bruised!'])
  await open(900); await press(page, 'key', '.dock button'); await page.focus('textarea'); await page.keyboard.type('half')
  await page.evaluate(() => { window.changes = 0; document.querySelector('textarea').addEventListener('change', () => window.changes++) })
  await size(1200)
  see('opened by its button, typed in, widened: change events on the half-written word', await page.evaluate(() => window.changes))
  expect('  and the field keeps the focus', (await now())[0], 'note')
  for (const width of [1200, 900]) {
    await open(width); if (width === 900) await press(page, 'key', '.dock button')
    await page.evaluate(() => document.addEventListener('command', (event) => { if (event.command === '--expand') event.preventDefault() }, true))
    await press(page, 'key', '[data-closes]'); await page.waitForTimeout(300)
    expect(`${width}: Close inside, refused: focus, pane, button`, (await now()).slice(0, 3), ['batch', true, 'true'])
  }
})
