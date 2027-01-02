// Edges, gaps, baselines, cut names, narrow panes and contrast on /dev/studio.html.
//   node specs/008-ultramarine-in-use/probes/editor-measure.mjs
// CSS=<file> adds rules after the kit's sheet, inside the studio's shadow root.
import { readFileSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const css = process.env.CSS ? readFileSync(process.env.CSS, 'utf8') : ''

await probe('editor measure', async ({ page, base, see }) => {
  const load = async (scheme = 'light', width = 1440) => {
    await page.setViewportSize({ width, height: 920 })
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
    await page.goto(`${base}/dev/studio.html`)
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(350)
    if (css) await page.evaluate((css) => { const s = new CSSStyleSheet(); s.replaceSync(css); const r = document.getElementById('studio').shadowRoot; r.adoptedStyleSheets = [...r.adoptedStyleSheets, s] }, css)
  }
  const inRoot = (fn) => page.evaluate(`(${fn})(document.getElementById('studio').shadowRoot)`)
  await load()
  see('boxes', await inRoot((r) => {
    const out = {}
    const q = { listbox: '#rules > label select', cards: '#rules > article', cardText: '#rules > article > p', legend: 'fieldset.properties > legend', amount: '#amount', notice: '#amount-conflict', size: '#size', reset: '[aria-label="Reset importo"]', mark: '[aria-label="Declare importo"]', rulesHead: '#rules hgroup h3', crumb: '#rules > p', treeRow: '[aria-selected=true] > span', paneHead: '#styles > header', pill: '#styles > header button', intro: '#styles > p' }
    for (const [k, s] of Object.entries(q)) { const b = r.querySelector(s).getBoundingClientRect(); out[k] = [b.left, b.right, b.top, b.bottom].map((n) => Math.round(n * 10) / 10).join(' ') }
    return out
  }))
  // A zero-height inline-block sits on its line's baseline.
  see('tree baselines (tag, name, code)', await inRoot((r) => [...r.querySelectorAll('li > span')].slice(0, 5).map((row) => ['small.tag', ':scope > span', ':scope > code'].map((s) => {
    const e = row.querySelector(s); if (!e) return null
    const i = document.createElement('i'); i.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; e.prepend(i)
    const y = i.getBoundingClientRect().top; i.remove(); return Math.round(y * 10) / 10
  }))))
  const names = (r) => [...r.querySelectorAll('li > span > span')].map((e) => ({ name: e.textContent, shown: Math.round(e.getBoundingClientRect().width), needs: e.scrollWidth, title: e.title || e.parentElement.title || null })).filter((n) => n.needs > n.shown)
  see('cut names at rest', await inRoot(names))
  await page.locator('insufferable-splitter[aria-controls=structure]').focus(); await page.keyboard.press('Home'); await page.waitForTimeout(150)
  see('cut names, tree pane at its narrowest', await inRoot(names))
  see('tree pane width', await inRoot((r) => r.querySelector('#structure').getBoundingClientRect().width))
  await load()
  await page.locator('insufferable-splitter[aria-controls=styles]').focus(); await page.keyboard.press('Home'); await page.waitForTimeout(150)
  see('styles pane at its narrowest', await inRoot((r) => ({
    pane: r.querySelector('#styles').getBoundingClientRect().width,
    head: r.querySelector('#styles > header').getBoundingClientRect().height,
    fields: ['#amount', '#size', '#weight', '[aria-label="Unit of font-size"]'].map((s) => { const e = r.querySelector(s), c = getComputedStyle(e); return { s, box: Math.round(e.getBoundingClientRect().width), content: Math.round(e.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)), scroll: e.scrollWidth - e.clientWidth } }),
    columns: getComputedStyle(r.querySelector('fieldset.properties')).gridTemplateColumns,
  })))
  await load()
  // The ring of the conflicted field against the notice below it.
  see('amount ring', await inRoot((r) => { const a = r.querySelector('#amount'); a.focus(); const c = getComputedStyle(a); return { fieldBottom: a.getBoundingClientRect().bottom, ring: `${c.outlineWidth} at ${c.outlineOffset}`, noticeTop: r.querySelector('#amount-conflict').getBoundingClientRect().top, rowGap: getComputedStyle(r.querySelector('fieldset.properties')).rowGap } }))
  await page.locator('button[aria-controls=print-log]').click()
  await inRoot((r) => { r.querySelector('ol.log').insertAdjacentHTML('beforeend', '<li><time datetime="10:43">10:43</time> <small class="status danger">Failed</small> <span>Could not embed /Users/paola/Documents/bollette/2026/ottobre/demos/bolletta/fonts/SourceSans3.woff2: the file is not where the sheet says it is, so the page was set in the fallback</span></li>') })
  see('log mark against its time', await inRoot((r) => [...r.querySelectorAll('ol.log > li')].map((li) => { const mid = (e) => { const b = e.getBoundingClientRect(); return Math.round(b.top + b.height / 2) }; return { time: mid(li.querySelector('time')), mark: mid(li.querySelector('small.status')), lines: Math.round(li.getBoundingClientRect().height / 19.5) } })))
  await page.locator('#print-log').evaluate((e) => { for (let n = 0; n < 60; n++) e.querySelector('ol').insertAdjacentHTML('beforeend', '<li><time datetime="10:44">10:44</time> <span>Printed</span></li>'); e.scrollTop = e.scrollHeight })
  see('pane head after scrolling to the end, top', await inRoot((r) => r.querySelector('#print-log > header').getBoundingClientRect().top))

  // The quiet text on the grounds it really meets. The colours are read as drawn, through a canvas.
  for (const scheme of ['light', 'dark']) {
    const worst = async (label) => see(`${scheme} ${label}`, await inRoot((r) => {
      const cv = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })
      const grounds = (e) => { const list = []; for (let n = e; n; n = n.parentElement ?? n.getRootNode().host) list.unshift(getComputedStyle(n).backgroundColor); return list }
      const paint = (colours) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#fff'; cv.fillRect(0, 0, 1, 1); for (const c of colours) { cv.fillStyle = c; cv.fillRect(0, 0, 1, 1) } return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3) }
      const lum = (rgb) => rgb.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
      const out = {}
      const q = { treeTag: 'li[aria-selected=true] > span > small.tag', treeCode: 'li[aria-selected=true] > span > code', hoveredTag: 'li:not([aria-selected=true]) > span:hover > small.tag', path: '#desk > header > code', groupNote: '#rules hgroup > p', cardTag: '#rules article small.tag', legend: 'fieldset.properties > legend', tab: '#styles > header button:nth-of-type(2)', dockWord: 'insufferable-toolbar.dock > button[aria-expanded=false]', logTime: 'ol.log time', count: '#structure-title data' }
      for (const [k, s] of Object.entries(q)) { const e = r.querySelector(s); if (!e) continue; const g = grounds(e); const bg = paint(g), fg = paint([...g, getComputedStyle(e).color]); const a = lum(fg), b = lum(bg); out[k] = Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100 }
      return out
    }))
    await load(scheme); await worst('at rest')
    await page.locator('li[aria-selected=true] > span').hover(); await page.waitForTimeout(100); await worst('selected row hovered')
    await page.locator('li[role=treeitem] > span', { hasText: 'Via Immaginaria' }).last().hover(); await page.waitForTimeout(100); await worst('another row hovered')
    await page.locator('li[aria-selected=true]').focus(); await worst('tree focused')
    await page.locator('li[aria-selected=true] > span').hover(); await page.waitForTimeout(100); await worst('tree focused and hovered')
  }
}, { engines: ['chromium'], viewport: { width: 1440, height: 920 } })
