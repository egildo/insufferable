// Is it the kit, the engine or the probe, when the shell stays narrow at 1400 or the overlay does not open?
// Ten rounds each, waiting for a state for up to 4 s. The control is a ResizeObserver on a page without the kit.
import { probe } from './browser.mjs'

const rounds = 10
const wait = (page, fn, arg) => page.waitForFunction(fn, arg, { timeout: 4000 }).then(() => true, () => false)
const size = (page, width) => page.setViewportSize({ width, height: 700 })

await probe('webkit: resize and open', async ({ page, blank, base, see }) => {
  // Control: no kit, no stylesheet.
  let missed = 0, stale = 0
  await size(page, 1400)
  await blank('<div id="box" style="height:50px"></div><script>window.seen=[];new ResizeObserver(([e])=>seen.push(Math.round(e.contentRect.width))).observe(box)</script>', { css: false })
  await wait(page, () => seen.length)
  for (let i = 0; i < rounds; i++) for (const width of [900, 1400]) {
    await size(page, width)
    if (!await wait(page, (w) => seen.at(-1) === w - 16, width)) {
      missed++
      if (await page.evaluate((w) => box.getBoundingClientRect().width === w - 16, width)) stale++
    }
  }
  see('control, plain ResizeObserver: resizes it did not report, of 20; of those, layout had the new width', [missed, stale])

  // The kit's shell page: widen and narrow.
  await size(page, 1400)
  await page.goto(`${base}/dev/shell.html`)
  await wait(page, () => customElements.get('insufferable-shell') && customElements.get('insufferable-toolbar'))
  const bad = []
  for (let i = 0; i < rounds; i++) for (const width of [900, 1400]) {
    await size(page, width)
    if (!await wait(page, (w) => document.querySelector('insufferable-shell').matches(':state(narrow)') === w < 987, width))
      bad.push(await page.evaluate((w) => ({ asked: w, inner: innerWidth, box: Math.round(document.querySelector('insufferable-shell').getBoundingClientRect().width) }), width))
  }
  see('kit: resizes after which the state did not follow, of 20', [bad.length, bad.slice(0, 3)])

  // Open the overlay by a click, ten times on a fresh page each.
  for (const how of ['fresh page at 900', 'narrowed from 1400']) {
    let opened = 0; const failed = []
    for (let i = 0; i < rounds; i++) {
      await size(page, how.startsWith('fresh') ? 900 : 1400)
      await page.goto(`${base}/dev/shell.html?${i}`)
      await wait(page, () => customElements.get('insufferable-shell') && customElements.get('insufferable-toolbar'))
      if (!how.startsWith('fresh')) await size(page, 900)
      await wait(page, () => document.querySelector('#structure[popover]'))
      await page.click('button[aria-controls=structure]')
      if (await wait(page, () => document.querySelector('#structure').matches(':popover-open'))) opened++
      else failed.push(await page.evaluate(() => ({ popover: document.querySelector('#structure').popover, expanded: document.querySelector('button[aria-controls=structure]').ariaExpanded, narrow: document.querySelector('insufferable-shell').matches(':state(narrow)') })))
    }
    see(`overlay opened by a click, ${how}: of 10`, [opened, failed.slice(0, 2)])
  }
  // Open it, then widen: the case the first run saw stay narrow.
  let stuck = 0; const why = []
  for (let i = 0; i < rounds; i++) {
    await size(page, 900)
    await page.goto(`${base}/dev/shell.html?w${i}`)
    await wait(page, () => document.querySelector('#structure[popover]') && customElements.get('insufferable-toolbar'))
    await page.click('button[aria-controls=structure]')
    await wait(page, () => document.querySelector('#structure').matches(':popover-open'))
    await size(page, 1400)
    if (!await wait(page, () => !document.querySelector('insufferable-shell').matches(':state(narrow)'))) {
      stuck++
      why.push(await page.evaluate(() => new Promise((done) => { let fired = []; new ResizeObserver(([e]) => fired.push(Math.round(e.contentRect.width))).observe(document.querySelector('insufferable-shell')); setTimeout(() => done({ inner: innerWidth, box: Math.round(document.querySelector('insufferable-shell').getBoundingClientRect().width), aSecondObserverReports: fired }), 500) })))
    }
  }
  see('overlay open, then widened: stayed narrow, of 10', [stuck, why.slice(0, 2)])

  // The first run's case: typing in an open overlay, then widening. Kit, then a page without it: a popover
  // whose attribute a plain ResizeObserver takes away. After a miss, does a screenshot (which makes the engine
  // render) bring the report?
  const plain = '<div id="box" style="height:50px"><aside id="p" popover="auto"><input id="f" aria-label="f"></aside></div><button id="b" popovertarget="p">Open</button><script>window.seen=0;new ResizeObserver(()=>{seen=box.getBoundingClientRect().width;if(seen>=987)p.removeAttribute("popover")}).observe(box)</script>'
  for (const how of ['kit', 'no kit']) {
    let stuck = 0, freed = 0
    for (let i = 0; i < rounds; i++) {
      await size(page, 900)
      if (how === 'kit') {
        await page.goto(`${base}/dev/shell.html?t${i}`)
        await wait(page, () => document.querySelector('#structure[popover]') && customElements.get('insufferable-toolbar'))
        await page.evaluate(() => document.querySelector('#structure').insertAdjacentHTML('beforeend', '<input id="f" aria-label="f">'))
        await page.click('button[aria-controls=structure]')
        if (!await wait(page, () => document.querySelector('#structure').matches(':popover-open'))) { i--; continue }
      } else {
        await blank(plain, { css: false })
        await page.click('#b')
      }
      await page.focus('#f'); await page.keyboard.type('half')
      await size(page, 1400)
      const followed = () => wait(page, (kit) => kit ? !document.querySelector('insufferable-shell').matches(':state(narrow)') : !p.hasAttribute('popover'), how === 'kit')
      if (!await followed()) {
        stuck++
        see('stuck', await page.evaluate(() => new Promise((done) => { const el = document.querySelector('insufferable-shell') ?? box; const reports = []; new ResizeObserver(([e]) => reports.push(Math.round(e.contentRect.width))).observe(el); let frames = 0; requestAnimationFrame(() => frames++); setTimeout(() => done({ inner: innerWidth, box: Math.round(el.getBoundingClientRect().width), secondObserver: reports, animationFrameRan: frames, visibility: document.visibilityState }), 600) })))
        await page.screenshot(); if (await followed()) freed++
      }
    }
    see(`typing in an open overlay, then widened, ${how}: stayed narrow of 10, and freed by a screenshot`, [stuck, freed])
  }

  // The click that did not open. Listeners are in before the page's own scripts, so hearing does not slow the
  // click; then the same click after two animation frames. A difference puts the miss down to the click's timing.
  await page.addInitScript(() => { window.log = []; for (const t of ['pointerdown', 'click', 'command', 'beforetoggle', 'toggle']) addEventListener(t, (e) => log.push(`${t} ${e.target.id || e.target.localName} ${e.newState ?? ''}`), true) })
  for (const how of ['at once', 'after two frames']) {
    const misses = []
    for (let i = 0; i < 30; i++) {
      await size(page, 900)
      await page.goto(`${base}/dev/shell.html?m${i}${how[1]}`)
      await wait(page, () => document.querySelector('#structure[popover]') && customElements.get('insufferable-toolbar'))
      if (how !== 'at once') await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
      await page.click('button[aria-controls=structure]')
      if (!await wait(page, () => document.querySelector('#structure').matches(':popover-open'))) misses.push(await page.evaluate(() => log.join(' | ')))
    }
    see(`click ${how}: did not open the overlay, of 30`, [misses.length, misses.slice(0, 2)])
  }
}, { engines: ['webkit', 'chromium'] })
