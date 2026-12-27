// The skeleton's proposal of elements/waiting.md: the patched dev page, served in place of today's.
// Run: COPY=<a copy of the kit with the meter and skeleton of waiting.patch applied and built> node tried-waiting-skeleton.mjs
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const file = (at) => readFileSync(`${process.env.COPY}/${at}`, 'utf8')
const patched = file('dev/skeleton.html')
if (!patched.includes('Let it fail')) throw new Error('the copy is not patched')

await probe('skeleton', async ({ page, base, engine, see, expect }) => {
  let body = null
  await page.route('**/dev/skeleton.html', (route) => body ? route.fulfill({ contentType: 'text/html', body }) : route.continue())
  const open = async (html, width = 1280) => { body = html; await page.setViewportSize({ width, height: 700 }); await page.goto(`${base}/dev/skeleton.html`); await page.evaluate(() => document.fonts.ready) }
  const state = () => page.evaluate(() => ({
    card: Math.round(document.getElementById('region')?.getBoundingClientRect().height * 10) / 10 || null,
    bars: document.querySelectorAll('.skeleton').length,
    busy: document.getElementById('region')?.getAttribute('aria-busy') ?? null,
    say: document.getElementById('say')?.textContent ?? null,
    line: document.getElementById('say')?.getBoundingClientRect().height ?? null,
    focus: document.activeElement?.id || document.activeElement?.localName,
  }))
  const press = async (id) => { await page.focus(`#${id}`); await page.keyboard.press('Enter'); return state() }

  await open(null)
  see('today, tree', await page.locator('body').ariaSnapshot())
  expect('today: the busy card is named', await page.getByRole('article', { name: /./ }).count(), 0)
  expect('today: no way to fail', await page.getByRole('button').count(), 1)
  if (engine !== 'webkit') {
    await page.emulateMedia({ forcedColors: 'active' })
    const card = page.locator('#region'), a = await card.screenshot({ animations: 'disabled' })
    await page.evaluate(() => document.querySelectorAll('.skeleton').forEach((s) => { s.style.visibility = 'hidden' }))
    expect('forced: the card with its bars and without is one picture', a.equals(await card.screenshot({ animations: 'disabled' })), true)
    await page.emulateMedia({ forcedColors: 'none' })
  }

  for (const width of [1280, 320]) {
    await open(patched, width)
    const before = await state(), good = await press('load')
    expect(`${width}: the card before and after a good reading`, [before.card, good.card], width === 1280 ? [133.2, 133.2] : [before.card, before.card])
    expect(`${width}: good reading`, [good.bars, good.busy, good.say, good.focus, good.line === before.line], [0, 'false', "Paola's card, as of now.", 'load', true])
    const again = await press('again')
    expect(`${width}: read again after a good one`, [again.bars, again.busy, again.card], [3, 'true', before.card])
    const bad = await press('fail')
    expect(`${width}: bad reading`, [bad.bars, bad.card, bad.focus], [0, null, 'fail'])
    see(`${width}: sentence line, waiting and failed`, [before.line, bad.line])
    const back = await press('again')
    expect(`${width}: read again after a bad one`, [back.bars, back.busy, back.card, back.say], [3, 'true', before.card, "Reading Paola's card…"])
    await press('fail')
    expect(`${width}: load straight after a bad one`, [(await press('load')).card === null, await page.locator('h3').count()], [false, 1])
  }
  await open(patched)
  see('patched, tree while waiting', await page.locator('body').ariaSnapshot())
  await page.click('#fail')
  see('after a click with the mouse, not a key, focus', (await state()).focus)

  // Without script: the document says the script draws the skeletons; the page writes them.
  const context = await page.context().browser().newContext({ javaScriptEnabled: false })
  const bare = await context.newPage()
  await bare.route('**/dev/skeleton.html', (route) => route.fulfill({ contentType: 'text/html', body: patched }))
  await bare.goto(`${base}/dev/skeleton.html`)
  expect('no script: bars, and the sentence', [await bare.locator('.skeleton').count(), await bare.locator('#say').textContent()], [0, ''])
  await context.close()
})
