// Finding a command: a split button, a menu at the pointer, shortcuts, a search over commands, a full toolbar.
// Needs dist/ as built. Run: node specs/006-next-key/probes/working-finding-a-command.mjs
import { probe } from './browser.mjs'

const script = (...names) => names.map((name) => `<script type="module" src="/dist/components/${name}.js"></script>`).join('')
const ready = (page, ...names) => page.waitForFunction((all) => all.every((name) => customElements.get(`insufferable-${name}`)), names)

// What has the focus, by the words a person would use.
const focused = (page) => page.evaluate(() => {
  const at = document.activeElement
  if (!at || at === document.body) return 'body'
  return `${at.tagName.toLowerCase()} "${(at.getAttribute('aria-label') || at.id || at.textContent).trim().slice(0, 30)}"`
})
const open = (page, id) => page.evaluate((id) => document.getElementById(id).matches(':popover-open'), id)

const split = `<button id="print">Print</button><button id="more" aria-label="More ways to print" commandfor="ways" command="toggle-popover">v</button>`
const menu = `<insufferable-menu id="ways" popover><button>Print to PDF</button><button>Print selection</button></insufferable-menu>`

await probe('split action', async ({ page, blank, see, expect, ax }) => {
  for (const [label, html] of [
    ['alone', `<main><button id="before">Before</button>${split}${menu}<button id="after">After</button></main>`],
    ['in a toolbar', `<main><button id="before">Before</button><insufferable-toolbar aria-label="Page">${split}</insufferable-toolbar>${menu}<button id="after">After</button></main>`],
    ['in a vertical toolbar', `<main><button id="before">Before</button><insufferable-toolbar aria-label="Page" aria-orientation="vertical">${split}</insufferable-toolbar>${menu}<button id="after">After</button></main>`],
  ]) {
    await blank(html + script('menu', 'toolbar'))
    await ready(page, 'menu', 'toolbar')
    see(`-- ${label}`, await ax('main'))
    await page.focus('#before')
    const stops = []
    for (let i = 0; i < 4; i++) { await page.keyboard.press('Tab'); stops.push(await focused(page)) }
    see('Tab stops', stops)
    await page.focus('#more')
    await page.keyboard.press('ArrowDown')
    await page.waitForTimeout(100) // the menu takes focus on "toggle", which comes a task later
    see('Down on More', { open: await open(page, 'ways'), focus: await focused(page) })
    await page.keyboard.press('Escape')
    await page.waitForTimeout(100)
    see('Escape', { open: await open(page, 'ways'), focus: await focused(page) })
    await page.focus('#more')
    await page.keyboard.press('Enter')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(50)
    see('Enter, Enter', { open: await open(page, 'ways'), focus: await focused(page) })
    await page.focus('#print')
    await page.keyboard.press('ArrowRight')
    see('Right on Print', await focused(page))
    await page.focus('#print')
    await page.keyboard.press('ArrowDown')
    see('Down on Print', { open: await open(page, 'ways'), focus: await focused(page) })
    await page.keyboard.press('Escape')
  }
})

const heard = () => {
  window.log = []
  document.addEventListener('contextmenu', (event) => {
    log.push({ x: Math.round(event.clientX), y: Math.round(event.clientY), target: event.target.id || event.target.tagName, button: event.button, pointerType: event.pointerType, pointerId: event.pointerId })
    const row = event.target.closest('tbody tr')
    if (!row || window.off) return
    event.preventDefault()
    const ctx = document.getElementById('ctx')
    ctx.showPopover(window.withSource ? { source: row } : undefined)
  })
}

await probe('menu at the pointer', async ({ page, blank, see, expect, ax, engine }) => {
  const table = `<main style="padding:40px"><table aria-label="Fruit" style="width:600px"><tbody>
    <tr id="r1" tabindex="0"><td>Champion</td></tr><tr id="r2" tabindex="0"><td>Vranja</td></tr><tr id="r3"><td>Leskovac, not focusable</td></tr></tbody></table>
    <p><a id="link" href="/dev/index.html">A link</a></p></main>
    <insufferable-menu id="ctx" popover><button>Duplicate</button><button>Delete</button></insufferable-menu>${script('menu')}`
  for (const withSource of [true, false]) {
    await blank(table)
    await ready(page, 'menu')
    await page.evaluate(heard)
    await page.evaluate((value) => { window.withSource = value }, withSource)
    const row = await page.locator('#r2').boundingBox()
    await page.mouse.move(row.x + 400, row.y + row.height / 2)
    await page.mouse.down({ button: 'right' })
    await page.waitForTimeout(100)
    const box = await page.locator('#ctx').boundingBox()
    see(`-- right click, ${withSource ? 'with' : 'without'} a source`, {
      event: await page.evaluate(() => log.at(-1)), open: await open(page, 'ctx'), focus: await focused(page),
      row: [Math.round(row.x), Math.round(row.y), Math.round(row.width), Math.round(row.height)],
      menu: box && [Math.round(box.x), Math.round(box.y), Math.round(box.width), Math.round(box.height)],
    })
    await page.mouse.up({ button: 'right' })
    await page.waitForTimeout(100)
    see('after the button is released', { open: await open(page, 'ctx'), focus: await focused(page) })
    // open again by script, to look at the names and at Escape
    await page.focus('#r2')
    await page.evaluate(() => document.getElementById('ctx').showPopover(window.withSource ? { source: document.getElementById('r2') } : undefined))
    await page.waitForTimeout(100)
    see('names', await page.evaluate(() => { const m = document.getElementById('ctx'); return { label: m.getAttribute('aria-label'), labelledby: m.getAttribute('aria-labelledby') } }))
    if (await open(page, 'ctx')) see('tree', await ax('#ctx'))
    await page.keyboard.press('Escape')
    see('Escape', { open: await open(page, 'ctx'), focus: await focused(page) })
    // the row that cannot take focus
    const third = await page.locator('#r3').boundingBox()
    await page.focus('#r1')
    await page.mouse.move(third.x + 20, third.y + third.height / 2)
    await page.mouse.down({ button: 'right' })
    await page.waitForTimeout(100)
    const before = await focused(page)
    await page.keyboard.press('Escape')
    see('a row with no tabindex, focus on r1 before', { inMenu: before, afterEscape: await focused(page) })
    await page.mouse.up({ button: 'right' })
    await page.evaluate(() => document.getElementById('ctx').hidePopover())
    for (const key of ['Shift+F10', 'ContextMenu']) {
      await page.focus('#r2')
      await page.evaluate(() => { log.length = 0 })
      await page.keyboard.press(key)
      await page.waitForTimeout(150)
      const at = await page.locator('#ctx').boundingBox()
      see(`${key} on r2`, { events: await page.evaluate(() => log), open: await open(page, 'ctx'), focus: await focused(page), menu: at && [Math.round(at.x), Math.round(at.y)] })
      await page.keyboard.press('Escape')
      see(`${key} then Escape`, await focused(page))
    }
  }
  // control: listener off, nothing of ours opens
  await page.evaluate(() => { window.off = true })
  await page.locator('#r2').click({ button: 'right' })
  expect('control: menu stays closed with the listener off', await open(page, 'ctx'), false)
}, { viewport: { width: 800, height: 600 } })

const keys = `<main>
  <p><input id="field" aria-label="Field" value="abc"> <button id="button">Button</button></p>
  <insufferable-tree><ul aria-label="With a K"><li id="apple"><span>Apple</span></li><li id="kiwi"><span>Kiwi</span></li></ul></insufferable-tree>
  <insufferable-tree><ul aria-label="Without a K"><li id="pear"><span>Pear</span></li><li id="plum"><span>Plum</span></li></ul></insufferable-tree>
  <insufferable-table grid><table aria-label="Grid"><thead><tr><th>Name</th></tr></thead><tbody><tr><td id="cell">Champion</td></tr><tr><td>Vranja</td></tr></tbody></table></insufferable-table>
  <button id="opener" commandfor="m" command="toggle-popover">Menu</button>
  <insufferable-menu id="m" popover><button id="item">Cut</button></insufferable-menu>
  <button commandfor="d" command="show-modal">Dialog</button>
  <dialog id="d" aria-label="Ask"><button id="inside">Inside</button></dialog>
  </main>${script('tree', 'table', 'menu')}`

await probe('shortcuts that collide', async ({ page, blank, see, expect, engine }) => {
  await blank(keys)
  await ready(page, 'tree', 'table', 'menu')
  await page.evaluate(() => {
    window.ran = []
    window.arrived = []
    // What the app would write: act unless somebody said the key was theirs.
    window.listener = (event) => {
      const wanted = event.key === 'k' || (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) || event.key === 'F2'
      if (!wanted) return
      arrived.push({ prevented: event.defaultPrevented })
      if (!event.defaultPrevented) ran.push(event.key)
    }
    document.addEventListener('keydown', listener)
  })
  const places = [
    ['text field', () => page.focus('#field')],
    ['button', () => page.focus('#button')],
    ['tree with a node K', () => page.focus('#apple')],
    ['tree without', () => page.focus('#pear')],
    ['grid cell', () => page.focus('#cell')],
    ['open menu', () => page.focus('#opener').then(() => page.keyboard.press('ArrowDown'))],
    ['modal dialog', () => page.evaluate(() => document.getElementById('d').showModal()).then(() => page.focus('#inside'))],
  ]
  const presses = ['k', 'Control+k', 'Meta+k', 'F2']
  const run = async () => {
    for (const [name, go] of places) {
      const row = {}
      for (const press of presses) {
        await page.evaluate(() => { ran.length = 0; arrived.length = 0; document.getElementById('field').value = 'abc'; document.getElementById('d').close(); document.getElementById('m').hidePopover() })
        await go()
        if (name === 'text field') await page.evaluate(() => document.getElementById('field').setSelectionRange(1, 1))
        await page.keyboard.press(press)
        row[press] = await page.evaluate(() => ({ heard: arrived.length, prevented: arrived[0]?.prevented, ran: ran.length, value: document.getElementById('field').value, focus: document.activeElement.id }))
        await page.waitForTimeout(550) // past the tree's type-ahead
      }
      const say = (r) => `${r.heard ? (r.prevented ? 'heard, prevented' : 'heard, free') : 'not heard'}${r.ran ? ', ran' : ''}${name === 'text field' ? `, field "${r.value}"` : ''}${name.startsWith('tree') ? `, focus ${r.focus}` : ''}`
      see(name, Object.fromEntries(Object.entries(row).map(([press, r]) => [press, say(r)])))
    }
  }
  await run()
  await page.evaluate(() => document.removeEventListener('keydown', listener))
  console.log('  -- control: listener removed')
  await run()
  expect('control: the app ran nothing', await page.evaluate(() => ran.length), 0)

  await blank(`<button id="a" accesskey="k">Compose</button>`)
  see('accessKeyLabel', await page.evaluate(() => document.getElementById('a').accessKeyLabel ?? '(not supported)'))
})

const commands = `<main><textarea id="doc" aria-label="Document">one two three</textarea>
  <p><button id="b-break">Insert page break</button> <button id="b-paste" disabled>Paste</button> <button id="b-save">Save</button>
  <button id="find" commandfor="search" command="show-modal">Find a command</button></p></main>
  <dialog id="search" aria-label="Find a command"><search>
    <insufferable-combobox results="{n} results" empty="No commands"><label>Command <input id="q" list="all" autofocus></label>
      <datalist id="all"><option value="Insert page break" label="Insert page break (Control+Enter)"><option value="Paste" disabled><option value="Save"></datalist>
    </insufferable-combobox></search></dialog>${script('combobox')}`

await probe('search over commands', async ({ page, blank, see, expect, ax }) => {
  await blank(commands)
  await ready(page, 'combobox')
  await page.evaluate(() => {
    window.log = []
    for (const b of document.querySelectorAll('main p button:not(#find)')) b.addEventListener('click', () => log.push(`ran ${b.textContent}`))
    const q = document.getElementById('q')
    q.addEventListener('change', () => {
      const button = [...document.querySelectorAll('main p button')].find((b) => b.textContent === q.value)
      log.push(`change "${q.value}": ${button ? (button.disabled ? 'button is disabled' : 'button found') : 'no such command'}`)
      if (window.off || !button || button.disabled) return
      document.getElementById('search').close()
      button.click()
      q.value = ''
    })
  })
  const start = async () => {
    await page.evaluate(() => { log.length = 0; document.getElementById('search').close(); document.getElementById('q').value = '' })
    await page.focus('#doc')
    await page.evaluate(() => document.getElementById('doc').setSelectionRange(4, 7))
    // what an app's shortcut for the search would do
    await page.evaluate(() => document.getElementById('search').showModal())
    await page.focus('#q')
  }
  const state = () => page.evaluate(() => ({ log, dialog: document.getElementById('search').open, focus: document.activeElement.id, selection: [document.getElementById('doc').selectionStart, document.getElementById('doc').selectionEnd], field: document.getElementById('q').value }))
  await start()
  await page.keyboard.type('ins')
  see('tree, typed "ins"', await ax('#search'))
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  see('chose with Down, Enter', await state())
  await start()
  await page.keyboard.type('control')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  see('searched by the key name', await state())
  await start()
  await page.keyboard.type('Insert page brek')
  await page.keyboard.press('Enter')
  see('free text, Enter', await state())
  see('datalist.options, value and disabled', await page.$eval('#all', (d) => [...d.options].map((o) => [o.value, o.disabled])))
  await start()
  await page.keyboard.type('pas')
  see('unavailable, listed as', await ax('#search [role=listbox]'))
  await page.keyboard.press('ArrowDown')
  see('unavailable, after Down', await page.evaluate(() => document.getElementById('q').getAttribute('aria-activedescendant')))
  await start()
  await page.keyboard.type('Paste')
  await page.keyboard.press('Enter')
  see('unavailable, typed whole, Enter', await state())
  await start()
  await page.keyboard.type('Save')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Enter')
  see('typed whole, Escape then Enter', await state())
  await start()
  await page.keyboard.type('sav')
  const escapes = []
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape'); escapes.push(await page.evaluate(() => [document.getElementById('search').open, document.getElementById('q').value])) }
  see('three Escapes [dialog open, field]', escapes)
  // the same, with the field emptied before the dialog closes
  await page.evaluate(() => { document.getElementById('q').addEventListener('change', (e) => { window.value = e.target.value }) })
  await page.evaluate(() => {
    const q = document.getElementById('q')
    const close = HTMLDialogElement.prototype.close
    document.getElementById('search').close = function () { q.value = ''; close.call(this) }
  })
  await start()
  await page.keyboard.type('ins')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  see('field emptied before close: times run', (await state()).log.filter((line) => line.startsWith('ran')).length)
  await page.evaluate(() => { delete document.getElementById('search').close })
  // control: with the script's action off, the same keys run nothing
  await page.evaluate(() => { window.off = true })
  await start()
  await page.keyboard.type('sav')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  expect('control: nothing ran', (await state()).log.filter((line) => line.startsWith('ran')), [])
  await blank(`<search><input aria-label="Command"></search>`, { css: false })
  see('the search element', await ax('body'))
})

await probe('a toolbar that does not fit', async ({ page, blank, see }) => {
  await blank(`<insufferable-toolbar aria-label="Format">${['Bold', 'Italic', 'Underline', 'Strikethrough', 'Insert page break', 'Insert footnote', 'Clear formatting'].map((t) => `<button>${t}</button>`).join('')}</insufferable-toolbar>${script('toolbar')}`)
  await ready(page, 'toolbar')
  see('rows (top of each button), and whether any is off the page', await page.evaluate(() => ({ tops: [...document.querySelectorAll('button')].map((b) => Math.round(b.getBoundingClientRect().top)), wide: document.documentElement.scrollWidth })))
  await page.focus('button')
  await page.keyboard.press('End')
  see('End', await focused(page))
  await page.keyboard.press('Home')
  await page.keyboard.press('ArrowDown')
  see('Down from the first button, a second line below it', await focused(page))
}, { viewport: { width: 320, height: 600 } })
