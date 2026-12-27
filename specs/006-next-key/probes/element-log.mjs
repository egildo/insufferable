// The log element: lines without a mark, what else a line holds, and whether Chromium still sees a list.
import { probe } from './browser.mjs'

const time = '<time datetime="10:42">10:42</time>'
const mark = ' <small class="status ok">Done</small>'
const li = (words, marked, when = time) => `<li>${when}${marked ? mark : ''} <span>${words}</span></li>`
const long = 'Page 2 could not be drawn because the image it asks for is not in the folder any more'
const logs = {
  all: [li('Printed 2 pages', true), li('Label 7 did not print', true)],
  none: [li('Printed 2 pages', false), li('Label 7 did not print', false)],
  mixed: [li('Printed 2 pages', true), li('Label 7 did not print', false)],
  longBare: [li('Printed 2 pages', true), li('Label 7 did not print', false), li(long, false)],
  longMarked: [li(long, true), li('Label 7 did not print', false)],
}
const spanRepair = 'ol.log > li > time + :not(small.status) { grid-column: 2 / -1 }'
const thirdRepair = 'ol.log > li > span:last-child { grid-column: 3 }'
const draw = (width) => Object.entries(logs).map(([name, lines]) => `<div style="inline-size:${width}px"><ol class="log" id="${name}">${lines.join('')}</ol></div>`).join('')

// For each line: where the words start (from the list's edge), the width of their box, how many lines they take.
const measure = () => document.fonts.ready.then(() => Object.fromEntries([...document.querySelectorAll('ol.log')].map((ol) => [ol.id, [...ol.children].map((line) => {
  const words = line.lastElementChild.matches('time') ? line.lastChild : line.lastElementChild
  const range = document.createRange(); range.selectNodeContents(words)
  const rects = [...range.getClientRects()]
  const box = words.nodeType === 1 ? words.getBoundingClientRect() : range.getBoundingClientRect()
  return { left: Math.round(box.left - ol.getBoundingClientRect().left), width: Math.round(box.width), lines: new Set(rects.map((r) => Math.round(r.top))).size }
})])))
const rects = () => [...document.querySelectorAll('#all *')].map((e) => JSON.stringify(e.getBoundingClientRect()))

await probe('log: a line without a mark', async ({ page, blank, see, expect }) => {
  for (const width of [300, 610, 1200]) {
    await blank(draw(width))
    const now = await page.evaluate(measure)
    see(`${width}px as built`, now)
    const control = await page.evaluate(rects)
    expect(`${width} as built, mixed: one edge`, now.mixed[0].left === now.mixed[1].left, false)
    for (const [name, css] of [['span 2 / -1', spanRepair], ['column 3', thirdRepair]]) {
      const tag = await page.addStyleTag({ content: css })
      const after = await page.evaluate(measure)
      see(`${width}px ${name}`, after)
      expect(`${width} ${name}: the all-marked log does not move`, await page.evaluate(rects), control)
      expect(`${width} ${name}, mixed: one edge`, after.mixed[0].left === after.mixed[1].left, name === 'column 3')
      await tag.evaluate((e) => e.remove())
    }
  }
  // No line marked, one long: is anything lost?
  await blank(`<div style="inline-size:300px"><ol class="log" id="unmarked">${[long, 'Label 7 did not print'].map((w) => li(w, false)).join('')}</ol></div>`)
  const u = await page.evaluate(measure)
  see('no mark anywhere, one long line', u.unmarked)
  expect('no mark anywhere: the long line loses only the gap before the empty column', u.unmarked[0].width, 245)

  // Bare words, as the recipe's first page writes them: no element to select.
  await blank(`<div style="inline-size:300px"><ol class="log" id="bare"><li>${time}${mark} <span>Printed 2 pages</span></li><li>${time} Removed Quince jelly from the notebook, kept until 25 January.</li></ol></div>`)
  const before = await page.evaluate(measure)
  await page.addStyleTag({ content: spanRepair + thirdRepair })
  see('bare words at 300', before.bare)
  expect('bare words are not moved by either rule', await page.evaluate(measure), before)

  // Markup alone: a mark with no kind, and a word in every line.
  await blank(`<div style="inline-size:300px"><ol class="log" id="kindless">${['Printed 2 pages', 'Label 7 did not print'].map((w) => `<li>${time} <small class="status">Event</small> <span>${w}</span></li>`).join('')}</ol></div>`)
  see('kindless mark', await page.evaluate(() => { const s = document.querySelector('small.status'), c = getComputedStyle(s); return { w: s.offsetWidth, h: s.offsetHeight, ground: c.backgroundColor } }))
  const k = await page.evaluate(measure)
  expect('kindless mark: one edge', k.kindless[0].left, k.kindless[1].left)
})

const path = 'a'.repeat(100)
const cases = {
  plain: li('Printed 2 pages', true),
  link: li('Image missing on <a href="#p2">page 2</a>', true),
  code: li('Not embedded: <code>SourceSans3-Regular</code>', true),
  buttonInSpan: li('Label 7 did not print <button type="button" class="plain">Print again</button>', true),
  buttonLoose: `<li>${time}${mark} <span>Label 7 did not print</span> <button type="button" class="plain">Print again</button></li>`,
  sentences: li('Printed 11 of 12 labels. Label 7 did not print because the tray was empty.', true),
  path: li(path, true),
  date: li('Removed Quince jelly from the notebook', true, '<time datetime="2026-12-25T17:05">25 Dec 2026, 17:05</time>'),
}
const room = () => document.fonts.ready.then(() => [...document.querySelectorAll('ol.log')].map((ol) => {
  const line = ol.firstElementChild, w = line.querySelector('span'), t = line.querySelector('time'), b = line.querySelector(':scope > button')
  return [ol.id, { tracks: getComputedStyle(ol).gridTemplateColumns, over: ol.scrollWidth - ol.clientWidth, words: Math.round(w.getBoundingClientRect().width), timeHigh: Math.round(t.getBoundingClientRect().height), lineHigh: Math.round(line.getBoundingClientRect().height), ...(b && { buttonLeft: Math.round(b.getBoundingClientRect().left), buttonBelow: b.getBoundingClientRect().top >= w.getBoundingClientRect().bottom }) }]
}))
const pageWider = () => document.documentElement.scrollWidth - innerWidth

await probe('log: what else a line holds, 300px', async ({ page, blank, see, expect }) => {
  const all = Object.entries(cases).map(([name, line]) => `<ol class="log" id="${name}">${line}</ol>`).join('')
  for (const [name, css] of [['as built', ''], ['anywhere on span', 'ol.log > li > span { overflow-wrap: anywhere }'], ['anywhere on ol', 'ol.log { overflow-wrap: anywhere }'], ['break-word on span', 'ol.log > li > span { overflow-wrap: break-word }']]) {
    await blank(`<style>body{margin:0}${css}</style>${all}`)
    see(name, Object.fromEntries(await page.evaluate(room)))
    const over = await page.evaluate(pageWider)
    see(`${name}: page wider by`, over)
    expect(`${name}: the path widens the page`, over > 0, !name.startsWith('anywhere'))
  }
}, { viewport: { width: 300, height: 900 } })

await probe('log: the tree Chromium builds', async ({ page, blank, expect }) => {
  const cdp = await page.context().newCDPSession(page)
  for (const [attribute, want] of [['', 1], [' role="log"', 0]]) {
    await blank(`<ol class="log"${attribute}>${logs.all.join('')}</ol>`)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    const count = (role) => nodes.filter((n) => !n.ignored && n.role?.value === role).length
    expect(`ol.log${attribute}: lists`, count('list'), want)
    expect(`ol.log${attribute}: items`, count('listitem'), want * 2)
  }
}, { engines: ['chromium'] })
