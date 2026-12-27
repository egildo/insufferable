// The meter's proposal of elements/waiting.md, as the sheet the patch builds. `today` is dist/ as it stands.
// Run: COPY=<a copy of the kit with the meter and skeleton of waiting.patch applied and built> node tried-waiting-meter.mjs
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const file = (at) => readFileSync(`${process.env.COPY}/${at}`, 'utf8')
const patched = file('dist/insufferable.css')
if (!patched.includes('preserve-parent-color') || !/meter \{[^}]*background-image: none/.test(patched)) throw new Error('the copy is not patched')

const m = (value, more = 'min="0" max="100" low="60" high="85" optimum="0"') => `<meter ${more} value="${value}"></meter>`
const boxes = { m0: m(0), m24: m(24), m72: m(72), m93: m(93), m100: m(100), none: '', p40: '<progress value="40" max="100"></progress>' }
const html = Object.entries(boxes).map(([id, h]) => `<div id="${id}" style="inline-size:200px;block-size:16px;padding:4px">${h}</div>`).join('')
const ids = ['m0', 'm24', 'm72', 'm93', 'm100', 'none']

await probe('meter', async ({ page, base, blank, engine, see, expect }) => {
  let sheet = null
  await page.route('**/dist/insufferable.css', (route) => sheet ? route.fulfill({ contentType: 'text/css', body: sheet }) : route.continue())
  const pixels = (png) => page.evaluate(async (b64) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob())
    const c = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')
    c.drawImage(bitmap, 0, 0)
    return Array.from(c.getImageData(0, 0, bitmap.width, bitmap.height).data)
  }, png.toString('base64'))
  const shoot = async (css, more = '') => {
    sheet = css
    await blank(more + html)
    const out = {}
    for (const id of Object.keys(boxes)) out[id] = (await pixels(await page.locator(`#${id}`).screenshot())).join()
    return out
  }
  const alike = (s) => { const g = {}; for (const id of ids) (g[s[id]] ??= []).push(id); return Object.values(g).filter((x) => x.length > 1).map((x) => x.join('=')) }
  const changed = (a, b) => Object.keys(boxes).filter((id) => a[id] !== b[id])
  const cleared = 'meter, meter::-moz-meter-bar { background-image: none !important }'

  // Ordinary colours: the three parts and the track against swatches of the tokens.
  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme })
    const inks = async (css) => {
      sheet = css
      await blank(html + ['ok', 'warn', 'danger', 'line'].map((n) => `<div id="${n}" style="inline-size:16px;block-size:16px;background:var(--ins-color-${n})"></div>`).join(''))
      const at = async (s, x) => { const png = await page.locator(s).screenshot(), p = await pixels(png), w = png.readUInt32BE(16), h = png.readUInt32BE(20), i = 4 * (w * (h >> 1) + Math.round(w * x)); return p.slice(i, i + 3).join() }
      const token = {}
      for (const n of ['ok', 'warn', 'danger', 'line']) token[await at(`#${n}`, 0.5)] = n
      return Promise.all([['#m24 meter', 0.1], ['#m72 meter', 0.1], ['#m93 meter', 0.1], ['#m24 meter', 0.9]].map(async ([s, x]) => token[await at(s, x)] ?? 'another'))
    }
    expect(`${colorScheme}, today: parts and track`, await inks(null), engine === 'firefox' ? ['another', 'another', 'another', 'another'] : ['ok', 'warn', 'danger', 'line'])
    expect(`${colorScheme}, patched: parts and track`, await inks(patched), ['ok', 'warn', 'danger', 'line'])
    expect(`${colorScheme}: boxes the patch repaints (progress p40 is the neighbour)`, changed(await shoot(null), await shoot(patched)), engine === 'firefox' ? ['m0', 'm24', 'm72', 'm93', 'm100'] : [])
    const devPage = async (css) => { sheet = css; await page.goto(`${base}/dev/meter.html`); await page.evaluate(() => document.fonts.ready); return page.screenshot({ fullPage: true }) }
    expect(`${colorScheme}: dev/meter.html unchanged`, (await devPage(null)).equals(await devPage(patched)), engine !== 'firefox')
  }
  await page.emulateMedia({ colorScheme: 'light' })

  if (engine !== 'webkit') {
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ forcedColors: 'active', colorScheme })
      const was = await shoot(null), now = await shoot(patched)
      expect(`forced ${colorScheme}, today: one picture`, alike(was), engine === 'chromium' ? ['m0=none'] : [])
      expect(`forced ${colorScheme}, patched: one picture`, alike(now), [])
      if (engine === 'firefox') expect(`forced ${colorScheme}, image cleared alone: one picture`, alike(await shoot(null, `<style>${cleared}</style>`)), ['m0=m24=m72=m93=m100=none'])
      see(`forced ${colorScheme}: progress p40 repainted by the meter patch`, changed(was, now).includes('p40'))
      // Down the middle of the 72 meter at a quarter and at three quarters of its width: is each row ink or ground?
      sheet = patched
      await blank(html)
      const png = await page.locator('#m72').screenshot(), p = await pixels(png), w = png.readUInt32BE(16), h = png.readUInt32BE(20)
      const ground = p.slice(0, 3)
      const col = (x) => Array.from({ length: h }, (_, y) => Math.abs(p[4 * (w * y + Math.round(w * x))] - ground[0]) > 60 ? '#' : '.').join('')
      see(`forced ${colorScheme}: rows at 0.25 (value) and 0.9 (empty)`, [col(0.25), col(0.9)])
      see(`forced ${colorScheme}: meter height`, await page.evaluate(() => document.querySelector('#m72 meter').getBoundingClientRect().height))
    }
    await page.emulateMedia({ forcedColors: 'none', colorScheme: 'light' })
  }

  // What the new document says of the element.
  const same = async (a, b) => { sheet = patched; await blank(`<div id="a" style="inline-size:200px">${a}</div><div id="b" style="inline-size:200px">${b}</div>`); return (await page.locator('#a').screenshot()).equals(await page.locator('#b').screenshot()) }
  expect('12 of 10 is drawn as 10 of 10', await same(m(12, 'max="10"'), m(10, 'max="10"')), true)
  expect('no low, high, optimum: a full one as ok', await same(m(100, 'max="100"'), m(100)  .replace('optimum="0"', 'optimum="100"')), true)
  expect('on the boundary (60, low 60, optimum 0) drawn as the best (59)', await same(m(60).replace('value="60"', 'value="60" style="inline-size:100%"'), m(59.999)), engine !== 'firefox')
  sheet = patched
  await blank('<label>Disk used, 72 of 100 GB <meter min="0" max="100" low="60" high="85" optimum="0" value="72"></meter></label>')
  see('the new example, tree', await page.locator('body').ariaSnapshot())
}, { deviceScaleFactor: 2 })
