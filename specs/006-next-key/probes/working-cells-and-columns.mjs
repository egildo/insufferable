// Work inside a table: fields and buttons in cells, plain against `grid`; what stays in sight; a column put away.
// node specs/006-next-key/probes/working-cells-and-columns.mjs  (ONLY=1,2 runs some cases)
import { probe } from './browser.mjs'

const only = (process.env.ONLY ?? '1,2,3,4,5').split(',')
const script = '<script type="module" src="/dist/components/table.js"></script>'
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i)
const wrap = (table, grid) => `<insufferable-table ${grid ? 'grid' : ''}>${table}</insufferable-table>`
const ready = async (page) => { await page.waitForFunction(() => customElements.get('insufferable-table')) }

// What has the focus, in words.
const name = () => {
  const a = document.activeElement
  if (!a || a === document.body) return 'body'
  if (a.matches('td, th')) return `cell ${a.parentElement.rowIndex}:${a.cellIndex}`
  return a.getAttribute('aria-label') || a.id || a.textContent.trim().slice(0, 30) || a.tagName
}
const active = (page) => page.evaluate(name)
const press = async (page, key) => { await page.keyboard.press(key); await page.waitForTimeout(15) }
// Every Tab stop from where the focus is to the element with id "after".
async function stops(page, limit = 300) {
  const seen = []
  for (let i = 0; i < limit; i++) {
    await press(page, 'Tab')
    const at = await active(page)
    seen.push(at)
    if (at === 'after' || at === 'body') break
  }
  return seen
}

const orders = `<button id="before">before</button><form onsubmit="event.preventDefault(); window.submitted = (window.submitted || 0) + 1">TABLE</form><button id="after">after</button>`
const forty = `<table aria-label="Orders"><thead><tr><th>Order</th><th>Weight</th><th>Done</th></tr></thead><tbody>${range(1, 40).map((n) =>
  `<tr><th scope="row"><a href="#o${n}">Order ${n}</a></th><td><input type="number" value="10" aria-label="Weight ${n}"></td><td><button type="button" aria-label="Done ${n}">Done</button></td></tr>`).join('')}</tbody></table>`

if (only.includes('1')) await probe('1 forty weights', async ({ page, blank, see, expect, engine }) => {
  for (const grid of [false, true]) {
    const kind = grid ? 'grid' : 'plain'
    const load = async () => { await blank(orders.replace('TABLE', wrap(forty, grid)) + script); await ready(page); await page.focus('#before') }
    await load()
    // The shortest way found: by Tab alone in the plain table; to the first field by the arrows, then Tab, in the grid.
    const keys = []
    const go = async (key) => { keys.push(key); await press(page, key) }
    if (grid) { await go('Tab'); await go('ArrowDown'); await go('ArrowRight') }
    for (const n of [1, 2, 3]) {
      while ((await active(page)) !== `Weight ${n}` && keys.length < 40) await go('Tab')
      await page.keyboard.type('7')
    }
    see(`${kind}: keys to correct rows 1-3, typing apart`, `${keys.length} (${keys.join(' ')})`)
    see(`${kind}: the three values`, await page.$$eval('input', (all) => all.slice(0, 3).map((i) => i.value)))
    const rest = await stops(page)
    see(`${kind}: Tab presses from field 3 to past the table`, rest.length)
    await load()
    see(`${kind}: Tab stops in the whole table`, (await stops(page)).length - 1)
    if (!grid) continue
    // Into a field and out of it, key by key.
    const field = async () => {
      await load(); await press(page, 'Tab'); await press(page, 'ArrowDown'); await press(page, 'ArrowRight')
    }
    await field()
    see('grid: on the weight cell, focus is', await active(page))
    for (const key of ['Enter', 'F2']) { await press(page, key); see(`grid: ${key} on the cell leaves focus on`, await active(page)) }
    await page.keyboard.type('7'); await page.waitForTimeout(30)
    see('grid: typing a digit on the cell leaves focus, value', [await active(page), await page.inputValue('[aria-label="Weight 1"]')])
    for (const key of ['Enter', 'Escape', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'Shift+Tab']) {
      await field(); await press(page, 'Tab')
      await page.keyboard.type('25')
      const before = await page.evaluate(() => window.submitted || 0)
      await press(page, key)
      see(`grid: in the field, ${key} -> focus, value, submits`, [await active(page), await page.inputValue('[aria-label="Weight 1"]'), await page.evaluate(() => window.submitted || 0) - before])
    }
  }
}, { viewport: { width: 1000, height: 600 } })

const two = `<table aria-label="Orders"><thead><tr><th>Order</th><th>Actions</th><th>Note</th></tr></thead><tbody>${range(1, 3).map((n) =>
  `<tr><th scope="row"><a href="#o${n}">Order ${n}</a></th><td><button type="button">Done ${n}</button><button type="button">Hold ${n}</button></td><td>n${n}</td></tr>`).join('')}</tbody></table><div style="height:2000px"></div>`

if (only.includes('2')) await probe('2 a cell with two buttons', async ({ page, blank, see, engine }) => {
  const load = async () => { await blank(orders.replace('TABLE', wrap(two, true)) + script); await ready(page); await page.focus('#before') }
  await load()
  see('every Tab stop', await stops(page))
  // From the row above, same column (the actions cell of row 1), then Tab onwards.
  await load(); await press(page, 'Tab'); await press(page, 'ArrowDown'); await press(page, 'ArrowRight')
  see('row 1, actions cell, has focus', await active(page))
  see('Tab from there', await stops(page))
  await load(); await press(page, 'Tab'); await press(page, 'ArrowDown')
  see('row 1, order cell, has focus', await active(page))
  see('Tab from there', await stops(page))
  await load(); await page.getByRole('button', { name: 'Hold 2' }).focus()
  const y = await page.evaluate(() => scrollY)
  await press(page, 'ArrowDown'); await page.waitForTimeout(300)
  see('ArrowDown on Hold 2: focus, pixels the page scrolled', [await active(page), await page.evaluate(() => scrollY) - y])
  await press(page, 'Escape'); see('Escape on Hold 2 leaves focus on', await active(page))
  // Safari on a Mac keeps plain Tab to fields; Option with Tab reaches the rest.
  if (engine !== 'webkit') return
  await load(); await press(page, 'Alt+Tab'); await press(page, 'ArrowDown'); await press(page, 'ArrowRight')
  const seen = []
  for (let i = 0; i < 3; i++) { await press(page, 'Alt+Tab'); seen.push(await active(page)) }
  see('Option+Tab from row 1 actions cell', seen)
})

const moving = `<table aria-label="Orders"><thead><tr><th>Order</th><th>Move</th></tr></thead><tbody>${range(39, 44).map((n) =>
  `<tr id="r${n}"><th scope="row"><a href="#o${n}">Order ${n}</a></th><td><button type="button" aria-label="Move up ${n}">Up</button></td></tr>`).join('')}</tbody></table>`

if (only.includes('3')) await probe('3 move up', async ({ page, blank, see }) => {
  for (const how of ['before', 'moveBefore', 'move the neighbour']) for (const grid of [false, true]) {
    await blank(orders.replace('TABLE', wrap(moving, grid)) + script); await ready(page)
    if (how === 'moveBefore' && !(await page.evaluate(() => 'moveBefore' in Element.prototype))) { see(how, 'not in this engine'); break }
    await page.evaluate((how) => document.querySelector('tbody').addEventListener('click', (e) => {
      const row = e.target.closest('button')?.closest('tr'), up = row?.previousElementSibling
      if (!up) return
      if (how === 'before') up.before(row)
      else if (how === 'moveBefore') row.parentElement.moveBefore(row, up)
      else row.after(up)
    }), how)
    await page.getByRole('button', { name: 'Move up 43' }).focus()
    const after = []
    for (let i = 0; i < 3; i++) {
      await press(page, 'Enter'); await page.waitForTimeout(50)
      after.push([await active(page), await page.$$eval('tbody tr', (rows) => rows.map((r) => r.id.slice(1)).join(' '))])
    }
    see(`${how}, ${grid ? 'grid' : 'plain'}: after each Enter`, after)
    await press(page, 'Tab'); see(`${how}, ${grid ? 'grid' : 'plain'}: then Tab goes to`, await active(page))
  }
})

const heads = ['Order', ...range(2, 12).map((c) => `Column ${c}`)]
const wide = `<table aria-label="Orders"><thead><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${range(1, 60).map((r) =>
  `<tr>${heads.map((_, c) => `<td style="white-space:nowrap">${c === 0 ? `<label><input type="checkbox" ${r === 2 ? 'checked' : ''}> Order ${r}</label>` : c % 4 === 1 ? `<a href="#${r}-${c}">value ${r}.${c}</a>` : `value ${r}.${c} in full`}</td>`).join('')}</tr>`).join('')}</tbody></table>`
const sticky = 'tbody td:first-child, thead th:first-child { position: sticky; inset-inline-start: 0 }'
const tall = `${wide}<div style="height:1500px"></div>`

// Whether a part of the element is what is drawn at that point of it.
const shows = (page, selector, fx = 0.5) => page.evaluate(([selector, fx]) => {
  const el = document.querySelector(selector), r = el.getBoundingClientRect()
  const hit = document.elementFromPoint(r.left + Math.min(r.width - 2, Math.max(2, r.width * fx)), r.top + r.height / 2)
  return { top: Math.round(r.top), left: Math.round(r.left), drawn: !!hit && el.contains(hit) }
}, [selector, fx])
const pixel = async (page, selector, dx) => {
  const r = await page.locator(selector).boundingBox()
  if (r.x + dx < 0 || r.x + dx >= page.viewportSize().width) return 'off screen'
  const png = await page.screenshot({ clip: { x: r.x + dx, y: r.y + 3, width: 1, height: 1 } })
  return page.evaluate(async (src) => {
    const image = new Image(); image.src = src; await image.decode()
    const c = document.createElement('canvas').getContext('2d'); c.drawImage(image, 0, 0)
    return [...c.getImageData(0, 0, 1, 1).data.slice(0, 3)].join(',')
  }, `data:image/png;base64,${png.toString('base64')}`)
}

if (only.includes('4')) await probe('4 what stays in sight', async ({ page, blank, see }) => {
  for (const width of [1000, 390]) {
    await page.setViewportSize({ width, height: 600 })
    for (const kind of ['bare', 'element, no height', 'element, height 300px']) {
      const style = kind.includes('300') ? '<style>insufferable-table { height: 300px }</style>' : ''
      const body = kind === 'bare' ? tall : `${wrap(tall.replace('<div style="height:1500px"></div>', ''), false)}<div style="height:1500px"></div>`
      await blank(style + body + script); await ready(page)
      await page.evaluate(() => window.scrollTo(0, 0))
      const top = (await shows(page, 'thead th:nth-child(1)')).top
      await page.evaluate((y) => window.scrollTo(0, y), kind.includes('300') ? 200 : 800)
      see(`${width} ${kind}: header after the window scrolls ${kind.includes('300') ? 200 : 800} (was at ${top})`, await shows(page, 'thead th:nth-child(1)'))
      if (kind === 'bare') continue
      await page.evaluate(() => { window.scrollTo(0, 0); document.querySelector('insufferable-table').scrollTop = 800 })
      see(`${width} ${kind}: header after the box scrolls (scrollTop, header)`, [await page.evaluate(() => document.querySelector('insufferable-table').scrollTop), await shows(page, 'thead th:nth-child(1)')])
    }
    // The first column held by the page's own stylesheet; the control is the same page without the rule.
    for (const rule of ['none', 'unlayered', 'in a layer before the kit']) {
      const css = rule === 'none' ? '' : rule === 'unlayered' ? sticky : `@layer page { ${sticky} }`
      // A layer declared ahead of the kit's loses to it.
      await blank(`<style>insufferable-table { height: 300px } ${css}</style>${wrap(wide, true)}${script}`, { css: rule !== 'in a layer before the kit' })
      if (rule === 'in a layer before the kit') await page.addStyleTag({ url: '/dist/insufferable.css' })
      await ready(page)
      const box = 'insufferable-table', first = 'tbody tr:nth-child(2) td:first-child', plain = 'tbody tr:nth-child(3) td:first-child'
      await page.evaluate((s) => { document.querySelector(s).scrollLeft = 400 }, box)
      const at = `${width} rule ${rule}`
      see(`${at}: sideways 400, unselected first cell`, await shows(page, plain))
      see(`${at}: sideways 400, selected row's first cell, position`, [await shows(page, first), await page.$eval(first, (c) => getComputedStyle(c).position)])
      see(`${at}: pixel at the bar, in the selected cell's padding, in the plain cell`, [await pixel(page, first, 0), await pixel(page, first, 6), await pixel(page, plain, 6)])
      see(`${at}: backgrounds of first cell, row`, await page.$eval(first, (c) => [getComputedStyle(c).backgroundColor, getComputedStyle(c.parentElement).backgroundColor]))
      // Is the unselected held cell opaque: what lies under it shows if a point of its padding changes with the scroll.
      await page.evaluate((s) => { document.querySelector(s).scrollTop = 200 }, box)
      see(`${at}: both ways, corner header`, await shows(page, 'thead th:first-child'))
      see(`${at}: both ways, column 2 header`, await shows(page, 'thead th:nth-child(2)'))
      if (rule !== 'unlayered') continue
      await page.screenshot({ path: `${process.env.SHOTS ?? (process.env.TMPDIR ?? '/tmp/') + 'insufferable-wcc'}/sticky-${width}-${page.context().browser().browserType().name()}.png` })
    }
    for (const rule of ['', sticky]) {
      await blank(`<style>insufferable-table { height: 300px } ${rule}</style>${wrap(wide, true)}${script}`); await ready(page)
      await page.locator('tbody tr:first-child input').focus()
      const hidden = []
      const check = async (key) => {
        await press(page, key)
        // Covered: the focused thing's start is not what is drawn there.
        const c = await page.evaluate(() => {
          const a = document.activeElement, cell = a.closest('td, th'), r = cell.getBoundingClientRect()
          const hit = document.elementFromPoint(r.left + 3, r.top + r.height / 2)
          return cell.contains(hit) ? null : `${cell.parentElement.rowIndex}:${cell.cellIndex} under ${hit?.closest('td, th')?.cellIndex}`
        })
        if (c) hidden.push(`${key} ${c}`)
      }
      await check('End')
      for (let i = 0; i < 10; i++) await check('ArrowLeft')
      see(`${width} grid, rule ${rule ? 'sticky' : 'none'}: focused cells whose start is covered, End then Left x10`, hidden)
    }
  }
  // A box that scrolls with nothing in it that takes focus.
  await page.setViewportSize({ width: 1000, height: 600 })
  for (const grid of [false, true]) {
    await blank(`<style>insufferable-table { height: 300px }</style><button id="before">before</button>${wrap(wide.replace(/<label><input[^>]*>([^<]*)<\/label>|<a [^>]*>([^<]*)<\/a>/g, '$1$2'), grid)}<button id="after">after</button>${script}`); await ready(page)
    await page.focus('#before'); await press(page, 'Tab')
    const got = await active(page)
    await press(page, grid ? 'PageDown' : 'ArrowDown'); await press(page, grid ? 'End' : 'ArrowRight'); await page.waitForTimeout(400)
    see(`nothing focusable, ${grid ? 'grid' : 'plain'}: Tab lands on, then box scrollTop, scrollLeft after ${grid ? 'PageDown, End' : 'Down, Right'}`, [got.slice(0, 20), ...await page.$eval('insufferable-table', (b) => [b.scrollTop, b.scrollLeft])])
  }
}, { viewport: { width: 1000, height: 600 } })

const five = `<table aria-label="Orders"><colgroup><col><col><col class="third"><col><col></colgroup><thead><tr>${['A', 'B', 'C', 'D', 'E'].map((h) => `<th aria-sort="none"><button>${h}</button></th>`).join('')}</tr></thead><tbody>${[['r1', 3], ['r2', 1], ['r3', 2]].map(([r, d]) =>
  `<tr><td>${r}</td><td>b</td><td>${4 - d}</td><td>${d}</td><td>e</td></tr>`).join('')}</tbody></table>`
const ways = {
  'nothing hidden': '',
  'hidden on cells': '',
  'rule :nth-child display none': '.off :is(th, td):nth-child(3) { display: none }',
  'rule col visibility collapse': '.off col.third { visibility: collapse }',
  'rule col display none': '.off col.third { display: none }',
}
if (only.includes('5')) await probe('5 a column put away', async ({ page, blank, see }) => {
  for (const [way, css] of Object.entries(ways)) {
    const load = async () => { await blank(`<style>${css}</style><button id="before">before</button>${wrap(five, true)}<button id="after">after</button>${script}`); await ready(page) }
    const hide = () => page.evaluate((way) => {
      if (way === 'hidden on cells') for (const c of document.querySelectorAll('tr > :nth-child(3)')) c.hidden = true
      else if (way !== 'nothing hidden') document.querySelector('insufferable-table').classList.add('off')
    }, way)
    await load(); await hide(); await page.waitForTimeout(50)
    await page.locator('th:nth-child(4) button').focus(); await press(page, 'Enter')
    see(`${way}: sorted by D, rows (name, D)`, await page.$$eval('tbody tr', (rows) => rows.map((r) => r.cells[0].textContent + '=' + r.cells[3].textContent)))
    see(`${way}: third cell's width`, await page.$eval('tbody tr td:nth-child(3)', (c) => Math.round(c.getBoundingClientRect().width)))
    await page.locator('th:nth-child(2) button').focus(); await press(page, 'ArrowDown')
    const path = [await active(page)]
    for (let i = 0; i < 3; i++) { await press(page, 'ArrowRight'); path.push(await active(page)) }
    see(`${way}: from B's row 1, Right x3`, path)
    // The column is put away while the grid's one tab stop is in it.
    await load()
    await page.locator('th:nth-child(3) button').focus(); await press(page, 'ArrowDown')
    await page.focus('#before'); await page.waitForTimeout(50); await hide(); await page.waitForTimeout(50)
    await press(page, 'Tab')
    see(`${way}: stop was in the third column, hidden, then Tab from before`, await active(page))
  }
})
