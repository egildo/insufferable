// A walk through dev/studio.html with real keys and clicks: find, explore, change, remove, conflict, log.
// `expect` states what the page does today; a miss means the walk's note is out of date.
// Engines: all three, or ENGINES=chromium.
import { probe } from './browser.mjs'

const engines = process.env.ENGINES?.split(',') ?? ['chromium', 'firefox', 'webkit']

await probe('walk: edit a document', async ({ page, base, engine, see, expect, ax }) => {
  const mod = 'Meta' // the machine is a Mac
  // WebKit refuses the page's CSS module imports: record that, then serve it a copy that fetches the same two sheets.
  if (engine === 'webkit') {
    const errors = []
    const note = (e) => errors.push(e.message)
    page.on('pageerror', note)
    await page.goto(`${base}/dev/studio.html`); await page.waitForTimeout(1500)
    see('unadapted page: errors, tree role, styles adopted', [errors, await page.evaluate(() => { const r = document.querySelector('#studio').shadowRoot; return [r.querySelector('insufferable-tree').getAttribute('role'), r.adoptedStyleSheets.length] })])
    page.off('pageerror', note)
    await page.route('**/dev/studio.html', async (route) => {
      const response = await route.fetch()
      const body = (await response.text()).replace(/import (\w+) from '([^']+\.css)' with \{ type: 'css' \};/g, "const $1 = new CSSStyleSheet({ baseURL: new URL('$2', location).href }); $1.replaceSync(await (await fetch('$2')).text());")
      await route.fulfill({ response, body })
    })
  }
  const open = async () => {
    await page.goto(`${base}/dev/studio.html`)
    await page.waitForFunction(() => customElements.get('insufferable-shell') && customElements.get('insufferable-tree') && document.querySelector('#studio').shadowRoot.querySelector('insufferable-tree[role=tree]'))
    await page.evaluate(() => {
      window.heard = []
      const root = document.querySelector('#studio').shadowRoot
      root.addEventListener('command', (e) => window.heard.push(`${e.command} ${e.source.value || e.source.getAttribute?.('aria-controls') || e.source.querySelector?.(':scope > span')?.textContent.trim().replace(/\s+/g, ' ') || ''}`.trim()), { capture: true })
    })
  }
  const heard = () => page.evaluate(() => window.heard.splice(0))
  const inRoot = (fn, arg) => page.evaluate(([src, a]) => new Function('r', 'a', `return (${src})(r, a)`)(document.querySelector('#studio').shadowRoot, a), [fn.toString(), arg])
  const focused = () => inRoot((r) => {
    const a = r.activeElement
    if (!a) return document.activeElement === document.body ? 'body' : document.activeElement.tagName
    return (a.matches('li') ? a.querySelector(':scope > span').textContent : a.getAttribute('aria-label') || a.id || a.textContent).trim().replace(/\s+/g, ' ')
  })
  const selected = () => inRoot((r) => [...r.querySelectorAll('li[aria-selected=true] > span')].map((s) => s.textContent.trim().replace(/\s+/g, ' ')))
  // Everything outside the tree that could follow a selection or an edit.
  const elsewhere = () => inRoot((r) => [r.querySelector('#desk').innerText, r.querySelector('#rules').querySelector('p small, :scope > p small')?.textContent, [...r.querySelectorAll('#rules > p small')].map((s) => s.textContent).join(), r.querySelector('#source code').textContent, r.querySelector('#desk header').innerText, [...r.querySelectorAll('.chips code')].map((c) => c.textContent).join()].join('|'))
  const amount = () => inRoot((r) => r.querySelector('#amount').value)

  await open()
  const before = await elsewhere()

  // Find a paragraph
  await inRoot((r) => r.querySelector('[aria-controls=structure][aria-expanded]').focus())
  await page.keyboard.press('Tab')
  for (let i = 0; i < 3 && (await focused()) !== 'Paragraph Paola Esempio .name'; i++) await page.keyboard.press('Tab')
  see('Tab into the tree lands on', await focused())
  await page.keyboard.type('via')
  expect('type-ahead "via"', await focused(), 'Paragraph Via Immaginaria 12')
  expect('selection after finding', await selected(), ['Paragraph Paola Esempio .name'])
  await page.waitForTimeout(700)
  await page.keyboard.type('puoi')
  expect('type-ahead for a paragraph inside a closed section reaches it', (await focused()).includes('Puoi'), false)
  see('it lands on', await focused())
  await page.getByRole('treeitem', { name: /Via Immaginaria/ }).focus()

  // Explore siblings without selecting
  await heard()
  const walk = []
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowUp']) { await page.keyboard.press(key); walk.push(`${key}: ${await focused()}`) }
  see('arrows', walk)
  expect('selection after exploring', await selected(), ['Paragraph Paola Esempio .name'])
  expect('commands sent by moving focus', await heard(), [])
  expect('anything else moved', (await elsewhere()) !== before, false)
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown')
  const explored = await focused()
  await page.keyboard.press('Tab'); await page.keyboard.press('Shift+Tab')
  expect('Tab out and back returns to the explored row', await focused(), explored)
  const scrolled = () => page.evaluate(() => document.querySelector('#studio').scrollTop)
  expect('host scrollTop before Space', await scrolled(), 0)
  await page.keyboard.press('Space')
  await page.waitForTimeout(800)
  see('Space on a row: selection, commands, host scrollTop', [await selected(), await heard(), await scrolled()])
  await page.keyboard.press('Enter') // control: this one does select
  expect('Enter selects', await selected(), [explored])
  see('Enter sends', await heard())
  expect('page, rules, source after selecting', (await elsewhere()) !== before, false)
  // the app rewrites the tree after exploring: where does the tab stop go?
  await page.keyboard.press('ArrowUp')
  const away = await focused()
  await page.keyboard.press('Tab')
  await inRoot((r) => r.querySelector('insufferable-tree ul ul').append(r.querySelector('insufferable-tree li li')))
  await page.keyboard.press('Shift+Tab')
  see('left the tree on', away)
  see('after the app moves a node, Shift+Tab returns to', await focused())

  // Change a declaration
  await open()
  const rows = () => inRoot((r) => [...r.querySelectorAll('.property')].map((p) => { const [mark, value] = [p.querySelector('[type=checkbox]'), p.querySelector('label + *')]; return `${p.querySelector('label').textContent} mark=${mark.checked} value=${JSON.stringify(value.value)} resetDisabled=${p.querySelector('[aria-label^=Reset]').disabled}` }))
  see('rows at load', await rows())
  await page.locator('#size').click({ clickCount: 3 })
  await page.keyboard.type('12')
  await page.keyboard.press('Enter')
  see('commands after typing 12 and Enter', await heard())
  expect('page, rules, source, "Synced v12" after the change', (await elsewhere()) !== before, false)
  await page.keyboard.press(`${mod}+z`)
  see('native undo in the field', await page.locator('#size').inputValue())
  await page.locator('#size').click({ clickCount: 3 }); await page.keyboard.press('Backspace')
  see('emptied field', (await rows())[1])
  await page.getByLabel('Declare font-size').click()
  see('mark cleared', (await rows())[1])
  await page.getByLabel('Declare color').click()
  see('colour, mark cleared', (await rows())[3])
  await page.locator('#weight').selectOption('400') // no key: a closed select's popup is the engine's
  see('a value changed on an unmarked row', (await rows())[2])
  await page.locator('[aria-label="Reset color"]').click()
  see('Reset color sends', await heard())

  // Remove the declaration
  await open()
  const chip = page.getByRole('button', { name: 'Remove hyphens: none' })
  await chip.focus(); await page.keyboard.press('Enter')
  expect('commands from the chip', await heard(), ['--remove hyphens'])
  expect('chip still there', await chip.count(), 1)
  // control, and the price for the app: the smallest handler an app would write
  await inRoot((r) => r.addEventListener('command', (e) => { if (e.command === '--remove') e.source.closest('li').remove() }, { capture: true }))
  await page.keyboard.press('Enter')
  expect('chip after a handler', await chip.count(), 0)
  see('focus after removing the last chip', await focused())
  see('the rule left behind', await inRoot((r) => r.querySelector('#decls').closest('article').innerText.replace(/\s+/g, ' ')))
  await page.keyboard.press(`${mod}+z`)
  expect('undo brings the chip back', await chip.count(), 0)

  // Meet a conflict
  await open()
  see('where the field is', await inRoot((r) => { const a = r.querySelector('#amount'), b = a.getBoundingClientRect(); const hit = r.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height), hit?.outerHTML.slice(0, 80)] }))
  see('the conflicted field', await ax('#amount'))
  await page.locator('#amount').click({ clickCount: 3 })
  await page.keyboard.type('140,00 €')
  await page.keyboard.press(`${mod}+z`)
  see('control, undo of typing before any answer', await amount())
  await page.locator('#amount').click({ clickCount: 3 })
  await page.keyboard.type('140,00 €')
  await page.keyboard.press('Enter'); await page.keyboard.press('Escape')
  expect('the notice after Enter and Escape', await page.locator('#amount-conflict').count(), 1)
  await inRoot((r) => r.querySelectorAll('#amount-conflict input')[1].focus())
  await page.keyboard.press('Space')
  expect('Theirs over my typed value', await amount(), '131,04 €')
  expect('the focus stays on Theirs', await inRoot((r) => r.activeElement?.value), '131,04 €')
  await page.keyboard.press('Tab')
  see('next Tab', await focused())
  await page.locator('#amount').focus()
  await page.keyboard.press(`${mod}+z`)
  see('undo after Theirs', await amount())
  expect('the page still says', await inRoot((r) => r.querySelector('#desk strong').textContent), '130,72 €')
  await open()
  await page.getByRole('radio', { name: /^Yours/ }).check()
  expect('Yours keeps', await amount(), '130,72 €')
  expect('the other value anywhere after Yours', await inRoot((r) => r.innerHTML.includes('131,04')), true)
  await open()
  await page.getByRole('tab', { name: /Values/ }).click()
  expect('conflict visible from the Values tab', await page.locator('#amount-conflict').isVisible(), false)
  see('the Values tab says', await inRoot((r) => r.querySelector('#values').innerText.replace(/\s+/g, ' ')))

  // Inspect a log
  await open()
  await page.getByRole('treeitem', { name: /Via Immaginaria/ }).click()
  const logButton = page.getByRole('button', { name: /Print log/ })
  await logButton.focus(); await page.keyboard.press('Enter')
  expect('the log shows, the tree goes', [await page.locator('#print-log').isVisible(), await page.locator('#structure').isVisible()], [true, false])
  see('focus on opening', await focused())
  see('the button after reading', await logButton.innerText())
  see('the log', await ax('#print-log'))
  expect('controls or links in the log', await page.locator('#print-log ol :is(a, button, [tabindex])').count(), 0)
  await page.getByRole('button', { name: /Structure/ }).click()
  expect('back: selection kept', await selected(), ['Paragraph Via Immaginaria 12'])
}, { engines, viewport: { width: 1600, height: 900 } })
