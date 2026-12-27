// The progress and spinner plans of elements/waiting.md, tried by the worker who would build them.
// Run: node tried-waiting-progress-spinner.mjs                 the plan's prose snippets as an override on today's dist
//      KIT=<patched>/dist/insufferable.css node tried-...      a copy built with waiting.patch applied
//      SHOTS=<folder> for pictures. `before` is always today's dist, and is the control.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { probe } from './browser.mjs'

// Typed from the prose of elements/waiting.md, placed where it says.
const override = `<style>@layer ins.components {
  progress:not(.spinner) { &:indeterminate { &::-moz-progress-bar { background: none; } } }
  @media (prefers-reduced-motion: reduce) {
    progress:not(.spinner):indeterminate, progress.spinner { animation: none; background-position: 50% 0; }
  }
  progress.spinner { flex: none; }
  @media (forced-colors: active) {
    progress:not(.spinner) {
      forced-color-adjust: none;
      forced-color-adjust: preserve-parent-color;
      border: 1px solid;
      background-color: initial;
      color: inherit;
      &::-webkit-progress-value { background-color: currentColor; }
      &::-moz-progress-bar { background-color: currentColor; }
    }
    progress.spinner { border-block-end-style: none; }
  }
}</style>`
const built = process.env.KIT && readFileSync(process.env.KIT, 'utf8').replace(/url\((["']?)(?!["']?(data:|\/))(\.\/)?/g, 'url($1/dist/') // an inline sheet resolves its fonts from the page, not from dist/

await probe('tried: progress, spinner', async ({ page, blank, engine, see, expect, ax }) => {
  const open = async (side, html) => {
    if (side === 'after' && built) return blank(`<style>${built}</style>${html}`, { css: false })
    return blank((side === 'after' ? override : '') + html, { css: side !== 'bare' })
  }
  const hold = (at) => page.evaluate((at) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = a.effect.getComputedTiming().duration * at } }, at)
  const shot = async (selector) => (await page.locator(selector).screenshot()).toString('base64')
  const save = async (name) => { if (process.env.SHOTS) { mkdirSync(process.env.SHOTS, { recursive: true }); writeFileSync(`${process.env.SHOTS}/${engine}-${name}.png`, await page.screenshot({ clip: { x: 0, y: 0, width: 260, height: 260 } })) } }
  const bars = { busy: '<progress></progress>', p0: 0, p20: 20, p40: 40, p80: 80, p100: 100, none: '' }
  for (const [id, v] of Object.entries(bars)) if (typeof v === 'number') bars[id] = `<progress value="${v}" max="100"></progress>`
  const rest = {
    spin: '<progress class="spinner"></progress>',
    button: '<button type="button" aria-busy="true">Save the file</button>',
    disabled: '<button type="button" disabled aria-busy="true">Save the file</button>',
  }
  const all = { ...bars, ...rest }
  const sheet = Object.entries(all).map(([id, html]) => `<div id="${id}" style="inline-size:200px;min-block-size:16px;padding:4px">${html}</div>`).join('')
  const shoot = async (side, name, at = 0.5) => {
    await open(side, sheet); await hold(at); await save(`${name}-${side}`)
    const out = {}
    for (const id in all) out[id] = await shot(`#${id}`)
    return out
  }
  const alike = (s) => { const seen = []; for (const id in bars) { const g = seen.find(([f]) => s[f] === s[id]); g ? g.push(id) : seen.push([id]) } return seen.filter((g) => g.length > 1).map((g) => g.join('=')) }
  const differ = (a, b) => Object.keys(all).filter((id) => a[id] !== b[id])

  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme })
    const [was, now] = [await shoot('before', colorScheme), await shoot('after', colorScheme)]
    expect(`${colorScheme} before (reproduce): alike`, alike(was), engine === 'firefox' ? ['busy=p100'] : [])
    expect(`${colorScheme} after: alike`, alike(now), [])
    expect(`${colorScheme} control: repainted`, differ(was, now), engine === 'firefox' ? ['busy'] : [])
  }
  await page.emulateMedia({ colorScheme: 'light' })

  // Forced colours. WebKit is asked too, and says whether it takes the emulation.
  await page.emulateMedia({ forcedColors: 'active' })
  await open('before', '')
  const takes = await page.evaluate(() => matchMedia('(forced-colors: active)').matches)
  see('takes forced colours', takes)
  if (takes && engine !== 'webkit') {
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ forcedColors: 'active', colorScheme })
      const [bare, was, now] = [await shoot('bare', `forced-${colorScheme}`), await shoot('before', `forced-${colorScheme}`), await shoot('after', `forced-${colorScheme}`)]
      see(`forced ${colorScheme}, no kit: alike`, alike(bare))
      expect(`forced ${colorScheme} before (reproduce): alike`, alike(was), engine === 'chromium' ? ['busy=p0=p20=p40=p80=p100=none'] : ['busy=p100'])
      expect(`forced ${colorScheme} after: alike`, alike(now), [])
      expect(`forced ${colorScheme} neighbour: busy buttons repainted`, differ(was, now).filter((id) => /button|disabled/.test(id)), [])
      // Forced colours and less motion at once: the still light.
      await page.emulateMedia({ forcedColors: 'active', colorScheme, reducedMotion: 'reduce' })
      expect(`forced ${colorScheme} + less motion after: alike`, alike(await shoot('after', `forced-still-${colorScheme}`)), [])
      await page.emulateMedia({ reducedMotion: 'no-preference' })
    }
    // The ring: does half a turn change the picture?
    const turns = async (side) => { await open(side, '<div id="box" style="padding:8px;inline-size:40px"><progress class="spinner"></progress></div>'); await hold(0); const a = await shot('#box'); await hold(0.5); return page.evaluate(async (two) => { const [x, y] = await Promise.all(two.map(async (b64) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob()); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data })); return x.some((v, n) => Math.abs(v - y[n]) > 64) }, [a, await shot('#box')]) } // exact bytes would count antialiasing as a turn
    expect('forced ring turns visibly, before (reproduce)', await turns('before'), false)
    expect('forced ring turns visibly, after', await turns('after'), true)
  }
  await page.emulateMedia({ forcedColors: 'none', colorScheme: 'light' })

  // Motion. The bar, a ring, a ring with a value by mistake, the busy button.
  const moving = '<progress></progress><progress class="spinner"></progress><progress class="spinner" value="40"></progress><button aria-busy="true">Save</button>'
  const running = async (side) => { await open(side, moving); return page.evaluate(() => document.getAnimations().map((a) => `${a.animationName} ${a.effect.target.className || a.effect.target.localName}`).sort()) }
  const every = ['ins-spin button', 'ins-spin spinner', 'ins-spin spinner', 'ins-sweep progress']
  expect('control, ordinary motion after: all move', await running('after'), every)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect('less motion before (reproduce)', await running('before'), ['ins-spin spinner', 'ins-sweep progress'])
  expect('less motion after', await running('after'), [])
  expect('less motion after: alike', alike(await shoot('after', 'still')), [])
  await page.emulateMedia({ reducedMotion: 'no-preference' })

  // A bar whose value comes and goes on the same element.
  await open('after', '<div id="a" style="inline-size:200px;padding:4px"><progress></progress></div>')
  const set = (v) => page.evaluate((v) => { const p = document.querySelector('progress'); v === null ? p.removeAttribute('value') : p.setAttribute('value', v) }, v)
  await hold(0.5); const fresh = await shot('#a')
  await set(1); const full = await shot('#a'); await set(null); await hold(0.5)
  expect('value set then removed: busy again, not full', [await shot('#a') === fresh, full !== fresh], [true, true])

  // The ring in a tight row.
  const rows = { words: 'Reading the pantry, the cellar and the shelf above the door', word: 'Reading-the-pantry-the-cellar-and-the-shelf-above-the-door' }
  for (const [name, text] of Object.entries(rows)) {
    const size = async (side) => { await open(side, `<p style="display:flex;gap:8px;inline-size:160px"><progress class="spinner" style="animation:none" aria-hidden="true"></progress> ${text}</p>`); return page.evaluate(() => { const r = document.querySelector('.spinner'); return [r.offsetWidth, r.offsetHeight] }) }
    see(`tight row (${name}) before`, await size('before'))
    expect(`tight row (${name}) after`, await size('after'), [16, 16])
  }

  // Names.
  const names = {
    'bar, loose words (in use)': '<p><progress value="3" max="12"></progress> 3 of 12 tested</p>',
    'bar, label round it (plan)': '<label>Upload, 40% <progress value="40" max="100"></progress></label>',
    'bar, aria-labelledby (plan)': '<p><progress value="3" max="12" aria-labelledby="w"></progress> <span id="w">3 of 12 tested</span></p>',
    'ring, loose words': '<p><progress class="spinner"></progress> Reading the pantry</p>',
    'ring, aria-label and words (in use)': '<p><progress class="spinner" aria-label="Reading the pantry"></progress> Reading the pantry</p>',
    'ring hidden (plan)': '<p><progress class="spinner" aria-hidden="true"></progress> Reading the pantry</p>',
    'ring hidden in status (plan)': '<p role="status"><progress class="spinner" aria-hidden="true"></progress> Reading the pantry</p>',
  }
  for (const [what, html] of Object.entries(names)) { await open('after', html); see(what, await ax('body')) }
}, { deviceScaleFactor: 2 })
