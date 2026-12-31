// A first column held in a table that is read, and a Move up button that moves the neighbour.
// node specs/006-next-key/probes/recipe-read-work-or-write-held.mjs   (ONLY=5,6 runs some; SHOTS=<dir> saves screenshots outside the repository)
import { readFileSync } from 'node:fs'
import { probe as run } from './browser.mjs'

const only = process.env.ONLY?.split(',')
const probe = (title, steps, options) => !only || only.includes(title[0]) ? run(title, steps, options) : null
const load = async (page) => { await page.addScriptTag({ url: '/dist/components/table.js', type: 'module' }); await page.waitForFunction(() => customElements.get('insufferable-table')) }
const css = readFileSync(new URL('./recipe-read-work-or-write-held.css', import.meta.url), 'utf8')
const LONG = 'Champion, picked late from the old orchard'

const weeks = ({ held = css, attrs = '', height = '', name = LONG, dir = 'ltr', extra = '' } = {}) => `<style>${held}${extra}</style><div dir="${dir}"><button id="before">Before</button>
  <insufferable-table ${attrs} style="${height}"><table><caption id="cap">Weeks in store</caption><thead><tr><th scope="col">Variety</th>${Array.from({ length: 9 }, (_, i) => `<th scope="col">Week ${i + 1}</th>`).join('')}</tr></thead>
  <tbody>${Array.from({ length: 12 }, (_, r) => `<tr><th scope="row">${r ? 'Vranja ' + r : name}</th>${'<td><div style="width:80px">12</div></td>'.repeat(9)}</tr>`).join('')}</tbody></table></insufferable-table></div>`

// Scrolls the box, then asks what is on top at the corner and on a row header, and whether the column stayed.
const look = (page) => page.evaluate(async () => {
  const box = document.querySelector('insufferable-table'), rtl = box.matches(':dir(rtl)')
  box.scrollLeft = rtl ? -200 : 200; box.scrollTop = 60
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  const b = box.getBoundingClientRect(), corner = document.querySelector('thead th'), th = document.querySelectorAll('tbody th')[2]
  const start = (e) => rtl ? e.getBoundingClientRect().right : e.getBoundingClientRect().left
  const hit = (e) => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)) }
  return { scrolled: Math.abs(Math.round(box.scrollLeft)) > 100, columnStays: Math.abs(start(th) - (rtl ? b.right : b.left)) <= 1, cornerOnTop: hit(corner), rowHeaderOnTop: hit(th), rowHeaderGround: getComputedStyle(th).backgroundColor !== 'rgba(0, 0, 0, 0)' }
})
const good = { scrolled: true, columnStays: true, cornerOnTop: true, rowHeaderOnTop: true, rowHeaderGround: true }

await probe('5a: a held first column', async ({ page, blank, see, expect, engine }) => {
  const without = {
    'all of it': css,
    'no CSS (control)': '',
    'no z-index on the corner': css.replace('z-index: 1;', ''),
    'no inset on the corner': css.replace(/(first-child \{\s*)inset-inline-start: 0;/, '$1'),
    'no ground on the row headers': css.replace(/background-color[^;]*;/, ''),
  }
  for (const height of ['height:220px', '']) {
    for (const [how, held] of Object.entries(without)) {
      await blank(weeks({ held, height: `width:460px;${height}`, name: 'Champion' }))
      await load(page)
      const got = await look(page)
      const label = `${how}, ${height || 'no height'}`
      if (how === 'all of it') { expect(label, got, good); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/held-${engine}-${height ? 'h' : 'n'}.png` }) }
      else expect(`${label}: something is wrong`, JSON.stringify(got) !== JSON.stringify(good), true)
      if (how !== 'all of it') see(label, got)
    }
  }
  await blank(weeks({ height: 'width:460px;height:220px', name: 'Champion', dir: 'rtl' }))
  await load(page)
  expect('dir=rtl', await look(page), good)
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/held-${engine}-rtl.png` })
})

await probe('5b: the share of a long name at 390 px', async ({ page, blank, expect }) => {
  for (const [how, extra, dir] of [['wraps', '', 'ltr'], ['nowrap', 'tbody th { white-space: nowrap }', 'ltr'], ['wraps, rtl', '', 'rtl']]) {
    await blank(weeks({ extra, dir }))
    await load(page)
    expect(how, await page.evaluate(() => { const box = document.querySelector('insufferable-table'), th = document.querySelector('tbody th'); return `${Math.round(100 * th.getBoundingClientRect().width / box.clientWidth)}%` }), how === 'nowrap' ? '88%' : '28%')
  }
}, { viewport: { width: 390, height: 700 } })

await probe('5c: the arrows and the box', async ({ page, blank, see, expect, engine }) => {
  for (const dir of ['ltr', 'rtl']) {
    for (const [how, attrs] of [['bare', ''], ['tabindex, region, labelledby', 'tabindex="0" role="region" aria-labelledby="cap"']]) {
      await blank(weeks({ attrs, name: 'Champion', dir }))
      await load(page)
      const scrolled = () => page.$eval('insufferable-table', (b) => Math.round(Math.abs(b.scrollLeft)))
      const where = () => page.evaluate(() => document.activeElement.localName)
      const arrows = async () => { for (let i = 0; i < 3; i++) await page.keyboard.press(dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'); await page.waitForTimeout(500); return scrolled() }
      const got = {}
      for (const key of engine === 'webkit' ? ['Tab', 'Alt+Tab'] : ['Tab']) {
        await page.$eval('insufferable-table', (b) => { b.scrollLeft = 0 })
        await page.focus('#before'); await page.keyboard.press(key)
        got[key] = { focus: await where(), scrolled: await arrows(), ring: await page.$eval('insufferable-table', (b) => getComputedStyle(b).outlineStyle) }
      }
      await page.$eval('insufferable-table', (b) => { b.scrollLeft = 0; document.activeElement.blur() })
      await page.locator('tbody td').first().click()
      got.afterAClick = { focus: await where(), scrolled: await arrows() }
      see(`${dir}, ${how}`, got)
      see(`${dir}, ${how}: tree`, (await page.locator('insufferable-table').ariaSnapshot()).split('\n').slice(0, 3).join(' / '))
      if (attrs) expect(`${dir}: with tabindex, Tab reaches it and the arrows scroll`, [got.Tab.focus, got.Tab.scrolled > 0], ['insufferable-table', engine !== 'webkit'])
      else expect(`${dir}, bare: Tab reaches the box`, got.Tab.focus === 'insufferable-table', engine !== 'webkit')
    }
  }
  // Can this harness's engine scroll anything sideways with the arrows? A plain focused box, then the page itself.
  for (const [how, html, read] of [['a plain div with tabindex', '<div id="t" tabindex="0" style="width:200px;overflow:auto"><div style="width:900px">wide</div></div>', () => document.getElementById('t').scrollLeft], ['the page itself', '<div style="width:2000px">wide</div>', () => scrollX]]) {
    await blank(html)
    if (how.startsWith('a plain')) await page.focus('#t')
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(1000)
    see(how, Math.round(await page.evaluate(read)))
  }
}, { viewport: { width: 390, height: 700 } })

// Move up, the page's way: the row above is moved after the pressed one, so the pressed button is never moved.
const list = async (page, blank, { top = 'pressable', fix = '', tall = false } = {}) => {
  await blank(`${tall ? '<div style="height:600px"></div>' : ''}<insufferable-table><table aria-label="Order of picking"><tbody>${[...'ABCDE'].map((n) => `<tr><th scope="row">${n}</th><td><button type="button" aria-label="Move ${n} up">Move up</button></td></tr>`).join('')}</tbody></table></insufferable-table><button type="button">After</button>${tall ? '<div style="height:900px"></div>' : ''}`)
  await load(page)
  await page.evaluate(([top, fix]) => {
    const body = document.querySelector('tbody')
    window.order = () => [...body.rows].map((r) => r.cells[0].textContent).join('')
    const mark = () => [...body.rows].forEach((r, i) => { const b = r.querySelector('button'); if (top === 'disabled') b.disabled = !i; if (top === 'aria-disabled') b.ariaDisabled = String(!i) })
    let last, x, y
    addEventListener('pointermove', (e) => { if (Math.hypot(e.clientX - x, e.clientY - y) > 4) last = null })
    body.addEventListener('click', (e) => {
      let button = e.target.closest('button')
      if (!button) return
      if (fix === 'repeat until the pointer moves' && e.detail && last && Math.hypot(e.clientX - x, e.clientY - y) <= 4) button = last
      last = button; x = e.clientX; y = e.clientY
      const row = button.closest('tr'), above = row.previousElementSibling, was = button.getBoundingClientRect().top
      if (above) row.after(above)
      mark()
      if (fix === 'scroll the page with the row') scrollBy(0, button.getBoundingClientRect().top - was)
    })
    mark()
  }, [top, fix])
}
const press = async (page, how, options) => {
  await list(page, options.blank, options)
  const button = page.getByLabel('Move D up')
  if (options.tall) await button.evaluate((b) => b.scrollIntoView({ block: 'center' }))
  const box = await button.boundingBox(), x = box.x + box.width / 2, y = box.y + box.height / 2
  if (how === 'mouse') await page.mouse.move(x, y)
  if (how === 'keys') await button.focus()
  const got = []
  for (let i = 0; i < 3; i++) {
    if (how === 'mouse') { await page.mouse.down(); await page.mouse.up() }
    if (how === 'tap') await page.touchscreen.tap(x, y)
    if (how === 'keys') await page.keyboard.press('Enter')
    await page.waitForTimeout(250)
    got.push(await page.evaluate(() => order()))
  }
  return got.join(' ')
}
const climbs = 'ABDCE ADBCE DABCE', returns = 'ABDCE ABCDE ABDCE'
const elsewhere = async (page, blank, tap) => {
  await list(page, blank, { fix: 'repeat until the pointer moves' })
  for (const n of ['D', 'E']) await page.getByLabel(`Move ${n} up`)[tap ? 'tap' : 'click']()
  return page.evaluate(() => order())
}

await probe('6a: three presses on Move up, mouse and keys', async ({ page, blank, expect }) => {
  expect('keyboard (control)', await press(page, 'keys', { blank }), climbs)
  expect('mouse at one point', await press(page, 'mouse', { blank }), returns)
  expect('mouse, page scrolls with the row, page too short to scroll (control)', await press(page, 'mouse', { blank, fix: 'scroll the page with the row' }), returns)
  expect('mouse, page scrolls with the row', await press(page, 'mouse', { blank, fix: 'scroll the page with the row', tall: true }), climbs)
  expect('mouse, a click repeats the last row until the pointer moves', await press(page, 'mouse', { blank, fix: 'repeat until the pointer moves' }), climbs)
  expect('with that, D then E, elsewhere, moves E (control)', await elsewhere(page, blank, false), 'ABDEC')
})

await probe('6b: three taps on Move up (emulated)', async ({ page, blank, expect }) => {
  expect('tap at one point', await press(page, 'tap', { blank }), returns)
  expect('tap, page scrolls with the row', await press(page, 'tap', { blank, fix: 'scroll the page with the row', tall: true }), climbs)
  expect('tap, a click repeats the last row until the pointer moves', await press(page, 'tap', { blank, fix: 'repeat until the pointer moves' }), climbs)
  expect('with that, D then E, elsewhere, moves E (control)', await elsewhere(page, blank, true), 'ABDEC')
}, { hasTouch: true })

await probe('6c: the top row', async ({ page, blank, see, expect, engine }) => {
  for (const top of ['disabled', 'pressable', 'aria-disabled']) {
    await list(page, blank, { top })
    await page.getByLabel('Move D up').focus()
    const where = () => page.evaluate(() => document.activeElement.getAttribute('aria-label') ?? document.activeElement.localName + ' ' + document.activeElement.textContent.slice(0, 8))
    for (let i = 0; i < 3; i++) await page.keyboard.press('Enter')
    await page.waitForTimeout(250)
    const arrived = await where()
    await page.keyboard.press('Enter'); await page.waitForTimeout(100)
    const again = { focus: await where(), order: await page.evaluate(() => order()) }
    expect(`${top}: focus on arrival`, arrived, top === 'disabled' ? 'body DMove up' : 'Move D up')
    await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
    see(top, { arrived, pressedOnceMore: again, thenTab: await where(), tree: (await page.locator('tbody tr').first().ariaSnapshot()).replace(/\n\s*/g, ' ') })
  }
})
