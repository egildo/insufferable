// Stepper, unit, reading an amount, and the kit's pages in the engines.
import { probe } from './browser.mjs'
const shots = process.env.SHOTS ?? '/tmp'
await probe('stepper', async ({ page, engine, see, blank }) => {
  await blank(`<div id="box" style="padding:8px;width:300px"><p>rest <input type="number" id="n" value="3" aria-label="eggs"></p><p><button type="button" id="less">Fewer eggs</button> <input type="number" id="m" value="3" min="0" aria-label="eggs"> <button type="button" id="more">More eggs</button></p><input id="after" aria-label="after"></div>`)
  await page.mouse.move(600, 600)
  await page.locator('#box').screenshot({ path: `${shots}/spin-rest-${engine}.png` })
  await page.hover('#n')
  await page.locator('#box').screenshot({ path: `${shots}/spin-hover-${engine}.png` })
  await page.mouse.move(600, 600)
  const b = await page.locator('#n').boundingBox()
  see('number box', `${b.width}x${b.height}`)
  const hits = []
  for (let dx = 2; dx <= 36; dx += 2) { await page.evaluate(() => { n.value = '3'; n.blur() }); await page.mouse.click(b.x + b.width - dx, b.y + b.height * 0.3); if (await page.evaluate(() => n.value) !== '3') hits.push(dx) }
  see('px from right edge where a click on the upper half stepped', hits)
  const ys = []
  const x = b.x + b.width - (hits[Math.floor(hits.length / 2)] ?? 6)
  for (let dy = 1; dy < b.height; dy++) { await page.evaluate(() => { n.value = '3'; n.blur() }); await page.mouse.click(x, b.y + dy); ys.push(await page.evaluate(() => n.value)) }
  see('upper rows / lower rows that stepped (px)', [ys.filter((v) => v === '4').length, ys.filter((v) => v === '2').length])
  await page.focus('#n'); await page.keyboard.press('Tab')
  see('Tab from the number lands on', await page.evaluate(() => document.activeElement.id || document.activeElement.tagName))
  await page.evaluate(() => { window.log = []; for (const t of ['input', 'change']) m.addEventListener(t, () => log.push(t)); more.onclick = () => m.stepUp(); less.onclick = () => m.stepDown() })
  await page.click('#more'); await page.click('#more')
  see('two presses of More: value, events, focus', await page.evaluate(() => [m.value, log.join(), document.activeElement.id]))
  see('stepUp from empty / from 1.55 step .1 / step any', await page.evaluate(() => { const e = Object.assign(document.createElement('input'), { type: 'number', step: '0.1', min: '0.1' }); e.stepUp(); const a = e.value; e.value = '1.55'; e.stepUp(); const b = e.value; e.step = 'any'; try { e.stepUp() } catch (x) { return [a, b, x.name] } return [a, b, e.value] }))
})

for (const [name, use] of [['mobile', { viewport: { width: 390, height: 700 }, isMobile: true, hasTouch: true }]]) await probe(`stepper at rest, ${name}`, async ({ page, engine, blank }) => {
  await blank(`<meta name="viewport" content="width=device-width"><div id="box" style="padding:8px"><input type="number" id="n" value="3" aria-label="eggs"></div>`)
  await page.tap('#n')
  await page.locator('#box').screenshot({ path: `${shots}/spin-${name}-${engine}.png` })
}, { engines: ['chromium', 'webkit'], ...use })

const tree = async (page, engine, roles) => {
  if (engine !== 'chromium') return (await page.locator('body').ariaSnapshot())
  const cdp = await page.context().newCDPSession(page)
  const { nodes } = await cdp.send('Accessibility.getFullAXTree')
  return nodes.filter((n) => !n.ignored && roles.includes(n.role?.value)).map((n) => [n.role.value, n.name?.value, n.description?.value, n.value?.value, n.properties?.filter((p) => /value|live/.test(p.name)).map((p) => `${p.name}=${p.value.value}`).join(' ')].map((v) => v ?? '').join(' | '))
}

await probe('the unit', async ({ page, engine, see, blank }) => {
  await blank(`<form><label>Flour, grams <input type="number" name="a" value="500"></label><br><label>Flour <input type="number" name="b" value="500" aria-describedby="h"></label> <small id="h">in grams</small><br><label for="c">Flour</label> <input type="number" id="c" name="c" value="500"> <span>g</span><br><label>Flour <input type="number" name="d" value="500"> g</label><br><label for="e">Flour</label> <input type="number" id="e" name="e" value="500"><select aria-label="Unit of flour" name="u"><option>g</option><option>kg</option></select></form>`)
  see('tree', await tree(page, engine, ['spinbutton', 'combobox', 'MenuListPopup']))
  await page.selectOption('select', 'kg')
  see('after choosing kg', await page.evaluate(() => [...new FormData(document.querySelector('form'))].join(' ')))
})

await probe('reading an amount', async ({ page, engine, see, blank }) => {
  const rows = [['seven', 7], ['zero', 0], ['full', 10], ['over', 12], ['under', -2]]
  await blank(rows.map(([id, v]) => `<p><label>meter ${id} <meter id="m${id}" max="10" value="${v}"></meter></label> <label>progress ${id} <progress id="p${id}" max="10" value="${v}"></progress></label> <label>output ${id} <output>${v}</output></label> data ${id} <data value="${v}">${v}</data></p>`).join('') + '<p><label>progress absent <progress id="pa" max="10"></progress></label> <meter value="0.7"></meter> <label for="x">meter by for</label><meter id="x" max="10" value="7">7 of 10</meter> <label for="y">input by for</label><input id="y" value="7"></p><p><meter max="10" value="7" aria-label="Pantry" aria-valuetext="7 of 10 kilograms"></meter></p>')
  see('IDL values', await page.evaluate(() => [...document.querySelectorAll('meter,progress')].filter((e) => e.id).map((e) => `${e.id}: attr ${e.getAttribute('value')} idl ${e.value}${e.position === undefined ? '' : ` position ${e.position}`}`)))
  see('tree', await tree(page, engine, ['meter', 'progressbar', 'status', 'textbox', 'generic-data']))
})

await probe('kit pages', async ({ page, base, engine }) => {
  for (const name of ['slider', 'meter', 'progress', 'properties']) {
    await page.goto(`${base}/dev/${name}.html`)
    await page.screenshot({ path: `${shots}/kit-${name}-${engine}.png`, fullPage: true })
  }
}, { viewport: { width: 500, height: 800 } })
