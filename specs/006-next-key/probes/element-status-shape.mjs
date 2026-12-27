// Status: are the six marks told apart without colour? Today, with exact colours, and with a candidate
// that draws a filled mark by its border alone. Then the callout's and the toast's kinds.
// OUT names a folder for the pictures; nothing is written in the repository.
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const out = process.env.OUT ?? mkdtempSync(join(tmpdir(), 'element-status-'))
console.log(`pictures in ${out}`)
const kinds = ['none', 'ok', 'warn', 'danger', 'off', 'new']
const styles = {
  today: '',
  exact: 'small.status { print-color-adjust: exact }',
  border: 'small.status:not(.off) { background: none; border-width: calc(var(--ins-size-dot) / 2) }',
}
const mark = (k, word = k) => `<small class="status ${k === 'none' ? '' : k}">${word}</small>`
// Boxes at known places, so that a photograph and a printed page can be cut the same way.
const BOX = 24
const sheet = (css) => `<style>${css} body{margin:0} .box{position:absolute;top:8px;width:${BOX}px;height:${BOX}px;display:flex;align-items:center;justify-content:center}</style>${kinds.map((k, i) => `<div class="box" id="${k}" style="left:${8 + i * 32}px">${mark(k)}</div>`).join('')}`

// Pixels that differ between two pictures, the way telling-other-conditions.mjs counts them.
const differ = (page, a, b) => page.evaluate(async ([a, b]) => {
  const load = async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }
  const [x, y] = [await load(a), await load(b)]
  let n = 0; for (let k = 0; k < Math.max(x.length, y.length); k += 4) if (Math.abs(x[k] - y[k]) + Math.abs(x[k + 1] - y[k + 1]) + Math.abs(x[k + 2] - y[k + 2]) > 48) n++
  return n
}, [a.toString('base64'), b.toString('base64')])

// The same two pictures with colour taken away: each pixel is only ink or not ink (far from the corner pixel, or near it).
// Zero means the two differ by colour or lightness alone, so the shape is the same.
const shapeDiffer = (page, a, b) => page.evaluate(async ([a, b]) => {
  const ink = async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); const p = c.getImageData(0, 0, i.width, i.height).data; return Array.from({ length: p.length / 4 }, (_, k) => Math.abs(p[k * 4] - p[0]) + Math.abs(p[k * 4 + 1] - p[1]) + Math.abs(p[k * 4 + 2] - p[2]) > 96) }
  const [x, y] = [await ink(a), await ink(b)]
  return x.filter((v, k) => v !== y[k]).length
}, [a.toString('base64'), b.toString('base64')])

const pairs = async (page, pictures, how = differ) => {
  const found = {}
  const names = Object.keys(pictures)
  for (const [i, a] of names.entries()) for (const b of names.slice(i + 1)) found[`${a}/${b}`] = await how(page, pictures[a], pictures[b])
  return found
}
const lost = (found) => Object.keys(found).filter((k) => found[k] === 0)

const contact = async (page, name, rows) => {
  const viewer = await page.context().browser().newPage({ deviceScaleFactor: 1 })
  await viewer.setContent(`<body style="margin:8px;background:#888;font:12px sans-serif">${Object.entries(rows).map(([label, p]) => `<div style="display:flex;gap:8px;margin-bottom:8px"><span style="width:60px">${label}</span>${Object.values(p).map((b) => `<img style="width:96px;image-rendering:pixelated" src="data:image/png;base64,${b.toString('base64')}">`).join('')}</div>`).join('')}`)
  await viewer.screenshot({ path: join(out, `${name}.png`), fullPage: true })
  await viewer.close()
}

const photograph = async (page, blank, css) => {
  await blank(sheet(css))
  const pictures = {}
  for (const k of kinds) pictures[k] = await page.locator(`#${k}`).screenshot()
  return pictures
}

// Today's forced colours make one picture of the grey dot, ok, off and new; the three dots are one shape by design.
const RINGS = ['none/ok', 'none/off', 'none/new', 'ok/off', 'ok/new', 'off/new']
const SAME_DOT = ['none/ok', 'none/new', 'ok/new']

async function screen({ page, blank, see, expect, engine }, mode) {
  const rows = {}
  for (const [name, css] of Object.entries(styles)) rows[name] = await photograph(page, blank, css)
  await contact(page, `${mode}-${engine}`, rows)
  for (const name of Object.keys(styles)) {
    const found = await pairs(page, rows[name])
    see(`${name}, changed pixels per pair`, found)
    see(`${name}, lost`, lost(found))
    if (mode !== 'forced') expect(`${name}, nothing lost in ordinary colours`, lost(found), [])
    else expect(`${name}, lost in forced colours`, lost(found), name === 'border' ? SAME_DOT : RINGS)
    see(`${name}, same shape once colour is gone`, lost(await pairs(page, rows[name], shapeDiffer)))
  }
  const change = {}
  for (const k of kinds) change[k] = await differ(page, rows.today[k], rows.border[k])
  see('border against today, changed pixels per kind', change)
  see('border against today, ink of today per kind', await (async () => {
    const empty = await (async () => { await blank('<style>body{margin:0}</style><div style="width:24px;height:24px"></div>'); return page.locator('div').screenshot() })()
    const ink = {}; for (const k of kinds) ink[k] = await differ(page, empty, rows.today[k]); return ink
  })())
}

for (const colorScheme of ['light', 'dark']) await probe(`ordinary colours, ${colorScheme}`, (t) => screen(t, colorScheme), { colorScheme, deviceScaleFactor: 2 })
await probe('forced colours', (t) => screen(t, 'forced'), { forcedColors: 'active', deviceScaleFactor: 2, engines: ['chromium', 'firefox'] })

// ---------- paper. One PDF per style and setting; each box is cut out of the page drawn at 192 dpi (2 px to the CSS pixel).
const cut = async (page, png, boxes) => {
  const data = await page.evaluate(async ([d, boxes]) => {
    const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode()
    return Promise.all(boxes.map(async ([x, y, w, h]) => { const c = new OffscreenCanvas(w, h); c.getContext('2d').drawImage(i, x, y, w, h, 0, 0, w, h); const bytes = new Uint8Array(await (await c.convertToBlob()).arrayBuffer()); return btoa(String.fromCharCode(...bytes)) }))
  }, [png.toString('base64'), boxes])
  return data.map((d) => Buffer.from(d, 'base64'))
}
const print = async (page, name, printBackground) => {
  const file = join(out, name)
  await page.pdf({ path: `${file}.pdf`, printBackground, width: '800px', height: '600px', margin: { top: '0', bottom: '0', left: '0', right: '0' } })
  execFileSync('pdftoppm', ['-r', '192', '-png', '-singlefile', `${file}.pdf`, file])
  return readFileSync(`${file}.png`)
}

await probe('paper', async ({ page, blank, see, expect }) => {
  const rows = {}
  for (const [name, css] of Object.entries(styles)) for (const bg of [false, true]) {
    await blank(sheet(css))
    const label = `${name} bg=${bg}`
    const cuts = await cut(page, await print(page, `paper-${name}-${bg}`, bg), kinds.map((_, i) => [(8 + i * 32) * 2, 16, BOX * 2, BOX * 2]))
    rows[label] = Object.fromEntries(kinds.map((k, i) => [k, cuts[i]]))
    const found = await pairs(page, rows[label])
    see(`${label}, changed pixels per pair`, found)
    see(`${label}, lost`, lost(found))
    const shape = lost(await pairs(page, rows[label], shapeDiffer))
    see(`${label}, same shape once colour is gone`, shape)
    if (name === 'today' && !bg) expect('today without backgrounds: ok and off are one shape', shape.includes('ok/off'), true)
    if (name === 'today' && bg) expect('control: with backgrounds ok and off are two shapes', shape.includes('ok/off'), false)
    if (name === 'border') expect(`${label}: ok and off are two shapes`, shape.includes('ok/off'), false)
  }
  await contact(page, 'paper', rows)
}, { engines: ['chromium'] })

// ---------- the dock: the candidate must not move or resize anything.
await probe('size and place under the candidate', async ({ page, base, see, expect }) => {
  await page.goto(`${base}/dev/status.html`)
  const boxes = () => page.evaluate(() => [...document.querySelectorAll('small.status')].map((e) => { const r = e.getBoundingClientRect(); return `${r.x} ${r.y} ${r.width} ${r.height}` }))
  const today = await boxes()
  await page.addStyleTag({ content: styles.border })
  see('marks on the page', today.length)
  expect('same boxes', await boxes(), today)
  await page.addStyleTag({ content: 'small.status { inline-size: 20px }' })
  expect('control: a wider mark is seen', JSON.stringify(await boxes()) === JSON.stringify(today), false)
})

// ---------- the neighbours: callout and toast kinds, and a mark composed into a callout.
const three = ['note', 'warn', 'danger']
const neighbours = {
  callout: (k) => `<div role="note" class="${k}" style="width:300px"><p>The file changed.</p></div>`,
  toast: (k) => `<div class="toast ${k}" style="width:300px;transition:none"><p>The file changed.</p></div>`,
  composed: (k) => `<div role="note" class="${k}" style="width:300px"><p><small class="status ${k === 'note' ? 'ok' : k}">${k === 'note' ? 'Note' : k === 'warn' ? 'Warning' : 'Error'}</small> The file changed.</p></div>`,
}
const column = (make, css = '') => `<style>${css} body{margin:0} .cell{position:absolute;left:0;width:320px;height:80px}</style>${three.map((k, i) => `<div class="cell" id="${k}" style="top:${i * 80}px">${make(k)}</div>`).join('')}`

async function beside({ page, blank, see, expect }, mode) {
  for (const [name, make] of Object.entries(neighbours)) {
    await blank(column(make))
    const pictures = {}
    for (const k of three) pictures[k] = await page.locator(`#${k}`).screenshot()
    await contact(page, `${mode}-${name}-${page.context().browser().browserType().name()}`, { [name]: pictures })
    const found = await pairs(page, pictures)
    see(`${name}, changed pixels per pair`, found)
    if (mode === 'ordinary') expect(`${name}, control: told apart`, lost(found), [])
    else expect(`${name}, pairs lost in forced colours`, lost(found).length, name === 'composed' ? 0 : 3)
  }
}
await probe('callout and toast, ordinary', (t) => beside(t, 'ordinary'), { deviceScaleFactor: 2 })
await probe('callout and toast, forced', (t) => beside(t, 'forced'), { forcedColors: 'active', deviceScaleFactor: 2, engines: ['chromium', 'firefox'] })

await probe('callout and toast on paper', async ({ page, blank, see, expect }) => {
  for (const [name, make] of Object.entries(neighbours)) for (const bg of [false, true]) for (const [label, css] of [['today', ''], ['border marks', styles.border]]) {
    if (label !== 'today' && name !== 'composed') continue
    await blank(column(make, css))
    const cuts = await cut(page, await print(page, `paper-${name}-${bg}-${label[0]}`, bg), three.map((_, i) => [0, i * 160, 640, 160]))
    const pictures = Object.fromEntries(three.map((k, i) => [k, cuts[i]]))
    see(`${name}, ${label}, bg=${bg}, changed pixels`, await pairs(page, pictures))
    const shape = lost(await pairs(page, pictures, shapeDiffer))
    see(`${name}, ${label}, bg=${bg}, same shape once colour is gone`, shape)
    if (name !== 'composed') expect(`${name}, bg=${bg}: warning and danger are one shape`, shape.includes('warn/danger'), true)
    else expect(`${name}, ${label}, bg=${bg}: told apart by shape (control for the line above)`, shape, [])
  }
}, { engines: ['chromium'] })

// Does composing break the line, or repeat the sentence?
await probe('a mark inside a callout: the line and the words', async ({ page, blank, see, expect, ax }) => {
  const read = async (html) => { await blank(`<div role="note" class="warn" style="width:300px"><p>${html}</p></div>`); return { height: await page.evaluate(() => document.querySelector('p').getBoundingClientRect().height), text: await page.evaluate(() => document.querySelector('p').innerText), ax: await ax('[role=note]') } }
  const without = await read('Warning: the file changed.')
  const filled = await read('<small class="status warn">Warning</small> Warning: the file changed.')
  const empty = await read('<small class="status warn"></small> Warning: the file changed.')
  const broken = await read('<small class="status warn" style="display:block">Warning</small> Warning: the file changed.')
  see('without', without); see('filled mark', filled); see('empty mark', empty)
  expect('filled mark keeps the line', filled.height, without.height)
  expect('empty mark keeps the line', empty.height, without.height)
  expect('control: a block mark is seen to break it', broken.height > without.height, true)
  expect('filled mark says the word twice', filled.text.match(/Warning/g).length, 2)
  expect('empty mark says it once', empty.text.match(/Warning/g).length, 1)
})
