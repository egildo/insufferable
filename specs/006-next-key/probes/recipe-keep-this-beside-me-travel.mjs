// "From the document to the structure, without the mouse" on dev/shell.html: the Styles pane's name, a skip link, the way back,
// what a fragment does to an address an app reads, and whether a visible link pushes the shell's foot out of the window.
// The page is changed in the browser only. Controls: the pane with no name leaves both unnamed; a plain fragment link loses the route.
// CASE=names,skip,back,hash,fit runs some of them. tabularius' own `parseRoute` is read from the sibling repository, not copied.
import { readFileSync } from 'node:fs'
import { probe as run } from './browser.mjs'

const only = process.env.CASE?.split(',')
const probe = (name, steps) => !only || only.includes(name) ? run(`travel: ${name}`, steps, { viewport: { width: 1400, height: 700 } }) : null
const settle = (page) => page.waitForTimeout(200)

const open = async (page, base, rewrite) => {
  await page.unroute('**/dev/shell.html')
  if (rewrite) await page.route('**/dev/shell.html', async (route) => { const r = await route.fetch(); await route.fulfill({ response: r, body: rewrite(await r.text()) }) })
  await page.goto(`${base}/dev/shell.html`)
  await page.waitForFunction(() => customElements.get('insufferable-splitter') && customElements.get('insufferable-shell'))
  await settle(page)
}
// WebKit leaves buttons and links out of Tab unless Option is held, as Safari does by default.
const tab = (page, engine, shift) => page.keyboard.press(`${shift ? 'Shift+' : ''}${engine === 'webkit' ? 'Alt+' : ''}Tab`)
const where = (page) => page.evaluate(() => { const a = document.activeElement; if (a === document.body) return 'body'; const pane = a.closest('.pane')?.id; return `${pane ? pane + ': ' : ''}${a.id || a.getAttribute('aria-label') || a.textContent.trim().slice(0, 25)}` })
const count = async (page, engine, until, shift) => { const path = []; for (let i = 1; i <= 60; i++) { await tab(page, engine, shift); path.push(await where(page)); if (await page.evaluate(until)) return { presses: i, path } } return { presses: null, path } }

await probe('names', async ({ page, base, see, expect }) => {
  const names = async () => ({ pane: (await page.locator('#styles').ariaSnapshot()).split('\n')[0], splitter: (await page.locator('insufferable-splitter[aria-controls=styles]').ariaSnapshot()).split('\n')[0] })
  const head = '<aside class="pane" id="styles" aria-labelledby="styles-title">'
  const change = (to) => (h) => { if (!h.includes(head)) throw new Error('dev/shell.html no longer holds ' + head); return h.replace(head, to) }
  for (const [how, rewrite, paneNamed, splitterNamed] of [
    ['as the page is, aria-labelledby on the tabs strip', null, true, true],
    ['aria-label="Styles" on the pane', change('<aside class="pane" id="styles" aria-label="Styles">'), true, false],
    ['no name on the pane (control)', change('<aside class="pane" id="styles">'), false, false],
  ]) {
    await open(page, base, rewrite)
    const got = await names(); see(how, got)
    expect(`${how}: pane, splitter named Styles`, [got.pane.includes('"Styles"'), got.splitter.includes('"Styles"')], [paneNamed, splitterNamed])
  }
})

// The link and its targets, written into the page before the elements settle.
const dress = (page, { link, tabindex, first }) => page.evaluate(({ link, tabindex, first }) => {
  document.querySelector('header.frame')?.remove()
  const main = document.querySelector('main'); main.id = 'doc'
  if (tabindex) main.tabIndex = -1
  if (first) main.insertAdjacentHTML('afterbegin', '<a id="first" href="#x">A first link in the document</a>')
  if (link) document.body.insertAdjacentHTML('afterbegin', '<a id="skip" href="#doc">Skip to the document</a>')
}, { link, tabindex, first })
const inDoc = () => !!document.activeElement.closest('main') && document.activeElement.tagName !== 'MAIN'

await probe('skip', async ({ page, base, engine, see, expect }) => {
  for (const [how, o] of [['no link (control)', {}], ['link', { link: true }], ['link, tabindex=-1', { link: true, tabindex: true }], ['link, a link first in main', { link: true, first: true }], ['link, a link first, tabindex=-1', { link: true, first: true, tabindex: true }]]) {
    await open(page, base); await dress(page, o); await settle(page)
    if (!o.link) { const c = await count(page, engine, inDoc); see(how, c); expect(`${how}: presses to the document`, c.presses, engine === 'firefox' ? 7 : 6); continue } // Firefox also stops on the pane that scrolls
    await tab(page, engine); await page.keyboard.press('Enter'); await settle(page)
    expect(`${how}: the first press reached the link`, await page.evaluate(() => location.hash), '#doc')
    const landed = await page.evaluate(() => ({ focus: document.activeElement.tagName + '#' + document.activeElement.id, ring: getComputedStyle(document.querySelector('main')).outlineStyle + ' ' + getComputedStyle(document.querySelector('main')).outlineWidth, hash: location.hash, pageY: scrollY }))
    await tab(page, engine); const next = await where(page)
    see(how, { ...landed, nextTab: next })
    expect(`${how}: next Tab is the document's first control`, next, o.first ? 'doc: first' : 'doc: Dark theme')
  }
  // A document already scrolled: does the link bring the pane back to its top?
  await open(page, base); await dress(page, { link: true, tabindex: true })
  await page.evaluate(() => { document.querySelector('main').insertAdjacentHTML('beforeend', '<div style="block-size:2000px;flex:none"></div>'); document.querySelector('main').scrollTop = 600 })
  await page.focus('#skip'); await page.keyboard.press('Enter'); await settle(page)
  const top = () => page.evaluate(() => [document.querySelector('main').scrollTop, scrollY])
  see('pane and page scroll after the link, from 600', await top()); await tab(page, engine); see('  after the next Tab', await top())
  for (const [how, button] of [['left overlay open', 'structure'], ['right overlay open', 'styles']]) {
    await page.setViewportSize({ width: 900, height: 700 }); await open(page, base); await dress(page, { link: true, tabindex: true }); await settle(page)
    await page.click(`button[aria-controls=${button}]`); await settle(page)
    const wasOpen = await page.$eval(`#${button}`, (p) => p.matches(':popover-open'))
    await page.focus('#skip'); await page.keyboard.press('Enter'); await settle(page)
    const stillOpen = await page.$eval(`#${button}`, (p) => p.matches(':popover-open'))
    await tab(page, engine)
    see(how, { wasOpen, openAfterSkip: stillOpen, focus: await where(page), covered: await page.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(); const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !(a === hit || a.contains(hit)) }) })
  }
})

await probe('back', async ({ page, base, engine, see }) => {
  await open(page, base); await dress(page, { link: true, tabindex: true })
  await page.focus('main button'); const back = await count(page, engine, () => !!document.activeElement.closest('#structure'), true)
  see('Shift+Tab from the first control of the document to the Structure pane', back)
  await page.focus('main button'); see('Tab forward from it, to the Styles pane', await count(page, engine, () => !!document.activeElement.closest('#styles')))
  await page.focus('main button'); see('Shift+Tab from it, to the skip link at the top', await count(page, engine, () => document.activeElement.id === 'skip', true))
  await page.evaluate(() => document.querySelector('main').insertAdjacentHTML('beforeend', Array.from({ length: 20 }, (_, i) => `<p><a id="l${i}" href="#x">Link ${i}</a></p>`).join('')))
  await page.focus('#l19'); see('from the 20th link of the document, back to Structure', (await count(page, engine, () => !!document.activeElement.closest('#structure'), true)).presses)
})

const source = readFileSync(new URL('../../../../tabularius/src/inspect/app.js', import.meta.url), 'utf8')
const parseRoute = source.match(/^export function parseRoute[\s\S]*?^}/m)[0].replace('export ', '')

await probe('hash', async ({ page, blank, see, expect }) => {
  const html = (remedy) => `<a id="skip" href="#main">Skip to the document</a><p id="shown"></p><main id="main" tabindex="-1"><a href="#/">in the document</a></main><script>
    const panels = [{ id: 'path' }, { id: 'node' }]; ${parseRoute}
    const route = () => { ${remedy === 'guard' ? "if (location.hash && !location.hash.startsWith('#/')) return;" : ''} const r = parseRoute(location.hash); shown.textContent = (r.path || '(root)') + ' · ' + r.panel }
    addEventListener('hashchange', route); route()
    ${remedy === 'click' ? "skip.addEventListener('click', (e) => { e.preventDefault(); main.focus() })" : ''}
  <\/script>`
  for (const [how, remedy, want] of [
    ['plain link (control)', '', { shown: '(root) · path', hash: '#main', afterReload: '(root) · path' }],
    ['router ignores a hash without "#/"', 'guard', { shown: 'fonts/a.ttf · node', hash: '#main', afterReload: '' }],
    ['click handler: preventDefault and focus()', 'click', { shown: 'fonts/a.ttf · node', hash: '#/fonts/a.ttf?panel=node', afterReload: 'fonts/a.ttf · node' }],
  ]) {
    await blank(html(remedy))
    await page.evaluate(() => { location.hash = '#/fonts/a.ttf?panel=node' }); await settle(page)
    await page.focus('#skip'); await page.keyboard.press('Enter'); await settle(page)
    const got = { shown: await page.textContent('#shown'), hash: await page.evaluate(() => location.hash) }
    const focus = await page.evaluate(() => document.activeElement.id + (document.activeElement.matches(':focus-visible') ? ' (ring)' : ''))
    await page.reload(); await settle(page); got.afterReload = await page.textContent('#shown')
    expect(how, got, want); see('  focus', focus)
  }
  // practical-pig: the state is written with replaceState and read once, at load.
  for (const [how, remedy] of [['state in the hash, plain link (control)', false], ['state in the hash, click handler', true]]) {
    await blank(`<a id="skip" href="#main">Skip to the document</a><main id="main" tabindex="-1">m</main><script>window.hidden_ = new URLSearchParams(location.hash.slice(1)).get('h');${remedy ? "skip.onclick = (e) => { e.preventDefault(); main.focus() }" : ''}<\/script>`)
    await page.evaluate(() => history.replaceState(null, '', '#h=walls,roof&m=3d'))
    await page.focus('#skip'); await page.keyboard.press('Enter'); await settle(page)
    const hash = await page.evaluate(() => location.hash); await page.reload()
    expect(how, [hash, await page.evaluate(() => hidden_)], remedy ? ['#h=walls,roof&m=3d', 'walls,roof'] : ['#main', null])
  }
  await blank('<a id="skip" href="#main">Skip</a><main id="main" tabindex="-1">m</main>')
  await page.focus('#skip'); await page.keyboard.press('Enter'); await settle(page)
  expect('no script: the link still moves the focus', await page.evaluate(() => document.activeElement.id), 'main')
})

await probe('fit', async ({ page, base, see }) => {
  const foot = () => page.evaluate(() => { const s = document.querySelector('insufferable-shell').getBoundingClientRect(); return { window: innerHeight, shellTop: Math.round(s.top), shellBottom: Math.round(s.bottom), pageOverflow: document.documentElement.scrollHeight - innerHeight, link: Math.round(document.getElementById('skip')?.getBoundingClientRect().height ?? 0) } })
  for (const [how, css] of [['dev page: body a column, shell flex:1', ''], ['as practical-pig and tabularius: shell block-size 100dvh', 'body > insufferable-shell { flex: none; block-size: 100dvh }']]) {
    await open(page, base); await dress(page, {}); if (css) await page.addStyleTag({ content: css })
    see(`${how}, no link`, await foot())
    await page.evaluate(() => document.body.insertAdjacentHTML('afterbegin', '<a id="skip" href="#doc">Skip to the document</a>'))
    see(`${how}, visible link`, await foot())
    await page.addStyleTag({ content: '#skip:not(:focus) { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap } #skip:focus { position: fixed; inset-block-start: 0; inset-inline-start: 0; z-index: 1; background: Canvas }' })
    see(`${how}, shown on focus only`, await foot())
    await page.focus('#skip'); see('  focused: link box', await page.$eval('#skip', (a) => { const r = a.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height), r.x, r.y] }))
  }
})
