// Number against text: locale, precision, bounds, step, arrows, wheel.
import { probe } from './browser.mjs'
const shots = process.env.SHOTS ?? '/tmp'
const typed = ['1.5', '1,5', '1e3', '-0', '007', '2 kg']
const read = (page, id) => page.evaluate((id) => {
  const e = document.getElementById(id)
  return { value: e.value, n: String(e.valueAsNumber), form: new FormData(e.form).get(id), bad: Object.keys(Object.getPrototypeOf(e.validity)).filter((k) => k !== 'valid' && e.validity[k]) }
}, id)
for (const locale of ['en-US', 'it-IT']) await probe(`number and text, context ${locale}`, async ({ page, engine, see, blank }) => {
  for (const lang of ['en', 'it']) {
    await blank(`<form style="display:grid;grid-template-columns:repeat(2,14rem);gap:4px">${typed.map((t, i) => `<label>${t} number <input type="number" step="any" id="n${i}" name="n${i}"></label><label>${t} text <input inputmode="decimal" pattern="-?[0-9]+([.,][0-9]+)?" id="t${i}" name="t${i}"></label>`).join('')}</form>`)
    await page.evaluate((l) => { document.documentElement.lang = l }, lang)
    for (const kind of ['n', 't']) for (let i = 0; i < typed.length; i++) {
      await page.click(`#${kind}${i}`); await page.keyboard.type(typed[i])
      see(`lang=${lang} ${kind === 'n' ? 'number' : 'text'} "${typed[i]}"`, await read(page, `${kind}${i}`))
    }
    await page.locator('form').screenshot({ path: `${shots}/typed-${engine}-${locale}-${lang}.png` })
  }
})

await probe('bounds, step, arrows, wheel', async ({ page, see, expect, blank }) => {
  await blank(`<form><label>Kg <input type="number" id="k" name="k" min="0.1" max="8" step="0.1" required></label> <label>next <input id="z"></label></form><div style="height:200vh"></div>`)
  const put = async (text) => { await page.fill('#k', ''); await page.click('#k'); await page.keyboard.type(text) }
  for (const t of ['1.5', '9', '0.05', '1.55', '']) {
    await put(t)
    const r = await read(page, 'k')
    r.submits = await page.evaluate(() => document.querySelector('form').checkValidity())
    r.message = await page.evaluate(() => k.validationMessage)
    see(`typed "${t}"`, r)
  }
  for (const [from, key] of [['1.55', 'ArrowUp'], ['1.55', 'ArrowDown'], ['', 'ArrowUp'], ['', 'ArrowDown'], ['9', 'ArrowUp'], ['9', 'ArrowDown'], ['8', 'ArrowUp'], ['1.5', 'ArrowUp']]) {
    await put(from); await page.keyboard.press(key)
    see(`"${from}" ${key}`, (await read(page, 'k')).value)
  }
  await put('1.5')
  const box = await page.locator('#k').boundingBox()
  await page.mouse.move(box.x + 20, box.y + box.height / 2)
  await page.mouse.wheel(0, -100); await page.waitForTimeout(400)
  await page.mouse.wheel(0, -100); await page.waitForTimeout(400)
  see('after wheel up twice on the focused field', { value: (await read(page, 'k')).value, scrollY: await page.evaluate(() => scrollY) })
  await page.mouse.wheel(0, 100); await page.waitForTimeout(400)
  see('after wheel down once', { value: (await read(page, 'k')).value, scrollY: await page.evaluate(() => scrollY) })
  // the studio's values in a number field
  await blank(`<input type="number" id="a" value="130,72 €"><input type="number" id="b" value="14.63">`)
  see('number value="130,72 €" and "14.63"', await page.evaluate(() => [a.value, b.value, b.validity.stepMismatch]))
  // step base: min moves the grid
  await blank(`<input type="number" id="a" step="50" value="400"><input type="number" id="b" step="50">`)
  expect('400 on step 50 before min', await page.evaluate(() => a.validity.stepMismatch), false)
  see('400 after min=225', await page.evaluate(() => { a.min = '225'; return [a.validity.stepMismatch, a.validationMessage] }))
})
