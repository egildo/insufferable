// The progress bar: busy against done, less motion, forced colours, the name. node element-progress.mjs [busy|motion|forced|name ...]
// What is stated with `expect` is the shipped behaviour at cda1976: FAILS means the kit or a browser has changed.
// Trial cures are style elements in the probe's own page, inside @layer ins.components, so they win by weight and order, as a change to progress.css would.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const only = process.argv.slice(2)
const want = (n) => only.length === 0 || only.includes(n)
const css = readFileSync(new URL('../../../dist/insufferable.css', import.meta.url), 'utf8')
const layer = (rules) => `<style>@layer ins.components { ${rules} }</style>`

const FILL = `progress:not(.spinner):indeterminate::-moz-progress-bar { background: none; }`
const STILL = `@media (prefers-reduced-motion: reduce) { progress:not(.spinner):indeterminate { animation: none; background-position: 50% 0; } }`
const BORDER = `progress:not(.spinner) { border: 1px solid transparent; }
  progress:not(.spinner)::-webkit-progress-value { border: 1px solid transparent; }
  progress:not(.spinner)::-moz-progress-bar { border: 1px solid transparent; }`
const OUTLINE = `progress:not(.spinner) { outline: 1px solid transparent; outline-offset: -1px; }
  progress:not(.spinner)::-webkit-progress-value { outline: 1px solid transparent; outline-offset: -1px; }
  progress:not(.spinner)::-moz-progress-bar { outline: 1px solid transparent; outline-offset: -1px; }`
const EDGE = `progress:not(.spinner) { outline: 1px solid transparent; outline-offset: -1px; }`
const SYSTEM = `@media (forced-colors: active) {
  progress:not(.spinner)::-webkit-progress-value { background-color: CanvasText; }
  progress:not(.spinner)::-moz-progress-bar { background-color: CanvasText; } }`

const bar = { busy: '<progress></progress>', zero: '<progress value="0" max="100"></progress>', p20: '<progress value="20" max="100"></progress>', p40: '<progress value="40" max="100"></progress>', p80: '<progress value="80" max="100"></progress>', full: '<progress value="100" max="100"></progress>', none: '' }
const boxes = Object.entries(bar).map(([id, h]) => `<div id="${id}" style="inline-size:200px;block-size:16px;padding:4px">${h}</div>`).join('')

// Pictures of every box, with any animation held at a given share of its cycle.
async function shoot(page, at = 0.5) {
  await page.evaluate((at) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = a.effect.getComputedTiming().duration * at } }, at)
  const out = {}
  for (const id of Object.keys(bar)) out[id] = await page.locator(`#${id}`).screenshot()
  return out
}
// Pixel comparison and a description of one row, borrowed from telling-other-conditions.mjs.
const pixels = `const load = async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return { w: i.width, h: i.height, d: c.getImageData(0, 0, i.width, i.height).data } }`
const differ = (page, a, b) => page.evaluate(`(async () => { ${pixels}
  const [x, y] = [await load('${a.toString('base64')}'), await load('${b.toString('base64')}')]
  let n = 0; for (let k = 0; k < Math.max(x.d.length, y.d.length); k += 4) if (x.d[k] !== y.d[k] || x.d[k+1] !== y.d[k+1] || x.d[k+2] !== y.d[k+2]) n++
  return n })()`)
// Runs of colour along a row of the bar, `y` CSS px below the box's top (bar is 8px high from 4). Gradients are shown as their span.
const row = (page, a, y = 8) => page.evaluate(`(async () => { ${pixels}
  const s = await load('${a.toString('base64')}'), k = s.w / 208, at = Math.round(${y} * k), runs = []
  for (let x = 0; x < s.w; x++) { const i = (at * s.w + x) * 4, c = '#' + [0,1,2].map((j) => s.d[i+j].toString(16).padStart(2,'0')).join(''); const last = runs.at(-1); if (last && last[0] === c) last[1]++; else runs.push([c, 1, x]) }
  const page = runs[0][0], inked = runs.filter((r) => r[0] !== page)
  if (!inked.length) return 'nothing'
  if (inked.length > 8) return 'gradient from x=' + Math.round(inked[0][2]/k - 4) + ' to ' + Math.round((inked.at(-1)[2] + inked.at(-1)[1])/k - 4) + ' of 200'
  return inked.map((r) => r[0] + ' x=' + Math.round(r[2]/k - 4) + '..' + Math.round((r[2]+r[1])/k - 4)).join(', ') })()`)

// Where a bar differs from the empty one, along its middle row: the extent of the light.
const light = (page, a, b) => page.evaluate(`(async () => { ${pixels}
  const [s, z] = [await load('${a.toString('base64')}'), await load('${b.toString('base64')}')], at = Math.round(8 * s.w / 208), xs = []
  for (let x = 0; x < s.w; x++) { const i = (at * s.w + x) * 4; if ([0,1,2].some((j) => Math.abs(s.d[i+j] - z.d[i+j]) > 8)) xs.push(x * 208 / s.w - 4) }
  return xs.length ? Math.round(xs[0]) + '..' + Math.round(xs.at(-1) + 1) + ' of 200' : 'nothing' })()`)

if (want('busy')) await probe('1 busy against done', async ({ page, blank, engine, see, expect }) => {
  const take = async (style, at) => { await blank(style + boxes); return shoot(page, at) }
  const was = await take('', 0.5)
  see('bar height', await page.evaluate(() => document.querySelector('#busy progress').offsetHeight))
  for (const id of ['busy', 'zero', 'p40', 'full']) see(`shipped ${id}`, await row(page, was[id]))
  const same = {}
  for (const id of ['zero', 'p40', 'full']) same[id] = (await differ(page, was.busy, was[id])) === 0
  expect('shipped: busy is the same picture as', Object.keys(same).filter((k) => same[k]), engine === 'firefox' ? ['full'] : [])
  expect('control: 40 and 100 differ', (await differ(page, was.p40, was.full)) > 0, true)
  const start = await take('', 0)
  see('shipped, start of the cycle: pixels busy differs from 0 / from 100', [await differ(page, start.busy, start.zero), await differ(page, start.busy, start.full)])
  const now = await take(layer(FILL), 0.5)
  see('trial busy', await row(page, now.busy))
  expect('trial: busy differs from 0, 40, 100', [await differ(page, now.busy, now.zero) > 0, await differ(page, now.busy, now.p40) > 0, await differ(page, now.busy, now.full) > 0], [true, true, true])
  expect('trial: pixels changed at 0, 20, 40, 80, 100', await Promise.all(['zero', 'p20', 'p40', 'p80', 'full'].map((id) => differ(page, was[id], now[id]))), [0, 0, 0, 0, 0])
})

if (want('motion')) await probe('2 less motion', async ({ page, blank, engine, see, expect }) => {
  const html = `${boxes}<p><progress class="spinner" aria-label="s"></progress> <button aria-busy="true">Save</button></p>`
  const running = () => page.evaluate(() => Object.fromEntries([['bar', '#busy progress'], ['spinner', '.spinner'], ['button', 'button']].map(([k, q]) => [k, document.querySelector(q).getAnimations({ subtree: true }).map((a) => a.animationName).join()])))
  const all = { bar: 'ins-sweep', spinner: 'ins-spin', button: 'ins-spin' }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await blank(html); expect('control, ordinary motion', await running(), all)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await blank(html); expect('shipped, reduce', await running(), { bar: 'ins-sweep', spinner: '', button: '' })
  await blank(layer(STILL) + html); expect('trial, rule of equal weight added', await running(), { bar: '', spinner: '', button: '' })
  // The trap: the kit's selector replaced, not joined. The kit's sheet with that one edit, in the probe's page.
  const swapped = css.replace(/(prefers-reduced-motion: reduce\) \{\s*)progress:indeterminate \{/, '$1progress:not(.spinner):indeterminate {')
  expect('the edit was made', swapped !== css, true)
  await blank(`<style>${swapped}</style>${html}`, { css: false }); expect('trap: selector swapped, spinner turns', await running(), { bar: '', spinner: 'ins-spin', button: '' })
  await blank(`<style>${css.replace(/(prefers-reduced-motion: reduce\) \{\s*)progress:indeterminate \{/, '$1progress:indeterminate, progress:not(.spinner):indeterminate {')}</style>${html}`, { css: false }); expect('selectors joined', await running(), { bar: '', spinner: '', button: '' })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await blank(layer(STILL) + html); expect('control with trial, ordinary motion', await running(), all)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const [name, style] of [['STILL alone', STILL], ['STILL + FILL', STILL + FILL]]) {
    await blank(layer(style) + boxes)
    const s = await shoot(page)
    if (process.env.SHOTS) { mkdirSync(process.env.SHOTS, { recursive: true }); for (const id of ['busy', 'zero', 'p40', 'full']) writeFileSync(`${process.env.SHOTS}/${engine}-${name.replaceAll(' ', '')}-${id}.png`, s[id]) }
    see(`${name}: still bar differs from the empty track at x`, await light(page, s.busy, s.zero))
    see(`${name}: pixels differing from 0, 40, 100`, [await differ(page, s.busy, s.zero), await differ(page, s.busy, s.p40), await differ(page, s.busy, s.full)])
    if (name === 'STILL + FILL' || engine !== 'firefox') expect(`${name}: still bar differs from 0, 40, 100`, [await differ(page, s.busy, s.zero) > 0, await differ(page, s.busy, s.p40) > 0, await differ(page, s.busy, s.full) > 0], [true, true, true])
    else expect(`${name}: still bar equals 100`, await differ(page, s.busy, s.full), 0)
  }
})

async function pairs(page, s) {
  return { '20=80': (await differ(page, s.p20, s.p80)) === 0, '0=100': (await differ(page, s.zero, s.full)) === 0, 'busy=nothing': (await differ(page, s.busy, s.none)) === 0, 'track(0)=nothing': (await differ(page, s.zero, s.none)) === 0, 'busy=100': (await differ(page, s.busy, s.full)) === 0, 'busy=0': (await differ(page, s.busy, s.zero)) === 0 }
}
const describe = async (page, s, see, what) => { for (const id of ['zero', 'p20', 'p80', 'full', 'busy']) see(`${what} ${id}, middle row | top row`, `${await row(page, s[id])} | ${await row(page, s[id], 4.25)}`) }

if (want('forced')) await probe('3 forced colours', async ({ page, blank, engine, see, expect }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  const take = async (style, opts) => { await blank(style + boxes, opts); return shoot(page) }
  const keep = (name, s) => { if (!process.env.SHOTS) return; mkdirSync(process.env.SHOTS, { recursive: true }); for (const id in s) writeFileSync(`${process.env.SHOTS}/${engine}-${name}-${id}.png`, s[id]) }
  const shipped = await take(''); keep('shipped', shipped)
  see('matches', await page.evaluate(() => matchMedia('(forced-colors: active)').matches))
  await describe(page, shipped, see, 'shipped')
  expect('shipped, same pictures', await pairs(page, shipped), engine === 'chromium'
    ? { '20=80': true, '0=100': true, 'busy=nothing': true, 'track(0)=nothing': true, 'busy=100': true, 'busy=0': true }
    : { '20=80': false, '0=100': false, 'busy=nothing': false, 'track(0)=nothing': false, 'busy=100': true, 'busy=0': false })
  const native = await take('', { css: false }); keep('native', native)
  await describe(page, native, see, 'native')
  see('native, same pictures', await pairs(page, native))
  for (const [name, style] of [['BORDER', BORDER], ['BORDER + FILL', BORDER + FILL], ['OUTLINE', OUTLINE], ['OUTLINE + FILL', OUTLINE + FILL], ['SYSTEM', SYSTEM], ['SYSTEM + FILL', SYSTEM + FILL], ['EDGE + SYSTEM + FILL', EDGE + SYSTEM + FILL]]) {
    const s = await take(layer(style)); keep(name.replaceAll(' ', ''), s)
    await describe(page, s, see, name)
    // Which pairs are still one picture under this cure.
    const system = name.startsWith('SYSTEM')
    const want = engine === 'chromium' ? (system ? ['busy=nothing', 'track(0)=nothing', 'busy=0'] : ['busy=0'])
      : name.includes('FILL') ? (name === 'SYSTEM + FILL' || name.startsWith('EDGE') ? ['busy=0'] : []) : ['busy=100']
    expect(`${name}, same pictures`, Object.entries(await pairs(page, s)).filter(([, v]) => v).map(([k]) => k), want)
  }
  await page.emulateMedia({ forcedColors: 'none' })
  const was = await take('')
  for (const [name, style] of [['BORDER', BORDER], ['OUTLINE', OUTLINE], ['SYSTEM', SYSTEM]]) {
    const s = await take(layer(style))
    const changed = await Promise.all(['zero', 'p20', 'p40', 'p80', 'full', 'busy'].map((id) => differ(page, was[id], s[id])))
    see(`${name}, ordinary colours: pixels changed at 0,20,40,80,100,busy; height`, `${changed} ; ${await page.evaluate(() => document.querySelector('#full progress').offsetHeight)}`)
    expect(`${name}: ordinary colours unchanged`, changed.every((n) => n === 0), name !== 'BORDER')
  }
}, { engines: ['chromium', 'firefox'], deviceScaleFactor: 2 })

if (want('name')) await probe('4 the name', async ({ page, blank, engine, see, expect, ax }) => {
  const forms = {
    label: '<label>Upload <progress id="t" value="40" max="100"></progress></label>',
    labelWithFigure: '<label>3 of 12 pairs tested <progress id="t" value="3" max="12"></progress></label>',
    pickHtml: '<p><progress id="t" value="3" max="12"></progress> 3 of 12 pairs tested</p>',
    labelledby: '<p><progress id="t" value="3" max="12" aria-labelledby="w"></progress> <span id="w">3 of 12 pairs tested</span></p>',
    noValue: '<progress id="t" aria-label="Clashing"></progress>',
    zero: '<progress id="t" aria-label="Clashing" value="0" max="12"></progress>',
  }
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  const out = {}
  for (const [name, html] of Object.entries(forms)) {
    await blank(html)
    if (cdp) {
      const { result } = await cdp.send('Runtime.evaluate', { expression: 'document.getElementById("t")' })
      const { nodes: [n] } = await cdp.send('Accessibility.getPartialAXTree', { objectId: result.objectId, fetchRelatives: false })
      out[name] = { name: n.name?.value ?? '', value: n.value?.value ?? null, ...Object.fromEntries((n.properties ?? []).filter((p) => /value/.test(p.name)).map((p) => [p.name, p.value.value])) }
      see(`Chromium's tree, ${name}`, out[name])
    } else see(`Playwright's computation (ax), ${name}`, await ax('#t'))
  }
  if (cdp) {
    expect('names', Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.name])), { label: 'Upload', labelWithFigure: '3 of 12 pairs tested', pickHtml: '', labelledby: '3 of 12 pairs tested', noValue: 'Clashing', zero: 'Clashing' })
    expect('no value against 0', [out.noValue.value, out.zero.value], [null, 0])
  }
})
