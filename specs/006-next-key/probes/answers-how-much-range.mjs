// Range: sanitising, no unanswered state, rtl, events, tree; exact and approximate together; two ends.
import { probe } from './browser.mjs'
const shots = process.env.SHOTS ?? '/tmp'
await probe('range', async ({ page, engine, see, expect, blank }) => {
  await blank(`<form>${[['hi', '9'], ['lo', '-3'], ['mid', '1.55'], ['ok', '1.5'], ['none', null], ['empty', ''], ['junk', 'about two']].map(([id, v]) => `<label>${id} <input type="range" id="${id}" name="${id}" min="0.1" max="8" step="0.1" required ${v === null ? '' : `value="${v}"`}></label>`).join('')}</form>`)
  see('range after sanitising (value, valid)', await page.evaluate(() => [...document.querySelectorAll('input')].map((e) => `${e.id}=${e.value} ${e.validity.valid}`)))
  see('FormData', await page.evaluate(() => [...new FormData(document.querySelector('form'))].join(' ')))
  see('script writes 9, "" ', await page.evaluate(() => { ok.value = '9'; const a = ok.value; ok.value = ''; return [a, ok.value] }))
  see('value 6, then max=4, then max=8', await page.evaluate(() => { ok.value = '6'; ok.max = '4'; const a = ok.value; ok.max = '8'; return [a, ok.value] }))
  for (const dir of ['ltr', 'rtl']) {
    await blank(`<div dir="${dir}"><input type="range" id="r" value="50" aria-label="x"></div>`)
    await page.focus('#r')
    const out = {}
    for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'PageUp', 'Home', 'End']) { await page.evaluate(() => { r.value = '50' }); await page.keyboard.press(key); out[key] = await page.evaluate(() => r.value) }
    see(`${dir} from 50`, out)
  }
  await blank(`<input type="range" id="r" value="50" aria-label="x" style="width:400px">`)
  await page.evaluate(() => { window.log = []; for (const t of ['input', 'change']) r.addEventListener(t, () => log.push(`${t}:${r.value}`)) })
  await page.focus('#r'); for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight')
  see('3 arrow presses', await page.evaluate(() => log.splice(0).join(' ')))
  await page.keyboard.down('ArrowRight'); await page.keyboard.down('ArrowRight'); await page.keyboard.down('ArrowRight'); await page.keyboard.up('ArrowRight')
  see('key held (3 keydowns, 1 keyup)', await page.evaluate(() => log.splice(0).join(' ')))
  const b = await page.locator('#r').boundingBox()
  await page.evaluate(() => { r.value = '50' })
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down()
  for (let i = 1; i <= 5; i++) await page.mouse.move(b.x + b.width / 2 + i * 20, b.y + b.height / 2)
  await page.mouse.up()
  see('drag in 5 moves', await page.evaluate(() => log.splice(0).join(' ')))
  await page.mouse.click(b.x + b.width * 0.9, b.y + b.height / 2)
  see('one click on the track (no drag)', await page.evaluate(() => log.splice(0).join(' ')))
  see('thumb target: input box', `${b.width}x${b.height}`)
  await blank(`<label>Flour <input type="range" id="r" max="1000" value="400" aria-valuetext="400 grams"></label><label>Plain <input type="range" max="1000" value="400"></label>`)
  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    see('engine tree sliders', nodes.filter((n) => n.role?.value === 'slider').map((n) => ({ name: n.name?.value, value: n.value?.value, props: n.properties.filter((p) => /value/.test(p.name)).map((p) => `${p.name}=${p.value.value}`) })))
  } else see('playwright snapshot (not the engine tree)', await page.locator('body').ariaSnapshot())
})

await probe('exact and approximate together', async ({ page, see, blank }) => {
  await blank(`<form id="f"><input type="range" id="r" max="1000" step="50" value="400" aria-label="grams, roughly"><input type="number" id="n" name="grams" max="1000" value="400" aria-label="grams"><output id="a" for="r n">400 g</output> <output id="b" for="r n">400 g</output><button type="reset">Reset</button></form>`)
  await page.evaluate(() => { r.oninput = () => { n.value = r.value; a.value = r.value + ' g'; b.textContent = r.value + ' g' }; n.oninput = () => { r.value = n.value; a.value = n.value + ' g'; b.textContent = n.value + ' g' } })
  const state = () => page.evaluate(() => ({ range: r.value, number: n.value, byValue: a.textContent, byText: b.textContent, form: [...new FormData(f)].join(' ') }))
  await page.fill('#n', '430'); see('typed 430 (range step 50)', await state())
  await page.fill('#n', '1200'); see('typed 1200 (max 1000)', await state())
  await page.fill('#n', ''); see('emptied', await state())
  await page.focus('#r'); await page.keyboard.press('ArrowRight'); see('arrow on range after that', await state())
  await page.click('button'); see('reset', await state())
})

await probe('two ends', async ({ page, engine, see, blank }) => {
  await blank(`<form><fieldset><legend>Weight, in grams</legend><label>From <input type="number" id="a" name="from" step="50" min="0"></label> <label>To <input type="number" id="b" name="to" step="50" min="0"></label></fieldset></form>`)
  await page.evaluate(() => { const link = () => { b.min = a.value || '0'; a.max = b.value }; a.oninput = b.oninput = link })
  const state = () => page.evaluate(() => [a, b].map((e) => ({ v: e.value, min: e.min, max: e.max, bad: ['rangeUnderflow', 'rangeOverflow', 'stepMismatch'].filter((k) => e.validity[k]) })))
  const type = async (id, t) => { await page.fill(id, ''); await page.click(id); await page.keyboard.type(t) }
  await type('#a', '200'); await type('#b', '400'); see('200 to 400', await state())
  await type('#a', '225'); see('225 to 400 (400 was on the step)', await state())
  await type('#a', '500'); see('500 to 400', await state())
  await type('#a', '300'); await page.fill('#b', ''); await page.click('#b'); await page.keyboard.type('4'); see('mid typing "4" of 400', await state())
  see('fieldset group', await page.locator('fieldset').ariaSnapshot())
  // two native ranges, each bounded by the other
  await blank(`<fieldset><legend>Weight</legend><input type="range" id="a" aria-label="From" max="1000" value="200" style="display:block;width:400px"><input type="range" id="b" aria-label="To" max="1000" value="400" style="display:block;width:400px"></fieldset>`)
  await page.locator('fieldset').screenshot({ path: `${shots}/two-before-${engine}.png` })
  await page.evaluate(() => { a.max = b.value; b.min = a.value })
  await page.locator('fieldset').screenshot({ path: `${shots}/two-linked-${engine}.png` })
  see('linked by min/max, values', await page.evaluate(() => [a.value, a.max, b.value, b.min]))
  see('script then writes from=600', await page.evaluate(() => { a.value = '600'; return a.value }))
  see('unlinked: from=600, to=400', await page.evaluate(() => { a.max = '1000'; b.min = '0'; a.value = '600'; return [a.value, b.value] }))
})
