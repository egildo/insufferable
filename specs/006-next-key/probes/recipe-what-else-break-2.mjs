// Second round on the breaks of recipe-what-else-break.mjs: right to left away from the clamp, a longer reason, a row with nothing,
// the duplicated row's Delete, and where the focus is when the popover of links stays.
// An `expect` states what happens now. A line that begins `limit` is a break that still works, and the recipe warns of it.
// Run: node specs/006-next-key/probes/recipe-what-else-break-2.mjs
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const text = readFileSync(new URL('../recipes/what-else.md', import.meta.url), 'utf8')
const recipe = [...text.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1].replaceAll('/node_modules/insufferable/', '/')).join('\n')
const change = (from, to) => { if (!recipe.includes(from)) throw new Error(`the recipe no longer holds ${from}`); return recipe.replace(from, to) }

await probe('breaking what-else, again', async ({ page, blank, see, expect, engine }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const wait = () => page.waitForTimeout(200)
  const load = async (html = recipe) => { errors.length = 0; await blank(html, { css: false }); await page.waitForFunction(() => customElements.get('insufferable-menu') && customElements.get('insufferable-combobox')); await wait() }
  const rightAt = async (x, y) => { await page.mouse.move(x, y); await page.mouse.down({ button: 'right' }); await page.mouse.up({ button: 'right' }); await wait() }

  console.log(' right to left, pointer in the middle of the window')
  for (const dir of ['ltr', 'rtl']) {
    await load(`<div dir="${dir}">${recipe}</div>`)
    const row = await page.locator('[data-order="Bruno"]').boundingBox()
    const cell = await page.locator('[data-order="Bruno"] td').last().boundingBox()
    const x = Math.round(cell.x + 4), y = Math.round(row.y + row.height / 2)
    await rightAt(x, y)
    const m = await page.locator('#m-bruno').boundingBox()
    expect(`${dir}: the menu's left corner is at the pointer`, Math.abs(m.x - x) < 2, true)
    see(`${dir}: pointer, menu left, menu right`, [x, Math.round(m.x), Math.round(m.x + m.width)])
  }

  console.log(' a longer reason, at 390 px')
  await page.setViewportSize({ width: 390, height: 700 })
  for (const [name, reason] of [['as written', '(no address)'], ['longer', '(no email address or phone number on file, ask at pickup)']]) {
    await load(change('(no address)', reason)); await page.click('[commandfor="m-ada"]'); await wait()
    const got = await page.evaluate(() => { const m = document.getElementById('m-ada'), r = m.getBoundingClientRect(), s = m.querySelector('small').getBoundingClientRect(); return { menu: [Math.round(r.left), Math.round(r.right)], reasonRight: Math.round(s.right), window: innerWidth, menuScrolls: m.scrollWidth > m.clientWidth } })
    expect(`${name}: the reason is inside the window`, [got.reasonRight <= 390, got.menu[1] <= 390], [true, true]) // a long one wraps
    see(name, got)
  }
  await page.setViewportSize({ width: 1000, height: 1200 })

  console.log(' a row with no commands at all')
  await load(change('<tr data-order="Ada">', '<tr data-order="Zoe"><th scope="row">Zoe</th><td>1 kg</td><td>Collected</td></tr><tr data-order="Ada">'))
  await page.evaluate(() => { window.cancelled = null; addEventListener('contextmenu', (e) => { window.cancelled = e.defaultPrevented }) })
  const zoe = await page.locator('[data-order="Zoe"] td').last().boundingBox(); await rightAt(zoe.x + 5, zoe.y + 5)
  expect('right-click: browser menu cancelled, errors', [await page.evaluate(() => cancelled), errors], [false, []])

  console.log(' the duplicated row, then Delete from the copy')
  await load()
  await page.evaluate(() => { const row = document.querySelector('[data-order="Ada"]'); const copy = row.cloneNode(true); copy.dataset.order = 'Ada (copy)'; row.after(copy) }); await wait()
  await page.locator('tbody tr').nth(1).locator('[commandfor]').first().click(); await wait()
  await page.keyboard.press('End'); await page.keyboard.press('Enter'); await wait()
  expect('limit: asked from the copy', await page.textContent('#ask-title'), "Delete Ada's order?")

  console.log(' the popover of links as the last focusable thing')
  const only = recipe.match(/<p><button type="button" commandfor="pages"[\s\S]*?<\/nav>\s*<\/div>/)[0] + recipe.match(/<script type="module">\s*const pages[\s\S]*?<\/script>/)[0]
  await blank(only, { css: false }); await page.focus('[commandfor="pages"]'); await page.keyboard.press('Enter'); await wait()
  for (let i = 0; i < 4; i++) { await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); await wait(); see(`Tab ${i + 1}: focus, open`, await page.evaluate(() => [document.activeElement.textContent.trim().slice(0, 30), !!document.querySelector('#pages:popover-open')])) }
  expect('limit: past the last link, open', await page.evaluate(() => !!document.querySelector('#pages:popover-open')), true)
}, { viewport: { width: 1000, height: 1200 } })
