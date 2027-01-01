// A field the keyboard reaches while it lies under a dialog's sticky title or actions, at every depth: Firefox and WebKit
// scroll only what lies wholly in the room set aside, so a field half out of it stays where it was.
// MEND=<css> lays a rule over the page, to try it. ONLY=1280x800 runs one window.
import { probe } from './browser.mjs'
const fields = Array.from({ length: 24 }, (_, i) => `<label>Field ${i + 1} <input name="f${i}"></label>`).join('')
const html = (cls, title) => `<button type="button" commandfor="d" command="show-modal">open</button><dialog id="d" class="${cls}" aria-labelledby="t"><header><h2 id="t">${title}</h2><button type="button" class="plain" aria-label="Close" commandfor="d" command="close">x</button></header><form method="dialog">${fields}<footer><button type="button" class="plain">Cancel</button><button class="solid">Save</button></footer></form></dialog>`
const cases = [['dialog, one line', '', 'Edit'], ['dialog, two lines', '', 'What to do with the quinces that fell early'], ['drawer, one line', 'drawer', 'Filters'], ['drawer, two lines', 'drawer', 'Edit the recipe for Saturday']]
const only = process.env.ONLY?.split('x').map(Number)
for (const [width, height] of only ? [only] : [[1280, 800], [1280, 500]]) await probe(`sweep ${width}x${height}`, async ({ page, expect, blank }) => {
  for (const [name, cls, title] of cases) {
    await blank(html(cls, title))
    if (process.env.MEND) await page.addStyleTag({ content: process.env.MEND })
    await page.click('[commandfor=d]'); await page.waitForTimeout(400)
    for (const [key, from] of [['Shift+Tab', 13], ['Tab', 11]]) {
      const hidden = []
      for (let depth = 0; depth <= 150; depth += 6) {
        // Field 12 is put `depth` px inside the edge it is reached at; its neighbour has the focus.
        await page.evaluate(([from, key, depth]) => {
          const dialog = document.querySelector('dialog'), box = (at) => dialog.querySelector(at).getBoundingClientRect(), edge = dialog.getBoundingClientRect()
          dialog.querySelector(`[name=f${from}]`).focus({ preventScroll: true })
          dialog.scrollTop += key === 'Tab' ? box('[name=f12]').bottom - edge.bottom + 0 - depth + 40 : box('[name=f12]').top - edge.top - depth
        }, [from, key, depth])
        await page.keyboard.press(key)
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 30)))))
        hidden.push(await page.evaluate(() => {
          const field = document.activeElement.getBoundingClientRect(), box = (at) => document.querySelector(at).getBoundingClientRect()
          return Math.max(0, Math.round(box('dialog header').bottom - (field.top - 4)), Math.round(field.bottom + 4 - box('dialog footer').top))
        }))
      }
      expect(`${name}, ${key}: the most of a field and its ring that is hidden, px`, Math.max(...hidden), 0)
    }
  }
}, { viewport: { width, height } })
