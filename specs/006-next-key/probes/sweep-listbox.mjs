// The listbox where the field's plan has reached it. With `min-inline-size: 0` WebKit cuts a chosen option and cannot scroll to its end; with `auto` it can be read whole, and the page is wide.
// It lays both rules over dist/, today's or a built one. The case without the listbox's own line is the control.
import { probe } from './browser.mjs'

const long = 'Cydonia oblonga, the common quince of the rose family, picked in October'
const list = "select:is([multiple], [size]:not([size='1']))"
const field = 'select { min-inline-size: 0; max-inline-size: 100% }'

await probe('a chosen long option, at 320 px', async ({ page, blank, engine, expect }) => {
  for (const [name, own, whole] of [['the field rule alone', 'min-inline-size: 0', engine !== 'webkit'], ['with the list taking it back', 'min-inline-size: auto', true]]) {
    await blank(`<style>@layer ins.components { ${field} ${list} { box-sizing: content-box; max-inline-size: calc(100% - 16px); max-inline-size: stretch; ${own} } }</style><label>Fruit <select size="4"><option>Pear</option><option selected>${long}</option><option>Fig</option></select></label>`)
    await page.evaluate(() => document.fonts.ready)
    expect(`${name}: the option can be read to its end`, await page.evaluate((long) => {
      const select = document.querySelector('select'), option = select.options[1], style = getComputedStyle(option)
      const pen = new OffscreenCanvas(1, 1).getContext('2d')
      pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      const wraps = option.getBoundingClientRect().height > 1.5 * select.options[0].getBoundingClientRect().height
      return wraps || select.scrollWidth >= pen.measureText(long).width
    }, long), whole)
  }
}, { viewport: { width: 320, height: 300 } })
