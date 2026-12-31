// The four plans of elements/values.md, held against the shipped kit. Two copies are built in the temp folder with the
// kit's own build: `cda1976` as it was, and the same with elements/values.patch and values-escape.patch. The page asks
// for dist/ and dev/, and each case serves it first one and then the other: it says what the shipped kit does and what
// the changed one does, so a repair that was no fault cannot pass.
//   node element-values-lead.mjs                    everything; it takes about ten minutes
//   node element-values-lead.mjs slider             one or more of: tests combobox listbox slider calendar
//   node element-values-lead.mjs --without-escape   as if the author refused the second patch
//   node element-values-lead.mjs --built            the repository's own dist/, after building, in place of the patched copy
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { probe } from './browser.mjs'

const root = fileURLToPath(new URL('../../..', import.meta.url)).replace(/\/$/, '')
const flags = process.argv.slice(2), built = flags.includes('--built'), escape = !flags.includes('--without-escape')
const only = flags.filter((flag) => !flag.startsWith('--')), wanted = (name) => !only.length || only.includes(name)
const temp = mkdtempSync(join(tmpdir(), 'values-'))
process.on('exit', () => rmSync(temp, { recursive: true, force: true }))

function build(name, ...patches) {
  const at = join(temp, name), run = (...args) => execFileSync(args[0], args.slice(1), { cwd: at, stdio: ['ignore', 'pipe', 'inherit'] })
  mkdirSync(at)
  execFileSync('sh', ['-c', `git -C "${root}" archive cda1976 | tar -x -C "${at}"`])
  symlinkSync(join(root, 'node_modules'), join(at, 'node_modules'))
  for (const patch of patches) run('git', 'apply', join(root, 'specs/006-next-key/elements', patch))
  run('node_modules/.bin/tsc'); run('node', 'scripts/build.mjs')
  return at
}
const was = build('was'), now = built ? root : build('now', 'values.patch', ...(escape ? ['values-escape.patch'] : []))
if (wanted('tests')) for (const name of ['rules', 'tokens', 'keys', 'standard', 'dates']) { execFileSync('node', ['--test', `test/${name}.test.ts`], { cwd: now, stdio: ['ignore', 'pipe', 'inherit'] }); console.log(`  holds test/${name}.test.ts, changed`) }

// The ring's rule, as notes/elements/forced-colours.md tries it. A mark that dies under it is no mark.
const ring = '@layer ins.tokens, ins.base, ins.components, ins.forced; @layer ins.forced { @media (forced-colors: active) { :not(:focus-visible, :has(:focus-visible), :user-invalid, [aria-invalid=true]) { outline-style: none } } }'
const script = (...names) => names.map((name) => `<script type="module" src="/dist/components/${name}.js"></script>`).join('')
const forced = ['chromium', 'firefox'] // Playwright's WebKit does not emulate forced colours

/** Serves one copy or the other, and gives the case its small tools. */
const tools = async ({ page }) => {
  let changed = false
  await page.route(/\/(dist|dev)\//, (route) => {
    const at = join(changed ? now : was, new URL(route.request().url()).pathname)
    return existsSync(at) ? route.fulfill({ path: at }) : route.continue()
  })
  const pixels = (a, b) => page.evaluate(async ([a, b]) => {
    const read = async (s) => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }
    const x = await read(a), y = await read(b)
    if (x.length !== y.length) return -1
    let n = 0
    for (let i = 0; i < x.length; i += 4) if ([0, 1, 2].some((k) => x[i + k] !== y[i + k])) n++
    return n
  }, [a.toString('base64'), b.toString('base64')])
  return {
    pixels,
    press: async (...keys) => { for (const key of keys) await page.keyboard.press(key) },
    /** Runs `act` on the shipped kit and on the changed one, and holds each to its answer. */
    each: async (expect, name, act, before, after) => {
      for (const [which, want] of [[false, before], [true, after]]) { changed = which; expect(`${name} [${which ? 'changed' : 'shipped'}]`, await act(which), want) }
    },
    use: (which) => { changed = which },
  }
}

if (wanted('combobox')) {
  const page_ = (attrs = 'filter="none" results="{n}"', field = '') => `<form id="f"><div id="p"><insufferable-combobox ${attrs}><label>Fruit <input id="i" list="v" name="i" ${field}></label><datalist id="v"><option value="Champion"><option value="Chinese quince"></datalist></insufferable-combobox></div><button>Send</button></form>
    <script>window.sent = []; f.addEventListener('submit', (e) => { e.preventDefault(); sent.push(i.value) }); addEventListener('keydown', (e) => { window.last = e.defaultPrevented })</script>${script('combobox')}`
  await probe('combobox', async ({ page, blank, see, expect }) => {
    const { each, press, use } = await tools({ page })
    const start = async (...args) => { await blank(page_(...args)); await page.waitForFunction(() => customElements.get('insufferable-combobox')); await page.focus('#i') }
    const rewrite = async (html) => { await page.evaluate((html) => { v.innerHTML = html }, html); await page.waitForTimeout(40) }
    const shown = () => page.$$eval('[role=option]', (all) => all.map((o) => o.textContent))
    const state = () => page.evaluate(() => [i.value, sent])
    await each(expect, 'the list is refreshed round the reached option, Enter: value, sent', async () => { await start(); await page.keyboard.type('ch'); await press('ArrowDown'); await rewrite('<option value="Cherry"><option value="Champion">'); await press('Enter'); return state() }, ['ch', ['ch']], ['Champion', []])
    await each(expect, 'an own word, Enter: value, sent, open', async () => { await start(); await page.keyboard.type('ch'); await press('Enter'); return [...await state(), await page.locator('[role=listbox]').isVisible()] }, ['ch', ['ch'], true], ['ch', ['ch'], false])
    await each(expect, 'Escape twice keeps the word', async () => { await start(); await page.keyboard.type('ch'); await press('Escape', 'Escape'); return state() }, ['', []], [escape ? 'ch' : '', []])
    await each(expect, 'a held field, Down, Enter', async () => { await start(undefined, 'readonly value="Vranja"'); await press('ArrowDown', 'Enter'); return page.inputValue('#i') }, 'Champion', 'Vranja')
    await each(expect, 'the field is held while the list is open, a click on an option', async () => { await start(); await page.keyboard.type('ch'); await page.evaluate(() => { i.readOnly = true }); await page.click('[role=option]'); return page.inputValue('#i') }, 'Champion', 'ch')
    await each(expect, 'moved, then its list is rewritten', async () => { await start(); await page.evaluate(() => p.append(p.firstElementChild)); await page.focus('#i'); await page.keyboard.type('c'); await rewrite('<option value="Cherry">'); return shown() }, ['Champion', 'Chinese quince'], ['Cherry'])
    await each(expect, 'Control+Enter with an option reached: value, taken from the page', async () => { await start(); await page.keyboard.type('ch'); await press('ArrowDown', 'Control+Enter'); return page.evaluate(() => [i.value, last]) }, ['Champion', true], ['ch', false])
    await each(expect, 'Shift+Down is the field\'s: reached, taken from the page', async () => { await start(); await page.keyboard.type('ch'); await press('Shift+ArrowDown'); return page.evaluate(() => [i.hasAttribute('aria-activedescendant'), last]) }, [true, true], [false, false])
    const list = () => page.$eval('[role=listbox]', (l) => [l.matches(':popover-open'), l.matches(':popover-open') && getComputedStyle(l).visibility === 'visible'])
    const later = async (reach) => { await start(); await page.keyboard.type('ch'); if (reach) await press('ArrowDown'); await rewrite(''); const empty = await list(); await rewrite('<option value="Champion">'); return [empty, await list()] }
    await each(expect, 'emptied, then filled when the answer comes: [open, seen] while empty, [open, seen] after', later, [[true, true], [true, true]], [[true, false], [true, true]])
    await each(expect, 'an option reached, the list emptied and filled, Enter: value, sent', async () => { await later(true); await press('Enter'); return state() }, ['ch', ['ch']], ['ch', []])
    await each(expect, 'emptied and left so, Enter: sent, open', async () => { await start(); await page.keyboard.type('ch'); await rewrite(''); await press('Enter'); return [(await state())[1], (await list())[0]] }, [['ch'], true], [['ch'], false])
    // Repairs of wave 3, which the patches do not hold: with --built alone.
    if (built) {
      use(true)
      await start('results="{n}"', 'type="search"'); await page.keyboard.type('ch'); await press('Escape', 'Escape')
      expect('a search field, Escape twice: nothing open, nothing counted aloud', [(await list())[0], await page.textContent('[role=status]')], [false, ''])
      await start(); await page.keyboard.type('ch'); await press('ArrowDown'); await rewrite('<option value="Cherry">'); await page.evaluate(() => p.append(p.firstElementChild)); await page.focus('#i'); await press('Enter')
      expect('the reached option gone, the element moved, Enter: sent', (await state())[1], ['ch'])
      const gone = async () => { await start(); await page.keyboard.type('ch'); await press('ArrowDown'); await rewrite('<option value="Cherry">') }
      await gone(); await page.keyboard.type('e'); await press('Enter')
      expect('the reached option gone, a letter, Enter: value, sent', await state(), ['che', ['che']])
      await gone(); await press('ArrowDown', 'Enter')
      expect('the reached option gone, Down, Enter: value, sent', await state(), ['Cherry', []])
      await start(undefined, 'readonly value="Vranja"'); await press('ArrowDown')
      expect('a readonly field, Down: open', (await list())[0], false)
      const reached = async () => [(await list())[0], await page.$eval('#i', (i) => i.hasAttribute('aria-activedescendant'))]
      await start(); await press('Alt+ArrowDown')
      expect('Alt+Down: [open, an option reached]', await reached(), [true, false])
      await start(); await press('Alt+ArrowUp')
      expect('Alt+Up from shut: [open, an option reached]', await reached(), [true, false])
      await press('Alt+ArrowUp')
      expect('Alt+Up again shuts it', await reached(), [false, false])
      const every = ['Champion', 'Chinese quince'], seen = async () => [(await list())[0], await shown()]
      await start('results="{n}"', 'type="search"'); await page.keyboard.type('cha'); await press('Backspace', 'Backspace', 'Backspace')
      expect('a search field emptied by Backspace, the list open: [open, options]', await seen(), [true, every])
      await start('results="{n}"', 'type="search"'); await page.keyboard.type('c'); await press('Escape', 'Backspace')
      expect('the same with the list shut: [open, options]', await seen(), [true, every])
      await start('results="{n}"', 'type="search"'); await page.keyboard.type('cha'); await page.evaluate(() => { i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })) })
      expect('emptied by a script that says input, the list open: [open, options]', await seen(), [true, every])
      await start(); await page.keyboard.type('ch'); await page.evaluate(() => { i.readOnly = true }); await press('Escape')
      expect('made readonly while open, Escape: [open, value]', [(await list())[0], await page.inputValue('#i')], [false, 'ch'])
      // Wave 8: choices written back as they were are no news. The app stops itself, so the page never hangs.
      await start(); await page.keyboard.type('ch')
      await page.evaluate(() => {
        window.times = 0
        window.watch = new MutationObserver(() => { if (++times > 99) return watch.disconnect(); window.first ??= i.getAttribute('aria-activedescendant'); v.innerHTML = v.innerHTML })
        watch.observe(i, { attributeFilter: ['aria-activedescendant'] })
      })
      await press('ArrowDown'); await page.waitForTimeout(100)
      const kept = () => page.evaluate(() => { const li = document.getElementById(i.getAttribute('aria-activedescendant')); return [times, li?.getAttribute('aria-selected') ?? null, li?.textContent ?? null, i.getAttribute('aria-activedescendant') === first] })
      expect('an app that watches `aria-activedescendant` and writes the options back is told once: [wakes, selected, reached, the same id]', await kept(), [1, 'true', 'Champion', true])
      await page.evaluate(() => { watch.disconnect(); i.closest('insufferable-combobox').setAttribute('results', '{n} of 80'); v.innerHTML = v.innerHTML }); await page.waitForTimeout(50)
      expect('the same options and a new phrase for their count: [status, reached]', await page.evaluate(() => [i.closest('insufferable-combobox').querySelector('[role=status]').textContent, document.getElementById(i.getAttribute('aria-activedescendant'))?.textContent ?? null]), [`${(await shown()).length} of 80`, 'Champion'])
      await rewrite('<option value="Cherry"><option value="Champion">')
      expect('then other options: [options, reached]', [await shown(), await page.$eval('#i', (i) => document.getElementById(i.getAttribute('aria-activedescendant'))?.textContent ?? null)], [['Cherry', 'Champion'], 'Champion'])
      // Wave 8: a new field in the old one's place while the list is open. Chromium shuts the list as the focused field goes.
      await start(); await page.keyboard.type('ch'); await press('ArrowDown')
      await page.evaluate(() => { const next = i.cloneNode(); next.removeAttribute('aria-activedescendant'); next.setAttribute('list', 'v'); next.value = i.value; i.replaceWith(next); next.focus(); v.innerHTML = v.innerHTML }); await page.waitForTimeout(100)
      const told = await page.evaluate(() => { const list = document.querySelector('[role=listbox]'); return [list.matches(':popover-open'), list.querySelector('[aria-selected=true]')?.id ?? null, i.getAttribute('aria-activedescendant')] })
      expect('a new field while the list is open is told the option reached, if the list stays open', told[0] ? told[1] !== null && told[1] === told[2] : told[2] === null, true)
      see('  [open, reached, told]', told)
    }
    const line = '<option value="" label="The first 1 of 9" disabled><option value="Champion">'
    const firefox = page.context().browser().browserType().name() === 'firefox'
    await each(expect, 'a line of the app\'s among the options: drawn, counted', async () => { await start(); await rewrite(line); await page.keyboard.type('c'); return [await shown(), await page.textContent('[role=status]')] }, firefox ? [['Champion'], '1'] : [['The first 1 of 9', 'Champion'], '2'], [['The first 1 of 9', 'Champion'], '1'])
  })

  for (const forcedColors of ['active', 'none']) await probe(`combobox, the active option, forced colours ${forcedColors}`, async ({ page, blank, expect, see }) => {
    const { pixels, press, use } = await tools({ page })
    const take = async (which, css = '', current = true) => {
      use(which)
      await blank(`<style>*{caret-color:transparent!important}${css}</style><div style="inline-size:220px"><insufferable-combobox><label>Fruit <input list="v"></label><datalist id="v"><option value="Champion"><option value="Chinese quince of the rose family, picked late in October"><option value="Cherry"></datalist></insufferable-combobox></div>${script('combobox')}`)
      await page.waitForFunction(() => customElements.get('insufferable-combobox')); await page.focus('input'); await page.keyboard.type('ch'); await press('ArrowDown', 'ArrowDown')
      if (!current) await page.evaluate(() => { const li = document.querySelector('[aria-selected]'); li.removeAttribute('aria-selected'); li.style.cssText = 'white-space:normal;overflow-wrap:anywhere' })
      return page.locator('[role=listbox]').screenshot()
    }
    const outline = '@layer ins.components { insufferable-combobox > ul[role=listbox] > li[aria-selected=true] { outline: 2px solid transparent; outline-offset: -2px } }'
    if (forcedColors === 'none') return expect('changed against shipped, pixels', await pixels(await take(false), await take(true)), 0)
    const marks = { shipped: await pixels(await take(false), await take(false, '', false)), changed: await pixels(await take(true), await take(true, '', false)), 'changed, with the ring rule': await pixels(await take(true, ring), await take(true, ring, false)), 'an outline instead, with the ring rule': await pixels(await take(false, outline + ring), await take(false, outline + ring, false)) }
    see('pixels that tell the active option', marks)
    expect('told apart: shipped, changed, changed with the ring rule, an outline with it', Object.values(marks).map((n) => n > 1000), [false, true, true, false])
  }, { engines: forced, forcedColors })
}

if (wanted('listbox')) await probe('listbox', async ({ page, base, blank, expect }) => {
  const { each } = await tools({ page })
  const engine = page.context().browser().browserType().name(), chromium = engine === 'chromium'
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 800 })
    await each(expect, `the page at ${width} is no wider than the window`, async () => { await page.goto(`${base}/dev/listbox.html`, { waitUntil: 'networkidle' }); return page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth) }, chromium, engine !== 'webkit') // WebKit is left as it is: see the plan
  }
  const size = async () => { await blank('<label>Fruit <select size="5"><option>Pear<option>Fig<option>Plum<option>Quince<option>Medlar<option>Cherry</select></label>'); await page.evaluate(() => document.fonts.ready); return page.$eval('select', (s) => { const r = s.getBoundingClientRect(); return [r.width, r.height].map(Math.round) }) }
  const sizes = []
  await each((name, got) => sizes.push(got), '', size)
  expect('a short list keeps its width and height', sizes[1], sizes[0])

  // What is left, and why. A long option in a list 280 wide: in a table cell, held narrow by hand, and as radio buttons.
  const long = 'Cydonia oblonga, the common quince of the rose family, picked in October'
  const over = () => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  await page.setViewportSize({ width: 320, height: 600 })
  await each(expect, 'in a table cell the page still widens', async () => { await blank(`<table><tr><td><select size="3"><option selected>${long}<option>Pear</select></table>`); return over() }, !chromium, !chromium)
  await each(expect, 'the end of a chosen long option in a narrow list: [wraps, a wheel reaches it]', async () => {
    await blank(`<style>select { min-inline-size: 0 !important; max-inline-size: 250px !important }</style><select size="3"><option selected>${long}<option>Pear</select>`)
    const box = await page.locator('select').boundingBox(); await page.mouse.move(box.x + 20, box.y + 15); await page.mouse.wheel(200, 0); await page.waitForTimeout(200)
    return page.$eval('select', (s) => { const [a, b] = [...s.options].map((o) => o.getBoundingClientRect().height); return [a > b * 1.5, s.scrollLeft > 0] })
  }, [chromium, engine === 'firefox'], [chromium, engine === 'firefox'])
  await each(expect, 'radio buttons with the same words: the page widens', async () => { await blank(`<fieldset><legend>Fruit</legend><label><input type="radio" name="f"> ${long}</label><label><input type="radio" name="f"> Pear</label></fieldset>`); return over() }, false, false)
  // Beside a text field, Firefox's list stood out of its squeezed label. It now stays inside it.
  await each(expect, 'in a squeezed row the list stands out of its label', async () => { await blank('<div style="display:flex;gap:8px"><label>Fruit <select size="3"><option>Apple<option>Pear</select></label><label>Name <input></label></div>'); await page.evaluate(() => document.fonts.ready); return page.$eval('select', (s) => s.getBoundingClientRect().right > s.parentElement.getBoundingClientRect().right + 1) }, engine === 'firefox', false)
})

const slider = (css = '', attrs = ['value="20"', 'value="80"', 'value="80" disabled']) => `<style>body{margin:0;padding:12px}div{padding:8px;inline-size:220px}${css}</style>${attrs.map((a, i) => `<div id="d${i}"><input type="range" aria-label="x" ${a}></div>`).join('')}`
if (wanted('slider')) for (const colorScheme of ['light', 'dark']) {
  await probe(`slider in forced colours, ${colorScheme}`, async ({ page, blank, see, expect }) => {
    const { pixels, use } = await tools({ page }), chromium = page.context().browser().browserType().name() === 'chromium'
    for (const [name, which, css] of [['shipped', false, ''], ['shipped, with the ring rule', false, ring], ['changed', true, ''], ['changed, with the ring rule', true, ring]]) {
      use(which); await blank(slider(css))
      const shots = []; for (const i of [0, 1, 2]) shots.push(await page.locator(`#d${i}`).screenshot())
      const seen = [await pixels(shots[0], shots[1]), await pixels(shots[1], shots[2])]
      see(`${name}: pixels between 20 and 80, between enabled and disabled`, seen)
      expect(`${name}: the value shows`, seen[0] > 100, which || !chromium)
      if (which) expect(`${name}: disabled is told apart`, seen[1] > 50, true)
    }
    // The outline is drawn inwards from the smaller side, so a narrow thumb stays narrow. The patch in the plan has the block size, so only the built kit is held to it.
    if (!built) return
    use(true); await blank(slider(ring + 'input[type=range]{--ins-slider-thumb-inline-size:8px;--ins-slider-thumb-block-size:24px}', ['value="50"']))
    const wide = await page.evaluate(async (s) => {
      const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0)
      const row = c.getImageData(0, i.height / 2 - 8, i.width, 1).data // above the track, within the thumb
      return Array.from({ length: i.width }, (_, x) => [0, 1, 2].some((k) => row[x * 4 + k] !== row[k])).filter(Boolean).length
    }, (await page.locator('input').screenshot()).toString('base64'))
    expect('a thumb 8 wide and 24 tall: pixels wide', wide, 8)
  }, { engines: forced, forcedColors: 'active', colorScheme })
  await probe(`slider in ordinary colours, ${colorScheme}`, async ({ page, blank, expect }) => {
    const { pixels, use } = await tools({ page })
    const states = async (which, css) => {
      use(which); await blank(slider(css)); const out = [await page.locator('#d0').screenshot(), await page.locator('#d2').screenshot()]
      await page.hover('#d0 input'); out.push(await page.locator('#d0').screenshot()); await page.mouse.move(600, 600)
      await page.focus('#d1 input'); await page.keyboard.press('ArrowRight'); out.push(await page.locator('#d1').screenshot())
      return out
    }
    const before = await states(false), after = await states(true), other = await states(false, 'input[type=range]{--ins-slider-thumb-inline-size:15px}')
    const differ = async (list) => { let n = 0; for (const [i, shot] of list.entries()) n += Math.abs(await pixels(before[i], shot)); return n }
    expect('at rest, disabled, hovered, focused: pixels changed', await differ(after), 0)
    expect('control: a thumb 1px narrower is seen', await differ(other) > 0, true)
  }, { colorScheme })
}

if (wanted('calendar')) {
  const calendar = (css = '', attrs = 'value="2026-11-12"') => `<style>body{padding:20px}${css}</style><input id="before"><insufferable-calendar id="c" previous="Previous" next="Next" ${attrs}></insufferable-calendar><input id="after">${script('icon', 'calendar')}`
  const open = async (page, blank, ...args) => { await blank(calendar(...args)); await page.waitForSelector('td > button') }
  await probe('calendar, the keys', async ({ page, blank, expect }) => {
    const { each, press, use } = await tools({ page })
    await page.clock.setFixedTime(new Date('2026-12-27T12:00:00'))
    const at = () => page.evaluate(() => { const a = document.activeElement; return [c.getAttribute('month'), c.getAttribute('value'), a.getAttribute('aria-label') === 'Next' ? 'Next' : a.value ?? a.localName] })
    for (const key of ['Enter', 'Space']) await each(expect, `${key} twice on Next: month, value, focus`, async () => { await open(page, blank); await page.focus('header > button:last-child'); await press(key, key); return at() }, ['2026-12', '2026-12-27', '2026-12-27'], ['2027-01', '2026-11-12', 'Next'])
    await each(expect, 'out with Tab and back', async () => { await open(page, blank); await page.focus('td > button[value="2026-11-12"]'); await press('ArrowDown', 'Tab', 'Shift+Tab'); return (await at())[2] }, '2026-11-12', '2026-11-19')
    await each(expect, 'as before: Page Down, Shift+Page Up, the end of a month', async () => { await open(page, blank, '', 'value="2026-11-30"'); await page.focus('td > button[value="2026-11-30"]'); const got = []; for (const key of ['ArrowRight', 'PageDown', 'Shift+PageUp', 'Enter']) { await press(key); got.push((await at())[2]) } return [...got, (await at())[1]] }, ['2026-12-01', '2027-01-01', '2026-01-01', '2026-01-01', '2026-01-01'], ['2026-12-01', '2027-01-01', '2026-01-01', '2026-01-01', '2026-01-01'])
    // Wave 8: a month that would be drawn the same is not drawn, with --built alone. The app stops itself, so the page never hangs.
    if (!built) return
    use(true); await open(page, blank); await page.focus('td > button[value="2026-11-12"]')
    await page.evaluate(() => {
      window.times = 0
      new MutationObserver((_, watch) => { if (++times > 99) return watch.disconnect(); c.setAttribute('value', c.getAttribute('value')) }).observe(c, { subtree: true, childList: true, attributeFilter: ['tabindex'] })
    })
    await press('ArrowRight'); await page.waitForTimeout(100)
    expect('an app that watches the calendar and writes `value` back is told once: [wakes, days with the tab stop, the focused day]', await page.evaluate(() => [times, [...c.querySelectorAll('td > button[tabindex="0"]')].map((b) => b.value), document.activeElement.value]), [1, ['2026-11-13'], '2026-11-13'])
  })
  for (const forcedColors of ['active', 'none']) await probe(`calendar, the marks, forced colours ${forcedColors}`, async ({ page, blank, see, expect }) => {
    const { pixels, use } = await tools({ page })
    await page.clock.setFixedTime(new Date('2026-12-27T12:00:00'))
    // The same cell with and without a mark, so only the mark can differ.
    const take = async (which, css, attrs, day) => { use(which); await open(page, blank, css, attrs); return page.locator(day ? `td > button[value="${day}"]` : 'insufferable-calendar').screenshot() }
    if (forcedColors === 'none') {
      let n = 0
      for (const attrs of ['value="2026-12-15" min="2026-12-05"', 'value="2026-12-27"']) n += Math.abs(await pixels(await take(false, '', attrs), await take(true, '', attrs)))
      return expect('chosen, today, out of range, and today chosen: pixels changed', n, 0)
    }
    const seen = {}
    for (const [name, which] of [['shipped', false], ['changed', true]]) {
      const chosen = await pixels(await take(which, ring, 'value="2026-12-15"', '2026-12-15'), await take(which, ring, 'value="2026-12-16"', '2026-12-15'))
      const plain = await take(which, ring, 'value="2026-12-15"', '2026-12-27'), other = await take(which, ring, 'value="2026-12-27"', '2026-12-27')
      const unmarked = await page.evaluate((day) => { const b = document.querySelector(`td > button[value="${day}"]`); b.removeAttribute('aria-current'); b.parentElement.setAttribute('aria-selected', 'false') }, '2026-12-27').then(() => page.locator('td > button[value="2026-12-27"]').screenshot())
      seen[name] = { chosen, today: await pixels(plain, unmarked), 'today chosen, against today': await pixels(other, plain) }
    }
    see('pixels that tell a day from one unmarked', seen)
    // Without the shared rule: an ordinary day must have no box of its own, and a focused one must.
    const boxes = {}
    for (const [name, which] of [['shipped', false], ['changed', true]]) {
      const plain = await take(which, '', 'value="2026-12-15"', '2026-12-09')
      const bare = await take(which, 'td > button { border: 0 !important; outline: 0 !important }', 'value="2026-12-15"', '2026-12-09')
      await open(page, blank, '', 'value="2026-12-15"'); await page.focus('td > button[value="2026-12-15"]'); await page.keyboard.press('ArrowRight')
      const ring = await page.$eval('td > button[value="2026-12-16"]', (b) => getComputedStyle(b).outlineStyle)
      boxes[name] = [await pixels(plain, bare) > 0, ring]
    }
    expect('without the shared rule: an ordinary day is boxed, a focused one is ringed', boxes, { shipped: [true, 'solid'], changed: [false, 'solid'] })
    expect('the chosen day is told, changed', seen.changed.chosen > 100, true)
    expect('today is told, changed', seen.changed.today > 100, true)
    expect('today chosen is told from today, changed', seen.changed['today chosen, against today'] > 100, true)
    if (page.context().browser().browserType().name() === 'chromium') expect('control: neither is told, shipped', [seen.shipped.chosen, seen.shipped.today], [0, 0])
  }, { engines: forced, forcedColors })
}
