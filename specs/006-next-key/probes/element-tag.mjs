// Tag: does it stay a quiet word beside a name, or get into the name, the sort, the copy, or a hidden page?
//   node specs/006-next-key/probes/element-tag.mjs
// The expectations state what happens at cda1976, faults included: FAILS means the kit or a browser has changed.
import { readFileSync } from 'node:fs'
import { contrast } from '../../../dist/color.js'
import { probe } from './browser.mjs'

const tag = (word, attrs = '') => `<small class="tag"${attrs}>${word}</small>`
const shown = (e) => { const r = e.getBoundingClientRect(); return { display: getComputedStyle(e).display, box: `${Math.round(r.width)}x${Math.round(r.height)}` } }

// ---- 1. hidden ----
// The kit's own example pages, their markup only: no script, no page.css. Every element is given `hidden` in turn.
const pages = ['avatar', 'breadcrumb', 'button', 'calendar', 'callout', 'card', 'chips', 'choice', 'choices', 'combobox', 'count', 'dialog', 'disclosure', 'divider', 'drawer', 'empty', 'field', 'icon', 'kbd', 'link', 'listbox', 'log', 'menu', 'meter', 'pagination', 'popover', 'progress', 'properties', 'segmented', 'shell', 'skeleton', 'slider', 'status', 'table', 'tabs', 'tag', 'toast', 'toolbar', 'tooltip', 'tree']
const bodyOf = (name) => readFileSync(new URL(`../../../dev/${name}.html`, import.meta.url), 'utf8').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<(!doctype|html|\/html|meta|link)[^>]*>|<title>[^<]*<\/title>/gi, '')
// What a script would have written and a page may also write.
const extra = `<insufferable-calendar><header><button>‹</button></header><table><tbody><tr><td><button>1</button></td></tr></tbody></table></insufferable-calendar><div class="toasts"><div class="toast" role="status"><p>Saved</p><button>Undo</button></div></div>`

await probe('1. hidden', async ({ page, blank, see, expect, engine }) => {
  await blank(`${tag('', ' id="a" hidden')} ${tag('Draft', ' id="b" hidden')} <button id="btn" hidden>x</button><insufferable-menu id="m" popover><button id="mi" hidden>x</button></insufferable-menu>`)
  await page.evaluate(() => document.querySelector('#m').showPopover())
  for (const [name, id] of [['empty tag', 'a'], ['tag with a word', 'b']]) see(`${name}, hidden`, await page.$eval(`#${id}`, shown))
  expect('hidden tags are drawn', await page.$$eval('#a, #b', (all) => all.map((e) => getComputedStyle(e).display)), ['inline-block', 'inline-block'])
  expect('controls: button and menu item', await page.$$eval('#btn, #mi', (all) => all.map((e) => getComputedStyle(e).display)), ['none', 'none'])
  // practical-pig's pane head, pick.html line 388, on our 0.5.5 stylesheet
  await blank(`<aside class="pane" style="inline-size:320px"><header><h2>Inspector</h2> ${tag('', ' id="c" hidden')}</header></aside>`)
  see('practical-pig inspector head, nothing picked', await page.$eval('#c', shown))
  expect('it is drawn', await page.$eval('#c', (e) => e.getBoundingClientRect().width > 0), true)
  await blank(`<small class="status" hidden id="s">x</small>`)
  see('small.status hidden', await page.$eval('#s', shown))

  const found = new Map()
  const bare = []
  for (const name of [...pages, 'extra']) {
    await blank(name === 'extra' ? extra : bodyOf(name))
    const got = await page.evaluate(() => {
      const out = []
      const sig = (e) => e.localName + [...e.classList].map((c) => '.' + c).join('') + (e.getAttribute('role') ? `[role=${e.getAttribute('role')}]` : '') + (e.hasAttribute('popover') ? '[popover]' : '')
      for (const e of document.body.querySelectorAll('*')) {
        if (e.closest('svg') && e.localName !== 'svg') continue
        const had = e.getAttribute('hidden'), open = e.getAttribute('open')
        e.setAttribute('hidden', '')
        // the states in which the element is drawn at all
        if (e.localName === 'dialog') e.setAttribute('open', '')
        let popped = false
        if (e.hasAttribute('popover')) try { e.showPopover(); popped = true } catch {}
        const display = getComputedStyle(e).display
        if (display !== 'none') out.push([`${e.parentElement === document.body ? '' : sig(e.parentElement) + ' > '}${sig(e)}`, sig(e), display])
        if (popped) e.hidePopover()
        if (had === null) e.removeAttribute('hidden')
        if (open === null && e.localName === 'dialog') e.removeAttribute('open')
      }
      return out
    })
    if (!got.length) bare.push(name)
    for (const [where, what, display] of got) {
      // a bare element says nothing without its parent
      const key = `${/[.\[]/.test(what) ? what : where} (${display})`
      if (!found.has(key)) found.set(key, `${name}: ${where}`)
    }
  }
  see('pages where hidden hides everything', bare)
  see('survivors, count', found.size)
  if (engine === 'chromium') for (const [key, where] of [...found].sort()) console.log(`    ${key}  <=  ${where}`)
  expect('buttons that stay, out of the controls', [...found.keys()].filter((k) => /(^|> )button(\.|\[| \()/.test(k)).length > 0, true)
  expect('the tag is one among many', [found.has('small.tag (inline-block)') || found.has('small.tag (block)'), found.size > 30], [true, true])
}, {})

// ---- 2. capitals ----
const chromeTree = async (page) => {
  const c = await page.context().newCDPSession(page)
  const { nodes } = await c.send('Accessibility.getFullAXTree')
  await c.detach()
  return nodes.filter((n) => !n.ignored).map((n) => ({ role: n.role?.value, name: n.name?.value ?? '' }))
}

await probe('2. capitals', async ({ page, blank, see, expect, engine }) => {
  const read = async (cls) => {
    await blank(`<p id="p" style="font-size:32px"><code>cliente</code> <small ${cls} id="t">String</small></p>`)
    const got = await page.evaluate(() => {
      const t = document.querySelector('#t')
      getSelection().selectAllChildren(document.querySelector('#p'))
      return { textContent: t.textContent, innerText: t.innerText, selection: getSelection().toString().trim() }
    })
    // What a native drag of the selection carries, without touching the person's clipboard. Only Firefox starts such a drag headless: null elsewhere.
    await page.evaluate(() => { window.carried = null; addEventListener('dragstart', (e) => { window.carried = e.dataTransfer.getData('text/plain').trim(); e.preventDefault() }) })
    const box = await page.$eval('#t', (e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })
    await page.mouse.move(...box); await page.mouse.down(); await page.mouse.move(box[0] + 60, box[1] + 60, { steps: 6 }); await page.mouse.up()
    got.dragged = await page.evaluate(() => window.carried)
    await page.evaluate(() => getSelection().removeAllRanges())
    got.find = await page.evaluate(() => ['String', 'STRING', 'string'].map((w) => { getSelection().removeAllRanges(); return window.find(w, true) }))
    got.findAnyCase = await page.evaluate(() => { getSelection().removeAllRanges(); return window.find('string', false) })
    if (engine === 'chromium') got.tree = (await chromeTree(page)).filter((n) => n.role === 'StaticText' && /string/i.test(n.name)).map((n) => n.name)
    return got
  }
  const t = await read('class="tag"')
  const n = await read('')
  expect('find, any case', [t.findAnyCase, n.findAnyCase], [true, true])
  see('tag', t)
  see('same word, no class', n)
  expect('textContent as written', [t.textContent, n.textContent], ['String', 'String'])
  expect('innerText, selection, drag data', [t.innerText, t.selection, t.dragged], engine === 'firefox' ? ['STRING', 'cliente String', 'cliente String'] : ['STRING', 'cliente STRING', null])
  if (engine === 'chromium') expect('Chromium tree', [t.tree, n.tree], [['STRING'], ['String']])
})

// ---- 3. in a name ----
const treeOf = (cls, wrap = false) => {
  const row = (kind, name) => `<li><span>${wrap ? '<span>' : ''}<small ${cls}>${kind}</small> <span>${name}</span>${wrap ? '</span>' : ''}</span></li>`
  return `<insufferable-tree aria-label="T"><ul>${row('Section', 'Intro')}${row('Paragraph', 'Alpha')}${row('Paragraph', 'Beta')}${row('Section', 'Paola')}</ul></insufferable-tree><script type="module" src="/dist/components/tree.js"></script>`
}

await probe('3. names, type-ahead, sort', async ({ page, blank, see, expect, ax, engine }) => {
  const markup = `<h3 id="h">Quince paste ${tag('Draft')}</h3><h3 id="h2">Quince paste${tag('Draft')}</h3><button id="b">Quince paste ${tag('Draft')}</button><button id="b2" style="display:flex">Quince paste ${tag('Draft')}</button>
    <table><tbody><tr aria-labelledby="c"><td id="c">Champion ${tag('Ripe')}</td><td>12</td></tr></tbody></table>`
  await blank(markup)
  for (const id of ['h', 'h2', 'b']) see(`Playwright's computed name, #${id}`, (await ax(`#${id}`)).split('\n')[0])
  if (engine === 'chromium') {
    const names = (await chromeTree(page)).filter((n) => ['heading', 'button', 'row'].includes(n.role)).map((n) => `${n.role} "${n.name}"`)
    see('Chromium tree names', names)
    expect('capitals in the names, a space where the source has one', names, ['heading "Quince paste DRAFT"', 'heading "Quince paste DRAFT"', 'button "Quince paste DRAFT"', 'button "Quince paste DRAFT"', 'row "Champion RIPE"'])
  }
  await blank(treeOf('class="tag"'))
  await page.waitForFunction(() => customElements.get('insufferable-tree'))
  if (engine === 'chromium') see('Chromium tree row names', (await chromeTree(page)).filter((n) => n.role === 'treeitem').map((n) => n.name))
  see('Playwright, tree', await ax('insufferable-tree'))

  for (const [name, html, want] of [['tags', treeOf('class="tag"'), 'Paola'], ['control: no class', treeOf(''), 'Alpha'], ['tag inside a wrapper', treeOf('class="tag"', true), 'Alpha']]) {
    await blank(html)
    await page.waitForFunction(() => customElements.get('insufferable-tree'))
    await page.locator('li[role=treeitem]').first().focus()
    await page.keyboard.press('p')
    expect(`type "p", ${name}`, await page.evaluate(() => document.activeElement.querySelector('span span:last-child, span > span').textContent.replace(/^(Section|Paragraph) /, '')), want)
  }

  const order = async (cells) => {
    await blank(`<insufferable-table><table aria-label="Fruit"><thead><tr><th aria-sort="none"><button>Variety</button></th></tr></thead><tbody>${cells.map((c) => `<tr><td>${c}</td></tr>`).join('')}</tbody></table></insufferable-table><script type="module" src="/dist/components/table.js"></script>`)
    await page.waitForFunction(() => customElements.get('insufferable-table'))
    await page.getByRole('button', { name: 'Variety' }).click()
    return page.$$eval('tbody td', (all) => all.map((td) => td.textContent))
  }
  const plain = await order([`Champion ${tag('Ripe')}`, 'Champion Belle', 'Vranja', `${tag('New')} Bereczki`, 'Angevine'])
  see('tags after and before', plain)
  expect('the tag is part of the key', plain, ['Angevine', 'Champion Belle', 'Champion Ripe', 'New Bereczki', 'Vranja'])
  const typed = await order([`<data value="Champion">Champion</data> ${tag('Ripe')}`, 'Champion Belle', 'Vranja', `${tag('New')} <data value="Bereczki">Bereczki</data>`, 'Angevine'])
  see('names in <data value>', typed)
  expect('the name alone decides', typed, ['Angevine', 'New Bereczki', 'Champion Ripe', 'Champion Belle', 'Vranja'])
})

// ---- 4. other grounds ----
const grounds = `<style>body{margin:0;padding:8px} [data-g]{margin:2px 0}</style>
  <p data-g="surface">Name ${tag('String')}</p>
  <div class="card" data-g="raised card"><p>Name ${tag('String')}</p></div>
  <insufferable-table><table><tbody><tr data-g="table row, checked"><td><input type="checkbox" checked aria-label="a"></td><td>Name ${tag('String')}</td></tr><tr data-g="table row, hovered"><td><input type="checkbox" aria-label="b"></td><td>Name ${tag('String')}</td></tr></tbody></table></insufferable-table>
  <fieldset class="choices"><legend>c</legend><label data-g="choices row, checked"><input type="radio" name="r" checked><span>Name ${tag('String')}</span></label></fieldset>
  <p><button data-g="button">Name ${tag('gone')}</button> <button class="plain" data-g="plain button, hovered">Name ${tag('gone')}</button> <button class="plain" data-g="plain button, held down">Name ${tag('gone')}</button></p>
  <p><button class="solid" data-g="solid button">Name ${tag('gone')}</button> <button aria-pressed="true" data-g="pressed button">Name ${tag('gone')}</button> <button disabled data-g="disabled button">Name ${tag('gone')}</button></p>
  <div role="note" data-g="callout"><p>Name ${tag('String')}</p></div><div role="note" class="warn" data-g="callout warn"><p>Name ${tag('String')}</p></div><div role="note" class="danger" data-g="callout danger"><p>Name ${tag('String')}</p></div>
  <ul role="tree" style="list-style:none;padding:0"></ul>
  <insufferable-tree aria-label="T"><ul><li aria-selected="true" data-g="tree row, selected"><span>${tag('Section')} <span>Paola</span></span></li><li data-g="tree row"><span>${tag('Section')} <span>Intro</span></span></li></ul></insufferable-tree>`

await probe('4. contrast of the words', async ({ page, blank, see, expect }) => {
  const measure = async (name) => {
    const el = page.locator(`[data-g="${name}"] small.tag`).first()
    const shot = (await el.screenshot()).toString('base64')
    const [ink, ground] = await el.evaluate(async (e, shot) => {
      const image = new Image()
      image.src = `data:image/png;base64,${shot}`
      await image.decode()
      const c = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }).getContext('2d', { willReadFrequently: true })
      c.drawImage(image, 0, 0)
      const counts = new Map()
      const d = c.getImageData(0, 0, image.width, image.height).data
      const hex = (p) => '#' + [p[0], p[1], p[2]].map((v) => v.toString(16).padStart(2, '0')).join('')
      for (let i = 0; i < d.length; i += 4) { const k = hex(d.slice(i)); counts.set(k, (counts.get(k) ?? 0) + 1) }
      const ground = [...counts].sort((a, b) => b[1] - a[1])[0][0]
      // the words' colour, any transparency laid on the ground that is under it
      c.fillStyle = ground; c.fillRect(0, 0, 1, 1)
      let alpha = 1
      for (let n = e; n; n = n.parentElement) alpha *= Number(getComputedStyle(n).opacity)
      c.globalAlpha = alpha; c.fillStyle = getComputedStyle(e).color; c.fillRect(0, 0, 1, 1)
      return [hex(c.getImageData(0, 0, 1, 1).data), ground]
    }, shot)
    return { ink, ground, ratio: Math.round(contrast(ink, ground) * 100) / 100 }
  }
  const names = ['surface', 'raised card', 'table row, checked', 'table row, hovered', 'choices row, checked', 'button', 'plain button, hovered', 'plain button, held down', 'solid button', 'pressed button', 'disabled button', 'callout', 'callout warn', 'callout danger', 'tree row', 'tree row, selected']
  const low = {}
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme })
    await blank(`${grounds}<script type="module" src="/dist/components/tree.js"></script>`)
    await page.waitForFunction(() => customElements.get('insufferable-tree'))
    low[scheme] = []
    const run = async (name, label = name) => {
      const got = await measure(name)
      see(`${scheme}, ${label}`, `${got.ink} on ${got.ground} = ${got.ratio}`)
      if (got.ratio < 4.5) low[scheme].push(label)
    }
    for (const name of names) {
      if (name.includes('hovered')) await page.hover(`[data-g="${name}"]`)
      if (name.includes('held')) { await page.hover(`[data-g="${name}"]`); await page.mouse.down() }
      await run(name)
      if (name.includes('held')) await page.mouse.up()
      await page.mouse.move(700, 5)
    }
    await page.locator('[data-g="tree row, selected"]').focus()
    await run('tree row, selected', 'tree row, selected, focus in the tree')
  }
  see('under 4.5', low)
  const under = ['plain button, held down', 'solid button', 'pressed button']
  expect('under 4.5', low, { light: under, dark: under })
}, { viewport: { width: 800, height: 900 } })

// ---- 5. long, narrow, forced colours ----
await probe('5. long and narrow', async ({ page, blank, see, expect, engine }) => {
  const five = `<p id="p"><code>tariffa</code> ${tag('Inherited from the parent template', ' id="t"')}</p><p id="q"><code>tariffa</code></p>`
  const box = () => {
    const t = document.querySelector('#t'), r = t.getBoundingClientRect(), h = (s) => Math.round(document.querySelector(s).getBoundingClientRect().height * 10) / 10
    return { tag: `${Math.round(r.width)}x${Math.round(r.height)}`, lineWith: h('#p'), lineWithout: h('#q'), pageOverflows: document.documentElement.scrollWidth > innerWidth }
  }
  await blank(five)
  see('wide', await page.evaluate(box))
  await blank(`<div style="inline-size:120px">${five}</div>`)
  see('in 120px', await page.evaluate(box))
  await page.setViewportSize({ width: 320, height: 600 })
  await blank(five)
  see('at 320px', await page.evaluate(box))
  for (const width of [320, 240, 180]) {
    await blank(`<aside class="pane" id="a" style="inline-size:${width}px"><header><h2 id="h">Inspector</h2> ${tag('IfcBuildingElementProxy', ' id="t"')}</header><p>x</p></aside>`)
    const got = await page.evaluate(() => {
      const a = document.querySelector('#a'), t = document.querySelector('#t').getBoundingClientRect(), h = document.querySelector('#h')
      return { tag: `${Math.round(t.width)}x${Math.round(t.height)}`, pastPane: Math.round(t.right - a.getBoundingClientRect().right), paneScrollsSideways: a.scrollWidth > a.clientWidth, headingWidth: Math.round(h.getBoundingClientRect().width), headingCut: h.scrollWidth > h.clientWidth }
    })
    see(`pane head ${width}px`, got)
  }
  await page.setViewportSize({ width: 800, height: 600 })
  await page.emulateMedia({ forcedColors: 'active' })
  await blank(`<p>${tag('String', ' id="t"')}</p>`)
  const forced = await page.$eval('#t', (e) => { const s = getComputedStyle(e); return { media: matchMedia('(forced-colors: active)').matches, color: s.color, border: `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}` } })
  see(`forced colours, emulated in ${engine}`, forced)
  if (engine !== 'webkit') expect('the outline and the words take the system ink', forced.border.endsWith(forced.color), true)
})
