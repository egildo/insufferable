// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// What happens to the person typing in a side pane when the shell runs out of room. A is as shipped.
// CASES=1,4 runs some of them; VARIANTS=A,B some candidates.
import { probe } from './browser.mjs'
import { SHIPPED, variants, use } from './recipe-keep-this-beside-me-narrowing-variants.mjs'

const only = (name) => process.env[name]?.split(',')
const which = only('VARIANTS') ?? Object.keys(variants)
const run = (n) => !only('CASES') || only('CASES').includes(String(n))

const filler = (word, n) => Array.from({ length: n }, (_, i) => `<p>${word} ${i + 1}, a line long enough to be read across and to be copied from.</p>`).join('')
const pane = (id, name) => `<aside class="pane" id="${id}" aria-labelledby="${id}-t"><header><h2 id="${id}-t">${name}</h2></header>${filler(name, 3)}<label>${name} name <input id="${id}-f" autocomplete="off"></label>${filler(name, 30)}</aside><insufferable-splitter aria-controls="${id}"></insufferable-splitter>`
const main = (head = '') => `<main class="pane" aria-labelledby="m-t"><header><h1 id="m-t">Document</h1>${head}</header><label>Find <input id="main-f"></label> <button type="button" id="main-b">Count</button>${filler('Document', 30)}</main>`
const dock = (label, id) => `<insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="${label}"><button id="${id}-dock" aria-expanded="true" aria-controls="${id}">${label}</button></insufferable-toolbar>`
const style = '<style>html,body{height:100%;margin:0;max-inline-size:none}body>insufferable-shell{height:100%}</style>'
const scripts = ['toolbar', 'splitter', 'shell'].map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
const twoDocks = `${style}<insufferable-shell>${dock('Styles', 'start')}${pane('start', 'Style')}${main()}<insufferable-splitter aria-controls="end"></insufferable-splitter>${pane('end', 'Note').replace(/<insufferable-splitter.*$/, '')}${dock('Notes', 'end')}</insufferable-shell>${scripts}`
// As practical-pig's pick.html: the end pane's button is a toolbar in the main pane's head, and there is no dock at that side.
const headButton = `<insufferable-toolbar aria-label="Inspector"><button type="button" id="end-dock" aria-expanded="true" aria-controls="end">Inspector</button></insufferable-toolbar>`
const picked = `${style}<insufferable-shell>${dock('Styles', 'start')}${pane('start', 'Style')}${main(headButton)}<insufferable-splitter aria-controls="end"></insufferable-splitter>${pane('end', 'Note').replace(/<insufferable-splitter.*$/, '')}</insufferable-shell>${scripts}`

const frames = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 50)))))
const narrowIs = (page, want) => page.waitForFunction((want) => document.querySelector('insufferable-shell').matches(':state(narrow)') === want, want, { timeout: 4000 })
const resize = async (page, width, see) => {
  await page.setViewportSize({ width, height: 700 })
  try { await narrowIs(page, width < 987) } catch { see?.(`at ${width} the shell did not change state`, true) }
  await frames(page)
}

const state = (page, id = 'start') => page.evaluate((id) => {
  const pane = document.getElementById(id), field = document.getElementById(`${id}-f`), at = field.getBoundingClientRect()
  const active = document.activeElement
  return {
    focus: active === document.body ? 'body' : active.id || active.localName,
    word: field.value, sel: [field.selectionStart, field.selectionEnd], scroll: Math.round(pane.scrollTop),
    inView: at.width > 0 && document.elementFromPoint(at.x + at.width / 2, at.y + at.height / 2) === field,
    open: pane.matches('[popover]') ? pane.matches(':popover-open') ? `popover ${pane.popover}` : 'closed' : pane.hidden ? 'hidden' : 'row',
    expanded: document.getElementById(`${id}-dock`).getAttribute('aria-expanded'),
  }
}, id)

// Pixels of the main pane's width, on one line across it: not covered by a side pane, and reachable by the pointer.
const room = (page) => page.evaluate(() => {
  const main = document.querySelector('main'), m = main.getBoundingClientRect(), y = m.y + m.height / 2
  const over = [...document.querySelectorAll('aside:popover-open')].map((a) => a.getBoundingClientRect())
  let seen = 0, clickable = 0
  const from = Math.max(0, Math.ceil(m.x)), to = Math.min(innerWidth, Math.floor(m.right))
  for (let x = from; x < to; x++) {
    if (!over.some((r) => x >= r.left && x < r.right)) seen++
    if (main.contains(document.elementFromPoint(x, y))) clickable++
  }
  const covered = over.map((r) => [Math.round(Math.max(0, r.left - m.x)), Math.round(Math.min(m.width, r.right - m.x))])
  const shell = document.querySelector('insufferable-shell')
  return { mainWidth: Math.round(m.width), seen, clickable, coveredFromMainStart: covered, shellOverflowsBy: shell.scrollWidth - shell.clientWidth }
})

async function open(page, blank, name, html = twoDocks, width = 1400) {
  await use(page, name)
  await page.setViewportSize({ width, height: 700 })
  await blank(html)
  await page.waitForFunction(() => ['insufferable-shell', 'insufferable-toolbar', 'insufferable-splitter'].every((n) => customElements.get(n)))
  await frames(page)
  await page.evaluate(() => {
    window.log = []; window.clicks = 0
    document.getElementById('main-b').addEventListener('click', () => clicks++)
    for (const pane of document.querySelectorAll('aside')) pane.addEventListener('toggle', (e) => log.push(`toggle ${pane.id} ${e.newState}`))
    new MutationObserver((all) => { for (const m of all) log.push(`${m.target.id}=${m.target.getAttribute('aria-expanded')}`) }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['aria-expanded'] })
    addEventListener('command', (e) => log.push(`command ${e.command}`), true)
  })
}
// Half way through a word: the field focused, the pane scrolled, two letters selected.
async function type(page, id = 'start') {
  await page.focus(`#${id}-f`)
  await page.keyboard.type('halfway')
  await page.evaluate((id) => { document.getElementById(id).scrollTop = 40; document.getElementById(`${id}-f`).setSelectionRange(2, 4) }, id)
}
const onward = async (page, id = 'start') => { await page.keyboard.type('Z'); return page.$eval(`#${id}-f`, (f) => f.value) }

await probe('narrowing', async ({ page, blank, engine, see, expect }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 80)))
  const errs = () => errors.splice(0)
  for (const name of which) {
    const lines = (s) => s.split('\n').length
    see(`======== ${name}`, `${lines(SHIPPED)} lines of shell.js become ${lines(variants[name])}`)

    if (run(1)) for (const [html, id] of [[twoDocks, 'start'], [twoDocks, 'end'], [picked, 'end']]) {
      const tag = `${id}${html === picked ? ', button in the main head' : ''}`
      await open(page, blank, name, html); await type(page, id)
      await page.evaluate(() => { log.length = 0 })
      for (const width of [900, 600]) {
        await resize(page, width, see)
        see(`1 [${tag}] ${width}`, await state(page, id))
        const space = await room(page)
        see(`2 [${tag}] ${width}`, space)
        // The table in the recipe: how wide the document is, and how much of it a pane covers.
        if (html === twoDocks) expect(`2 [${tag}] ${width} document, covered`, [space.mainWidth, space.coveredFromMainStart.reduce((all, [from, to]) => all + to - from, 0)],
          name === 'D' ? [width === 900 ? 379 : 79, 0] : [width === 900 ? 714 : 414, name === 'A' ? 0 : width === 900 ? 322 : 414])
        expect(`1 [${tag}] ${width} focus`, (await state(page, id)).focus, name === 'A' ? 'body' : `${id}-f`)
      }
      const other = id === 'start' ? 'end' : 'start'
      see(`3 [${tag}] other side`, await state(page, other).then((s) => [s.open, s.expanded]))
      see(`3 [${tag}] log`, await page.evaluate(() => log.join(' | ')))
      expect(`1 [${tag}] next letter`, await onward(page, id), name === 'A' ? 'halfway' : 'haZway')
      const button = await page.$eval(`#${id}-dock`, (b) => { const r = b.getBoundingClientRect(); return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) })
      see(`2 [${tag}] its button can be clicked at 600`, button)
    }

    if (run(4)) for (const html of [twoDocks, picked]) {
      const id = html === picked ? 'end' : 'start'
      for (const way of ['Escape', 'click in the main pane, quick', 'click in the main pane, held 150 ms', 'its button', 'Tab out']) for (const width of [900]) {
        await open(page, blank, name, html); await type(page, id); await resize(page, width, see); errs()
        await page.evaluate(() => { log.length = 0 })
        let hit
        if (way === 'Escape') await page.keyboard.press('Escape')
        else if (way === 'Tab out') { for (let i = 0; i < 4; i++) await page.keyboard.press('Tab') }
        else if (way === 'its button') {
          try { await page.click(`#${id}-dock`, { delay: 150, timeout: 1500 }) } catch { hit = 'the button could not be clicked' }
        } else {
          // Where the person sees the Count button, or else the far end of the main pane.
          const at = await page.evaluate(() => { const b = document.getElementById('main-b').getBoundingClientRect(), m = document.querySelector('main').getBoundingClientRect(); const x = b.x + b.width / 2, y = b.y + b.height / 2; const covered = [...document.querySelectorAll('aside:popover-open')].some((a) => { const r = a.getBoundingClientRect(); return x >= r.left && x < r.right }); return covered ? { x: m.right - 30, y: m.y + m.height / 2, count: false } : { x, y, count: true } })
          await page.mouse.click(at.x, at.y, { delay: way.includes('held') ? 150 : 0 })
          await frames(page)
          hit = at.count ? `aimed at Count; it counted ${await page.evaluate(() => clicks)}` : 'Count is under the pane; clicked the far end'
        }
        await frames(page)
        const s = await state(page, id)
        if (way === 'Escape') expect(`4 [${id}] focus after Escape`, s.focus, name === 'A' || name === 'B' ? 'body' : `${id}-f`)
        see(`4 [${id}${html === picked ? ' head' : ''}] ${way}`, { focus: s.focus, open: s.open, expanded: s.expanded, hit, errors: errs(), log: await page.evaluate(() => log.join(' | ')) })
        if (way === 'Escape') expect(`4 [${id}] pane after Escape`, s.open, { A: 'closed', B: 'closed', C: 'popover manual', D: 'row' }[name])
        // Back to the pane by its button: is the word there, and does Escape work?
        if (way === 'its button' && s.open !== 'row' && !s.open.startsWith('popover')) {
          try {
            await page.click(`#${id}-dock`, { delay: 150, timeout: 1500 }); await frames(page)
            await page.focus(`#${id}-f`); await page.keyboard.press('Escape'); await frames(page)
            see(`4 [${id}] reopened, then Escape`, { ...(await state(page, id)), errors: errs() })
          } catch { see(`4 [${id}] reopening`, 'failed') }
        }
      }
    }

    if (run(5)) {
      await open(page, blank, name); await type(page); await resize(page, 900, see); errs()
      await resize(page, 1400, see)
      const widened = await state(page), then = await onward(page)
      see('5 narrowed with focus, widened', { ...widened, then, errors: errs() })
      expect('5 widened again: focus', widened.focus, name === 'A' ? 'body' : 'start-f')
      // As shipped, WebKit says body and may still put the letter in the field, once the pane is back.
      if (name !== 'A' || engine !== 'webkit') expect('5 widened again: next letter', then, name === 'A' ? 'halfway' : 'haZway')
      // The overlay the person opened themselves, typed in, then widened.
      await open(page, blank, name, twoDocks, 900)
      await page.click('#start-dock'); await frames(page); await type(page)
      await resize(page, 1400, see)
      see('5 overlay opened by its button, widened', { ...(await state(page)), then: await onward(page), errors: errs() })
    }

    if (run(6)) {
      await open(page, blank, name); await type(page); errs()
      const trail = []
      for (const width of [900, 1400, 900, 1400]) { await resize(page, width, see); trail.push(await state(page).then((s) => `${width}:${s.focus}/${s.open}`)) }
      see('6 narrow wide narrow wide', { trail, then: await onward(page), sel: (await state(page)).sel, errors: errs() })
      await open(page, blank, name); await type(page)
      for (let w = 1100; w >= 880; w -= 10) await page.setViewportSize({ width: w, height: 700 })
      for (let w = 880; w <= 1100; w += 10) await page.setViewportSize({ width: w, height: 700 })
      for (let w = 1100; w >= 900; w -= 10) await page.setViewportSize({ width: w, height: 700 })
      await frames(page); await frames(page)
      see('6 many small steps, ending at 900', { ...(await state(page)), errors: errs() })
    }

    if (run(7)) {
      await open(page, blank, name); await page.focus('#main-f'); await page.keyboard.type('hal'); await resize(page, 900, see)
      const got = [await state(page), await state(page, 'end')].map((s) => [s.focus, s.open, s.expanded])
      expect(`7 focus in the main pane: as shipped`, got, [['main-f', 'closed', 'false'], ['main-f', 'closed', 'false']])
    }

    if (run(8)) {
      await open(page, blank, name); await type(page); await page.click('#main-b'); await resize(page, 900, see)
      expect('8 typed in the pane, then clicked in the main pane: closed', await state(page).then((s) => [s.open, s.expanded]), ['closed', 'false'])
    }

    // The person enlarges the text only: the shell's box does not change, so does anything happen?
    if (run(9) && name === 'A') {
      await open(page, blank, name)
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%' }); await frames(page); await frames(page)
      see('9 root text at 200% in a 1400 window: the shell says narrow', await page.$eval('insufferable-shell', (s) => s.matches(':state(narrow)')))
    }
  }
}, { viewport: { width: 1400, height: 700 } })
