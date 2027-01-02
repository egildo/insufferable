// The house faces missing, then present: do lines and boxes move? And is a target under 24 px anywhere?
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/type-and-measure-fonts.mjs <folder>
import { probe } from '../../006-next-key/probes/browser.mjs'
const out = process.argv[2]
const pages = ['/specs/005-quince-notebook/study.html', '/dev/type.html', '/examples/app/index.html', '/dev/demo.html', '/dev/studio.html']
const read = () => {
  const root = document.querySelector('#studio')?.shadowRoot ?? document
  const y = [...root.querySelectorAll('h1, h2, h3, p, li, tr, button, input, select, label, summary')].map((e) => { const r = e.getBoundingClientRect(); return [e.tagName + ' ' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 20), +r.top.toFixed(1), +r.height.toFixed(1), +r.width.toFixed(1)] })
  return { height: document.documentElement.scrollHeight, y }
}
const small = () => {
  const root = document.querySelector('#studio')?.shadowRoot ?? document
  const all = [...root.querySelectorAll('button, a[href], input, select, summary, textarea, [role=tab]')].map((e) => { const t = e.matches('input[type=checkbox], input[type=radio]') ? e.closest('label') ?? e : e; return [e, t.getBoundingClientRect()] }).filter(([, r]) => r.width)
  return all.filter(([e, r]) => (r.width < 24 || r.height < 24)).map(([e, r]) => {
    // spaced enough: no other target within a 24 px circle about its centre
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2
    const near = all.filter(([o, q]) => o !== e && Math.hypot(Math.max(q.left - cx, 0, cx - q.right), Math.max(q.top - cy, 0, cy - q.bottom)) < 12).map(([o]) => o.textContent.trim().slice(0, 14) || o.tagName)
    return `${e.tagName} "${(e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 20)}" ${r.width.toFixed(0)}x${r.height.toFixed(0)}${near.length ? ' NEAR ' + near.join('/') : ' spaced'}`
  })
}
for (const engine of ['chromium', 'firefox', 'webkit']) await probe('fonts', async ({ page, base, see }) => {
  for (const path of pages) {
    await page.route(/\.(woff2|ttf)$/, (r) => r.abort())
    await page.goto(base + path); await page.waitForTimeout(500)
    const a = await page.evaluate(read)
    if (engine === 'chromium') await page.screenshot({ path: `${out}/nofont-${path.split('/').pop().replace('.html', '')}${path.includes('examples') ? '-app' : ''}.png` })
    await page.unroute(/\.(woff2|ttf)$/)
    await page.goto(base + path); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500)
    const b = await page.evaluate(read)
    let moved = 0, worst = 0, first = null; const resized = []
    a.y.forEach(([n, top, h, w], i) => { const d = b.y[i][1] - top; if (Math.abs(d) > 1) { moved++; first ??= `${n} ${d.toFixed(1)}`; worst = Math.max(worst, Math.abs(d)) } if (Math.abs(b.y[i][2] - h) > 1) resized.push(`${n} h ${h}->${b.y[i][2]}`) })
    see(path, `page ${a.height} -> ${b.height}; moved ${moved}/${a.y.length}, worst ${worst.toFixed(1)}; first ${first}; taller or shorter: ${resized.slice(0, 5).join('; ') || 'none'}`)
    if (engine === 'chromium') see(`${path} small targets`, await page.evaluate(small))
  }
}, { engines: [engine], viewport: { width: 900, height: 760 } })
