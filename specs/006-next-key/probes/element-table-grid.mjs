// The two faults: a script that arrives while she is inside, and a column hidden under the tab stop.
import { probe } from './browser.mjs'
import { serve, script, ready, keys, tabKey, state } from './element-table-grid-lib.mjs'

const row = (n) => `<tr><td><input type="checkbox" aria-label="box${n}"></td><th scope="row"><a href="#${n}">Order ${n}</a></th><td><input aria-label="note${n}" value="ab"></td><td><button aria-label="done${n}">Done</button><button aria-label="print${n}">Print</button></td></tr>`
const table = (attr = ' grid') => `<insufferable-table${attr}><table><caption>Orders</caption><thead><tr><th><input type="checkbox" aria-label="all"></th><th aria-sort="none"><button>Order</button></th><th>Note</th><th>Actions</th></tr></thead><tbody>${row(1)}${row(2)}</tbody><tbody>${row(3)}${row(4)}</tbody></table></insufferable-table>`
const page1 = (attr) => `<button id="before">before</button>${table(attr)}<button id="after">after</button><div id="elsewhere"></div>`

await probe('late script, and the other ways she is there first', async ({ page, blank, engine, expect, see }) => {
  const tab = tabKey(engine)
  const inRoot = (selector) => page.locator(selector).focus()
  const cases = [['a text field', '[aria-label=note1]'], ['one of two buttons', '[aria-label=print1]'], ['the sort button', 'th[aria-sort] button'], ['a link in the second tbody', 'a[href="#3"]']]
  for (const names of [[], ['take']]) {
    await serve(page, ...names)
    for (const how of ['light', 'shadow', 'grid later']) {
      for (const [what, selector] of cases) {
        await blank(how === 'shadow' ? `<div id="host"><template shadowrootmode="open">${page1()}</template></div>` : page1(how === 'grid later' ? '' : ' grid'))
        if (how === 'grid later') { await script(page); await ready(page) }
        await inRoot(selector)
        const was = (await state(page)).focus
        if (how === 'grid later') await page.evaluate(() => document.querySelector('insufferable-table').setAttribute('grid', ''))
        else await script(page)
        await ready(page)
        const came = await state(page)
        await page.evaluate(() => addEventListener('keydown', (e) => setTimeout(() => { window.taken = e.defaultPrevented }), true))
        await keys(page, 'ArrowDown'); const down = await state(page), taken = await page.evaluate(() => window.taken)
        await inRoot(selector); await keys(page, tab); const next = (await state(page)).focus
        see(`${names[0] ?? 'as is'}, ${how}, ${what}`, `stop ${came.stop || 'none'}; Down -> ${down.focus}${taken ? ' (grid)' : ''}; Tab -> ${next}`)
        expect('  focus not moved by arrival', came.focus, was)
        if (selector.includes('note')) expect('  the field keeps Down', [down.focus, taken], ['note1', false])
        const [stop, then] = !names.length ? ['all', was]
          : selector.includes('note') ? ['td:', was] : selector.includes('print') ? ['td:DonePrint', was]
          : selector.includes('th[') ? [was, 'a:Order 1'] : [was, 'a:Order 4']
        expect('  the stop, and where Down goes', [came.stop, down.focus], [stop, then])
      }
    }
    await blank(page1()); await page.focus('#before'); await script(page); await ready(page)
    expect(`${names[0] ?? 'as is'}: focus elsewhere stays, stop on the first cell`, await state(page), { focus: 'before', stop: 'all' })
  }
})

await probe('the element moved while she is in it, then her row removed', async ({ page, blank, expect, see }) => {
  for (const names of [[], ['take']]) {
    await serve(page, ...names)
    for (const move of ['append', 'moveBefore']) {
      await blank(page1()); await script(page); await ready(page)
      if (!await page.evaluate((m) => m in Element.prototype, move)) { see(`${move}`, 'not in this engine'); continue }
      await page.focus('[aria-label=box2]')
      await page.evaluate((m) => document.querySelector('#elsewhere')[m](document.querySelector('insufferable-table'), null), move); await page.waitForTimeout(80)
      const moved = await state(page)
      await page.evaluate(() => document.querySelector('[aria-label=box2]').closest('tr').remove()); await page.waitForTimeout(80)
      const gone = await state(page)
      see(`${names[0] ?? 'as is'}, ${move}`, `moved: focus ${moved.focus}, stop ${moved.stop}; row gone: ${gone.focus}`)
      if (move === 'moveBefore') expect('  focus brought back after the row goes', gone.focus, names.length ? 'box3' : 'body')
    }
  }
})

await probe('the focus is elsewhere in the same moment her row goes: does the grid take it?', async ({ page, blank, expect, see }) => {
  for (const [names, shadow] of [[[], false], [[], true], [['fell'], true], [['take', 'fell'], false]]) {
    await serve(page, ...names)
    const html = shadow ? `<div id="host"><template shadowrootmode="open">${page1()}</template></div><input id="search">` : `${page1()}<input id="search">`
    await blank(html); await script(page); await ready(page)
    await page.locator('[aria-label=box2]').focus()
    await page.evaluate(() => { const root = document.querySelector('#host')?.shadowRoot ?? document; document.querySelector('#search').focus(); root.querySelector('[aria-label=box2]').closest('tr').remove() })
    await page.waitForTimeout(80)
    expect(`${names.join('+') || 'as is'}, ${shadow ? 'shadow root' : 'light'}: app focuses a search field and removes the row`, (await state(page)).focus, shadow && !names.length ? 'box3' : 'search')
    // Still brought back when it really fell, in the same setting.
    await page.locator('[aria-label=box3]').focus()
    await page.evaluate(() => (document.querySelector('#host')?.shadowRoot ?? document).querySelector('[aria-label=box3]').closest('tr').remove()); await page.waitForTimeout(80)
    expect('  and a focus that fell is still brought back', (await state(page)).focus, 'box4')
  }
  await serve(page)
  // Real pointer, on empty ground, with the app removing the row at each moment of the click.
  for (const [when, code] of [['mousedown', "addEventListener('mousedown', gone)"], ['focusout of the row', "row.addEventListener('focusout', gone)"], ['mouseup', "addEventListener('mouseup', gone)"], ['click', "addEventListener('click', gone)"], ['blur() by the app, then remove', "addEventListener('click', () => {}); setTimeout(() => { document.activeElement.blur(); gone() })"]]) {
    await blank(`${page1()}<div style="height:200px" id="ground"></div>`); await script(page); await ready(page)
    await page.focus('[aria-label=box2]')
    await page.evaluate((code) => { const row = document.querySelector('[aria-label=box2]').closest('tr'); new Function('row', 'gone', code)(row, () => row.isConnected && row.remove()) }, code)
    if (!when.startsWith('blur')) await page.locator('#ground').click()
    await page.waitForTimeout(150)
    see(`removed on ${when}`, (await state(page)).focus)
  }
})

