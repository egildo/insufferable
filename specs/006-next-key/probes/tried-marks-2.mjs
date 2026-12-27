// Tag and count: the plans in elements/marks.md, tried by hand. Each case as written, on the shipped sheet and on the planned rule.
//   node specs/006-next-key/probes/tried-marks-2.mjs
// The planned rule is put in place of dist's own, in memory. No shipped file is touched.
import { readFileSync } from 'node:fs'
import { contrast } from '../../../dist/color.js'
import { probe } from './browser.mjs'

const today = readFileSync(new URL('../../../dist/insufferable.css', import.meta.url), 'utf8')
const from = /\n  :is\(button, summary, label, legend, insufferable-tree li > span\) > data \{\n/
if (!from.test(today)) throw new Error('the built sheet no longer has the count rule of cda1976')
const planned = today.replace(from, '\n  :is(button, summary, label, legend, insufferable-tree li > span) > data,\n  header > :is(h1, h2, h3, h4, h5, h6) > data {\n    unicode-bidi: isolate;\n')
const sheets = { today, planned }
const n = (v) => `<data value="37">${v}</data>`

await probe('count: where the number is drawn', async ({ page, blank, see, expect }) => {
  const hosts = (name, num) => Object.entries({
    tab: `<insufferable-tabs><button aria-selected="true">${name} ${n(num)}</button></insufferable-tabs>`,
    pill: `<insufferable-tabs class="pill"><button>${name} ${n(num)}</button></insufferable-tabs>`,
    legend: `<fieldset><legend>${name} ${n(num)}</legend></fieldset>`,
    pane: `<aside class="pane"><header><h2>${name} ${n(num)}</h2></header></aside>`,
    button: `<button>${name} ${n(num)}</button>`,
    summary: `<details><summary>${name} ${n(num)}</summary></details>`,
    label: `<label><input type="checkbox"> ${name} ${n(num)}</label>`,
    row: `<insufferable-tree><ul><li><span>${name} ${n(num)}</span></li></ul></insufferable-tree>`,
    'row, name in its own span (dev/count.html)': `<insufferable-tree><ul><li><span><span>${name}</span> ${n(num)}</span></li></ul></insufferable-tree>`,
  }).map(([k, h]) => `<div data-k="${k}">${h}</div>`).join('')
  // where the number stands against the name's own glyphs
  const sides = () => page.$$eval('[data-k]', (all) => Object.fromEntries(all.map((div) => {
    const d = div.querySelector('data'), w = document.createTreeWalker(div, NodeFilter.SHOW_TEXT, (t) => d.contains(t) || !t.textContent.trim() ? 2 : 1)
    const r = document.createRange(); r.selectNodeContents(w.nextNode())
    return [div.dataset.k, d.getBoundingClientRect().left >= r.getBoundingClientRect().right - 1 ? 'right' : 'left']
  })))
  for (const [name, css] of Object.entries(sheets)) for (const [dir, word, num, want] of [['ltr', 'سفرجل', '37', 'right'], ['ltr', 'سفرجل', '٣٧', 'right'], ['rtl', 'Champion', '37', 'left'], ['ltr', 'Champion', '37', 'right'], ['rtl', 'سفرجل', '٣٧', 'left']]) {
    await blank(`<style>${css}</style><script>document.documentElement.dir='${dir}'</script>${hosts(word, num)}`, { css: false })
    const got = await sides(), wrong = Object.keys(got).filter((k) => got[k] !== want)
    see(`${name}, ${dir}, ${word} ${num}: drawn before the name in`, wrong)
    const foreign = (word === 'Champion') === (dir === 'rtl')
    if (name === 'planned') expect(`planned, ${dir}, ${word} ${num}: nowhere`, wrong, [])
    else expect(`today, ${dir}, ${word} ${num}: the fault is there only for a foreign name`, wrong.length > 0, foreign)
  }
})

await probe('count: the rest of the kit, on its own pages', async ({ page, base, see, expect }) => {
  for (const at of ['shell', 'studio', 'log', 'tree', 'choices', 'table', 'count', 'tabs', 'disclosure', 'dialog', 'calendar', 'properties']) {
    const got = {}
    for (const [name, css] of Object.entries(sheets)) {
      await page.unrouteAll()
      await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: css }))
      await page.goto(`${base}/dev/${at}.html`, { waitUntil: 'networkidle' })
      got[name] = await page.$$eval('data', (all) => all.map((d) => { const r = d.getBoundingClientRect(), s = getComputedStyle(d); return { in: d.parentElement.localName + ' in ' + d.parentElement.parentElement.localName, at: [r.x, r.y, r.width, r.height].map(Math.round).join(), weight: s.fontWeight, figures: s.fontVariantNumeric } }))
    }
    const changed = got.today.map((t, i) => [t, got.planned[i]]).filter(([t, p]) => JSON.stringify(t) !== JSON.stringify(p))
    see(`${at}: ${got.today.length} data, changed`, changed.map(([t, p]) => `${t.in}: ${t.weight} ${t.at} -> ${p.weight} ${p.at}`))
    expect(`${at}: nothing changes but a header heading's count`, changed.filter(([t]) => !/^h[1-6] in header$/.test(t.in)).length, 0)
  }
})

await probe('count: the sentences the document gains', async ({ page, blank, see, expect, engine }) => {
  const hosts = (sp) => `<insufferable-tabs><button role="tab" aria-selected="true">Messages${sp}<data value="3">3</data></button></insufferable-tabs><fieldset><legend>Messages${sp}<data value="3">3</data></legend><input></fieldset><header><h2>Messages${sp}<data value="3">3</data></h2></header><button>Messages${sp}<data value="3">3</data></button><button aria-label="Messages, 3"><data value="3">3</data></button>`
  if (engine === 'chromium') for (const sp of ['', ' ']) {
    await blank(hosts(sp))
    const { nodes } = await (await page.context().newCDPSession(page)).send('Accessibility.getFullAXTree')
    const names = nodes.filter((x) => !x.ignored && /^(tab|group|heading|button)$/.test(x.role?.value)).map((x) => `${x.role.value}=${x.name?.value}`)
    see(`names ${sp ? 'with' : 'without'} a space`, names)
  }
  const widths = async (inner) => { await blank(inner); return page.$$eval('[data-w]', (all) => Object.fromEntries(all.map((e) => [e.dataset.w, Math.round(e.getBoundingClientRect().width)]))) }
  const shapes = (d) => `<div style="display:flex;flex-direction:column;align-items:start"><button data-w="button">Name ${d}</button><insufferable-tabs><button data-w="tab">Name ${d}</button></insufferable-tabs><details><summary data-w="summary" style="inline-size:max-content">Name ${d}</summary></details><label data-w="label"><input type="checkbox"> Name ${d}</label><fieldset><legend data-w="legend">Name ${d}</legend></fieldset><header><h2 data-w="heading" style="inline-size:max-content">Name ${d}</h2></header></div>`
  const none = await widths(shapes('')), empty = await widths(shapes('<data></data>')), hid = await widths(shapes('<data hidden></data>'))
  see('gap an empty data takes, px', Object.fromEntries(Object.keys(none).map((k) => [k, empty[k] - none[k]])))
  see('gap a hidden one takes, px', Object.fromEntries(Object.keys(none).map((k) => [k, hid[k] - none[k]])))
  expect('empty, in a button', empty.button - none.button >= 8, true)
})

await probe('tag: the three sentences', async ({ page, blank, see, expect, engine }) => {
  await blank(`<p><code>cliente</code> <small class="tag">String</small></p><p><small class="tag" style="text-transform:none" id="as">String</small></p><textarea></textarea>`)
  const picked = await page.evaluate(() => [...document.querySelectorAll('small')].map((s) => { getSelection().selectAllChildren(s); return getSelection().toString() }))
  see('selected text: capitals by the sheet, then as written', picked)
  expect('the control is as written', picked[1], 'String')
  if (engine === 'chromium') {
    const { nodes } = await (await page.context().newCDPSession(page)).send('Accessibility.getFullAXTree')
    expect("Chromium's tree", nodes.filter((x) => !x.ignored && x.role?.value === 'StaticText' && /^string$/i.test(x.name.value)).map((x) => x.name.value), ['STRING', 'String'])
  }
  const mod = process.platform === 'darwin' ? 'Meta' : 'Control'
  await page.evaluate(() => getSelection().selectAllChildren(document.querySelector('small')))
  await page.keyboard.press(`${mod}+c`); await page.locator('textarea').focus(); await page.keyboard.press(`${mod}+v`)
  see('copied and pasted', await page.inputValue('textarea'))
  expect('"the fill for its ground": it has none', await page.$eval('small', (s) => getComputedStyle(s).backgroundColor), 'rgba(0, 0, 0, 0)')
  // long text: beside, under and whole, broken
  const at = async (w) => { await blank(`<div style="inline-size:${w}px"><p><code>tariffa</code> <small class="tag">Inherited from the parent template</small></p></div>`); return page.$eval('small', (s) => [s.getClientRects().length, s.getBoundingClientRect().top - s.previousElementSibling.getBoundingClientRect().top > 8 ? 'under' : 'beside', s.getBoundingClientRect().height > 30 ? 'broken' : 'one line', Math.round(s.getBoundingClientRect().width)]) }
  const wide = await at(600), mid = await at(wide[3] + 10), narrow = await at(wide[3] - 60)
  see('wide, just wide enough for the tag, narrower than it', [wide, mid, narrow])
  expect('whole and under, then broken', [wide[1], mid[1], mid[2], narrow[2]], ['beside', 'under', 'one line', 'broken'])
})

await probe('tag: where its grey can and cannot go', async ({ page, blank, see, expect }) => {
  const t = '<small class="tag">String</small>'
  for (const scheme of ['light', 'dark']) {
    await blank(`<style>html{color-scheme:${scheme}}</style><button id="rest">x ${t}</button><button class="plain" id="plain">x ${t}</button><button class="plain" id="held">held ${t}</button><button aria-pressed="false" id="toggle">x ${t}</button><button aria-pressed="true" id="pressed">x ${t}</button><button class="solid" id="solid">x ${t}</button>`)
    const b = await page.locator('#held').boundingBox()
    await page.mouse.move(b.x + 5, b.y + 5); await page.mouse.down(); await page.waitForTimeout(600)
    const pairs = await page.evaluate(() => {
      const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
      // each layer painted in turn, page first, so that a clear or a thin ground shows what is under it
      return ['rest', 'plain', 'held', 'toggle', 'pressed', 'solid'].map((id) => {
        const tag = document.querySelector(`#${id} small`), chain = []
        for (let e = tag; e; e = e.parentElement) chain.unshift(getComputedStyle(e).backgroundColor)
        const hex = (colours) => { c.fillStyle = document.documentElement.style.colorScheme; c.clearRect(0, 0, 1, 1); c.fillStyle = getComputedStyle(document.documentElement).colorScheme === 'dark' ? '#000' : '#fff'; c.fillRect(0, 0, 1, 1); for (const k of colours) { c.fillStyle = k; c.fillRect(0, 0, 1, 1) } return '#' + [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('') }
        const body = getComputedStyle(document.body).backgroundColor
        return [id, hex([getComputedStyle(tag).color]), hex(chain), body]
      })
    })
    await page.mouse.up()
    const got = Object.fromEntries(pairs.map(([id, fg, bg]) => [id, Math.round(contrast(fg, bg) * 100) / 100]))
    see(`${scheme}: contrast of the tag by where it sits`, got)
    expect(`${scheme}: on a solid and on a pressed button it falls under 4.5`, [got.solid < 4.5, got.pressed < 4.5], [true, true])
  }
})
