// A menu at the pointer: two candidates, on the page notes/recipes/what-else-at-the-pointer.html.
// Needs dist/ as built. Run: node specs/006-next-key/probes/recipe-what-else-at-the-pointer.mjs
import { probe } from './browser.mjs'

const url = '/specs/006-next-key/notes/recipes/what-else-at-the-pointer.html'
const both = ['one', 'two']

await probe('menu at the pointer: two candidates', async ({ page, base, see, expect, ax, engine }) => {
  const load = async (options = {}) => {
    await page.goto(base + url)
    await page.waitForFunction(() => window.ready && customElements.get('insufferable-menu'))
    await page.evaluate((o) => Object.assign(window.options, o), options)
  }
  const wait = (ms = 200) => page.waitForTimeout(ms)
  const open = (which) => page.evaluate((w) => document.getElementById(`menu-${w}`).matches(':popover-open'), which)
  const focused = () => page.evaluate(() => { const at = document.activeElement; if (at === document.body) return 'body'; return at.dataset.name ? `row ${at.dataset.name}` : at.closest('insufferable-menu') ? `item ${at.textContent}` : (at.id || at.getAttribute('aria-label') || at.textContent) })
  const row = (which, name) => page.locator(`#${which} tr[data-name=${name}]`)
  const point = async (locator, dx = 5) => { await locator.scrollIntoViewIfNeeded(); const b = await locator.boundingBox(); return [b.x + dx, b.y + b.height / 2] }
  const nameCell = (which, name) => row(which, name).locator('td:first-child span')
  const rightDown = async (which, name) => { await page.mouse.move(...await point(nameCell(which, name))); await page.mouse.down({ button: 'right' }) }
  const rightClick = async (which, name) => { await rightDown(which, name); await page.mouse.up({ button: 'right' }); await wait() }
  const close = async () => { await page.evaluate(() => { for (const m of document.querySelectorAll('[popover]:popover-open')) m.hidePopover() }); await wait(50) }
  const menuBox = async (which) => { const b = await page.locator(`#menu-${which}`).boundingBox(); return b && [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] }

  see('-- 1. right click, 300 ms between press and release', '')
  for (const which of both) for (const name of ['Champion', 'Vranja', 'Leskovac']) for (const moved of [false, true]) {
    await load()
    await rightDown(which, name)
    await wait(300)
    const while_ = await open(which)
    if (moved) await page.mouse.move(700, 20)
    await page.mouse.up({ button: 'right' })
    await wait()
    expect(`${which} ${name}, pointer ${moved ? 'moved away' : 'still'} [open while held, open 200 ms after]`, [while_, await open(which)], [false, !(which === 'one' && moved)]) // one hears pointerup on the table only
  }
  // control: open directly on contextmenu. "away" puts the menu off the pointer.
  for (const [label, away, moved] of [['under the pointer, still', -3, false], ['under the pointer, pointer moved off', -3, true], ['not under the pointer', 40, false]]) {
    await load({ away })
    await page.evaluate(() => window.direct())
    await rightDown('two', 'Champion')
    await wait(300)
    const held = await open('two')
    if (moved) await page.mouse.move(700, 20)
    await page.mouse.up({ button: 'right' })
    await wait()
    expect(`control, direct, ${label} [open while held, after]`, [held, await open('two')], [true, label.endsWith('still')])
  }

  for (const which of both) {
    await load()
    await rightClick(which, 'Champion'); await close(); await rightClick(which, 'Champion'); await rightClick(which, 'Leskovac')
    expect(`${which}: a second right click while open, on another row [open, name]`, [await open(which), await page.locator(`#menu-${which}`).getAttribute('aria-label')], [true, 'Actions for Leskovac'])
  }
  // control for the setTimeout: show inside the pointerup listener itself
  for (const later of [false, true]) {
    await load()
    await page.evaluate((later) => addEventListener('pointerup', () => { const show = () => document.getElementById('menu-two').showPopover(); later ? setTimeout(show) : show() }, { capture: true, once: true }), later)
    await page.locator('#two').locator('h2').click(); await wait()
    see(`shown ${later ? 'after a setTimeout' : 'inside pointerup'}: open`, await open('two'))
  }

  see('-- 2. Control with a click', '')
  for (const which of both) {
    await load()
    await page.mouse.move(...await point(nameCell(which, 'Vranja')))
    await page.keyboard.down('Control'); await page.mouse.down(); await wait(300); await page.mouse.up(); await page.keyboard.up('Control'); await wait()
    see(`${which} events`, await page.evaluate(() => [...document.querySelectorAll('#log li')].slice(1).map((li) => li.textContent)))
    expect(`${which} Control click opens`, await open(which), !(which === 'two' && engine === 'firefox')) // no contextmenu from this Firefox
  }

  see('-- 3. keys, from a focused row', '')
  for (const which of both) for (const key of ['Shift+F10', 'ContextMenu']) {
    await load()
    await row(which, 'Vranja').focus()
    await page.keyboard.press(key)
    await wait()
    const log = await page.evaluate(() => [...document.querySelectorAll('#log li')].map((li) => li.textContent))
    const b = await row(which, 'Vranja').locator('td:first-child').boundingBox()
    expect(`${which} ${key} [open, times opened, contextmenu events]`, [await open(which), log.filter((t) => t.includes(' open (')).length, log.filter((t) => t.startsWith('contextmenu')).length], [true, 1, 0])
    see('menu at, against first cell left, bottom', { menu: await menuBox(which), cell: [Math.round(b.x), Math.round(b.y + b.height)] })
  }

  see('-- 3b. SIMULATION: a contextmenu that follows the key into the menu (keyup order)', '')
  for (const which of both) {
    await load()
    await row(which, 'Vranja').focus()
    await page.keyboard.press('Shift+F10'); await wait()
    see(`${which} browser menu cancelled`, await page.evaluate(() => { const e = new PointerEvent('contextmenu', { bubbles: true, cancelable: true, button: -1 }); document.activeElement.dispatchEvent(e); return e.defaultPrevented }))
  }

  see('-- 4. where the focus goes', '')
  const endings = {
    Escape: () => page.keyboard.press('Escape'),
    choose: () => page.keyboard.press('Enter'),
    Tab: () => page.keyboard.press('Tab'),
    'click elsewhere': () => page.locator('#elsewhere').click(),
  }
  for (const noReturn of [false, true]) for (const which of both) {
    if (noReturn && which === 'two') continue // two has no focus code to leave out
    for (const [start, name] of [['on the row', 'Vranja'], ['elsewhere', 'Vranja'], ['elsewhere', 'Leskovac']]) {
      const out = {}
      for (const [end, act] of Object.entries(endings)) {
        await load({ noReturn })
        if (start === 'on the row') await row(which, name).focus(); else await page.locator('#elsewhere').focus()
        await rightClick(which, name)
        out[end] = (await open(which)) ? '' : 'NOT OPEN, '
        await act(); await wait()
        out[end] += await focused()
      }
      see(`${which}${noReturn ? ' without its own return' : ''}, focus began ${start}, right click on ${name}`, out)
    }
  }
  // opened by script while the focus stays elsewhere: what the platform alone returns
  await load()
  await page.locator('#elsewhere').focus()
  await page.evaluate(() => document.getElementById('menu-two').showPopover())
  await wait(); await page.keyboard.press('Escape'); await wait()
  see('opened with focus on Elsewhere, Escape', await focused())

  see('-- 5. the name', '')
  await load()
  await rightClick('two', 'Champion')
  expect('two, with aria-label [tree starts]', (await ax('#menu-two')).split('\n')[0], '- menu "Actions for Champion":')
  await page.evaluate(() => document.getElementById('menu-two').removeAttribute('aria-label'))
  see('without help', (await ax('#menu-two')).split('\n')[0])
  see('row with the menu open [aria-expanded attr, tree]', [await row('two', 'Champion').getAttribute('aria-expanded'), (await ax('#two table')).split('\n').slice(0, 4)])
  await load()
  // control: a commandfor button on each row, one shared menu
  await page.evaluate(async () => {
    for (const b of document.querySelectorAll('#two button.more')) { b.setAttribute('commandfor', 'menu-two'); b.setAttribute('command', 'toggle-popover'); b.classList.remove('more') }
  })
  await row('two', 'Vranja').locator('button').click()
  await wait()
  await page.evaluate(() => document.getElementById('menu-two').setAttribute('aria-label', 'Actions for Vranja'))
  see('shared menu with commandfor buttons, opened from Vranja, app writes aria-label Vranja', [await open('two'), (await ax('#menu-two')).split('\n')[0]])

  see('-- 6. rows inside another open popover', '')
  for (const source of [true, false]) for (const which of both) {
    await load({ source })
    await page.evaluate((w) => { const p = document.createElement('div'); p.id = 'outer'; p.popover = 'auto'; p.style.cssText = 'margin:0;inset:0 auto auto 0'; const s = document.querySelector(`#${w} table`); s.before(p); p.append(s); p.showPopover() }, which)
    await rightClick(which, 'Vranja')
    expect(`${which}, source ${source} [outer open, menu open]`, [await page.evaluate(() => document.getElementById('outer').matches(':popover-open')), await open(which)], [source, true])
  }

  see('-- 7. a link and selected text', '')
  for (const which of both) {
    for (const target of ['a', '.words', 'selected .words', 'td:first-child span']) {
      await load()
      const selector = target.replace('selected ', '')
      const locator = row(which, 'Vranja').locator(selector)
      if (target.startsWith('selected')) await locator.evaluate((el) => getSelection().selectAllChildren(el))
      await page.evaluate(() => { window.seen = null; addEventListener('contextmenu', (e) => { window.seen = { cancelled: e.defaultPrevented, selected: String(getSelection()) } }) })
      await page.mouse.move(...await point(locator, 8))
      await page.mouse.down({ button: 'right' }); await page.mouse.up({ button: 'right' }); await wait()
      see(`${which} right click on ${target}`, { ...await page.evaluate(() => window.seen), ourMenu: await open(which) })
    }
  }

  see('-- 8. near the bottom right corner', '')
  for (const which of both) for (const written of [true, false]) {
    await load()
    await page.evaluate(([w, written]) => { const s = document.getElementById(w); s.style.cssText = 'position:fixed;right:0;bottom:0'; if (!written) document.getElementById(`menu-${w}`).classList.remove('at-pointer') }, [which, written])
    const cell = row(which, 'Leskovac').locator('td:nth-child(2) .words')
    const b = await cell.boundingBox()
    const at = [Math.round(b.x + b.width - 2), Math.round(b.y + b.height - 2)]
    await page.mouse.move(...at); await page.mouse.down({ button: 'right' }); await page.mouse.up({ button: 'right' }); await wait()
    const m = await menuBox(which)
    const size = page.viewportSize()
    const inside = m && m[0] >= 0 && m[1] >= 0 && m[0] + m[2] <= size.width && m[1] + m[3] <= size.height
    see(`${which}, position-area ${written ? 'written off' : 'left to menu.css'}`, { pointer: at, menu: m, inside, window: [size.width, size.height] })
    if (written) expect(`${which} stays inside`, inside, true)
  }

  see('-- 9. without the More button: keys only, Tab to every stop and try Shift+F10', '')
  for (const which of both) {
    await load()
    await page.evaluate((w) => { for (const b of document.querySelectorAll(`#${w} button.more, #${w} a`)) b.remove() }, which)
    const reached = []
    for (const name of ['Champion', 'Vranja', 'Leskovac']) {
      await row(which, name).focus()
      if (await focused() !== `row ${name}`) continue
      await page.keyboard.press('Shift+F10'); await wait(100)
      if (await open(which)) reached.push(name)
      await close()
    }
    expect(`${which}: rows whose commands keys can reach, button gone`, reached, ['Champion', 'Vranja'])
    await load()
    await row(which, 'Leskovac').locator('button').focus()
    await page.keyboard.press('Enter'); await wait()
    expect(`${which}: the third row, button kept`, await open(which), true)
  }

  // SIMULATIONS below. Synthetic events, so no engine behaviour of that system is shown, only what each script does with the order.
  const suppressNative = () => page.evaluate(() => addEventListener('contextmenu', (e) => { if (e.isTrusted) { e.preventDefault(); e.stopImmediatePropagation() } }, true))
  const fire = (which, name, pointerType, button, buttons) => nameCell(which, name).evaluate((el, o) => { const r = el.getBoundingClientRect(); const e = new PointerEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.x + 5, clientY: r.y + 5, ...o }); el.dispatchEvent(e); return e.defaultPrevented }, { pointerType, button, buttons })

  see('-- SIMULATION: contextmenu after the release (the Windows order), real press and release', '')
  for (const which of both) {
    await load(); await suppressNative()
    await rightClick(which, 'Vranja')
    const before = await open(which)
    await fire(which, 'Vranja', 'mouse', 2, 0); await wait()
    see(`${which} [open after release alone, open after the late contextmenu]`, [before, await open(which)])
  }
  see('-- SIMULATION: a long press, contextmenu with pointerType "touch" and nothing else', '')
  for (const which of both) {
    await load()
    const cancelled = await fire(which, 'Vranja', 'touch', 0, 0); await wait()
    expect(`${which} [browser menu cancelled, our menu open]`, [cancelled, await open(which)], [true, which === 'two'])
  }
  see('-- SIMULATION: a long press with the finger still down (mouse button stands in), then lifted', '')
  for (const which of both) {
    await load(); await suppressNative()
    await page.mouse.move(...await point(nameCell(which, 'Vranja'))); await page.mouse.down(); await wait(100)
    await fire(which, 'Vranja', 'touch', 0, 0); await wait(100)
    const held = await open(which)
    await page.mouse.up(); await wait()
    see(`${which} [open while held, open after lift]`, [held, await open(which)])
  }
}, { viewport: { width: 900, height: 800 } })
