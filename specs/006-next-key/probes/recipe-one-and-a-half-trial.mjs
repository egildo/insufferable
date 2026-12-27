// The specimen recipes/one-and-a-half.html by keyboard and pointer, and the same figures typed in number fields.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const recipe = readFileSync(new URL('../recipes/one-and-a-half.md', import.meta.url), 'utf8')
const specimen = readFileSync(new URL('../recipes/one-and-a-half.html', import.meta.url), 'utf8')
// The server's line, run as the recipe prints it.
const read = new Function(`${recipe.match(/```js\n([\s\S]*?)```/)[1]}; return read`)()

await probe('one and a half: the specimen', async ({ page, base, engine, see, expect, ax }) => {
  const url = `${base}/specs/006-next-key/recipes/one-and-a-half.html`
  const field = (name) => page.evaluate((n) => { const f = document.forms[0].elements[n]; return [f.value, f.checkValidity()] }, name)
  const enter = async (name, text) => { await page.goto(url); await page.focus(`[name=${name}]`); await page.keyboard.type(text); await page.keyboard.press('Tab'); return field(name) }
  for (const [typed, ok] of [['1,5', true], ['1.5', true], ['1,25', true], ['20', true], ['0,05', false], ['25', false], ['1.234', false], ['1,500', false], ['1.234,5', false], ['2 kg', false], [' 1,5 ', false]])
    expect(`measure: ${typed} is kept and ${ok ? 'taken' : 'refused'}`, await enter('kg', typed), [typed, ok])
  for (const [typed, ok] of [['2000', true], ['2.000', false], ['2,000', false]])
    expect(`whole millimetres: ${typed} is kept and ${ok ? 'taken' : 'refused'}`, await enter('from', typed), [typed, ok])
  expect('the recipe prints the specimen, without its Clear', specimen.replace(' <button type="reset">Clear</button>', '').includes(recipe.match(/```html\n([\s\S]*?)\n```/)[1]), true)
  expect("the server's line", ['1,5', '1.5', '20', '1.234', '1.234,5', '2.000', ''].map((t) => String(read(t))), ['1.5', '1.5', '20', 'NaN', 'NaN', 'NaN', 'NaN'])
  // The bound speaks only of a figure the pattern takes.
  for (const [typed, bound] of [['20,01', true], ['20.001', false], ['0.001', false], ['-1', false]]) {
    await enter('kg', typed)
    expect(`measure: ${typed} is refused by the ${bound ? 'bound' : 'pattern'}`, await page.evaluate(() => [kg.validity.customError, kg.validity.patternMismatch]), [bound, !bound])
  }
  for (const [typed, ok] of [['10', true], ['100', false], ['2000', false], ['2.000', true]])
    expect(`jars: ${typed} is ${ok ? 'taken' : 'refused'}`, await enter('jars', typed), [typed, ok])
  await page.goto(url); await page.fill('#kg', '1,5'); await page.fill('[name=jars]', '10'); await page.fill('[name=from]', '2000'); await page.fill('[name=to]', '1000')
  expect('From 2000, To 1000 is taken', await page.evaluate(() => quinces.checkValidity()), true)
  // Back: the weight returns and is judged again. The control puts autocomplete="off" back.
  for (const off of [false, true]) {
    if (off) await page.route(url, (route) => route.fulfill({ contentType: 'text/html', body: specimen.replace('name="kg"', 'name="kg" autocomplete="off"') }))
    await page.goto(url); await page.fill('#kg', '25'); await page.goto(`${base}/dev/slider.html`); await page.goBack(); await page.waitForTimeout(300)
    expect(`after Back${off ? ', autocomplete off' : ''}`, await page.evaluate(() => [kg.value, kg.validity.customError]), off ? ['', false] : ['25', true])
    await page.unroute(url)
  }
  see('tree', await ax('#quinces'))
  if (engine === 'chromium' && process.env.SHOTS) { await page.goto(url); await page.fill('#kg', '1.234'); await page.press('#kg', 'Enter'); await page.waitForTimeout(600); await page.screenshot({ path: `${process.env.SHOTS}/bubble.png` }) }

  // Enter sends what was typed; the refusal stops it.
  let sent = ''
  await page.route('**/batches', (route) => { sent = route.request().postData(); return route.fulfill({ contentType: 'text/html', body: 'Added' }) })
  const send = async (text) => { sent = ''; await page.goto(url); await page.fill('[name=jars]', '10'); await page.focus('#kg'); await page.keyboard.type(text); await page.keyboard.press('Enter'); await page.waitForTimeout(400); return sent }
  expect('Enter with 1,5 sends it', await send('1,5'), 'kg=1%2C5&jars=10&sweet=50&from=&to=')
  expect('Enter with 25 sends nothing', await send('25'), '')

  // Reset sends no input event: the bound's own message has to be taken back, and the slider's figure too.
  await page.goto(url); await page.focus('#kg'); await page.keyboard.type('25'); await page.focus('#sweet'); await page.keyboard.press('End')
  await page.click('[type=reset]'); await page.waitForTimeout(50)
  expect('after Clear', await page.evaluate(() => [kg.value, kg.validity.customError, sweet.value, sweetval.value]), ['', false, '50', '50'])

  await page.goto(url); await page.focus('[name=jars]'); await page.keyboard.type('10'); await page.keyboard.press('ArrowUp')
  expect('jars: an arrow adds one', await page.inputValue('[name=jars]'), '11')

  // The rough figure: arrows, End, a click on the track, a drag, a reload.
  const both = () => page.evaluate(() => [sweet.value, sweetval.value])
  await page.focus('#sweet'); await page.keyboard.press('ArrowRight')
  expect('sweetness: an arrow', await both(), ['55', '55'])
  await page.keyboard.press('End')
  expect('sweetness: End', await both(), ['100', '100'])
  await page.reload()
  const again = await both(); see('sweetness after a reload', again)
  expect('sweetness: the figure agrees after a reload', again[0] === again[1], true)
  await page.focus('#sweet'); await page.keyboard.press('End')
  const box = await page.locator('#sweet').boundingBox(), y = box.y + box.height / 2
  await page.mouse.click(box.x + box.width / 4, y)
  const clicked = await both()
  expect('sweetness: a click on the track moves it, and the figure follows', [clicked[0] !== '100', clicked[0] === clicked[1]], [true, true])
  await page.mouse.down(); await page.mouse.move(box.x + box.width * 0.75, y, { steps: 5 }); await page.mouse.up()
  const dragged = await both()
  expect('sweetness: a drag', [+dragged[0] > +clicked[0], dragged[0] === dragged[1]], [true, true])
})

// The other way: number fields.
for (const lang of ['en', 'it']) await probe(`one and a half: number fields, page in ${lang}`, async ({ page, blank, engine, see, expect }) => {
  const enter = async (typed, step) => {
    await blank(`<input id="n" type="number" step="${step}">`); await page.evaluate((l) => { document.documentElement.lang = l }, lang)
    await page.focus('#n'); await page.keyboard.type(typed)
    return page.evaluate(() => [n.valueAsNumber, n.checkValidity()]) // NaN arrives as NaN
  }
  const ff = engine === 'firefox'
  expect('1,5', await enter('1,5', 'any'), engine === 'chromium' ? [15, true] : ff && lang === 'en' ? [NaN, false] : [1.5, true])
  see('2,000, whole numbers only', await enter('2,000', '1'))
  expect('2.000 is two, and valid', await enter('2.000', '1'), [2, true])
})

// WebKit follows the browser's language, the bundled Chromium does not.
for (const locale of ['en-US', 'it-IT']) await probe(`one and a half: number fields, browser in ${locale}`, async ({ page, blank, engine, expect }) => {
  await blank('<input id="n" type="number" min="1" max="99">'); await page.focus('#n'); await page.keyboard.type('1,5')
  expect('1,5 jars', await page.evaluate(() => [n.value, n.checkValidity()]), engine === 'firefox' ? ['', false] : engine === 'webkit' && locale === 'it-IT' ? ['1.5', false] : ['15', true])
}, { locale })

// Another recipe's script on the page, with names of its own. The control takes the braces off.
await probe('one and a half: beside another script', async ({ page, base, expect }) => {
  const url = `${base}/specs/006-next-key/recipes/one-and-a-half.html`
  const bare = specimen.replace('<script>\n{', '<script>').replace('}\n</script>', '</script>')
  if (bare.length !== specimen.length - 4) throw new Error('no braces to take off')
  for (const [name, html] of [['printed', specimen], ['control, no braces', bare]]) {
    await page.route(url, (route) => route.fulfill({ contentType: 'text/html', body: html.replace('<h1>', '<script>const form = 1, kg = 1</script><h1>') }))
    await page.goto(url); await page.fill('#kg', '25')
    expect(`${name}: the slider's figure, and 25 kg taken`, await page.evaluate(() => [document.querySelector('#sweetval').value, document.querySelector('#kg').checkValidity()]), name === 'printed' ? ['50', false] : ['', true])
    await page.unroute(url)
  }
})

await probe('one and a half: the specimen with no script', async ({ page, base, expect }) => {
  await page.goto(`${base}/specs/006-next-key/recipes/one-and-a-half.html`)
  await page.focus('#kg'); await page.keyboard.type('25')
  expect('25 passes', await page.evaluate(() => document.querySelector('#kg').checkValidity()), true)
  await page.fill('#kg', '1.234,5')
  expect('1.234,5 is still refused', await page.evaluate(() => document.querySelector('#kg').checkValidity()), false)
  await page.focus('#sweet'); await page.keyboard.press('End')
  expect('no figure beside the slider, rather than a false one', await page.textContent('#sweetval'), '')
}, { javaScriptEnabled: false })

await probe('one and a half: reset keeps a custom refusal', async ({ page, blank, expect }) => {
  await blank('<form><input id="a"><button type="reset">Clear</button></form>')
  await page.fill('#a', '25'); await page.evaluate(() => a.setCustomValidity('At most 20 kg.')); await page.click('button')
  expect('the field is empty and still refused', await page.evaluate(() => [a.value, a.validity.customError]), ['', true])
})
