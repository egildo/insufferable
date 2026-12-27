// A label that does not fit: does letting the button wrap cure it, and what else moves?
// CANDIDATE is an override laid over the built sheet in @layer ins.components, inside button's own scope.
// Parts: the failing cases at 320 px; the dev pages before and after (the control); rows and cells under pressure;
// a busy two-line button. PART=cases,pages,squeeze,busy picks some.
import { probe } from './browser.mjs'

// `e` and `f` also hold the icon at its size: a rule of its own, after the button's.
const scoped = (css) => `@layer ins.components { @scope (:root, :host) to (insufferable-tabs, insufferable-menu, th[aria-sort], insufferable-calendar td) { button { ${css} } ${css.includes('flex-shrink') ? 'button > insufferable-icon { flex: none }' : ''} } }`
const RULES = {
  shipped: '',
  a: 'white-space: normal',
  b: 'white-space: normal; max-inline-size: 100%',
  'c anywhere': 'white-space: normal; max-inline-size: 100%; overflow-wrap: anywhere',
  'c break-word': 'white-space: normal; max-inline-size: 100%; overflow-wrap: break-word',
  e: 'white-space: normal; max-inline-size: 100%; flex-shrink: 0; overflow-wrap: break-word',
  f: 'white-space: normal; max-inline-size: 100%; flex-shrink: 0; overflow-wrap: break-word; padding-block: var(--ins-space-1)',
}
const FINAL = ['a', 'b', 'c anywhere', 'c break-word', 'e', 'f']
const parts = (process.env.PART ?? 'cases,pages,squeeze,busy').split(',')

const LONG = 'Entwurf speichern und an die ganze Küche senden'
const WORD = 'Donaudampfschifffahrtsgesellschaftskapit' // forty letters
const icon = '<insufferable-icon name="mail"></insufferable-icon>'
const script = '<script type="module" src="/dist/components/icon.js"></script><script type="module" src="/dist/components/toolbar.js"></script>'
const LABELS = {
  'word with &shy;': 'Donau&shy;dampf&shy;schifffahrts&shy;gesellschafts&shy;kapit',
  long: LONG,
  word: WORD,
  'icon+long': `${icon} ${LONG}`,
  'long+count': `${LONG} <data value="1284">1.284</data>`,
  'icon+long+count': `${icon} ${LONG} <data value="1284">1.284</data>`,
  'icon button': null,
}
const button = (label) => label === null ? `<button id="b" aria-label="${LONG}">${icon}</button>` : `<button id="b" class="solid">${label}</button>`
const PLACES = {
  page: (b) => b,
  'box 200': (b) => `<div style="inline-size:200px">${b}</div>`,
  footer: (b) => `<dialog id="d"><header><h2>Senden</h2></header><p>Text.</p><form method="dialog"><footer>${b}</footer></form></dialog>`,
  toolbar: (b) => `<insufferable-toolbar aria-label="t"><button>Neu</button>${b}</insufferable-toolbar>`,
}
const ready = (page) => page.evaluate(async () => { await customElements.whenDefined('insufferable-icon'); await document.fonts.ready })

// Everything read off one button: its size, what leaves it, where the lines, the icon and the count sit.
const read = (page) => page.$eval('#b', (b) => {
  const box = b.getBoundingClientRect(), r = (n) => Math.round(n * 10) / 10
  const words = [], broken = []
  const walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT)
  for (let t; (t = walk.nextNode());) {
    if (t.parentElement !== b) continue
    for (const m of t.data.matchAll(/\S+/g)) {
      const range = document.createRange(); range.setStart(t, m.index); range.setEnd(t, m.index + m[0].length)
      const rects = [...range.getClientRects()].filter((q) => q.width > 0.5)
      if (new Set(rects.map((q) => Math.round(q.top))).size > 1) broken.push(m[0])
      words.push(...rects)
    }
  }
  const lines = []
  for (const q of words) {
    const line = lines.find((l) => Math.abs(l.top - q.top) < 4)
    if (line) { line.left = Math.min(line.left, q.left); line.right = Math.max(line.right, q.right) } else lines.push({ top: q.top, bottom: q.bottom, left: q.left, right: q.right })
  }
  const all = [...words, ...[...b.children].map((c) => c.getBoundingClientRect())]
  const out = Math.max(0, ...all.map((q) => Math.max(q.right - box.right, box.left - q.left, q.bottom - box.bottom, box.top - q.top)))
  const d = b.closest('dialog')
  const where = (e) => {
    if (!e || !lines.length) return undefined
    const q = e.getBoundingClientRect(), cy = q.top + q.height / 2, i = lines.findIndex((l) => cy >= l.top - 2 && cy <= l.bottom + 2)
    const textMid = (lines[0].top + lines.at(-1).bottom) / 2
    return { line: i >= 0 ? i + 1 : Math.abs(cy - textMid) < 3 ? 'between lines, mid-block' : 'between lines', gap: r(Math.max(Math.min(...lines.map((l) => l.left)) - q.right, q.left - Math.max(...lines.map((l) => l.right)))) }
  }
  const spread = (key) => lines.length > 1 ? r(Math.max(...lines.map(key)) - Math.min(...lines.map(key))) : 0
  return {
    w: r(box.width), h: r(box.height), page: document.documentElement.scrollWidth,
    dialog: d ? [d.scrollWidth, d.clientWidth] : undefined,
    out: r(out), lines: lines.length, broken,
    align: lines.length > 1 ? (spread((l) => (l.left + l.right) / 2) < 2 ? 'centred' : spread((l) => l.left) < 2 ? 'start' : 'other') : undefined,
    textAlign: getComputedStyle(b).textAlign,
    // line box to the inner edge of the border
    gapBlock: lines.length ? r((box.height - 2 - lines.length * parseFloat(getComputedStyle(b).lineHeight)) / 2) : undefined,
    icon: where(b.querySelector('insufferable-icon')), count: where(b.querySelector('data')),
    iconW: b.querySelector('insufferable-icon') ? r(b.querySelector('insufferable-icon').getBoundingClientRect().width) : undefined,
  }
})

if (parts.includes('cases')) await probe('button: long words at 320', async ({ page, blank, see, expect }) => {
  for (const [rule, css] of Object.entries(RULES)) {
    const bad = []
    for (const [place, wrap] of Object.entries(PLACES)) for (const [kind, label] of Object.entries(LABELS)) {
      await blank(`<meta name="viewport" content="width=device-width"><style>${css && scoped(css)}</style>${wrap(button(label))}${script}`)
      if (place === 'footer') await page.$eval('#d', (d) => d.showModal())
      await ready(page)
      const got = await read(page)
      see(`${rule} | ${place} | ${kind}`, got)
      if (got.out > 1 || got.page > 320 || (got.dialog && got.dialog[0] > got.dialog[1])) bad.push(`${place} ${kind}`)
    }
    see(`${rule}: cases still failing`, bad)
    if (rule === 'shipped') expect('the shipped sheet fails somewhere', bad.length > 0, true)
    if (rule === 'c anywhere') expect(`${rule} cures every case`, bad, [])
    if (rule === 'e') expect('e leaves only the unbroken word', bad, ['box 200 word', 'footer word'])
  }
}, { viewport: { width: 320, height: 700 } })

const PAGES = ['button', 'toolbar', 'dialog', 'chips', 'table', 'calendar', 'tabs', 'menu', 'demo']
// Every button that has a box, in the page and then in each dialog and popover opened in turn.
const census = (page) => page.evaluate(async () => {
  const out = {}, all = [...document.querySelectorAll('*')].flatMap((e) => e.shadowRoot ? [...e.shadowRoot.querySelectorAll('button')] : e.localName === 'button' ? [e] : [])
  const take = (within, tag) => all.forEach((b, i) => {
    if (within && !within.contains(b)) return
    const q = b.getBoundingClientRect()
    if (!q.width) return
    const o = within ? within.getBoundingClientRect() : { left: -scrollX, top: -scrollY }
    out[`${tag}${i} "${(b.textContent.trim() || b.ariaLabel || '').replace(/\s+/g, ' ').slice(0, 40)}"`] = [q.left - o.left, q.top - o.top, q.width, q.height]
  })
  take(null, '#')
  for (const d of document.querySelectorAll('dialog, [popover]')) {
    if (d.open || d.matches(':popover-open')) continue
    try { d.localName === 'dialog' ? d.showModal() : d.showPopover() } catch { continue }
    take(d, `${d.id || d.localName} #`)
    d.localName === 'dialog' ? d.close() : d.hidePopover()
  }
  return { buttons: out, page: document.documentElement.scrollWidth }
})

if (parts.includes('pages')) for (const width of [1280, 390, 320]) await probe(`button: dev pages at ${width}`, async ({ page, base, see, expect }) => {
  const seen = Object.fromEntries(FINAL.map((r) => [r, []]))
  let total = 0
  for (const name of PAGES) {
    await page.goto(`${base}/dev/${name}.html`, { waitUntil: 'load' })
    await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important }' })
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500)
    const before = await census(page)
    total += Object.keys(before.buttons).length
    for (const rule of FINAL) {
      const style = await page.addStyleTag({ content: scoped(RULES[rule]) })
      const after = await census(page)
      const sized = [], moved = []
      for (const [key, b] of Object.entries(before.buttons)) {
        const a = after.buttons[key]
        if (!a) { sized.push(`${key} gone`); continue }
        const d = a.map((v, i) => Math.abs(v - b[i]))
        if (d[2] > 0.5 || d[3] > 0.5) sized.push(`${key} ${b[2].toFixed(1)}x${b[3].toFixed(1)} -> ${a[2].toFixed(1)}x${a[3].toFixed(1)}`)
        else if (d[0] > 0.5 || d[1] > 0.5) moved.push(`${key} by ${(a[0] - b[0]).toFixed(1)},${(a[1] - b[1]).toFixed(1)}`)
      }
      if (sized.length || moved.length || before.page !== after.page) seen[rule].push({ name, page: [before.page, after.page], sized, moved: moved.length, first: moved.slice(0, 3) })
      await style.evaluate((s) => s.remove())
    }
  }
  see('buttons measured', total)
  for (const rule of FINAL) {
    for (const row of seen[rule]) see(`${rule} | ${row.name}`, row)
    if (!seen[rule].length) see(rule, 'nothing moved')
  }
}, { viewport: { width, height: 800 } })

const PROSE = 'Die Lieferung der Quitten aus dem Garten hinter der alten Schule ist am Dienstag angekommen und wartet in der Küche.'
const SQUEEZE = {
  'flex row, prose beside': `<div style="display:flex;gap:8px;align-items:center"><p>${PROSE}</p><button id="b">Als bezahlt markieren</button></div>`,
  'grid 1fr auto': `<div style="display:grid;grid-template-columns:1fr auto;gap:8px"><p>${PROSE}</p><button id="b">Als bezahlt markieren</button></div>`,
  'table cell': `<table style="inline-size:100%"><tr><td>${PROSE}</td><td><button id="b">Als bezahlt markieren</button></td></tr></table>`,
  'table, numbers and two words': `<table style="inline-size:100%"><tr><td>${PROSE}</td><td>1.284,00</td><td><button id="b">Neu laden</button></td></tr></table>`,
  'flex row, one word': `<div style="display:flex;gap:8px"><p>${PROSE}</p><button id="b">Speichern</button></div>`,
  'table, one word': `<table style="inline-size:100%"><tr><td>${PROSE}</td><td>${PROSE}</td><td><button id="b">Speichern</button></td></tr></table>`,
}
if (parts.includes('squeeze')) for (const width of [390, 320]) await probe(`button: a short label under pressure at ${width}`, async ({ page, blank, see }) => {
  for (const [rule, css] of Object.entries(RULES)) for (const [place, html] of Object.entries(SQUEEZE)) {
    await blank(`<meta name="viewport" content="width=device-width"><style>${css && scoped(css)}</style>${html}`)
    await page.evaluate(() => document.fonts.ready)
    const g = await read(page)
    see(`${rule} | ${place}`, `${g.w}x${g.h} lines ${g.lines} page ${g.page} out ${g.out}${g.broken.length ? ` BROKEN ${g.broken}` : ''}`)
  }
}, { viewport: { width, height: 700 } })

if (parts.includes('busy')) await probe('button: busy on two lines', async ({ page, blank, see, expect }) => {
  for (const [kind, label] of Object.entries({ words: LONG, span: `<span>${LONG}</span>`, 'icon+count': LABELS['icon+long+count'] })) {
    await blank(`<style>${scoped(RULES.f)} *, *::after { animation: none !important } body { padding: 20px }</style><div style="inline-size:200px"><button id="b">${label}</button></div>${script}`)
    await ready(page)
    const size = () => page.$eval('#b', (b) => [b.getBoundingClientRect().width, b.getBoundingClientRect().height])
    const before = await size()
    await page.$eval('#b', (b) => { b.ariaBusy = 'true' })
    const during = await size(), clip = await page.locator('#b').boundingBox()
    const withRing = await page.screenshot({ clip })
    await page.addStyleTag({ content: '#b::after { content: none !important }' })
    const without = await page.screenshot({ clip })
    // Where the two shots differ is the ring.
    const off = await page.evaluate(async (two) => {
      const [p, q] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height) }))
      let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1
      for (let k = 0; k < p.data.length; k += 4) if (Math.abs(p.data[k] - q.data[k]) + Math.abs(p.data[k + 1] - q.data[k + 1]) > 12) { const x = (k / 4) % p.width, y = Math.floor(k / 4 / p.width); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
      return { ring: [x1 - x0 + 1, y1 - y0 + 1], offCentre: [(x0 + x1 + 1) / 2 - p.width / 2, (y0 + y1 + 1) / 2 - p.height / 2] }
    }, [withRing.toString('base64'), without.toString('base64')])
    see(kind, { before, during, ...off })
    expect(`${kind}: same size while busy`, during, before)
    expect(`${kind}: ring within 1px of the middle`, off.offCentre.every((v) => Math.abs(v) <= 1), true)
  }
})
