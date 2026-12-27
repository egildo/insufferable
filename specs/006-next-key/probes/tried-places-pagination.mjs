// Scout's trial of elements/places.md, Pagination. The override is the plan's rules in a style element.
//   node probes/tried-places-pagination.mjs
//   COPY=<a copy with places-ready.patch built> node probes/tried-places-pagination.mjs   serves that stylesheet, and no override
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'
import { contrast } from '../../../src/color.ts'

const copy = process.env.COPY
const fix = `<style>@layer ins.components {
  ul.pagination > li > :is(a, button):where([aria-current=page]):where(:hover, :active) { --_ins-pagination-item-background-color: var(--ins-color-accent) }
  ul.pagination > li > :is(a, button):where([aria-current=page]):where(:disabled, [aria-disabled=true]) { --_ins-pagination-item-color: var(--ins-color-text-disabled); --_ins-pagination-item-background-color: var(--ins-color-line) }
  ul.pagination > li > :is(a, button) { inline-size: auto }
  @media (forced-colors: active) { ul.pagination > li > [aria-current=page] { text-decoration: underline 3px } }
}</style>`
const icon = (n) => `<insufferable-icon name="${n}"></insufferable-icon>`
const script = '<script type="module" src="/dist/components/icon.js"></script>'
const row = (items) => `<ul class="pagination">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`
const all = `<button type="button" id="alone" aria-label="Close">${icon('x')}</button><a id="plain" href="?z">plain link</a>`
  + row([`<button type="button" id="arrow" aria-label="Previous page">${icon('chevron-left')}</button>`, '<button type="button" id="other">1</button>', '<button type="button" id="current" aria-current="page">2</button>', '<button type="button" id="off-current" aria-current="page" aria-disabled="true">3</button>', '<button type="button" id="really-off" aria-current="page" disabled>3</button>', '<button type="button" id="big">1000</button>'])
  + row([`<a href="?p=1" id="link-arrow" aria-label="Previous page">${icon('chevron-left')}</a>`, `<a href="?p=old" id="old" aria-label="Previous page" aria-disabled="true">${icon('chevron-left')}</a>`, `<a role="link" aria-disabled="true" id="off" aria-label="Previous page">${icon('chevron-left')}</a>`, '<a href="?p=2" id="link-current" aria-current="page">2</a>', '<a href="?p=3" id="link-other">3</a>']) + script
const hex = (c) => `#${c.match(/[\d.]+/g).slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
const open = async (blank, page, after) => {
  if (copy) await page.unroute('**/dist/insufferable.css')
  if (copy && after) await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: readFileSync(`${copy}/dist/insufferable.css`, 'utf8') }))
  await page.goto('about:blank'); await blank((after && !copy ? fix : '') + all)
  await page.waitForFunction(() => customElements.get('insufferable-icon')); await page.evaluate(() => document.fonts.ready)
}
const look = (page, id) => page.$eval(`#${id}`, (e) => { const s = getComputedStyle(e); return [s.color, s.backgroundColor] })
const ratio = async (page, id) => { const [ink, ground] = await look(page, id); return ground.startsWith('rgba') ? 'clear' : Number(contrast(hex(ink), hex(ground)).toFixed(2)) }
const size = (page, id) => page.$eval(`#${id}`, (e) => [e.offsetWidth, e.offsetHeight, Math.round(e.firstElementChild?.getBoundingClientRect().width ?? 0)])
const styles = (page, id) => page.$eval(`#${id}`, (e) => { const s = getComputedStyle(e); return Object.fromEntries([...s].filter((p) => !p.startsWith('--')).map((p) => [p, s.getPropertyValue(p)])) })

await probe('pagination', async ({ page, blank, expect, see }) => {
  const kept = {}
  for (const after of [false, true]) {
    const t = after ? 'after' : 'before'
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme }); await open(blank, page, after)
      const got = []
      for (const id of ['current', 'link-current']) {
        await page.mouse.move(900, 600); const rest = await ratio(page, id)
        await page.hover(`#${id}`); const hover = await ratio(page, id); await page.mouse.down(); const down = await ratio(page, id); await page.mouse.move(900, 600); await page.mouse.up()
        got.push([rest, hover, down])
      }
      await page.focus('#current'); await page.keyboard.down(' '); const space = await ratio(page, 'current'); await page.keyboard.up(' ')
      see(`${t} ${scheme}: button, link [rest, pointed, pressed]; Space held`, [...got, space])
      await page.mouse.move(900, 600)
      const rest = await look(page, 'off-current'); await page.hover('#off-current', { force: true }); const over = await look(page, 'off-current')
      see(`${t} ${scheme}: current+aria-disabled [rest ratio, pointed ratio], disabled attr`, [await ratio(page, 'off-current'), JSON.stringify(rest) === JSON.stringify(over) ? 'unchanged by pointer' : 'changes', await ratio(page, 'really-off')])
      await page.mouse.move(900, 600); const clear = await look(page, 'link-other'); await page.hover('#link-other')
      expect(`${t} ${scheme}: control, another page takes a ground under the pointer`, (await look(page, 'link-other'))[1] !== clear[1], true)
      if (after) expect(`after ${scheme}: current page readable rest, pointed, pressed, Space`, [...got.flat(), space].every((r) => r >= 4.5), true)
    }
    await open(blank, page, after); await page.mouse.move(900, 600)
    kept[t] = { alone: await size(page, 'alone'), plain: await styles(page, 'plain'), big: await size(page, 'big') }
    see(`${t}: [width, height, icon] button arrow, link arrow, bare link, 1000`, [await size(page, 'arrow'), await size(page, 'link-arrow'), await size(page, 'off'), await size(page, 'big')])
    const a = await styles(page, 'old'), b = await styles(page, 'off')
    if (after) see('old markup (href) against new (no href), computed properties that differ', Object.keys(a).filter((k) => a[k] !== b[k]).map((k) => `${k}: ${a[k]} -> ${b[k]}`))
    for (const id of ['old', 'off']) {
      await open(blank, page, after); await page.$eval(`#${id}`, (e) => e.click()); await page.waitForTimeout(300)
      see(`${t}: press ${id}, address`, page.url().split('/').pop())
    }
    await open(blank, page, after)
    const stops = []; await page.focus('#link-arrow'); for (let i = 0; i < 2; i++) { await page.keyboard.press(page.context().browser().browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab'); stops.push(await page.evaluate(() => document.activeElement.id)) }
    see(`${t}: Tab from the link arrow`, stops)
    see(`${t}: links named Previous page, disabled`, [await page.getByRole('link', { name: 'Previous page', disabled: true }).count(), await page.locator('ul').nth(1).ariaSnapshot()])
  }
  expect('neighbour: a lone icon button keeps its box', kept.after.alone, kept.before.alone)
  expect('neighbour: a plain link is drawn the same', kept.after.plain, kept.before.plain)
  expect('a four-figure page is no narrower than before', kept.after.big, kept.before.big)
}, { viewport: { width: 1000, height: 700 } })

await probe('pagination: disabled on the button just pressed', async ({ page, blank, expect }) => {
  for (const [how, focus] of [['disabled', 'BODY'], ['aria-disabled', 'previous']]) {
    await blank(row(['<button type="button" id="previous">‹</button>', '<button type="button">1</button>']))
    await page.evaluate((how) => { previous.onclick = () => previous.setAttribute(how, 'true') }, how)
    await page.focus('#previous'); await page.keyboard.press('Enter'); await page.waitForTimeout(200)
    expect(`${how}: where the focus is`, await page.evaluate(() => document.activeElement.id || document.activeElement.tagName), focus)
  }
})

for (const colorScheme of ['light', 'dark']) await probe(`pagination in forced colours, ${colorScheme}`, async ({ page, blank, see, expect }) => {
  for (const after of [false, true]) {
    await open(blank, page, after); await page.mouse.move(900, 600)
    const of = (id) => page.$eval(`#${id}`, (e) => { const s = getComputedStyle(e); return [s.color, s.backgroundColor, s.textDecorationLine] })
    const got = {}; for (const id of ['link-current', 'link-other', 'off', 'old', 'current', 'other', 'off-current']) got[id] = await of(id)
    see(after ? 'after' : 'before', got)
    if (after) { await page.hover('#link-current'); expect('underlined at rest and under the pointer', [got['link-current'][2], (await of('link-current'))[2], got['link-other'][2]], ['underline', 'underline', 'none']) }
  }
}, { engines: ['chromium', 'firefox'], forcedColors: 'active', colorScheme, viewport: { width: 1000, height: 700 } })
