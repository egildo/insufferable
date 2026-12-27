// Walk "work a ledger" on dev/table.html: #worked and #ledger. Real keys and clicks. ENGINES=chromium,firefox,webkit
import { probe } from './browser.mjs'

const engines = (process.env.ENGINES ?? 'chromium,firefox,webkit').split(',')

await probe('ledger walk', async ({ page, base, engine, see, expect, ax }) => {
  const fresh = async () => {
    await page.goto(`${base}/dev/table.html`)
    await page.waitForFunction(() => document.querySelector('#worked table[role=grid]'))
  }
  const at = () => page.evaluate(() => {
    const e = document.activeElement
    if (!e || e === document.body) return 'body'
    const cell = e.closest('td,th'), row = cell?.parentElement
    const name = e.getAttribute('aria-label') ?? e.textContent.trim()
    return cell ? `${e.tagName.toLowerCase()} "${name}" r${row.rowIndex} c${cell.cellIndex}` : `${e.tagName.toLowerCase()} "${name.slice(0, 30)}"`
  })
  const state = () => page.evaluate(() => {
    const t = document.querySelector('#worked')
    const all = t.querySelector('thead input')
    return {
      rows: [...t.querySelectorAll('tbody tr')].map((r) => r.querySelector('a').textContent.slice(6) + (r.querySelector('input').checked ? '*' : '') + (r.hidden ? '(hidden)' : '')).join(' '),
      all: all.indeterminate ? 'mixed' : all.checked,
      sort: [...t.querySelectorAll('th[aria-sort]')].map((h) => `${h.textContent.trim()}=${h.ariaSort}`).join(' '),
    }
  })
  const press = async (...keys) => { for (const k of keys) await page.keyboard.press(k) }
  const cell = (row, column) => page.locator('#worked tbody tr').nth(row).locator('td').nth(column)

  await fresh()
  console.log(' -- names')
  see('tree', await ax('#worked table'))
  see('row headers in #worked', await page.locator('#worked tbody th').count())

  see('sort button text the tree hears, code points', await page.evaluate(() => getComputedStyle(document.querySelector('#worked thead button'), '::after').content.split('').map((c) => c.charCodeAt(0).toString(16)).join(' ')))
  see('button exact name "Order" finds', await page.locator('#worked').getByRole('button', { name: 'Order', exact: true }).count())
  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    const hex = (t) => [...t].map((c) => c.charCodeAt(0) > 126 ? `\\u${c.charCodeAt(0).toString(16)}` : c).join('')
    see('Chromium tree, sort button names', nodes.filter((n) => n.role?.value === 'button' && /^(Order|Kilograms) /.test(n.name?.value ?? '')).slice(0, 2).map((n) => hex(n.name?.value ?? '')))
  }
  console.log(' -- compare two amounts')
  await page.locator('#worked tbody a').first().focus()
  see('start', await at())
  await press('ArrowRight', 'ArrowRight'); see('Right Right', await at())
  await press('ArrowDown', 'ArrowDown'); see('Down Down', await at())
  const y = await page.evaluate(() => scrollY)
  await press('Space'); await page.waitForTimeout(600)
  see('Space on a figure: page scrolled by', (await page.evaluate(() => scrollY)) - y)
  see('state after Space on a figure', await state())

  console.log(' -- follow a link and come back')
  await fresh()
  await cell(1, 0).locator('input').click()
  await page.evaluate(() => { window.kept = true; document.querySelector('#worked tbody a').href = '/dev/index.html' })
  see('before leaving: state', await state())
  await page.locator('#worked tbody a').first().focus()
  await press('Enter')
  await page.waitForURL('**/index.html')
  await page.goBack(); await page.waitForFunction(() => document.querySelector('#worked table[role=grid]'))
  await page.waitForTimeout(300)
  see('after Back: focus', await at())
  see('after Back: state', await state())
  see('after Back: the same document (kept alive)', await page.evaluate(() => window.kept === true))
  see('after Back: tab stop', await page.evaluate(() => { const s = document.querySelector('#worked [tabindex="0"]'); return `${s.getAttribute('aria-label') ?? s.textContent}` }))

  console.log(' -- choose rows')
  await fresh()
  await cell(0, 0).locator('input').focus()
  await press('Space', 'ArrowDown'); see('Space, Down', await at())
  see('state', await state())
  see('header box', await ax('#worked thead th >> nth=0'))
  await cell(2, 0).locator('input').click({ modifiers: ['Shift'] })
  see('Shift+click the third box (range?)', (await state()).rows)
  await press('Shift+ArrowDown'); see('Shift+Down', await at())
  await press('ControlOrMeta+a'); see('Ctrl/Cmd+A', (await state()).rows)
  await page.locator('#worked thead input').focus()
  await press('Space'); see('Space on Select all', await state())
  await press('Space'); see('again', await state())

  console.log(' -- sort')
  await fresh()
  await cell(0, 0).locator('input').click()
  await page.locator('#worked thead button', { hasText: 'Kilograms' }).focus()
  await press('Enter'); see('Enter on Kilograms: focus', await at()); see('state', await state())
  expect('ascending order', (await state()).rows, '42 44 41* 43')
  await press('ArrowDown'); see('Down', await at())
  await press('ArrowUp', 'Enter'); see('Up, Enter: state', await state())
  see('header tree', await ax('#worked thead'))

  console.log(' -- Done removes the focused row')
  await fresh()
  await cell(1, 4).locator('button').focus()
  await press('Enter'); see('Enter: focus', await at()); see('rows', (await state()).rows)
  await press('Enter'); see('Enter again: focus', await at()); see('rows', (await state()).rows)
  await fresh()
  await cell(1, 4).locator('button').focus()
  await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.up('Enter')
  see('Enter held, two repeats: rows', (await state()).rows)

  console.log(' -- filter: the app writes `hidden` on the focused, checked row')
  await fresh()
  await cell(1, 0).locator('input').click()
  await cell(1, 1).locator('a').focus()
  const hide = (n) => page.evaluate((n) => { document.querySelectorAll('#worked tbody tr')[n].hidden = true }, n)
  await hide(1); await page.waitForTimeout(100)
  see('focus', await at()); see('state', await state())
  see('shown boxes checked', await page.locator('#worked tbody input:checked:visible').count())
  await page.locator('#worked thead input').click()
  see('click Select all: state', await state())
  await page.locator('#worked thead input').click()
  see('click Select all again: hidden row checked?', (await state()).rows)

  console.log(' -- filter: Select all with a row hidden before anything is checked')
  await fresh()
  await hide(1)
  await page.locator('#worked thead input').click()
  see('state', await state())
  expect('the hidden row is not taken by Select all', await cell(1, 0).locator('input').isChecked(), false)

  console.log(' -- filter: every row goes')
  await fresh()
  await cell(1, 3).focus()
  for (const n of [0, 1, 2, 3]) await hide(n)
  await page.waitForTimeout(100)
  see('focus', await at())

  console.log(' -- filter by a class or a style, not `hidden`')
  for (const how of ['hidden', 'style']) {
    await fresh()
    await cell(1, 1).locator('a').focus()
    await page.evaluate((how) => {
      const before = document.createElement('input'); before.id = 'find'; before.ariaLabel = 'Find'
      document.querySelector('#worked').before(before); before.focus()
    }, how)
    await page.waitForTimeout(100)
    await page.evaluate((how) => {
      const row = document.querySelectorAll('#worked tbody tr')[1]
      if (how === 'hidden') row.hidden = true; else row.style.display = 'none'
    }, how)
    await page.waitForTimeout(100)
    const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
    await press(tab)
    see(`row gone by ${how}, Tab from the field before the grid`, await at())
    expect(`${how}: Tab enters the grid`, await page.evaluate(() => !!document.activeElement.closest('#worked')), true)
  }

  console.log(' -- the app re-renders the rows in another order under the focus')
  await fresh()
  await cell(1, 0).locator('input').focus()
  await press('Space')
  see('focus before', await at())
  await page.evaluate(() => {
    const body = document.querySelector('#worked tbody')
    const html = [...body.rows].reverse().map((r) => r.outerHTML).join('')
    body.innerHTML = html
  })
  await page.waitForTimeout(100)
  see('focus after', await at()); see('state', await state())

  console.log(' -- #ledger, the app owns the order')
  await fresh()
  const ledger = () => page.evaluate(() => ({
    sort: document.querySelector('#ledger th').ariaSort,
    rows: [...document.querySelectorAll('#ledger tbody tr')].map((r) => r.cells[0].textContent),
    role: document.querySelector('#ledger table').getAttribute('role'),
  }))
  await page.locator('#ledger button').focus()
  await press('Enter'); see('Enter', await ledger())
  await press('Enter'); see('Enter', await ledger()); see('focus', await at())

  console.log(' -- plain reading table beside it: Tab stops and arrows')
  await fresh()
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  for (const [name, id] of [['grid #worked', 'worked'], ['same table, grid removed', 'worked']]) {
    if (name.includes('removed')) await page.evaluate(() => document.querySelector('#worked').removeAttribute('grid'))
    await page.evaluate(() => {
      document.querySelector('#after')?.remove(); document.querySelector('#before')?.remove()
      const w = document.querySelector('#worked')
      for (const [id, where] of [['before', 'before'], ['after', 'after']]) { const b = document.createElement('button'); b.id = id; b.textContent = id; w[where](b) }
    })
    await page.locator('#before').focus()
    let stops = 0
    for (; stops < 30; stops++) { await press(tab); if (await page.evaluate(() => document.activeElement.id === 'after')) break }
    see(`${name}: Tab stops inside`, stops)
    const link = page.locator('#worked tbody a').first()
    await link.focus(); await press('ArrowDown'); see(`${name}: Down from the first link`, await at())
    see(`${name}: role`, await page.evaluate(() => document.querySelector('#worked table').getAttribute('role') ?? 'table (native)'))
  }
}, { engines, viewport: { width: 1000, height: 700 } })
