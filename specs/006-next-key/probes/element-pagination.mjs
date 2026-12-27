// The current page under the pointer, the item without an href, and right to left.
// The override is tried on a stylesheet built from a copy of the tokens: OVERRIDE names that file; without it the
// two rules are written by hand, as the build writes them.
import { readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { probe } from './browser.mjs'
import { contrast } from '../../../src/color.ts'

const built = readFileSync(new URL('../../../dist/insufferable.css', import.meta.url), 'utf8')
const rule = (part) => `@layer ins.components { ul.pagination > li > :is(a, button):where([aria-current=page]):where(:${part}) { --_ins-pagination-item-background-color: var(--ins-pagination-item-current-${part}-background-color, var(--ins-color-accent)); } }`
const sheets = { shipped: '', 'current.hover only': rule('hover'), 'current.hover and current.active': process.env.OVERRIDE ? readFileSync(process.env.OVERRIDE, 'utf8') : rule('hover') + rule('active') }

const hex = (rgb) => `#${rgb.match(/[\d.]+/g).slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
const read = (page, id) => page.$eval(`#${id}`, (e) => { const s = getComputedStyle(e); return { color: s.color, ground: s.backgroundColor, outline: s.outlineColor } })
const ratio = (s) => s.ground.startsWith('rgba') ? null : Math.round(contrast(hex(s.color), hex(s.ground)) * 100) / 100
const away = (page) => page.mouse.move(500, 500)
const scripts = '<script type="module" src="/dist/components/icon.js"></script>'
const items = (tag) => { const at = tag === 'a' ? 'href="#x"' : 'type="button"'; return `<ul class="pagination" id="${tag}s"><li><${tag} ${at} id="${tag}-cur" aria-current="page">1</${tag}></li><li><${tag} ${at} id="${tag}-other">2</${tag}></li><li><${tag} ${at} id="${tag}-third">3</${tag}></li><li><${tag} ${tag === 'a' ? 'role="link"' : 'disabled'} aria-disabled="true" id="${tag}-off">4</${tag}></li><li><${tag} ${at} aria-current="page" aria-disabled="true" id="${tag}-both">5</${tag}></li></ul>` }

await probe('the current page under the pointer', async ({ page, blank, expect, see }) => {
  const results = {}
  for (const [name, css] of Object.entries(sheets)) for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme })
    await blank(items('a') + items('button'))
    if (css) await page.addStyleTag({ content: css })
    const got = results[`${name} ${scheme}`] = {}
    for (const id of ['a-cur', 'a-other', 'a-off', 'a-both', 'button-cur', 'button-other', 'button-off', 'button-both']) {
      await away(page)
      const rest = await read(page, id)
      await page.hover(`#${id}`, { force: true }); const hover = await read(page, id)
      await page.mouse.down(); const down = await read(page, id); await away(page); await page.mouse.up()
      await page.$eval(`#${id}`, (e) => e.focus({ focusVisible: true })); const focus = await read(page, id); await page.evaluate(() => document.activeElement.blur())
      got[id] = { rest, hover, down, focus }
    }
    // Space held: pressed with no pointer over it.
    await page.focus('#button-cur'); await page.keyboard.down('Space'); got.space = await read(page, 'button-cur'); await page.keyboard.up('Space')
    const table = Object.fromEntries(['a-cur', 'button-cur'].map((id) => [id, ['rest', 'hover', 'down'].map((k) => `${k} ${hex(got[id][k].color)} on ${hex(got[id][k].ground)} = ${ratio(got[id][k])}`)]))
    see(`${name}, ${scheme}`, table)
    see(`${name}, ${scheme}, current button held by Space`, ratio(got.space))
    see(`${name}, ${scheme}, current and aria-disabled link`, ['rest', 'hover', 'down'].map((k) => `${k} ${hex(got['a-both'][k].color)} on ${got['a-both'][k].ground.startsWith('rgba') ? 'clear' : hex(got['a-both'][k].ground)}`).join('; '))
    const low = ['a-cur', 'button-cur'].flatMap((id) => [ratio(got[id].rest), ratio(got[id].hover), ratio(got[id].down)]).concat(ratio(got.space)).filter((r) => r < 4.5).length
    if (name === 'shipped') expect(`${scheme}: shipped, readings under 4.5 (rest is never one)`, low >= 4, true)
    if (name === 'current.hover and current.active') expect(`${scheme}: both rules, readings under 4.5`, low, 0)
    if (name !== 'shipped') {
      const base = results[`shipped ${scheme}`]
      const moved = Object.keys(base).filter((id) => id !== 'space').flatMap((id) => ['rest', 'hover', 'down', 'focus'].filter((k) => JSON.stringify(base[id][k]) !== JSON.stringify(got[id][k])).map((k) => `${id} ${k}`))
      see(`${name}, ${scheme}: what changed from shipped`, moved)
      expect(`${scheme}: ${name} leaves other pages and disabled alone`, moved.filter((m) => /other|off/.test(m)), [])
    }
  }

  // She presses 3, the app moves aria-current there, the pointer stays.
  for (const [name, css] of Object.entries(sheets)) {
    await page.emulateMedia({ colorScheme: 'light' })
    await blank(`${items('button').replace(/<li><button[^>]*(off|both)"[^>]*>\d<\/button><\/li>/g, '')}<insufferable-tabs class="pill" aria-label="P"><button id="p1" aria-selected="true">One</button><button id="p2">Two</button></insufferable-tabs>`)
    if (css) await page.addStyleTag({ content: css })
    await page.evaluate(() => {
      for (const [list, attr, value] of [['#buttons button', 'aria-current', 'page'], ['insufferable-tabs button', 'aria-selected', 'true']]) {
        const all = document.querySelectorAll(list)
        for (const b of all) b.onclick = () => { for (const o of all) o.removeAttribute(attr); b.setAttribute(attr, value) }
      }
    })
    await page.click('#button-third'); const under = await read(page, 'button-third'); await away(page); const off = await read(page, 'button-third')
    see(`${name}: the 3 just pressed, pointer still on it`, `${hex(under.color)} on ${hex(under.ground)} = ${ratio(under)}; pointer elsewhere ${ratio(off)}`)
    expect(`${name}: the 3 can be read with the pointer on it`, ratio(under) >= 4.5, name !== 'shipped')
    await page.click('#p2'); const pill = await read(page, 'p2'); await away(page); const pillOff = await read(page, 'p2')
    see(`${name}: selected pill under pointer`, `${hex(pill.color)} on ${hex(pill.ground)} = ${ratio(pill)}; elsewhere ${ratio(pillOff)}`)
    expect('the selected pill is the same under the pointer', pill.ground, pillOff.ground)
  }
})

await probe('an item that leads nowhere', async ({ page, blank, engine, expect, see }) => {
  const forms = {
    'link published': (l, id) => `<a href="#gone" id="${id}" aria-disabled="true" aria-label="${l}">`,
    'link without href': (l, id) => `<a role="link" id="${id}" aria-disabled="true" aria-label="${l}">`,
    'button disabled': (l, id) => `<button type="button" id="${id}" disabled aria-label="${l}">`,
    'button aria-disabled': (l, id) => `<button type="button" id="${id}" aria-disabled="true" aria-label="${l}">`,
  }
  const seen = {}
  for (const [name, open] of Object.entries(forms)) {
    const close = name.startsWith('link') ? '</a>' : '</button>'
    const li = (l, id, icon) => `<li>${open(l, id)}<insufferable-icon name="${icon}"></insufferable-icon>${close}</li>`
    await blank(`<button id="before">before</button><ul class="pagination" style="width:max-content">${li('Previous page', 'prev', 'chevron-left')}<li><a href="#p1" id="one">1</a></li>${li('Next page', 'next', 'chevron-right')}</ul><button id="after">after</button>${scripts}`)
    await page.waitForFunction(() => customElements.get('insufferable-icon')); await page.evaluate(() => document.fonts.ready)
    const got = seen[name] = { width: await page.$eval('ul', (u) => u.getBoundingClientRect().width), item: await page.$eval('#prev', (e) => { const b = e.getBoundingClientRect(), i = e.firstElementChild, s = getComputedStyle(e); return `${b.width}x${b.height}, icon ${i.getBoundingClientRect().width}px at ${getComputedStyle(i).fontSize}, padding ${s.paddingLeft}, colour ${s.color}` }) }
    for (const id of ['prev', 'next']) {
      const look = async () => (await page.screenshot({ clip: await page.locator(`#${id}`).boundingBox() })).toString('base64')
      await away(page); got[`${id} rest`] = await look()
      await page.hover(`#${id}`, { force: true }); got[`${id} hover`] = await look()
      got[`${id} cursor`] = await page.$eval(`#${id}`, (e) => getComputedStyle(e).cursor)
      for (const how of ['click', 'Enter', 'Space']) {
        await page.evaluate((i) => { history.replaceState(null, '', '#'); window.hits = 0; document.getElementById(i).onclick = () => { window.hits++ }; document.activeElement.blur() }, id)
        if (how === 'click') await page.click(`#${id}`, { force: true })
        else { await page.$eval(`#${id}`, (e) => e.focus()); await page.keyboard.press(how) }
        got[`${id} ${how}`] = await page.evaluate(() => [window.hits, location.hash].join(' ').trim())
      }
    }
    await away(page); await page.focus('#before'); const stops = []
    for (let i = 0; i < 4; i++) { await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); stops.push(await page.evaluate(() => document.activeElement.id)) }
    got.stops = stops.join(' ')
    see(name, Object.fromEntries(Object.entries(got).filter(([k]) => !/rest|hover/.test(k))))
  }
  const base = seen['link published']
  for (const [name, got] of Object.entries(seen)) see(`${name}: same pixels as the published link`, ['prev rest', 'prev hover', 'next rest', 'next hover'].map((k) => got[k] === base[k]))
  expect('the published link follows a click', base['prev click'], '1 #gone')
  for (const name of ['link without href']) {
    expect(`${name}: no address is followed`, ['prev', 'next'].flatMap((id) => ['click', 'Enter', 'Space'].map((h) => seen[name][`${id} ${h}`].includes('#gone'))).includes(true), false)
    expect(`${name}: Tab skips it`, seen[name].stops.split(' ').some((s) => s === 'prev' || s === 'next'), false)
    expect(`${name}: the row keeps its width`, seen[name].width, base.width)
    expect(`${name}: drawn as the published one`, ['prev rest', 'prev hover', 'next rest', 'next hover'].every((k) => seen[name][k] === base[k]), true)
  }
  expect('button disabled: no click reaches it, Tab skips it', [seen['button disabled']['prev click'], seen['button disabled'].stops.includes('prev')], ['0', false])
  expect('aria-disabled button still runs its click', seen['button aria-disabled']['prev click'], '1')
})

await probe('right to left', async ({ page, blank, engine, see }) => {
  const row = (a, b) => `<ul class="pagination" style="width:max-content"><li><button aria-label="Previous page"><insufferable-icon name="${a}"></insufferable-icon></button></li><li><button>1</button></li><li><button aria-current="page">2</button></li><li><button aria-label="Next page"><insufferable-icon name="${b}"></insufferable-icon></button></li></ul>`
  await blank(`<body dir="rtl" style="padding:12px;width:max-content">${row('chevron-left', 'chevron-right')}<p></p>${row('chevron-right', 'chevron-left')}${scripts}`)
  await page.waitForFunction(() => customElements.get('insufferable-icon')); await page.evaluate(() => document.fonts.ready)
  see('x of Previous and Next, published row', await page.$$eval('ul:first-of-type [aria-label]', (all) => all.map((e) => Math.round(e.getBoundingClientRect().x))))
  const at = `${tmpdir()}/pagination-rtl-${engine}.png`
  await page.locator('body').screenshot({ path: at }); see('picture, published above, swapped below', at)
})
