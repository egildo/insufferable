// Slider: forced colours and a cure, the target's size, arrows right to left, datalist marks, contrast, name and value text.
import { writeFileSync } from 'node:fs'
import { probe } from './browser.mjs'
import { contrast } from '../../../src/color.ts'
const shots = process.env.SHOTS ?? '/tmp'

// Border, as briefed: thumb and track, inside their present size. Outline: the same ink without a box change.
const thumbs = ['::-webkit-slider-thumb', '::-moz-range-thumb'], tracks = ['::-webkit-slider-runnable-track', '::-moz-range-track']
const rules = (list, body) => list.map((s) => `input[type=range]${s}{${body}}`).join('') // one rule each: an unknown pseudo drops a whole list
const thumbBorder = rules(thumbs, 'box-sizing:border-box;border:calc(var(--ins-size-box) / 2) solid transparent')
const cures = {
  border: thumbBorder + rules(tracks, 'box-sizing:border-box;border:calc(var(--ins-size-dot) / 2) solid transparent'),
  outline: thumbBorder + rules(tracks, 'outline:calc(var(--ins-size-dot) / 2) solid transparent;outline-offset:calc(var(--ins-size-dot) / -2)'),
  // the same ink as outlines on both parts; a disabled thumb keeps only a rim, so it reads as a hollow ring
  both: rules(thumbs, 'outline:calc(var(--ins-size-box) / 2) solid transparent;outline-offset:calc(var(--ins-size-box) / -2)') + rules(tracks, 'outline:calc(var(--ins-size-dot) / 2) solid transparent;outline-offset:calc(var(--ins-size-dot) / -2)') + rules(thumbs.map((t) => ':disabled' + t), 'outline-width:2px;outline-offset:-2px'),
  adjust: rules(thumbs, 'forced-color-adjust:none') + rules(tracks, 'forced-color-adjust:none'),
}
const sliders = (cure) => `<style>body{margin:0;padding:12px}div{padding:8px;inline-size:220px}${cure}</style>${['20', '80', '60'].map((v, i) => `<div id="d${i}"><input type="range" id="r${i}" value="${v}" aria-label="x" ${i === 2 ? 'disabled' : ''}></div>`).join('')}`

// pixels of two PNGs that differ; with one, pixels that differ from its corner
const pixels = (page, a, b) => page.evaluate(async ([a, b]) => {
  const read = async (s) => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }
  const x = await read(a), y = b ? await read(b) : null
  let n = 0
  for (let i = 0; i < x.length; i += 4) if ([0, 1, 2].some((k) => x[i + k] !== (y ? y[i + k] : x[k]))) n++
  return n
}, [a.toString('base64'), b?.toString('base64')])

const picture = {}
for (const scheme of ['light', 'dark']) {
  await probe(`forced colours, ${scheme}`, async ({ page, engine, see, expect, blank }) => {
    const ink = {}, moved = {}
    for (const [name, css, cure] of [['browser', false, ''], ['kit', true, ''], ['border', true, cures.border], ['outline', true, cures.outline], ['both', true, cures.both], ['adjust', true, cures.adjust]]) {
      await blank(sliders(cure), { css })
      ink[name] = []
      const seen = []
      for (const i of [0, 1, 2]) {
        const shot = await page.locator(`#d${i}`).screenshot()
        ink[name].push(await pixels(page, shot))
        seen.push(shot)
        if (scheme === 'light' && engine !== 'webkit') (picture[`${engine} ${name}`] ??= []).push(shot.toString('base64'))
        writeFileSync(`${shots}/forced-${scheme}-${engine}-${name}-${i}.png`, shot)
      }
      moved[name] = await pixels(page, seen[0], seen[1])
    }
    see('inked pixels at 20, 80, disabled 60', ink)
    see('pixels that differ between 20 and 80', moved)
    if (engine === 'chromium') {
      expect('the browser\'s own slider shows the position (control)', moved.browser > 0, true)
      expect('the kit\'s slider looks the same at 20 and 80, but for a speck', moved.kit < 10, true)
      for (const c of ['border', 'outline', 'both']) expect(`with ${c}, the position shows`, moved[c] > 100, true)
    }
  }, { forcedColors: 'active', colorScheme: scheme })
}

await probe('picture', async ({ page, blank }) => {
  await blank(`<style>body{margin:0;padding:8px;background:#fff;color:#000;font:13px sans-serif}td{padding:0 4px;border:1px solid #bbb}img{display:block}</style><table><tr><td><td>at 20<td>at 80<td>disabled, 60${['chromium browser', 'chromium kit', 'chromium both', 'firefox kit', 'firefox both'].map((k) => `<tr><td>${k}${(picture[k] ?? []).map((s) => `<td><img src="data:image/png;base64,${s}">`).join('')}`).join('')}</table>`, { css: false })
  await page.locator('table').screenshot({ path: new URL('../notes/elements/slider-forced.png', import.meta.url).pathname })
}, { engines: ['chromium'] })

for (const scheme of ['light', 'dark']) {
  await probe(`ordinary colours, ${scheme}: what a cure changes`, async ({ page, see, expect, blank }) => {
    const states = async (cure) => {
      await blank(sliders(cure))
      const out = {}
      out.rest = await page.locator('#d0').screenshot()
      await page.hover('#r0'); out.hover = await page.locator('#d0').screenshot()
      await page.mouse.move(600, 600); await page.locator('#r1').focus(); await page.keyboard.press('ArrowRight'); out.focus = await page.locator('#d1').screenshot()
      out.disabled = await page.locator('#d2').screenshot()
      return out
    }
    const now = await states('')
    for (const [name, cure] of [['border', cures.border], ['outline', cures.outline], ['both', cures.both], ['a 15px thumb (control)', rules(thumbs, 'inline-size:15px')]]) {
      const then = await states(cure), diff = {}
      for (const k in now) diff[k] = await pixels(page, now[k], then[k])
      see(`pixels changed by ${name}`, diff)
      if (name.includes('control')) expect('the comparison can see a change', diff.rest > 0, true)
      else if (name === 'both') expect('outlines on both parts change no pixel', Object.values(diff).every((n) => n === 0), true)
      else see(`${name}: nothing changed`, Object.values(diff).every((n) => n === 0))
    }
  }, { colorScheme: scheme })
}

// every pointer target on the page against the slider's 24px circle
const spacing = () => {
  const all = [...document.querySelectorAll('input,button,a[href],select,textarea,summary')].map((e) => ({ e, r: e.getBoundingClientRect() })).filter((t) => t.r.width && !t.e.disabled)
  const small = (r) => r.width < 24 || r.height < 24, mid = (r) => [r.x + r.width / 2, r.y + r.height / 2]
  return all.filter((t) => t.e.type === 'range').map(({ e, r }) => {
    const [x, y] = mid(r), hits = []
    for (const o of all) if (o.e !== e) {
      const dx = Math.max(o.r.x - x, 0, x - o.r.right), dy = Math.max(o.r.y - y, 0, y - o.r.bottom)
      const d = Math.hypot(dx, dy), c = small(o.r) ? Math.hypot(mid(o.r)[0] - x, mid(o.r)[1] - y) : Infinity
      if (d < 12 || c < 24) hits.push(o.e.localName)
    }
    const near = Math.min(...all.filter((o) => o.e !== e).map((o) => Math.hypot(Math.max(o.r.x - r.right, 0, r.x - o.r.right), Math.max(o.r.y - r.bottom, 0, r.y - o.r.bottom))))
    return { size: `${Math.round(r.width)}x${r.height}`, hits: hits.join(), nearest: Math.round(near * 10) / 10 }
  })
}
const compact = ':root{--ins-size-control:var(--ins-quanta-lu-29);--ins-font-size-md:var(--ins-quanta-fi-13)}'
const tall = 'input[type=range]{--ins-slider-block-size:1.5rem}'
// practical-pig's cut bubble, with its own three rules (pick.html lines 190-196)
const bubble = `<style>insufferable-toolbar.bubble{inline-size:fit-content;max-inline-size:calc(100% - 16px);margin-inline:auto}insufferable-toolbar.bubble>label{display:flex;gap:8px;align-items:center;white-space:nowrap}insufferable-toolbar.bubble input[type=range]{inline-size:7rem}</style><insufferable-toolbar class="bubble" aria-label="Tools">${'<button class="plain">ab</button>'.repeat(7)}<label><input type="range" id="cut" max="3000" step="10" value="1200" aria-label="Cut height"> <output>1200 mm</output></label>${'<button class="plain">ab</button>'.repeat(2)}</insufferable-toolbar>`

await probe('room for a finger, 390px', async ({ page, base, engine, see, expect, blank }) => {
  for (const at of ['/dev/slider.html', '/dev/index.html', '/specs/006-next-key/recipes/one-and-a-half.html']) {
    for (const [density, css] of [['ordinary', ''], ['compact', compact]]) {
      await page.goto(base + at)
      if (css) await page.addStyleTag({ content: css })
      await page.waitForTimeout(300)
      const got = await page.evaluate(spacing)
      see(`${at.split('/').pop()} ${density}`, got)
      expect('no slider\'s circle touches a target', got.map((t) => t.hits).filter(Boolean), [])
    }
  }
  await blank(`<style>body{margin:12px}</style><label id="l">Volume <input type="range" id="r" value="50"></label>`)
  const r = await page.locator('#r').boundingBox()
  see('height within which elementFromPoint finds the slider', await page.evaluate(([x, y]) => { let n = 0; for (let d = -30; d < 46; d++) if (document.elementFromPoint(x, y + d + 0.5) === r) n++; return n }, [r.x + 40, r.y]))
  const l = await page.locator('#l').boundingBox()
  for (const [what, x, y] of [['on the label\'s words', l.x + 5, l.y + 3], ['3px above the input, in the label', r.x + r.width * 0.9, r.y - 3]]) {
    await page.mouse.click(x, y)
    see(`press ${what}`, await page.evaluate(() => ({ value: r.value, focused: document.activeElement.id || document.activeElement.localName })))
  }
  // control for the circle test: a button 2px under the slider must be reported
  await blank(`<input type="range" style="display:block" aria-label="x"><button style="display:block;margin:2px auto">b</button>`)
  expect('a button 2px below is reported (control)', (await page.evaluate(spacing))[0].hits, 'button')
  // what a 24px input costs, and whether the drawing moves
  for (const [name, css] of [['16px', ''], ['24px', tall]]) {
    await blank(`<style>${css}body{margin:12px}form{display:flex;flex-direction:column;align-items:stretch;gap:var(--ins-space-2)}</style><form id="f">${'<label>Volume <input type="range" value="40"></label>'.repeat(3)}</form>${bubble}<script type="module" src="/dist/components/toolbar.js"></script>`)
    await page.waitForTimeout(300)
    see(`${name}: form of three, toolbar, rows of the toolbar`, await page.evaluate(() => { const t = document.querySelector('insufferable-toolbar'); return [f.getBoundingClientRect().height, t.getBoundingClientRect().height, new Set([...t.children].map((c) => Math.round(c.getBoundingClientRect().y + c.getBoundingClientRect().height / 2))).size] }))
    see(`${name}: toolbar slider`, await page.evaluate(spacing).then((a) => a.at(-1)))
  }
  const draw = async (css) => {
    await blank(`<style>${css}body{margin:0}#d{block-size:40px;inline-size:220px;padding:8px;box-sizing:border-box;display:flex;align-items:center}</style><div id="d"><input type="range" value="30" aria-label="x"></div>`)
    return page.locator('#d').screenshot()
  }
  see('pixels changed by the taller input, same centre', await pixels(page, await draw(''), await draw(tall)))
}, { viewport: { width: 390, height: 800 } })

await probe('arrows right to left', async ({ page, see, expect, blank }) => {
  const out = {}
  for (const [name, css] of [['browser', false], ['kit', true]]) {
    for (const dir of ['ltr', 'rtl']) {
      await blank(`<div dir="${dir}"><input type="range" id="r" value="50" aria-label="x"></div>`, { css })
      const got = {}
      for (const key of ['ArrowRight', 'ArrowLeft']) { await page.evaluate(() => { r.value = '50' }); await page.focus('#r'); await page.keyboard.press(key); got[key] = await page.evaluate(() => r.value) }
      out[`${name} ${dir}`] = got
    }
  }
  see('from 50', out)
  expect('the kit changes nothing', [out['kit ltr'], out['kit rtl']], [out['browser ltr'], out['browser rtl']])
})

await probe('datalist marks', async ({ page, engine, see, expect, blank }) => {
  for (const [name, css] of [['browser', false], ['kit', true]]) {
    const shot = {}, at = {}
    for (const list of ['', 'list="marks"']) {
      await blank(`<div id="d" style="padding:8px;inline-size:220px"><input type="range" id="r" min="0" max="1000" step="10" value="800" ${list} aria-label="x" style="inline-size:200px"></div><datalist id="marks"><option value="0"></option><option value="500"></option><option value="1000"></option></datalist>`, { css })
      shot[list] = await page.locator('#d').screenshot()
      const b = await page.locator('#r').boundingBox(), got = []
      for (const f of [0.45, 0.48, 0.52, 0.55]) { await page.mouse.click(b.x + b.width * f, b.y + b.height / 2); got.push(await page.evaluate(() => r.value)) }
      await page.evaluate(() => { r.value = '490' }); await page.focus('#r'); await page.keyboard.press('ArrowRight'); got.push(await page.evaluate(() => r.value))
      at[list] = got
    }
    see(`${name}: pixels the list adds`, await pixels(page, shot[''], shot['list="marks"']))
    see(`${name}: values without, with (clicks near 500, then arrow from 490)`, [at[''], at['list="marks"']])
    if (name === 'kit') expect('the kit draws no marks', await pixels(page, shot[''], shot['list="marks"']), 0)
    expect('the list pulls the pointer to a mark', String(at['list="marks"']) !== String(at['']), engine !== 'webkit')
  }
})

await probe('contrast from the built sheet', async ({ page, see, blank }) => {
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme })
    await blank('<p>x</p>')
    const hex = await page.evaluate(() => Object.fromEntries(['surface', 'raised', 'sunk', 'line', 'line-strong', 'accent', 'accent-strong'].map((n) => {
      const e = document.body.appendChild(document.createElement('i')); e.style.color = `var(--ins-color-${n})`
      const c = new OffscreenCanvas(1, 1).getContext('2d'); c.fillStyle = getComputedStyle(e).color; c.fillRect(0, 0, 1, 1)
      return [n, '#' + [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('')]
    })))
    see(`${scheme} colours`, hex)
    see(`${scheme} ratios`, Object.fromEntries([['accent', 'surface'], ['accent', 'raised'], ['accent-strong', 'surface'], ['line-strong', 'surface'], ['line', 'surface'], ['line', 'raised'], ['sunk', 'raised'], ['sunk', 'line'], ['accent', 'line']].map(([a, b]) => [`${a} on ${b}`, +contrast(hex[a], hex[b]).toFixed(2)])))
  }
}, { engines: ['chromium'] })

await probe('name and value text', async ({ page, see, blank }) => {
  const cdp = await page.context().newCDPSession(page)
  const cases = {
    'output beside (recipe)': '<label for="s">Sweetness, %</label> <input id="s" type="range" value="50"> <output for="s">50</output>',
    'output inside the label': '<label>Sweetness, % <input type="range" value="50"> <output>50</output></label>',
    'aria-valuetext on the range': '<label for="s">Cut height</label> <input id="s" type="range" max="3000" step="10" value="1200" aria-valuetext="1200 mm">',
    'aria-valuetext on a div (control)': '<div role="slider" tabindex="0" aria-label="Cut height" aria-valuenow="1200" aria-valuemax="3000" aria-valuetext="1200 mm"></div>',
  }
  for (const [name, html] of Object.entries(cases)) {
    await blank(html)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    const n = nodes.find((n) => n.role?.value === 'slider')
    see(name, { name: n.name?.value, value: n.value?.value, description: n.description?.value, props: Object.fromEntries(n.properties.map((p) => [p.name, p.value.value])) })
  }
}, { engines: ['chromium'] })
