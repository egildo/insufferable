// Tries to make recipes/keep-this-beside-me.md false. Its printed page, and its shell specimen, each changed as a real author might,
// used by keyboard.
// An `expect` states what happens now. A line that begins `limit` is a break that still works, and the recipe warns of it.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const here = (name) => readFileSync(new URL(`../recipes/${name}`, import.meta.url), 'utf8')
const printed = here('keep-this-beside-me.md').match(/```html\n([\s\S]*?)```/)[1]
const shell = here('keep-this-beside-me-shell.html')
const swap = (text, from, to) => { if (!text.includes(from)) throw new Error('no longer holds ' + from); return text.replace(from, () => to) }
const li = (n) => printed.match(new RegExp(`<li [^\\n]*/batches/${n}"[^\\n]*</li>`))[0]
const rows = (count) => swap(printed, li(3), li(3) + Array.from({ length: count }, (_, i) => li(3).replaceAll('Batch 3', `Batch ${i + 4}`).replace('batch 3', `batch ${i + 4}`)).join('\n'))
const path = '/specs/006-next-key/recipes/broken.html', shellPath = '/specs/006-next-key/recipes/broken-shell.html'
const row = (n) => `[aria-label="Show batch ${n}"]`

await probe('the page and the shell, changed', async ({ page, base, see, expect }) => {
  const settle = () => page.waitForTimeout(200)
  const load = async (body, width = 1200, height = 700, at = path) => {
    await page.unrouteAll()
    await page.route(`**${at}`, (route) => route.fulfill({ contentType: 'text/html', body }))
    await page.setViewportSize({ width, height }); await page.goto(base + at); await settle()
  }
  const enter = async (selector) => { await page.focus(selector); await page.keyboard.press('Enter'); await settle() }
  const where = () => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.getAttribute('name') || a.id || a.getAttribute('aria-label') || a.textContent.trim() })
  // Is the heading what is drawn at its own place, or is it off the window, or covered? Or else did the focus go to it?
  const shown = () => page.evaluate(() => {
    const t = document.getElementById('panel-title'), r = t.getBoundingClientRect(), x = r.left + 5, y = r.top + r.height / 2
    return x >= 0 && x < innerWidth && y >= 0 && y < innerHeight && document.elementFromPoint(x, y) === t
  })

  // Control
  await load(printed, 800); await enter(row(3))
  expect('control, 800 px: the heading can be seen', await shown(), true)

  // A longer name: one unbroken word, as a file or lot name is.
  const long = swap(printed, 'Batch 3, Meech', 'Batch 3, Meech_orchardNorth_lot0042_secondPicking_cellarShelf2_checked_final_v2.csv')
  for (const [width, height] of [[800, 700], [1024, 700]]) {
    await load(long, width, height); await enter(row(1))
    see(`long name, ${width}: heading left edge, window, focus`, [await page.$eval('#panel-title', (t) => Math.round(t.getBoundingClientRect().left)), width, await where()])
    see(`long name, ${width}: panel right edge, page width`, await page.evaluate(() => [Math.round(panel.getBoundingClientRect().right), document.documentElement.scrollWidth]))
    expect(`long name, ${width}: the panel is seen, or the person is taken to it`, await shown() || await where() === 'panel-title', true)
  }

  // The author adds a header that stays at the top. The person is far down a long list at a wide window.
  const sticky = swap(rows(40), '<h1>Quince batches</h1>', '<header style="position:sticky;top:0;z-index:1;background:canvas;block-size:5rem"><h1>Quince batches</h1></header>')
  await load(sticky, 1200, 700); await page.evaluate(() => scrollTo(0, 600)); await enter(row(30))
  see('sticky header: heading top, focus', [await page.$eval('#panel-title', (t) => Math.round(t.getBoundingClientRect().top)), await where()])
  expect('limit: under a bar that stays, the heading is covered', await shown(), false)

  await load(swap(sticky, 'sticky; top: 1rem;', 'sticky; top: 6rem;'), 1200, 700); await page.evaluate(() => scrollTo(0, 600)); await enter(row(30))
  expect('repair tried, panel top clears the header: the heading is seen', await shown(), true)

  // "What should not break it: another button in a row."
  const second = swap(printed, 'Show</button></li>', 'Show</button> <button type="button" id="print">Print label</button></li>')
  await load(second); await enter('#print')
  expect('another button in a row: pressing it leaves the panel shut', await page.locator('#panel').isVisible(), false)
  see('another button: its aria-expanded, panel heading', [await page.getAttribute('#print', 'aria-expanded'), await page.textContent('#panel-title')])

  await load(swap(second, `target.closest('button[aria-controls="panel"]')`, "target.closest('button')")); await enter('#print')
  expect('control, any button in the row: it opens', await page.locator('#panel').isVisible(), true)

  // A second copy: the batch is also listed first, as picked lately.
  const twice = swap(printed, '<ul id="list">', '<ul id="list">\n' + li(3).replace('Show batch 3', 'Show batch 3, latest'))
  await load(twice); await enter('[aria-label="Show batch 3, latest"]'); await page.fill('#note', 'two bruised'); await enter(row(3))
  expect('listed twice: the note is there from the other row', await page.inputValue('#note'), 'two bruised')

  // Nested: a row holds a list of its crates.
  const nested = swap(printed, 'aria-controls="panel" aria-expanded="false" data-js hidden>Show</button></li>', 'aria-controls="panel" aria-expanded="false" data-js hidden>Show</button><ul><li>Crate A</li></ul></li>')
  await load(nested); await enter(row(1)); await page.fill('#note', 'x'); await page.fill('#find', 'crate a'); await enter('#close')
  expect('nested list in a row: the filter reads the link alone, the row goes, and Close goes to the filter', await where(), 'find')

  // Another direction.
  await load(swap(long, '<html lang="en">', '<html lang="he" dir="rtl">'), 1200)
  await enter(row(3))
  expect('right to left at 1200, long name: seen or taken', await shown() || await where() === 'panel-title', true)
  await load(swap(printed, '<html lang="en">', '<html lang="he" dir="rtl">'), 390); await page.fill('#note', '').catch(() => {}); await enter(row(3))
  expect('right to left at 390: seen or taken', await shown() || await where() === 'panel-title', true)

  // A late script: the person tabs to a link and presses before it runs. Nothing to lose yet; the link works.
  await page.unrouteAll()
  await page.route(`**${path}`, (route) => route.fulfill({ contentType: 'text/html', body: swap(printed, "const [list,", "await new Promise((done) => setTimeout(done, 1500))\n  const [list,") }))
  await page.goto(base + path, { waitUntil: 'commit' }); await page.waitForSelector('#list a')
  expect('late script: no dead button on offer', await page.locator('#list button:visible').count(), 0)

  // The shell: a second required field in the same closed pane.
  const both = swap(shell, '<textarea name="note" form="save">', '<textarea name="note" form="save" required>')
  for (const [name, body] of [['one required (control)', shell], ['two required', both]]) for (const width of [1200, 900]) {
    await load(body, width, 700, shellPath)
    await page.waitForFunction(() => customElements.get('insufferable-shell'))
    if (width === 1200) await enter('.dock button') // close it in the row
    if (name === 'two required' || width) await page.evaluate(() => { document.querySelector('[name=name]').value = '' })
    await enter('#save button'); await page.waitForTimeout(400)
    expect(`shell ${width}, ${name}: Save opens the pane, focus on Name`, [await page.locator('#batch').isVisible(), await where()], [true, 'name'])
  }

  // The shell: a second pane with its own required field, both closed.
  const panes = swap(swap(shell, 'aria-controls="batch">Batch</button>', 'aria-controls="batch">Batch</button>\n    <button type="button" aria-expanded="false" aria-controls="store">Store</button>'),
    '</insufferable-shell>', '<aside class="pane" id="store" aria-label="Store" hidden><label>Shelf <input name="shelf" form="save" required></label></aside>\n</insufferable-shell>')
  for (const width of [1200, 900]) {
    await load(panes, width, 700, shellPath)
    await page.waitForFunction(() => customElements.get('insufferable-shell'))
    if (width === 1200) await enter('.dock button')
    await page.evaluate(() => { document.querySelector('[name=name]').value = '' })
    await enter('#save button'); await page.waitForTimeout(400)
    see(`shell ${width}, two panes: visible batch/store, focus`, [await page.locator('#batch').isVisible(), await page.locator('#store').isVisible(), await where()])
    expect(`shell ${width}, two panes: the focus is on a field that stops Save`, ['name', 'shelf'].includes(await where()), true)
    expect(`shell ${width}, two panes: the focus is on the first such field, Name`, await where(), 'name')
    await enter('#save button'); await page.waitForTimeout(400)
    see(`shell ${width}, two panes, Save again: visible batch/store, focus`, [await page.locator('#batch').isVisible(), await page.locator('#store').isVisible(), await where()])
  }
})
