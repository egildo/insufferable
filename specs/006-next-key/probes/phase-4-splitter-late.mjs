// A splitter whose pane has no two widths, and gets them later: until then it answers nothing and says nothing; then it
// starts from the pane's own width. With no widths at all an app that saves on `change` would save a value of nothing.
import { probe } from './browser.mjs'
await probe('a splitter before its two widths', async ({ page, blank, expect }) => {
  await blank(`<script type="module" src="/dist/components/splitter.js"></script><style>#row{display:flex;gap:var(--ins-shell-gap);block-size:200px}#a{inline-size:200px;flex:none}main{flex:1}</style>
    <div id="row"><aside class="pane" id="a" aria-label="A">A</aside><insufferable-splitter aria-controls="a"></insufferable-splitter><main class="pane">main</main></div>`)
  await page.waitForFunction(() => document.querySelector('insufferable-splitter[role]'))
  await page.evaluate(() => { window.heard = []; for (const type of ['input', 'change']) document.addEventListener(type, () => heard.push(type)) })
  const width = () => page.evaluate(() => Math.round(document.querySelector('#a').getBoundingClientRect().width))
  const heard = () => page.evaluate(() => heard.splice(0))
  const drag = async (by) => { const box = await page.locator('insufferable-splitter').boundingBox(); await page.mouse.move(box.x + box.width / 2, box.y + 100); await page.mouse.down(); await page.mouse.move(box.x + box.width / 2 + by, box.y + 100, { steps: 4 }); await page.mouse.up() }
  await page.focus('insufferable-splitter')
  for (const key of ['ArrowRight', 'End', 'Home', 'Enter']) await page.keyboard.press(key)
  await drag(50)
  expect('no two widths: keys and a drag move nothing and send nothing', [await width(), await heard()], [200, []])
  await page.addStyleTag({ content: '#a{min-inline-size:100px;max-inline-size:400px}' })
  await page.evaluate(() => document.querySelector('#a').setAttribute('aria-labelledby', 'x'))
  await page.waitForTimeout(100)
  expect('the widths arrive: the pane stays as it is', await width(), 200)
  await page.focus('insufferable-splitter'); await page.keyboard.press('ArrowRight')
  expect('the first arrow widens it by a step from there', [await width(), await heard()], [214, ['input', 'change']])
  await drag(50)
  expect('and a drag goes on from there', Math.abs((await width()) - 264) <= 2, true)
  await page.keyboard.press('End'); expect('End is the widest', await width(), 400)
  await page.keyboard.press('Home'); expect('Home is the narrowest', await width(), 100)
})
