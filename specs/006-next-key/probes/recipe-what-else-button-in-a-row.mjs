// One button in each row, more behind it: a menu for each row, or one menu for the table.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const rows = [['champion', 'Champion'], ['vranja', 'Vranja'], ['leskovac', 'Leskovac']]
const items = `<button commandfor="fruit" command="--reserve">Reserve</button><button commandfor="fruit" command="--copy">Copy</button><button commandfor="fruit" command="--print">Print</button><button commandfor="fruit" command="--remove">Remove</button>`
const opener = (id, name, menu, label = `aria-label="More for ${name}"`) => `<button id="b-${id}" commandfor="${menu}" command="toggle-popover" ${label}>More</button>`
const own = ([id]) => `<insufferable-menu id="m-${id}" popover>${items}</insufferable-menu>`
const row = (shared, label) => ([id, name]) => `<tr id="r-${id}"><th scope="row" id="h-${id}">${name}</th><td>${opener(id, name, shared ? 'm' : `m-${id}`, label)}${shared ? '' : own([id])}</td></tr>`
// Candidate one reads the record from the row the item is in. Candidate two remembers it at the press that opens.
const app = {
  own: `fruit.addEventListener('command', (e) => { window.acted = e.source.closest('tr').id })`,
  shared: `let record
    m.addEventListener('toggle', (e) => { if (e.newState === 'open') record = e.source.closest('tr') })
    fruit.addEventListener('command', (e) => { if (e.command !== '--sort') window.acted = record.id })`,
  // For an engine with no \`source\` on \`toggle\`: remember the row at the press.
  fallback: `let record
    for (const type of ['click', 'keydown']) fruit.addEventListener(type, (e) => { const b = e.target.closest('[commandfor="m"]'); if (b) record = b.closest('tr') }, true)
    fruit.addEventListener('command', (e) => { if (e.command !== '--sort') window.acted = record.id })`,
}
const html = (kind, { grid = false, menu = true, label, extra = '', before = '' } = {}) => `<main style="padding:20px">${before}<insufferable-table id="fruit" ${grid ? 'grid' : ''}><table aria-label="Fruit"><thead><tr><th>Variety</th><th>Actions</th></tr></thead><tbody>${rows.map(row(kind !== 'own', label)).join('')}</tbody></table></insufferable-table>${kind !== 'own' ? `<insufferable-menu id="m" popover>${items}</insufferable-menu>` : ''}${extra}<button id="after">After</button></main>
  <script type="module">${app[kind]}</script><script type="module" src="/dist/components/table.js"></script>${menu ? '<script type="module" src="/dist/components/menu.js"></script>' : ''}`

const menuId = (kind, id) => kind !== 'own' ? 'm' : `m-${id}`
const focused = (page) => page.evaluate(() => { const a = document.activeElement; return a.id || (a.getAttribute('command')?.startsWith('--') ? `item ${a.textContent} in ${a.parentElement.id}` : a.localName === 'td' || a.localName === 'th' ? `cell of ${a.parentElement.id || 'head'}` : a.localName) })
const openMenus = (page) => page.$$eval('[popover]', (all) => all.filter((m) => m.matches(':popover-open')).map((m) => m.id))
const wait = (page) => page.waitForTimeout(150)

/** The engine's own tree (Playwright's page.accessibility, where it exists), else its computed snapshot. */
const nodes = async (page) => {
  if (!page.accessibility) return null
  const out = []
  const walk = (n) => { if (!n) return; out.push(n); n.children?.forEach(walk) }
  walk(await page.accessibility.snapshot({ interestingOnly: false }))
  return out
}
const cdpNames = async (page, engine) => {
  if (engine !== 'chromium') return null
  const session = await page.context().newCDPSession(page)
  const { nodes } = await session.send('Accessibility.getFullAXTree')
  await session.detach()
  return nodes.filter((n) => !n.ignored).map((n) => ({ role: n.role?.value, name: n.name?.value, expanded: n.properties?.find((p) => p.name === 'expanded')?.value.value }))
}

/** What the open menu is called, where it sits against a button, which buttons say they are expanded. */
async function state(page, engine, menu, button) {
  const named = await page.evaluate(([m]) => { const el = document.getElementById(m); const by = el.getAttribute('aria-labelledby'); return by ? `labelledby ${by} -> ${document.getElementById(by).getAttribute('aria-label') ?? document.getElementById(by).textContent}` : 'none' }, [menu])
  const at = await page.evaluate(([m, b]) => { const M = document.getElementById(m).getBoundingClientRect(); const B = document.getElementById(b).getBoundingClientRect(); return { below: Math.round(M.top - B.bottom), aside: Math.round(M.left - B.left) } }, [menu, button])
  const snap = (await page.locator(`#${menu}`).ariaSnapshot()).split('\n')[0]
  const tree = await cdpNames(page, engine)
  return { named, snapshot: snap, ...(tree ? { chromiumTree: tree.filter((n) => n.role === 'menu').map((n) => n.name), expanded: tree.filter((n) => n.role === 'button' && n.expanded).map((n) => n.name) } : {}), at }
}

await probe('a button in a row', async ({ page, blank, engine, see, expect, ax }) => {
  const load = async (kind, opts) => { await blank(html(kind, opts)); await page.waitForTimeout(100) }
  const openBy = async (how, id) => {
    if (how === 'click') await page.click(`#b-${id}`)
    else { await page.focus(`#b-${id}`); await page.keyboard.press(how) }
    await wait(page)
  }
  const choose = async (name, menu) => { await page.locator(`#${menu}`).getByRole('menuitem', { name }).click(); await wait(page) }

  for (const kind of ['own', 'shared']) {
    console.log(`\n  == ${kind}: open from the second row`)
    const menu = menuId(kind, 'vranja')
    for (const how of ['click', 'Enter', 'ArrowDown']) {
      await load(kind); await openBy(how, 'vranja')
      expect(`${how}: open`, await openMenus(page), [menu])
      const seen = await state(page, engine, menu, 'b-vranja')
      see(`${how}: menu`, seen)
      expect(`${how}: named after the row it was opened from`, seen.snapshot.includes('More for Vranja'), kind === 'own')
      if (seen.expanded) expect(`${how}: buttons reported as expanded`, seen.expanded.length, kind === 'own' ? 1 : 3)
      see(`${how}: focus`, await focused(page))
      await choose('Copy', menu)
      expect(`${how}: record acted on`, await page.evaluate(() => window.acted), 'r-vranja')
      see(`${how}: focus after choosing by pointer`, await focused(page))
    }
    for (const how of ['click', 'Enter']) {
      for (const leave of ['Escape', 'Tab', 'Enter']) {
        await load(kind); await openBy(how, 'vranja'); await page.keyboard.press(leave); await wait(page)
        see(`opened by ${how}, then ${leave}: focus, open`, [await focused(page), await openMenus(page)])
      }
    }

    console.log(`\n  == ${kind}: another button while a menu is open`)
    for (const [from, to] of [['vranja', 'champion'], ['leskovac', 'vranja'], ['champion', 'vranja']]) {
      await load(kind); await openBy('click', from)
      const covered = await page.evaluate(([b]) => { const el = document.getElementById(b); const r = el.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) !== el }, [`b-${to}`])
      if (covered) { see(`${from} open, ${to}'s button`, 'is covered by the open menu: not pressable'); continue }
      await page.click(`#b-${to}`); await wait(page)
      const first = await openMenus(page)
      let second = null
      if (first.length === 0) { await page.click(`#b-${to}`); await wait(page); second = await openMenus(page) }
      see(`${from} open, press ${to}: after one press`, first)
      if (second) see('after a second press', second)
      const now = await openMenus(page)
      if (now.length) { see('position against the pressed button', (await state(page, engine, now[0], `b-${to}`)).at); await choose('Copy', now[0]); see('record acted on', await page.evaluate(() => window.acted)) }
    }

    console.log(`\n  == ${kind}: rows come and go`)
    await load(kind); await openBy('click', 'vranja'); await page.keyboard.press('Escape'); await wait(page)
    await page.evaluate(() => document.getElementById('r-champion').remove()); await wait(page)
    await openBy('click', 'vranja')
    see('first row removed, open the new first', await state(page, engine, menu, 'b-vranja'))
    await choose('Copy', menu); expect('record', await page.evaluate(() => window.acted), 'r-vranja')
    await openBy('click', 'leskovac')
    see('then open from Leskovac', (await state(page, engine, menuId(kind, 'leskovac'), 'b-leskovac')).named)

    const tr = row(kind !== 'own')(['ranka', 'Ranka'])
    await load(kind)
    await page.evaluate((h) => document.querySelector('tbody').insertAdjacentHTML('beforeend', h), tr); await wait(page)
    await openBy('ArrowDown', 'ranka'); expect('added whole: opens by Down', await openMenus(page), [menuId(kind, 'ranka')])
    see('added whole', await state(page, engine, menuId(kind, 'ranka'), 'b-ranka'))
    if (kind === 'own') {
      await load(kind)
      await page.evaluate((h) => { document.querySelector('tbody').insertAdjacentHTML('beforeend', h); window.late = document.getElementById('m-ranka'); window.late.remove() }, tr)
      await openBy('click', 'ranka'); expect('button, no menu yet: click opens nothing', await openMenus(page), [])
      await page.evaluate(() => document.getElementById('b-ranka').after(window.late)); await wait(page)
      await openBy('ArrowDown', 'ranka'); expect('menu arrives after: opens by Down', await openMenus(page), ['m-ranka'])
      see('button first, menu after', await state(page, engine, 'm-ranka', 'b-ranka'))
    } else {
      // A row put at the top, as a sort or a new record does: the menu's name follows the first button.
      await load(kind); await openBy('click', 'vranja'); await page.keyboard.press('Escape'); await wait(page)
      await page.evaluate((h) => document.querySelector('tbody').insertAdjacentHTML('afterbegin', h), tr); await wait(page)
      await openBy('click', 'vranja')
      see('a row put at the top, open from Vranja', await state(page, engine, 'm', 'b-vranja'))
      see('ids that are now doubled', await page.evaluate(() => [...document.querySelectorAll('button')].map((b) => b.id).filter((id) => id.endsWith('-opener'))))
    }
  }

  console.log('\n  == shared, buttons with no id, then a row put at the top')
  await blank(`<div id="list">${['Champion', 'Vranja'].map((n) => `<button commandfor="m" command="toggle-popover" aria-label="More for ${n}">More</button>`).join(' ')}</div><insufferable-menu id="m" popover>${items}</insufferable-menu><script type="module" src="/dist/components/menu.js"></script>`)
  await page.waitForTimeout(100)
  await page.evaluate(() => list.insertAdjacentHTML('afterbegin', '<button commandfor="m" command="toggle-popover" aria-label="More for Ranka">More</button>'))
  await page.getByRole('button', { name: 'More for Vranja' }).click(); await wait(page)
  expect('two buttons now carry the same id', await page.$$eval('#list button', (all) => all.map((b) => b.id)), ['m-opener', 'm-opener', ''])

  console.log('\n  == shared, renamed by the app after the element')
  await load('shared')
  await page.evaluate(async () => { await customElements.whenDefined('insufferable-menu'); m.addEventListener('toggle', (e) => { if (e.newState === 'open') m.setAttribute('aria-labelledby', e.source.id) }) })
  await openBy('click', 'vranja')
  see('renamed', await state(page, engine, 'm', 'b-vranja'))

  console.log('\n  == shared, the record without source')
  for (const how of ['click', 'Enter', 'ArrowDown']) {
    await load('fallback'); await openBy(how, 'vranja'); await choose('Copy', 'm')
    expect(`${how}: record`, await page.evaluate(() => window.acted), 'r-vranja')
  }

  console.log('\n  == which events carry source')
  for (const how of ['click', 'Enter', 'ArrowDown']) {
    await load('shared')
    await page.evaluate(() => { window.got = []; const s = (e) => e.source === undefined ? 'no property' : e.source?.id ?? 'null'; for (const t of ['command', 'beforetoggle', 'toggle']) m.addEventListener(t, (e) => got.push(`${t} ${s(e)}`)) })
    await openBy(how, 'vranja')
    see(how, await page.evaluate(() => got))
  }

  console.log('\n  == names: what a button and the menu it names are called')
  for (const [what, label] of [['More', ''], ['aria-label', 'aria-label="More for Vranja"'], ['labelledby itself and the row header', 'aria-labelledby="b-vranja h-vranja"']]) {
    await blank(`<table><tbody><tr><th scope="row" id="h-vranja">Vranja</th><td>${opener('vranja', 'Vranja', 'm', label)}</td></tr></tbody></table><insufferable-menu id="m" popover>${items}</insufferable-menu><script type="module" src="/dist/components/menu.js"></script>`)
    await page.waitForTimeout(100); await openBy('click', 'vranja')
    see(`${what}: button`, (await page.locator('#b-vranja').ariaSnapshot()).split('\n')[0])
    see(`${what}: menu (snapshot)`, (await page.locator('#m').ariaSnapshot()).split('\n')[0])
    const tree = await cdpNames(page, engine)
    if (tree) see(`${what}: chromium tree, button and menu`, tree.filter((n) => n.role === 'menu' || (n.role === 'button' && n.expanded !== undefined)).map((n) => `${n.role} "${n.name}"`))
  }

  for (const patched of [false, true]) {
    console.log(`\n  == grid and vertical toolbar, menu.js ${patched ? 'patched' : 'as shipped'}`)
    if (patched) {
      const url = new URL('../../../dist/components/menu.js', import.meta.url)
      const code = readFileSync(url, 'utf8')
      const from = /(#onOpenerKeydown = \(event\) => \{)/
      if (!from.test(code)) throw new Error('menu.js no longer holds #onOpenerKeydown')
      await page.route('**/dist/components/menu.js', (route) => route.fulfill({ contentType: 'text/javascript', body: code.replace(from, '$1\n        if (event.defaultPrevented) return;') }))
    }
    for (const kind of ['own', 'shared']) {
      for (const key of ['ArrowDown', 'ArrowUp']) {
        await load(kind, { grid: true }); await page.focus('#b-vranja'); await page.keyboard.press(key); await wait(page)
        const got = [await focused(page), await openMenus(page)]
        const next = key === 'ArrowDown' ? 'leskovac' : 'champion'
        if (patched) expect(`${kind} grid ${key}: only moves`, got, [`b-${next}`, []]); else see(`${kind} grid ${key}: focus, open`, got)
        if (!patched && got[1].length) { const m = got[1][0]; see('  menu', await state(page, engine, m, 'b-vranja')); await page.locator(`#${m}`).getByRole('menuitem', { name: 'Copy' }).click(); await wait(page); see('  record acted on', await page.evaluate(() => window.acted)) }
      }
      for (const key of ['Enter', 'Space']) {
        await load(kind, { grid: true }); await page.focus('#b-vranja'); await page.keyboard.press(key); await wait(page)
        expect(`${kind} grid ${key} opens`, await openMenus(page), [menuId(kind, 'vranja')])
        await page.keyboard.press('ArrowDown'); see(`  ${key}, then Down inside the menu`, await focused(page))
        await page.keyboard.press('Escape'); await wait(page); see('  then Escape', await focused(page))
      }
    }
    await load('own'); await openBy('ArrowDown', 'vranja')
    expect('outside grid and toolbar, Down still opens', [await openMenus(page), await focused(page)], [['m-vranja'], 'item Reserve in m-vranja'])
    await blank(`<insufferable-toolbar aria-label="Page" aria-orientation="vertical"><button id="print">Print</button><button id="more" commandfor="ways" command="toggle-popover">More</button><button id="last">Last</button></insufferable-toolbar><insufferable-menu id="ways" popover><button>PDF</button></insufferable-menu><script type="module" src="/dist/components/menu.js"></script><script type="module" src="/dist/components/toolbar.js"></script>`)
    await page.waitForTimeout(100); await page.focus('#more'); await page.keyboard.press('ArrowDown'); await wait(page)
    const got = [await focused(page), await openMenus(page)]
    if (patched) expect('vertical toolbar Down only moves', got, ['last', []]); else { expect('as shipped, vertical toolbar Down opens', got[1], ['ways']); await page.keyboard.press('Escape'); await wait(page) }
    for (const key of ['Enter', 'Space']) { await page.focus('#more'); await page.keyboard.press(key); await wait(page); expect(`vertical toolbar ${key} opens`, await openMenus(page), ['ways']); await page.keyboard.press('Escape'); await wait(page) }
  }
  await page.unroute('**/dist/components/menu.js')

  console.log('\n  == no menu.js')
  for (const kind of ['own', 'shared']) {
    await load(kind, { menu: false }); await openBy('click', 'vranja')
    const menu = menuId(kind, 'vranja')
    see(`${kind}: open, position, snapshot`, [await openMenus(page), await state(page, engine, menu, 'b-vranja')])
    see(`${kind}: whole menu`, await ax(`#${menu}`))
    await page.locator(`#${menu}`).getByRole('button', { name: 'Copy' }).click(); await wait(page)
    see(`${kind}: after choosing: record, open, focus`, [await page.evaluate(() => window.acted), await openMenus(page), await focused(page)])
  }

  console.log('\n  == 200 rows: elements, and time to import menu.js with the markup already there')
  const many = Array.from({ length: 200 }, (_, i) => [`n${i}`, `Variety ${i}`])
  for (const kind of ['own', 'shared']) {
    const times = []
    let count
    for (let run = 0; run < 7; run++) {
      await blank(`<insufferable-table><table aria-label="Fruit"><tbody>${many.map(row(kind !== 'own')).join('')}</tbody></table></insufferable-table>${kind !== 'own' ? `<insufferable-menu id="m" popover>${items}</insufferable-menu>` : ''}`)
      count = await page.$$eval('tbody *, insufferable-menu#m, insufferable-menu#m *', (all) => all.length)
      times.push(await page.evaluate(async (n) => { document.body.offsetHeight; const t = performance.now(); await import(`/dist/components/menu.js?${n}`); document.body.offsetHeight; return performance.now() - t }, run))
    }
    times.sort((a, b) => a - b)
    expect(`${kind}: elements in rows and shared menu`, count, kind === 'own' ? 1800 : 805)
    see(`${kind}: ms, median of 7 (min, max)`, [times[3], times[0], times[6]].map((t) => Math.round(t)))
  }
})
