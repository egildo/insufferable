// All of it, or one part: what a link loses with a tab panel, and what an app's own lines win back.
// Cases: fold beside tabs; the same link twice (cures A and B); the keyboard; an app that refuses; a bad fragment; paper.
import { probe } from './browser.mjs'

const passage = (p, n) => `<h2 id="${p}${n}">Passage ${n}</h2><p style="height:500px">Text ${n}.</p><button id="b-${p}${n}" tabindex="0">in ${n}</button>`
const page3 = (script = '', head = '') => `${head}<p><a id="to-d" href="#d3">fold 3</a> <a id="to-t" href="#t3">See the recipe</a> <a id="bad" href="#%E0">bad</a></p>
  <div id="folds">${[1, 2, 3].map((n) => `<details><summary>Passage ${n}</summary>${passage('d', n)}</details>`).join('')}</div>
  <insufferable-tabs id="strip"><button aria-controls="p1">One</button><button aria-controls="p2">Two</button><button aria-controls="p3">Three</button></insufferable-tabs>
  ${[1, 2, 3].map((n) => `<div id="p${n}">${passage('t', n)}</div>`).join('')}
  <script type="module" src="/dist/components/tabs.js"></script>${script && `<script type="module">${script}</script>`}`

// The ten lines, as in reading-lead.mjs.
const ten = `const reveal = () => {
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)))
  const panel = target?.closest('[role=tabpanel][hidden]')
  if (!panel) return
  document.querySelector('[aria-controls="' + panel.id + '"]').click()
  target.scrollIntoView()
}
await customElements.whenDefined('insufferable-tabs')
reveal()
addEventListener('hashchange', reveal)`

// Cure A, narrow: only the link that would not change the address.
const narrow = `${ten}
addEventListener('click', (event) => {
  const link = event.target.closest?.('a[href]')
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (link.href === location.href) reveal()
})`

// Cure B: a chosen tab takes a fragment that is now false out of the address.
const b = `${ten}
addEventListener('command', (event) => {
  if (event.command !== '--select') return
  setTimeout(() => {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)))
    if (target?.closest('[role=tabpanel][hidden]')) history.replaceState(history.state, '', location.pathname + location.search)
  })
}, true)`

// The text the note offers: the ten lines, made safe against a bad escape, and cure A narrow.
const best = `const reveal = () => {
  let id
  try { id = decodeURIComponent(location.hash.slice(1)) } catch { return }
  const target = document.getElementById(id)
  const panel = target?.closest('[role=tabpanel][hidden]')
  if (!panel) return
  document.querySelector('insufferable-tabs > [aria-controls="' + CSS.escape(panel.id) + '"]')?.click()
  target.scrollIntoView()
}
await customElements.whenDefined('insufferable-tabs')
reveal()
addEventListener('hashchange', reveal)
addEventListener('click', (event) => {
  const link = event.target.closest?.('a[href]')
  if (!link || link.target || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  if (link.href === location.href) reveal()
})`

await probe('panel', async ({ page, base, blank, see, expect }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 40)))
  const wait = () => page.waitForTimeout(150)
  const open = async (script) => { await page.goto('about:blank'); await blank(page3(script)); await page.waitForFunction(() => document.querySelector('#p3').hidden); await wait() }
  const shown = (id = 't3') => page.evaluate((id) => document.getElementById(id).checkVisibility() && (!document.getElementById(id).closest('details') || document.getElementById(id).closest('details').open), id)
  const state = async (id) => ({ shown: await shown(id), hash: await page.evaluate(() => location.hash), top: await page.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id), scrollY: await page.evaluate(() => Math.round(scrollY)) })
  const tab = async () => { await page.keyboard.press('Tab'); return page.evaluate(() => document.activeElement.id || document.activeElement.textContent.slice(0, 12)) }
  const follow = async (id = '#to-t') => { await page.click(id); await wait() }
  const away = () => page.click('#strip [aria-controls=p1]')

  // 1. side by side
  await open(''); await follow('#to-d'); see('1 fold', await state('d3')); expect('1 fold: shown', await shown('d3'), true); see('1 fold: next Tab', await tab())
  await open(''); await follow(); see('1 tabs as shipped', await state('t3')); expect('1 tabs: shown', await shown(), false); see('1 tabs: next Tab', await tab())

  // 2. the hole
  for (const [name, script, cured] of [['control, ten lines', ten, false], ['A narrow', narrow, true], ['B', b, true], ['offered', best, true]]) {
    await open(script); await follow(); await away(); await wait(); see(`2 ${name}: hash after choosing tab One`, await page.evaluate(() => location.hash)); await follow()
    expect(`2 ${name}: the same link again shows it`, await shown(), cured)
    if (cured) see(`2 ${name}: then`, [await state('t3'), await tab()])
  }
  for (const [name, script] of [['A narrow', narrow], ['offered', best]]) {
    await open(script); await follow(); await away()
    for (const mod of ['Meta', 'Control']) {
      const popup = page.context().waitForEvent('page', { timeout: 1500 }).then(async (p) => { await p.close(); return true }, () => false)
      await page.click('#to-t', { modifiers: [mod] }); see(`2 ${name}: ${mod}+click opened a page`, await popup); await page.bringToFront(); await wait()
      see(`2 ${name}: ${mod}+click revealed here`, await shown())
      if (await shown()) await away()
    }
    await page.evaluate(() => document.querySelector('#to-t').addEventListener('click', (e) => e.preventDefault(), { once: true }))
    await follow(); expect(`2 ${name}: cancelled link leaves the panel`, await shown(), false)
    await page.focus('#to-t'); await page.keyboard.press('Enter'); await wait(); expect(`2 ${name}: Enter on the link`, await shown(), true)
  }
  // Back and reload
  for (const [name, script] of [['ten', ten], ['B', b], ['offered', best]]) {
    await open(script); const start = await page.evaluate(() => history.length)
    await follow(); await away(); await wait()
    await page.reload(); await page.waitForFunction(() => document.querySelector('[role=tab]')); await wait()
    see(`2 ${name}: reload after choosing One shows passage 3`, await shown())
    await follow(); see(`2 ${name}: entries added`, await page.evaluate((s) => history.length - s, start))
    const backs = []
    await page.goBack(); await wait(); backs.push(await page.evaluate(() => [location.hash, !p3.hidden, Math.round(scrollY)]))
    see(`2 ${name}: Back [hash, panel 3 in front, scrollY]`, backs)
  }
  // Back after B with the link followed, a tab chosen, the link followed again
  for (const [name, script] of [['B', b], ['offered', best]]) {
    await blank('<a id="go" href="/blank.html">x</a>'); await page.goto(`${base}/dev/tabs.html`)
    await open(script); await follow(); await away(); await wait(); await follow()
    const seen = []
    for (let i = 0; i < 2; i++) { await page.goBack(); await wait(); seen.push(await page.evaluate(() => location.pathname.split('/').pop() + location.hash)) }
    see(`2 ${name}: two Backs after link, tab, link`, seen)
  }

  // 3. the keyboard
  for (const [name, script] of [['ten', ten], ['offered', best]]) {
    await open(script); await follow(); see(`3 ${name}: followed`, await state('t3')); expect(`3 ${name}: next Tab after following`, await tab(), 'b-t3')
    await page.goto('about:blank'); await page.goto(`${base}/blank.html#t3`); await page.waitForFunction(() => document.querySelector('[role=tab]')); await page.waitForTimeout(300)
    see(`3 ${name}: fresh visit`, await state('t3')); expect(`3 ${name}: next Tab on a fresh visit`, await tab(), 'b-t3')
  }

  // 4. an app that refuses
  for (const [name, script] of [['ten', ten], ['B', b], ['offered', best]]) {
    await open(`document.addEventListener('command', (e) => e.preventDefault(), true)\n${script}`); await follow()
    see(`4 ${name}`, await page.evaluate(() => ({ hash: location.hash, shown3: !p3.hidden, selected: [...document.querySelectorAll('[role=tab]')].map((t) => t.getAttribute('aria-selected')), scrollY: Math.round(scrollY) })))
  }

  // 5. not there, not an id
  for (const [name, script] of [['ten', ten], ['offered', best]]) {
    for (const hash of ['#nothing', '#m=3d&x=1', '#%E0']) {
      await open(script); errors.length = 0
      await page.evaluate((h) => { location.hash = h }, hash); await wait()
      see(`5 ${name}: ${hash} throws`, errors.length)
    }
    await page.goto('about:blank'); await page.goto(`${base}/blank.html#%E0`); await page.waitForFunction(() => document.querySelector('[role=tab]')); await wait()
    await follow(); expect(`5 ${name}: after a visit at #%E0 the link still works`, await shown(), name === 'offered')
  }

  // 7. paper
  await open(''); await page.emulateMedia({ media: 'print' })
  const paper = () => page.evaluate(() => [p1, p2, p3].map((p) => p.checkVisibility()))
  expect('7 print as shipped', await paper(), [true, false, false])
  await page.addStyleTag({ content: '@media print { [role=tabpanel][hidden] { display: block !important } }' })
  expect('7 print with the rule', await paper(), [true, true, true])
  await page.emulateMedia({ media: 'screen' })
})
