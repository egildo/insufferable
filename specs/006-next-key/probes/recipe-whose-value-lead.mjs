// The markup of recipes/whose-value.md, copied out of the page and used: does each act send what the recipe's table says?
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const text = readFileSync(new URL('../recipes/whose-value.md', import.meta.url), 'utf8')
const blocks = (kind) => [...text.matchAll(new RegExp('```' + kind + '\\n([^]*?)```', 'g'))].map((m) => m[1])
const [whole, held, kitRows] = blocks('html')
const asGet = (html) => html.replace(/action="[^"]*" method="post"/, 'action="/blank.html"')
const mark = (page, n) => page.getByRole('checkbox', { name: `Declare ${n}` })

await probe('whose value: the document, with its script', async ({ page, blank, see, expect }) => {
  const open = () => blank(whole, { css: false })
  // What the server would write: declare first, then the values it names.
  const document_ = () => page.evaluate(() => { const d = new FormData(document.forms[0]); return Object.fromEntries(d.getAll('declare').map((n) => [n, d.get(n)])) })
  const weight = async () => [await page.inputValue('#weight'), await mark(page, 'font-weight').isChecked()]
  await open()
  expect('untouched', [await document_(), await weight()], [{}, ['700', false]])
  expect('untouched: the colour input is not there', await page.locator('#color').isVisible(), false)
  await mark(page, 'font-weight').check()
  expect('ticked', await document_(), { 'font-weight': '700' })
  await open(); await page.selectOption('#weight', '400')
  expect('400 chosen', [await document_(), await weight()], [{ 'font-weight': '400' }, ['400', true]])
  await mark(page, 'font-weight').uncheck()
  expect('cleared', [await document_(), await weight()], [{}, ['700', false]])
  await mark(page, 'color').check()
  expect('colour ticked: the input is there', [await page.locator('#color').isVisible(), await document_()], [true, { color: '#000000' }])
  await open(); await mark(page, 'alt').check()
  expect('alt ticked, empty', await document_(), { alt: '' })
  await page.fill('#alt', 'S'); await page.fill('#alt', '')
  expect('alt ticked by hand, typed, emptied: still a decoration', await document_(), { alt: '' })
  await open(); await page.fill('#alt', 'Seal')
  expect('alt typed', await document_(), { alt: 'Seal' })
  await page.fill('#alt', '')
  expect('alt typed, then deleted: absent', await document_(), {})
  see('Tab stops of the first two rows', await page.evaluate(() => [...document.querySelectorAll('form input, form select')].filter((e) => e.checkVisibility()).map((e) => e.id || e.value)))
})

// The page around the rows, and the interval: what two strangers broke in the first version.
await probe('whose value: neighbours, a late script, a reset', async ({ page, blank, expect }) => {
  const script = /<script>([^]*?)<\/script>/.exec(whole)[1], bare = whole.replace(/<script>[^]*?<\/script>/, '')
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const row = (id) => page.evaluate((id) => { const v = document.getElementById(id); return [v.value, v.closest('[data-otherwise]').querySelector('[name=declare]').checked] }, id)
  const swap = (html, from, to) => { if (!html.includes(from)) throw new Error(`not in the recipe: ${from}`); return html.replace(from, to) }

  const seal = /<fieldset>\s*<legend>The seal beside it<\/legend>[^]*?<\/fieldset>/.exec(whole)[0]
  const second = seal.replaceAll('id="alt', 'id="alt2').replaceAll('for="alt"', 'for="alt2"').replaceAll('"alt-source"', '"alt2-source"')
  const named = second.replace('value="alt"', 'value="seal2.alt"').replace('name="alt"', 'name="seal2.alt"')
  const sent = () => page.evaluate(() => { const d = new FormData(document.forms[0]); return d.getAll('declare').map((n) => [n, d.getAll(n)]) })
  await blank(swap(whole, '<button>Save</button>', `${named}<button>Save</button>`), { css: false })
  await page.focus('#alt2'); await page.keyboard.type('Seal')
  expect('second seal, element in the name', [await row('alt2'), await row('alt'), await sent()], [['Seal', true], ['', false], [['seal2.alt', ['Seal']]]])
  await blank(swap(whole, '<button>Save</button>', `${second}<button>Save</button>`), { css: false })
  await page.focus('#alt2'); await page.keyboard.type('Seal')
  expect('control: the same name twice is ambiguous', await sent(), [['alt', ['', 'Seal']]])

  await blank(`<form role="search"><input name="q" aria-label="Search"></form>${swap(whole, '<button>Save</button>', '<input id="rule" name="rule" aria-label="Rule name"><button>Save</button>')}`, { css: false })
  await page.fill('#rule', 'x'); await page.selectOption('#weight', '400')
  expect('a search form above, a plain field inside', await row('weight'), ['400', true])

  const late = async (html, act) => { await blank(html, { css: false }); await act(); await page.addScriptTag({ content: script }) }
  await late(bare, () => page.selectOption('#weight', '400'))
  expect('late script: 400 chosen before it is ticked', await row('weight'), ['400', true])
  await late(bare, () => page.fill('#alt', 'S')); await page.fill('#alt', '')
  expect('late script: typed before, deleted after, nobody has said', await row('alt'), ['', false])
  const saved = swap(swap(bare, 'value="alt"', 'value="alt" checked'), 'name="alt"', 'name="alt" value="Seal"')
  await late(saved, () => mark(page, 'alt').uncheck())
  expect('late script: cleared before it stays cleared', await row('alt'), ['', false])
  await late(saved, async () => {})
  expect('a saved value is left alone', await row('alt'), ['Seal', true])

  await mark(page, 'alt').uncheck(); await page.fill('#alt', 'y'); await page.click('[type=reset]')
  expect('reset: what was saved, mark included', await row('alt'), ['Seal', true])
  await page.fill('#alt', '')
  expect('after that reset, emptied: still declared', await row('alt'), ['', true])

  // A tick given back by the browser looks like one made by hand.
  await blank(asGet(whole).replace('action="/blank.html"', 'action="/dev/index.html"'), { css: false })
  await page.fill('#alt', 'S'); await page.getByRole('button', { name: 'Save' }).click(); await page.waitForURL(/index/); await page.goBack(); await page.waitForSelector('#alt'); await page.waitForTimeout(300)
  const back = await row('alt'); await page.fill('#alt', '')
  expect('where it ends: saved, Back, emptied, and still declared', [back, await row('alt')], [['S', true], ['', true]])

  await blank(swap(whole, 'data-otherwise="700"', 'data-otherwise="500"'), { css: false })
  await mark(page, 'font-weight').uncheck()
  expect('where it ends: 500 is not an option, the list is blank', await row('weight'), ['', false])

  const inPlace = held.replaceAll('<button name', '<button type="button" name').replace(/action="[^"]*" method="post"/, 'action="/blank.html"')
  const enter = async (html) => { await blank(html, { css: false }); await page.focus('#amount'); await page.keyboard.press('Enter'); await page.waitForTimeout(700); return new URL(page.url()).search !== '' }
  expect('held, buttons of type button: Enter sends the form', await enter(inPlace), true)
  expect('held, Enter stopped: nothing is sent', await enter(`${inPlace}<script>amount.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault() })</script>`), false)
  expect('readonly holds a number and a date, against the same without it', await (async () => {
    const up = async (ro) => {
      await blank(`<input type="number" id="n" value="5" ${ro}><input type="date" id="d" value="2026-12-27" ${ro}>`, { css: false })
      for (const id of ['#n', '#d']) { await page.focus(id); await page.keyboard.press('ArrowUp') }
      return [await page.inputValue('#n') === '5', await page.inputValue('#d') === '2026-12-27']
    }
    return [await up('readonly'), await up('')]
  })(), [[true, true], [false, false]])
  expect('setProperty: 11 pt changes nothing, an empty string removes', await page.evaluate(() => {
    const { style } = document.body, after = (v) => { style.setProperty('font-size', '9pt'); style.setProperty('font-size', v); return style.fontSize }
    return [after('11pt'), after('11 pt'), after('')]
  }), ['11pt', '9pt', ''])
  expect('no script error', errors, [])
})

await probe('whose value: the documents, no script', async ({ page, blank, see, expect }) => {
  const sent = async (press) => { await press(); await page.waitForURL(/\?/); return decodeURIComponent(new URL(page.url()).search) }
  const save = () => sent(() => page.getByRole('button', { name: 'Save' }).click())
  await blank(asGet(whole), { css: false })
  expect('untouched', await save(), '?font-weight=700&color=#000000&alt=')
  await blank(asGet(whole), { css: false }); await mark(page, 'alt').check()
  expect('alt ticked, empty', await save(), '?font-weight=700&color=#000000&declare=alt&alt=')
  await blank(asGet(whole), { css: false }); await page.selectOption('#weight', '400')
  expect('400 chosen beside an empty box: sent, not declared', await save(), '?font-weight=400&color=#000000&alt=')
  const hold = async (html) => { await blank(asGet(html), { css: false }); await page.focus('#amount') }
  await hold(held); await page.keyboard.type('9')
  expect('held: typing does nothing', await page.inputValue('#amount'), '131,04 €')
  see('held: Enter in the field sends', await sent(() => page.keyboard.press('Enter')))
  await hold(held)
  expect('held: Go on sends the amount', /amount=131,04.*answer=yes/.test(await sent(() => page.getByRole('button', { name: 'Go on' }).click())), true)
  await hold(held.replace('readonly', 'disabled'))
  expect('control: disabled, the amount is not sent', /amount=/.test(await sent(() => page.getByRole('button', { name: 'Go on' }).click())), false)
}, { javaScriptEnabled: false })

await probe('whose value: the kit row, and a question on a select', async ({ page, blank, expect }) => {
  const place = () => page.evaluate(() => { const x = (s) => Math.round(document.querySelector(s).getBoundingClientRect().x); return x('#weight-source') === x('#weight') })
  const row = kitRows.replaceAll('/node_modules/insufferable/', '/')
  await blank(row)
  expect('in their paragraph the words stand under the value', await place(), true)
  const sign = () => page.evaluate(() => getComputedStyle(document.querySelector('insufferable-icon'), '::before').content !== 'none')
  expect('the reset has its sign, with no script', [await sign(), await page.evaluate(() => !customElements.get('insufferable-icon'))], [true, true])
  await blank(row.replace(/<link.*>/, ''), { css: false })
  expect('control: without the stylesheet it has none', await sign(), false)
  const bare = row.replace(/<p (id="weight-source")><small>(.*?)<\/small><\/p>/, '<small $1>$2</small>')
  if (bare === row) throw new Error('the recipe has lost its paragraph')
  await blank(bare)
  expect('control: in a bare small they do not', await place(), false)
  await blank(`${row}${/<script>[^]*?<\/script>/.exec(whole)[0]}`)
  await page.selectOption('#weight', '400')
  expect('the kit row with the same script: 400 ticks', await mark(page, 'font-weight').isChecked(), true)
  // A select stays live while its question is open; a change takes the question away.
  await blank(`<label>Weight <select id="weight"><option>400</option><option>700</option></select></label><p id="held">Write 400 on all three? <button type="button">Go on</button></p>
    <script>weight.addEventListener('input', () => document.getElementById('held')?.remove())</script>`)
  await page.focus('#weight'); await page.selectOption('#weight', '700')
  expect('select: question gone, focus kept, new value on show', await page.evaluate(() => [document.getElementById('held'), document.activeElement.id, weight.value]), [null, 'weight', '700'])
})

// The specimen as served, its script off: the constant sentences are longer than the ones the scout measured.
await probe('whose value: the constant sentences in the kit rows', async ({ page, base, engine, see, expect }) => {
  for (const width of [280, 320, 480]) {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto(`${base}/specs/006-next-key/recipes/whose-value.html`)
    const [under, over, value] = await page.evaluate(() => {
      const x = (s) => Math.round(document.querySelector(s).getBoundingClientRect().x)
      return [['weight', 'size', 'alt'].every((n) => x(`#${n}-source`) === x(`#${n}`)), document.documentElement.scrollWidth - innerWidth, Math.round(document.querySelector('#weight').getBoundingClientRect().width)]
    })
    expect(`${width}: under the value, nothing overflows`, [under, over], [true, 0])
    see(`${width}: the value is wide`, value)
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/whose-${engine}-${width}.png`, fullPage: true })
  }
}, { javaScriptEnabled: false })
