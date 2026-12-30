// The three diffs for table.ts, each alone and all together, on the cases of the plan. `none` is the kit as shipped, from the same source.
// Header's box: o clear, - mixed, x ticked. Run: node specs/006-next-key/probes/element-records-table.mjs
// Once a diff is in the kit and built, name it, and the built module is judged as it stands: node …/element-records-table.mjs membership sorting grid
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'
import { served } from './element-records-table-diffs.mjs'

const built = process.argv.slice(2)
const sets = built.length ? { built } : { none: [], membership: ['membership'], sorting: ['sorting'], grid: ['grid'], all: ['membership', 'sorting', 'grid'] }
const box = (id, more = '') => `<input type="checkbox" id="${id}" aria-label="${id}" ${more}>`
const row = (n, more = '') => `<tr ${more}><td>${box(`ch${n}`)}</td><th scope="row">${n}</th><td><data value="${n}">${n}</data></td><td><label>${box(`pd${n}`)} Reserved</label></td></tr>`
const table = (rows, attr = '') => `<insufferable-table id="t" ${attr}><table aria-label="Quinces"><thead><tr><th>${box('all')}</th><th aria-sort="none"><button id="by">Order</button></th><th>Kg</th><th>${box('every')}</th></tr></thead>${rows}</table></insufferable-table>`
const bodies = `<tbody>${row(1)}${row(2)}</tbody><tbody>${row(3)}${row(4, 'hidden')}</tbody>`
const nested = `<insufferable-table id="outer"><table><thead><tr><th>${box('outerAll')}</th><th aria-sort="ascending"><button id="outerBy">Tree</button></th><th>Lots</th></tr></thead><tbody><tr><td>${box('o1')}</td><td>1</td><td>
  <insufferable-table id="inner"><table><thead><tr><th>${box('innerAll')}</th><th aria-sort="none"><button id="innerBy">Lot</button></th></tr></thead><tbody><tr><td>${box('i2')}</td><td>2</td></tr><tr><td>${box('i1')}</td><td>1</td></tr></tbody></table></insufferable-table>
</td></tr></tbody></table></insufferable-table>`
const orders = [1, 2, 3].map((n) => `<tr><td>${box(`b${n}`)}</td><td><a href="#${n}" id="a${n}">Order ${n}</a></td></tr>`).join('')
const worked = `<button id="before">before</button><insufferable-table grid><table aria-label="Orders"><thead><tr><th>${box('all')}</th><th>Order</th></tr></thead><tbody>${orders}</tbody></table></insufferable-table><button id="after">after</button>`

await probe('table: three diffs', async ({ page, base, blank, engine, see, expect }) => {
  let errors = 0
  page.on('pageerror', () => errors++)
  await page.route('**/dist/components/table.js*', (route) => route.fulfill({ contentType: 'text/javascript', body: built.length ? readFileSync(new URL('../../../dist/components/table.js', import.meta.url), 'utf8') : served(...sets[new URL(route.request().url()).searchParams.get('m')]) }))
  const settle = () => page.waitForTimeout(60)
  const script = async (which) => { await page.addScriptTag({ url: `/dist/components/table.js?m=${which}`, type: 'module' }); await page.waitForFunction(() => customElements.get('insufferable-table')); await settle() }
  const open = async (which, html) => { await page.setViewportSize({ width: 900, height: 700 }); await page.goto('about:blank'); await blank(html); await script(which) }
  const head = (id = 'all') => page.$eval(`#${id}`, (b) => b.indeterminate ? '-' : b.checked ? 'x' : 'o')
  const ticks = () => page.$$eval('tbody input:checked', (all) => all.map((b) => b.id).join(' '))
  const press = async (id) => { await page.locator(`#${id}`).click(); await settle() }
  const focus = () => page.evaluate(() => document.activeElement === document.body ? 'page' : document.activeElement.id || document.activeElement.localName)
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'

  for (const which of Object.keys(sets)) {
    const has = (name) => sets[which].includes(name)
    console.log(` -- ${which}`)

    for (const attr of ['', 'grid']) {
      await open(which, table(bodies, attr))
      await press('pd1')
      expect(`${attr || 'plain'}: Reserved alone: header, rows tinted`, [await head(), await page.$$eval('tbody tr', (rows) => rows.filter((r) => getComputedStyle(r).backgroundColor !== 'rgba(0, 0, 0, 0)').length)], [has('membership') ? 'o' : '-', 0])
      await press('all')
      expect('  Select all takes', await ticks(), has('membership') ? 'ch1 pd1 ch2 ch3' : 'ch1 pd1 ch2 pd2 ch3 pd3 ch4 pd4')
      await press('ch1')
      expect('  one taken back: header', await head(), '-')
      const was = await ticks()
      await press('every')
      expect('  a second box in the header changes nothing', (await ticks()) === was, has('membership'))
      if (has('membership')) {
        await press('by'); await press('by')
        expect('  sorted down: rows, header', [await page.$$eval('tbody th', (all) => all.map((th) => th.textContent).join('')), await head()], ['2143', '-'])
        await page.evaluate(() => { for (const r of document.querySelectorAll('tbody tr')) r.hidden = true }); await settle()
        await press('all')
        expect('  no row shows, header pressed: header, and nothing new is ticked', [await head(), await ticks()], ['o', 'ch2 pd1 ch3'])
      }
    }

    // Two rows, one ticked in the markup: a Reset clears the header's own box, so only a recount shows that one is still ticked.
    const resettable = `<form>${table(`<tbody>${row(1).replace('id="ch1"', 'id="ch1" checked')}${row(2)}</tbody>`)}<button type="reset" id="reset">Reset</button></form>`
    await open(which, resettable)
    if (has('membership')) { await press('ch2'); await press('reset'); expect('after Reset: header', await head(), '-') }
    else { await press('all'); await press('reset'); await press('ch1'); see('shipped, Reset then one tick: header', await head()) }

    if (has('membership')) {
      await blank('<div id="host"></div>'); await page.evaluate((html) => { document.getElementById('host').attachShadow({ mode: 'open' }).innerHTML = html }, resettable); await script(which)
      await press('ch2'); await press('reset')
      expect('  in a shadow root', await head(), '-')

      await open(which, table(`<tbody>${row(1)}</tbody><tbody hidden>${row(2)}</tbody>`)); await press('all')
      expect("a hidden body's boxes are not taken", await ticks(), 'ch1')
      await open(which, table(`<tbody>${row(1)}${row(2)}</tbody>`).replace(box('all'), '')); await press('every')
      expect('a header box in another column, none in the first cell, takes nothing', await ticks(), '')
      await open(which, table(`<tbody>${row(1).replace('</td>', `<table><tbody><tr><td>${box('own')}</td></tr></tbody></table></td>`)}</tbody>`)); await press('all')
      expect("a small table's box inside the first cell is left alone", await ticks(), 'ch1')
    }

    await page.goto(`${base}/dev/count.html`); await blank(`${table(`<tbody>${row(1)}${row(2)}</tbody>`)}<script type="module" src="/dist/components/table.js?m=${which}"></script>`); await settle(); await settle()
    await press('ch1'); await page.goto(`${base}/dev/count.html`); await page.goBack(); await page.waitForTimeout(250)
    const back = [await ticks(), await head()]
    if (has('membership')) expect('after Back: the header agrees with the ticks', back[1], back[0] ? '-' : 'o'); else see('after Back: ticks, header', back)

    await open(which, nested)
    await press('innerAll')
    expect('nested element: its Select all leaves the outer row', (await ticks()).replace('innerAll ', ''), has('membership') ? 'i2 i1' : 'o1 i2 i1')
    expect('  its sort button still points at it', await page.getAttribute('#innerBy', 'commandfor'), has('sorting') ? 'inner' : 'outer')
    await press('innerBy')
    expect('  and leaves the outer order marked', await page.$eval('#outer th[aria-sort]', (th) => th.ariaSort), has('sorting') ? 'ascending' : 'none')

    await open(which, `<form onsubmit="event.preventDefault(); this.dataset.sent = event.submitter?.id ?? 'none'">${table(`<tbody>${row(2)}${row(1)}</tbody>`)}<input id="note"><button id="save">Save</button></form>`)
    await page.focus('#note'); await page.keyboard.press('Enter')
    expect('in a form: Enter in a field saves', await page.$eval('form', (f) => f.dataset.sent ?? ''), has('sorting') || engine !== 'firefox' ? 'save' : '')
    await press('by')
    expect('  a heading sorts', await page.$$eval('tbody th', (all) => all.map((th) => th.textContent).join('')), has('sorting') ? '12' : '21')
    // An unavailable heading still sends --sort, and the element's own default refuses it.
    if (has('sorting')) {
      await open(which, table(`<tbody>${row(2)}${row(1)}</tbody>`).replace('id="by"', 'id="by" aria-disabled="true"'))
      await page.evaluate(() => { window.sent = []; addEventListener('command', (e) => sent.push(e.command), true) })
      await page.focus('#by'); await page.keyboard.press('Enter'); await settle()
      expect('  an unavailable heading: sent, order, rows', await page.evaluate(() => [sent.join(), document.querySelector('th[aria-sort]').ariaSort, [...document.querySelectorAll('tbody th')].map((th) => th.textContent).join('')]), ['--sort', 'none', '21'])
    }

    await page.setViewportSize({ width: 900, height: 700 }); await blank(worked); await page.focus('#a2'); await script(which); await page.keyboard.press('ArrowDown'); await settle()
    expect('grid, script late, she is on order 2: Down', await focus(), has('grid') ? 'a3' : 'a2')

    const media = '<style>@media (width < 600px) { tr > :nth-child(1) { display: none } }</style>'
    errors = 0
    await open(which, media + worked); await page.setViewportSize({ width: 390, height: 700 }); await page.waitForTimeout(200)
    await page.focus('#before'); await page.keyboard.press(tab); await settle()
    expect('  the column of the stop hidden by the window: Tab enters', (await focus()) !== 'after', has('grid'))
    await open(which, media + worked); await page.focus('#b2'); await page.setViewportSize({ width: 390, height: 700 }); await page.waitForTimeout(200)
    const on = await focus(); await page.keyboard.press(tab); await settle()
    if (has('grid')) expect('  she was on the hidden cell: focus, then Tab', [on, await focus()], engine === 'chromium' && on === 'page' ? ['page', 'a2'] : ['a2', 'after'])
    else see('  she was on the hidden cell: focus, then Tab', [on, await focus()])
    await open(which, media.replace('child(1)', 'child(2)') + worked); await page.focus('#a2'); await page.setViewportSize({ width: 390, height: 700 }); await page.waitForTimeout(200)
    const last = await focus(); await page.keyboard.press(tab); await settle()
    if (has('grid')) expect('  the same, in the last column', [last, await focus()], engine === 'chromium' && last === 'page' ? ['page', 'after'] : ['b2', 'after'])
    if (has('grid')) {
      const links = media.replace('child(1)', 'child(2)')
      const width = async (inline) => { await page.setViewportSize({ width: inline, height: 700 }); await page.waitForTimeout(200) }
      // The arrows reach a plain cell of the column that was hidden, and its links are no Tab stops.
      const back = async (what) => {
        await page.focus('#a1'); await page.keyboard.press('ArrowUp'); const up = await focus()
        await page.keyboard.press('ArrowDown'); await page.keyboard.press(tab); await settle()
        expect(`  ${what}: Up from order 1, then Down and Tab`, [up, await focus()], ['th', 'after'])
      }
      await open(which, links + worked); await page.focus('#a2'); await width(390); await width(900)
      await back('a column hidden by a query and shown again')
      await width(390); await page.goto('about:blank'); await blank(links + worked); await script(which); await width(900)
      await back('a column hidden as the page loads, then shown')
      await open(which, media.replace('tr > :nth-child(1)', 'table') + worked); await width(390); await width(900)
      await page.focus('#before'); await page.keyboard.press(tab); await settle(); const into = await focus()
      await page.keyboard.press(tab); await settle()
      expect('  the whole table hidden by a query and shown again: Tab enters, Tab leaves', [into !== 'after', await focus()], [true, 'after'])
      // A button that waits: disabled, the focus is its cell's; enabled again, the button's.
      for (const what of ['disabled', 'hidden']) {
        await open(which, worked.replace('<a href="#2" id="a2">Order 2</a>', '<button id="a2">Order 2</button>')); await page.focus('#a2')
        const put = async (on) => { await page.evaluate(([what, on]) => { document.getElementById('a2')[what] = on }, [what, on]); await settle(); return focus() }
        const seen = [await put(true), await put(false)]
        await page.keyboard.press('ArrowDown')
        expect(`  the focused button ${what} and back, then Down`, [...seen, await focus()], ['td', 'a2', 'a3'])
      }
      // In a small box the focused cell is whole in view, and clear of the header.
      const wide = [...Array(20).keys()].map((n) => `<tr>${'<td style="min-inline-size: 90px">Vranja</td>'.repeat(6)}</tr>`).join('')
      await open(which, `<style>insufferable-table { display: block; inline-size: 200px; block-size: 250px; overflow: auto }</style><insufferable-table grid><table aria-label="Quinces"><thead><tr>${'<th>Kind</th>'.repeat(6)}</tr></thead><tbody>${wide}</tbody></table></insufferable-table>`)
      // Not by Tab: in Firefox a box that scrolls is a stop of its own.
      await page.focus('[tabindex="0"]')
      const cut = []
      for (const key of ['PageDown', 'PageDown', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowDown', 'PageUp', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft']) {
        await page.keyboard.press(key)
        cut.push(await page.evaluate(() => {
          const cell = document.activeElement.getBoundingClientRect(), box = document.querySelector('insufferable-table'), at = box.getBoundingClientRect()
          const head = document.activeElement.closest('thead') ? at.top : document.querySelector('thead th').getBoundingClientRect().bottom
          return Math.round(Math.max(0, head - cell.top, cell.bottom - at.top - box.clientTop - box.clientHeight, at.left + box.clientLeft - cell.left, cell.right - at.left - box.clientLeft - box.clientWidth))
        }))
      }
      expect('  in a small box: px cut off the focused cell, at most', Math.max(...cut) <= 1 ? 0 : cut, 0)
    }
    // In a box of one size the element is not told, unless the cells say hidden.
    const fixed = `<style>insufferable-table { display: block; inline-size: 300px; block-size: 200px }</style>${worked}`
    await open(which, media + fixed); await page.setViewportSize({ width: 390, height: 700 }); await page.waitForTimeout(200)
    await page.focus('#before'); await page.keyboard.press(tab); await settle()
    expect('  in a box of one size, a query hides the column: Tab passes by', await focus(), 'after')
    await open(which, fixed); await page.evaluate(() => { for (const cell of document.querySelectorAll('tr > :first-child')) cell.hidden = true }); await page.waitForTimeout(100)
    await page.focus('#before'); await page.keyboard.press(tab); await settle()
    expect('  the same with hidden on the cells: Tab enters', (await focus()) !== 'after', true)
    expect('  page errors', errors, 0)
    await open(which, `<div id="panel">${worked}</div>`); await page.focus('#a2')
    await page.evaluate(() => { document.getElementById('panel').hidden = true }); await page.waitForTimeout(100); await page.evaluate(() => { document.getElementById('panel').hidden = false }); await page.waitForTimeout(100)
    expect('  the whole table hidden and shown: the stop', await page.$eval('table [tabindex="0"]', (e) => e.id), 'a2')

    await blank('<div id="host"></div><input id="find">'); await page.evaluate((html) => { document.getElementById('host').attachShadow({ mode: 'open' }).innerHTML = html }, worked); await script(which)
    const shadow = async (elsewhere) => { await page.evaluate((elsewhere) => { const root = document.getElementById('host').shadowRoot; const link = root.querySelector('tbody tr a'); link.focus(); if (elsewhere) document.getElementById('find').focus(); link.closest('tr').remove() }, elsewhere); await settle(); return page.evaluate(() => document.activeElement.id) }
    expect('  in a shadow root, a row removed under her: focus comes back', await shadow(false), 'host')
    expect('  and removed as the app moves her to the search: stays there', await shadow(true), has('grid') ? 'find' : 'host')
  }
})
