// The meter: the pixels drawn against the tokens' colours, forced colours, the regions of the gauge, the ends of the track, the name.
// Run all: node element-meter.mjs   One case: CASES=2 node element-meter.mjs   Pictures: SHOTS=<folder>
import { probe } from './browser.mjs'

const want = (process.env.CASES ?? '1,2,3,4,5').split(',')
const shots = process.env.SHOTS

await probe('meter', async ({ page, base, engine, see, expect, ax, blank }) => {
  // Decodes a screenshot in the page and returns a reader of its pixels, in device pixels.
  const grab = async (selector) => {
    const png = await page.locator(selector).screenshot()
    return { png, ...(await page.evaluate(async (b64) => {
      const bitmap = await createImageBitmap(new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/png' }))
      const c = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')
      c.drawImage(bitmap, 0, 0)
      return { w: bitmap.width, h: bitmap.height, data: Array.from(c.getImageData(0, 0, bitmap.width, bitmap.height).data) }
    }, png.toString('base64'))) }
  }
  const at = (img, x, y) => img.data.slice(4 * (img.w * y + x), 4 * (img.w * y + x) + 3)
  const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) <= 2)
  const hex = (p) => '#' + p.map((v) => v.toString(16).padStart(2, '0')).join('')
  const lum = (p) => p.map((v) => v / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
  const contrast = (a, b) => { const [h, l] = [lum(a), lum(b)].sort((x, y) => y - x); return +((h + 0.05) / (l + 0.05)).toFixed(2) }
  const box = 'display:block;inline-size:200px;block-size:20px'
  // The tokens' colours, painted and photographed the same way as the meter.
  const swatches = async () => {
    const out = {}
    for (const name of ['ok', 'warn', 'danger', 'line']) {
      await page.evaluate((n) => { document.getElementById('sw')?.remove(); document.body.insertAdjacentHTML('beforeend', `<div id="sw" style="inline-size:20px;block-size:20px;background:var(--ins-color-${n})"></div>`) }, name)
      out[name] = at(await grab('#sw'), 5, 5)
    }
    await page.evaluate(() => document.getElementById('sw').remove())
    return out
  }
  // Which token a value's colour is, at a quarter, half and three quarters of the height, 8px in from the start.
  const read = async (sel, sw) => {
    const img = await grab(sel)
    const samples = [0.25, 0.5, 0.75].map((f) => at(img, Math.min(5, img.w - 1), Math.floor(img.h * f)))
    const names = samples.map((p) => Object.keys(sw).find((n) => near(p, sw[n])) ?? hex(p))
    return new Set(names).size === 1 ? names[0] : names.join('/')
  }
  const disk = (v, extra = 'low="60" high="85" optimum="0"', max = 100) => `<meter min="0" max="${max}" ${extra} value="${v}" id="m"></meter>`
  const page1 = async (html, style = '', scheme = 'light', css = true) => { await page.emulateMedia({ colorScheme: scheme }); await blank(`<style>body{margin:16px}meter{inline-size:200px}${style}</style>${html}`, { css }) }

  if (want.includes('1')) {
    see('--- 1 the three colours', '')
    const cures = { kit: '', 'value image none': 'meter::-moz-meter-bar{background-image:none}', 'track image none too': 'meter{background-image:none}meter::-moz-meter-bar{background-image:none}' }
    for (const scheme of ['light', 'dark']) {
      const before = {}
      for (const [cure, style] of Object.entries(cures)) {
        const got = [], tracks = [], shot = []
        for (const v of [24, 72, 93]) {
          await page1(disk(v), style, scheme)
          const sw = await swatches()
          got.push(await read('#m', sw))
          const img = await grab('#m')
          shot.push(img.data.join())
          tracks.push([0.15, 0.5, 0.85].map((f) => hex(at(img, img.w - 8, Math.floor(img.h * f)))).join(' '))
          if (v === 93) tracks.push(`track token ${hex(sw.line)}, value tokens ${['ok', 'warn', 'danger'].map((n) => hex(sw[n])).join(' ')}`)
          if (shots) await page.locator('#m').screenshot({ path: `${shots}/c1-${engine}-${scheme}-${v}-${cure.replaceAll(' ', '-')}.png` })
        }
        if (engine === 'firefox') {
          if (cure === 'kit') expect(`${scheme} kit: values show the tokens`, got.map((g, i) => g === ['ok', 'warn', 'danger'][i]), [false, false, false])
          see(`${scheme} ${cure}: value pixels 24/72/93`, got)
          see(`${scheme} ${cure}: right end of the track (top middle bottom)`, tracks)
          if (cure === 'track image none too') expect(`${scheme} cured: values`, got, ['ok', 'warn', 'danger'])
        } else {
          if (cure === 'kit') { expect(`${scheme} kit: values`, got, ['ok', 'warn', 'danger']); before.shot = shot }
          else expect(`${scheme} ${cure}: unchanged to the pixel`, shot.every((s, i) => s === before.shot[i]), true)
        }
      }
    }
    if (engine === 'firefox') {
      await page1(disk(93))
      see('computed on value and track', await page.evaluate(() => [null, '::-moz-meter-bar'].map((p) => { const s = getComputedStyle(document.getElementById('m'), p); return { image: s.backgroundImage.slice(0, 50), color: s.backgroundColor, shadow: s.boxShadow, border: s.borderTopWidth, radius: s.borderTopLeftRadius, outline: s.outlineStyle } })))
    }
  }

  if (want.includes('2') && engine !== 'webkit') {
    see('--- 2 forced colours', '')
    const pairs = { '20 / 80': [disk(20), disk(80)], '0 / 100': [disk(0), disk(100)], 'best / worst, value 95': [disk(95, 'low="60" high="85" optimum="100"'), disk(95)] }
    const cure = 'meter{border:1px solid transparent}meter::-webkit-meter-optimum-value,meter::-webkit-meter-suboptimum-value,meter::-webkit-meter-even-less-good-value{border:1px solid transparent;box-sizing:border-box}meter::-moz-meter-bar{border:1px solid transparent;box-sizing:border-box}'
    const differ = (a, b) => { let n = 0; for (let i = 0; i < a.data.length; i += 4) if (!near(a.data.slice(i, i + 3), b.data.slice(i, i + 3))) n++; return n }
    for (const forced of ['active', 'none']) {
      for (const [setup, style, css] of [['kit', '', true], ['kit + transparent border', cure, true], ['native, no kit', '', false], ['kit + image none (Firefox cure)', 'meter,meter::-moz-meter-bar{background-image:none}', true], ['image none + transparent border', 'meter,meter::-moz-meter-bar{background-image:none}' + cure, true], ['image none + system colours when forced', 'meter,meter::-moz-meter-bar{background-image:none}@media (forced-colors:active){meter{border:1px solid CanvasText}meter::-moz-meter-bar{forced-color-adjust:none;background-color:CanvasText}}', true]]) {
        const out = {}
        for (const [name, [a, b]] of Object.entries(pairs)) {
          const imgs = []
          for (const [i, h] of [a, b].entries()) {
            await page.emulateMedia({ forcedColors: forced })
            await page1(h, style, 'light', css)
            imgs.push(await grab('#m'))
            if (shots) await page.locator('#m').screenshot({ path: `${shots}/c2-${engine}-${forced}-${setup.replaceAll(/[ ,+]+/g, '-')}-${name.replaceAll(/[ ,/]+/g, '-')}-${i}.png` })
          }
          out[name] = differ(...imgs)
          if (name === '20 / 80') out['colours at 80 (count)'] = [...new Set(Array.from({ length: imgs[1].w }, (_, x) => hex(at(imgs[1], x, imgs[1].h >> 1))))].slice(0, 6)
        }
        see(`forced ${forced}, ${setup}: pixels that differ, and the colours along the middle row`, out)
        if (forced === 'active' && setup === 'kit') expect('kit forced: the length tells 20 from 80, the part does not show', [out['20 / 80'] > 0, out['best / worst, value 95'] === 0], [true, engine === 'chromium'])
        if (forced === 'active' && setup === 'kit + image none (Firefox cure)' && engine === 'firefox') expect('image none alone, forced: the length is gone', out['20 / 80'], 0)
      }
    }
    await page.emulateMedia({ forcedColors: 'none' })
    // Does the cure change ordinary colours and length?
    const sizes = []
    const images = engine === 'firefox' ? 'meter,meter::-moz-meter-bar{background-image:none}' : ''
    for (const style of [images, images + cure]) { await page1(disk(72), style); const sw = await swatches(); const img = await grab('#m'); let last = 0; for (let x = 0; x < img.w; x++) if (near(at(img, x, img.h >> 1), sw.warn) ) last = x; sizes.push({ colour: await read('#m', sw), lastValuePixel: last, height: img.h, pixels: img.data.join() }) }
    see('cure, not forced: before and after', sizes.map(({ pixels, ...s }) => s))
    see('cure, not forced: identical to the pixel', sizes[0].pixels === sizes[1].pixels)
    await page.emulateMedia({ forcedColors: 'none' })
  }

  if (want.includes('3')) {
    see('--- 3 regions', '')
    const style = engine === 'firefox' ? 'meter{background-image:none}meter::-moz-meter-bar{background-image:none}' : ''
    const used = 'low="14" high="18" optimum="0"', free = 'low="2" high="6" optimum="20"'
    // [label, attributes, value, max, expected from the standard (worked out before the run)]
    const cases = [
      ['16 of 20 used', used, 16, 20, 'warn'], ['4 of 20 free', free, 4, 20, 'warn'],
      ['used exactly low 14', used, 14, 20, 'ok'], ['free exactly high 6', free, 6, 20, 'ok'],
      ['used exactly high 18', used, 18, 20, 'warn'], ['free exactly low 2', free, 2, 20, 'warn'],
      ['used 19', used, 19, 20, 'danger'], ['free 1', free, 1, 20, 'danger'],
      ['no low/high/optimum, 100%', '', 100, 100, 'ok'],
      ['low 14 high 18, no optimum (midpoint 10), 20', 'low="14" high="18"', 20, 20, 'danger'],
      ['low 2 high 6, no optimum (midpoint 10), 20', 'low="2" high="6"', 20, 20, 'ok'],
      ['low 6 high 14, no optimum, 20', 'low="6" high="14"', 20, 20, 'warn'],
    ]
    for (const [name, attrs, v, max, expected] of cases) {
      await page1(disk(v, attrs, max), style)
      const onTheLine = engine === 'firefox' && ['used exactly low 14', 'free exactly high 6'].includes(name)
      expect(name, await read('#m', await swatches()), onTheLine ? 'warn' : expected)
    }
    // Every boundary, in each place the best part can be: what is drawn at exactly low and exactly high.
    const edges = {}
    for (const optimum of [0, 10, 20]) for (const v of [5.9, 6, 6.1, 13.9, 14, 14.1]) {
      await page1(disk(v, `low="6" high="14" optimum="${optimum}"`, 20), style)
      edges[`optimum ${optimum}, value ${v}`] = await read('#m', await swatches())
    }
    see('boundaries, low 6 high 14', edges)
    expect('exactly low, lower is better; exactly high, higher is better', [edges['optimum 0, value 6'], edges['optimum 20, value 14']], engine === 'firefox' ? ['warn', 'warn'] : ['ok', 'ok'])
  }

  if (want.includes('4')) {
    see('--- 4 ends of the track', '')
    const style = engine === 'firefox' ? 'meter{background-image:none}meter::-moz-meter-bar{background-image:none}' : ''
    for (const scheme of ['light', 'dark']) for (const [where, wrap] of [['page', (h) => `<div id="w" style="padding:8px">${h}</div>`], ['card', (h) => `<section id="w" class="card">${h}</section>`]]) {
      const out = {}
      for (const v of [0, 40, 100]) {
        await page1(wrap(disk(v)), style, scheme)
        const outer = await grab('#w'), m = await page.locator('#m').boundingBox(), w = await page.locator('#w').boundingBox()
        const x = Math.round(m.x - w.x), y = Math.round(m.y - w.y + m.height / 2)
        const ground = at(outer, x + 100, Math.round(m.y - w.y) - 3), end = at(outer, x + Math.round(m.width) - 8, y), start = at(outer, x + 8, y)
        out[v] = { start: hex(start), end: hex(end), ground: hex(ground), 'end:ground': contrast(end, ground), 'start:ground': contrast(start, ground), 'start:end': contrast(start, end) }
        if (shots) await page.locator('#w').screenshot({ path: `${shots}/c4-${engine}-${scheme}-${where}-${v}.png` })
      }
      see(`${scheme} on the ${where}`, out)
    }
    await page1(disk(12, '', 10))
    const over = await grab('#m'), property = await page.evaluate(() => document.getElementById('m').value)
    await page1(disk(10, '', 10))
    expect('12 of 10: value reads 10 and draws as 10 of 10', [property, over.data.join() === (await grab('#m')).data.join()], [10, true])
  }

  if (want.includes('5') && engine === 'chromium') {
    see('--- 5 name and value', '')
    const cdp = await page.context().newCDPSession(page)
    const specimens = {
      notebook: '<style>.line{display:flex;justify-content:space-between;flex-wrap:wrap}</style><label id="capacity"><span class="line"><span id="used">12 of 20 kg in storage</span><span id="free">8 kg free</span></span><meter min="0" max="20" value="12" low="14" high="18" optimum="0"></meter></label>',
      'notebook, spans without flex': '<label><span><span>12 of 20 kg in storage</span><span>8 kg free</span></span><meter min="0" max="20" value="12"></meter></label>',
      'document (meter.md)': '<label>Disk used <meter min="0" max="100" low="60" high="85" optimum="0" value="72"></meter></label>',
      'card (dev/meter.html)': '<section class="card" aria-labelledby="pantry"><h3 id="pantry">Pantry</h3><meter min="0" max="20" low="12" high="18" optimum="0" value="14" aria-label="Pantry used, 14 of 20 kilograms"></meter><small>14 of 20 kilograms</small></section>',
    }
    for (const [name, html] of Object.entries(specimens)) {
      await page1(html)
      const { nodes } = await cdp.send('Accessibility.getFullAXTree')
      const m = nodes.find((n) => n.role?.value === 'meter')
      see(name, { name: m.name?.value, value: m.value?.value, valuetext: m.properties?.find((p) => p.name === 'valuetext')?.value.value, description: m.description?.value, textRead: nodes.filter((n) => !n.ignored && n.role?.value === 'StaticText').map((n) => n.name.value), tree: await ax('body') })
    }
  }
}, { deviceScaleFactor: 1 })
