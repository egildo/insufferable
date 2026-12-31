// All of it, or one part: the script that arrives while the third passage is being read.
import { probe } from './browser.mjs'

const passage = (n) => `<div id="p${n}"><h2>Passage ${n}</h2><p style="height:900px">${`Text ${n} of a passage. `.repeat(60)}</p><button id="b${n}" tabindex="0">in ${n}</button><p style="height:400px"></p></div>`
const tag = '<script type="module" src="/dist/components/tabs.js"></script>'
const doc = ({ head = '', mark = '', script = tag }) => `${head}<body><insufferable-tabs><button aria-controls="p1">One</button><button aria-controls="p2">Two</button><button aria-controls="p3" ${mark}>Three</button></insufferable-tabs>${[1, 2, 3].map(passage).join('')}${script}`

// Marks the tab whose panel holds the focus, or else is under the reader's eyes, and keeps it where it was.
const lines = `for (const strip of document.querySelectorAll('insufferable-tabs')) {
  const tabs = [...strip.querySelectorAll(':scope > button[aria-controls]')]
  const panel = (tab) => document.getElementById(tab.getAttribute('aria-controls'))
  const middle = ({ top, bottom }) => top < innerHeight / 2 && bottom > innerHeight / 2
  const tab = tabs.find((t) => panel(t)?.contains(document.activeElement)) ?? tabs.find((t) => panel(t) && middle(panel(t).getBoundingClientRect()))
  if (!tab) continue
  const top = panel(tab).getBoundingClientRect().top
  for (const t of tabs) t.setAttribute('aria-selected', t === tab)
  customElements.whenDefined('insufferable-tabs').then(() => scrollBy(0, panel(tab).getBoundingClientRect().top - top))
}`
const app = '<script type="module">import "/mark.js"; import "/dist/components/tabs.js"</script>'

await probe('late script', async ({ page, base, blank, engine, see, expect }) => {
  let release, mode = 'hold'
  await page.route('**/mark.js', (r) => r.fulfill({ contentType: 'text/javascript', body: lines }))
  await page.route('**/dist/components/tabs.js', async (r) => {
    if (mode === '404') return r.fulfill({ status: 404, body: '' })
    if (mode === 'pass') return r.continue()
    if (mode === 'hold') await new Promise((done) => { release = done })
    else await new Promise((done) => setTimeout(done, mode))
    await r.continue()
  })
  // blank() waits for load, which a held script never reaches: register the page, then visit it again.
  const serve = async (parts) => { mode = 'pass'; await page.goto('about:blank'); await blank(doc(parts)); await page.goto('about:blank') }
  const visit = () => page.goto(`${base}/blank.html`, { waitUntil: 'commit' })
  const state = (id) => page.evaluate((id) => ({ visible: [1, 2, 3].filter((n) => document.getElementById('p' + n).checkVisibility()), top: Math.round(document.getElementById(id).getBoundingClientRect().top), scrollY: Math.round(scrollY), focus: document.activeElement.id || document.activeElement.tagName }), id)
  const late = async (name, parts, n, focus = true) => {
    await serve(parts); mode = 'hold'; release = null
    await visit(); await page.waitForSelector('#b3', { state: 'attached' })
    while (!release) await page.waitForTimeout(20)
    await page.evaluate(([n, focus]) => { document.getElementById('b' + n).scrollIntoView({ block: 'center' }); if (focus) document.getElementById('b' + n).focus({ preventScroll: true }) }, [n, focus])
    await page.waitForTimeout(100)
    const before = await state('b' + n); release()
    await page.waitForFunction(() => document.querySelector('[role=tab]')); await page.waitForTimeout(200)
    const after = await state('b' + n)
    see(`${name} before`, before); see(`${name} after`, after)
    return { before, after, kept: after.visible.includes(n) && Math.abs(after.top - before.top) < 2 }
  }

  // In front, with the focus, in all three. WebKit has no scroll anchoring, so there the passage moves up or down in the window.
  const held = await late('focus', {}, 3)
  expect('as shipped, focus in the third: in front, focused, in the same place', [held.after.visible, held.after.focus, held.kept], [[3], 'b3', engine !== 'webkit'])
  expect('control: as shipped, eyes on the third and no focus, loses it', (await late('control', {}, 3, false)).kept, false)
  expect('third tab marked in the markup, reader in the first', (await late('marked three', { mark: 'aria-selected="true"' }, 1)).kept, false)
  expect('mark lines, no focus, eyes on the third', (await late('lines, eyes', { script: app }, 3, false)).kept, true)
  expect('mark lines, eyes on the second', (await late('lines, second', { script: app }, 2, false)).kept, true)

  // blocking="render"
  await serve({})
  expect('blocking is supported', await page.evaluate(() => 'blocking' in HTMLScriptElement.prototype), engine !== 'firefox')
  const head = '<head><script type="module" blocking="render" src="/dist/components/tabs.js"></script></head>'
  for (const [name, parts] of [['without the attribute', {}], ['blocking="render"', { head, script: '' }]]) {
    await serve(parts); mode = 1500; await visit(); await page.waitForTimeout(900)
    see(`${name}: paint entries at 900 ms`, await page.evaluate(() => performance.getEntriesByType('paint').map((e) => `${e.name} ${Math.round(e.startTime)}`)))
    await page.waitForFunction(() => document.querySelector('[role=tab]')); await page.waitForTimeout(300)
    see(`${name}: paint entries at the end`, await page.evaluate(() => performance.getEntriesByType('paint').map((e) => `${e.name} ${Math.round(e.startTime)}`)))
  }
  await serve({ head, script: '' }); mode = 12000; await visit(); await page.waitForTimeout(11000)
  const painted = await page.evaluate(() => performance.getEntriesByType('paint').map((e) => Math.round(e.startTime)))
  see('blocking="render", script held 12 s: first paints by 11 s', painted)
  const first = painted.length ? Math.min(...painted) : Infinity
  expect('nothing painted by then in Chromium; after some seconds in WebKit; at once in Firefox', first === Infinity ? 'nothing' : first > 3000 ? 'late' : 'at once', { chromium: 'nothing', webkit: 'late', firefox: 'at once' }[engine])
  await page.waitForFunction(() => document.querySelector('[role=tab]'))
  await serve({ head, script: '' }); mode = '404'; await visit(); await page.waitForTimeout(600)
  expect('blocking="render", script 404: all three show', (await state('b3')).visible, [1, 2, 3])
  see('404: paint entries', await page.evaluate(() => performance.getEntriesByType('paint').map((e) => `${e.name} ${Math.round(e.startTime)}`)))
})
