// The essay's folded navigation (nav popover) against details and against the list left on the page, by keyboard.
import { probe } from './browser.mjs'

const list = '<ul><li><a href="#method">Method</a></li><li><a href="#storing">Storing</a></li></ul>'
const body = '<main><h1>Quince paste</h1><p style="block-size:900px">…</p><h2 id="method">The method</h2><p><a href="#x">first link after Method</a></p><p style="block-size:900px">…</p><h2 id="storing">Storing</h2><p><a href="#y">last link</a></p><p style="block-size:900px">…</p></main>'
const shapes = {
  popover: `<style>@media (width >= 40em) { button[popovertarget="site-menu"] { display: none } #site-menu { display: block; position: static } }</style><button popovertarget="site-menu">Menu</button><nav id="site-menu" popover aria-label="Site">${list}</nav>${body}`,
  details: `<details><summary>Menu</summary><nav aria-label="Site">${list}</nav></details>${body}`,
  plain: `<nav aria-label="Site">${list}</nav>${body}`,
}

for (const width of [390, 1000]) {
  await probe(`folded nav at ${width}`, async ({ page, blank, see, engine }) => {
    const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
    const state = () => page.evaluate(() => {
      const e = document.activeElement, m = document.querySelector('#site-menu'), d = document.querySelector('details')
      return { focus: e === document.body ? 'body' : e.textContent.trim().slice(0, 30), open: m?.hasAttribute('popover') ? m.matches(':popover-open') : d ? d.open : undefined, hash: location.hash, y: Math.round(scrollY) }
    })
    const press = async (key, label) => { await page.keyboard.press(key); await page.waitForTimeout(250); see(label, await state()) }
    for (const [name, html] of Object.entries(shapes)) {
      await blank(`<meta name="viewport" content="width=device-width">${html}`)
      console.log(`  -- ${name}`)
      see('nav box at rest', await page.evaluate(() => { const n = document.querySelector('nav'), r = n.getBoundingClientRect(), s = getComputedStyle(n); return { display: s.display, visible: n.checkVisibility(), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), border: s.borderTopStyle } }))
      await press(tab, 'Tab 1')
      if (name !== 'plain' && !(name === 'popover' && width === 1000)) {
        await press('Enter', 'Enter on the control')
        if (engine === 'chromium') {
          const c = await page.context().newCDPSession(page)
          const { nodes } = await c.send('Accessibility.getFullAXTree')
          see('control in tree', nodes.filter((n) => n.name?.value === 'Menu' && !n.ignored && n.role.value !== 'StaticText').map((n) => [n.role.value, n.properties?.find((p) => p.name === 'expanded')?.value.value]))
        }
        if (name === 'popover') see('open box', await page.evaluate(() => { const r = document.querySelector('nav').getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round) }))
        await press(tab, 'Tab into list')
      }
      await press('Enter', 'Enter on "Method"')
      see('target under the open list?', await page.evaluate(() => { const h = document.querySelector('#method').getBoundingClientRect(), n = document.querySelector('nav'); return { headingTop: Math.round(h.top), covered: n.contains(document.elementFromPoint(h.x + 5, h.y + 5)) } }))
      await press(tab, 'Tab after following')
      await press('Escape', 'Escape')
      await press(tab, 'Tab after Escape')
    }
    // Escape straight after following, with no Tab between, and an open popover carried to a wide window.
    if (width === 390) {
      await blank(`<meta name="viewport" content="width=device-width">${shapes.popover}`)
      console.log('  -- popover: follow, then Escape at once')
      await press(tab, 'Tab 1'); await press('Enter', 'Enter'); await press(tab, 'Tab'); await press('Enter', 'follow'); await press('Escape', 'Escape'); await press(tab, 'Tab')
      await blank(`<meta name="viewport" content="width=device-width">${shapes.popover}`)
      console.log('  -- popover: Escape with focus still in the list')
      await press(tab, 'Tab 1'); await press('Enter', 'Enter'); await press(tab, 'Tab'); await press('Escape', 'Escape')
      await blank(`<meta name="viewport" content="width=device-width">${shapes.popover}`)
      await page.click('button')
      await page.setViewportSize({ width: 1000, height: 700 })
      see('opened narrow, then widened', { ...(await state()), buttonShown: await page.locator('button').isVisible(), position: await page.$eval('nav', (n) => getComputedStyle(n).position) })
    }
  }, { viewport: { width, height: 700 } })
}
