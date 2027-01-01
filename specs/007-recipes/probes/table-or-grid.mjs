// The three tables as printed, who gets the arrows in each, the counts of keys against a small grid written here, and sorting by the server.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [read, press, fields], wrong: [mistake], js: [js], css: [css] } = printed('table-or-grid')
const [sorted, heading] = new Function(`${js}; return [sorted, heading]`)()

const whole = (body) => `<!doctype html><html lang="en"><meta charset="utf-8"><title>t</title>${body}`
const filler = '<div style="height:3000px"></div>'
// the printed table of things to press, with twelve rows, and with a tick box alone
const rows = (alone) => {
  const row = /<tr>\s*<td><input[\s\S]*?<\/tr>/.exec(press)[0]
  const twelve = Array.from({ length: 12 }, (_, i) => (alone ? row.replace(/<th[\s\S]*<\/button><\/td>/, `<th scope="row">Order ${i + 1}</th><td></td>`) : row).replaceAll('41', String(i + 1))).join('')
  return press.replace(/<tbody>[\s\S]*<\/tbody>/, `<tbody>${twelve}</tbody>`).replace(/<button name="do"[^<]*<\/button>/, '')
}
// a grid, only as much of one as counting needs: one Tab stop, the four arrows
const grid = `<script>{
  const table = document.querySelector('table'), cells = [...table.rows].map((row) => [...row.cells]), of = (cell) => cell.querySelector('a, button, input') ?? cell
  table.role = 'grid'
  cells.flat().forEach((cell, i) => { of(cell).tabIndex = i ? -1 : 0 })
  table.addEventListener('keydown', (e) => {
    const step = { ArrowDown: [1, 0], ArrowUp: [-1, 0], ArrowRight: [0, 1], ArrowLeft: [0, -1] }[e.key]
    if (!step) return
    const r = cells.findIndex((row) => row.includes(e.target.closest('td, th'))), c = cells[r].indexOf(e.target.closest('td, th'))
    const next = cells[r + step[0]]?.[c + step[1]]
    e.preventDefault()
    if (!next) return
    of(e.target.closest('td, th')).tabIndex = -1; of(next).tabIndex = 0; of(next).focus()
  })
}</script>`

const stock = [['Vranja', 9], ['Champion', 12], ['Meeches', 2]]
const page_ = (query) => whole(`${read.replace(/<thead>[\s\S]*<\/tbody>/, `<thead><tr>${heading('Variety', 'variety', query)}${heading('Kilograms', 'kg', query)}</tr></thead><tbody>${sorted(stock, query).map(([name, kg]) => `<tr><th scope="row">${name}</th><td>${kg}</td></tr>`).join('')}</tbody>`)}<style>${css}</style>`)
let held = ['41', '42']
const server = await serve(({ method, path, query, body }) => {
  if (method === 'POST') return whole(`<p id="got">${body}</p>`)
  if (path === '/read') return read + filler
  if (path === '/press') return whole(press + filler)
  if (path === '/fields') return whole(fields + filler)
  if (path === '/remove') return whole(fields.replace('aria-labelledby="champion kg">', 'aria-labelledby="champion kg"><button name="remove" value="champion">Remove</button>'))
  if (path === '/remove-saved') return whole(fields.replace('aria-labelledby="champion kg">', 'aria-labelledby="champion kg"><button name="remove" value="champion">Remove</button>').replace('<table>', '<button>Save</button><table>'))
  if (path === '/orders-now') return whole(press.replace(/<tbody>[\s\S]*<\/tbody>/, `<tbody>${held.map((id) => /<tr>\s*<td><input[\s\S]*?<\/tr>/.exec(press)[0].replaceAll('41', id)).join('')}</tbody>`))
  if (path === '/number') return whole(fields.replace('inputmode="decimal"', 'type="number"'))
  if (path === '/stock') return page_(query)
  if (path === '/plain') return whole(`<button>before</button>${rows(false)}<a href="#x">after</a>`)
  if (path === '/plain-alone') return whole(`<button>before</button>${rows(true)}<a href="#x">after</a>`)
  if (path === '/grid') return whole(`<button>before</button>${rows(false)}<a href="#x">after</a>${filler}${grid}`)
  if (path === '/grid-alone') return whole(`<button>before</button>${rows(true)}<a href="#x">after</a>${grid}`)
  if (path === '/wrong') return whole(mistake)
  return whole('')
})

await probe('table or grid', async ({ page, engine, expect }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const go = async (path) => { await page.goto('about:blank'); await page.goto(server.at + path) }
  const at = () => page.evaluate(() => document.activeElement.getAttribute('aria-label') ?? document.activeElement.textContent.trim())
  const scrolled = () => page.evaluate(() => scrollY)
  const twice = async (key) => { await page.keyboard.press(key); await page.waitForTimeout(100); await page.keyboard.press(key) } // Playwright's WebKit does not scroll at the first

  await go('/read')
  await page.click('caption'); await twice('ArrowDown')
  expect('read: Down scrolls the page', await settles(async () => await scrolled() > 0, true), true)
  expect('read: each name heads its row', await page.getByRole('rowheader').allTextContents(), ['Vranja', 'Champion', 'Total'])

  await go('/press')
  await page.focus('input >> nth=0'); await twice('ArrowDown')
  expect('a table of controls: Down scrolls the page', [await settles(async () => await scrolled() > 0, true), await at()], [true, 'Print order 41'])
  await page.keyboard.press('Space'); await page.keyboard.press('Enter')
  expect('Enter on a box prints, and finishes nothing', await settles(() => page.textContent('#got'), 'do=print&order=41'), 'do=print&order=41')

  await go('/fields')
  expect('each field is named by row and column', [await page.getByRole('textbox', { name: 'Vranja Kilograms' }).count(), await page.getByRole('textbox', { name: 'Champion Kilograms' }).count()], [1, 1])
  await page.focus('[name=vranja]'); await twice('ArrowDown'); await page.waitForTimeout(300)
  expect('Down stays in the field, and the page stays', [await at(), await scrolled(), await page.inputValue('[name=vranja]')], ['', 0, '9'])
  await page.keyboard.press('Enter')
  expect('Enter saves the whole table', await settles(() => page.textContent('#got'), 'vranja=9&champion=12'), 'vranja=9&champion=12')
  for (const [path, want] of [['/remove', 'vranja=9&champion=12&remove=champion'], ['/remove-saved', 'vranja=9&champion=12']]) {
    await go(path); await page.focus('[name=vranja]'); await page.keyboard.press('Enter')
    expect(`a button in a row, ${path.slice(1)}: what Enter sends`, await settles(() => page.textContent('#got'), want), want)
  }
  const ticked = () => page.$$eval('input:checked', (all) => all.map((i) => i.value))
  held = ['41', '42']; await go('/orders-now'); await page.check('[value="42"]'); held = ['40', '41', '42']; await page.reload(); await page.waitForTimeout(500)
  expect('after a reload no old tick lands on another order', await ticked(), [])
  await go('/number'); await page.focus('[name=vranja]'); await page.keyboard.press('ArrowDown')
  expect('a number field: Down changes the figure', await page.inputValue('[name=vranja]'), '8')

  // ticks rows 2, 5 and 9, or another last one, and leaves: counts every key
  const plain = async (path, ticks) => {
    await go(path); await page.focus('text=before')
    let keys = 0
    const press_ = async (key) => { keys++; await page.keyboard.press(key) }
    for (const row of ticks) {
      for (let i = 0; i < 40 && await at() !== `Print order ${row}`; i++) await press_(tab)
      await press_('Space')
    }
    for (let i = 0; i < 40 && await at() !== 'after'; i++) await press_(tab)
    return [keys, await page.$$eval('input:checked', (all) => all.map((i) => Number(i.value)))]
  }
  const worked = async (path, ticks) => {
    await go(path); await page.focus('text=before')
    let keys = 0, row = 0
    const press_ = async (key) => { keys++; await page.keyboard.press(key) }
    await press_(tab)
    for (const to of ticks) { for (; row < to; row++) await press_('ArrowDown'); await press_('Space') }
    await press_(tab)
    return [keys, await page.$$eval('input:checked', (all) => all.map((i) => Number(i.value))), await at()]
  }
  expect('a tick box alone, plain', await plain('/plain-alone', [2, 5, 9]), [16, [2, 5, 9]])
  expect('a tick box alone, grid', await worked('/grid-alone', [2, 5, 9]), [14, [2, 5, 9], 'after'])
  expect('three controls, plain', await plain('/plain', [2, 5, 9]), [40, [2, 5, 9]])
  expect('three controls, grid', await worked('/grid', [2, 5, 9]), [14, [2, 5, 9], 'after'])
  expect('alone, last tick on row 12: one key more in the grid', [(await plain('/plain-alone', [2, 5, 12]))[0], (await worked('/grid-alone', [2, 5, 12]))[0]], [16, 17])

  await go('/grid'); await page.focus('text=before'); await page.keyboard.press(tab); await page.keyboard.press('ArrowDown')
  expect('in a grid Down moves the focus and does not scroll', [await at(), await scrolled()], ['Print order 1', 0])
  await page.keyboard.press('ArrowDown'); await page.waitForTimeout(300)
  expect('and again', [await at(), await scrolled()], ['Print order 2', 0])
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowRight'); await page.keyboard.press(tab)
  expect('Tab from a link does not go to the next control but out', await at(), 'after')

  await go('/stock')
  const order = () => page.$$eval('tbody th', (all) => all.map((th) => th.textContent))
  const marks = () => page.$$eval('thead th', (all) => all.map((th) => th.getAttribute('aria-sort')))
  expect('as held, no mark', [await order(), await marks()], [['Vranja', 'Champion', 'Meeches'], [null, null]])
  await page.click('thead a >> text=Kilograms')
  expect('by kilograms, by number', [await settles(order, ['Meeches', 'Vranja', 'Champion']), await marks(), new URL(page.url()).search], [['Meeches', 'Vranja', 'Champion'], [null, 'ascending'], '?by=kg&order=up'])
  await page.click('thead a >> text=Kilograms')
  expect('again, the other way', [await settles(order, ['Champion', 'Vranja', 'Meeches']), await marks()], [['Champion', 'Vranja', 'Meeches'], [null, 'descending']])
  expect('the total stays last', await page.locator('tfoot th').textContent(), 'Total')
  await page.click('thead a >> text=Variety')
  expect('by name, and one mark only', [await settles(order, ['Champion', 'Meeches', 'Vranja']), await marks()], [['Champion', 'Meeches', 'Vranja'], ['ascending', null]])
  await page.goBack()
  expect('Back is the order before', await settles(order, ['Champion', 'Vranja', 'Meeches']), ['Champion', 'Vranja', 'Meeches'])
  await go('/stock?by=nothing&order=down')
  expect('an unknown column: as held, no mark', [await order(), await marks()], [['Vranja', 'Champion', 'Meeches'], [null, null]])
  await go('/stock?by=kg')
  const drawn = await page.locator('thead').screenshot()
  expect('the arrow is not part of the name', await page.getByRole('link', { name: 'Kilograms', exact: true }).count(), 1)
  await page.addStyleTag({ content: 'th a::after { content: none !important }' })
  expect('and it is drawn', drawn.equals(await page.locator('thead').screenshot()), false)

  await go('/wrong')
  expect('the mistake: a grid, says the tree', await page.getByRole('grid').count(), 1)
  await page.focus('text=Order 41'); await page.keyboard.press('ArrowRight')
  expect('Right does nothing', await at(), 'Order 41')
  await page.keyboard.press(tab)
  expect('Tab stops at each link', await at(), 'Order 42')
})
server.close()
