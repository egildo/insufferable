// Forced colours: a mark for the current page, the selected tab and the selected pill that names no system colour.
// Three items with the same words: one at rest, one marked, one focused. So a changed pixel is the mark or the ring.
// `ring` is the rule the plan of forced colours writes (telling-lead.mjs): no outline unless focused or refused.
import { tmpdir } from 'node:os'
import { probe } from './browser.mjs'

const ring = '@layer ins.tokens, ins.base, ins.components, ins.forced; @layer ins.forced { @media (forced-colors: active) { :not(:focus-visible, :has(:focus-visible), :user-invalid, [aria-invalid=true]) { outline-style: none } } }'
const marked = ':is(ul.pagination [aria-current=page], insufferable-tabs > [aria-selected=true])'
const marks = {
  none: '',
  'underline 3px': `${marked} { text-decoration: underline 3px }`,
  'inset outline 2px': `${marked}:not(:focus-visible) { outline: 2px solid; outline-offset: -4px }`,
  'border 2px': `${marked} { border: 2px solid }`,
  'dot under each character': `${marked} { text-emphasis: filled dot; text-emphasis-position: under right }`,
}
const rows = {
  page: ['ul', 'class="pagination"', (id, on) => `<li><a href="#" id="${id}" ${on ? 'aria-current="page"' : ''}>22</a></li>`],
  'strip tab': ['insufferable-tabs', 'aria-label="s"', (id, on) => `<button id="${id}" ${on ? 'aria-selected="true"' : ''}>Peat</button>`],
  'pill tab': ['insufferable-tabs', 'class="pill" aria-label="p"', (id, on) => `<button id="${id}" ${on ? 'aria-selected="true"' : ''}>Peat</button>`],
}
const html = Object.entries(rows).map(([name, [tag, attrs, item]], n) => `<${tag} ${attrs}>${item(`r${n}`)}${item(`m${n}`, true)}${item(`f${n}`)}</${tag}>`).join('')
const style = '*{transition:none!important} body{padding:20px} ul.pagination,insufferable-tabs{gap:24px;margin-block-end:30px;padding-block:8px;justify-content:start} ul.pagination>li>a,insufferable-tabs>button{box-sizing:border-box;inline-size:64px;justify-content:center;text-align:center}'

// Pixels that differ clearly between two pictures, over the area both have.
const differ = (page, a, b) => page.evaluate(async (two) => {
  const [p, q] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height) }))
  if (p.width !== q.width || p.height !== q.height) return `sizes differ: ${p.width}x${p.height}, ${q.width}x${q.height}`
  let n = 0; for (let k = 0; k < p.data.length; k += 4) if (Math.abs(p.data[k] - q.data[k]) + Math.abs(p.data[k + 1] - q.data[k + 1]) + Math.abs(p.data[k + 2] - q.data[k + 2]) > 200) n++
  return n
}, [a, b])

for (const scheme of ['light', 'dark']) await probe(`forced colours, ${scheme}`, async ({ page, blank, engine, see, expect }) => {
  for (const mended of [false, true]) for (const [mark, css] of Object.entries(marks)) {
    await blank(`${html}<style>${style}${mended ? ring : ''}${css}</style>`)
    const shot = async (id) => {
      const r = await page.locator(`#${id}`).boundingBox()
      return (await page.screenshot({ clip: { x: r.x - 6, y: r.y - 6, width: r.width + 12, height: r.height + 12 } })).toString('base64')
    }
    const out = {}
    for (const [n, name] of Object.keys(rows).entries()) {
      await page.evaluate(() => document.activeElement.blur())
      const rest = await shot(`r${n}`), on = await shot(`m${n}`)
      await page.$eval(`#f${n}`, (e) => e.focus({ focusVisible: true })); const focused = await shot(`f${n}`)
      await page.$eval(`#m${n}`, (e) => e.focus({ focusVisible: true })); const both = await shot(`m${n}`)
      const styles = await page.evaluate((i) => {
        const [r, m] = ['r', 'm'].map((p) => getComputedStyle(document.getElementById(p + i)))
        return ['color', 'backgroundColor', 'borderBottomStyle', 'borderBottomWidth', 'borderBottomColor', 'outlineStyle', 'outlineColor', 'outlineOffset', 'textDecorationLine', 'textEmphasisStyle'].filter((k) => r[k] !== m[k]).map((k) => `${k} ${r[k]} > ${m[k]}`)
      }, n)
      const size = await page.evaluate((i) => ['r', 'm'].map((p) => { const b = document.getElementById(p + i).getBoundingClientRect(); return `${b.width}x${b.height}` }).join(' '), n)
      out[name] = { 'marked/rest': await differ(page, on, rest), 'marked/focused neighbour': await differ(page, on, focused), 'focused/rest': await differ(page, focused, rest), 'marked: focus adds': await differ(page, both, on), size, styles }
    }
    see(`${mended ? 'ring mended' : 'ring as shipped'}, ${mark}`, out)
    if (mark === 'none') expect(`${mended ? 'mended' : 'shipped'}: with no mark, marked and rest look alike`, Object.values(out).map((o) => o['marked/rest']).every((v) => v < 100), true)
    else if (mark === 'underline 3px' || mark === 'inset outline 2px') expect(`${mark}: seen on all three`, Object.values(out).map((o) => o['marked/rest']).every((v) => v > 100), true)
    await page.evaluate(() => document.activeElement.blur())
    if (mended) await page.screenshot({ path: `${tmpdir()}/pagination-forced-${engine}-${scheme}-${mark.replaceAll(' ', '-')}.png`, clip: { x: 0, y: 0, width: 400, height: 260 } })
  }
  see('pictures', `${tmpdir()}/pagination-forced-*`)
}, { engines: ['chromium', 'firefox'], forcedColors: 'active', colorScheme: scheme, deviceScaleFactor: 2, viewport: { width: 520, height: 420 } })
