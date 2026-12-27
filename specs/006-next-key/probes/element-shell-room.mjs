// Does the shell leave the document room? Widths, heights, the overlay's place, paper, and three answers as overrides in the probe's own page.
// `expect` states what was observed. GROUP=widths|height|overlay|paper|sides|bottom node element-shell-room.mjs runs one group.
import { probe } from './browser.mjs'

const group = async (name, ...rest) => { if (!process.env.GROUP || process.env.GROUP === name) await probe(`shell room: ${name}`, ...rest) }
const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 150)))))
const scripts = ['icon', 'toolbar', 'splitter', 'shell'].map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
const words = 'The charge for the energy used is set by the meter reading, and the rest of the bill is fixed by the contract. '
const btn = (id, i) => `<button type="button" aria-expanded="false" aria-controls="${id}"><insufferable-icon name="folder"></insufferable-icon> ${i}</button>`
const dock = (buttons) => `<insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Panes">${buttons}</insufferable-toolbar>`
const side = (id) => `<aside class="pane" id="${id}" aria-label="${id}" hidden><p>Pane ${id}</p></aside><insufferable-splitter aria-controls="${id}"></insufferable-splitter>`
/** A page of its own: one dock or two, side panes a and b on the left, a long document. */
const small = ({ docks = 1, buttons = 2, app = false, paras = 1, css = '' } = {}) => `${scripts}
<style>body{margin:0;max-inline-size:none}${app ? 'html,body{block-size:100%;overflow:hidden}insufferable-shell{block-size:100vh}' : ''}${css}</style>
<insufferable-shell>${dock(['a', 'b'].map((id) => btn(id, id)).concat(Array.from({ length: buttons - 2 }, (_, i) => btn('a', i + 3))).slice(0, buttons).join(''))}
${side('a')}${side('b')}<main class="pane">${`<p>${words.repeat(3)}</p>`.repeat(paras)}</main>
${docks === 2 ? dock(btn('a', 'R')) : ''}</insufferable-shell>`

const sides = `insufferable-shell:not(:state(narrow)) > main.pane { min-inline-size: var(--ins-size-measure-2) }
insufferable-shell:not(:state(narrow)) > aside.pane { flex-shrink: 1 }`
const bottom = `insufferable-shell:state(phone) { display: grid; grid-template: minmax(0, 1fr) auto / repeat(2, minmax(0, 1fr)) }
insufferable-shell:state(phone) > main.pane { grid-area: 1 / 1 / 2 / 3 }
insufferable-shell:state(phone) > .dock { grid-row: 2; flex-direction: row; align-self: stretch; min-inline-size: 0; overflow-x: auto }
insufferable-shell:state(phone) > .dock > button { flex: none }`

const measure = (page) => page.evaluate(() => {
  const main = document.querySelector('insufferable-shell > main'), s = getComputedStyle(main)
  const w = (e) => e && Math.round(e.getBoundingClientRect().width)
  return { shell: w(main.parentElement), main: w(main), text: Math.round(main.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)),
    paper: w(main.querySelector('.page, p')), over: document.documentElement.scrollWidth - innerWidth,
    panes: [...document.querySelectorAll('insufferable-shell > aside.pane')].filter((p) => p.getBoundingClientRect().width).map(w) }
})
/** Shows `count` side panes on the dev page or the small one. */
const show = (page, count, dev) => page.evaluate(([count, dev]) => {
  const ids = dev ? ['structure', 'styles'] : ['a', 'b']
  ids.forEach((id, i) => {
    const pane = document.getElementById(id), on = i < count
    pane.hidden = !on
    for (const b of document.querySelectorAll(`button[aria-controls="${id}"]`)) b.setAttribute('aria-expanded', String(on))
  })
}, [count, dev])
const splitters = (page, value) => page.evaluate((v) => document.querySelectorAll('insufferable-splitter:not([hidden])').forEach((s) => s.value = v), value)

async function table(page, open, widths, counts, dev) {
  const rows = {}
  for (const width of widths) for (const count of counts) {
    await page.setViewportSize({ width, height: 800 })
    await open(); await settle(page)
    if (width >= 988) { await show(page, count, dev); await settle(page) }
    const rest = await measure(page)
    let max
    if (width >= 988 && count) { await splitters(page, 100); await settle(page); max = await measure(page) }
    rows[`${width}/${count}`] = `rest shell ${rest.shell} main ${rest.main} text ${rest.text} paper ${rest.paper} over ${rest.over}` + (max ? ` | max main ${max.main} text ${max.text} panes ${max.panes} over ${max.over}` : '')
  }
  return rows
}
const wide = [987, 988, 1100, 1200, 1366, 1600], narrow = [611, 610, 390, 320]
const devPage = (page, base, css) => async () => { await page.goto(`${base}/dev/shell.html`); await page.waitForSelector('body > header'); if (css) await page.addStyleTag({ content: css }) }
const all = (see, rows) => Object.entries(rows).forEach(([k, v]) => see(k, v))

await group('widths', async ({ page, base, see, expect, blank }) => {
  const dev = await table(page, devPage(page, base), [...wide, 1013].sort((a, b) => a - b), [0, 1, 2], true); see('dev/shell.html', 'width/side panes'); all(see, dev)
  expect('dev page as it opens at 1013 (shell 987): main narrower than 322', Number(dev['1013/2'].match(/main (\d+)/)[1]) < 322, true)
  see('own page, two docks', 'width/side panes')
  all(see, await table(page, () => blank(small({ docks: 2 })), wide, [2], false))
  see('own page, one dock', 'width/side panes')
  all(see, await table(page, () => blank(small()), wide, [0, 1, 2], false))
  for (const docks of [2, 1]) { see('phone and narrow, docks', docks); all(see, await table(page, () => blank(small({ docks })), narrow, [0], false)) }
  see('dev page narrow', await table(page, devPage(page, base), narrow, [0], true))
})

const lastButton = (page) => page.evaluate(() => {
  const b = [...document.querySelector('.dock').querySelectorAll('button')].at(-1), r = b.getBoundingClientRect()
  const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
  return { reached: !!hit && b.contains(hit) && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1, bottom: Math.round(r.bottom), right: Math.round(r.right), focused: document.activeElement === b }
})
async function reach(page, open) {
  await open(); await settle(page)
  const before = await lastButton(page)
  const first = await page.locator('.dock button').first().boundingBox()
  await page.mouse.move(first.x + 5, first.y + 5)
  for (let i = 0; i < 6; i++) await page.mouse.wheel(0, 600)
  await page.waitForTimeout(400)
  const wheel = await lastButton(page)
  await open(); await settle(page)
  await page.locator('.dock button').first().focus()
  await page.keyboard.press('End'); await settle(page)
  const key = await lastButton(page)
  return { atRest: before.reached, wheel: wheel.reached, key: key.reached && key.focused, bottom: before.bottom }
}

await group('height', async ({ page, expect, see, blank }) => {
  for (const [w, h, buttons] of [[988, 900, 10], [988, 500, 10], [320, 256, 3], [320, 256, 10]]) {
    await page.setViewportSize({ width: w, height: h })
    for (const app of [false, true]) {
      const got = await reach(page, () => blank(small({ docks: 2, buttons, app })))
      see(`${w}x${h}, ${buttons} buttons, ${app ? 'overflow hidden, 100vh' : 'body scrolls'}`, got)
      if (h === 900) expect('control: tall window reaches the last', got.atRest, true)
      if (h === 500 && app) {
        expect('500 high, hidden: by wheel', got.wheel, false)
        await page.locator('.dock button').first().focus(); await page.keyboard.press('End'); await settle(page)
        const first = () => page.evaluate(() => Math.round(document.querySelector('.dock button').getBoundingClientRect().top))
        const scrolled = await first(); await page.mouse.move(30, 300); await page.mouse.wheel(0, -600); await page.waitForTimeout(400)
        see('after End, top of the first button, then after wheeling up', [scrolled, await first()])
      }
    }
  }
})

await group('overlay', async ({ page, base, see, expect, blank }) => {
  for (const width of [900, 390]) {
    await page.setViewportSize({ width, height: 700 })
    for (const id of ['structure', 'styles']) {
      await devPage(page, base)(); await settle(page)
      await page.click(`button[aria-controls="${id}"]`); await settle(page)
      const got = await page.evaluate((id) => {
        const r = (e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.right, b.bottom].map(Math.round) }
        return { pane: r(document.getElementById(id)), header: r(document.querySelector('body > header')), shell: r(document.querySelector('insufferable-shell')), docks: [...document.querySelectorAll('.dock')].map(r) }
      }, id)
      see(`${width} ${id} [left, top, right, bottom]`, got)
      if (got.pane[2] === 0) see('NOT OPENED by one click', id)
      else if (width === 900) expect('the pane covers the header above the shell', got.pane[1] < got.header[3], true)
    }
  }
  await page.setViewportSize({ width: 900, height: 700 })
  await blank(`${scripts}<style>body{margin:0;max-inline-size:none}</style><insufferable-shell>${dock(btn('a', 'a'))}
<aside class="pane" id="a">a</aside><main class="pane"><button type="button" popovertarget="r">Right</button></main><aside class="pane" id="r">r</aside></insufferable-shell>`)
  await settle(page); await page.click('[popovertarget=r]'); await settle(page)
  const gap = await page.evaluate(() => Math.round(innerWidth - document.getElementById('r').getBoundingClientRect().right))
  see('no dock on the right: space between pane and window edge', gap)
  expect('it still leaves a dock of space', gap > 60, true)
})

await group('paper', async ({ page, base, see, expect, blank }) => {
  const pages = async () => (await page.pdf({ format: 'A4' })).toString('latin1').match(/\/Type\s*\/Page\b/g).length
  await blank(`<main>${`<p>${words.repeat(3)}</p>`.repeat(60)}</main>`); see('no shell, 60 paragraphs: pages', await pages())
  for (const app of [false, true]) {
    await blank(small({ docks: 2, paras: 60, app })); await settle(page)
    const n = await pages()
    see(`shell, ${app ? '100vh and overflow hidden' : 'no height given'}: pages`, n)
    expect('one page only', n === 1, app)
  }
  await devPage(page, base)(); await page.evaluate((t) => document.querySelector('main.pane').insertAdjacentHTML('beforeend', t), `<p>${words.repeat(3)}</p>`.repeat(60))
  see('dev/shell.html with 60 paragraphs added: pages (not explained)', await pages())
}, { engines: ['chromium'] })

await group('sides', async ({ page, base, see, expect, blank }) => {
  all(see, await table(page, () => blank(small({ docks: 2, css: sides })), [987, 988, 990], [2], false))
  const open = devPage(page, base, sides)
  all(see, await table(page, open, wide, [1, 2], true))
  await page.setViewportSize({ width: 1366, height: 800 }); await open(); await settle(page); await splitters(page, 100); await settle(page)
  const state = () => page.evaluate(() => ['structure', 'styles'].map((id) => {
    const p = document.getElementById(id), w = p.getBoundingClientRect().width
    return { id, value: Number(document.querySelector(`insufferable-splitter[aria-controls=${id}]`).value), drawnValue: Math.round((w - parseFloat(getComputedStyle(p).minInlineSize)) / (parseFloat(getComputedStyle(p).maxInlineSize) - parseFloat(getComputedStyle(p).minInlineSize)) * 100), width: Math.round(w) }
  }))
  const before = await state(); see('1366, both at 100', before)
  expect('the splitter says more than is drawn', before[0].value > before[0].drawnValue, true)
  const box = await page.locator('insufferable-splitter[aria-controls=structure]').boundingBox()
  const x = box.x + box.width / 2, y = box.y + box.height / 2
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x, y); await settle(page)
  expect('a press that does not move makes the pane jump by more than 40px', before[0].width - (await state())[0].width > 40, true)
  for (const d of [0, -1, -10, -60]) { await page.mouse.move(x + d, y); await settle(page); see(`dragged ${d}px`, await state()) }
  await page.mouse.up()
  const after = await state()
  see('after release', after)
})

await group('bottom', async ({ page, base, see, expect, blank }) => {
  for (const width of [610, 390, 320]) {
    await page.setViewportSize({ width, height: 700 })
    await devPage(page, base, bottom)(); await settle(page)
    see(`dev ${width}`, await measure(page))
    await blank(small({ buttons: 10, css: bottom, app: true })); await settle(page)
    see(`one dock of ten, ${width}`, { ...await measure(page), ...await page.evaluate(() => { const d = document.querySelector('.dock'); return { dockClient: d.clientWidth, dockScroll: d.scrollWidth, orientation: d.getAttribute('aria-orientation') } }) })
    const at = () => page.evaluate(() => [...document.querySelectorAll('.dock button')].indexOf(document.activeElement))
    await page.locator('.dock button').first().focus()
    await page.keyboard.press('ArrowRight'); const right = await at()
    await page.locator('.dock button').first().focus()
    await page.keyboard.press('ArrowDown'); const down = await at()
    see('from the first: ArrowRight lands, ArrowDown lands', [right, down])
    expect('a row walked by up and down only', [right, down], [0, 1])
    await page.keyboard.press('End'); await settle(page)
    expect('End brings the last into view', (await lastButton(page)).reached, true)
  }
})
