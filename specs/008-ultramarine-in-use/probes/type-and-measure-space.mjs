// The space between things, in px, on real pages: heading above and below, fields and hints, panes, dialogs.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/type-and-measure-space.mjs <folder>
import { probe } from '../../006-next-key/probes/browser.mjs'
const out = process.argv[2]
// Each child of a container: the gap above it, from the lower edge of the one before, and its own height.
const gaps = (sel) => {
  const root = sel.startsWith('shadow ') ? document.querySelector('#studio').shadowRoot : document
  const c = root.querySelector(sel.replace('shadow ', ''))
  let last = null
  return [...c.children].filter((e) => { const r = e.getBoundingClientRect(); return r.height > 1 && getComputedStyle(e).position !== 'absolute' }).map((e) => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e)
    const g = last === null ? '-' : +(r.top - last).toFixed(1); last = r.bottom
    return `${g} | ${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''} h${+r.height.toFixed(1)} ${s.fontSize}/${s.lineHeight} "${e.textContent.trim().replace(/\s+/g, ' ').slice(0, 24)}"`
  })
}
await probe('space', async ({ page, base, see }) => {
  await page.goto(`${base}/examples/app/index.html`); await page.evaluate(() => document.fonts.ready)
  for (const s of ['body', 'main', '#recipes']) see(`app ${s}`, await page.evaluate(gaps, s))
  await page.getByRole('tab', { name: 'Pantry' }).click()
  for (const s of ['#pantry', '#pantry form']) see(`app ${s}`, await page.evaluate(gaps, s))
  await page.goto(`${base}/dev/demo.html`); await page.evaluate(() => document.fonts.ready)
  await page.getByRole('tab', { name: 'Pantry' }).click()
  see('demo #variety', await page.evaluate(gaps, '#variety'))
  await page.goto(`${base}/dev/type.html`); await page.evaluate(() => document.fonts.ready)
  see('type article', await page.evaluate(() => {
    const a = [...document.querySelectorAll('h2, h3, h4')].filter((h) => /method|Cook the|When is|What you need/.test(h.textContent))
    return a.map((h) => { const p = h.previousElementSibling, n = h.nextElementSibling, r = h.getBoundingClientRect(); return `${h.tagName} "${h.textContent}" above ${p ? (r.top - p.getBoundingClientRect().bottom).toFixed(1) : '-'} below ${n ? (n.getBoundingClientRect().top - r.bottom).toFixed(1) : '-'}` })
  }))
  await page.goto(`${base}/specs/005-quince-notebook/study.html`); await page.evaluate(() => document.fonts.ready)
  await page.locator('nav > button').click()
  see('notebook dialog', await page.evaluate(gaps, 'dialog'))
  see('notebook dialog form', await page.evaluate(gaps, 'dialog form'))
  see('dialog padding', await page.evaluate(() => { const s = getComputedStyle(document.querySelector('dialog')); return `pad ${s.padding} gap ${s.rowGap} width ${document.querySelector('dialog').getBoundingClientRect().width}` }))
  await page.setViewportSize({ width: 1440, height: 920 })
  await page.goto(`${base}/dev/studio.html`); await page.waitForTimeout(500)
  see('studio #rules', await page.evaluate(gaps, 'shadow #rules'))
  see('studio properties', await page.evaluate(gaps, 'shadow fieldset.properties'))
  see('studio styles pane', await page.evaluate(gaps, 'shadow #styles'))
  see('studio card', await page.evaluate(gaps, 'shadow article.card'))
  see('studio legend', await page.evaluate(() => { const r = document.querySelector('#studio').shadowRoot; const sel = r.querySelector('select[size]').getBoundingClientRect(), l = r.querySelector('fieldset.properties > legend').getBoundingClientRect(), row = r.querySelector('fieldset.properties .property').getBoundingClientRect(); return `select bottom ${sel.bottom} legend top ${l.top} bottom ${l.bottom} first row top ${row.top}; above ${(l.top - sel.bottom).toFixed(1)} below ${(row.top - l.bottom).toFixed(1)}` }))
  await page.locator('#styles').screenshot({ path: `${out}/studio-inspector.png` })
}, { engines: ['chromium'], viewport: { width: 900, height: 760 } })
