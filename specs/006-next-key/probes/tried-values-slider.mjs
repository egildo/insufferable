// The slider plan of elements/values.md, tried as handed: the proposed rules as a style element over the shipped kit.
//   node tried-values-slider.mjs          SHOTS=<folder> also writes pictures
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const part = (sel) => `${sel} { outline: var(--ins-ring-width) solid var(--ins-color-clear); outline-offset: var(--ins-ring-inset) }`
const disc = (sel) => `${sel} { outline-width: calc(var(--ins-size-box) / 2); outline-offset: calc(var(--ins-size-box) / -2) }`
// A rule of its own for each, since a browser drops a rule with a selector it does not know.
const fix = `@layer ins.components { ${['-webkit-slider-runnable-track', '-moz-range-track', '-webkit-slider-thumb', '-moz-range-thumb'].map((p) => part(`input[type=range]::${p}`)).join(' ')}
  ${disc('input[type=range]:enabled::-webkit-slider-thumb')} ${disc('input[type=range]:enabled::-moz-range-thumb')} }`
const ring = '@layer ins.tokens, ins.base, ins.components, ins.forced; @layer ins.forced { @media (forced-colors: active) { :not(:focus-visible, :has(:focus-visible), :user-invalid, [aria-invalid=true]) { outline-style: none } } }'
const page_ = (css, inputs, dir = 'ltr') => `<html dir="${dir}"><style>body{margin:0;padding:12px}div{padding:8px;inline-size:220px}${css}</style>${inputs.map((a, i) => `<div id="d${i}"><input type="range" aria-label="x" ${a}></div>`).join('')}`

const tools = (page) => ({
  shot: async (name, i = 0) => { const s = await page.locator(`#d${i}`).screenshot(); if (process.env.SHOTS && name) writeFileSync(join(process.env.SHOTS, `${name}.png`), s); return s },
  pixels: (a, b) => page.evaluate(async ([a, b]) => {
    const read = async (s) => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }
    const x = await read(a), y = await read(b)
    if (x.length !== y.length) return -1
    let n = 0
    for (let i = 0; i < x.length; i += 4) if ([0, 1, 2].some((k) => x[i + k] !== y[i + k])) n++
    return n
  }, [a.toString('base64'), b.toString('base64')]),
})

for (const colorScheme of ['light', 'dark']) await probe(`forced colours, ${colorScheme}`, async ({ page, blank, see, expect, engine }) => {
  const { shot, pixels } = tools(page)
  const emulated = await page.evaluate(() => matchMedia('(forced-colors: active)').matches)
  see('says it emulates forced colours', emulated)
  const inputs = ['value="20"', 'value="80"', 'value="80" disabled', 'value="20" disabled']
  for (const [name, css] of [['shipped', ''], ['shipped+ring', ring], ['fixed', fix], ['fixed+ring', fix + ring]]) {
    await blank(page_(css, inputs))
    const s = []; for (let i = 0; i < 4; i++) s.push(await shot(`${engine}-${colorScheme}-${name}-${i}`, i))
    const got = { '20 v 80': await pixels(s[0], s[1]), 'enabled v disabled': await pixels(s[1], s[2]), 'disabled 20 v 80': await pixels(s[3], s[2]) }
    see(name, got)
    // The disabled thumb's centre: an empty ring shows the page there.
    const middle = await page.evaluate(async (png) => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + png)).blob()); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return [...c.getImageData(179, Math.floor(i.height / 2), 1, 1).data].slice(0, 3).join() }, s[2].toString('base64'))
    if (engine === 'firefox' && name.startsWith('fixed')) expect(`${name}: the disabled thumb is an empty ring, not filled with grey`, middle !== '109,109,109', true)
    if (engine === 'webkit') continue // it answers the media query and draws as before: nothing is shown here
    if (name.startsWith('fixed')) expect(`${name}: value, disabled, disabled value show`, [got['20 v 80'] > 100, got['enabled v disabled'] > 50, got['disabled 20 v 80'] > 100], [true, true, true])
    else if (engine === 'chromium') expect(`control ${name}: value does not show`, got['20 v 80'] > 100, false)
  }
  if (engine === 'webkit') return
  // Beyond the plan: focus, hover, the ends, right to left.
  for (const [name, css] of [['shipped+ring', ring], ['fixed+ring', fix + ring]]) {
    await blank(page_(css, ['value="50"', 'value="0"', 'value="100"']))
    const rest = await shot(null); await page.hover('#d0 input'); const hover = await shot(null); await page.mouse.move(600, 600)
    await page.focus('#d0 input'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft')
    const focus = await shot(`${engine}-${colorScheme}-${name}-focus`)
    await shot(`${engine}-${colorScheme}-${name}-end0`, 1); await shot(`${engine}-${colorScheme}-${name}-end100`, 2)
    see(`${name}: pixels focus, hover against rest`, [await pixels(rest, focus), await pixels(rest, hover)])
    if (name === 'fixed+ring') expect('focus still shows', await pixels(rest, focus) > 100, true)
    await blank(page_(css, ['value="20"', 'value="80"'], 'rtl'))
    see(`${name}: rtl 20 v 80`, await pixels(await shot(null, 0), await shot(`${engine}-${colorScheme}-${name}-rtl`, 1)))
  }
}, { forcedColors: 'active', colorScheme })

for (const colorScheme of ['light', 'dark']) await probe(`ordinary colours, ${colorScheme}`, async ({ page, base, blank, see, expect }) => {
  const { shot, pixels } = tools(page)
  const states = async (css) => {
    await page.mouse.move(600, 600) // or the next page is drawn under the pointer
    await blank(page_(css, ['value="20"', 'value="80" disabled', 'value="80"', 'value="0" aria-invalid="true"', 'value="100"']))
    const out = []; for (const i of [0, 1, 3, 4]) out.push(await shot(null, i))
    await page.hover('#d0 input'); out.push(await shot(null, 0)); await page.mouse.down(); out.push(await shot(null, 0)); await page.mouse.up()
    await blank(page_(css, ['value="20"', 'value="80" disabled', 'value="80"']))
    await page.focus('#d2 input'); await page.keyboard.press('ArrowRight'); out.push(await shot(null, 2))
    return out
  }
  const a = await states(''), b = await states(fix), c = await states('input[type=range]{--ins-slider-thumb-inline-size:15px}')
  const differ = async (x) => { const n = []; for (const [i, s] of x.entries()) n.push(await pixels(a[i], s)); return n }
  const changed = await differ(b)
  see('rest, disabled, invalid, end, hover, pressed, focused: pixels changed', changed)
  expect('at most one stray pixel in any state', changed.every((n) => n <= 1), true) // one in focused dark Chromium here; none with one slider on the page
  expect('control: thumb 1px narrower is seen', (await differ(c)).some((n) => n > 0), true)

  // Neighbour: the field, whose sheet owns the ring.
  const whole = async (css) => { await page.goto(`${base}/dev/field.html`, { waitUntil: 'networkidle' }); if (css) await page.addStyleTag({ content: css }); await page.addStyleTag({ content: '*{caret-color:transparent!important}' }); await page.evaluate(() => document.fonts.ready); await page.mouse.move(0, 0); return page.screenshot({ fullPage: true, animations: 'disabled' }) }
  const first = await whole('')
  see('neighbour dev/field.html: pixels changed, shipped against itself', await pixels(first, await whole('')))
  expect('neighbour dev/field.html: pixels changed', await pixels(await whole(''), await whole(fix)), 0)

  // The ratio the plan quotes: thumb against the page.
  await page.mouse.move(600, 600)
  await blank(page_('', ['value="20"']))
  see('thumb against page', await page.evaluate(() => {
    const rgb = (c) => { const x = new OffscreenCanvas(1, 1).getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3) }
    const lum = (c) => rgb(c).map((v) => v / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
    const bg = getComputedStyle(document.body).backgroundColor, ground = /, 0\)$|transparent/.test(bg) ? getComputedStyle(document.documentElement).backgroundColor : bg
    const a = lum(getComputedStyle(document.querySelector('input')).color), b = lum(ground)
    return [ground, ((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2)]
  }))
}, { colorScheme })

await probe('datalist and the example', async ({ page, blank, see, expect, engine }) => {
  const at = async (list) => {
    const got = []
    for (const f of [0.45, 0.48, 0.52, 0.55]) { // a fresh slider each time, so no press lands on a thumb already moved
      await blank(`<div style="padding:8px"><input type="range" max="1000" step="10" value="800" ${list} style="inline-size:200px"></div><datalist id="m"><option value="0"><option value="500"><option value="1000"></datalist>`)
      const b = await page.locator('input').boundingBox()
      await page.mouse.click(b.x + b.width * f, b.y + b.height / 2); got.push(await page.inputValue('input'))
    }
    return got
  }
  const without = await at(''), withList = await at('list="m"')
  see('clicks near 500, without and with a list', [without, withList])
  // Firefox is only recorded: it pulled in one run of clicks on one slider and not in others.
  if (engine !== 'firefox') expect('the list pulls the pointer', String(without) !== String(withList), engine === 'chromium')
  await page.setViewportSize({ width: 390, height: 500 })
  await blank('<p><label for="volume">Volume</label> <input type="range" id="volume" min="0" max="100" value="40"> <output for="volume">40</output></p>')
  see('plan example: tops of label, input, output', await page.evaluate(() => ['label', 'input', 'output'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top))))
  if (process.env.SHOTS) await page.screenshot({ path: join(process.env.SHOTS, `example-${page.context().browser().browserType().name()}.png`), clip: { x: 0, y: 0, width: 390, height: 100 } })
})
