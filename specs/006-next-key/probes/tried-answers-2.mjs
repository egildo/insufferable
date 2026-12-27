// A second hand tries the segmented and choices plans of elements/answers.md: the failing case, the change, the control, neighbours, and what the plan did not try.
import { probe } from './browser.mjs'
import { use, copy, run } from './tried-answers-2-copy.mjs'

const radios = (words, name, checked = 0) => words.map((w, i) => `<label><input type="radio" name="${name}" ${i === checked ? 'checked' : ''}> ${w}</label>`).join('')
const seg = (words, name, attrs = '') => `<fieldset class="segmented" ${attrs}><legend>Q</legend>${radios(words, name)}</fieldset>`
const five = ['Names', 'Lines', 'CSV', 'Refs', 'Ids']
const de = ['Tagesansicht', 'Wochenansicht', 'Monatsansicht']
const long = 'section.paragrafi_introduttivi_della_sottosezione'
const row = (type, v, t, d, attrs = '') => `<label><input type="${type}" name="${type === 'radio' ? 'scope' : v}" value="${v}" ${attrs}> <span>${t}</span> <small><code>${d}</code></small> <data value="4">4</data></label>`
const choices = (rows) => `<fieldset class="choices"><legend>Amend</legend>${rows}</fieldset>`
const asWritten = row('radio', 'this', 'This paragraph', '#riepilogo-s1-p2', 'checked') + row('radio', 'every', 'Everywhere', 'section &gt; p', 'disabled') + row('radio', 'class', 'By class', long)

const places = (page) => page.$$eval('fieldset.segmented', (all) => all.map((f) => {
  const c = f.getBoundingClientRect(), l = [...f.querySelectorAll(':scope > label')].map((x) => x.getBoundingClientRect())
  return { w: Math.round(c.width), rows: new Set(l.map((r) => Math.round(r.y))).size, past: l.map((r) => Math.max(0, Math.round(r.right - c.right))) }
}))
const clipped = async (page) => (await places(page)).map((g) => g.past.filter((p) => p > 0).length)

await probe('segmented and choices, a second hand', async ({ page, base, blank, engine, see, expect }) => {
  for (const side of ['before', 'after']) {
    await use(page, side)
    console.log(`  -- ${side}`)
    await page.setViewportSize({ width: 900, height: 700 })
    // the failing cases as written
    await blank(`<div style="inline-size:207px">${seg(five, 'a')}</div><div style="inline-size:296px">${seg(de, 'b')}</div>`)
    see('207 five / 296 German, px past the edge per segment', await places(page))
    expect('clipped segments', await clipped(page), side === 'before' ? [2, 1] : [0, 0])
    const last = page.locator('fieldset').first().locator('label').last(), box = await last.boundingBox()
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    expect('a pointer on the place of Ids chooses it', await last.locator('input').isChecked(), side === 'after')
    await page.locator('input[name=a]').first().check(); await page.locator('input[name=a]').first().focus()
    for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowRight')
    expect('four arrows reach Ids', await last.locator('input').isChecked(), true)
    // the plan's control: the table of the dev page
    for (const wide of [320, 1100]) {
      await page.setViewportSize({ width: wide, height: 700 })
      await page.goto(`${base}/dev/segmented.html`); await page.evaluate(() => document.fonts.ready)
      see(`table at ${wide}, rows per group`, await page.$$eval('#states fieldset', (all) => all.map((f) => new Set([...f.querySelectorAll('label')].map((l) => Math.round(l.getBoundingClientRect().y))).size)))
    }
    // not in the plan: the same squeeze outside a table
    await page.setViewportSize({ width: 900, height: 700 })
    const prose = 'The shelf by the north wall, where the quinces are kept until they turn from green to yellow and scent the room, and then for a week more.'
    const pair = () => seg(['List', 'Grid'], `n${Math.random()}`)
    await blank(`<div style="inline-size:480px">
      <div id="flex" style="display:flex;gap:8px">${pair()}<span>${prose}</span></div>
      <div id="grid" style="display:grid;grid-template-columns:auto 1fr;gap:8px">${pair()}<span>${prose}</span></div>
      <div id="wrapping" style="display:flex;flex-wrap:wrap;gap:8px">${pair()}<span>${prose}</span></div>
      <div id="block">${pair()}</div>
      <div id="bar" style="display:flex;gap:8px;inline-size:320px"><span>View</span>${seg(['List', 'Grid', 'Map'], 'bar')}<input type="search" aria-label="s"></div>
      <table><tbody><tr><td><div style="display:grid">${pair()}</div></td><td>${prose}</td></tr></tbody></table></div>`)
    see('squeezed: rows and width in flex, grid auto 1fr, wrapping flex, block, bar, div in a cell', (await places(page)).map((g) => `${g.rows}r ${g.w}px past ${Math.max(...g.past)}`))
    expect('rows of the two-choice control: nowrap flex, grid auto 1fr', (await places(page)).slice(0, 2).map((g) => g.rows), [side === 'after' ? 2 : 1, 1])
    // the plan's price, and dot against word
    await blank(`<div style="inline-size:200px">${seg(['By the day the crate came in', 'By grower'], 'p')}</div>`)
    see('200 px, two sentences: rows', (await places(page))[0].rows)
    if (engine !== 'webkit') {
      await page.emulateMedia({ forcedColors: 'none' })
      await blank(seg(['List', 'Grid'], 'w'))
      const plain = await page.$$eval('label', (a) => a.map((l) => Math.round(l.getBoundingClientRect().width)))
      await page.emulateMedia({ forcedColors: 'active' })
      const gap = await page.$$eval('label', (a) => a.map((l) => { const i = l.querySelector('input'), t = i.nextSibling, r = document.createRange(), at = t.textContent.search(/\S/); r.setStart(t, at); r.setEnd(t, at + 1); return Math.round(r.getBoundingClientRect().x - i.getBoundingClientRect().right) }))
      const forced = await page.$$eval('label', (a) => a.map((l) => Math.round(l.getBoundingClientRect().width)))
      see('forced: growth per segment, px', forced.map((w, i) => w - plain[i]))
      see('forced: px between the radio button and its word', gap)
      // neighbour: a radio button and checkbox outside a segmented control (choice.css)
      await blank(`<label><input type="radio" name="o" checked> Lone</label> <label><input type="checkbox"> Box</label> ${choices(row('radio', 'x', 'A', 'b', 'checked'))}`)
      see('forced, neighbours: appearance position opacity', await page.$$eval('input', (a) => a.map((i) => { const s = getComputedStyle(i); return `${s.appearance} ${s.position} ${s.opacity}` })))
      await page.locator('body').screenshot({ path: `${copy}/neighbour-${engine}-${side}.png` })
      await blank(`${seg(['List', 'Grid'], 'g')} ${seg(['List', 'Grid'], 'h', 'disabled')}<p dir="rtl">${seg(['قائمة', 'شبكة'], 'r')}</p>`)
      await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
      await page.screenshot({ path: `${copy}/forced-${engine}-${side}.png`, clip: { x: 0, y: 0, width: 420, height: 200 } })
      await page.emulateMedia({ forcedColors: 'none' })
    }

    // choices
    await blank(`<div style="inline-size:240px">${choices(asWritten)}</div>`)
    see('choices in 240: group width', await page.$eval('fieldset', (f) => Math.round(f.getBoundingClientRect().width)))
    expect('the group keeps to 240', await page.$eval('fieldset', (f) => f.getBoundingClientRect().width <= 240), side === 'after')
    const colours = await page.$$eval('label', (a) => [...a[1].querySelectorAll('span, small, code, data')].map((e) => getComputedStyle(e).color))
    see('disabled row: title, description, code, count', colours)
    expect('the disabled row is one grey', new Set(colours.slice(0, 3)).size === 1, side === 'after')
    // control and neighbour: ordinary checkbox rows and their counts
    await blank(`<div style="inline-size:240px">${choices(row('checkbox', 'n', 'The notes', 'Under the paragraphs', 'checked') + row('checkbox', 'f', 'The figures', 'With their captions'))}</div>`)
    see('ordinary checkbox rows: group, rows, counts', await page.$$eval('fieldset, label, data', (a) => a.map((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)}` }).join(' ')))
    // not in the plan: the same group as wide as its words allow, and squeezed beside prose
    const g = choices(row('radio', 's', 'By name', '#riepilogo-s1-p2') + row('radio', 't', 'By class', long))
    await blank(`<div style="inline-size:480px"><div style="display:flex;gap:8px">${g}<span>${prose}</span></div><table><tbody><tr><td>${g}</td><td>${prose}</td></tr></tbody></table></div><div style="inline-size:900px">${g}</div>`)
    see('squeezed choices: group width and description heights (flex, table, roomy)', await page.$$eval('fieldset', (a) => a.map((f) => `${Math.round(f.getBoundingClientRect().width)}px [${[...f.querySelectorAll('small')].map((s) => Math.round(s.getBoundingClientRect().height))}]`)))
    await page.screenshot({ path: `${copy}/squeezed-${engine}-${side}.png` })
    // the dev page in its narrow box
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto(`${base}/dev/choices.html`)
    see('dev/choices.html at 320: page scroll width', await page.evaluate(() => document.documentElement.scrollWidth))
  }
})

console.log(`\ncopy and screenshots: ${copy}`)
const t = run('pnpm', ['test']); console.log(t.split('\n').filter((l) => /^ℹ (tests|pass|fail)/.test(l)).join('\n'))
