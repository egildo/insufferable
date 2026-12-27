// button in a shadow root: which scope prelude Firefox accepts, and whether a candidate is equal in a document.
// node element-button-shadow-root.mjs [matrix|root|pages|proof ...]
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const only = process.argv.slice(2)
const want = (name) => only.length === 0 || only.includes(name)
const shipped = readFileSync(new URL('../../../dist/insufferable.css', import.meta.url), 'utf8')

const limit = 'insufferable-tabs, insufferable-menu, th[aria-sort], insufferable-calendar td'
const scope = `@scope (:root, :host) to (${limit}) {`
function swap(text, from, to, times = 1) {
  const found = text.split(from).length - 1
  if (found !== times) throw new Error(`looked for ${JSON.stringify(from)} ${times} time(s), found ${found}`)
  return text.replaceAll(from, to)
}
// The scoped block runs from the @scope line to the brace that closes it, two spaces in.
function unscope(text, keep = '') {
  text = swap(text, scope, '@scope-was-here {')
  const start = text.indexOf('@scope-was-here {'), end = text.indexOf('\n  }\n', start)
  if (end < 0) throw new Error('no closing brace for the scope')
  const not = `:where(:not(:is(${limit}) *))`
  let body = text.slice(start + '@scope-was-here {'.length, end)
  body = swap(body, '\n    button {', `\n    button${not} {`)
  body = swap(body, 'button[aria-label]:has(> insufferable-icon) {', `button${not}[aria-label]:has(> insufferable-icon) {`)
  body = swap(body, "\n    button[aria-busy='true'] {", `\n    button${not}[aria-busy='true'] {`)
  body = swap(body, "button[aria-busy='true']::after {", `button${not}[aria-busy='true']::after {`)
  body = keep ? `${keep} {${body}\n  }` : body.slice(1)
  return text.slice(0, start) + body + text.slice(end + '\n  }'.length)
}
const sheets = {
  shipped,
  'a: where-not': unscope(shipped),
  'c: scope kept, no limit': unscope(shipped, '@scope (:root, :host)'),
  'b: host children': swap(shipped, scope, `@scope (:root, :host > *) to (${limit}) {`),
}

const matrixRoots = ['(:host)', '(:root, :host)', '(:host, :root)', '(:host) to (i)', '(:root, :host) to (i)', '(:host, :root) to (i)', '(:root, :host > *)', '(:root, :host > *) to (i)']
if (want('matrix')) await probe('which prelude reaches: [direct child, nested, inside the limit]', async ({ page, blank, see }) => {
  await blank('', { css: false })
  for (const prelude of matrixRoots) {
    see(`@scope ${prelude}`, await page.evaluate((prelude) => {
      const host = document.body.appendChild(document.createElement('div')), root = host.attachShadow({ mode: 'open' }), sheet = new CSSStyleSheet()
      root.innerHTML = '<b></b><div><b></b></div><i><b></b></i>'; sheet.replaceSync(`@scope ${prelude} { b { color: rgb(1, 2, 3) } }`); root.adoptedStyleSheets = [sheet]
      const got = [...root.querySelectorAll('b')].map((b) => getComputedStyle(b).color === 'rgb(1, 2, 3)'); host.remove(); return got
    }, prelude))
  }
})

const seven = `<button id="ordinary">a</button><button id="solid" class="solid">b</button><button id="plain" class="plain">c</button><button id="pressed" aria-pressed="true">d</button><button id="off" disabled>e</button><button id="busy" aria-busy="true"><span>f</span></button><button id="icon" aria-label="g"><insufferable-icon></insufferable-icon></button>`
const excluded = `<insufferable-tabs><button id="x-tab">t</button></insufferable-tabs><insufferable-menu><button id="x-menu">m</button></insufferable-menu><table><tr><th aria-sort="ascending"><button id="x-sort">s</button></th></tr></table><insufferable-calendar><table><tr><td><button id="x-day">1</button></td></tr></table></insufferable-calendar>`
// Each of the seven both as a direct child of the root and one level down.
const markup = `${seven}<div>${seven.replaceAll('id="', 'id="n-')}</div>${excluded}<button id="gone" hidden>h</button>`
const props = ['display', 'visibility', 'color', 'background-color', 'border-top', 'border-right', 'border-bottom', 'border-left', 'border-radius', 'padding', 'margin', 'min-height', 'min-width', 'width', 'height', 'gap', 'align-items', 'justify-content', 'font', 'letter-spacing', 'white-space', 'outline', 'outline-offset', 'position', 'animation-name', 'cursor', 'box-shadow', 'text-decoration', 'opacity']

const readRoot = (page, css) => page.evaluate(async ([css, markup, props]) => {
  document.getElementById('h')?.remove()
  const host = document.body.appendChild(document.createElement('div')); host.id = 'h'
  const root = host.attachShadow({ mode: 'open' }), sheet = new CSSStyleSheet()
  sheet.replaceSync(css); root.adoptedStyleSheets = [sheet]; root.innerHTML = markup
  host.offsetHeight; await document.fonts.ready
  return Object.fromEntries([...root.querySelectorAll('button')].map((b) => [b.id, [null, '::after'].flatMap((p) => { const s = getComputedStyle(b, p); return [...props, 'content'].map((n) => `${p ?? ''}${n}=${s.getPropertyValue(n)}`) })]))
}, [css, markup, props])
const differ = (a, b) => Object.keys(a).filter((id) => a[id].join() !== b[id]?.join())

for (const motion of ['no-preference', 'reduce']) {
  if (want('root')) await probe(`in a shadow root against the same markup in a document, motion ${motion}`, async ({ page, blank, engine, see, expect }) => {
    await blank(markup)
    await page.addStyleTag({ content: '* { transition: none !important }' })
    await page.evaluate(() => document.fonts.ready)
    const doc = await page.evaluate((props) => Object.fromEntries([...document.querySelectorAll('button')].map((b) => [b.id, [null, '::after'].flatMap((p) => { const s = getComputedStyle(b, p); return [...props, 'content'].map((n) => `${p ?? ''}${n}=${s.getPropertyValue(n)}`) })])), props)
    await blank('<link rel="stylesheet" href="/dist/fonts.css">', { css: false })
    for (const [name, css] of Object.entries(sheets)) {
      const got = await readRoot(page, css + '\n* { transition: none !important }')
      const off = differ(doc, got)
      see(`${name}: ordinary`, ['ordinary', 'pressed', 'busy'].map((id) => got[id].filter((v) => /^(display|background-color|::aftercontent|::afteranimation-name)=/.test(v)).join(' ')))
      if (off.length && name !== 'shipped' && name[0] !== 'b') see(`${name}: what differs`, off.slice(0, 2).map((id) => [id, doc[id].filter((v, i) => v !== got[id][i]), got[id].filter((v, i) => v !== doc[id][i])]))
      if (name[0] === 'b') expect(`${name}: misses a button that is a direct child of the root`, off.includes('ordinary') && !off.includes('n-ordinary'), true)
      else expect(`${name}: buttons that look unlike the document's`, off, engine === 'firefox' && name === 'shipped' ? Object.keys(doc).filter((id) => !/^x-/.test(id)) : [])
    }
  }, { reducedMotion: motion })
}

const names = ['button', 'toolbar', 'tabs', 'menu', 'table', 'calendar', 'chips', 'dialog', 'segmented', 'pagination', 'tooltip', 'shell', 'properties', 'demo', 'studio']
// Every button of the page and its ::after; as loaded, then with each state written on all of them, then under the pointer.
async function sweep(page, base, name, css) {
  await page.unroute('**/dist/insufferable.css')
  await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: css }))
  await page.mouse.move(0, 0)
  // studio is no plain document: its chrome is in a shadow root. Fetch its sheet, as WebKit here refuses the CSS module.
  if (name === 'studio') await page.route('**/dev/studio.html', (r) => r.fulfill({ contentType: 'text/html', body: swap(readFileSync(new URL('../../../dev/studio.html', import.meta.url), 'utf8'), "import kit from '../dist/insufferable.css' with { type: 'css' };", "const kit = new CSSStyleSheet(); kit.replaceSync(await (await fetch('../dist/insufferable.css')).text());") }))
  await page.goto(`${base}/dev/${name}.html`, { waitUntil: 'networkidle' })
  await page.addStyleTag({ content: '*, *::before, *::after { transition: none !important }' })
  await page.waitForTimeout(400)
  const read = (label) => page.evaluate(([props, label]) => {
    const all = []
    const walk = (at) => { for (const e of at.querySelectorAll('*')) { if (e.localName === 'button') all.push(e); if (e.shadowRoot) walk(e.shadowRoot) } }
    walk(document)
    return all.map((b, i) => [`${label} #${i} ${b.className} ${(b.getAttribute('aria-label') ?? b.textContent).trim().slice(0, 24)}`, [null, '::after'].flatMap((p) => { const s = getComputedStyle(b, p); return [...props, 'content'].map((n) => `${p ?? ''}${n}=${s.getPropertyValue(n)}`) })])
  }, [props.filter((p) => p !== 'width' && p !== 'height'), label])
  let out = await read('loaded')
  const count = out.length
  for (const [i, box] of (await page.locator('button').all()).entries()) {
    if (!(await box.isVisible())) continue
    try { await box.hover({ timeout: 3000 }) } catch { continue }
    out.push(...(await read('hover')).filter((_, k) => k === i).map(([key, v]) => [key, v]))
  }
  await page.mouse.move(0, 0)
  for (const [attr, value] of [['aria-pressed', 'true'], ['aria-disabled', 'true'], ['aria-busy', 'true'], ['class', 'solid'], ['class', 'plain'], ['hidden', '']]) {
    await page.evaluate(([a, v]) => document.querySelectorAll('button').forEach((b) => b.setAttribute(a, v)), [attr, value])
    out = out.concat(await read(`${attr}=${value}`))
  }
  return { count, out: Object.fromEntries(out) }
}
const picked = process.env.PAGES?.split(',') ?? names
if (want('pages')) await probe('every button on the dev pages, as shipped against each candidate', async ({ page, base, engine, see, expect }) => {
  const totals = {}, diffs = {}
  for (const name of picked) {
    const before = await sweep(page, base, name, shipped)
    const again = await sweep(page, base, name, shipped)
    const noise = differ(before.out, again.out)
    if (noise.length) see(`${name}: differs between two loads as shipped (ignored)`, noise.slice(0, 6))
    for (const [candidate, css] of Object.entries(sheets).slice(1)) {
      const after = await sweep(page, base, name, css)
      const off = differ(before.out, after.out).filter((k) => !noise.includes(k))
      const gone = Object.keys(after.out).length - Object.keys(before.out).length
      if (gone) see(`${name}: read in one load only`, [...Object.keys(after.out).filter((k) => !(k in before.out)), ...Object.keys(before.out).filter((k) => !(k in after.out))])
      // In Firefox the studio's buttons are the fault itself: they must change.
      if (name === 'studio' && engine === 'firefox') { expect(`${candidate}: studio, in a shadow root, is repaired (readings that change)`, off.length > 0, true); continue }
      if (off.length || gone) (diffs[candidate] ??= []).push({ name, n: off.length, gone, first: off.slice(0, 3).map((k) => [k, before.out[k].filter((v, i) => v !== after.out[k]?.[i]).slice(0, 4), after.out[k]?.filter((v, i) => v !== before.out[k][i]).slice(0, 4)]) })
    }
    totals[name] = `${before.count} buttons, ${Object.keys(before.out).length} readings`
  }
  see('compared', totals)
  for (const candidate of Object.keys(sheets).slice(1)) expect(`${candidate}: differences in a document`, diffs[candidate] ?? [], [])
  // Control: a sheet that does change a button must be caught.
  const before = await sweep(page, base, 'pagination', shipped)
  const broken = await sweep(page, base, 'pagination', swap(shipped, scope, '@scope (nothing) {'))
  expect('control: with the scope matching nothing, the sweep sees differences', differ(before.out, broken.out).length > 0, true)
}, { viewport: { width: 1280, height: 900 } })

// The kit's own proof of a shadow root, sheet fetched (WebKit under Playwright refuses the CSS module).
if (want('proof')) await probe('dev/shadow.html, sheet fetched', async ({ page, base, see }) => {
  const html = swap(readFileSync(new URL('../../../dev/shadow.html', import.meta.url), 'utf8'), "import sheet from '../dist/insufferable.css' with { type: 'css' };", "const sheet = new CSSStyleSheet(); sheet.replaceSync(await (await fetch('../dist/insufferable.css')).text());")
  await page.route(/shadow\.html\?fetched$/, (r) => r.fulfill({ contentType: 'text/html', body: html }))
  for (const [name, css] of Object.entries(sheets)) {
    await page.unroute('**/dist/insufferable.css')
    await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: css }))
    await page.bringToFront()
    await page.goto(`${base}/dev/shadow.html?fetched`)
    await page.waitForFunction(() => document.documentElement.dataset.done !== undefined, null, { timeout: 60_000 })
    see(`${name}: proof`, await page.evaluate(() => window.proof.counts))
    see(`${name}: lines not passed`, await page.$$eval('#results li.fail', (all) => all.map((l) => l.textContent.slice(0, 120))))
  }
}, { viewport: { width: 1280, height: 900 } })
