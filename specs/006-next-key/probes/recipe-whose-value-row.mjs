// Can one property row carry written here, inherited, empty and absent through a whole round trip?
import { probe } from './browser.mjs'

const at = '/specs/006-next-key/recipes/whose-value.html'
const doc = (page) => page.locator('pre').textContent()
const active = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.getAttribute('aria-label') || a.id || a.textContent.trim() })
const words = (page, id) => page.locator(`#${id}-source`).textContent()
const reset = (page, n) => page.getByRole('button', { name: `Reset ${n}` })
const mark = (page, n) => page.getByRole('checkbox', { name: `Declare ${n}` })
const save = (page) => page.getByRole('button', { name: 'Save' }).click()
const load = (page) => page.getByRole('button', { name: 'Load again' }).click()

await probe('whose value: round trip, keyboard', async ({ page, base, engine, see, expect }) => {
  const open = async () => { await page.goto(base + at); await page.waitForFunction(() => customElements.get('insufferable-icon')) }
  await open()
  const start = await doc(page)
  see('document at load', start)
  const rows = [
    ['font-weight', () => page.selectOption('#weight', '400'), '#weight', '700'],
    ['font-size', () => page.fill('#size', '12'), '#size', '9'],
    ['color', async () => { await mark(page, 'color').check(); await page.fill('#color', '#c00000') }, '#color', '#000000'],
    ['alt', () => page.fill('#alt', 'Seal'), '#alt', ''],
  ]
  for (const [name, change, value, inForce] of rows) {
    console.log(` [${name}]`)
    await open()
    await change()
    expect('changing ticks the mark', await mark(page, name).isChecked(), true)
    const changed = await doc(page)
    await mark(page, name).uncheck()
    expect('clear: the value in force is back on show', await page.inputValue(value), inForce)
    expect('clear: no declaration', new RegExp(name === 'alt' ? 'alt=' : ` ${name}:`).test(await doc(page)), false)
    await mark(page, name).check()
    const declared = await doc(page)
    expect('tick again: the typed value is gone', declared === changed, false)
    await save(page); await load(page)
    expect('declared as inherited survives save and load', [await mark(page, name).isChecked(), await doc(page)], [true, declared])
    await open()
    await change()
    await reset(page, name).click()
    expect('reset: the loaded document', await doc(page), start)
    expect('reset: disabled after', await reset(page, name).isDisabled(), true)
    see('reset: focus', await active(page))
    await change(); await save(page); const kept = await doc(page); await load(page)
    expect('change, save, load', await doc(page), kept)
    await mark(page, name).uncheck(); await save(page); const none = await doc(page); await load(page)
    expect('clear, save, load', [await mark(page, name).isChecked(), await doc(page)], [false, none])
  }

  console.log(' [empty]')
  await open()
  await mark(page, 'alt').check()
  expect('alt ticked and empty', (await doc(page)).includes('alt=""'), true)
  await save(page); await load(page)
  expect('alt="" survives', [await mark(page, 'alt').isChecked(), (await doc(page)).includes('alt=""'), await words(page, 'alt')], [true, true, 'empty: decorative'])
  await open(); await page.fill('#alt', 'S'); await page.press('#alt', 'Backspace')
  expect('type one letter and delete it: still absent', [await mark(page, 'alt').isChecked(), await words(page, 'alt')], [false, 'absent: nobody has said'])
  await mark(page, 'alt').check(); await page.fill('#alt', 'S'); await page.fill('#alt', '')
  expect('ticked by hand, typed and emptied: decorative', [await mark(page, 'alt').isChecked(), await words(page, 'alt')], [true, 'empty: decorative'])
  await open(); await page.fill('#size', '')
  see('emptied size, words', await words(page, 'size'))
  expect('emptied size: not in the document', (await doc(page)).includes('font-size'), false)
  await save(page)
  see('emptied size, Save refused with', await page.$eval('#size', (e) => e.validationMessage))
  await load(page)
  see('emptied size, Save then Load again gives', [await page.inputValue('#size'), await mark(page, 'font-size').isChecked()])
  await mark(page, 'font-size').uncheck()
  see('cleared: size shows, required', [await page.inputValue('#size'), await page.$eval('#size', (e) => e.required)])

  console.log(' [amount]')
  await open()
  await page.fill('#amount', '131,04 €')
  expect('typed, not committed: document keeps the old', (await doc(page)).includes('130,72'), true)
  await page.press('#amount', 'Enter')
  expect('held', [await page.$eval('#amount', (e) => e.readOnly), await page.locator('#held').count(), await reset(page, 'amount').isDisabled()], [true, 1, true])
  await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); see('Tab (WebKit: Option-Tab) from the held field', await active(page))
  await page.keyboard.press('Enter')
  see('after Go on by Enter, focus', await active(page))
  expect('Go on writes', (await doc(page)).includes('131,04'), true)
  await page.fill('#amount', '1 €'); await page.press('#amount', 'Enter')
  await page.getByRole('button', { name: 'No' }).focus(); await page.keyboard.press('Space')
  see('after No, focus', await active(page))
  expect('No puts the written one back', await page.inputValue('#amount'), '131,04 €')
  await save(page)
  await page.fill('#amount', '2 €'); await save(page)
  expect('Save with a figure not yet committed asks, and saves nothing', [await page.locator('#held').count(), await page.$eval('#amount', (e) => e.readOnly), (await doc(page)).includes('131,04')], [1, true, true])
  await load(page)
  expect('Load again while held: question gone, saved value', [await page.locator('#held').count(), await page.inputValue('#amount')], [0, '131,04 €'])

  // 2. Clear the mark against reset.
  console.log(' [mark against reset]')
  for (const [name, value, other] of [['font-weight', '#weight', '400'], ['font-size', '#size', '12']]) {
    const set = () => name === 'font-size' ? page.fill(value, other) : page.selectOption(value, other)
    const state = async () => [await mark(page, name).isChecked(), await page.inputValue(value)]
    await open(); await set(); await mark(page, name).uncheck(); const cleared = await state(); const canReset = !(await reset(page, name).isDisabled())
    await open(); await set(); await reset(page, name).click()
    see(`${name}: clear the mark gives, reset gives, reset still offered after clearing`, [cleared, await state(), canReset])
  }
  await open(); await mark(page, 'font-weight').check(); await save(page)
  await mark(page, 'font-weight').uncheck()
  expect('declared same as inherited, saved, then cleared: reset offered', await reset(page, 'font-weight').isDisabled(), false)

  // 5. Keyboard only.
  console.log(' [keyboard]')
  await open()
  await mark(page, 'color').focus(); await page.keyboard.press('Space')
  see('tick color by Space, focus', await active(page))
  see('words shown, input shown', [await page.locator('#color-stands').isVisible(), await page.locator('#color').isVisible()])
  await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
  see('next stop', await active(page))
  await open(); await page.focus('#weight'); await page.keyboard.press('ArrowUp'); await page.waitForTimeout(200)
  see('ArrowUp on the closed select: value, mark, picker open', [await page.inputValue('#weight'), await mark(page, 'font-weight').isChecked(), await page.$eval('#weight', (e) => { try { return e.matches(':open') } catch { return 'no :open' } })])
  await open(); await page.focus('#weight'); await page.keyboard.press('4'); await page.waitForTimeout(200)
  see('typing 4 on the closed select: value, mark', [await page.inputValue('#weight'), await mark(page, 'font-weight').isChecked()])
  await open(); await page.focus('#size'); await page.keyboard.press('Enter')
  see('Enter in font-size presses Save: words', await words(page, 'size'))
  await page.setContent('<button>a</button>')
  see('a focused button disabled by script, focus after two frames', await page.evaluate(() => new Promise((done) => { const b = document.querySelector('button'); b.focus(); b.disabled = true; requestAnimationFrame(() => requestAnimationFrame(() => done(document.activeElement.tagName))) })))

  // The control: the kit's own page keeps the typed value on show when the mark is cleared.
  console.log(' [control: dev/properties.html]')
  await page.goto(`${base}/dev/properties.html`)
  await page.selectOption('#weight', '400')
  await page.getByRole('checkbox', { name: 'Declare font-weight' }).uncheck()
  expect('control must fail "the value in force is back on show"', await page.inputValue('#weight') === '700', false)
})

await probe('whose value: where the words go', async ({ page, base, see }) => {
  const variants = {
    'last child, no CSS': () => { document.styleSheets[document.styleSheets.length - 1].deleteRule(0) },
    'where the unit stands': () => { document.styleSheets[document.styleSheets.length - 1].deleteRule(0); for (const s of document.querySelectorAll('.property > small')) s.parentElement.querySelector('button').before(s) },
    'title': () => { for (const s of document.querySelectorAll('.property > small')) { s.parentElement.title = s.textContent; s.remove() } },
    'own line (the page)': () => {},
  }
  const cases = [[280], [320], [480], [320, 'rtl'], [280, 'long'], [320, 'long']]
  for (const [width, how] of cases) {
    console.log(` [${width}${how ? ' ' + how : ''}]`)
    await page.setViewportSize({ width, height: 900 })
    for (const [name, change] of Object.entries(variants)) {
      await page.goto(base + at)
      await page.waitForFunction(() => customElements.get('insufferable-icon'))
      if (how === 'rtl') await page.evaluate(() => { document.documentElement.dir = 'rtl' })
      if (how === 'long') await page.evaluate(() => { document.querySelector('#weight-source').innerHTML = 'from <code>section.envelope &gt; p.name:first-child</code>' })
      await page.evaluate(change)
      see(`${name}: [x,y,w] mark, value, words; overflow`, await page.evaluate(() => {
        const set = document.querySelector('fieldset'), o = set.getBoundingClientRect()
        const box = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.x - o.x), Math.round(b.y - o.y), Math.round(b.width)] }
        const q = (s) => box(set.querySelector(s))
        // the mark's column is as wide as whatever starts the name's: read the name's start
        const label = set.querySelector('[for=weight]').getBoundingClientRect()
        return { fieldset: Math.round(o.width), name: Math.round(label.x - o.x), mark: q('[value=font-weight]'), value: q('#weight'), words: q('#weight-source'), size: q('#size'), over: document.documentElement.scrollWidth - innerWidth }
      }))
    }
  }
})

await probe('whose value: the description', async ({ page, base, engine, see, expect }) => {
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  const described = async () => {
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    return nodes.filter((n) => !n.ignored && ['checkbox', 'textbox', 'combobox', 'ColorWell', 'button'].includes(n.role?.value) && n.description?.value).map((n) => `${n.role.value} "${n.name?.value}" = ${n.description.value}`)
  }
  await page.goto(base + at)
  if (cdp) see('descriptions at load', await described())
  else see('computed description', 'not readable in this engine')
  if (cdp) { await page.getByRole('checkbox', { name: 'Declare color' }).check(); see('after ticking color', await described()) }
  // A conflict beside the source: two ids in one attribute.
  await page.evaluate(() => {
    const size = document.querySelector('#size')
    size.closest('.property').insertAdjacentHTML('beforeend', '<div role="alert" class="warn" id="size-conflict"><p>Changed elsewhere to 12 pt</p><div><button type="button" class="plain">Take theirs</button></div></div>')
    size.setAttribute('aria-describedby', 'size-source size-conflict')
  })
  if (cdp) see('two ids', (await described()).filter((d) => d.includes('font-size') || d.startsWith('textbox')))
  // The kit page's script, given two ids.
  await page.goto(`${base}/dev/properties.html`)
  const take = () => page.locator('#amount-conflict button', { hasText: 'Take theirs' }).click()
  const invokers = await page.evaluate(() => 'commandForElement' in HTMLButtonElement.prototype)
  see('command invokers', invokers)
  await page.evaluate(() => { document.querySelector('#amount').insertAdjacentHTML('afterend', '<small id="amount-source">from the bill</small>'); document.querySelector('#amount').setAttribute('aria-describedby', 'amount-source amount-conflict') })
  await take()
  expect('kit script with two ids: notice still there, value unchanged', [await page.locator('#amount-conflict').count(), await page.inputValue('#amount')], [1, '130,72 €'])
  await page.evaluate(() => document.querySelector('#amount').setAttribute('aria-describedby', 'amount-conflict'))
  await take()
  expect('control: with one id the same press works', await page.locator('#amount-conflict').count(), 0)
})

await probe('whose value: no script', async ({ page, base, see, expect }) => {
  const open = () => page.goto(base + at)
  const sent = async () => { await save(page); await page.waitForURL(/\?/); return decodeURIComponent(new URL(page.url()).search.replaceAll('+', ' ')) }
  await open()
  see('shown: words, colour input, copy button, resets disabled', [await page.locator('#color-stands').isVisible(), await page.locator('#color').isVisible(), await page.locator('#copy').isVisible(), await reset(page, 'font-size').isDisabled()])
  see('document box', await doc(page))
  see('sent at load', await sent())
  await open(); await mark(page, 'alt').check()
  const empty = await sent()
  see('alt ticked, empty', empty)
  see('words stay as written', await words(page, 'alt'))
  await open()
  const absent = await sent()
  expect('empty against absent: told apart by declare=alt alone', [empty.includes('declare=alt'), absent.includes('declare=alt'), empty.includes('&alt=&'), absent.includes('&alt=&')], [true, false, true, true])
  await open(); await mark(page, 'color').check()
  see('colour ticked: input appears', await page.locator('#color').isVisible())
  see('sent', await sent())
  await open(); await page.fill('#size', '12'); await mark(page, 'font-size').uncheck()
  see('typed then cleared: still sent, the mark governs', await sent())
  await open(); await page.fill('#size', '12'); await load(page)
  expect('Load again is the native reset', await page.inputValue('#size'), '11')
}, { javaScriptEnabled: false })
