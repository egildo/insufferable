// A stranger's build of "Keep this beside me", put through the recipe's claims.
import { probe } from '../../probes/browser.mjs'

const at = '/specs/006-next-key/notes/recipes/keep-this-beside-me-built.html'
const where = () => { const e = document.activeElement; return e.getAttribute('aria-label') || e.id || (e.tagName === 'BUTTON' ? e.textContent : e.tagName) }
const inView = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight }

await probe('built page', async ({ page, base, engine, see, expect, ax }) => {
  const f = () => page.evaluate(where)
  const size = (width, height = 800) => page.setViewportSize({ width, height })
  const open = async (width = 1200) => { await size(width); await page.goto(base + at); await page.waitForFunction(() => !document.querySelector('[data-js]').hidden) }
  const show = (n) => page.getByRole('button', { name: `Show batch ${n}`, exact: true })
  const key = async (n) => { await show(n).focus(); await page.keyboard.press('Enter') }
  const close = page.locator('#close')

  const bare = await page.context().browser().newContext({ javaScriptEnabled: false })
  const p2 = await bare.newPage(); await p2.goto(base + at)
  expect('no script: links, Show buttons, filter, panel shown', [await p2.locator('#list a').count(), await p2.locator('#list button:visible').count(), await p2.locator('#find').isVisible(), await p2.locator('#panel').isVisible()], [25, 0, false, false])
  see('no script: Filters button visible', await p2.getByRole('button', { name: 'Filters' }).isVisible())
  await bare.close()

  await open()
  await key(3)
  expect('1200 key: focus stays', await f(), 'Show batch 3')
  see('1200 panel beside (panel left, list right)', await page.evaluate(() => [panel.getBoundingClientRect().left, list.getBoundingClientRect().right]))
  see('tree', await ax('#panel'))

  await open(1200); await show(3).click()
  see('1200 mouse: focus after click', await f())
  await page.keyboard.press('Tab'); see('1200 mouse: next Tab', await f())

  await open(390); await key(3)
  expect('390: focus to heading', await f(), 'panel-title')
  see('390: heading, note, close in view', [await page.evaluate(inView, '#panel-title'), await page.evaluate(inView, '#note'), await page.evaluate(inView, '#close')])

  // heading only just in view: put its bottom on the window's bottom edge
  await open(390); await key(25)
  const bottom = await page.evaluate(() => { const b = document.querySelector('#panel-title').getBoundingClientRect().bottom + scrollY; document.querySelector('#close').click(); return b })
  await page.evaluate((b) => { scrollTo(0, Math.ceil(b) - innerHeight); document.querySelector('[aria-label="Show batch 25"]').focus({ preventScroll: true }) }, bottom)
  await page.keyboard.press('Enter')
  see('heading at the bottom edge: focus, note in view, Close in view', [await f(), await page.evaluate(inView, '#note'), await page.evaluate(inView, '#close')])

  await open()
  await key(3); await page.locator('#note').fill('soft at the stalk')
  await page.locator('#find').fill('champion'); await page.locator('#find').fill('meech')
  expect('filter twice: note and filter', await page.evaluate(() => [note.value, document.querySelector('#find').value]), ['soft at the stalk', 'meech'])
  await page.locator('#find').fill('sho')
  see('filter "sho": rows left of 25', await page.locator('#list li:visible').count())

  // narrow and widen while typing
  await open(); await key(3); await page.locator('#note').focus(); await page.keyboard.type('soft stalk')
  for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowLeft')
  await size(390)
  see('narrowed: note top and window height', await page.evaluate(() => [Math.round(note.getBoundingClientRect().top), innerHeight]))
  see('narrowed while typing: focus, caret, note in view', [await f(), await page.evaluate(() => note.selectionStart), await page.evaluate(inView, '#note')])
  await page.keyboard.type('X')
  see('after one letter: note top', await page.evaluate(() => Math.round(note.getBoundingClientRect().top)))
  see('after one letter: note in view, value', [await page.evaluate(inView, '#note'), await page.locator('#note').inputValue()])
  await size(1200)
  expect('widened: focus', await f(), 'note')

  // caret and undo across close, and across another batch
  await open(); await key(3); await page.locator('#note').focus(); await page.keyboard.type('soft stalk')
  await page.evaluate(() => note.setSelectionRange(4, 4))
  await close.click(); await key(3)
  see('close, same batch again: caret (was 4)', await page.evaluate(() => note.selectionStart))
  await key(4); await key(3)
  see('other batch and back: caret (was 4), note', await page.evaluate(() => [note.selectionStart, note.value]))
  await page.locator('#note').focus(); await page.keyboard.press(process.platform === 'darwin' ? 'Meta+z' : 'Control+z')
  see('undo after coming back', await page.locator('#note').inputValue())

  // close
  await open(390); await key(3); await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await close.click()
  expect('390 close: focus', await f(), 'Show batch 3')
  see('390 close: row button in view', await page.evaluate(inView, '[aria-label="Show batch 3"]'))
  await key(3); await page.locator('#find').fill('champion'); await close.click()
  expect('close, row filtered: focus', await f(), 'find')

  // same button again
  await open(); await key(3); await key(3)
  see('same button again, wide: panel hidden, focus', [await page.locator('#panel').isHidden(), await f()])

  // the drawer filter
  await open(); await key(2)
  await page.getByRole('button', { name: 'Filters' }).click()
  await page.locator('#ripe').check(); await page.keyboard.press('Escape')
  await page.waitForTimeout(300)
  see('drawer Escape: choice kept, focus', [await page.locator('#ripe').isChecked(), await f()])
  see('rows left, panel still shown, its title', [await page.locator('#list li:visible').count(), await page.locator('#panel').isVisible(), await page.locator('#panel-title').textContent()])
  await close.click()
  await page.waitForTimeout(300)
  see('close when the Filters have hidden the row: focus', await f())

  // the surrounding form
  await open(); await key(3); await page.locator('#note').fill('n3')
  await page.evaluate(() => { window.sent = []; document.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); sent.push([...new FormData(e.target)]) }) })
  await page.locator('#find').fill('meech'); await page.keyboard.press('Enter')
  see('Enter in the filter: submissions', await page.evaluate(() => sent))

  // redraw, which the recipe says should break it
  await open(); await key(3); await page.evaluate(() => { list.innerHTML = list.innerHTML }); await close.click()
  await page.waitForTimeout(300)
  see('redraw then Close: focus', await f())

  // with the kit's stylesheet, as the drawer needs
  await open(); await page.addStyleTag({ url: `${base}/dist/insufferable.css` }); await key(3)
  see('kit css: panel left, list right, panel width', await page.evaluate(() => [panel.getBoundingClientRect().left, list.getBoundingClientRect().right, panel.getBoundingClientRect().width]))
  await page.getByRole('button', { name: 'Filters' }).click()
  see('kit css: drawer box x, width, height', await page.evaluate(() => { const r = filters.getBoundingClientRect(); return [r.x, r.width, r.height] }))
})

// The shell snippet exactly as printed, wrapped in what a stranger would guess.
const rec = (await import('node:fs')).readFileSync(new URL('../../recipes/keep-this-beside-me.md', import.meta.url), 'utf8')
const pane = rec.split('## In the shell')[1].split('```html\n')[1].split('```')[0]

await probe('shell snippet', async ({ page, blank, see }) => {
  for (const width of [1200, 900]) {
    await page.setViewportSize({ width, height: 700 })
    await blank(`<form id="save"></form><insufferable-shell>
      <nav aria-label="Panes"><button type="button" aria-controls="batch" aria-expanded="true">Batch</button></nav>
      ${pane}
      <main class="pane"><h1>Batches</h1><p>List</p><button form="save">Save</button></main>
    </insufferable-shell>
    <script type="module" src="/dist/components/shell.js"></script><script type="module" src="/dist/components/splitter.js"></script>`)
    await page.waitForTimeout(500)
    const dock = page.getByRole('button', { name: 'Batch', exact: true })
    const state = async () => [await dock.getAttribute('aria-expanded'), await page.locator('#batch').isVisible(), await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.textContent.slice(0, 20))]
    see(`${width}: defined`, await page.evaluate(() => [!!customElements.get('insufferable-shell'), !!customElements.get('insufferable-splitter'), document.querySelector('insufferable-splitter').value]))
    see(`${width}: at load [expanded, pane visible, focus]`, await state())
    if (width === 900) { await dock.click(); await page.waitForTimeout(300); see('900: after the dock button', await state()) }
    const w = () => page.locator('#batch').evaluate((e) => Math.round(e.getBoundingClientRect().width))
    if (await page.getByRole('button', { name: 'Wider: Batch' }).isVisible()) {
      const a = await w(); await page.getByRole('button', { name: 'Wider: Batch' }).click(); see(`${width}: Wider, width`, [a, await w()])
    } else see(`${width}: width buttons visible`, false)
    if (!await page.getByRole('button', { name: 'Close: Batch' }).isVisible()) { see(`${width}: Close inside`, 'not visible'); continue }
    await page.getByRole('button', { name: 'Close: Batch' }).click()
    see(`${width}: after Close inside`, await state())
    await page.getByRole('button', { name: 'Save' }).click(); await page.locator('input[name=name]').evaluate((e) => { e.value = '' })
    if (await page.locator('#batch').isVisible()) await dock.click()
    await page.getByRole('button', { name: 'Save' }).click()
    see(`${width}: empty Name, Save`, await state())
  }
})
