// Is the panel that shows always the selected tab's? Each `expect` states what happens at 0.5.5, so FAILS means the kit or a browser has changed.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const SCRIPT = '<script type="module" src="/dist/components/tabs.js"></script>'
const strip = (names, extra = {}, id = 's') => `<insufferable-tabs id="${id}" aria-label="t">${names.map((n) => `<button id="t${n}" aria-controls="p${n}" ${extra[n] ?? ''}>${n}</button>`).join('')}</insufferable-tabs>`
const panels = (names, extra = {}) => names.map((n) => `<div id="p${n}" ${extra[n] ?? ''}>Panel ${n}</div>`).join('')
const three = ['A', 'B', 'C']
const state = (page) => page.evaluate(() => ({
  shown: [...document.querySelectorAll('[id^=p]')].filter((p) => p.checkVisibility()).map((p) => p.id).join(' '),
  selected: [...document.querySelectorAll('[role=tab][aria-selected=true]')].map((t) => t.textContent).join(' '),
  stop: [...document.querySelectorAll('[role=tab][tabindex="0"]')].map((t) => t.textContent).join(' '),
  focus: document.activeElement === document.body ? 'body' : document.activeElement.id,
}))
const tick = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done())))
const open = async (blank, page, html) => { await blank(html + SCRIPT); await page.waitForFunction(() => customElements.get('insufferable-tabs')) }
const run = async (page, js, arg) => { await page.evaluate(js, arg); await tick(page) }

await probe('tabs: a tab removed, retargeted, put back', async ({ page, blank, see, expect }) => {
  const fresh = () => open(blank, page, strip(three) + panels(three))
  await fresh(); await page.focus('#tA'); await run(page, () => document.querySelector('#tA').remove())
  expect('selected tab removed, focus on it', await state(page), { shown: 'pA pB', selected: 'B', stop: 'B', focus: 'body' })
  await fresh(); await run(page, () => document.querySelector('#tA').remove())
  expect('selected tab removed, focus elsewhere', (await state(page)).shown, 'pA pB')
  see('what the orphan panel still says', await page.$eval('#pA', (p) => ({ role: p.role, labelledby: p.getAttribute('aria-labelledby'), tabindex: p.tabIndex })))
  await fresh(); await run(page, () => document.querySelector('#tB').remove())
  expect('control: unselected tab removed', (await state(page)).shown, 'pA')
  await fresh(); await run(page, () => document.body.insertAdjacentHTML('beforeend', '<div id="pD">D</div>'))
  await run(page, () => document.querySelector('#tA').setAttribute('aria-controls', 'pD'))
  expect('selected tab pointed at another panel', (await state(page)).shown, 'pA pD')
  await fresh(); await run(page, () => { window.a = document.querySelector('#tA'); window.a.remove() }); await run(page, () => document.querySelector('#s').prepend(window.a))
  expect('removed tab put back in front: it takes the selection again', await state(page), { shown: 'pA', selected: 'A', stop: 'A', focus: 'body' })
  await fresh(); await run(page, () => { window.a = document.querySelector('#tA'); window.a.remove() }); await run(page, () => document.querySelector('#s').append(window.a))
  expect('put back at the end: it does not', await state(page), { shown: 'pB', selected: 'B', stop: 'B', focus: 'body' })
  // practical-pig's line: remove the tabs and hide the panel by hand, before and after the element has run
  await fresh(); await run(page, () => { document.querySelector('#tC').remove(); document.querySelector('#pC').hidden = true })
  expect('practical-pig: unselected tab and its panel taken by hand', (await state(page)).shown, 'pA')
})

// The candidate repair, on a copy: a panel this strip has wired is hidden once none of its tabs names it.
const built = readFileSync(new URL('../../../dist/components/tabs.js', import.meta.url), 'utf8')
const patched = built
  .replace(/(#sync\(\) \{)/, '$1\n        const named = new Set(this.#tabs.map((t) => this.#panelOf(t)));\n        for (const p of this.wired ??= new Set()) if (!named.has(p)) { p.hidden = true; this.wired.delete(p); }\n        for (const p of named) if (p) this.wired.add(p);')
if (patched === built) throw new Error('the patch did not apply')

for (const [name, body] of [['as built', null], ['patched', patched]]) {
  await probe(`tabs: who would the repair harm, ${name}`, async ({ page, blank, expect }) => {
    if (body) await page.route('**/dist/components/tabs.js', (route) => route.fulfill({ contentType: 'text/javascript', body }))
    const fresh = () => open(blank, page, strip(three) + strip(['D'], {}, 'u') + panels([...three, 'D']))
    await fresh(); await run(page, () => document.querySelector('#tA').remove())
    expect('selected tab removed', (await state(page)).shown, body ? 'pB pD' : 'pA pB pD')
    await fresh(); await run(page, () => document.querySelector('#u').append(document.querySelector('#tB')))
    expect('an unselected tab moved to another strip: hidden there, D being in front', (await state(page)).shown, 'pA pD')
    await fresh(); await run(page, () => document.querySelector('#u').append(document.querySelector('#tA')))
    expect('the selected tab moved to another strip', (await state(page)).shown, 'pB pD')
    await fresh(); await run(page, () => { document.querySelector('#tA').remove(); document.querySelector('#pA').hidden = false })
    expect('app keeps the panel on purpose, unhiding in the same task', (await state(page)).shown.includes('pA'), !body)
    await fresh(); await run(page, () => document.querySelector('#tA').remove()); await run(page, () => { document.querySelector('#pA').hidden = false })
    expect('app keeps it, unhiding a frame later', (await state(page)).shown.includes('pA'), true)
    await fresh(); await run(page, () => { document.querySelector('#tC').remove(); document.querySelector('#pC').hidden = true })
    expect('practical-pig by hand', (await state(page)).shown, 'pA pD')
  })
}

await probe('tabs: a tab with hidden', async ({ page, blank, see, expect }) => {
  await open(blank, page, strip(three, { B: 'hidden' }) + panels(three))
  see('the hidden tab is not drawn', !(await page.isVisible('#tB')))
  await page.focus('#tA'); await page.keyboard.press('ArrowRight'); await tick(page)
  expect('Right from A', await state(page), { shown: 'pB', selected: 'B', stop: 'B', focus: 'tA' })
  await page.keyboard.press('ArrowRight'); await tick(page)
  expect('Right again: stuck, C is out of reach by Right', await state(page), { shown: 'pB', selected: 'B', stop: 'B', focus: 'tA' })
  await open(blank, page, '<button id="before">before</button>' + strip(three, { A: 'hidden' }) + panels(three))
  expect('first tab hidden, none marked', await state(page), { shown: 'pA', selected: 'A', stop: 'A', focus: 'body' })
  await open(blank, page, strip(three) + panels(three))
  await run(page, () => { document.querySelector('#tA').hidden = true })
  expect('the app hides the selected tab: its panel stays', (await state(page)).shown, 'pA')
  await open(blank, page, strip(three, { B: 'hidden disabled' }) + panels(three))
  await page.focus('#tA'); await page.keyboard.press('ArrowRight'); await tick(page)
  expect('control: hidden and disabled is passed over', await state(page), { shown: 'pC', selected: 'C', stop: 'C', focus: 'tC' })
})

await probe('tabs: the app owns the state and answers late', async ({ page, blank, expect }) => {
  const app = (refuse) => open(blank, page, strip(three) + panels(three) + '<button id="after">after</button>').then(() => page.evaluate((refuse) => document.addEventListener('command', (e) => {
    e.preventDefault(); const tab = e.source
    if (!refuse) setTimeout(() => { for (const t of document.querySelectorAll('[role=tab]')) t.ariaSelected = String(t === tab) }, 500)
  }, true), refuse))
  await app(false); await page.focus('#tA'); await page.keyboard.press('ArrowRight')
  expect('at once', await state(page), { shown: 'pA', selected: 'A', stop: 'A', focus: 'tB' })
  await page.keyboard.press('ArrowRight')
  expect('a second arrow before the answer walks on from the focus', await state(page), { shown: 'pA', selected: 'A', stop: 'A', focus: 'tC' })
  await page.waitForTimeout(700)
  expect('after both answers', await state(page), { shown: 'pC', selected: 'C', stop: 'C', focus: 'tC' })
  await app(true); await page.focus('#tA'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Tab')
  expect('refused: Tab from the refused tab goes to the panel in front', (await state(page)).focus, 'pA')
  // the shape of practical-pig's setMode: the slow view writes its answer although a later one was asked
  await open(blank, page, strip(['A', 'B']) + panels(['A', 'B']))
  await page.evaluate(() => document.addEventListener('command', (e) => {
    e.preventDefault(); const tab = e.source
    const write = () => { for (const t of document.querySelectorAll('[role=tab]')) t.ariaSelected = String(t === tab) }
    tab.id === 'tB' ? setTimeout(write, 500) : write()
  }, true))
  await page.focus('#tA'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(700)
  expect('the slow answer wins over the later choice (the app’s own doing)', await state(page), { shown: 'pB', selected: 'B', stop: 'B', focus: 'tA' })
})

await probe('tabs: panels elsewhere and late', async ({ page, blank, expect }) => {
  await open(blank, page, `<header>${strip(three)}</header><main><section>${panels(three)}</section></main>`)
  expect('outside the strip’s parent', (await state(page)).shown, 'pA')
  await open(blank, page, '<div id="host"></div>')
  const inShadow = await page.evaluate((html) => {
    const root = document.querySelector('#host').attachShadow({ mode: 'open' }); root.innerHTML = html
    return [...root.querySelectorAll('[id^=p]')].filter((p) => !p.hidden).map((p) => p.id).join(' ')
  }, strip(three) + panels(three))
  expect('same shadow root', inShadow, 'pA')
})

await probe('tabs: panels added after the strip', async ({ page, blank, expect }) => {
  await open(blank, page, '')
  await page.evaluate(([s, p]) => { document.body.insertAdjacentHTML('beforeend', s); document.body.insertAdjacentHTML('beforeend', p) }, [strip(three), panels(three)]); await tick(page)
  expect('added in the same task: found, by the echo of the strip’s own first writes', (await state(page)).shown, 'pA')
  await open(blank, page, '')
  await run(page, (s) => document.body.insertAdjacentHTML('beforeend', s), strip(three)); await run(page, (p) => document.body.insertAdjacentHTML('beforeend', p), panels(three))
  expect('added: all show, none wired', (await state(page)).shown, 'pA pB pC')
  await page.click('#tA'); await tick(page)
  expect('until something on the strip changes: a press', (await state(page)).shown, 'pA')
  await open(blank, page, '')
  await page.evaluate((html) => { document.body.insertAdjacentHTML('beforeend', `<div id="w">${html}</div>`) }, strip(three) + panels(three)); await tick(page)
  expect('control: strip and panels in one insertion', (await state(page)).shown, 'pA')
  await run(page, () => { document.querySelector('#pB').outerHTML = '<div id="pB">B again</div>' })
  expect('the app re-renders a hidden panel as a new element', (await state(page)).shown, 'pA pB')
  await open(blank, page, '<style>.panel{display:flex}</style>' + strip(three) + panels(three, { A: 'class="panel"', B: 'class="panel"' }))
  expect('an app’s own display on a panel outranks hidden', (await state(page)).shown, 'pA pB')
})

await probe('tabs: hidden written in the markup', async ({ page, blank, expect }) => {
  await page.route('**/dist/components/tabs.js', (route) => route.abort())
  const written = { B: 'hidden', C: 'hidden' }
  await blank(strip(three) + panels(three, written) + SCRIPT)
  expect('script refused', (await state(page)).shown, 'pA')
  await page.click('#tB')
  expect('a press does nothing', (await state(page)).shown, 'pA')
  await blank(strip(three) + panels(three) + SCRIPT)
  expect('control: without hidden all show', (await state(page)).shown, 'pA pB pC')
})

const many = ['Overview', 'Structure', 'Resources', 'Print log', 'Relations', 'History', 'Ledger']
const narrow = (dir, sel = '') => `<style>body{margin:0;min-height:3000px}</style><div dir="${dir}" style="padding-top:900px">
  <insufferable-tabs class="pill" aria-label="t">${many.map((n, i) => `<button id="t${i}" aria-controls="p${i}" ${String(i) === sel ? 'aria-selected="true"' : ''}>${n}${i === 0 ? ' <data value="9">9</data>' : ''}</button>`).join('')}</insufferable-tabs>
  ${many.map((n, i) => `<div id="p${i}">${n}</div>`).join('')}</div>`
const inView = (page, id) => page.evaluate((id) => {
  const s = document.querySelector('insufferable-tabs').getBoundingClientRect(), b = document.getElementById(id).getBoundingClientRect()
  return b.left >= s.left - 1 && b.right <= s.right + 1 ? 'whole' : b.right <= s.left || b.left >= s.right ? 'out' : 'part'
}, id)
const where = (page) => page.evaluate(() => [scrollX, scrollY, Math.round(document.querySelector('insufferable-tabs').scrollLeft)])

await probe('tabs: a strip too narrow', async ({ page, blank, see, expect }) => {
  for (const dir of ['ltr', 'rtl']) {
    await open(blank, page, narrow(dir))
    await page.evaluate(() => scrollTo(0, 700)); await page.focus('#t0')
    for (const [key, id] of [['End', 't6'], ['Home', 't0']]) {
      await page.keyboard.press(key); await tick(page)
      expect(`${dir} ${key}: the focused tab`, await inView(page, id), 'whole')
      const [x, y, strip] = await where(page)
      expect(`${dir} ${key}: the page stays`, [x, y], [0, 700]); see('strip scrollLeft', strip)
    }
    await run(page, () => { for (const t of document.querySelectorAll('[role=tab]')) t.ariaSelected = String(t.id === 't6') })
    expect(`${dir}: the app selects a tab out of view`, await inView(page, 't6'), 'out')
    await open(blank, page, narrow(dir, '6'))
    expect(`${dir}: a tab marked in the markup, out of view`, await inView(page, 't6'), 'out')
    // a count grows from 9 to 1,204 before the selected tab, which was just in view at the strip's far end
    await open(blank, page, narrow(dir)); await page.focus('#t0'); await page.keyboard.press('End'); await tick(page)
    const at = () => page.evaluate(() => Math.round(document.getElementById('t6').getBoundingClientRect().left))
    const before = [await at(), await inView(page, 't6')]
    await run(page, () => { const d = document.querySelector('data'); d.value = '1204'; d.textContent = '1,204' })
    see(`${dir}: the selected tab's left edge and view, before and after the count`, [before, [await at(), await inView(page, 't6')]])
  }
  // a press on a tab that is half in view: focus scrolls the strip between the button going down and coming up
  await open(blank, page, narrow('ltr')); await page.evaluate(() => scrollTo(0, 700))
  const cut = await page.evaluate(() => {
    const s = document.querySelector('insufferable-tabs').getBoundingClientRect()
    const t = [...document.querySelectorAll('[role=tab]')].find((t) => t.getBoundingClientRect().right > s.right)
    const b = t.getBoundingClientRect()
    return { id: t.id, x: b.left + 3, y: b.top + b.height / 2, seen: Math.round(s.right - b.left), width: Math.round(b.width) }
  })
  see('the cut tab', cut)
  await page.mouse.click(cut.x, cut.y); await tick(page)
  see('after a press at its visible edge', { selected: await page.$eval('[aria-selected=true]', (t) => t.id), view: await inView(page, cut.id) })
}, { viewport: { width: 320, height: 600 } })

await probe('tabs: the demo', async ({ page, base, expect, see }) => {
  const shown = () => page.evaluate(() => [...document.querySelectorAll('#recipes, #pantry, #notes')].filter((p) => p.checkVisibility()).map((p) => p.id).join(' '))
  await page.goto(`${base}/dev/demo.html`); await page.waitForFunction(() => document.querySelector('[role=tabpanel]'))
  await page.click('[aria-controls=pantry]')
  see('with Pantry in front, the link is drawn', await page.isVisible('a[href="#recipes"]'))
  await page.click('[aria-controls=notes]'); await page.click('a[href="#recipes"]'); await tick(page)
  expect('See the recipe, followed', [await shown(), new URL(page.url()).hash], ['notes', '#recipes'])
  await page.goto(`${base}/dev/demo.html#pantry`); await page.reload(); await page.waitForFunction(() => document.querySelector('[role=tabpanel]'))
  expect('an address that names the pantry', await shown(), 'recipes')
})
