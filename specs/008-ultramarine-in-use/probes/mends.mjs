// The plain faults the readers of phase 5 found, one probe to a mend, numbered. Each fails on the kit before its mend.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/mends.mjs [number…]
import { probe } from '../../006-next-key/probes/browser.mjs'

const only = process.argv.slice(2).map(Number)
const mend = async (n, title, steps, options) => { if (!only.length || only.includes(n)) await probe(`${n} ${title}`, steps, options) }
const script = (...names) => names.map((name) => `<script type="module" src="/dist/components/${name}.js"></script>`).join('')
// A key first, so that the focus given after it counts as the keyboard's.
const focus = async (page, selector) => { await page.keyboard.press('Shift'); await page.locator(selector).first().focus() }
// WebKit gives a button the Tab key only with Alt.
const tab = (page, engine) => page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
const clear = 'rgba(0, 0, 0, 0)'
const style = (page, selector, names, pseudo) => page.locator(selector).first().evaluate((e, [names, pseudo]) => { const s = getComputedStyle(e, pseudo); return names.map((name) => s[name]) }, [names, pseudo])
const box = (page, selector) => page.locator(selector).first().boundingBox()

const row = '<div class="property"><label for="a">width</label><input id="a" value="1"><div role="note" class="warn"><p>Changed elsewhere</p></div></div>'
await mend(1, 'a notice stands clear of its field', async ({ blank, page, expect }) => {
  await blank(`<fieldset class="properties"><legend>Type</legend>${row}</fieldset>`)
  const field = await box(page, '#a'), note = await box(page, '[role=note]')
  expect('px from the field to the notice', Math.round(note.y - field.y - field.height), 5)
})

await mend(2, "the chosen tree row's bar gives way to the ring", async ({ blank, page, expect }) => {
  await blank(`${script('tree')}<insufferable-tree aria-label="t"><ul><li aria-selected="true"><span>One</span></li><li><span>Two</span></li></ul></insufferable-tree>`)
  await page.waitForSelector('[role=treeitem]')
  expect('bar at rest', await style(page, 'li > span', ['content'], '::after'), ['""'])
  await focus(page, '[role=treeitem]')
  expect('bar with the focus', await style(page, 'li > span', ['content'], '::after'), ['none'])
  await page.emulateMedia({ forcedColors: 'active' })
  expect('bar with the focus, forced colours', await style(page, 'li > span', ['content'], '::after'), ['""'])
})

await mend(3, "the chosen day's ring lies inside its fill", async ({ blank, page, expect }) => {
  await blank(`${script('icon', 'calendar')}<insufferable-calendar value="2026-11-12" previous="p" next="n"></insufferable-calendar>`)
  const day = 'td[aria-selected=true] > button'
  await page.waitForSelector(day); await focus(page, day); await page.waitForTimeout(400)
  const [ring, ink, offset, width] = await style(page, day, ['outlineColor', 'color', 'outlineOffset', 'outlineWidth'])
  expect('ring in the ink on the accent', ring, ink)
  expect('from the edge inwards, to the ring', -parseFloat(offset) - parseFloat(width), 2)
})

await mend(4, 'a drawer keeps its arrangement while it leaves', async ({ page, base, expect }) => {
  await page.goto(`${base}/dev/drawer.html`)
  await page.click('[commandfor=filters][command=show-modal]'); await page.waitForTimeout(700)
  const frames = await page.evaluate(() => new Promise((done) => {
    const d = document.getElementById('filters'), seen = []
    const at = () => [...d.querySelectorAll('h2, select, footer')].map((e) => Math.round(e.getBoundingClientRect().top)).join()
    const first = at()
    const frame = () => { if (!d.checkVisibility()) return done([first, [...new Set(seen)]]); seen.push(at()); requestAnimationFrame(frame) }
    d.close(); frame()
  }))
  expect('tops in every frame of leaving', frames[1], [frames[0]])
}, { engines: ['chromium'] })

await mend(5, "a log line's mark stands by its first row", async ({ blank, page, expect }) => {
  await blank('<ol class="log" style="inline-size:16rem"><li><time datetime="10:38">10:38</time> <small class="status warn">w</small> <span>Source Sans 3 is not embedded, so the printer will put its own face in its place on every page</span></li></ol>')
  const li = await box(page, 'li'), mark = await box(page, 'small')
  const line = await page.locator('li > span').evaluate((e) => parseFloat(getComputedStyle(e).lineHeight))
  expect('the words take several rows', li.height > 2 * line, true)
  expect('mark within 2px of the first row\'s middle', Math.abs(mark.y + mark.height / 2 - li.y - line / 2) <= 2, true)
})

await mend(6, 'a skeleton has an edge in forced colours', async ({ blank, page, expect }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  await blank('<div class="skeleton" aria-hidden="true"></div>')
  expect('edge', await style(page, '.skeleton', ['outlineStyle']), ['solid'])
})

await mend(7, 'round marks stay round when corners are squared', async ({ blank, page, expect }) => {
  await blank('<style>:root { --ins-radius-round: 0px }</style><small class="status ok">a</small><small class="status off">b</small><small class="status new">c</small><small class="status danger">d</small>')
  const radii = await page.locator('small').evaluateAll((all) => all.map((e) => getComputedStyle(e).borderTopLeftRadius))
  expect('ok, off, new', radii.slice(0, 3), ['50%', '50%', '50%'])
  expect('danger stays a square', radii[3] === '50%', false)
})

await mend(8, 'whatever takes the focus wears the ring', async ({ blank, page, expect }) => {
  await blank('<button>b</button><h2 tabindex="-1">Heading</h2>')
  const names = ['outlineStyle', 'outlineWidth', 'outlineColor', 'outlineOffset']
  await focus(page, 'button'); await page.waitForTimeout(400)
  const kit = await style(page, 'button', names)
  await focus(page, 'h2')
  expect('a heading sent the focus, as a button', await style(page, 'h2', names), kit)
})

await mend(9, 'the focus ring is not printed', async ({ blank, page, engine, expect }) => {
  await blank(`${script('tree')}<button>b</button><insufferable-tree aria-label="t"><ul><li><span>One</span></li></ul></insufferable-tree>`)
  await page.waitForSelector('[role=treeitem]')
  for (const ringed of ['button', 'li > span']) {
    await page.emulateMedia({ media: 'screen' }); await tab(page, engine); await page.waitForTimeout(400)
    const [line, colour] = await style(page, ringed, ['outlineStyle', 'outlineColor'])
    expect(`${ringed} ringed on screen`, [line, colour !== clear], ['solid', true])
    await page.emulateMedia({ media: 'print' }); await page.waitForTimeout(400)
    const [printed, ink] = await style(page, ringed, ['outlineStyle', 'outlineColor'])
    // Not the style alone: Firefox, emulating paper, drops the focus of a button and leaves its clear line.
    expect(`${ringed} ring drawn in print`, printed !== 'none' && ink !== clear, false)
  }
})

await mend(10, 'a tab wider than its strip shows its start', async ({ blank, page, expect }) => {
  for (const dir of ['ltr', 'rtl']) {
    await blank(`${script('tabs')}<div dir="${dir}" style="inline-size:12rem"><insufferable-tabs aria-label="t"><button>One</button><button>A tab whose name is far longer than the strip that holds it</button></insufferable-tabs></div>`)
    await page.waitForSelector('[role=tab]')
    await focus(page, 'button:nth-child(2)'); await page.waitForTimeout(100)
    const strip = await box(page, 'insufferable-tabs'), tab = await box(page, 'button:nth-child(2)')
    expect(`${dir}: the tab starts where the strip does`, Math.abs(dir === 'ltr' ? tab.x - strip.x : strip.x + strip.width - tab.x - tab.width) <= 1, true)
  }
})

await mend(11, 'an empty list says what the app says now', async ({ blank, page, expect }) => {
  await blank(`${script('combobox')}<insufferable-combobox filter="none" empty="Looking…"><label>City <input list="c"></label><datalist id="c"></datalist></insufferable-combobox>`)
  await page.waitForSelector('[role=combobox]')
  await page.locator('input').focus(); await page.keyboard.type('x')
  const line = () => page.locator('[role=listbox]').evaluate((e) => e.matches(':popover-open') && e.textContent)
  expect('while the app asks', await line(), 'Looking…')
  await page.locator('insufferable-combobox').evaluate((e) => e.setAttribute('empty', 'No matches')); await page.waitForTimeout(50)
  expect('when nothing came', await line(), 'No matches')
})
