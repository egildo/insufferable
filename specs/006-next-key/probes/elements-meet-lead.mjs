// Where two elements meet: what the fresh readers of wave 8 found, one part for each meeting, in the built kit.
//   node elements-meet-lead.mjs [hint toast empty busy dock list pane rows shadow]
// It fails on 0.5.5 and on the kit as wave 7 left it: run a copy of this folder inside a built copy of either to see it.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const parts = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const want = (part) => (parts.length ? parts.includes(part) : true)
const script = (...names) => names.map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
const icon = '<insufferable-icon name="chevron-right"></insufferable-icon>'
const clear = 'rgba(0, 0, 0, 0)'
const colour = (page, selector) => page.evaluate((s) => getComputedStyle(document.querySelector(s)).color, selector)
const centre = async (page, selector) => { const b = await page.locator(selector).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
const open = (page, selector) => page.evaluate((s) => document.querySelector(s).matches(':popover-open'), selector)

await probe('where two elements meet', async ({ page, base, engine, blank, see, expect }) => {
  if (want('hint')) {
    // A column: the hint of the first button lies on the second, which the pointer goes on to.
    await page.setViewportSize({ width: 900, height: 700 })
    await blank(`${script('tooltip')}<style>#c{display:grid;gap:4px;inline-size:240px;margin:80px}</style><div id="c">
      <button type="button" id="a" interestfor="ha">Structure</button><button type="button" id="b" onclick="window.pressed=1">Print log</button></div>
      <p id="under" style="margin:0 80px">Words, and nothing to press.</p>
      <insufferable-tooltip id="ha" popover="hint">The structure of the document</insufferable-tooltip>`)
    const go = async (from, to, steps) => { await page.mouse.move(...from); await page.waitForTimeout(700); await page.mouse.move(...to, { steps }) }
    for (const steps of [15, 60, 2]) {
      await page.mouse.move(5, 5); await page.waitForTimeout(300)
      await page.evaluate(() => { window.pressed = 0 })
      await go(await centre(page, '#a'), await centre(page, '#b'), steps)
      if (steps === 15) see('the hint had been shown over the next button', await page.evaluate(() => { const h = document.querySelector('#ha').getBoundingClientRect(); return h.width ? 'still there' : 'gone' }))
      await page.mouse.down(); await page.mouse.up()
      expect(`hint: the next button of a column takes the press, the pointer in ${steps} steps`, await page.evaluate(() => window.pressed), 1)
    }
    // Over words the pointer may rest on the hint, for as long as it likes.
    await page.evaluate(() => document.querySelector('#b').remove())
    await page.mouse.move(5, 5); await page.waitForTimeout(400)
    await page.mouse.move(...await centre(page, '#a')); await page.waitForTimeout(700)
    await page.mouse.move(...await centre(page, '#ha'), { steps: 8 }); await page.waitForTimeout(900)
    expect('hint: over words the pointer rests on it', await open(page, '#ha'), true)
    // A quick hand leaps from the button to the hint, and back, and touches nothing between.
    await page.mouse.move(...await centre(page, '#a')); await page.waitForTimeout(700)
    await page.mouse.move(...await centre(page, '#ha')); await page.waitForTimeout(900)
    expect('hint: and when the pointer leaps to it', await open(page, '#ha'), true)
    await page.mouse.move(...await centre(page, '#a')); await page.waitForTimeout(900)
    expect('hint: and back', await open(page, '#ha'), true)
    await page.mouse.move(5, 5, { steps: 5 }); await page.waitForTimeout(500)
    expect('hint: and it goes when the pointer leaves', await open(page, '#ha'), false)
    // It comes back for the next visit.
    await page.mouse.move(...await centre(page, '#a')); await page.waitForTimeout(700)
    expect('hint: and comes back', await open(page, '#ha'), true)

    // A row or a label that holds the hint's own control is not another control: the pointer rests on the hint above it.
    for (const [name, row] of [['a tree row', (own) => `<div role="tree" aria-label="Parts"><div role="treeitem" tabindex="0" id="row">${own}</div></div>`], ['a label', (own) => `<label id="row">${own}<input type="checkbox"></label>`]]) {
      await blank(`${script('tooltip')}<style>#row{display:block;block-size:200px;margin:40px}</style>${row('<button type="button" id="a" interestfor="ha">Rename</button>')}
        <insufferable-tooltip id="ha" popover="hint">Give the part another name</insufferable-tooltip>`)
      await page.mouse.move(5, 5); await page.waitForTimeout(300)
      await page.mouse.move(...await centre(page, '#a')); await page.waitForTimeout(700)
      const over = await centre(page, '#ha')
      await page.mouse.move(...over, { steps: 8 }); await page.waitForTimeout(900)
      const covers = await page.evaluate(([x, y]) => document.elementsFromPoint(x, y).some((e) => e.id === 'row'), over)
      expect(`hint: over ${name} that holds its own button the pointer rests on it`, [covers, await open(page, '#ha')], [true, true])
    }

    // Nor is a place that takes the focus only to be scrolled or reached, as every tab's panel does.
    for (const [name, place] of [["a tab's panel", '<div id="b" role="tabpanel" tabindex="0" aria-label="Notes">'], ['a log', '<div id="b" role="log" tabindex="0" aria-label="Run">'], ['a main', '<main id="b" tabindex="-1">'], ['words that cannot be edited', '<div id="b" contenteditable="false">']]) {
      await blank(`${script('tooltip')}<button type="button" id="a" interestfor="ha" style="margin:20px">Notes</button>${place}${'<p>Words.</p>'.repeat(9)}</div>
        <insufferable-tooltip id="ha" popover="hint">What was written while it cooked</insufferable-tooltip>`)
      await page.mouse.move(5, 5); await page.waitForTimeout(300)
      await page.mouse.move(...await centre(page, '#a')); await page.waitForTimeout(700)
      const over = await page.evaluate(() => { const h = document.querySelector('#ha').getBoundingClientRect(); return [h.left + h.width / 2, h.bottom - 4] })
      const covers = await page.evaluate(([x, y]) => document.elementsFromPoint(x, y).some((e) => e.id === 'b'), over)
      await page.mouse.move(...over, { steps: 8 }); await page.waitForTimeout(900)
      expect(`hint: over ${name} the pointer rests on it`, [covers, await open(page, '#ha')], [true, true])
    }

    // Two buttons with one hint: raised by the first, it lies over the second, which is another control all the same.
    // And what is a control and no button: a splitter, a line that can be edited, the next row of a tree.
    const below = { 'a button with the same hint': '<button type="button" id="b" interestfor="ha">Move down</button>', 'a splitter': '<insufferable-splitter id="b" aria-orientation="horizontal" aria-label="Height" aria-controls="p" style="block-size:34px;inline-size:240px"></insufferable-splitter>', 'a line that can be edited': '<div id="b" contenteditable="true" role="textbox" aria-label="Name" style="block-size:34px">Quince</div>', 'a row of a tree': '<div role="tree" aria-label="Parts"><div id="b" role="treeitem" style="block-size:34px">Cover</div></div>' }
    for (const [name, other] of Object.entries(below)) {
      await blank(`${script('tooltip', 'splitter')}<style>#c{display:grid;gap:4px;inline-size:240px;margin:80px}</style><div id="c"><button type="button" id="a" interestfor="ha">Move up</button>${other}</div><div id="p">A pane</div>
        <insufferable-tooltip id="ha" popover="hint">Nothing is chosen, so there is nothing to move</insufferable-tooltip>`)
      await page.evaluate(() => { window.pressed = 0; document.querySelector('#b').addEventListener('pointerdown', () => { window.pressed++ }) })
      await page.mouse.move(5, 5); await page.waitForTimeout(300)
      const to = await centre(page, '#b')
      await page.mouse.move(...await centre(page, '#a')); await page.waitForTimeout(700)
      const covered = await page.evaluate(([x, y]) => !!document.elementFromPoint(x, y)?.closest('#ha'), to)
      await page.mouse.move(...to, { steps: 15 }); await page.mouse.down(); await page.mouse.up()
      expect(`hint: ${name} below takes the press`, [covered, await page.evaluate(() => window.pressed)], [true, 1])
    }

    // One hint for two buttons apart: it goes to the one the pointer goes on to. And it goes with the one that is removed.
    await blank(`${script('tooltip')}<button type="button" id="a" interestfor="ha" style="margin:40px 300px 0 60px">Move up</button><button type="button" id="b" interestfor="ha">Move down</button>
      <insufferable-tooltip id="ha" popover="hint">Nothing is chosen</insufferable-tooltip>`)
    await page.mouse.move(5, 5); await page.waitForTimeout(300)
    await page.mouse.move(...await centre(page, '#a')); await page.waitForTimeout(700)
    const by = async (q) => Math.abs((await centre(page, '#ha'))[0] - (await centre(page, q))[0]) < 3
    expect('hint: one for two buttons stands by the first', [await by('#a'), await by('#b')], [true, false])
    await page.mouse.move(...await centre(page, '#b')); await page.waitForTimeout(900)
    expect('hint: and then by the second', [await open(page, '#ha'), await by('#a'), await by('#b')], [true, false, true])
    await page.mouse.move(...await centre(page, '#ha'), { steps: 6 }); await page.waitForTimeout(900)
    expect('hint: where the pointer may rest on it', [await open(page, '#ha'), await by('#b')], [true, true])
    await page.evaluate(() => document.querySelector('#a').remove()); await page.waitForTimeout(100)
    expect('hint: the other button may go', await open(page, '#ha'), true)
    await page.evaluate(() => document.querySelector('#b').remove()); await page.waitForTimeout(100)
    expect('hint: and its own takes it away', await open(page, '#ha'), false)

    // A button drawn after its hint is described by it as the hint shows.
    await blank(`${script('tooltip')}<div id="c" style="margin:40px"></div><insufferable-tooltip id="ha" popover="hint">Nothing is chosen</insufferable-tooltip>`)
    await page.waitForFunction(() => document.querySelector('#ha[role=tooltip]'))
    await page.evaluate(() => { document.querySelector('#c').innerHTML = '<button type="button" id="a" interestfor="ha" aria-describedby="other">Move up</button>' })
    await page.mouse.move(5, 5); await page.waitForTimeout(300)
    await page.mouse.move(...await centre(page, '#a')); await page.waitForTimeout(700)
    expect('hint: a button drawn after it is described by it', [await open(page, '#ha'), await page.getAttribute('#a', 'aria-describedby')], [true, 'other ha'])

    // A browser of last year, which has the popover's hint and does not say what opened it.
    if (engine !== 'chromium') {
      await blank(`<script>delete ToggleEvent.prototype.source</script>${script('tooltip')}<style>#row{display:block;block-size:200px;margin:40px}</style><label id="row"><button type="button" id="a" interestfor="ha">Rename</button><input type="checkbox"></label>
        <insufferable-tooltip id="ha" popover="hint">Give the part another name</insufferable-tooltip>`)
      await page.mouse.move(5, 5); await page.waitForTimeout(300)
      await page.mouse.move(...await centre(page, '#a')); await page.waitForTimeout(700)
      await page.mouse.move(...await centre(page, '#ha'), { steps: 8 }); await page.waitForTimeout(900)
      expect('hint: it knows its own button without being told', [await page.evaluate(() => 'source' in ToggleEvent.prototype), await open(page, '#ha')], [false, true])
    }

    // A menu: the hint of an item that is not available lies on the item after it.
    await blank(`${script('tooltip', 'menu')}<div style="margin:60px"><button type="button" id="m" commandfor="menu" command="toggle-popover">Edit</button>
      <insufferable-menu id="menu" popover><button type="button">Cut</button><button type="button" id="p" aria-disabled="true" interestfor="hp">Paste</button><button type="button" id="all" onclick="window.pressed=1">Select all of it</button></insufferable-menu>
      <insufferable-tooltip id="hp" popover="hint">Nothing has been copied yet</insufferable-tooltip></div>`)
    await page.click('#m')
    await go(await centre(page, '#p'), await centre(page, '#all'), 15)
    await page.mouse.down(); await page.mouse.up(); await page.waitForTimeout(150)
    expect('hint: the next item of a menu is chosen', await page.evaluate(() => window.pressed), 1)
    expect('hint: the menu closes and its button has the focus', await page.evaluate(() => [document.querySelector('#menu').matches(':popover-open'), document.activeElement.id]), [false, 'm'])
  }

  if (want('toast')) {
    for (const [name, dir] of [['drawer', 'ltr'], ['drawer start', 'ltr'], ['drawer', 'rtl']]) {
      await page.setViewportSize({ width: 1000, height: 700 })
      await blank(`<div dir="${dir}"><dialog class="${name}" id="d"><header><h2>Recipe</h2></header><div class="toasts" role="status"></div>${'<p>A line of it.</p>'.repeat(60)}</dialog></div>`)
      const box = () => page.evaluate(() => { const b = document.querySelector('.toast').getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round) })
      await page.evaluate(() => { document.querySelector('#d').showModal(); document.querySelector('.toasts').innerHTML = '<div class="toast"><p>Quince paste saved to the notebook.</p></div>' })
      await page.waitForTimeout(700)
      const at = await box()
      expect(`toast: in a ${name}, ${dir}, all of it is in the window's end corner`, at[0] >= 0 && at[2] <= 1000 && 700 - at[3] < 40 && (dir === 'rtl' ? at[0] < 40 : 1000 - at[2] < 40), true)
      see('  its box', at)
      await page.evaluate(() => { const d = document.querySelector('#d'); d.scrollTop = d.scrollHeight }); await page.waitForTimeout(100)
      expect('toast: and it stays there when the drawer scrolls', await box(), at)
      expect('toast: nothing covers it', await page.evaluate(() => { const b = document.querySelector('.toast').getBoundingClientRect(); return [b.left + 6, b.right - 6].every((x) => !!document.elementFromPoint(x, b.top + b.height / 2)?.closest('.toast')) }), true)
    }
    // The drawer still slides: a moment after it opens it is not yet at its place.
    await blank(`<dialog class="drawer" id="d"><p>In and out.</p></dialog>`)
    const path = await page.evaluate(async () => {
      const d = document.querySelector('#d'); d.showModal()
      const seen = []
      for (let i = 0; i < 80; i++) { await new Promise(requestAnimationFrame); seen.push(Math.round(d.getBoundingClientRect().left)) }
      return { first: seen[0], last: seen.at(-1), steps: new Set(seen).size }
    })
    expect('toast: the drawer still slides in', path.steps > 5 && path.first > path.last, true)
  }

  if (want('empty')) {
    for (const width of [1000, 320]) {
      await page.setViewportSize({ width, height: 700 })
      await blank(`<button type="button" commandfor="p" command="toggle-popover">Recipes</button><div id="p" popover><section class="empty"><h2>No recipes yet</h2><p>Write down the first one.</p></section></div>
        <button type="button" commandfor="q" command="toggle-popover">Other</button><div id="q" popover><p>Two words</p></div>`)
      await page.evaluate(() => document.querySelector('#p').showPopover())
      const box = await page.locator('#p').boundingBox()
      expect(`empty: a popover that holds only an empty state can be read at ${width}`, box.width >= Math.min(300, width - 20) && box.height < 200 && box.x >= 0 && box.x + box.width <= width, true)
      see('  its size', [Math.round(box.width), Math.round(box.height)])
      await page.evaluate(() => { document.querySelector('#p').hidePopover(); document.querySelector('#q').showPopover() })
      expect('empty: any other is still as wide as what it holds', (await page.locator('#q').boundingBox()).width < 150, true)
      // A list that narrows as the person types keeps its words for nothing found, hidden, beside it.
      await blank('<div popover id="p"><ul><li>Pear</li></ul><div class="empty" hidden><p>Nothing matches</p></div></div>')
      await page.evaluate(() => document.querySelector('#p').showPopover())
      expect('empty: and so is one whose empty state is hidden', (await page.locator('#p').boundingBox()).width < 150, true)
      // The line a combobox shows when nothing matches has the class too, and is no empty state: the popover does not jump.
      await blank(`${script('combobox')}<div popover id="p"><insufferable-combobox empty="No such fruit"><label>Fruit <input list="f"></label><datalist id="f"><option value="Apple"></datalist></insufferable-combobox></div>`)
      await page.evaluate(() => document.querySelector('#p').showPopover()); await page.waitForFunction(() => document.querySelector('[role=combobox]'))
      const wide = async () => Math.round((await page.locator('#p').boundingBox()).width)
      const before = await wide()
      await page.focus('#p input'); await page.keyboard.type('Apx'); await page.waitForTimeout(200)
      expect('empty: a combobox that finds nothing leaves its popover as wide as it was', [await page.locator('#p li.empty').isVisible(), await wide()], [true, before])
    }
  }

  if (want('busy')) {
    await page.setViewportSize({ width: 1200, height: 700 })
    const button = (id, words, extra = '') => `<button type="button" id="${id}" aria-busy="true" ${extra}>${words}</button>`
    await blank(`${script('icon', 'toolbar', 'shell')}<insufferable-shell style="block-size:500px"><insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Panes">
        ${button('dock', `${icon}Save`)}${button('dock-open', `${icon}Log`, 'aria-expanded="true" aria-controls="log"')}</insufferable-toolbar>
      <main class="pane"><header><h1>A pane</h1>${button('head', 'Run')}</header>
        <ul class="pagination"><li>${button('page', '3')}</li><li>${button('current', '4', 'aria-current="page"')}</li><li>${button('page-off', '5', 'aria-disabled="true"')}</li></ul>
        <insufferable-toolbar aria-label="Tools">${button('tool', 'Bold', 'aria-pressed="true"')}</insufferable-toolbar>
        <section class="empty"><h2>None</h2>${button('empty', 'Add')}</section>
        <div role="alert" class="danger">Refused ${button('callout', 'Again')}</div>${button('solid', 'Send', 'class="solid"')}</main></insufferable-shell>`)
    for (const id of ['dock', 'dock-open', 'head', 'page', 'current', 'page-off', 'tool', 'empty', 'callout', 'solid']) {
      expect(`busy: the words of #${id} are clear`, await colour(page, `#${id}`), clear)
      await page.hover(`#${id}`)
      expect(`busy: and under the pointer`, await colour(page, `#${id}`), clear)
      expect(`busy: the ring over them is not`, await page.evaluate((s) => { const r = getComputedStyle(document.querySelector(s), '::after'); return r.content !== 'none' && r.borderBlockStartColor !== 'rgba(0, 0, 0, 0)' }, `#${id}`), true)
    }
  }

  if (want('dock')) {
    await page.setViewportSize({ width: 1200, height: 700 })
    await blank(`${script('icon', 'toolbar', 'shell')}<insufferable-shell style="block-size:500px"><insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Panes">
        <button type="button" id="on">${icon}Tree</button><button type="button" id="aria" aria-disabled="true">${icon}Sync</button><button type="button" id="off" disabled>${icon}Off</button>
        <button type="button" id="open" aria-expanded="true" aria-controls="log">${icon}Log</button><button type="button" id="open-off" aria-expanded="true" aria-controls="log" aria-disabled="true">${icon}Log</button></insufferable-toolbar>
      <aside class="pane" id="log" aria-label="Log"></aside><main class="pane"></main></insufferable-shell><button type="button" disabled id="plain">Plain</button>`)
    const look = (id) => page.evaluate((s) => { const c = getComputedStyle(document.querySelector(s)); return [c.color, c.backgroundColor] }, `#${id}`)
    const [faint] = await look('plain')
    const at = {}
    for (const id of ['on', 'aria', 'off', 'open', 'open-off']) at[id] = await look(id)
    expect('dock: one that works is not faint', at.on[0] !== faint, true)
    expect('dock: aria-disabled and disabled are drawn as any disabled button is', [at.aria, at.off], [[faint, clear], [faint, clear]])
    expect('dock: the button of an open pane that cannot be pressed keeps its tint', at['open-off'], [faint, at.open[1]])
    for (const id of ['aria', 'open-off']) { await page.hover(`#${id}`); await page.waitForTimeout(250); expect(`dock: #${id} is the same under the pointer`, await look(id), at[id]) }
    // The one other button whose own colour outweighed the unavailable one's.
    const chip = (id, extra) => `<li><span>${id}</span><button type="button" id="${id}" aria-label="Remove ${id}" ${extra}>${icon}</button></li>`
    await blank(`${script('icon')}<ul class="chips">${chip('chip', '')}${chip('chip-aria', 'aria-disabled="true"')}${chip('chip-off', 'disabled')}</ul>`)
    const chips = {}
    for (const id of ['chip', 'chip-aria', 'chip-off']) chips[id] = await look(id)
    expect('chip: a remove button that is unavailable is faint, and one that works is not', [chips.chip[0] !== faint, chips['chip-aria'], chips['chip-off']], [true, [faint, clear], [faint, clear]])
    await page.hover('#chip-aria'); await page.waitForTimeout(250)
    expect('chip: and the same under the pointer', await look('chip-aria'), chips['chip-aria'])
  }

  if (want('list')) {
    const options = (n) => Array.from({ length: n }, (_, i) => `<option value="Quince ${i + 1}">`).join('')
    const combobox = (n) => `<insufferable-combobox results="Results: {n}"><label>Variety <input id="v" list="variety"></label><datalist id="variety">${options(n)}</datalist></insufferable-combobox>`
    const boxes = () => page.evaluate(() => {
      const r = (e) => { const b = e?.getBoundingClientRect(); return b && [Math.round(b.top), Math.round(b.bottom)] }
      return { field: r(document.querySelector('#v')), list: r(document.querySelector('[role=listbox]')), active: r(document.querySelector('[role=option][aria-selected=true]')), window: innerHeight }
    })
    const inside = ({ field, list, active, window }) => list[0] >= 0 && list[1] <= window && active[0] >= list[0] && active[1] <= list[1] && (list[0] >= field[1] || list[1] <= field[0])
    for (const [width, height, before] of [[1280, 500, 'middle'], [1280, 500, 'low'], [1280, 500, 'high'], [320, 256, 'middle'], [1280, 900, 'middle'], [1280, 900, 'low']]) {
      await page.setViewportSize({ width, height })
      await blank(`${script('combobox')}<div style="block-size:900px"></div>${combobox(14)}<div style="block-size:900px"></div>`)
      await page.waitForFunction(() => document.querySelector('[role=combobox]'))
      await page.evaluate((where) => { const f = document.querySelector('#v'); const b = f.getBoundingClientRect(); const to = { low: innerHeight - 60, high: 30, middle: innerHeight / 2 - 17 }[where]; scrollBy(0, b.top - to); f.focus({ preventScroll: true }) }, before)
      await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowUp'); await page.waitForTimeout(120)
      const last = await boxes()
      expect(`list: ${width}x${height}, the field ${before}: the last option is in the window, and the list is clear of the field`, inside(last), true)
      see('  boxes', last)
      for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowUp')
      await page.waitForTimeout(80)
      expect('list: and so is the ninth', inside(await boxes()), true)
      if (height === 900) expect('list: with room, it is as tall as its token says and under the field', [last.list[1] - last.list[0], before === 'middle' ? last.list[0] > last.field[1] : last.list[1] < last.field[0]], [322, true])
    }
    // Few options: the list opens under the field as long as they fit there, though there is more room above.
    await page.setViewportSize({ width: 800, height: 700 })
    await blank(`${script('combobox')}<div style="block-size:900px"></div>${combobox(3)}<div style="block-size:900px"></div>`)
    await page.waitForFunction(() => document.querySelector('[role=combobox]'))
    await page.evaluate(() => { const f = document.querySelector('#v'); scrollBy(0, f.getBoundingClientRect().top - 480); f.focus({ preventScroll: true }) })
    await page.keyboard.press('ArrowDown'); await page.waitForTimeout(120)
    const few = await boxes()
    expect('list: three options that fit under the field open there', few.list[0] >= few.field[1] && few.list[1] <= 700, true)
    // The same in a dialog, at 400% zoom. Up alone opens the list and reaches the last at once, before the list has taken
    // its height, and WebKit then puts it back to its start: not every time, so it is tried more than once.
    await page.setViewportSize({ width: 320, height: 256 })
    let lost = 0
    for (const keys of [['ArrowDown', 'ArrowUp'], ...Array(6).fill(['ArrowUp'])]) {
      await blank(`${script('combobox')}<dialog id="d"><header><h2>Variety</h2></header>${combobox(14)}<footer><button type="button">Save</button></footer></dialog>`)
      await page.waitForFunction(() => document.querySelector('[role=combobox]'))
      await page.evaluate(() => { document.querySelector('#d').showModal(); document.querySelector('#v').focus() })
      for (const key of keys) await page.keyboard.press(key)
      await page.waitForTimeout(200)
      lost += !inside(await boxes())
    }
    expect('list: in a dialog at 320x256 the last option is in the window, seven times of seven', lost, 0)
    see('  boxes', await boxes())
    // The fonts land while the list is open, and its size does not change: WebKit put it back to its start.
    let land; const landed = new Promise((resolve) => { land = resolve })
    await page.route('**/*.woff2', async (route) => { await landed; await route.continue().catch(() => {}) })
    const drawn = blank(`${script('combobox')}<div id="late" style="block-size:60px"></div>${combobox(14)}`)
    await page.waitForFunction(() => document.querySelector('#late ~ insufferable-combobox [role=combobox]'))
    await page.focus('#v'); await page.keyboard.press('ArrowUp'); await page.waitForTimeout(300)
    const waiting = await page.evaluate(() => document.fonts.status)
    land(); await drawn; await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200)
    expect('list: the last option is still in the window when a font lands', [waiting, inside(await boxes())], ['loading', true])
    await page.unroute('**/*.woff2')
    // The page scrolls under an open list: the list gets shorter and the option stays in it. And nothing holds the page.
    await page.setViewportSize({ width: 1000, height: 700 })
    await blank(`${script('combobox')}<div style="block-size:900px"></div>${combobox(14)}<div style="block-size:1900px"></div>`)
    await page.waitForFunction(() => document.querySelector('[role=combobox]'))
    await page.evaluate(() => { const f = document.querySelector('#v'); scrollBy(0, f.getBoundingClientRect().top - 330); f.focus({ preventScroll: true }) })
    await page.keyboard.press('ArrowUp'); await page.waitForTimeout(200)
    const tall = await boxes()
    await page.setViewportSize({ width: 1000, height: 420 }); await page.waitForTimeout(300)
    const short = await boxes()
    see('  before and after the window is made lower', [tall, short])
    expect('list: a lower window makes it shorter and the option reached stays in it', [short.list[1] - short.list[0] < tall.list[1] - tall.list[0], inside(short)], [true, true])
    const from = await page.evaluate(() => scrollY)
    await page.evaluate(() => scrollBy(0, 1200)); await page.waitForTimeout(300)
    expect('list: and the page can be scrolled away from it', await page.evaluate(() => Math.round(scrollY)), Math.round(from + 1200))
  }

  if (want('pane')) {
    await page.setViewportSize({ width: 1280, height: 800 })
    await blank(`${script('shell', 'combobox')}<style>body{margin:0}insufferable-shell{block-size:100vh}</style><insufferable-shell><main class="pane">${'<p>row</p>'.repeat(60)}
      <insufferable-combobox results="{n}"><input list="k" aria-label="Fruit"><datalist id="k"><option value="pear"></datalist></insufferable-combobox></main></insufferable-shell>`)
    await page.waitForFunction(() => document.querySelector('[role=combobox]'))
    expect('pane: a combobox far down a pane leaves the page as tall as the window', await page.evaluate(() => document.documentElement.scrollHeight), 800)
    await page.setViewportSize({ width: 320, height: 700 })
    const cell = (i) => `<td>${i === 6 ? '<insufferable-combobox results="{n}"><input list="k" aria-label="Fruit"><datalist id="k"><option value="pear"></datalist></insufferable-combobox>' : 'a value of some length'}</td>`
    await blank(`${script('table', 'combobox')}<insufferable-table><table><tbody><tr>${[1, 2, 3, 4, 5, 6].map(cell).join('')}</tr></tbody></table></insufferable-table>`)
    await page.waitForFunction(() => document.querySelector('[role=combobox]'))
    expect('pane: and in a table that scrolls sideways, as wide', await page.evaluate(() => document.documentElement.scrollWidth), 320)
    // Inside what is moved or filtered, which is a box for whatever is fixed within it.
    await page.setViewportSize({ width: 900, height: 700 })
    const deep = (style) => `${script('combobox')}<div style="${style}"><div style="block-size:200px;overflow:auto">${'<p>row</p>'.repeat(60)}<insufferable-combobox results="{n}"><input list="k" aria-label="Fruit"><datalist id="k"><option value="pear"></datalist></insufferable-combobox></div></div>`
    for (const style of ['transform:translateZ(0)', 'filter:blur(0)', 'will-change:transform']) {
      await blank(deep(style)); await page.waitForFunction(() => document.querySelector('[role=combobox]'))
      expect(`pane: and the page is as tall as the window under ${style}`, await page.evaluate(() => document.documentElement.scrollHeight), 700)
    }
    if (engine === 'chromium') {
      await blank(deep('')); await page.waitForFunction(() => document.querySelector('[role=combobox]'))
      expect('pane: and it prints on one sheet', (await page.pdf()).toString('latin1').match(/\/Type\s*\/Page\b/g)?.length, 1)
    }
    // A combobox that passes under what is sticky stays under it: the kit's table header, and a bar of the app's own.
    await page.setViewportSize({ width: 900, height: 700 })
    const fruit = '<insufferable-combobox results="{n}"><input list="k" aria-label="Fruit"><datalist id="k"><option value="pear"></datalist></insufferable-combobox>'
    await blank(`${script('table', 'combobox')}<insufferable-table id="t" style="block-size:150px"><table><thead><tr><th scope="col">Fruit</th></tr></thead><tbody>${`<tr><td>${fruit}</td></tr>`.repeat(12)}</tbody></table></insufferable-table>
      <div id="b" style="block-size:150px;overflow:auto"><p id="bar" style="position:sticky;inset-block-start:0;margin:0;background:Canvas;block-size:40px">A bar</p>${fruit.repeat(12)}</div>`)
    await page.waitForFunction(() => document.querySelectorAll('[role=combobox]').length === 24)
    const under = await page.evaluate(() => {
      const hit = (box, top) => { const seen = new Set(); for (let y = 0; y < 90; y += 5) { box.scrollTop = y + 40; const r = top.getBoundingClientRect(); const e = document.elementFromPoint(r.left + 40, r.top + r.height / 2); seen.add(top.contains(e) ? 'the header' : e?.localName) } return [...seen].join() }
      return [hit(document.querySelector('#t'), document.querySelector('#t th')), hit(document.querySelector('#b'), document.querySelector('#bar'))]
    })
    expect('pane: a combobox passes under a sticky header, and under a bar of the app\'s', under, ['the header', 'the header'])
  }

  if (want('rows')) {
    await page.setViewportSize({ width: 1000, height: 900 })
    const reset = `<button type="button" class="plain" aria-label="Reset">${icon}</button>`
    const values = { input: '<input id="input" value="1">', range: '<input id="range" type="range">', select: '<select id="select"><option>one</select>', textarea: '<textarea id="textarea"></textarea>', output: '<output id="output">1</output>', meter: '<meter id="meter" value="0.4">40%</meter>', progress: '<progress id="progress" value="0.4"></progress>', combobox: '<insufferable-combobox id="combobox"><input list="l" aria-label="Fruit"><datalist id="l"><option value="pear"></datalist></insufferable-combobox>' }
    await blank(`${script('combobox', 'icon')}<fieldset class="properties" style="inline-size:322px"><legend>Type</legend>
      <div class="property"><label for="u">size</label><input id="u" value="11"><select id="unit" aria-label="Unit"><option>pt</select>${reset}</div>
      ${Object.values(values).map((v) => `<div class="property"><label>name</label>${v}${reset}</div>`).join('')}
      <div class="property"><label>name</label>${values.textarea.replace('id="textarea"', 'id="with-unit"')}<select aria-label="Unit"><option>pt</select>${reset}</div></fieldset>`)
    const width = (id) => page.evaluate((s) => Math.round(document.querySelector(s).getBoundingClientRect().width), `#${id}`)
    const full = await width('input')
    see('rows: a value with no unit, and one with', [full, await width('u')])
    for (const id of Object.keys(values)) expect(`rows: ${id} takes the unit's room`, await width(id), full)
    expect('rows: and so does the field in the combobox', await width('combobox input'), full)
    expect('rows: a value with a unit does not', [full > await width('u'), await width('with-unit')], [true, await width('u')])
    expect('rows: nothing reaches past the box', await page.evaluate(() => { const f = document.querySelector('fieldset'); return f.scrollWidth <= f.clientWidth }), true)
    await page.evaluate(() => { document.querySelector('fieldset').style.inlineSize = '700px' })
    expect('rows: in a wide box the combobox\'s field is as wide as the others too', await width('combobox input'), await width('input'))
  }

  if (want('shadow')) {
    // The guide's sample as it is printed, but for the path.
    const guide = readFileSync(new URL('../../../guide.md', import.meta.url), 'utf8')
    const sample = guide.match(/```js\n([^`]*adoptedStyleSheets[^`]*)```/)[1].replace(/'\.\/node_modules\/insufferable\//g, "'/")
    await blank('<div id="host"></div>', { css: false })
    // The fonts are asked for beside the stylesheet, and not beside the page.
    const lost = []
    const answer = (response) => { if (response.status() >= 400 && /woff2/.test(response.url())) lost.push(new URL(response.url()).pathname) }
    page.on('response', answer)
    const adopted = await page.evaluate(async (code) => {
      const root = document.querySelector('#host').attachShadow({ mode: 'open' })
      root.innerHTML = '<button type="button">Save</button><insufferable-icon name="check">\u{ea5e}</insufferable-icon>'
      await new (Object.getPrototypeOf(async () => {}).constructor)('root', code)(root)
      return [root.adoptedStyleSheets.length, Math.round(root.querySelector('button').getBoundingClientRect().height)]
    }, sample).catch((error) => error.message.split('\n')[0])
    expect('shadow: the guide\'s sample draws a button in a shadow root', adopted, [1, 34])
    await page.waitForTimeout(500)
    expect('shadow: and asks for no font at a wrong address', lost.splice(0), [])
    const errors = []
    const hear = (error) => errors.push(error.message)
    page.on('pageerror', hear)
    for (const name of ['shadow', 'studio']) {
      await page.goto(`${base}/dev/${name}.html`); await page.waitForTimeout(600)
      expect(`shadow: dev/${name}.html is drawn, with no error`, [await page.evaluate(() => [...document.querySelectorAll('*')].some((e) => e.shadowRoot?.adoptedStyleSheets.length > 0)), errors.splice(0)], [true, []])
    }
    page.off('pageerror', hear)
    expect('shadow: nor do the two pages', lost.splice(0), [])
    page.off('response', answer)
  }
}, { viewport: { width: 1000, height: 700 } })
