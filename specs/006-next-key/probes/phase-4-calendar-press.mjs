// The calendar's sample in a narrow window with large text: a press on the second figure of "10" chooses the 10th, and
// not the day whose button would lie over it. The pressed day keeps the accent under its light number.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'
const sample = readFileSync(new URL('../../../src/components/calendar.md', import.meta.url), 'utf8').match(/```html\n(.*?)```/s)[1]
await probe('calendar press', async ({ page, blank, expect }) => {
  for (const [name, width, size, column] of [['320 px, text at 200%', 320, '200%', ''], ['390 px, text at 200%', 390, '200%', ''], ['a 200 px column', 800, '100%', '200px'], ['320 px', 320, '100%', '']]) {
    await page.setViewportSize({ width, height: 800 })
    await blank(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>html{font-size:${size}}</style><script type="module" src="/dist/components/calendar.js"></script><div style="inline-size:${column || 'auto'}">${sample}</div>`)
    await page.waitForSelector('insufferable-calendar tbody button')
    const at = await page.evaluate(() => {
      const range = document.createRange()
      range.selectNodeContents([...document.querySelectorAll('insufferable-calendar tbody button')].find((day) => day.textContent === '10'))
      const box = range.getBoundingClientRect()
      return { x: box.right - 2, y: box.top + box.height / 2 }
    })
    await page.mouse.click(at.x, at.y)
    expect(`${name}: pressed on "10", chose`, (await page.getAttribute('insufferable-calendar', 'value')).slice(-2), '10')
    expect(`${name}: no sideways scroll`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
    await page.mouse.move(at.x, at.y); await page.mouse.down()
    const colours = await page.evaluate(() => { const style = getComputedStyle(document.querySelector('insufferable-calendar [aria-selected=true] > button')), read = (name) => { const probe = document.createElement('i'); probe.style.color = `var(${name})`; document.body.append(probe); const { color } = getComputedStyle(probe); probe.remove(); return color }; return [style.backgroundColor, [read('--ins-color-accent'), read('--ins-color-accent-strong'), read('--ins-color-accent-deep')]] })
    expect(`${name}: the pressed chosen day is on the accent`, colours[1].includes(colours[0]), true)
    await page.mouse.up()
  }
})
