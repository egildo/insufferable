// Thousands separators, Firefox's meter and busy progress, rtl range, aria-valuetext control.
import { probe } from './browser.mjs'
const shots = process.env.SHOTS ?? '/tmp'
await probe('follow-up', async ({ page, base, engine, see, blank }) => {
  for (const lang of ['en', 'it']) for (const t of ['1,500', '1.500', '1.234,5', '1 500']) {
    await blank('<form><input type="number" step="any" id="a" name="a"></form>')
    await page.evaluate((l) => { document.documentElement.lang = l }, lang)
    await page.click('#a'); await page.keyboard.type(t)
    see(`lang=${lang} number "${t}"`, await page.evaluate(() => `value="${a.value}" badInput=${a.validity.badInput}`))
  }
  await blank('<div dir="rtl" style="width:300px"><input type="range" id="r" value="80" aria-label="x"></div>')
  await page.locator('div').screenshot({ path: `${shots}/rtl80-${engine}.png` })
  const b = await page.locator('#r').boundingBox()
  await page.mouse.click(b.x + 20, b.y + b.height / 2)
  see('rtl: click near the LEFT end gives', await page.evaluate(() => r.value))
  if (engine === 'chromium') {
    await blank('<input type="range" max="1000" value="400" aria-label="native" aria-valuetext="400 grams"><div role="slider" tabindex="0" aria-label="div" aria-valuemax="1000" aria-valuenow="400" aria-valuetext="400 grams"></div>')
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    see('aria-valuetext native vs div', nodes.filter((n) => n.role?.value === 'slider').map((n) => `${n.name.value}: ${JSON.stringify({ value: n.value, props: n.properties.filter((p) => /value/.test(p.name)).map((p) => [p.name, p.value.value]) })}`))
  }
  await page.goto(`${base}/dev/progress.html`)
  see('selectors parsed', await page.evaluate(() => [':-moz-meter-optimum', ':-moz-meter-sub-optimum', ':-moz-meter-sub-sub-optimum', '::-moz-meter-bar', '::-moz-progress-bar', ':indeterminate'].map((s) => `${s}=${CSS.supports(`selector(${s})`)}`)))
  const busy = page.locator('progress:not([value]):not(.spinner)').first()
  await busy.screenshot({ path: `${shots}/busy-a-${engine}.png` }); await page.waitForTimeout(500)
  await busy.screenshot({ path: `${shots}/busy-b-${engine}.png` })
  await page.goto(`${base}/dev/meter.html`)
  see('meter value=72, track and part', await page.evaluate(() => { const m = document.querySelector('meter[value="72"]'); return { element: getComputedStyle(m).backgroundColor, appearance: getComputedStyle(m).appearance, bar: getComputedStyle(m, '::-moz-meter-bar').backgroundColor, image: getComputedStyle(m, '::-moz-meter-bar').backgroundImage.slice(0, 60) } }))
})
