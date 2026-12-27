// Scout's trial of elements/places.md, Disclosure, a link into it. Override: the plan's rule in a style element.
import { probe } from './browser.mjs'

const fix = '<style>details :target { scroll-margin-block-start: 8rem }</style>'
const lines = (n) => '<p>Stir from the bottom of the pan.</p>'.repeat(n)
const long = 'With a sheep’s cheese, the Spanish way, as it is made in Puente Genil in the autumn'
const page_ = (fold) => `<p><a id="go" href="#es">the Spanish way</a></p>${lines(8)}${fold}${lines(30)}`
const simple = (title = 'Spain') => `<details id="fold"><summary>${title}</summary><div id="es"><p>Dulce de membrillo.</p></div></details>`

await probe('disclosure: a link into a fold', async ({ page, blank, expect, see }) => {
  const measure = () => page.evaluate(() => {
    const t = document.getElementById('es'), sums = [...document.querySelectorAll('summary')]
    return { open: [...document.querySelectorAll('details')].every((d) => d.open), title: sums.map((s) => Math.round(s.getBoundingClientRect().top)), target: t && Math.round(t.getBoundingClientRect().top), view: innerHeight }
  })
  const run = async (html, { width = 900, height = 700, size = '100%', after = true, load = false } = {}) => {
    await page.setViewportSize({ width, height })
    await page.goto('about:blank'); await blank(`${after ? fix : ''}<style>html { font-size: ${size} }</style>${page_(html)}`)
    if (load) await page.goto(`${page.url()}#es`); else await page.click('#go')
    await page.waitForTimeout(300)
    return measure()
  }
  const inView = (m) => m.open && m.title.every((t) => t >= 0) && m.target >= 0 && m.target < m.view
  for (const [what, html, opts] of [['one line', simple(), {}], ['three lines at 320 px', simple(long), { width: 320 }], ['text at 200%', simple(), { size: '200%' }], ['long title, 320 px and 200%', simple(long), { width: 320, size: '200%' }], ['pane 250 high, 200%', simple(), { height: 250, size: '200%' }], ['address opened directly', simple(), { load: true }]]) {
    const before = await run(html, { ...opts, after: false }), after = await run(html, opts)
    see(`${what}: before`, before); see(`${what}: after`, after); see(`${what}: title and passage in view after`, inView(after))
    if (what === 'one line') { expect('the case fails as written: title cut', before.title[0] < 0, true); expect('after: open, title and passage in view', inView(after), true) }
  }
  // What the plan does not say: where in the fold the id is
  see('id on the sixth paragraph', await run(`<details><summary>Spain</summary>${lines(5)}<p id="es">Here.</p></details>`))
  see('id on the second paragraph', await run('<details><summary>Spain</summary><p>Stir.</p><p id="es">Here.</p></details>'))
  see('fold in a fold, two titles', await run('<details><summary>Spain</summary><details><summary>South</summary><p id="es">Here.</p></details></details>'))
  see('id on the details', await run('<details id="es"><summary>Spain</summary><p>Dulce.</p></details>'))
  see('id on the summary', await run('<details><summary id="es">Spain</summary><p>Dulce.</p></details>'))
  see('id on a heading in the summary', await run('<details><summary><h3 id="es">Spain</h3></summary><p>Dulce.</p></details>'))
  // control and neighbour
  const out = await run('<div id="es"><p>Outside any fold.</p></div>')
  expect('control: a target outside a fold goes to the top, as before', Math.abs(out.target) <= 1, true)
  const count = []
  for (const after of [false, true]) { await page.goto('about:blank'); await blank(`${after ? fix : ''}<details><summary>Spain <span class="count">3</span></summary><p>x</p></details>`); count.push(await page.$eval('details', (d) => [d.offsetHeight, d.querySelector('.count').offsetWidth, getComputedStyle(d.querySelector('.count')).scrollMarginTop])) }
  expect('neighbour: a count in a summary, unchanged', count[1], count[0])
})

await probe('disclosure: the lines the document gives for a required field', async ({ page, blank, see }) => {
  for (const how of ['nothing', 'the lines', 'without the last one']) {
    await page.goto('about:blank'); await blank('<form><details><summary>More</summary><input id="f" required aria-label="f"></details><button>Save</button></form>')
    if (how !== 'nothing') await page.evaluate((flush) => document.querySelector('form').addEventListener('invalid', ({ target }) => {
      for (let fold = target.closest('details'); fold; fold = fold.parentElement.closest('details')) fold.open = true
      if (flush) target.offsetHeight
    }, true), how === 'the lines')
    await page.click('button'); await page.waitForTimeout(300)
    see(`${how}: [open, focus on the field]`, await page.evaluate(() => [document.querySelector('details').open, document.activeElement.id === 'f']))
  }
})
