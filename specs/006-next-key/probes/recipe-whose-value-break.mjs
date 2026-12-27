// Breaking recipes/whose-value.md with its own markup and script, by keyboard, and by changes a real author makes.
// An `expect` states what happens now. A line that begins `limit` is a break that still works, and the recipe warns of it.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const text = readFileSync(new URL('../recipes/whose-value.md', import.meta.url), 'utf8')
const blocks = (kind) => [...text.matchAll(new RegExp('```' + kind + '\\n([^]*?)```', 'g'))].map((m) => m[1])
const [whole, held] = blocks('html')
const script = /<script>([^]*?)<\/script>/.exec(whole)[1]
const bare = whole.replace(/<script>[^]*?<\/script>/, '')
const sent = (page) => page.evaluate(() => decodeURIComponent(new URLSearchParams(new FormData(document.forms[0])).toString()))
const boxes = (page, n) => page.$$eval(`[name=declare][value=${n}]`, (all) => all.map((b) => b.checked))

// A second seal: the recipe's own second fieldset, pasted once more with fresh ids.
const second = /<fieldset>\s*<legend>The seal beside it<\/legend>[^]*?<\/fieldset>/.exec(whole)[0]
  .replace('beside it', 'below it').replaceAll('id="alt', 'id="alt2').replaceAll('for="alt"', 'for="alt2"').replaceAll('"alt-source"', '"alt2-source"')
const two = whole.replace('<button>Save</button>', `${second}<button>Save</button>`)

await probe('1. a second seal in the same form', async ({ page, blank, see, expect }) => {
  await blank(whole, { css: false }); await page.focus('#alt'); await page.keyboard.type('Seal')
  expect('control, one seal: typed, so declared', await boxes(page, 'alt'), [true])
  await blank(two, { css: false }); await page.focus('#alt2')
  const trail = []
  for (const key of 'Seal') { await page.keyboard.type(key); trail.push((await boxes(page, 'alt'))[1]) }
  see('second seal, mark after S, e, a, l', trail)
  expect('typing ticks the mark and it stays', trail, [true, true, true, true])
  see('sent', await sent(page))
  await blank(two, { css: false }); await page.focus('[name=declare][value=alt] >> nth=1'); await page.keyboard.press('Space')
  const onlySecond = (await sent(page)).match(/declare=alt|alt=[^&]*/g)
  see('only the second ticked, the server reads', onlySecond)
  await blank(two, { css: false }); await page.focus('[name=declare][value=alt] >> nth=0'); await page.keyboard.press('Space')
  expect('the form says which seal was ticked', JSON.stringify((await sent(page)).match(/declare=alt|alt=[^&]*/g)) !== JSON.stringify(onlySecond), true)
  await blank(two, { css: false }); await page.focus('#alt2'); await page.keyboard.type('Seal'); await page.focus('[name=declare][value=alt] >> nth=1')
  if (await page.locator('[name=declare][value=alt] >> nth=1').isChecked()) await page.keyboard.press('Space')
  else { await page.keyboard.press('Space'); await page.keyboard.press('Space') }
  expect('clearing puts the value in force (nothing) back on show', await page.inputValue('#alt2'), '')
})

await probe('2. the script arrives after her first key', async ({ page, blank, see, expect }) => {
  const late = () => page.addScriptTag({ content: script })
  await blank(bare, { css: false }); await late(); await page.focus('#alt'); await page.keyboard.type('S'); await page.keyboard.press('Backspace')
  expect('control, script in time: typed and taken back, nobody has said', await boxes(page, 'alt'), [false])
  await blank(bare, { css: false }); await page.focus('#alt'); await page.keyboard.type('S'); await late(); await page.keyboard.press('Backspace')
  expect('script late: typed and taken back, nobody has said', await boxes(page, 'alt'), [false])
  see('sent', await sent(page))
  await blank(bare, { css: false }); await page.focus('#weight'); await page.keyboard.press('4'); await late()
  see('script late, 400 typed before it: value, mark, words', [await page.inputValue('#weight'), (await boxes(page, 'font-weight'))[0], await page.textContent('#weight-source')])
})

await probe('3. the value in force is not one of the choices (inherited 500)', async ({ page, blank, see, expect }) => {
  await blank(whole.replace('data-otherwise="700"', 'data-otherwise="500"'), { css: false })
  await page.focus('#weight'); await page.keyboard.press('4'); await page.focus('[name=declare][value=font-weight]'); await page.keyboard.press('Space')
  expect('limit: clear, and the value in force is not one of the options: the list is blank', await page.inputValue('#weight'), '')
  see('selectedIndex', await page.$eval('#weight', (e) => e.selectedIndex))
  await page.keyboard.press('Space')
  see('ticked again, sent', await sent(page))
  expect('limit: ticked again, the form carries no weight', /font-weight=\d/.test((await sent(page)).replace('declare=font-weight', '')), false)
})

await probe('4. the held amount, script version: "Enter answers nothing"', async ({ page, blank, see, expect }) => {
  const scripted = held.replace(/action="[^"]*" method="post"/, 'action="/blank.html"').replaceAll('<button name', '<button type="button" name')
  const enter = async (html) => {
    await blank(html, { css: false }); await page.focus('#amount'); await page.keyboard.press('Enter'); await page.waitForTimeout(700)
    return decodeURIComponent(new URL(page.url()).search)
  }
  see('control, a second text field in the form', await enter(scripted.replace('<button', '<input name="note" aria-label="Note"><button')))
  expect('limit: type=button on both answers does not stop Enter', await enter(scripted), '?amount=131,04+€')
})

await probe('5. readonly holds a date and a number', async ({ page, blank, see, expect }) => {
  const up = async (ro) => {
    await blank(`<input type="date" id="d" value="2026-12-27" ${ro}><input type="number" id="n" value="5" ${ro}>`, { css: false })
    await page.focus('#d'); await page.keyboard.press('ArrowUp'); await page.focus('#n'); await page.keyboard.press('ArrowUp')
    return [await page.inputValue('#d') !== '2026-12-27', await page.inputValue('#n') !== '5']
  }
  expect('control, editable: date, number changed by ArrowUp', await up(''), [true, true])
  expect('readonly: changed by ArrowUp', await up('readonly'), [false, false])
})
