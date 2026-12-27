// "The grid" and its "seven built choices" of elements/records.md, tried: the shipped module against one patched from the prose.
// Run: node specs/006-next-key/probes/tried-records-grid.mjs
import { probe } from './browser.mjs'
import { served } from './tried-records-patch.mjs'

const box = (id, more = '') => `<input type="checkbox" id="${id}" aria-label="${id}" ${more}>`
const orders = [1, 2, 3].map((n) => `<tr><td>${box(`b${n}`)}</td><td><a href="#${n}" id="a${n}">Order ${n}</a></td><td id="n${n}">note ${n}</td></tr>`).join('')
const worked = `<button id="before">before</button><insufferable-table grid><table aria-label="Orders"><thead><tr><th>${box('all')}</th><th>Order</th><th>Note</th></tr></thead><tbody>${orders}</tbody></table></insufferable-table><button id="after">after</button>`
const media = (n) => `<style>@media (width < 600px) { tr > :nth-child(${n}) { display: none } }</style>`

const sets = { shipped: null, patched: served('grid'), all: served('membership', 'sorting', 'grid') }

await probe('table: grid', async ({ page, blank, engine, see, expect }) => {
  let which = 'shipped', errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.route('**/dist/components/table.js*', (route) => sets[which] ? route.fulfill({ contentType: 'text/javascript', body: sets[which] }) : route.continue())
  const settle = () => page.waitForTimeout(150)
  const script = async () => { await page.addScriptTag({ url: `/dist/components/table.js?${which}`, type: 'module' }); await page.waitForFunction(() => customElements.get('insufferable-table')); await settle() }
  const wide = (width) => page.setViewportSize({ width, height: 700 })
  const open = async (html, focus) => { await wide(900); await page.goto('about:blank'); await blank(html); if (focus) await page.focus(focus); await script() }
  const focus = () => page.evaluate(() => document.activeElement === document.body ? 'page' : document.activeElement.id || document.activeElement.localName)
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const key = async (name) => { await page.keyboard.press(name); await settle(); return focus() }
  const into = async () => { await page.focus('#before'); return key(tab) }

  for (which of Object.keys(sets)) {
    const after = which !== 'shipped'
    errors = []
    console.log(` -- ${which}`)

    // the three failing cases
    await open(worked, '#a2')
    expect('script late, on order 2: Down', await key('ArrowDown'), after ? 'a3' : 'a2')
    await open(worked, '#a2')
    expect('  script late, Tab leaves the table (shipped: the fault; patched: one stop)', await key(tab), 'after')
    await open(media(1) + worked); await wide(390); await settle()
    expect('window narrowed, the stop\'s column hidden: Tab goes to', await into(), after ? 'th' : 'after')

    // the same, in a box whose width the window does not change
    await open(`${media(1)}<div style="width: 300px">${worked}</div>`); await wide(390); await settle()
    expect('the same, table in a 300px pane: Tab goes to', await into(), after ? 'th' : 'after')
    await open(`${media(1)}<main style="max-width: 30rem">${worked}</main>`); await wide(590); await settle()
    expect('  the same, page capped at 30rem, window 590: Tab goes to', await into(), after ? 'th' : 'after')

    // a pane, and rows whose height another column sets: hiding the column changes nothing the observer measures
    const tall = worked.replaceAll(/<td id="n(\d)">note \d<\/td>/g, '<td><button style="block-size: 4rem">act $1</button></td>')
    await open(`${media(1)}<style>thead th { height: 3rem }</style><div style="width: 300px">${tall}</div>`)
    const size = () => page.$eval('insufferable-table', (e) => [e.offsetWidth, e.offsetHeight])
    const was = await size(); await wide(390); await settle()
    expect('a pane, row heights set elsewhere: element size unchanged', await size(), was)
    expect('  Tab goes to', await into(), 'after')

    // she stands on it as its column goes
    for (const [what, column, on] of [['a plain cell, column 3 (the last)', 3, '#n2'], ['a box, column 1', 1, '#b2'], ['a link, column 2', 2, '#a2']]) {
      await open(media(column) + worked); await page.focus(on); await wide(390); await settle()
      const got = [await focus(), await key(tab)]
      const next = { '#n2': 'a2', '#b2': 'a2', '#a2': 'n2' }[on]
      // Chromium's Tab starts from where the hidden cell was: a stop before that place is behind it.
      expect(`on ${what}, column goes: focus, then Tab`, got, !after ? ['page', 'after'] : engine !== 'chromium' ? [next, 'after'] : ['page', column === 3 ? 'after' : next])
    }
    if (after && engine === 'chromium') {
      await open(media(3) + worked); await page.focus('#n2'); await wide(390); await settle()
      expect('  after the last column goes, Shift+Tab', await key('Shift+Tab'), 'a2')
    }

    // controls: a hidden and shown table; a fallen focus in a shadow root; the app moving her elsewhere
    await open(`<div id="panel">${worked}</div>`); await page.focus('#a2')
    await page.evaluate(() => { document.getElementById('panel').hidden = true }); await settle(); await page.evaluate(() => { document.getElementById('panel').hidden = false }); await settle()
    expect('table hidden and shown: the stop', await page.$eval('table [tabindex="0"]', (e) => e.id), 'a2')

    await blank('<div id="host"></div><input id="find">'); await page.evaluate((html) => { document.getElementById('host').attachShadow({ mode: 'open' }).innerHTML = html + '<input id="inside">' }, worked); await script()
    const shadow = async (then) => { await page.evaluate((then) => { const root = document.getElementById('host').shadowRoot; const link = root.querySelector('tbody a'); link.focus(); if (then === 'light') document.getElementById('find').focus(); if (then === 'same') root.getElementById('inside').focus(); link.closest('tr').remove() }, then); await settle(); return page.evaluate(() => { const a = document.activeElement; return a.shadowRoot?.activeElement?.id ?? a.id }) }
    expect('shadow root, row removed under her: focus', await shadow('none'), 'a2')
    expect('  app moves her out to the search as it removes the row', await shadow('light'), after ? 'find' : 'a3')
    expect('  app moves her to a field in the same root', await shadow('same'), 'inside')

    // neighbours: a menu kept in a cell, and a dialog the app opens from a row it then removes
    await open(`<insufferable-table grid><table aria-label="Orders"><thead><tr><th>Order</th></tr></thead><tbody><tr id="r1"><td><button popovertarget="m" id="more">More</button><div popover id="m"><button id="x">x</button></div></td></tr><tr><td><a href="#" id="a2">2</a></td></tr></tbody></table></insufferable-table><dialog id="d"><button id="ok">ok</button></dialog>`)
    await page.focus('#more'); await key('Enter'); await page.focus('#x')
    expect('neighbour popover in a cell: ArrowDown inside it stays', await key('ArrowDown'), 'x')
    await page.keyboard.press('Escape'); await page.focus('#more')
    await page.evaluate(() => { document.getElementById('d').showModal(); document.getElementById('r1').remove() }); await settle()
    expect('neighbour dialog opened as the row goes: focus', await focus(), 'ok')
    expect('page errors', errors, [])

    // the seven built choices, as built
    console.log('  .. choices')
    const many = [...Array(10)].map((_, i) => `<tr><td>Order ${i}</td><td><button>Done ${i}</button> <button>Drop ${i}</button></td></tr>`).join('')
    const split = [...Array(10)].map((_, i) => `<tr><td>Order ${i}</td><td><button>Done ${i}</button></td><td><button>Drop ${i}</button></td></tr>`).join('')
    const stops = async (rows, columns) => {
      await open(`<button id="before">before</button><insufferable-table grid><table aria-label="Orders"><thead><tr>${'<th>h</th>'.repeat(columns)}</tr></thead><tbody>${rows}</tbody></table></insufferable-table><button id="after">after</button>`)
      await page.focus('#before'); let n = 0
      while (n < 40 && await (async () => { await page.keyboard.press(tab); return (await focus()) !== 'after' })()) n++
      return n
    }
    expect('1. ten orders, two buttons in a cell: Tab stops', await stops(many, 2), 21)
    expect('   one button to a column: Tab stops', await stops(split, 3), 1)

    await open(`<insufferable-table grid><table aria-label="O"><thead><tr><th>${box('all')}</th><th>A</th></tr></thead><tbody><tr><td>${box('b1')}</td><td id="c"><button id="off" disabled>off</button></td></tr><tr><td>${box('b2')}</td><td><button id="aria" aria-disabled="true" onclick="this.dataset.n = 1">no</button></td></tr></tbody></table></insufferable-table>`)
    await page.focus('#b1'); const first = await key('ArrowRight'); const second = await key('ArrowDown'); await key('Enter')
    expect('2. disabled: the cell; aria-disabled: reached, its press sent', [first, second, await page.getAttribute('#aria', 'data-n')], ['c', 'aria', '1'])

    await page.locator('#b1').click(); await settle()
    expect('3. and 7. chosen row: aria-selected, aria-multiselectable, aria-readonly written', await page.locator('[aria-selected], [aria-multiselectable], [aria-readonly]').count(), 0)

    await open(worked); await into()
    expect('4. header reached: Tab lands, Down', [await focus(), await key('ArrowDown')], ['all', 'b1'])
    await open(`<insufferable-table grid><table aria-label="O"><thead><tr><th>Name</th><th><button id="w">Weight</button></th></tr></thead><tbody><tr><td id="nm">q</td><td id="kg">4</td></tr></tbody></table></insufferable-table>`); await page.focus('#w')
    expect('   from the Weight heading, Down', await key('ArrowDown'), 'kg')

    if (which === 'patched') {
      const without = served('grid').replace('.map((row) => [...row.cells].filter(shows))', ".map((row) => [...row.cells].filter(shows).filter((cell) => !cell.closest('thead') || cell.querySelector(CONTROLS)))")
      sets.without = without; which = 'without'
      await open(`<insufferable-table grid><table aria-label="O"><thead><tr><th>Name</th><th><button id="w">Weight</button></th></tr></thead><tbody><tr><td id="nm">q</td><td id="kg">4</td></tr></tbody></table></insufferable-table>`); await page.focus('#w')
      expect('   the other side, plain headings left out: from Weight, Down', await key('ArrowDown'), 'nm')
      which = 'patched'; delete sets.without
    }

    await wide(900); await blank(worked)
    const bare = await page.getAttribute('table', 'role'); await script()
    expect('5. role before and after the script', [bare, await page.getAttribute('table', 'role')], [null, 'grid'])

    await open(worked, '#before'); await page.evaluate(() => document.querySelector('#a2').closest('tr').remove()); await settle()
    expect('6. focus outside, a row removed: stays', await focus(), 'before')
    await open(worked); await page.focus('#a2'); await page.evaluate(() => { document.activeElement.blur() }); await settle(); await page.evaluate(() => document.querySelector('#a2').closest('tr').remove()); await settle()
    expect('   she left a moment ago, then her row goes: stays out', await focus(), 'page')
    await open(worked); await page.focus('#a2'); await page.evaluate(() => { const a = document.activeElement; a.blur(); a.closest('tr').remove() }); await settle()
    expect('   leaving and removed in the same task: taken back', await focus(), 'a3')
    await open(worked); await page.focus('#a2'); await page.evaluate(() => { document.querySelector('#a2').closest('tr').remove(); document.querySelector('#after').focus() }); await settle()
    expect('   removed, then the app sends her on: stays where sent', await focus(), 'after')
  }
})
