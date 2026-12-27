// The lesser answers the family "working" rests on, tried by its lead after the scouts' notes.
// Each block names the control that must come out the other way.
// ONLY=4,6 runs some of them.
import { probe as run } from './browser.mjs'

const only = process.env.ONLY?.split(',')
const probe = (title, steps) => !only || only.includes(title[0]) ? run(title, steps) : null

const load = async (page, ...names) => { for (const name of names) { await page.addScriptTag({ url: `/dist/components/${name}.js`, type: 'module' }); await page.waitForFunction((n) => customElements.get(`insufferable-${n}`), name) } }
const settle = (page) => page.waitForTimeout(150)
const active = (page) => page.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.id || document.activeElement.outerHTML.slice(0, 60))

await probe('1: a filter that hides the row and disables its box', async ({ page, blank, expect }) => {
  const row = (n) => `<tr id="r${n}"><td><input type="checkbox" name="order" value="${n}" aria-label="Select order ${n}"></td><th scope="row">Order ${n}</th></tr>`
  for (const [how, sent, back] of [['hidden only (control)', '1234', '1234'], ['hidden and disabled', '12', '123']]) {
    await blank(`<form id="f"><insufferable-table><table><thead><tr><th><input id="all" type="checkbox" aria-label="Select all"></th><th>Order</th></tr></thead><tbody>${[1, 2, 3, 4].map(row).join('')}</tbody></table></insufferable-table></form>`)
    await load(page, 'table')
    await page.check('[value="3"]')
    await page.evaluate((how) => { for (const id of ['r3', 'r4']) { const r = document.getElementById(id); r.hidden = true; if (how.includes('disabled')) r.querySelector('input').disabled = true } }, how)
    await settle(page)
    if (how.includes('disabled')) expect(`${how}: header before`, await page.$eval('#all', (b) => [b.checked, b.indeterminate]), [false, false])
    await page.click('#all')
    expect(`${how}: sent`, await page.evaluate(() => new FormData(f).getAll('order').join('')), sent)
    await page.evaluate(() => { for (const r of document.querySelectorAll('tr[hidden]')) { r.hidden = false; r.querySelector('input').disabled = false } })
    expect(`${how}: ticked once the filter is lifted`, await page.$$eval('tbody input', (all) => all.filter((b) => b.checked).map((b) => b.value).join('')), back)
  }
})

await probe('2: one choice in a combobox, how many changes', async ({ page, blank, see }) => {
  for (const [how, wrap] of [['kit', true], ['native field, typed (control)', false]]) {
    const field = `<label>Variety <input id="v" list="l"></label><datalist id="l"><option value="Champion"><option value="Vranja"></datalist>`
    await blank(`${wrap ? `<insufferable-combobox results="{n}" empty="none">${field}</insufferable-combobox>` : field}<button id="next">Next</button>`)
    await page.evaluate(() => { window.got = []; addEventListener('change', (e) => got.push(e.target.value)) })
    if (wrap) await load(page, 'combobox')
    await page.focus('#v'); await page.keyboard.type(wrap ? 'cha' : 'Champion')
    if (wrap) { await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter') }
    const chosen = await page.evaluate(() => [...got])
    await page.keyboard.press('Tab'); await settle(page)
    see(how, { onChoosing: chosen, afterLeaving: await page.evaluate(() => got) })
  }
})

await probe('3: a pane that becomes a popover with the focus inside', async ({ page, blank, see }) => {
  for (const how of ['popover set, not shown (as the shell does)', 'popover set and shown in the same task']) {
    await blank(`<button id="dock" popovertarget="p">Styles</button><aside id="p"><input id="w" aria-label="Weight"></aside>`)
    await page.focus('#w'); await page.keyboard.type('hal')
    await page.evaluate((how) => { p.popover = 'auto'; if (how.includes('shown in')) p.showPopover({ source: dock }) }, how)
    await settle(page); await page.keyboard.type('f')
    const during = { focus: await active(page), word: await page.$eval('#w', (i) => i.value) }
    await page.keyboard.press('Escape'); await settle(page)
    see(how, { ...during, afterEscape: await active(page) })
  }
})

await probe('4: a held first column', async ({ page, blank, see }) => {
  const heads = Array.from({ length: 9 }, (_, i) => `<th scope="col">Week ${i + 1}</th>`).join('')
  const cells = Array.from({ length: 9 }, (_, i) => `<td><div style="width:90px">${i + 10}</div></td>`).join('')
  const held = 'tbody th { position: sticky; inset-inline-start: 0; background: Canvas; z-index: 1 } insufferable-table thead th:first-child { inset-inline-start: 0; z-index: 2 }'
  for (const [how, css, room] of [
    ['sticky only (control)', 'tbody th, insufferable-table thead th:first-child { position: sticky; inset-inline-start: 0 }', false],
    ['with a ground and an order', held, false],
    ['and scroll-padding as wide as the column', held, true],
  ]) {
    await blank(`<style>${css}</style><insufferable-table grid style="width:460px;height:160px"><table><caption>Weeks</caption><thead><tr><th scope="col">Variety</th>${heads}</tr></thead><tbody>${Array.from({ length: 12 }, (_, i) => `<tr><th scope="row">Variety ${i}</th>${cells}</tr>`).join('')}</tbody></table></insufferable-table>`)
    await load(page, 'table')
    const column = await page.evaluate((room) => { const w = document.querySelector('tbody th').getBoundingClientRect().width; if (room) document.querySelector('insufferable-table').style.scrollPaddingInlineStart = `${Math.ceil(w)}px`; return Math.round(w) }, room)
    await page.locator('tbody th').first().click(); await page.keyboard.press('End')
    const covered = []
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(40)
      covered.push(await page.evaluate(() => { const a = document.activeElement.getBoundingClientRect(), h = document.activeElement.parentElement.firstElementChild.getBoundingClientRect(); return Math.max(0, Math.round(h.right - a.left)) }))
    }
    await page.keyboard.press('End')
    const top = await page.evaluate(() => { const box = document.querySelector('insufferable-table'); box.scrollTop = 60; const b = box.getBoundingClientRect(); const h = document.querySelector('thead th').getBoundingClientRect(); return document.elementFromPoint(b.left + 60, h.top + h.height / 2).textContent })
    see(how, { column, pixelsCoveredWalkingLeft: covered, atTheCorner: top })
  }
})

await probe('5: weights corrected in a plain table inside a form', async ({ page, blank, see, expect }) => {
  await blank(`<form id="f"><insufferable-table><table><caption>Batches</caption><thead><tr><th scope="col" aria-sort="none" id="hv"><button type="button">Variety</button></th><th scope="col" id="hk" aria-sort="none"><button type="button">Kilograms</button></th></tr></thead><tbody>
    ${[['Vranja', 9], ['Champion', 12], ['Star', 2]].map(([v, k], i) => `<tr><th scope="row" id="b${i}">${v}</th><td><input id="k${i}" name="kg-${v}" type="number" min="0.1" step="0.1" required value="${k}" aria-labelledby="b${i} hk"></td></tr>`).join('')}</tbody></table></insufferable-table><button>Save weights</button></form>`)
  await load(page, 'table')
  await page.evaluate(() => { window.sent = []; f.addEventListener('submit', (e) => { e.preventDefault(); sent.push([...new FormData(f)].map((p) => p.join('=')).join(' ')) }) })
  see('tree', await page.locator('tbody').ariaSnapshot())
  await page.fill('#k0', ''); await page.keyboard.press('Enter')
  expect('an empty weight is refused, focus on it', [await page.evaluate(() => sent.length), await active(page)], [0, 'k0'])
  await page.keyboard.type('8.5'); await page.keyboard.press('Enter')
  expect('then one press saves all three', await page.evaluate(() => sent), ['kg-Vranja=8.5 kg-Champion=12 kg-Star=2'])
  const order = () => page.$$eval('tbody th', (all) => all.map((c) => c.textContent))
  await page.click('#hk button'); see('sorted by kilograms (fields)', await order())
  await page.click('#hv button'); expect('sorted by variety (control)', await order(), ['Champion', 'Star', 'Vranja'])
})

await probe('6: a menu at the pointer', async ({ page, blank, see }) => {
  for (const how of ['on contextmenu, menu away from the pointer', 'on contextmenu, menu with its corner under the pointer', 'once the button is up, menu 4 px from the pointer']) {
    await blank(`<main style="padding:120px 40px"><table style="width:600px"><tr id="row" tabindex="0"><td>Order 41</td></tr></table></main><insufferable-menu id="m" popover aria-label="Order 41"><button type="button">Print</button></insufferable-menu>`)
    await load(page, 'menu')
    await page.evaluate((how) => {
      window.log = []
      for (const t of ['pointerup', 'contextmenu']) addEventListener(t, () => log.push(t), true)
      m.addEventListener('toggle', (e) => log.push(e.newState))
      row.addEventListener('contextmenu', (e) => {
        e.preventDefault()
        const off = how.includes('away') ? 60 : how.includes('4 px') ? 4 : -2
        m.style.cssText = `position:fixed;inset:auto;margin:0;left:${e.clientX + off}px;top:${e.clientY + off}px`
        if (how.startsWith('once')) addEventListener('pointerup', () => setTimeout(() => m.showPopover()), { once: true }); else m.showPopover()
      })
    }, how)
    const box = await page.locator('#row').boundingBox()
    await page.mouse.move(box.x + 300, box.y + 8); await page.mouse.down({ button: 'right' }); await page.waitForTimeout(120); await page.mouse.up({ button: 'right' }); await settle(page)
    const landed = { open: await page.$eval('#m', (m) => m.matches(':popover-open')), log: await page.evaluate(() => log.join(' ')) }
    await page.keyboard.press('Escape'); await settle(page)
    see(how, { ...landed, afterEscape: await active(page) })
  }
})

await probe('7: a splitter moved by two buttons of the page', async ({ page, base, see, expect }) => {
  await page.setViewportSize({ width: 1400, height: 800 }); await page.goto(`${base}/dev/shell.html`)
  await page.waitForFunction(() => customElements.get('insufferable-splitter')); await settle(page)
  const width = () => page.$eval('#structure', (p) => Math.round(p.getBoundingClientRect().width))
  const before = await width()
  await page.evaluate(() => { const b = document.createElement('button'); b.id = 'wider'; b.textContent = 'Wider'; b.onclick = () => { document.querySelector('insufferable-splitter[aria-controls=structure]').value += 20 }; document.querySelector('#structure header').append(b) })
  const at = await page.locator('insufferable-splitter[aria-controls=structure]').boundingBox()
  await page.mouse.click(at.x + at.width / 2, at.y + 300); await settle(page)
  expect('a click on the splitter does nothing (control)', await width(), before)
  await page.click('#wider'); await settle(page)
  see('pane before and after one press', [before, await width()])
})

await probe('8: the buttons the kit wires, inside a form', async ({ page, blank, see }) => {
  const parts = `<insufferable-toolbar aria-label="Format"><button id="bold" aria-pressed="false">Bold</button></insufferable-toolbar>
    <insufferable-table><table><thead><tr><th aria-sort="none" id="h"><button id="sort">Variety</button></th></tr></thead><tbody><tr><td>Vranja</td></tr><tr><td>Champion</td></tr></tbody></table></insufferable-table>
    <insufferable-tabs aria-label="Notebook"><button id="t1" aria-controls="p1">Recipes</button><button id="t2" aria-controls="p2">Pantry</button></insufferable-tabs><section id="p1">1</section><section id="p2">2</section>`
  for (const [how, html, type] of [['no form (control)', parts, false], ['in a form', `<form>${parts}</form>`, false], ['in a form, type=button written after the script', `<form>${parts}</form>`, true]]) {
    await blank(html)
    await page.evaluate(() => { window.submits = 0; addEventListener('submit', (e) => { e.preventDefault(); submits++ }) })
    await load(page, 'toolbar', 'table', 'tabs')
    if (type) await page.evaluate(() => { for (const b of document.querySelectorAll('button')) b.setAttribute('type', 'button') })
    for (const id of ['bold', 'sort', 't2']) await page.click(`#${id}`)
    await settle(page)
    see(how, await page.evaluate(() => ({ pressed: bold.ariaPressed, sorted: h.getAttribute('aria-sort'), pantry: t2.ariaSelected, submits })))
  }
})
