// The specimen itself, in three engines: what Enter, Escape and leaving send, for one word and for several.
import { probe } from './browser.mjs'

const url = '/specs/006-next-key/recipes/one-you-never-stocked.html'
const module_ = '**/dist/components/combobox.js'
const tools = (page, base) => {
  const open = async () => { await page.goto(base + url); await page.waitForFunction(() => customElements.get('insufferable-combobox')) }
  const sent = (id) => page.evaluate((id) => (document.querySelector(`#${id} output`).textContent.match(/^SENT .*$/gm) ?? []).map((l) => JSON.parse(l.slice(5))), id)
  const press = async (...keys) => { for (const key of keys) await page.keyboard.press(key) }
  const type = async (selector, text) => { await page.focus(selector); await page.keyboard.type(text) }
  const chips = () => page.$$eval('#chips .chips li', (all) => all.map((i) => i.firstChild.data))
  const focused = () => page.evaluate(() => document.activeElement.getAttribute('aria-label') ?? document.activeElement.getAttribute('name'))
  const data = (id) => page.evaluate((id) => [...new FormData(document.getElementById(id))], id)
  return { open, sent, press, type, chips, focused, data }
}

await probe('one word: plain and with the element', async ({ page, base, engine, see, expect }) => {
  const { open, sent, press, type } = tools(page, base)
  for (const id of ['plain', 'element']) {
    const field = `#${id} input[name=variety]`
    const value = () => page.inputValue(field)
    const word = (w) => [[['variety', w], ['crates', '1']]]
    await open(); await type(field, 'Medlar'); await press('Enter')
    expect(`${id}: own word, Enter`, await sent(id), word('Medlar'))
    await open(); await type(field, 'Medlar'); await press('Tab')
    expect(`${id}: own word, Tab: nothing sent, word kept`, [await sent(id), await value()], [[], 'Medlar'])
    await open(); await type(field, 'co'); await press('ArrowDown', 'Enter')
    const first = [await value(), await sent(id)]
    await press('Enter')
    const second = [await value(), await sent(id)]
    if (id === 'element') {
      expect(`${id}: co, Down, Enter`, first, ['Mela cotogna', []])
      expect(`${id}:   Enter again`, second[1], word('Mela cotogna'))
    } else { see(`${id}: co, Down, Enter (native popup)`, first); see(`${id}:   Enter again`, second) }
    await open(); await type(field, 'co'); await press('ArrowDown', 'Escape')
    const escaped = await value()
    await press('Enter')
    if (id === 'element') expect(`${id}: co, Down, Escape, Enter`, [escaped, await sent(id)], ['co', word('co')])
    else see(`${id}: co, Down, Escape, Enter (native popup)`, [escaped, await sent(id)])
  }
})

await probe('the module late, then blocked', async ({ page, base, engine, see, expect }) => {
  const { sent, press, type } = tools(page, base)
  // WebKit's own popup, up on a field that still has, or had, its datalist, takes one Enter.
  const spare = () => engine === 'webkit' ? press('Enter') : null
  let release
  const held = new Promise((done) => { release = done })
  await page.route(module_, async (route) => { await held; await route.continue() })
  await page.goto(base + url, { waitUntil: 'commit' }); await page.waitForSelector('#element output', { state: 'attached' })
  await page.waitForSelector('#strict output', { state: 'attached' })
  expect('before the module: modules run in order, so the chips wait too', await page.locator('#chips .chips').count(), 0)
  await type('#element input[name=variety]', 'Mela co')
  expect('before the module: still the native list', await page.getAttribute('#element input[name=variety]', 'list'), 'stock-element')
  release(); await page.waitForFunction(() => customElements.get('insufferable-combobox'))
  await page.keyboard.type('togna'); await press('Enter')
  expect('late module: Enter 1', (await sent('element')).length, engine === 'webkit' ? 0 : 1)
  await spare()
  expect('late module: sent', await sent('element'), [[['variety', 'Mela cotogna'], ['crates', '1']]])
  see('after that Enter, value', await page.inputValue('#element input[name=variety]'))
  await page.unroute(module_); await page.route(module_, (route) => route.abort())
  await page.goto(base + url)
  await type('#element input[name=variety]', 'Medlar'); await press('Enter')
  expect('blocked: one word', await sent('element'), [[['variety', 'Medlar'], ['crates', '1']]])
  await type('#chips label input', 'Medlar'); await press('Enter'); await page.keyboard.type('Vranja'); await press('Enter', 'Enter'); await page.click('#chips button[type=submit]')
  expect('blocked: chips', await sent('chips'), [[['fruit', 'Medlar\nVranja']]])
})

await probe('chips', async ({ page, base, see, expect }) => {
  const { open, sent, press, type, chips, focused, data } = tools(page, base)
  const field = '#chips label input'
  await open(); await type(field, 'Medlar'); await press('Enter')
  expect('own word, Enter: one chip, nothing sent', [await chips(), await sent('chips'), await page.inputValue(field)], [['Medlar'], [], ''])
  await press('Enter')
  expect('Enter again on the empty field: nothing sent', await sent('chips'), [])
  await page.keyboard.type('co'); await press('ArrowDown', 'Enter')
  expect('one of ours by Down, Enter', [await chips(), (await sent('chips')).length], [['Medlar', 'Mela cotogna'], 0])
  await page.keyboard.type('Medlar'); await press('Enter')
  expect('the same word twice', [await chips(), await page.inputValue(field)], [['Medlar', 'Mela cotogna'], ''])
  await page.keyboard.type('ch'); await page.locator('#chips [role=option]').first().click()
  expect('a suggestion clicked: chip', await chips(), ['Medlar', 'Mela cotogna', 'Champion'])

  await open(); await type(field, 'Quin')
  await page.click('#chips button[type=submit]')
  expect('half word, submit clicked: sent', await sent('chips'), [[['fruit', 'Quin']]])
  await open(); await type(field, 'Quin'); await press('Escape', 'Tab')
  expect('half word, Tab away: no chip, still there', [await chips(), await page.inputValue(field), await data('chips')], [[], 'Quin', [['fruit', '']]])
  await open(); await type(field, 'co'); await press('ArrowDown', 'Tab')
  expect('an option active, Tab away: the typed letters stay', [await chips(), await page.inputValue(field)], [[], 'co'])

  await open(); await page.focus(field)
  for (const w of ['Quince', 'Medlar', 'Sorb']) { await page.keyboard.type(w); await press('Enter') }
  // Focus is put on a button by script; Enter on it is the keyboard's own.
  await page.focus('[aria-label="Remove Medlar"]'); await press('Enter')
  expect('remove the middle', [await chips(), await focused(), (await sent('chips')).length], [['Quince', 'Sorb'], 'Remove Sorb', 0])
  await press('Enter')
  expect('remove the last', [await chips(), await focused()], [['Quince'], 'Remove Quince'])
  await press('Enter')
  expect('remove the only', [await chips(), await focused()], [[], null])
}, { viewport: { width: 800, height: 900 } })

// The control: the manual's way, where any change makes a chip. It must differ.
await probe('control: every change makes a chip', async ({ page, base, see, expect }) => {
  const { open, sent, press, type, chips } = tools(page, base)
  await page.route('**' + url, async (route) => { const r = await route.fetch(); await route.fulfill({ response: r, body: (await r.text()).replace('if (!event.isTrusted) done()', 'done()') }) })
  const field = '#chips label input'
  await open(); await type(field, 'Quin'); await press('Escape', 'Tab')
  expect('half word, Tab away: a chip', await chips(), ['Quin'])
  for (const width of [800, 320]) {
    await page.setViewportSize({ width, height: 900 }); await open(); await type(field, 'Quin')
    const button = page.locator('#chips button[type=submit]')
    await button.scrollIntoViewIfNeeded()
    const before = await button.boundingBox()
    await page.mouse.click(before.x + before.width / 2, before.y + before.height / 2)
    see(`at ${width}, submit clicked: chips, sent, button moved by`, [await chips(), await sent('chips'), (await button.boundingBox()).y - before.y])
  }
}, { viewport: { width: 800, height: 900 } })

await probe('textarea', async ({ page, base, expect }) => {
  const { open, sent, press, type } = tools(page, base)
  await open(); await type('#lines-field', '  Quince '); await press('Enter', 'Enter'); await page.keyboard.type('Medlar')
  expect('Enter makes a line, sends nothing', [await sent('lines'), await page.inputValue('#lines-field')], [[], '  Quince \n\nMedlar'])
  await press('Escape', 'Tab')
  expect('Escape and leaving send nothing and keep it', [await sent('lines'), await page.inputValue('#lines-field')], [[], '  Quince \n\nMedlar'])
  await page.click('#lines button')
  expect('server reads', (await page.textContent('#lines output')).match(/server reads .*/)[0], 'server reads ["Quince","Medlar"]')
})

await probe('script off: real submissions', async ({ page, base, engine, see, expect }) => {
  const { press, type } = tools(page, base)
  const real = async (act) => { await page.goto(base + url); await act(); await page.waitForURL(/\?/); return [...new URL(page.url()).searchParams] }
  for (const id of ['plain', 'element']) expect(`${id}: own word, Enter`, await real(async () => { await type(`#${id} input[name=variety]`, 'Medlar'); await press('Enter') }), [['variety', 'Medlar'], ['crates', '1']])
  expect('several: the textarea is there and sent', await real(async () => { await type('#several-field', 'Quince'); await press('Enter'); await page.keyboard.type('Medlar'); await page.click('#chips button') }), [['fruit', 'Quince\r\nMedlar']])
}, { javaScriptEnabled: false })

await probe('320 px, both directions', async ({ page, base, engine, see, expect }) => {
  const { open, press, type, chips } = tools(page, base)
  for (const dir of ['ltr', 'rtl']) {
    await open(); await page.evaluate((dir) => { document.documentElement.dir = dir }, dir)
    await type('#chips label input', 'Cydonia'); await press('ArrowDown', 'Enter'); await page.keyboard.type('Medlar'); await press('Enter')
    const out = () => page.evaluate(() => [...document.querySelectorAll('input:not([type=hidden]), textarea, button, li, [role=option], output')]
      .filter((e) => e.getClientRects().length).filter((e) => { const r = e.getBoundingClientRect(); return r.left < -0.5 || r.right > innerWidth + 0.5 }).map((e) => e.outerHTML.slice(0, 80)))
    expect(`${dir}: nothing outside, no sideways scroll`, [await out(), await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)], [[], true])
    await page.keyboard.type('Cyd')
    expect(`${dir}: the long option open`, await out(), [])
    await press('Escape', 'Escape')
    if (engine === 'chromium' && process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${dir}.png`, fullPage: true })
    await page.click('[commandfor=batch][command=show-modal]')
    expect(`${dir}: dialog`, await out(), [])
  }
}, { viewport: { width: 320, height: 700 } })
