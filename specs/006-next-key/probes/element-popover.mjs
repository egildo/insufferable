// Does the rule that places a popover, shared with the menu, serve in a small window? The control is the shipped rule.
// ROWS=<file> writes every box as JSON. The run takes over ten minutes when other probes hold the browsers.
import { writeFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const both = ':is(div, section)[popover], insufferable-menu'
const scroll = 'box-sizing: border-box; max-block-size: 100%; overflow: auto;'
const wide = 'min-inline-size: min(16rem, calc(100vw - 1rem));'
const more = 'position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline, block-end, block-start;'
// 100% is the height of the cell that position-area gives, and the margins of 5px each side are outside it.
const cell = 'box-sizing: border-box; max-block-size: calc(100% - 2 * var(--ins-space-1)); overflow: auto;'
const window_ = 'box-sizing: border-box; max-block-size: calc(100dvh - 2 * var(--ins-space-1)); overflow: auto;'
export const cures = {
  shipped: '',
  'percent, margins forgotten': `${both} { ${scroll} }`,
  percent: `${both} { ${cell} }`,
  'percent+order': `${both} { ${cell} position-try-order: most-block-size; }`,
  'percent+floor': `${both} { ${cell} min-block-size: min(20rem, calc(100dvh - 2 * var(--ins-space-1))); }`,
  'window-cap': `${both} { ${window_} }`,
  'window-cap+min': `${both} { ${window_} ${wide} }`,
  'window-cap+min+fallbacks': `${both} { ${window_} ${wide} ${more} }`,
  sheet: `@media (max-width: 30rem), (max-height: 30rem) { ${both} { box-sizing: border-box; position-area: none; position-try-fallbacks: none; inset: 0; margin: auto; inline-size: fit-content; block-size: fit-content; max-inline-size: calc(100% - 1rem); max-block-size: calc(100% - 1rem); overflow: auto; } }`,
}
const wrap = 'insufferable-menu > button { white-space: normal; }'

const words = 'A batch is what goes into the pan at one time, and it is never more than four kilos of fruit.'
const panel = `<div id="p" popover><p>${words}</p><p>${words}</p><p>${words}</p><button type="button">Send</button></div>`
const menu = `<insufferable-menu id="p" popover>${Array.from({ length: 9 }, (_, i) => `<button type="button">Send reminder number ${i} (no address)</button>`).join('')}</insufferable-menu>`
const elements = { popover: [panel, ''], menu: [menu, ''], 'menu wrapping': [menu, wrap] }
const sizes = [[1280, 800], [390, 700], [320, 256]]

// Opens one popover from a button at a line and a height, focuses its last control, measures.
const measure = async ([html, css, line, height, dir]) => {
  const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  document.documentElement.dir = dir
  document.getElementById('extra').textContent = css
  const top = { top: '0px', middle: 'calc(50dvh - 1.5rem)', low: 'calc(100dvh - 11rem)', bottom: 'calc(100dvh - 3rem)' }[height]
  document.getElementById('stage').innerHTML = `<div style="position:absolute;inset-inline:8px;top:${top};display:flex;justify-content:${line}"><button id="o" type="button" commandfor="p" command="toggle-popover">Do</button></div>${html}`
  const opener = document.getElementById('o'), pop = document.getElementById('p')
  opener.click()
  await frame()
  const last = pop.querySelector(':scope > button:last-child')
  last.focus()
  await frame()
  const r = pop.getBoundingClientRect(), b = last.getBoundingClientRect(), o = opener.getBoundingClientRect()
  const W = document.documentElement.clientWidth, H = document.documentElement.clientHeight
  const hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)
  return {
    box: [r.left, r.top, r.width, r.height].map(Math.round),
    outside: r.left < -0.5 || r.top < -0.5 || r.right > W + 0.5 || r.bottom > H + 0.5,
    press: b.left >= -0.5 && b.top >= -0.5 && b.right <= W + 0.5 && b.bottom <= H + 0.5 && !!hit && last.contains(hit),
    scrolls: pop.scrollHeight > pop.clientHeight + 1,
    up: r.bottom <= o.top + 1,
    covers: r.left < o.right && r.right > o.left && r.top < o.bottom && r.bottom > o.top,
  }
}

const rows = []
await probe('popover and menu: the boxes', async ({ page, blank, engine, see, expect }) => {
  const got = {}
  for (const [w, h] of sizes) {
    await page.setViewportSize({ width: w, height: h })
    await blank('<style id="extra"></style><div id="stage"></div>')
    for (const [cure, style] of Object.entries(cures))
      for (const [name, [html, css]] of Object.entries(elements))
        for (const dir of ['ltr', 'rtl'])
          for (const height of ['top', 'middle', 'low', 'bottom'])
            for (const line of ['start', 'center', 'end']) {
              const m = await page.evaluate(measure, [html, style + css, line, height, dir])
              got[`${w}|${cure}|${name}|${dir} ${height} ${line}`] = m
              rows.push({ engine, size: `${w}x${h}`, cure, name, dir, height, line, ...m })
            }
  }
  for (const cure of Object.keys(cures))
    for (const name of Object.keys(elements)) {
      const of = (w) => Object.entries(got).filter(([k]) => k.startsWith(`${w}|${cure}|${name}|`))
      const tally = sizes.map(([w]) => `${w}: out ${of(w).filter(([, m]) => m.outside).length}, unpressable ${of(w).filter(([, m]) => !m.press).length}, covers ${of(w).filter(([, m]) => m.covers).length}, up ${of(w).filter(([, m]) => m.up).length}`)
      const moved = of(1280).filter(([k, m]) => `${m.box}` !== `${got[k.replace(`|${cure}|`, '|shipped|')].box}`).map(([k]) => k.split('|')[3])
      const count = (w, what) => of(w).filter(([, m]) => what(m)).length
      if (cure === 'shipped') expect(`${name}, shipped: outside the window at 320 and at 1280`, [count(320, (m) => m.outside) > 0, count(1280, (m) => m.outside)], [true, 0])
      if (cure.startsWith('window-cap')) expect(`${name}, ${cure}: outside or unpressable anywhere, moved at 1280`, [sizes.reduce((n, [w]) => n + count(w, (m) => m.outside || !m.press), 0), moved.length], [0, 0])
      if (cure === 'percent') expect(`${name}, percent: moves what was well at 1280`, moved.length > 0, true)
      see(`  ${cure} / ${name}, at 320: narrowest, tallest`, [Math.min(...of(320).map(([, m]) => m.box[2])), Math.max(...of(320).map(([, m]) => m.box[3]))])
      see(`${cure} / ${name}`, `${tally.join(' | ')} | moved at 1280: ${moved.length}${moved.length ? ` (${moved.slice(0, 3).join('; ')})` : ''}`)
    }
})
writeFileSync(process.env.ROWS ?? '/dev/null', JSON.stringify(rows))

// Can scrolling a long page, or the focus moving by key, reach what lies below the window? Then the smaller matters.
const nine = `<insufferable-menu id="m" popover>${Array.from({ length: 9 }, (_, i) => `<button type="button">Send reminder number ${i} (no address)</button>`).join('')}</insufferable-menu>`
const state = () => {
  const m = document.querySelector('[popover]:popover-open'), a = document.activeElement
  const r = m?.getBoundingClientRect(), f = a.getBoundingClientRect()
  return { scrollY: Math.round(scrollY), pop: r && [Math.round(r.top), Math.round(r.bottom)], button: Math.round(document.getElementById('o').getBoundingClientRect().top), focus: [Math.round(f.top), Math.round(f.bottom)] }
}
await probe('popover and menu: a long page, and the smaller matters', async ({ page, blank, see, expect, engine }) => {
  await page.setViewportSize({ width: 320, height: 256 })
  for (const [name, html] of [['menu', nine], ['popover', panel.replace('id="p"', 'id="m"')]]) {
    await blank(`<div style="block-size:600px"></div><button id="o" type="button" commandfor="m" command="toggle-popover">Do</button>${html}<div style="block-size:1500px"></div><script type="module" src="/dist/components/menu.js"></script>`)
    await page.waitForFunction(() => customElements.get('insufferable-menu'))
    await page.evaluate(() => scrollTo(0, 500))
    await page.focus('#o')
    await page.keyboard.press(name === 'menu' ? 'ArrowUp' : 'Enter')
    if (name === 'popover') await page.keyboard.press('Tab')
    // WebKit passes over buttons on a bare Tab.
    if (name === 'popover' && !(await page.evaluate(() => !!document.activeElement.closest('[popover]')))) await page.focus('#m > button')
    await page.waitForTimeout(300)
    const opened = await page.evaluate(state)
    see(`${name}, long page, opened and last item focused`, opened)
    // WebKit scrolls the page to the focused item of a placed popover; Chromium and Firefox leave it where it is.
    expect(`${name}: focus by key brings the control into the window`, opened.focus[0] >= 0 && opened.focus[1] <= 256, engine === 'webkit')
    if (engine !== 'webkit') {
      await page.mouse.move(100, 200)
      await page.mouse.wheel(0, 200)
      await page.waitForTimeout(400)
      const wheeled = await page.evaluate(state)
      see('  a wheel turned over it, 200', wheeled)
      expect('  the wheel brings the control into the window', wheeled.focus[0] >= 0 && wheeled.focus[1] <= 256, true)
      await page.evaluate(() => scrollTo(0, 500))
    }
    for (const by of [150, 300]) {
      await page.evaluate((y) => scrollBy(0, y), by)
      await page.waitForTimeout(200)
      see(`  after scrolling ${by} more`, await page.evaluate(state))
    }
  }

  // Firefox, the menu at the end of the line.
  await blank(`<div style="display:flex;justify-content:end"><button id="o" type="button" commandfor="m" command="toggle-popover">Do</button></div>${nine}`)
  await page.click('#o'); await page.waitForTimeout(150)
  see('menu at the end, 320: left and right', await page.$eval('#m', (e) => [e.getBoundingClientRect().left, e.getBoundingClientRect().right].map(Math.round)))

  await page.setViewportSize({ width: 800, height: 600 })
  // The example, inside a form, with its buttons as written and no type.
  await blank(`<form action="/nowhere"><button commandfor="share" command="toggle-popover">Share</button><div id="share" popover aria-labelledby="share-title"><h3 id="share-title">Share the recipe</h3><label>Send to <input type="email" name="to"></label><button class="solid">Send</button></div></form><script>window.sent = 0; addEventListener('submit', (e) => { e.preventDefault(); sent++ })</script>`)
  await page.getByRole('button', { name: 'Share', exact: true }).click(); await page.waitForTimeout(100)
  expect('in a form, the opener without type opens', await page.$eval('#share', (e) => e.matches(':popover-open')), false)
  expect('  and sends', await page.evaluate(() => sent), 0)
  await page.$eval('#share', (e) => e.showPopover())
  await page.click('#share button'); await page.waitForTimeout(100)
  expect('  Send, without type, sends', await page.evaluate(() => sent), 1)
  await blank(`<form><button type="button" commandfor="share" command="toggle-popover">Share</button><div id="share" popover>x</div></form>`)
  await page.click('form > button'); await page.waitForTimeout(100)
  expect('control: with type="button" it opens', await page.$eval('#share', (e) => e.matches(':popover-open')), true)

  // Name and role.
  await blank(`<button type="button" commandfor="share" command="toggle-popover">Share</button><div id="share" popover aria-labelledby="share-title"><h3 id="share-title">Share the recipe</h3><button type="button">Send</button></div>`)
  await page.click('button[commandfor]')
  see('aria snapshot', await page.locator('body').ariaSnapshot())
  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page)
    const { root } = await cdp.send('DOM.getDocument')
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#share' })
    const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })
    expect('Chromium role and name', [nodes[0].role?.value, nodes[0].name?.value ?? ''], ['group', 'Share the recipe'])
    await page.$eval('#share', (e) => { e.removeAttribute('popover') })
    const plain = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })
    expect('  control: the same div without popover', plain.nodes[0].role?.value, 'generic')
  }

  // Tab out of the last control, with and without the recipe's focusin line.
  for (const line of [false, true]) {
    await blank(`<button id="o" type="button" commandfor="p" command="toggle-popover">Do</button><div id="p" popover><input id="in"></div><input id="next">${line ? `<script>const p = document.getElementById('p'); document.addEventListener('focusin', (e) => { if (!e.target.closest('#p, [commandfor="p"]')) p.hidePopover() })</script>` : ''}`)
    await page.click('#o'); await page.focus('#in'); await page.keyboard.press('Tab'); await page.waitForTimeout(100)
    const got = await page.evaluate(() => ({ focus: document.activeElement.id, open: document.getElementById('p').matches(':popover-open'), covered: (() => { const n = document.getElementById('next').getBoundingClientRect(); return !document.getElementById('next').contains(document.elementFromPoint(n.x + n.width / 2, n.y + n.height / 2)) })() }))
    expect(`Tab out, ${line ? 'with' : 'without'} the focusin line: still open`, got.open, !line)
    see('  focus and cover', got)
    if (line) {
      // What the line costs: the focus taken elsewhere by a script or a press closes it, whatever was typed stays in the closed panel.
      await page.$eval('#p', (e) => e.showPopover()); await page.focus('#in'); await page.fill('#in', 'kept'); await page.focus('#next')
      see('  words after it closed', await page.$eval('#in', (e) => e.value))
    }
  }

  // A popover from a button inside a popover, nested in the markup or beside it; and a menu inside one.
  for (const [how, html] of [
    ['inside', `<div id="a" popover><button id="ob" type="button" commandfor="b" command="toggle-popover">More</button><div id="b" popover><button type="button">x</button></div></div>`],
    ['beside', `<div id="a" popover><button id="ob" type="button" commandfor="b" command="toggle-popover">More</button></div><div id="b" popover><button type="button">x</button></div>`],
    ['a menu beside', `<div id="a" popover><button id="ob" type="button" commandfor="b" command="toggle-popover">More</button></div><insufferable-menu id="b" popover><button type="button">x</button></insufferable-menu>`],
  ]) {
    await blank(`<button id="o" type="button" commandfor="a" command="toggle-popover">Do</button>${html}`)
    await page.click('#o'); await page.click('#ob'); await page.waitForTimeout(100)
    const open = () => page.$$eval('[popover]:popover-open', (all) => all.map((e) => e.id))
    expect(`${how}: both open`, await open(), ['a', 'b'])
    await page.keyboard.press('Escape'); await page.waitForTimeout(100)
    expect('  after one Escape', await open(), ['a'])
  }

  // Without anchor positioning: the @supports block taken out of the built stylesheet.
  await page.route('**/dist/insufferable.css', async (route) => {
    const css = await (await route.fetch()).text()
    await route.fulfill({ contentType: 'text/css', body: css.replaceAll('@supports (position-area: block-end)', '@supports (no-such: thing)') })
  })
  for (const [w, h] of [[1280, 800], [320, 256]]) {
    await page.setViewportSize({ width: w, height: h })
    for (const [name, html] of [['popover', panel], ['menu', nine.replace('id="m"', 'id="p"')]]) {
      await blank(`<div style="padding:8px"><button id="o" type="button" commandfor="p" command="toggle-popover">Do</button></div>${html}`)
      await page.click('#o'); await page.waitForTimeout(150)
      see(`no anchor, ${w}x${h} ${name}`, await page.evaluate(() => {
        const r = document.getElementById('p').getBoundingClientRect(), o = document.getElementById('o').getBoundingClientRect()
        return { box: [r.left, r.top, r.width, r.height].map(Math.round), covers: r.left < o.right && r.right > o.left && r.top < o.bottom && r.bottom > o.top }
      }))
    }
  }
  await page.unroute('**/dist/insufferable.css')
})
