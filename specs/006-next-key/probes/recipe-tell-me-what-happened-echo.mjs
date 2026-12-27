// Two ways to echo a save: A, the kit's toast; B, a line of role="status" beside the button pressed.
import { probe } from './browser.mjs'

const SHORT = 'Quince paste saved.'
const GERMAN = 'Das Rezept für Quittenbrot wurde gespeichert. Die Änderungen an den Zutaten und an der Zubereitungszeit sind jetzt in deinem Notizbuch zu finden und auch auf den anderen Geräten bereits sichtbar.'

// The whole of each candidate's script, as an author would write it (`say` and `life` are the probe's knobs).
const SCRIPT = {
  A: `const region = document.querySelector('.toasts')
form.addEventListener('submit', (event) => {
  event.preventDefault()
  const toast = document.createElement('div')
  toast.className = 'toast'
  const words = document.createElement('p')
  words.textContent = say
  toast.append(words)
  region.append(toast)
  setTimeout(() => toast.remove(), life)
})`,
  B: `form.addEventListener('submit', (event) => {
  event.preventDefault()
  event.submitter.nextElementSibling.textContent = say
})
form.addEventListener('input', () => {
  for (const line of document.querySelectorAll('.act p')) line.textContent = ''
})`,
}

const field = (name, tag = 'input') => `<p><label>${name} ${tag === 'input' ? '<input>' : '<textarea rows="14"></textarea>'}</label></p>`
const act = (id, kind, form) => `<div class="act"><button id="${id}"${form}>Save the recipe</button>${kind === 'B' ? '<p role="status"></p>' : ''}</div>`
const prose = '<p>Quince keeps for weeks in a cool place. Cook it slowly, stir often, and let it set overnight before cutting.</p>'.repeat(14)

const markup = (kind, { layout = 'beside', room = false, wide = false } = {}) => `<style>
  main { max-inline-size: ${wide ? 'none' : 'var(--ins-size-measure-4)'}; margin-inline: auto; padding-inline: var(--ins-space-3) }
  label > input, label > textarea { display: block; box-sizing: border-box; inline-size: 100% }
  .act { ${layout === 'beside' ? 'display: flex; flex-wrap: wrap; align-items: center; gap: var(--ins-space-2)' : ''} }
  .act p { margin: 0; ${room ? 'min-block-size: 1lh' : ''} }
</style>
<main><h1>Quince paste</h1>
  ${act('top', kind, ' form="recipe"')}
  <form id="recipe">${field('Name')}${field('Season')}${field('Ingredients', 'textarea')}${field('Servings')}${field('Method', 'textarea')}${field('Source')}${field('Notes')}
  ${act('end', kind, '')}</form>
  <div id="after">${prose}</div>
</main>
${kind === 'A' ? '<div class="toasts" role="status"></div>' : ''}
<script>
  var say = ${JSON.stringify(SHORT)}, life = 1e9
  const form = document.querySelector('#recipe')
  ${SCRIPT[kind]}
</script>`

const SIZES = [[1440, 900], [390, 700], [320, 256]]
const round = Math.round

// Geometry of the newest message against the pressed button and the window.
const measure = (page, button) => page.evaluate((id) => {
  const b = document.getElementById(id).getBoundingClientRect()
  const m = (document.querySelector('.toast:last-child') ?? document.getElementById(id).nextElementSibling)
  const r = m.getBoundingClientRect()
  const w = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0)), h = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0))
  const area = r.width * r.height
  const gap = Math.hypot(Math.max(0, r.left - b.right, b.left - r.right), Math.max(0, r.top - b.bottom, b.top - r.bottom))
  const over = Math.max(0, Math.min(r.right, b.right) - Math.max(r.left, b.left)) * Math.max(0, Math.min(r.bottom, b.bottom) - Math.max(r.top, b.top))
  return { inView: area ? Math.round(100 * w * h / area) : 'empty', gap: Math.round(gap), coversButton: m.matches('.toast') ? Math.round(100 * over / (b.width * b.height)) : 0, buttonInView: b.bottom > 0 && b.top < innerHeight }
}, button)

const settle = (page) => page.waitForTimeout(400)
const pressAt = async (page, id) => { const b = await page.locator('#' + id).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await settle(page) }

await probe('echo: where the message is at the press', async ({ page, blank, see, expect }) => {
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height })
    for (const kind of ['A', 'B']) {
      for (const [name, id, block] of [['top button, page top', 'top', null], ['end button at bottom of window', 'end', 'end'], ['end button at top of window', 'end', 'start']]) {
        await blank(markup(kind))
        if (block) await page.$eval('#' + id, (el, block) => el.scrollIntoView({ block }), block)
        await pressAt(page, id)
        see(`${width}x${height} ${kind} ${name}`, await measure(page, id))
      }
      // Enter in a middle field: neither button is in view. The default button is the first in the document, the top one.
      await blank(markup(kind))
      await page.$eval('main p:nth-of-type(1) input', () => {})
      await page.getByLabel('Servings').evaluate((el) => { el.scrollIntoView({ block: 'center' }); el.focus({ preventScroll: true }) })
      await page.keyboard.press('Enter')
      await settle(page)
      const got = await measure(page, 'top')
      see(`${width}x${height} ${kind} Enter in Servings`, got)
      expect(`${width}x${height} ${kind} both buttons out of view`, await page.$$eval('button', (all) => all.every((b) => { const r = b.getBoundingClientRect(); return r.bottom <= 0 || r.top >= innerHeight })), true)
      expect(`${width}x${height} ${kind} message seen after Enter`, got.inView > 0, kind === 'A')
    }
  }
})

await probe('echo: what covers the focused control', async ({ page, engine, blank, see, expect }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const walk = async (backwards) => {
    const stops = []
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press(backwards ? 'Shift+' + tab : tab)
      const stop = await page.evaluate(() => {
        const el = document.activeElement
        const e = el.getBoundingClientRect()
        const covered = [...document.querySelectorAll('.toast')].reduce((sum, t) => { const r = t.getBoundingClientRect(); return sum + Math.max(0, Math.min(r.right, e.right) - Math.max(r.left, e.left)) * Math.max(0, Math.min(r.bottom, e.bottom) - Math.max(r.top, e.top)) }, 0)
        return { at: el.id || el.closest('label')?.textContent.trim() || el.tagName, covered: Math.round(100 * covered / (e.width * e.height)) }
      })
      stops.push(stop)
      if (stop.at === (backwards ? 'top' : 'end')) break
    }
    return stops
  }
  const run = async (label, { toasts = 1, wide = false, onPurpose = false, words = SHORT } = {}) => {
    await blank(markup('A', { wide }))
    await page.evaluate((s) => { say = s }, words)
    for (let i = 0; i < toasts; i++) await page.$eval('#recipe', (f) => f.requestSubmit(document.getElementById('top')))
    if (onPurpose) await page.evaluate(() => addEventListener('focusin', (event) => {
      const r = event.target.getBoundingClientRect(), region = document.querySelector('.toasts')
      Object.assign(region.style, { inset: 'auto', left: r.left + 'px', top: r.top + 'px', inlineSize: r.width + 'px', maxInlineSize: 'none' })
      region.firstElementChild.style.blockSize = r.height + 'px'
    }))
    await settle(page)
    await page.focus('#top')
    const forward = await walk(false)
    const back = await walk(true)
    const hit = (stops) => stops.filter((s) => s.covered > 0).map((s) => `${s.at} ${s.covered}%`)
    see(`${label}: forward stops ${forward.length}, covered`, hit(forward))
    see(`${label}: back, covered`, hit(back))
    return [...forward, ...back]
  }
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height })
    await run(`${width}x${height} one toast`)
    await run(`${width}x${height} three toasts`, { toasts: 3 })
    const german = await run(`${width}x${height} one German toast`, { words: GERMAN })
    if (width === 320) expect('one German toast wholly hides a focused control', german.some((s) => s.covered >= 99), true)
    if (width === 1440) await run('1440x900 one toast, form the full width', { wide: true })
    if (width === 1440) await run('1440x900 three toasts, form the full width', { wide: true, toasts: 3 })
    expect(`${width}x${height} control, no toast: stops covered`, (await run(`${width}x${height} no toast`, { toasts: 0 })).filter((s) => s.covered).length, 0)
    expect(`${width}x${height} control, toast put over the focus: seen as wholly covering`, (await run(`${width}x${height} on purpose`, { onPurpose: true })).some((s) => s.covered >= 99), true)
  }
})

await probe('echo: does the line move things', async ({ page, blank, see, expect }) => {
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height })
    for (const layout of ['beside', 'below']) for (const room of [false, true]) for (const [words, say] of [['short', SHORT], ['German', GERMAN]]) {
      await blank(markup('B', { layout, room }))
      await page.evaluate((s) => { say = s }, say)
      await page.$eval('#end', (el) => el.scrollIntoView({ block: 'end' }))
      const tops = () => page.evaluate(() => ['end', 'after'].map((id) => document.getElementById(id).getBoundingClientRect().top + scrollY))
      const before = await tops()
      await pressAt(page, 'end')
      const after = await tops()
      const moved = after.map((v, i) => round(v - before[i]))
      see(`${width}x${height} ${layout} room=${room} ${words}: moved [button, what follows], line in view`, [moved, (await measure(page, 'end')).inView])
      if (layout === 'below' && !room && words === 'short') expect('control: with no room kept what follows moves', moved[1] > 0, true)
    }
  }
})

await probe('echo: the short line at twice the text size', async ({ page, blank, see }) => {
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height })
    await blank(markup('B'))
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
    await page.$eval('#end', (el) => el.scrollIntoView({ block: 'end' }))
    await pressAt(page, 'end')
    see(`${width}x${height} beside, short, end button at bottom: line in view`, (await measure(page, 'end')).inView)
  }
})

await probe('echo: many saves, and the same words twice', async ({ page, blank, see, expect }) => {
  const press = (n) => page.evaluate((n) => { for (let i = 0; i < n; i++) document.getElementById('recipe').requestSubmit(document.getElementById('top')) }, n)
  const shot = async () => { await page.evaluate(() => document.activeElement.blur()); await page.mouse.move(0, 0); await settle(page); return page.screenshot() }
  const pile = () => page.$$eval('.toast', (all) => {
    let area = 0, gone = 0, cut = 0
    for (const t of all) { const r = t.getBoundingClientRect(); area += Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) * r.width; if (r.bottom <= 0) gone++; else if (r.top < 0) cut++ }
    return { toasts: all.length, percentOfWindow: Math.round(100 * area / (innerWidth * innerHeight)), aboveTheTop: gone, cutByTheTop: cut, topEdge: Math.round(all[0].getBoundingClientRect().top) }
  })
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height })
    for (const kind of ['A', 'B']) {
      const at = `${width}x${height} ${kind}`
      await blank(markup(kind))
      await press(1)
      const once = await shot()
      await press(1)
      const twice = await shot()
      see(`${at} second same save changes the pixels`, !once.equals(twice))
      if (kind === 'A') see(`${at} two`, await pile())
      await press(10)
      if (kind === 'A') see(`${at} twelve`, await pile())
      else see(`${at} twelve, the line`, await page.$eval('#top + p', (p) => p.textContent))
      const twelve = await shot()
      await press(1)
      see(`${at} thirteenth save changes the pixels`, !twelve.equals(await shot()))
      await page.evaluate(() => { say = 'Saved again, at 10:42.' })
      await press(1)
      expect(`${at} control: other words change the pixels`, !twelve.equals(await shot()), true)
    }
  }
  await blank(markup('B'))
  const records = await page.$eval('#top + p', (line) => {
    const count = (write) => { const seen = new MutationObserver(() => {}); seen.observe(line, { childList: true, characterData: true, subtree: true }); write(); const r = seen.takeRecords(); seen.disconnect(); return r.map((m) => m.type) }
    line.textContent = 'Quince paste saved.'
    return {
      textContent: count(() => { line.textContent = 'Quince paste saved.' }),
      data: count(() => { line.firstChild.data = 'Quince paste saved.' }),
      guarded: count(() => { if (line.textContent !== 'Quince paste saved.') line.textContent = 'x' }),
    }
  })
  see('records when the same words are written again', records)
  expect('control: guarded write leaves no record', records.guarded.length, 0)
  expect('textContent writes leave a record', records.textContent.length > 0, true)
})

await probe('echo: a long German sentence', async ({ page, blank, see, expect }) => {
  see('the sentence', { words: GERMAN.split(/\s+/).length, characters: GERMAN.length })
  for (const [width, height] of SIZES) for (const text of ['100%', '200%']) {
    await page.setViewportSize({ width, height })
    for (const kind of ['A', 'B']) {
      await blank(markup(kind))
      await page.evaluate(([s, t]) => { say = s; document.documentElement.style.fontSize = t }, [GERMAN, text])
      await page.$eval('#end', (el) => el.scrollIntoView({ block: 'center' }))
      await pressAt(page, 'end')
      see(`${width}x${height} text ${text} ${kind}`, await page.evaluate(() => {
        const m = document.querySelector('.toast') ?? document.querySelector('#end + p')
        const r = m.getBoundingClientRect()
        return { fontPx: parseFloat(getComputedStyle(m).fontSize), height: Math.round(r.height), window: innerHeight, top: Math.round(r.top), bottom: Math.round(r.bottom), clippedInside: m.scrollHeight > m.clientHeight + 1, sideways: r.right > innerWidth + 1 || r.left < -1 }
      }))
      if (kind === 'A' && width === 320 && text === '200%') {
        const top = () => page.$eval('.toast', (t) => t.getBoundingClientRect().top)
        const before = await top()
        await page.mouse.wheel(0, -2000)
        await settle(page)
        expect('scrolling does not bring the toast head into reach', await top(), before)
      }
    }
  }
})

await probe('echo: six real seconds, and a reload', async ({ page, blank, see, expect }) => {
  for (const kind of ['A', 'B']) {
    await blank(markup(kind) + '<p id="server">Written by the server: saved at 10:42.</p>')
    await page.evaluate(() => { life = 6000 })
    await pressAt(page, 'top')
    const text = () => page.evaluate(() => (document.querySelector('.toast') ?? document.querySelector('#top + p'))?.textContent ?? '')
    if (kind === 'A') await page.locator('.toast').hover()
    await page.waitForTimeout(6000)
    expect(`${kind} after six seconds${kind === 'A' ? ', pointer on it' : ''}`, await text(), kind === 'A' ? '' : SHORT)
    await page.reload()
    expect(`${kind} after reload`, await text(), '')
    expect('control: what is in the document from the server stays', await page.locator('#server').count(), 1)
  }
  see('lines of script', Object.fromEntries(Object.entries(SCRIPT).map(([k, v]) => [k, v.split('\n').length])))
})

await probe('echo: forced colours and reduced motion', async ({ page, engine, blank, see, expect }) => {
  await page.setViewportSize({ width: 390, height: 700 })
  for (const [name, media] of [['plain', {}], ['dark', { colorScheme: 'dark' }], ['forced', { forcedColors: 'active' }], ['forced dark', { forcedColors: 'active', colorScheme: 'dark' }], ['reduced motion', { reducedMotion: 'reduce' }]]) {
    if (engine === 'webkit' && media.forcedColors) continue
    await page.emulateMedia({ forcedColors: 'none', colorScheme: 'light', reducedMotion: 'no-preference', ...media })
    await blank(markup('A'))
    await pressAt(page, 'top')
    await page.$eval('#recipe', (f) => scrollTo(0, 300))
    await settle(page)
    const got = await page.$eval('.toast', (t) => { const s = getComputedStyle(t); return { forced: matchMedia('(forced-colors: active)').matches, border: `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}`, start: `${s.borderLeftWidth} ${s.borderLeftColor}`, background: s.backgroundColor, page: getComputedStyle(document.body).backgroundColor, shadow: s.boxShadow === 'none' ? 'none' : 'some', transition: s.transitionDuration } })
    see(name, got)
    if (media.forcedColors) expect(`${name} is really forced`, got.forced, true)
    expect(`${name}: transition stands still`, /^0s(, 0s)*$/.test(got.transition), name === 'reduced motion')
    await page.screenshot({ path: `${process.env.SHOTS ?? '/tmp'}/${engine}-${name.replace(' ', '-')}.png` })
    if (name.startsWith('forced')) {
      // control: take the border away and the pixels round the toast must differ
      const box = await page.locator('.toast').boundingBox()
      const clip = { x: box.x - 2, y: box.y - 2, width: box.width + 4, height: box.height + 4 }
      const bordered = await page.screenshot({ clip })
      await page.$eval('.toast', (t) => { t.style.border = 'none' })
      expect(`${name} control: identical with its border taken away`, bordered.equals(await page.screenshot({ clip })), false)
      await page.screenshot({ path: `${process.env.SHOTS ?? '/tmp'}/${engine}-${name.replace(' ', '-')}-noborder.png` })
    }
  }
})
