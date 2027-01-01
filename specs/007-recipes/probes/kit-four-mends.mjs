// The four places where the kit left its own advice, as mended: the menu's button, the conflict in a property row, a value
// that is only read, and the avatars' list. Run `pnpm build` first. ENGINES=chromium runs one engine.
import { readFileSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const engines = process.env.ENGINES?.split(',') ?? ['chromium', 'firefox', 'webkit']
const page_ = (name) => readFileSync(new URL(`../../../src/components/${name}.md`, import.meta.url), 'utf8')
const samples = (name) => [...page_(name).matchAll(/^```html\n([^]*?)^```$/gm)].map(([, html]) => html)
const tells = (page) => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('button[id]')].map((b) => [b.id, b.getAttribute('aria-haspopup')])))

await probe('the menu\'s button', async ({ page, base, blank, expect, engine }) => {
  const load = async (html) => {
    await blank(html)
    await page.addScriptTag({ type: 'module', url: `${base}/dist/components/menu.js` })
    await page.waitForFunction(() => customElements.get('insufferable-menu'))
  }
  await load(`<button id="toggles" commandfor="m" command="toggle-popover">Edit</button> <button id="shows" commandfor="m" command="show-popover">Edit too</button>
    <button id="hides" commandfor="m" command="hide-popover">Close</button> <button id="other" commandfor="m" command="--refresh">Refresh</button>
    <button id="authors" commandfor="m" command="toggle-popover" aria-haspopup="true">Mine</button> <button id="elsewhere" commandfor="p" command="toggle-popover">Help</button>
    <insufferable-menu id="m" popover><button type="button" id="item" commandfor="m" command="--cut">Cut</button><button type="button" id="opens-n" commandfor="n" command="toggle-popover">More</button></insufferable-menu>
    <insufferable-menu id="n" popover aria-label="Mine"><button type="button" id="last">Copy</button></insufferable-menu><div id="p" popover>Help</div>`)
  expect('who says that a menu opens', await tells(page), { toggles: 'menu', shows: 'menu', hides: null, other: null, authors: 'true', elsewhere: null, item: null, 'opens-n': null, last: null })
  await page.click('#toggles')
  expect('the button still opens it', await page.evaluate(() => document.getElementById('m').matches(':popover-open')), true)
  await page.keyboard.press('Escape')
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<button id="late" commandfor="m" command="toggle-popover">Late</button>'))
  await page.click('#late')
  // The platform sends `toggle` a moment after the menu shows.
  await page.waitForFunction(() => document.getElementById('late').ariaHasPopup, null, { timeout: 3000 }).catch(() => {})
  expect('a button that came later says so once it has opened it', (await tells(page)).late, 'menu')

  await load('<insufferable-menu id="row" popover aria-label="This row"><button type="button" id="cut" commandfor="row" command="--cut">Cut</button></insufferable-menu>')
  expect('a menu whose item names it keeps the app\'s name', await page.evaluate(() => [document.getElementById('row').getAttribute('aria-labelledby'), document.getElementById('row').ariaLabel]), [null, 'This row'])

  if (engine === 'chromium') {
    await page.goto(`${base}/dev/menu.html`); await page.waitForTimeout(300)
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    const edit = nodes.find((n) => n.name?.value === 'Edit' && /button/i.test(n.role?.value))
    expect('Chromium tells it on', edit.properties.find((p) => p.name === 'hasPopup')?.value.value, 'menu')
  }
}, { engines })

await probe('a conflict in a property row', async ({ page, base, blank, expect, see }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const state = (root, id) => page.evaluate(([root, id]) => {
    const at = root ? document.getElementById(root).shadowRoot : document, note = at.getElementById(`${id}-conflict`)
    return [at.getElementById(id).value, note.querySelector(':checked')?.parentElement.textContent.trim() ?? 'neither']
  }, [root, id])
  const walk = async (name, root, id, yours, theirs, labels) => {
    const radio = page.locator(`input[name="${id}-answer"]`), field = page.locator(`#${id}`)
    expect(`${name}: neither is chosen`, await state(root, id), [yours, 'neither'])
    await field.evaluate((e) => { e.focus(); e.setSelectionRange(e.value.length, e.value.length) }); await page.keyboard.type('5')
    expect(`${name}: typing is no answer`, await state(root, id), [`${yours}5`, 'neither'])
    await radio.first().focus(); await page.keyboard.press('Space')
    expect(`${name}: yours is what was typed`, await state(root, id), [`${yours}5`, labels[0].replace(yours, `${yours}5`)])
    await page.keyboard.press('ArrowDown')
    expect(`${name}: Down takes theirs, and both stay`, await state(root, id), [theirs, labels[1]])
    await page.keyboard.press('ArrowUp')
    expect(`${name}: Up changes one's mind`, await state(root, id), [`${yours}5`, labels[0].replace(yours, `${yours}5`)])
    await page.locator(`#${id}-conflict label`).last().click()
    expect(`${name}: a press takes theirs`, await state(root, id), [theirs, labels[1]])
    await field.fill('7')
    expect(`${name}: typing after theirs is yours again`, await state(root, id), ['7', labels[0].replace(yours, '7')])
  }
  await page.goto(`${base}/dev/properties.html`); await page.waitForTimeout(300)
  await walk('the page', null, 'amount', '130,72 €', '131,04 €', ['Yours: 130,72 €', 'Theirs: 131,04 €'])
  expect('the page: the other row is as it was', await state(null, 'spacing'), ['-0.5', 'neither'])
  expect('the page: nothing interrupts', await page.locator('[role=alert]').count(), 0)
  await page.goto(`${base}/dev/studio.html`); await page.waitForTimeout(800)
  await walk('the studio', 'studio', 'amount', '130,72 €', '131,04 €', ['Yours: 130,72 €', 'Theirs: 131,04 €'])
  const sample = samples('properties').find((html) => html.includes('width-conflict'))
  await blank(sample)
  expect('the sample: a form without an answer is not sent', await page.evaluate(() => [...document.querySelectorAll('[type=radio]')].every((r) => r.validity.valueMissing)), true)
  await walk('the sample', null, 'width', '120', '118', ['Yours: 120 mm', 'Theirs: 118 mm'])
  await blank(sample.replace('</fieldset>\n<script>', `<div class="property"><label for="depth">depth</label><input id="depth" value="8" aria-describedby="plain"><div role="note" class="warn" id="plain"><p>Too deep?</p></div></div></fieldset>\n<script>`))
  await page.locator('#depth').fill('9')
  expect('the sample leaves another notice alone', [await page.inputValue('#depth'), await page.getAttribute('#plain', 'class')], ['9', 'warn'])
  expect('no error', errors, [])

  // At the narrowest pane, the answers stand one under the other, and nothing leaves the row.
  await page.goto(`${base}/dev/properties.html`); await page.setViewportSize({ width: 320, height: 900 })
  expect('at 320 px nothing leaves the rows', await page.evaluate(() => {
    const box = document.querySelector('fieldset.properties').getBoundingClientRect()
    return [...document.querySelectorAll('.property *')].filter((e) => !e.closest('select') && e.getBoundingClientRect().right > box.right + 0.5).map((e) => e.outerHTML.slice(0, 60))
  }), [])
}, { engines })

await probe('values that are only read', async ({ page, base, blank, expect }) => {
  for (const dir of ['ltr', 'rtl']) {
    await page.goto(`${base}/dev/properties.html`); await page.waitForTimeout(300)
    await page.evaluate((dir) => { document.documentElement.dir = dir }, dir)
    expect(`${dir}: names under names, values under values`, await page.evaluate((dir) => {
      const start = (e) => Math.round(dir === 'rtl' ? innerWidth - e.getBoundingClientRect().right : e.getBoundingClientRect().left)
      const names = [...document.querySelectorAll('div.property > label, dt')].map(start), values = [document.querySelector('#family'), ...document.querySelectorAll('dd')].map(start)
      return [new Set(names).size, new Set(values).size]
    }, dir), [1, 1])
    expect(`${dir}: as far apart as the rows`, await page.evaluate(() => {
      const [a, b] = document.querySelectorAll('dt'), rows = [...document.querySelectorAll('div.property')].slice(0, 2).map((r) => r.getBoundingClientRect())
      const line = (dt) => { const dd = dt.nextElementSibling.getBoundingClientRect(), t = dt.getBoundingClientRect(); return [Math.min(dd.top, t.top), Math.max(dd.bottom, t.bottom)] }
      return Math.round(line(b)[0] - line(a)[1]) === Math.round(rows[1].top - rows[0].bottom)
    }), true)
  }
  const rows = (dl) => `<fieldset class="properties"><div class="property"><label for="w">width</label><input id="w" value="1"></div>${dl}</fieldset>`
  const at = () => page.evaluate(() => [...document.querySelectorAll('#w, label, dt, dd')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round).join() }))
  await blank(rows('<dl class="property"><dt>page</dt><dd>1 of 3</dd><dt>paper</dt><dd>A4</dd></dl>')); const bare = await at()
  await blank(rows('<dl class="property"><div><dt>page</dt><dd>1 of 3</dd></div><div><dt>paper</dt><dd>A4</dd></div></dl>'))
  expect('a pair in a div stands as a bare one', await at(), bare)
  await page.setViewportSize({ width: 280, height: 600 })
  await blank(rows('<dl class="property"><dt>source</dt><dd>https://example.org/a/very/long/address/that/has/no/place/to/break.html</dd></dl>'))
  expect('a long address stays in a narrow pane', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
}, { engines })

await probe('the avatars\' list', async ({ page, base, expect }) => {
  for (const url of ['avatar.html', 'index.html']) {
    await page.goto(`${base}/dev/${url}`)
    expect(`${url}: a list, by its role`, await page.getAttribute('ul.avatars', 'role'), 'list')
  }
  expect('the sample too', samples('avatar')[0].includes('<ul class="avatars" role="list"'), true)
}, { engines: ['chromium'] })
