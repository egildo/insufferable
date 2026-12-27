// Icon: its name, hidden, and without its font. node specs/006-next-key/probes/element-icon.mjs
// Names marked "Playwright's" are computed by Playwright from the DOM and computed style; only "CDP" is Chromium's own tree.
import { tmpdir } from 'node:os'
import { probe } from './browser.mjs'

// Playwright's screenshot otherwise waits for the fonts, which would hide the interval being looked at.
process.env.PW_TEST_SCREENSHOT_NO_FONTS_READY = '1'
const shots = tmpdir()

const codes = { mail: 'eae5', heart: 'eabe', search: 'eb1c', bold: 'eb7b', italic: 'eb93', code: 'ea77' }
const candidate = `<style>${Object.entries(codes).map(([n, c]) => `insufferable-icon[name='${n}']::before{content:"\\${c}" / ""}`).join('')}</style>`
const hiddenRule = '<style>insufferable-icon[hidden]{display:none}</style>'
const script = '<script type="module" src="/dist/components/icon.js"></script>'
const icon = (name, more = '') => `<insufferable-icon name="${name}"${more}></insufferable-icon>`
const names = `<button id="a">${icon('mail')} Messages</button>
<button id="b" aria-label="Messages">${icon('mail')}</button>
<a id="c" href="#x">${icon('mail')} Messages</a>
<p>${icon('heart', ' id="d" aria-label="Favourite"')}</p>
<button id="e">${icon('search', ' aria-label="Search"')} Search</button>`

const show = (s) => String(s).replace(/[\u{e000}-\u{f8ff}\u{f0000}-\u{ffffd}]/gu, (c) => `U+${c.codePointAt(0).toString(16)}`)
const ready = (page, js) => js ? page.waitForFunction(() => customElements.get('insufferable-icon')) : null
const block = (page, glob) => page.route(glob, (r) => r.abort())

await probe('icon: names', async ({ page, blank, engine, see, expect }) => {
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  for (const [alt, js, font] of [[false, false, true], [false, true, true], [false, true, false], [true, false, true], [true, true, true], [true, true, false]]) {
    await page.unrouteAll()
    if (!font) await block(page, '**/*.woff2')
    await blank(`${alt ? candidate : ''}${names}${js ? script : ''}`)
    await ready(page, js)
    const label = `${alt ? 'candidate' : 'as built'}, script ${js ? 'on' : 'off'}, font ${font ? 'ok' : 'blocked'}`
    see(`-- ${label}; computed content`, show(await page.evaluate(() => getComputedStyle(document.querySelector('[name=mail]'), '::before').content)))
    see("Playwright's", show((await page.locator('body').ariaSnapshot()).replace(/\n\s*/g, ' ')))
    if (cdp) {
      const { nodes } = await cdp.send('Accessibility.getFullAXTree')
      const tree = nodes.filter((n) => !n.ignored && n.name?.value && ['button', 'link', 'image', 'generic', 'StaticText'].includes(n.role.value)).map((n) => `${n.role.value} "${show(n.name.value)}"`)
      see('CDP', tree.join(' | '))
      const top = tree.filter((t) => !t.startsWith('StaticText'))
      expect('CDP: a private character is in a name', /U\+/.test(top.join()), !alt && !js)
      if (js) expect('CDP: the labelled icon is an image with its name', top.includes('image "Favourite"'), true)
    }
  }
})

await probe('icon: drawing with and without the empty spoken text', async ({ page, blank, expect }) => {
  const shot = async (html) => {
    await blank(`<p id="p">${html}</p>`)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(() => document.fonts.check('21px insufferable-icons', '\ueae5'))
    await page.waitForTimeout(200)
    return page.locator('#p').screenshot()
  }
  const all = Object.keys(codes).map((n) => icon(n)).join(' ') + ' word'
  const plain = await shot(all)
  expect('candidate draws the same pixels', (await shot(candidate + all)).equals(plain), true)
  expect('control: another glyph differs', (await shot(all.replace('"mail"', '"heart"'))).equals(plain), false)
})

await probe('icon: hidden', async ({ page, blank, see, expect }) => {
  const read = () => page.evaluate(() => [...document.querySelectorAll('insufferable-icon')].map((e) => [getComputedStyle(e).display, Math.round(e.getBoundingClientRect().width), e.checkVisibility()]))
  const html = `<button>${icon('mail', ' hidden')} Messages</button> ${icon('heart', ' hidden')}`
  await blank(html + script)
  expect('as built: a hidden icon is drawn', await read(), [['block', 21, true], ['inline-block', 21, true]])
  await blank(hiddenRule + html + script)
  expect('candidate rule: not drawn', await read(), [['none', 0, false], ['none', 0, false]])
  await blank(hiddenRule + icon('mail'))
  see('control: not hidden, with the candidate rule', await read())
  await blank(`<button id="x" hidden>a</button><insufferable-menu><button hidden>b</button></insufferable-menu>`)
  expect('the kit hides a hidden button and menu item', await page.evaluate(() => [...document.querySelectorAll('button')].map((e) => getComputedStyle(e).display)), ['none', 'none'])
})

const bar = `<p id="row"><button aria-label="Bold">${icon('bold')}</button> <button aria-label="Italic">${icon('italic')}</button> <button aria-label="Code">${icon('code')}</button> <button>${icon('mail')} Messages</button></p>
<insufferable-table><table id="t"><thead><tr><th scope="col" aria-sort="none"><button>Variety</button></th><th scope="col" aria-sort="ascending"><button>Kilograms</button></th><th scope="col" aria-sort="descending"><button>Year</button></th></tr></thead><tbody><tr><td>Vranja</td><td>12</td><td>2026</td></tr></tbody></table></insufferable-table>`
const boxes = (page) => page.evaluate(() => [...document.querySelectorAll('button, table')].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y), +r.width.toFixed(1), +r.height.toFixed(1)] }))

await probe('icon: without the icon font', async ({ page, blank, engine, see, expect }) => {
  await blank(bar)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
  const with_ = await boxes(page)
  await page.screenshot({ path: `${shots}/icon-font-${engine}.png`, clip: { x: 0, y: 0, width: 520, height: 170 } })
  await block(page, '**/insufferable-icons.woff2')
  await blank(bar)
  await page.waitForTimeout(500)
  const without = await boxes(page)
  await page.screenshot({ path: `${shots}/icon-nofont-${engine}.png`, clip: { x: 0, y: 0, width: 520, height: 170 } })
  see('boxes with the font', with_)
  see('boxes without', without)
  expect('the four buttons with icons do not move', without.slice(0, 4), with_.slice(0, 4))
  see('sort buttons, whose mark is the table\'s and has no fixed square, with and without', [with_.slice(5), without.slice(5)])

  await page.unrouteAll()
  await page.route('**/insufferable-icons.woff2', async (r) => { await new Promise((d) => setTimeout(d, 5000)); await r.continue().catch(() => {}) })
  // The page loads first, and the markup is put in after, so that no engine holds `load` for the late font.
  await blank('')
  const start = Date.now()
  await page.evaluate((html) => { document.body.innerHTML = html }, bar)
  for (const at of [1000, 4000, 6500]) {
    await page.waitForTimeout(Math.max(0, at - (Date.now() - start)))
    await page.screenshot({ path: `${shots}/icon-late-${at}-${engine}.png`, clip: { x: 0, y: 0, width: 520, height: 170 } })
    see(`shot at ${Date.now() - start} ms, font status`, await page.evaluate(() => [...document.fonts].filter((f) => f.family.includes('icons')).map((f) => f.status)))
  }
  see('screenshots in', shots)
})

await probe('icon: another prefix, and a name not listed', async ({ page, base, engine, see, expect }) => {
  const said = []
  page.on('console', (m) => said.push(m.text()))
  await page.goto(`${base}/examples/app/index.html`)
  await page.waitForFunction(() => customElements.get('quince-icon'))
  const got = await page.evaluate(() => {
    for (const tag of ['quince-icon', 'insufferable-icon']) { const e = document.createElement(tag); e.setAttribute('name', 'check'); e.id = tag; document.body.prepend(e) }
    const e = document.createElement('quince-icon'); e.setAttribute('name', 'heart'); document.body.prepend(e)
    return ['quince-icon', 'insufferable-icon'].map((id) => [getComputedStyle(document.getElementById(id), '::before').content !== 'none', customElements.get(id) !== undefined])
  })
  expect('quince draws, insufferable does not', got, [[true, true], [false, false]])
  await page.waitForTimeout(300)
  see('console', said)
  see('the app mark, as drawn', await (await page.locator('quince-icon[name=quince-mark]').first().screenshot({ path: `${shots}/icon-mark-${engine}.png` })).length)
  expect('the warning', said.filter((s) => s.startsWith('<')), ['<quince-icon name="heart">: not one of the icons insufferable ships (src/icons.ts)'])
})
