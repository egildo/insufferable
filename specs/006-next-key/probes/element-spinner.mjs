// The spinner: where its name comes from, what is left without motion or colour, its shape in a tight row, the examples, a value by mistake.
// Run: node element-spinner.mjs   Pictures too: SHOTS=<folder>
import { probe } from './browser.mjs'

const W = 'Reading the pantry'
const ring = (attrs = '') => `<progress class="spinner" ${attrs}></progress>`
const markups = {
  'a loose words': `<p>${ring()} ${W}</p>`,
  'b aria-label and words': `<p>${ring(`aria-label="${W}"`)} ${W}</p>`,
  'c inside label': `<label>${ring()} ${W}</label>`,
  'd aria-labelledby': `<p>${ring('aria-labelledby="w"')} <span id="w">${W}</span></p>`,
  'e ring hidden, status': `${ring('aria-hidden="true"')} <p role="status">${W}</p>`,
}
const shots = process.env.SHOTS

await probe('spinner', async ({ page, base, engine, see, expect, ax, blank }) => {
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  const tree = async () => (await cdp.send('Accessibility.getFullAXTree')).nodes.filter((n) => !n.ignored && n.role?.value !== 'InlineTextBox')
  // Clipped from the page: a locator's screenshot waits for the element to stop moving. The centre does not move when it turns.
  const picture = async (name, at = '.spinner') => {
    const clip = await page.$eval(at, (e) => { const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2 - 8, y: r.y + r.height / 2 - 8, width: 16, height: 16 } })
    const png = await page.screenshot({ clip })
    if (shots && name) (await import('node:fs')).writeFileSync(`${shots}/${engine}-${name}.png`, png)
    return png
  }
  const twice = async () => { const a = await picture(); await page.waitForTimeout(700); return a.equals(await picture()) ? 'identical' : 'differ' }
  // Colour at twelve, three, six and nine o'clock, in the middle of the 2px border.
  const clock = async (name) => {
    const data = (await picture(name)).toString('base64')
    return page.evaluate(async (data) => {
      const img = new Image(); img.src = `data:image/png;base64,${data}`; await img.decode()
      const c = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d')
      c.drawImage(img, 0, 0)
      const k = img.width / 16
      return Object.fromEntries([['12', 8, 1], ['3', 15, 8], ['6', 8, 15], ['9', 1, 8], ['centre', 8, 8]].map(([n, x, y]) => [n, [...c.getImageData(Math.floor(x * k), Math.floor(y * k), 1, 1).data.slice(0, 3)].join(',')]))
    }, data)
  }
  const shape = (p) => p['12'] === p.centre && p['6'] === p.centre ? 'nothing' : new Set([p['12'], p['3'], p['6'], p['9']]).size === 1 ? 'even circle' : 'arc'

  see('--- 1 name', '')
  for (const [what, html] of Object.entries(markups)) {
    await blank(html)
    const snap = await ax('body')
    const bar = snap.split('\n').find((l) => l.includes('progressbar'))?.trim() ?? 'no progressbar'
    see(`${what} · Playwright's reading`, { bar, words: snap.split(W).length - 1 })
    if (cdp) {
      const nodes = await tree()
      const name = nodes.find((n) => n.role.value === 'progressbar')
      see(`${what} · Chromium's tree`, { progressbar: name ? name.name?.value ?? '' : 'absent', words: nodes.filter((n) => n.name?.value?.includes(W)).map((n) => n.role.value) })
      const want = { 'a loose words': '', 'b aria-label and words': W, 'c inside label': W, 'd aria-labelledby': W, 'e ring hidden, status': 'absent' }[what]
      expect(`${what}: name today`, name ? (name.name?.value ?? '').trim() : 'absent', want)
    }
  }

  see('--- 2 the only cue', '')
  await blank(`<p>${ring('aria-label="x"')}</p>`)
  expect('ordinary motion, two pictures 700ms apart', await twice(), 'differ')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect('less motion, two pictures 700ms apart', await twice(), 'identical')
  const ordinary = await clock('ordinary')
  see('ordinary colours', ordinary)
  expect('ordinary colours', shape(ordinary), 'arc')
  if (engine !== 'webkit') {
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active', colorScheme })
      const forced = await clock(`forced-${colorScheme}`)
      see(`forced ${colorScheme}`, { ...forced, border: await page.$eval('.spinner', (e) => { const s = getComputedStyle(e); return [s.borderTopColor, s.borderBottomColor] }) })
      expect(`forced ${colorScheme}: today`, shape(forced), 'even circle')
    }
    for (const [label, css] of [['one side without style, forced only', '@media (forced-colors: active) { progress.spinner { border-block-end-style: none } }'], ['two sides without style, forced only', '@media (forced-colors: active) { progress.spinner { border-block-end-style: none; border-inline-end-style: none } }'], ['one side width 0, forced only', '@media (forced-colors: active) { progress.spinner { border-inline-end-width: 0 } }']]) {
      await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active', colorScheme: 'light' })
      const style = await page.addStyleTag({ content: css })
      const forced = await clock(`cure-${label.replaceAll(' ', '-')}`)
      see(`cure, ${label}`, { shape: shape(forced), ...forced, size: await page.$eval('.spinner', (e) => [e.offsetWidth, e.offsetHeight]) })
      expect(`cure, ${label}: shape`, shape(forced), 'arc')
      await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'none', colorScheme: 'light' })
      const { centre: _, ...back } = await clock(), { centre: __, ...was } = ordinary // the page behind is repainted after the emulation
      expect(`cure, ${label}: ordinary drawing unchanged`, back, was)
      await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' })
      expect(`cure, ${label}: turns in forced colours`, await twice(), 'differ')
      await style.evaluate((e) => e.remove())
    }
    // The same cure with no media query: what it costs the ordinary drawing.
    await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'none' })
    await page.addStyleTag({ content: 'progress.spinner { border-block-end-style: none }' })
    const always = await clock('cure-always-ordinary')
    see('cure written for every mode, ordinary drawing', always)
    expect('cure for every mode: the track at six o’clock is gone', always['6'] === always.centre, true)
  }
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'none', colorScheme: 'light' })

  see('--- 3 shape', '')
  const long = 'Reading the pantry, the cellar and every shelf that was ever written down'
  const word = 'Vorratskammerbestandsverzeichnisabgleich'
  for (const dir of ['ltr', 'rtl']) {
    await blank(`<div dir="${dir}">
      <div style="display:flex;inline-size:160px">${ring('id="flex"')} ${long}</div>
      <div style="display:flex;inline-size:160px">${ring('id="flexword"')} <span>${word}</span></div>
      <div style="display:flex;inline-size:160px">${ring('id="flexnowrap"')} <span style="white-space:nowrap">${long}</span></div>
      <div style="display:grid;grid-template-columns:auto 1fr;inline-size:160px">${ring('id="grid"')} <span>${word}</span></div>
      <p style="inline-size:160px">Now ${ring('id="text"')} ${long}</p>
      <h2 style="inline-size:160px">${ring('id="heading"')} ${long}</h2>
      <div style="display:flex;inline-size:160px"><span id="control" style="inline-size:16px;block-size:16px"></span><span style="white-space:nowrap">${long}</span></div>
    </div>`)
    const sizes = () => page.evaluate(() => Object.fromEntries(['flex', 'flexword', 'flexnowrap', 'grid', 'text', 'heading', 'control'].map((id) => { const e = document.getElementById(id); return [id, `${e.offsetWidth}x${e.offsetHeight}`] })))
    const narrower = (all) => Object.keys(all).filter((id) => id !== 'control' && all[id] !== '16x16')
    const today = await sizes()
    see(`${dir}: sizes today`, today)
    expect(`${dir}: rings squeezed today`, narrower(today), engine === 'firefox' ? [] : ['flex', 'flexword', 'flexnowrap'])
    expect(`${dir}: control, an empty 16px span, is squeezed`, today.control, '0x16')
    await page.addStyleTag({ content: 'progress.spinner { flex: none }' })
    expect(`${dir}: with flex: none, rings squeezed`, narrower(await sizes()), [])
  }

  see('--- 4 examples', '')
  await page.goto(`${base}/dev/progress.html`)
  const inButton = page.locator('button:has(progress.spinner)')
  see('dev/progress.html button', { tree: await inButton.ariaSnapshot(), disabled: await inButton.isDisabled() })
  if (cdp) see('dev/progress.html, Chromium names', (await tree()).filter((n) => /button|progressbar/.test(n.role.value)).map((n) => `${n.role.value} "${n.name?.value}"`))
  see('dev/progress.html loose ring: name and visible words', await page.evaluate(() => { const p = document.querySelector('p.row'); return [p.querySelector('progress').ariaLabel, p.textContent.trim()] }))
  const inside = await inButton.evaluate((e) => e.getBoundingClientRect().width)
  await blank('<button id="b">Saving</button>')
  const width = () => page.$eval('#b', (e) => Math.round(e.getBoundingClientRect().width * 10) / 10)
  const before = await width()
  await page.$eval('#b', (e) => e.setAttribute('aria-busy', 'true'))
  const during = await width()
  see('aria-busy button, tree', await ax('#b'))
  await page.$eval('#b', (e) => e.removeAttribute('aria-busy'))
  see('widths: plain before, busy, after; ring inside', [before, during, await width(), Math.round(inside * 10) / 10])
  expect('aria-busy keeps the width', during, before)
  expect('a ring inside the button is wider than the plain one', inside > before, true)

  see('--- 5 value by mistake', '')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await blank(`<p>${ring('aria-label="x" value="40" max="100"')}</p>`)
  const moving = await twice()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const reduced = await twice()
  see('value=40', { moving, reduced, tree: await ax('.spinner'), chromium: cdp ? (await tree()).filter((n) => n.role.value === 'progressbar').map((n) => n.value?.value) : 'n/a' })
  expect('value=40: turns', moving, 'differ')
  expect('value=40, less motion: still turns today', reduced, 'differ')
}, { deviceScaleFactor: 4 })
