// The avatar: how often a person is named, what a missing picture leaves, and whether the circle holds its letters.
//   node element-avatar.mjs [folder for screenshots and a PDF]
// `tree` lines are Chromium's own accessibility tree (CDP). `aria` lines are Playwright's ariaSnapshot, its own reading of the document.
import { probe } from './browser.mjs'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'

const shots = process.argv[2]
const shot = async (page, name, selector = 'main') => { if (shots) await page.locator(selector).screenshot({ path: join(shots, `${name}.png`) }) }
const who = 'Paola Esempio'
const pic = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40"%3E%3Crect width="40" height="40" fill="%23e8b923"/%3E%3C/svg%3E'
const span = (attrs, text = 'PE') => `<span class="avatar" ${attrs}>${text}</span>`
const img = (attrs, src = pic) => `<img class="avatar" ${attrs} src='${src}'>`

// Chromium's own tree, ignored nodes passed through: each node as "role name".
const chrome = async (page) => {
  const session = await page.context().newCDPSession(page)
  const { nodes } = await session.send('Accessibility.getFullAXTree')
  await session.detach()
  const by = new Map(nodes.map((n) => [n.nodeId, n]))
  const under = (n) => (n.childIds ?? []).flatMap((id) => {
    const c = by.get(id)
    if (!c) return []
    if (c.ignored || c.role.value === 'InlineTextBox' || (c.role.value === 'generic' && !c.name?.value)) return under(c)
    return [[c.role.value, c.name?.value ?? '', ...under(c)]]
  })
  const main = nodes.find((n) => n.role?.value === 'main') ?? nodes.find((n) => n.role?.value === 'RootWebArea')
  const find = (list, role) => list.flatMap(([r, name, ...kids]) => r === role ? [[r, name, ...kids]] : find(kids, role))
  const tree = under(main)
  return { tree, find: (role) => find(tree, role) }
}
const count = (text) => ({ full: text.split(who).length - 1, letters: (text.match(/\bPE\b/g) ?? []).length })

const alone = {
  'span role=img aria-label': span(`role="img" aria-label="${who}"`),
  'span aria-label, no role': span(`aria-label="${who}"`),
  'img alt': img(`alt="${who}"`),
  'img no alt': img(''),
}
await probe('1. alone', async ({ page, blank, see, expect, ax, engine }) => {
  const got = {}
  for (const [name, html] of Object.entries(alone)) {
    await blank(`<main>${html}</main>`)
    see(`aria ${name}`, await ax('main'))
    if (engine === 'chromium') see(`tree ${name}`, got[name] = (await chrome(page)).tree)
  }
  if (engine !== 'chromium') return
  expect('role=img is one image with the name, the letters still a text node under it', got['span role=img aria-label'], [['image', who, ['StaticText', 'PE']]])
  expect('img alt is one image with the name', got['img alt'], [['image', who]])
  expect('without a role the letters are still there', JSON.stringify(got['span aria-label, no role']).includes('"PE"'), true)
  expect('img without alt has no name', got['img no alt'], [['image', '']])
})

const avatars = {
  'aria-label = the name': span(`role="img" aria-label="${who}"`),
  'role=img aria-label="" (manual)': span('role="img" aria-label=""'),
  'aria-hidden': span('aria-hidden="true"'),
  'bare span': span(''),
  'img alt = the name': img(`alt="${who}"`),
  'img alt=""': img('alt=""'),
}
const contexts = {
  listitem: (a) => `<ul><li>${a} <span>${who}</span></li></ul>`,
  button: (a) => `<button type="button">${a} <span>${who}</span></button>`,
  link: (a) => `<a href="#p">${a} <span>${who}</span></a>`,
  option: (a) => `<div role="listbox" aria-label="Editor"><div role="option" aria-selected="true" tabindex="0">${a} <span>${who}</span> <small>Owner</small></div></div>`,
}
// A named image is said by its name, not by the letters inside it.
const text = ([role, name, ...kids]) => kids.length && !(role === 'image' && name) ? kids.map(text).join(' | ') : name
// What Chromium's tree holds on 27 December 2026: [the full name, the letters] in the name, or in a list item's leaves.
const want = { 'aria-label = the name': [2, 0], 'role=img aria-label="" (manual)': [1, 0], 'aria-hidden': [1, 0], 'bare span': [1, 1], 'img alt = the name': [2, 0], 'img alt=""': [1, 0] }
await probe('2. beside the written name', async ({ page, blank, see, expect, ax, engine }) => {
  for (const [context, wrap] of Object.entries(contexts)) {
    for (const [name, html] of Object.entries(avatars)) {
      await blank(`<main>${wrap(html)}</main>`)
      see(`aria ${context}, ${name}`, (await ax('main')).replace(/\n\s*/g, ' / '))
      if (engine !== 'chromium') continue
      const [node] = (await chrome(page)).find(context)
      const said = context === 'listitem' ? text(node) : node[1]
      const n = count(said)
      see(`tree ${context}, ${name}`, { said, ...n })
      // The one difference between the places: in a list item the manual's letters stay, in a name built from content they go.
      expect(`${context}, ${name}: [name, letters]`, [n.full, n.letters], context === 'listitem' && name.endsWith('(manual)') ? [1, 1] : want[name])
    }
  }
})

await probe('3. the group', async ({ page, base, blank, see, expect, ax, engine }) => {
  const groups = async (label) => {
    see(`aria ${label}`, await ax('ul.avatars'))
    if (engine !== 'chromium') return null
    const list = (await chrome(page)).find('list').find((l) => l[1].startsWith('Editors'))
    const [, name, ...items] = list
    const got = { name, items: items.filter((i) => i[0] === 'listitem').length, inside: items.map((i) => i.slice(2).map((k) => k.slice(0, 2).join(' '))) }
    see(`tree ${label}`, got)
    return got
  }
  await page.goto(`${base}/dev/avatar.html`)
  const shipped = await groups('dev/avatar.html')
  const li = (a) => `<li>${a}</li>`
  const five = (last, label) => `<main><ul class="avatars" aria-label="${label}">${['Paola Esempio', 'Giulio Rossi', 'Anna Verdi'].map((n) => li(span(`role="img" aria-label="${n}"`, n.replace(/[a-z ]/g, '')))).join('')}${last}</ul></main>`
  await blank(five(li(span('role="img" aria-label="and 2 more"', '+2')), 'Editors'))
  const words = await groups('last item says it')
  await blank(five('<li>and 2 more</li>', 'Editors'))
  await groups('last item is visible words')
  see('style', await page.$eval('ul.avatars', (e) => [getComputedStyle(e).listStyleType, getComputedStyle(e.lastElementChild).display, e.getAttribute('role')]))
  if (engine !== 'chromium') return
  expect('shipped list name', shipped.name, 'Editors: Paola Esempio, Giulio Rossi, Anna Verdi and 2 more')
  expect('shipped: four items, the last empty', [shipped.items, shipped.inside[3]], [4, []])
  expect('a named last item is not empty', words.inside[3], ['image and 2 more'])
})

const paint = (page, selector) => page.$$eval(selector, (all) => all.map((e) => {
  const box = e.getBoundingClientRect()
  return { w: Math.round(box.width), h: Math.round(box.height), x: Math.round(box.x), complete: e.complete, natural: e.naturalWidth }
}))
await probe('4. the missing picture', async ({ page, base, blank, see, expect, ax, engine }) => {
  const gone = '/nothing.jpg'
  await blank(`<main style="padding:8px;width:20rem"><p>${img(`alt="${who}"`, gone)}</p><p>${img('alt=""', gone)}</p><p>${img(`alt="${who}"`, gone)} ${who}</p><p>${img('alt=""', gone)} ${who}</p></main>`)
  await page.waitForLoadState('load')
  see('boxes: alt name, alt empty, then each beside the name', await paint(page, 'img'))
  see('aria', await ax('main'))
  if (engine === 'chromium') see('tree', (await chrome(page)).tree)
  await shot(page, `missing-${engine}`)

  // The least an app could do without script: initials in a span, the picture laid over them.
  const css = '<style>.face{position:relative}.face>img{position:absolute;inset:0;inline-size:100%;block-size:100%;object-fit:cover}</style>'
  const face = (src, extra = '') => `<span class="avatar face" role="img" aria-label="${who}">PE<img alt="" src='${src}'${extra}></span>`
  await blank(`${css}<main style="padding:8px;width:20rem"><p>${face(gone)} missing</p><p>${face(pic)} loaded</p></main>`)
  await page.waitForLoadState('load')
  see('behind: boxes', await paint(page, '.face'))
  see('behind: aria', await ax('main'))
  if (engine === 'chromium') {
    const { tree } = await chrome(page)
    see('behind: tree', tree)
    expect('the wrapper keeps one image with the name, loaded or not', JSON.stringify(tree).split(who).length - 1, 2)
  }
  await shot(page, `behind-${engine}`)

  // HTML's own fallback: an object draws its children when its file does not arrive. A served picture, since `data:` needs a type.
  const object = (data) => `<span class="avatar" role="img" aria-label="${who}"><object data="${data}" style="display:flex;align-items:center;justify-content:center;inline-size:100%;block-size:100%">PE</object></span>`
  await blank(`<main style="padding:8px;width:20rem"><p>${object(gone)} missing</p><p>${object('/docs-none.png')} missing png</p><p>${object('/specs/006-next-key/probes/walk-stranger-glyphs-kit.png')} loaded</p></main>`)
  await page.waitForLoadState('load')
  await page.waitForTimeout(500)
  see('object: aria', await ax('main'))
  expect('object: letters drawn when missing, not when loaded', await page.$$eval('object', (all) => all.map((o) => { const r = document.createRange(); r.selectNodeContents(o); return r.getBoundingClientRect().width > 0 })), [true, true, false])
  if (engine === 'chromium') see('object: tree', (await chrome(page)).tree)
  await shot(page, `object-${engine}`)

  // One listener: does it matter when it is added?
  const swap = `(e)=>{if(e.target.matches?.('img.avatar')){const s=document.createElement('span');s.className='avatar';s.setAttribute('role','img');s.setAttribute('aria-label',e.target.alt);s.textContent=e.target.alt.replace(/[^A-Z]/g,'');e.target.replaceWith(s)}}`
  for (const [when, html, left] of [
    ['before the picture', `<script>addEventListener('error',${swap},true)</script><main>${img(`alt="${who}"`, gone)}</main>`, 0],
    ['in a module, after', `<main>${img(`alt="${who}"`, gone)}</main><script type="module">await new Promise(r=>setTimeout(r,500));addEventListener('error',${swap},true)</script>`, 1],
  ]) {
    await blank(html)
    await page.waitForTimeout(1000)
    expect(`listener ${when}: broken pictures left`, await page.locator('img').count(), left)
  }
})

const texts = ['P', 'PE', 'PEV', 'WM', 'WMW', '王芳']
const row = `<main style="padding:8px"><p class="row">${texts.map((t) => span(`role="img" aria-label="x"`, t)).join(' ')}</p><ul class="avatars">${texts.map((t) => `<li>${span('role="img" aria-label="x"', t)}</li>`).join('')}</ul></main>`
// Width of the letters' line against the room inside the circle's border.
const fit = (page) => page.$$eval('span.avatar', (all) => all.map((e) => {
  const range = document.createRange()
  range.selectNodeContents(e)
  const r = range.getBoundingClientRect()
  return `${e.closest('ul') ? 'stack ' : ''}${e.textContent} ${Math.round(r.width)}x${Math.round(r.height)}/${e.clientWidth}`
}))
await probe('5. the drawing', async ({ page, blank, see, expect, engine }) => {
  for (const [name, style] of Object.entries({ default: '', 'root 32px': 'html{font-size:32px}', 'text spacing': '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-block-end:2em!important}' })) {
    await blank(`<style>${style}</style>${row}`)
    const got = await fit(page)
    see(name, got)
    expect(`${name}: wider than the circle`, got.filter((s) => { const [, w, room] = s.match(/ (\d+)x\d+\/(\d+)$/); return +w > +room }).map((s) => s.replace(/ \d+x.*$/, '')),
      { default: ['WMW', 'stack WMW'], 'root 32px': ['WMW', 'stack WMW'], 'text spacing': ['WMW', 'stack PEV', 'stack WMW'] }[name])
    await shot(page, `${name.replace(/ /g, '-')}-${engine}`)
  }
  await blank(`<div dir="rtl">${row}</div>`)
  const x = await paint(page, 'ul.avatars .avatar')
  see('rtl x', x.map((b) => b.x))
  expect('rtl: each next one is to the left, overlapping by 8', x.slice(1).map((b, i) => x[i].x - b.x), x.slice(1).map((b) => b.w - 8))
  await shot(page, `rtl-${engine}`)

  const li = (t, attrs = '') => `<li ${attrs}>${span('role="img" aria-label="x"', t)}</li>`
  await blank(`<main style="padding:20px">${span('id="a" hidden')} ${img('id="b" hidden alt="x"')}<ul class="avatars" id="c" hidden>${li('PE')}</ul><ul class="avatars" id="d">${li('PE', 'id="e" hidden')}${li('GR')}${li('AV')}</ul></main>`)
  const shown = await page.$$eval('#a,#b,#c,#e', (all) => all.map((e) => getComputedStyle(e).display))
  expect('hidden does not hide: span, img, ul, li are still displayed', shown, ['inline-flex', 'inline-flex', 'flex', 'flex'])
  see('first li hidden: list left edge, first shown avatar left edge', await page.$eval('#d', (u) => [u.getBoundingClientRect().x, u.children[1].getBoundingClientRect().x]))

  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme, media: 'screen' })
    await blank(row)
    const colours = () => page.$eval('ul .avatar', (e) => { const s = getComputedStyle(e); return { ink: s.color, fill: s.backgroundColor, ring: `${s.borderTopWidth} ${s.borderTopColor}`, adjust: s.printColorAdjust ?? s.webkitPrintColorAdjust } })
    see(`${scheme} screen`, await colours())
    await page.emulateMedia({ colorScheme: scheme, media: 'print' })
    see(`${scheme} print media`, await colours())
    if (engine === 'chromium' && shots) writeFileSync(join(shots, `print-${scheme}.pdf`), await page.pdf({ printBackground: false }))
  }
  await page.emulateMedia({ media: 'screen', colorScheme: 'light' })
  if (engine !== 'webkit') {
    await page.emulateMedia({ forcedColors: 'active' })
    await blank(row)
    see('forced colours', await page.$eval('ul .avatar', (e) => { const s = getComputedStyle(e); return { matches: matchMedia('(forced-colors: active)').matches, ink: s.color, fill: s.backgroundColor, ring: `${s.borderTopStyle} ${s.borderTopColor}`, outline: s.outlineStyle } }))
    await shot(page, `forced-${engine}`)
  }
})
