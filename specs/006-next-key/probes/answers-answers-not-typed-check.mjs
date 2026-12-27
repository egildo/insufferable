// Settles one mismatch: in WebKit the element screenshot of a read-only field differed from the editable one. Box width, then a fixed-clip page screenshot, which cannot resize with the element.
import { probe } from './browser.mjs'

await probe('read-only width and paint', async ({ page, blank, see }) => {
  for (const css of [true, false]) {
    await blank('<label>Ref <input id="x" value="AB-1234-XY"></label>', { css })
    await page.evaluate(() => document.fonts.ready)
    see(`kit css ${css}, width editable, read-only, editable`, await page.$eval('#x', (e) => [false, true, false].map((r) => { e.readOnly = r; return e.getBoundingClientRect().width })))
    const shot = async (r) => { await page.$eval('#x', (e, r) => { e.readOnly = r }, r); return (await page.screenshot({ clip: { x: 0, y: 0, width: 300, height: 80 } })).toString('base64') }
    const a = await shot(false), b = await shot(true)
    see('same clipped region painted the same', a === b)
    see('control: changed value paints differently', a !== await page.$eval('#x', (e) => { e.value = 'ZZ' }).then(() => shot(false)))
  }
}, {})
