// Tries the tooltip's plan: shipped dist/ before; a patched tooltip.js and a style element after.
import { probe } from './browser.mjs'
import { open, press, patched } from './tried-overlays-lib.mjs'

const dist = patched('tooltip')
const edge = '@media (forced-colors: active) { insufferable-tooltip { border: 1px solid } }'
const hint = (more = '', id = 't', b = 'b') => `<button type="button" id="${b}" interestfor="${id}" aria-label="Icon" ${more}>I</button><insufferable-tooltip id="${id}" popover="hint">Words of the hint</insufferable-tooltip>`
const builds = [['before', {}], ['after', { dist, css: edge }]]
const up = (page, id = 't') => page.evaluate((id) => document.getElementById(id).matches(':popover-open'), id)
const isOpen = (page, ...ids) => page.evaluate((ids) => ids.map((id) => document.getElementById(id).matches(':popover-open')), ids)
const at = async (page, sel) => { const r = await page.locator(sel).boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2] }
const tabTo = async (page, engine) => { await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); await page.waitForTimeout(700) }

await probe('tooltip', async (t) => {
  const { page, engine, see, expect } = t
  const chromium = engine === 'chromium'
  await t.blank('<p>x')
  see('platform: interestfor, .popover of a hint', await page.evaluate(() => { const d = document.createElement('div'); d.setAttribute('popover', 'hint'); return ['interestForElement' in HTMLButtonElement.prototype, d.popover] }))
  for (const [when, how] of builds) {
    const go = (html) => open(t, html, { ...how, modules: ['tooltip', ...(html.includes('<insufferable-menu') ? ['menu'] : [])] })
    await go(`<dialog id="d"><button type="button">First</button>${hint()}</dialog>`)
    await page.evaluate(() => d.showModal()); await tabTo(page, engine)
    const shown = await up(page); await press(page, 'Escape'); const one = [shown, await up(page), await page.evaluate(() => d.open)]
    await press(page, 'Escape')
    expect(`${when}: in a dialog by Tab: shown, after one Escape hint, dialog`, one, [true, false, when === 'after' && !chromium])
    expect(`${when}: second Escape: dialog open`, await page.evaluate(() => d.open), false)

    await go(`<p style="padding:3rem">${hint()}</p>`)
    await page.hover('#b'); await page.waitForTimeout(700)
    await page.mouse.move(...await at(page, '#t'), { steps: 2 }); await page.waitForTimeout(700)
    expect(`${when}: pointer rests on the hint: shown`, await up(page), when === 'after' || chromium)
    await page.mouse.move(600, 600); await page.waitForTimeout(700)
    expect(`${when}: pointer leaves (control): shown`, await up(page), false)
    // A slow pointer across the gap, the plan's named risk.
    await go(`<p style="padding:3rem">${hint()}</p>`)
    await page.hover('#b'); await page.waitForTimeout(700)
    const [bx, by] = await at(page, '#b'), [, ty] = await at(page, '#t')
    const gap = await page.evaluate(() => Math.round(t.getBoundingClientRect().top - b.getBoundingClientRect().bottom))
    for (let y = by; y <= ty; y += 1) { await page.mouse.move(bx, y); await page.waitForTimeout(40) }
    await page.waitForTimeout(400)
    see(`${when}: pointer at 25 px a second to the hint: shown, gap, end delay`, [await up(page), gap, await page.evaluate(() => getComputedStyle(b).getPropertyValue('--ins-tooltip-trigger-interest-delay-end'))])

    await go(`<input id="x">${hint()}`)
    await page.focus('#x'); await tabTo(page, engine)
    expect(`${when}: Tab reaches it (control): shown`, await up(page), true)

    // Neighbour: a menu, whose button and whose item carry hints.
    const menu = `<p style="padding:3rem">${hint('commandfor="m" command="toggle-popover"')}</p><insufferable-menu id="m" popover><button type="button" id="i" interestfor="u">Item</button><button type="button">Other</button></insufferable-menu><insufferable-tooltip id="u" popover="hint">Item hint</insufferable-tooltip>`
    await go(menu); await page.hover('#b'); await page.waitForTimeout(700); await page.click('#b'); await page.waitForTimeout(300)
    see(`${when}: hint up, then its button clicked: menu, hint`, await isOpen(page, 'm', 't'))
    await go(menu); await page.focus('#b'); await press(page, 'Enter'); await page.waitForTimeout(700)
    see(`${when}: menu opened by keyboard, first item: menu, item hint`, await isOpen(page, 'm', 'u'))
    await press(page, 'Escape'); see(`${when}: one Escape: menu, item hint`, await isOpen(page, 'm', 'u'))
    await go(menu); await page.click('#b'); await page.mouse.move(600, 600); await page.waitForTimeout(400); await page.hover('#i'); await page.waitForTimeout(700)
    see(`${when}: menu opened by click, pointer rests on item: menu, item hint`, await isOpen(page, 'm', 'u'))

    // Focus that comes back without a key.
    await go(`${hint('commandfor="d" command="show-modal"')}<dialog id="d"><button type="button" id="c" commandfor="d" command="close">Close</button></dialog>`)
    await page.click('#b'); await page.mouse.move(600, 600); await page.waitForTimeout(700); await page.click('#c'); await page.mouse.move(600, 600); await page.waitForTimeout(700)
    see(`${when}: opened and closed a dialog with the mouse: hint on the button`, await up(page))
    await go(`<p style="padding:3rem">${hint()}</p>`); await page.click('#b'); await page.waitForTimeout(700)
    see(`${when}: a mouse click on the button, pointer staying: hint`, await up(page))
  }
})
await probe('tooltip, a tap', async (t) => {
  const { page, see } = t
  for (const [when, how] of builds) {
    await open(t, `<p style="padding:3rem">${hint()}</p>`, { ...how, modules: ['tooltip'] })
    await page.tap('#b'); await page.waitForTimeout(700)
    see(`${when}: tapped: shown`, await up(page))
  }
}, { hasTouch: true })
await probe('tooltip, forced colours', async (t) => {
  const { page, see } = t
  for (const [when, how] of builds) {
    await open(t, `<p style="padding:3rem">${hint()}</p>`, { ...how, modules: ['tooltip'] })
    await page.hover('#b'); await page.waitForTimeout(700)
    see(`${when}: border`, await page.evaluate(() => [matchMedia('(forced-colors: active)').matches, getComputedStyle(t).borderBlockStartWidth, getComputedStyle(t).borderBlockStartStyle]))
  }
}, { engines: ['chromium', 'firefox', 'webkit'], forcedColors: 'active' })
