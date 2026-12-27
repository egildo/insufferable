// The proposals of elements/waiting.md, taken from the sketches themselves: `before` is the kit, `after` the kit and the proposal.
// Run: node element-waiting-lead.mjs   Pictures too: SHOTS=<folder>
// Once built: KIT=../../../dist/insufferable.css node element-waiting-lead.mjs takes that sheet in place of the kit and the proposal, and leaves the `before` out.
// PART=meter keeps only the lines that name the meter, PART=progress only those that do not: for a sheet with one of the two built.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const proposed = ['progress', 'spinner', 'meter'].map((name) => readFileSync(new URL(`../sketches/${name}.html`, import.meta.url), 'utf8').match(/<style id="proposed">[\s\S]*?<\/style>/)[0]).join('\n')
const kit = process.env.KIT && `<style>${readFileSync(process.env.KIT, 'utf8')}</style>`
const bars = {
  busy: '<progress></progress>',
  ...Object.fromEntries([0, 20, 40, 80, 100].map((n) => [`p${n}`, `<progress value="${n}" max="100"></progress>`])),
  ...Object.fromEntries([0, 24, 72, 93].map((n) => [`m${n}`, `<meter min="0" max="100" low="60" high="85" optimum="0" value="${n}"></meter>`])),
  none: '',
}
const sheet = (side) => `<div class="${side}">${Object.entries(bars).map(([id, html]) => `<div id="${id}" style="inline-size:200px;block-size:16px;padding:4px">${html}</div>`).join('')}</div>`

await probe('waiting', async ({ page, blank, engine, see, expect: judge }) => {
  const open = (html) => kit ? blank(kit + html, { css: false }) : blank(proposed + html)
  const expect = (what, got, want) => { 
    if (kit && /before|repaints/.test(what)) return
    if (process.env.PART && (process.env.PART === 'meter') !== /meter/.test(what)) return
    judge(what, got, want)
  }
  const pixels = async (png) => page.evaluate(async (b64) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob())
    const c = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')
    c.drawImage(bitmap, 0, 0)
    return Array.from(c.getImageData(0, 0, bitmap.width, bitmap.height).data)
  }, png.toString('base64'))
  // Every box, with any animation held halfway.
  const shoot = async (side, name) => {
    await open(sheet(side))
    await page.evaluate(() => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = a.effect.getComputedTiming().duration / 2 } })
    if (process.env.SHOTS) { mkdirSync(process.env.SHOTS, { recursive: true }); writeFileSync(`${process.env.SHOTS}/${engine}-${name}-${side}.png`, await page.screenshot({ clip: { x: 0, y: 0, width: 240, height: 290 } })) }
    const out = {}
    for (const id of Object.keys(bars)) out[id] = await pixels(await page.locator(`#${id}`).screenshot())
    return out
  }
  // The groups of boxes that are one picture.
  const alike = (s, ids) => { const seen = []; for (const id of ids) { const at = seen.find(([first]) => s[first].join() === s[id].join()); if (at) at.push(id); else seen.push([id]) } return seen.filter((g) => g.length > 1).map((g) => g.join('=')) }
  const progress = ['busy', 'p0', 'p20', 'p40', 'p80', 'p100', 'none'], meters = ['m0', 'm24', 'm72', 'm93', 'none']
  const same = (a, b) => Object.keys(bars).filter((id) => a[id].join() !== b[id].join())

  for (const colorScheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme })
    const [was, now] = [await shoot('before', colorScheme), await shoot('after', colorScheme)]
    expect(`${colorScheme}, before: one picture`, alike(was, progress), engine === 'firefox' ? ['busy=p100'] : [])
    expect(`${colorScheme}, after: one picture`, alike(now, progress), [])
    expect(`${colorScheme}: what the proposal repaints`, same(was, now), engine === 'firefox' ? ['busy', 'm0', 'm24', 'm72', 'm93'] : [])
    // The meter's value and its track, against swatches of the tokens photographed the same way.
    const inks = async (side) => {
      await open(sheet(side) + ['ok', 'warn', 'danger', 'line'].map((n) => `<div id="${n}" style="inline-size:16px;block-size:16px;background:var(--ins-color-${n})"></div>`).join(''))
      const at = async (selector, share) => { const png = await page.locator(selector).screenshot(), { width } = await page.locator(selector).boundingBox(), p = await pixels(png), w = Math.round(width) * 2, h = p.length / 4 / w; return p.slice(4 * (w * (h >> 1) + Math.round(w * share)), 4 * (w * (h >> 1) + Math.round(w * share)) + 3).join() }
      const token = {}
      for (const n of ['ok', 'warn', 'danger', 'line']) token[await at(`#${n}`, 0.5)] = n
      return Promise.all([['#m24 meter', 0.1], ['#m72 meter', 0.1], ['#m93 meter', 0.1], ['#m24 meter', 0.9]].map(async ([s, x]) => token[await at(s, x)] ?? 'another'))
    }
    expect(`${colorScheme}, before: the meter's three parts and its track`, await inks('before'), engine === 'firefox' ? ['another', 'another', 'another', 'another'] : ['ok', 'warn', 'danger', 'line'])
    expect(`${colorScheme}, after: the meter's three parts and its track`, await inks('after'), ['ok', 'warn', 'danger', 'line'])
  }
  await page.emulateMedia({ colorScheme: 'light' })

  if (engine !== 'webkit') {
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ forcedColors: 'active', colorScheme })
      const [was, now] = [await shoot('before', `forced-${colorScheme}`), await shoot('after', `forced-${colorScheme}`)]
      expect(`forced ${colorScheme}, before: one picture`, [alike(was, progress), alike(was, meters)], engine === 'chromium' ? [['busy=p0=p20=p40=p80=p100=none'], ['m0=none']] : [['busy=p100'], []])
      expect(`forced ${colorScheme}, after: one picture`, alike(now, progress), [])
      expect(`forced ${colorScheme}, after: one picture, the meter`, alike(now, meters), [])
    }
    // Whose colour: the page's text is red here, and forced colours should leave none of it.
    await page.emulateMedia({ forcedColors: 'active', colorScheme: 'light' })
    const red = async (more, which) => {
      await open(`<style>body { color: #ff0000 } ${more}</style><div class="after" id="all" style="inline-size:200px">${which}</div>`)
      const p = await pixels(await page.locator('#all').screenshot())
      return p.some((v, i) => i % 4 === 0 && v - p[i + 1] > 60)
    }
    for (const [name, which] of [['the bar', bars.busy + bars.p40], ['the meter', bars.m72]]) {
      expect(`forced, after: any of the page's own red, ${name}`, await red('', which), false)
      expect(`forced, after, with \`none\` alone: any red, ${name}`, await red('progress, meter { forced-color-adjust: none !important }', which), engine === 'chromium')
    }
    await page.emulateMedia({ forcedColors: 'none', colorScheme: 'light' })
  }

  const names = (side, html) => open(`<div class="${side}">${html}</div>`).then(() => page.evaluate(() => document.getAnimations().map((a) => `${a.animationName} on ${a.effect.target.className || a.effect.target.localName}`).sort()))
  const moving = '<progress></progress><progress class="spinner"></progress><progress class="spinner" value="40"></progress><button aria-busy="true">Save</button>'
  const all = ['ins-spin on button', 'ins-spin on spinner', 'ins-spin on spinner', 'ins-sweep on progress']
  expect('ordinary motion, after', await names('after', moving), all)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect('less motion, before', await names('before', moving), ['ins-spin on spinner', 'ins-sweep on progress'])
  expect('less motion, after', await names('after', moving), [])
  const still = await shoot('after', 'still')
  expect('less motion, after: one picture', alike(still, progress), [])
  await page.emulateMedia({ reducedMotion: 'no-preference' })

  // The ring in a tight row, at rest: how wide it is.
  const row = '<p style="display:flex;gap:8px;inline-size:160px"><progress class="spinner" style="animation:none"></progress> Reading the pantry, the cellar and the shelf above the door</p>'
  const width = async (side) => { await open(`<div class="${side}">${row}</div>`); return page.evaluate(() => document.querySelector('.spinner').offsetWidth) }
  expect('tight row, before: the ring keeps 16', await width('before') === 16, engine === 'firefox')
  expect('tight row, after', await width('after'), 16)

  // The ring in forced colours: is the picture at a quarter turn the picture at rest?
  if (engine !== 'webkit') {
    await page.emulateMedia({ forcedColors: 'active' })
    const turn = async (side) => {
      await open(`<div class="${side}" style="padding:20px"><progress class="spinner"></progress></div>`)
      const at = async (share) => { await page.evaluate((share) => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = a.effect.getComputedTiming().duration * share } }, share); return pixels(await page.screenshot({ clip: { x: 0, y: 0, width: 80, height: 80 } })) }
      const [a, b] = [await at(0), await at(0.5)]
      if (process.env.SHOTS) writeFileSync(`${process.env.SHOTS}/${engine}-ring-${side}.png`, await page.screenshot({ clip: { x: 0, y: 0, width: 80, height: 80 } }))
      let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 64) n++
      return n
    }
    expect('forced: a half turn changes the ring, before', await turn('before') > 0, false)
    expect('forced: a half turn changes the ring, after', await turn('after') > 0, true)
    await page.emulateMedia({ forcedColors: 'none' })
  }

  // A reading that ends: how far what follows the card moves. The sentence stands above, in a line that stays.
  const bar = (style = '') => `<div class="skeleton" aria-hidden="true" style="${style}"></div>`
  const wait = `${bar('font:var(--ins-heading-h3-font);inline-size:50%')}${bar()}${bar('inline-size:70%')}`
  const moved = async (line, end) => {
    await open(`<div style="inline-size:600px">${line ? '<p id="say" role="status">Reading Paola’s card…</p>' : ''}<article class="card" id="card" aria-busy="true">${wait}</article><p id="next">What follows.</p></div>`)
    return page.evaluate(async (end) => {
      await document.fonts.ready
      const y = () => document.getElementById('next').getBoundingClientRect().top, was = y()
      document.getElementById('card').innerHTML = '<h3>Paola Esempio</h3><p>Keeps the notebook.</p><p>Last edited today.</p>'
      const say = document.getElementById('say'); if (say) say.textContent = end
      return Math.round(y() - was)
    }, end)
  }
  expect('skeletons, no sentence: what follows moves', await moved(false), 0)
  expect('skeletons, the sentence replaced by another in its line', await moved(true, 'Paola’s card, as of now.'), 0)
  see('skeletons, the sentence emptied', await moved(true, ''))
}, { deviceScaleFactor: 2 })
