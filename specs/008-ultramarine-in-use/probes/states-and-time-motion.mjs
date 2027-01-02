// What moves, frame by frame: drawers closing, a toast arriving, late results, a popover and a menu at each edge,
// a dialog closing, a tab changing. node … <folder> [engine…]
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const [folder, ...engines] = process.argv.slice(2); mkdirSync(folder, { recursive: true })
// The place of an element in each of the next frames, written only when it changes.
const watch = (page, selector, ms = 500) => page.evaluate(([selector, ms]) => new Promise((done) => {
  const out = [], t0 = performance.now(); let last = ''
  const tick = () => { const now = selector.split('|').map((s) => { const e = document.querySelector(s); if (!e) return 'gone'; const r = e.getBoundingClientRect(), c = getComputedStyle(e)
        return c.display === 'none' ? 'none' : [r.x, r.y, r.width, r.height].map(Math.round).join(',') + (c.opacity === '1' ? '' : ` o${(+c.opacity).toFixed(1)}`) }).join(' / ')
    if (now !== last) { out.push(`${Math.round(performance.now() - t0)}ms ${now}`); last = now }
    performance.now() - t0 < ms ? requestAnimationFrame(tick) : done(out) }
  tick()
}), [selector, ms])
const short = (a) => a.length > 7 ? [...a.slice(0, 4), `… ${a.length - 6} more`, ...a.slice(-2)] : a

await probe('motion', async ({ page, base, blank, see, engine }) => {
  await page.setViewportSize({ width: 900, height: 700 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(base + '/dev/drawer.html'); await page.evaluate(() => document.fonts.ready)
  for (const id of ['filters', 'notes']) {
    await page.click(`[commandfor=${id}][command=show-modal]`); await page.waitForTimeout(700)
    const parts = `#${id}|#${id} :is(h2,h3)|#${id} :is(footer button, button:last-of-type)`
    see(`drawer ${id} open`, await page.evaluate((s) => s.split('|').map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(',') }).join(' / '), parts))
    const w = watch(page, parts); await page.waitForTimeout(30); await page.keyboard.press('Escape'); see(`drawer ${id} closing`, short(await w))
    await page.click(`[commandfor=${id}][command=show-modal]`); await page.waitForTimeout(700)
    await page.screenshot({ path: `${folder}/${engine}-${id}-0.png` })
    await page.keyboard.press('Escape'); await page.waitForTimeout(60); await page.screenshot({ path: `${folder}/${engine}-${id}-1.png` }); await page.waitForTimeout(600)
  }
  await page.goto(base + '/dev/toast.html'); await page.evaluate(() => document.fonts.ready)
  let w = watch(page, '.toast'); await page.click('#saved'); see('toast arriving', short(await w))
  w = watch(page, '.toast'); await page.click('#copied'); see('toast replaced', short(await w))

  await page.goto(base + '/dev/combobox.html'); await page.evaluate(() => document.fonts.ready)
  const city = page.locator('input[name=city]'); await city.focus()
  const listSel = await page.evaluate(() => { const i = document.querySelector('input[name=city]'); return '#' + i.getAttribute('aria-controls') })
  see('list', listSel)
  for (const key of ['T', 'r', 'i', 'x']) { w = watch(page, listSel, 450); await page.keyboard.type(key); see(`late results after ${key}`, await w); await page.screenshot({ path: `${folder}/${engine}-city-${key}.png` }) }

  await page.goto(base + '/dev/tabs.html'); await page.evaluate(() => document.fonts.ready)
  const strip = page.locator('insufferable-tabs').first(); await strip.scrollIntoViewIfNeeded()
  const read = () => strip.evaluate((s) => ({ scrollY, page: document.documentElement.scrollHeight, strip: Math.round(s.getBoundingClientRect().top), tabs: [...s.querySelectorAll('button')].map((b) => [Math.round(b.getBoundingClientRect().left), Math.round(b.getBoundingClientRect().width)].join('+')) }))
  see('tabs before', await read()); await strip.locator('button').nth(1).click(); await page.waitForTimeout(200); see('tabs after', await read())

  // a popover and a menu by each corner of a phone
  await page.setViewportSize({ width: 390, height: 700 })
  const corners = { tl: 'top:4px;left:4px', tr: 'top:4px;right:4px', bl: 'bottom:4px;left:4px', br: 'bottom:4px;right:4px' }
  await blank(`<script type="module" src="/dist/components/menu.js"></script>` + Object.entries(corners).map(([k, at]) =>
    `<button style="position:fixed;${at}" commandfor="p${k}" command="toggle-popover">Info</button><div id="p${k}" popover role="group" aria-label="p"><p>Quince paste keeps for a year in a cool, dark place, wrapped in paper.</p></div>
     <button style="position:fixed;${at.replace('4px', '50px')}" commandfor="m${k}" command="toggle-popover">More</button><insufferable-menu id="m${k}" popover><button>Rename the batch</button><button>Move to the pantry</button><button>Delete</button></insufferable-menu>`).join(''))
  await page.waitForTimeout(300)
  for (const k of Object.keys(corners)) for (const kind of ['p', 'm']) {
    w = watch(page, `#${kind}${k}`, 250); await page.click(`[commandfor=${kind}${k}]`); const got = await w
    const btn = await page.locator(`[commandfor=${kind}${k}]`).boundingBox()
    see(`${kind === 'p' ? 'popover' : 'menu'} ${k} button ${[btn.x, btn.y, btn.width, btn.height].map(Math.round)}`, got)
    await page.screenshot({ path: `${folder}/${engine}-edge-${kind}${k}.png` }); await page.keyboard.press('Escape'); await page.waitForTimeout(150)
  }
}, { engines: engines.length ? engines : ['chromium'] })
