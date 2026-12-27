// Chips: a value with no place to break, the chip in a form, the place that goes, the list in the tree.
import { probe } from './browser.mjs'

const icon = '<script type="module" src="/dist/components/icon.js"></script>'
const x = '<insufferable-icon name="x"></insufferable-icon>'
const chip = (id, html, attrs = '') => `<li>${html} <button ${attrs}commandfor="${id}" command="--remove" value="v" aria-label="Remove">${x}</button></li>`

const values = {
  css: 'font-feature-settings:"liga"1,"kern"1,"onum"1',
  url: 'https://example.org/archive/orchard/2026/quince_paste_long_report_final_revision.pdf',
  german: 'Donaudampfschifffahrtsgesellschaftskapitänsmützenhalterung',
  arabic: 'استقلاليتهماالمستقبليةوالمتكاملةللمؤسساتالحكوميةوالاستثمارية',
}
const long = () => {
  let n = 0
  return Object.entries(values).flatMap(([name, v]) => ['code', 'plain'].flatMap((as) => [280, 200].map((w) => {
    const id = `l${n++}`
    return `<div style="inline-size:${w}px"><ul class="chips" id="${id}" data-case="${name} ${as} ${w}">${chip(id, as === 'code' ? `<code>${v}</code>` : v)}</ul></div>`
  }))).join('') + `<div style="inline-size:280px"><ul class="chips" id="short" data-case="short">${chip('short', 'Quince')}</ul></div>`
}
const measure = () => ({
  scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  cases: [...document.querySelectorAll('[data-case]')].map((ul) => {
    const li = ul.firstElementChild, b = li.querySelector('button').getBoundingClientRect(), l = li.getBoundingClientRect(), u = ul.getBoundingClientRect()
    return { case: ul.dataset.case, out: Math.round(l.right - u.right), w: +b.width.toFixed(1), h: +b.height.toFixed(1), tall: Math.round(l.height) }
  }),
})
const rules = {
  min0: 'ul.chips>li{min-inline-size:0}',
  max100: 'ul.chips>li{max-inline-size:100%}',
  wrap: 'ul.chips>li{overflow-wrap:anywhere}',
  none: 'ul.chips>li>button{flex:none}',
}
const variants = { 'as shipped': '' }
const names = Object.keys(rules)
for (let m = 1; m < 16; m++) {
  const set = names.filter((_, i) => m & (1 << i))
  variants[set.join('+')] = set.map((k) => rules[k]).join('')
}
Object.assign(variants, {
  'base: code anywhere': 'code{overflow-wrap:anywhere}',
  'base: code break-word': 'code{overflow-wrap:break-word}',
  'base: body break-word': 'body{overflow-wrap:break-word}',
})

await probe('chips: a value with no place to break', async ({ page, blank, see, expect }) => {
  const good = {}
  for (const root of [100, 200]) {
    await blank(`<style>html{font-size:${root}%}</style>${icon}${long()}`)
    await page.evaluate(() => document.fonts.ready)
    for (const [name, css] of Object.entries(variants)) {
      const style = await page.addStyleTag({ content: css || ' ' })
      const { scroll, cases } = await page.evaluate(measure)
      await style.evaluate((el) => el.remove())
      const short = cases.at(-1)
      const bad = cases.filter((c) => c.out > 0 || Math.abs(c.w - short.w) > 0.5 || Math.abs(c.h - short.w) > 0.5)
      ;(good[name] ??= []).push(!bad.length && !scroll)
      if (name === 'as shipped' || name === 'min0+wrap+none' || name.startsWith('base')) {
        see(`${root}% ${name}: button on the short chip ${short.w}x${short.h}; page scroll ${scroll}; bad ${bad.length} of ${cases.length - 1}`, bad.map((c) => `${c.case}: out ${c.out}, ${c.w}x${c.h}`))
      }
    }
  }
  const cures = Object.keys(good).filter((k) => good[k].every(Boolean))
  see('variants that cure every case at both sizes', cures)
  expect('as shipped is at fault', good['as shipped'].some((g) => !g), true)
  expect('wrap alone cures', cures.includes('wrap'), true)
  for (const k of ['min0', 'max100', 'none', 'min0+max100+none', 'base: code anywhere']) expect(`${k} does not cure all`, cures.includes(k), false)

  // Control: short chips, wide page, not a pixel moves.
  await page.setViewportSize({ width: 1280, height: 700 })
  await page.goto(page.url().replace('blank.html', 'dev/chips.html'))
  await page.evaluate(() => document.fonts.ready)
  const rects = () => page.$$eval('#anatomy ul.chips li, #anatomy ul.chips button, #heard li, #heard button, #rtl li', (els) => els.map((e) => JSON.stringify(e.getBoundingClientRect())))
  const before = await rects()
  await page.addStyleTag({ content: rules.wrap })
  expect('short chips unchanged on a wide page', await rects(), before)
  await page.setViewportSize({ width: 320, height: 700 })

  // What the cure and a global code rule cost in a table at 320: the width of each column.
  const widths = () => page.$$eval('td', (t) => t.map((e) => Math.round(e.getBoundingClientRect().width)))
  const note = 'A long note about the tracking of the body text in print, long enough to press on its neighbours'
  for (const [what, first, css] of [
    ['chips in a cell, li wraps anywhere', `<ul class="chips">${chip('t', 'Quince')}</ul>`, rules.wrap],
    ['code in a cell, code wraps anywhere', '<code>letter-spacing</code>', 'code{overflow-wrap:anywhere}'],
  ]) {
    await blank(`<table><tr><td>${first}</td><td>${note}</td></tr></table>`)
    const tall = () => page.$$eval('li', (l) => l.map((e) => e.offsetHeight))
    const before = await widths(), low = await tall()
    await page.addStyleTag({ content: css })
    see(`${what}: columns before and after`, [before, await widths()])
    if (low.length) expect('the price of the cure: a short chip in a squeezed cell breaks its word', (await tall())[0] > low[0], true)
  }
}, { viewport: { width: 320, height: 700 } })

const form = (attrs) => `${icon}<form><label>Batch <input name="n" value="Autumn"></label>
<ul class="chips" id="l" aria-label="Fruit">${chip('l', 'Quince', attrs)}${chip('l', 'Medlar', attrs)}</ul><button>Save</button></form>
<script>
window.log = []
document.addEventListener('command', (e) => log.push('command'), true)
document.addEventListener('submit', (e) => { e.preventDefault(); log.push('submit ' + (e.submitter?.textContent.trim() || 'chip')) }, true)
</script>`

await probe('chips: in a form', async ({ page, blank, see, expect }) => {
  const acts = {
    click: () => page.click('li button >> nth=0'),
    'Enter on the chip': async () => { await page.focus('li button >> nth=0'); await page.keyboard.press('Enter') },
    'Space on the chip': async () => { await page.focus('li button >> nth=0'); await page.keyboard.press('Space') },
    'Enter in the field': async () => { await page.focus('input'); await page.keyboard.press('Enter') },
  }
  for (const [kind, attrs] of [['untyped', ''], ['type=button', 'type="button" ']]) {
    const got = {}
    for (const [name, act] of Object.entries(acts)) {
      await blank(form(attrs)); await act(); await page.waitForTimeout(80)
      got[name] = (await page.evaluate(() => log)).join(', ') || 'nothing'
    }
    expect(kind, got, kind === 'untyped'
      ? { click: 'nothing', 'Enter on the chip': 'nothing', 'Space on the chip': 'nothing', 'Enter in the field': 'submit Save' }
      : { click: 'command', 'Enter on the chip': 'command', 'Space on the chip': 'command', 'Enter in the field': 'submit Save' })
  }
  // Is commandfor needed, and need it be the list?
  await blank(`<p id="elsewhere"></p><ul class="chips"><li>a <button id="a" command="--remove">x</button></li><li>b <button id="b" command="--remove" commandfor="elsewhere">x</button></li></ul>
<script>window.log = []; document.addEventListener('command', (e) => log.push(e.source.id + ' to ' + e.target.id), true)</script>`)
  await page.click('#a'); await page.click('#b')
  expect('no commandfor, no command; another target is heard', await page.evaluate(() => log), ['b to elsewhere'])
})

// The five cases. `page` is the handler of dev/chips.html; `short` is the proposed one.
const handlers = {
  page: `document.addEventListener('command', ({ command, source }) => {
    if (command !== '--remove') return
    const item = source.closest('li'), next = item.nextElementSibling ?? item.previousElementSibling
    app(source.value)
    next?.querySelector('button')?.focus()
  }, true)`,
  short: `addEventListener('keydown', (event) => {
    if (event.repeat && event.key === 'Enter' && event.target.closest('.chips button')) event.preventDefault()
  }, true)
  document.addEventListener('command', ({ command, source }) => {
    if (command !== '--remove') return
    const list = source.closest('.chips')
    const place = [...list.querySelectorAll('button')].indexOf(source)
    app(source.value)
    if (source.isConnected) return
    const left = document.getElementById(list.id).querySelectorAll('button')
    ;(left[place] ?? left[place - 1] ?? document.getElementById('field')).focus()
  }, true)`,
}
const five = (handler, words, mode) => `<label>Add <input id="field"></label><ul class="chips" id="l"></ul><p role="status" id="said"></p><script>
let words = ${JSON.stringify(words)}
const list = () => document.getElementById('l')
const item = (w) => '<li>' + w + ' <button type="button" commandfor="l" command="--remove" value="' + w + '" aria-label="Remove ' + w + '">x</button></li>'
list().innerHTML = words.map(item).join('')
function app(value) {
  if ('${mode}' === 'refuse') return void (said.textContent = value + ' is in use.')
  words = words.filter((w) => w !== value)
  if ('${mode}' === 'redraw') list().outerHTML = '<ul class="chips" id="l">' + words.map(item).join('') + '</ul>'
  else list().querySelector('[value="' + value + '"]').closest('li').remove()
}
${handler}
</script>`
const state = (page) => page.evaluate(() => {
  const e = document.activeElement
  return `${[...document.querySelectorAll('.chips button')].map((b) => b.value).join(' ')} | ${e === document.body ? 'body' : e.value || e.id}`
})

await probe('chips: the place that goes', async ({ page, blank, see, expect }) => {
  const all = ['Quince', 'Medlar', 'Rowan']
  const cases = [
    ['middle', all, 1, 'remove', 'Quince Rowan | Rowan'],
    ['last', all, 2, 'remove', 'Quince Medlar | Medlar'],
    ['only', ['Quince'], 0, 'remove', ' | field'],
    ['held Enter', all, 0, 'held', 'Medlar Rowan | Medlar'],
    ['refused', all, 1, 'refuse', 'Quince Medlar Rowan | Medlar'],
    ['drawn again, middle', all, 1, 'redraw', 'Quince Rowan | Rowan'],
    ['drawn again, last', all, 2, 'redraw', 'Quince Medlar | Medlar'],
  ]
  for (const [name, handler] of Object.entries(handlers)) {
    const got = {}
    for (const [what, words, at, mode] of cases) {
      await blank(five(handler, words, mode))
      await page.focus(`.chips button >> nth=${at}`)
      if (mode === 'held') { for (let i = 0; i < 4; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter') }
      else await page.keyboard.press('Enter')
      got[what] = await state(page)
    }
    const want = Object.fromEntries(cases.map((c) => [c[0], c[4]]))
    if (name === 'short') expect('the short handler', got, want)
    else {
      see('the handler of dev/chips.html', got)
      expect('control: it misses some', Object.keys(want).filter((k) => got[k] !== want[k]), ['only', 'held Enter', 'refused', 'drawn again, middle', 'drawn again, last'])
    }
  }
  for (const url of ['dev/card.html', 'dev/demo.html', 'examples/app/index.html']) {
    await blank('')
    await page.goto(page.url().replace('blank.html', url))
    await page.locator('.chips button').first().focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
    expect(`${url}: focus after a removal`, await page.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.outerHTML.slice(0, 60)), 'body')
  }
})

await probe('chips: the list in Chromium\'s own tree', async ({ page, blank, see, expect }) => {
  const cdp = await page.context().newCDPSession(page)
  const li = (role) => `<ul class="chips" aria-label="Fruit"${role}><li>Quince <button aria-label="Remove Quince">x</button></li><li>Medlar <button aria-label="Remove Medlar">x</button></li></ul>`
  for (const [name, html] of [['as published', li('')], ['role=list', li(' role="list"')], ['control, role=none', li(' role="none"').replace(' aria-label="Fruit"', '')]]) {
    await blank(html)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    const roles = nodes.filter((n) => !n.ignored).map((n) => n.role.value)
    const got = [roles.filter((r) => r === 'list').length, roles.filter((r) => r === 'listitem').length]
    see(`${name}: lists, items`, got)
    expect(name, got, name.startsWith('control') ? [0, 0] : [1, 2])
  }
}, { engines: ['chromium'] })
