// The calendar plan, each failing case as written, shipped then changed; then the document's new example, run as copied.
//   node tried-values-calendar.mjs
import { tmpdir } from 'node:os'
import { probe } from './browser.mjs'
import { copy, served, has } from './tried-values-copy.mjs'

const at = copy(['*calendar*'])
if (!has(at, 'dist/components/calendar.js', 'A month button keeps the focus')) throw new Error('the change is not in the served file')
const md = (await import('node:fs')).readFileSync(`${at}/src/components/calendar.md`, 'utf8')
const example = md.slice(md.indexOf('## Beside a date field')).match(/```html\n([\s\S]*?)```/)[1]
const scripts = '<script type="module" src="/dist/components/icon.js"></script><script type="module" src="/dist/components/calendar.js"></script>'
const cal = `<input id="before"><insufferable-calendar id="c" previous="Previous" next="Next" value="2026-11-12"></insufferable-calendar><input id="after">${scripts}`

await probe('calendar', async ({ page, base, blank, see, expect, engine }) => {
  const use = await served(page, at)
  const each = async (name, act, before, after) => { for (const [which, want] of [[false, before], [true, after]]) { use(which); expect(`${name} [${which ? 'changed' : 'shipped'}]`, await act(), want) } }
  const press = async (...keys) => { for (const k of keys) await page.keyboard.press(k) }
  const open = async (h = cal) => { await blank(h); await page.waitForSelector('td > button') }
  const state = () => page.evaluate(() => { const c = document.querySelector('insufferable-calendar'), a = document.activeElement; return [c.getAttribute('month'), c.getAttribute('value'), a.getAttribute('aria-label') === 'Next' ? 'Next' : a.value || a.id] })

  // Real clock (no fixed time): the plan's run day is today
  for (const key of ['Enter', 'Space']) await each(`${key} twice on Next, real clock`, async () => { await open(); await page.focus('header > button:last-child'); await press(key, key); return state() }, ['2026-12', '2026-12-27', '2026-12-27'], ['2027-01', '2026-11-12', 'Next'])
  if (engine !== 'webkit') await each('Next reached by Tab, Enter twice', async () => { await open(); await page.focus('#before'); await press('Tab', 'Tab', 'Enter', 'Enter'); return state() }, ['2026-12', '2026-12-27', '2026-12-27'], ['2027-01', '2026-11-12', 'Next'])
  await each('mouse: two clicks on Next', async () => { await open(); await page.click('header > button:last-child'); await page.click('header > button:last-child'); return (await state()).slice(0, 2) }, ['2027-01', '2026-11-12'], ['2027-01', '2026-11-12'])
  await each('Down, Tab, Shift+Tab', async () => { await open(); await page.focus('td > button[value="2026-11-12"]'); await press('ArrowDown', 'Tab', 'Shift+Tab'); return (await state())[2] }, '2026-11-12', '2026-11-19')
  await each('tab stop after Down', async () => { await open(); await page.focus('td > button[value="2026-11-12"]'); await press('ArrowDown'); return page.$$eval('td > button[tabindex="0"]', (a) => a.map((b) => b.value)) }, ['2026-11-12'], ['2026-11-19'])
  await each('Page Down from a day, focus', async () => { await open(); await page.focus('td > button[value="2026-11-12"]'); await press('PageDown'); return (await state())[2] }, '2026-12-12', '2026-12-12')

  // The document says what is inside is seen until the script arrives
  use(true); await blank(example.replace(/<script[\s\S]*<\/script>/, ''), { css: true }); expect('before the script: the sentence shows', await page.getByText('Type the date in the field above.').isVisible(), true)

  // The new example, as copied from the patched document
  const ex = async () => { use(true); await open(example + scripts); await page.waitForTimeout(100) }
  const got = () => page.evaluate(() => [on.value, month.getAttribute('value'), month.getAttribute('month')])
  await ex(); await page.click('td > button[value="2026-11-20"]'); expect('example: click a day', await got(), ['2026-11-20', '2026-11-20', '2026-11'])
  await page.click('header > button:last-child'); await page.click('td > button[value="2026-12-03"]'); expect('example: next month, click', await got(), ['2026-12-03', '2026-12-03', '2026-12'])
  await page.fill('#on', '2026-11-05'); await page.locator('#on').dispatchEvent('change'); expect('example: field typed', await got(), ['2026-11-05', '2026-11-05', '2026-11'])
  await page.evaluate(() => on.form.reset()); see('example: after form.reset() [field, calendar value, month]', await got())
  use(true); await open('<style>body{margin:0}</style>' + example.replace('max="2026-12-31" previous', 'max="2026-12-15" previous') + scripts); await page.click('header > button:last-child'); await page.click('td > button[value="2026-12-20"]', { force: true }); expect('example: a day out of range leaves the field', (await got())[0], '')
  await ex(); await page.focus('td > button[value="2026-11-01"]'); await press('ArrowRight', 'Enter'); expect('example: keys choose', (await got())[0], '2026-11-02')
  use(true); await page.goto(`${base}/dev/calendar.html`, { waitUntil: 'networkidle' }); await page.click('#month td > button[value="2026-11-20"]'); expect('dev/calendar.html: beside a field', await page.inputValue('#on'), '2026-11-20')

  // Neighbours: the sheets that reach the calendar, or that it reaches
  for (const name of ['table', 'button', 'pagination']) {
    const shots = []
    for (const which of [false, false, true]) { use(which); await page.goto(`${base}/dev/${name}.html`, { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready); shots.push(await page.screenshot({ fullPage: true, animations: 'disabled' })) }
    if (!shots[0].equals(shots[1])) see(`dev/${name}.html`, 'shipped differs from itself: no verdict from pixels')
    else expect(`neighbour dev/${name}.html: same pixels`, shots[0].equals(shots[2]), true)
  }
  // Ordinary colours: hover and focus on a plain day, the chosen day and today
  const looks = async (which) => { use(which); await open('<style>body{margin:0;padding:20px}</style>' + cal.replace('2026-11-12', '2026-12-15')); const out = []; for (const day of ['2026-12-15', '2026-12-16', '2026-12-27']) { const b = page.locator(`td > button[value="${day}"]`); await b.hover(); out.push(await b.screenshot({ animations: 'disabled' })); await page.mouse.move(700, 500); await b.focus(); await press('Shift'); out.push(await b.screenshot({ animations: 'disabled' })) } return out }
  const hovered = async (which) => { await looks(which); const d = page.locator('td > button[value="2026-12-16"]'); await d.hover(); return d.evaluate((e) => { const s = getComputedStyle(e); return [s.borderTopStyle, s.borderTopWidth, s.borderTopColor, s.borderTopLeftRadius, s.backgroundColor] }) }
  const a = await looks(false), b = await looks(true)
  see('computed border and ground of a plain day under the pointer [shipped, changed]', [await hovered(false), await hovered(true)])
  see('plain day hovered: [pixels that differ, largest channel step]', await page.evaluate(async ([x, y]) => { const read = async (s) => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }; const p = await read(x), q = await read(y); let n = 0, max = 0; for (let i = 0; i < p.length; i += 4) { const d = Math.max(...[0, 1, 2].map((k) => Math.abs(p[i + k] - q[i + k]))); if (d) n++; max = Math.max(max, d) } return [n, max] }, [a[2].toString('base64'), b[2].toString('base64')]))
  expect('hover and focus of chosen, plain, today: same pixels', a.map((s, n) => s.equals(b[n])), [true, true, true, true, true, true])
})

// The marks in forced colours with the kit as the plan leaves it, and again with the shared ring rule of
// notes/elements/forced-colours.md, which is not part of this plan. A day is boxed if its box differs from no paint.
const ring = '@layer ins.tokens, ins.base, ins.components, ins.forced; @layer ins.forced { @media (forced-colors: active) { :not(:focus-visible, :has(:focus-visible), :user-invalid, [aria-invalid=true]) { outline-style: none } } }'
await probe('calendar, forced colours', async ({ page, blank, see, expect, engine }) => {
  const use = await served(page, at)
  for (const which of [false, true]) for (const [rule, css] of [['', ''], [', with the ring rule', ring]]) {
    use(which); await blank(`<style>${css}</style>` + cal.replace('2026-11-12', '2026-12-15')); await page.waitForSelector('td > button')
    const paint = await page.evaluate(() => ['15', '16', '27'].map((d) => { const s = getComputedStyle(document.querySelector(`td > button[value="2026-12-${d}"]`)); return `border ${s.borderTopStyle} ${s.borderTopWidth}, outline ${s.outlineStyle} ${s.outlineWidth}` }))
    const name = `${which ? 'changed' : 'shipped'}${rule}`
    see(`${name} [chosen, plain, today]`, paint)
    if (which) expect(`${name}: a plain day has no box, as the document says`, /border none .*outline none/.test(paint[1]), true)
    await page.locator('insufferable-calendar').screenshot({ path: `${process.env.SHOTS ?? tmpdir()}/cal-${which}-${css ? 'ring-' : ''}${engine}.png` })
  }
}, { engines: ['chromium', 'firefox'], forcedColors: 'active' })
