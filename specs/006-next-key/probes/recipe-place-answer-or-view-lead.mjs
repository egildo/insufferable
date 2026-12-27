// Runs the markup of recipes/place-answer-or-view.md itself, taken out of the file. Each piece has a control that must come out the other way.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const recipe = readFileSync(new URL('../recipes/place-answer-or-view.md', import.meta.url), 'utf8').replaceAll('/node_modules/insufferable/dist', '/dist')
const [plain, strip, memory, draw, trail, pages, menu] = [...recipe.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1])
const mark = recipe.match(/```css\n([\s\S]*?)```/)[1]
const lists = /  <h2>By variety<\/h2>[\s\S]*?(?=  <h2>Export)/
const kit = (script) => plain.replace(lists, () => `${strip}${script}<p><a id="within" href="#end">End</a></p>`).replace('</main>', '<p id="end" style="margin-block-start: 1500px">End</p></main>')
const push = memory.replace('location.replace(new URL(address(event.source), location))', 'location.hash = address(event.source)')
const wait = (page, ms = 300) => page.waitForTimeout(ms)

const serve = async (page) => {
  const world = {}
  await page.context().route('**/{pantry,recipes,export}*', (route) => route.fulfill({ contentType: 'text/html', body: new URL(route.request().url()).pathname === '/pantry' ? world.html : '<!doctype html><title>Other</title><h1>Other</h1>' }))
  return world
}

await probe('the plain page', async ({ page, base, see, expect }) => {
  const world = await serve(page)
  const looks = (selector) => page.$eval(selector, (a) => { const s = getComputedStyle(a); return [s.fontWeight, s.textDecorationLine] })
  for (const [name, html, differs] of [['with its line of CSS', plain, true], ['control, without', plain.replace(/  nav \[aria-current\].*\n/, ''), false]]) {
    world.html = html; await page.goto(`${base}/pantry`)
    expect(`${name}: the current link looks different`, JSON.stringify(await looks('nav a')) !== JSON.stringify(await looks('nav [aria-current]')), differs)
  }
  world.html = plain; await page.goto(`${base}/pantry`)
  await page.fill('#q', 'quince'); await page.press('#q', 'Enter'); await page.waitForURL('**q=*')
  expect('the search has an address', page.url().replace(base, ''), '/pantry?q=quince')
  await page.check('[value=pantry]'); await page.click('text=Export >> nth=-1'); await page.waitForURL('**/export*')
  expect('the answer is sent', page.url().replace(base, ''), '/export?part=pantry')
  await page.goBack(); await wait(page); see('Back: the choice', await page.$eval(':checked', (i) => i.value))
}, { viewport: { width: 320, height: 700 } })

await probe('tabs that remember', async ({ page, base, engine, see, expect }) => {
  const world = await serve(page)
  const state = () => page.evaluate(() => ({ tab: document.querySelector('[aria-selected=true]').value, shown: [...document.querySelectorAll('section')].filter((s) => !s.hidden).map((s) => s.id).join(), hash: location.hash, focus: document.activeElement.value ?? document.activeElement.localName }))
  const ready = async () => { await page.waitForFunction(() => document.querySelector('[role=tab]')); await wait(page) }
  const steps = () => page.evaluate(() => history.length)
  for (const [name, script, gained, remembers] of [['the lines', memory, 0, true], ['control, location.hash', push, 3, true], ['control, no lines', '', 0, false]]) {
    world.html = kit(script)
    await page.goto(`${base}/recipes`); await page.goto(`${base}/pantry`); await ready()
    const before = await steps()
    await page.focus('[aria-selected=true]')
    for (let i = 0; i < 3; i++) { await page.keyboard.press('ArrowRight'); await wait(page, 150) }
    expect(`${name}: after three arrows`, await state(), { tab: 'date', shown: 'by-date', hash: remembers ? '#order=date' : '', focus: 'date' })
    expect(`${name}: steps for Back`, (await steps()) - before, gained)
    if (name.includes('hash')) { await page.goBack(); await wait(page); expect(`${name}: Back leaves the keyboard on a tab not selected`, await state().then((s) => [s.tab, s.focus]), ['variety', 'date']); continue }
    await page.reload(); await ready(); expect(`${name}: reload`, (await state()).tab, remembers ? 'date' : 'variety')
    if (!remembers) continue
    await page.click('#within'); await wait(page); expect(`${name}: a link within the page leaves the tab`, [(await state()).tab, (await state()).hash], ['date', '#end'])
    await page.goto(`${base}/pantry#order=variety`); await wait(page); expect(`${name}: an address pasted in the same window`, (await state()).shown, 'by-variety')
    await page.goto(`${base}/pantry#order=nothing`); await wait(page); expect(`${name}: an address naming no tab`, (await state()).shown, 'by-variety')
    await page.click('[value=date]'); await wait(page); await page.click('nav a'); await page.waitForURL('**/recipes'); await page.goBack(); await ready(); expect(`${name}: leaves and returns`, (await state()).shown, 'by-date')
    await page.goto(`${base}/recipes`); await page.goto(`${base}/pantry`); await ready(); await page.click('[value=date]'); await wait(page); await page.goBack(); await wait(page); expect(`${name}: Back leaves the page`, page.url().replace(base, ''), '/recipes')
  }
}, { viewport: { width: 600, height: 700 } })

await probe('marks, the previous page and the menu', async ({ page, base, see, expect }) => {
  const world = await serve(page)
  const put = async (html) => { world.html = html; await page.goto(`${base}/pantry`); await wait(page) }
  const sheet = '<link rel="stylesheet" href="/dist/insufferable.css">'
  const number = async () => page.$eval('.pagination [aria-current]', (a) => getComputedStyle(a).color)
  const bare = plain.replace(/<style>[\s\S]*?<\/style>/, `${sheet}STYLE`).replace('</main>', `${pages}</main>`)
  await put(bare.replace('STYLE', '')); const kits = await number()
  await put(bare.replace('STYLE', `<style>${mark}</style>`)); expect('the named rule leaves the page numbers alone', (await number()) === kits, true)
  expect('and marks the link', await page.$eval('nav[aria-label=Notebook] [aria-current]', (a) => getComputedStyle(a).textDecorationLine), 'none')
  await put(bare.replace('STYLE', '<style>nav [aria-current] { color: inherit; font-weight: bold; text-decoration: none }</style>')); expect('control, the broad rule repaints them', (await number()) === kits, false)
  await put(bare.replace('STYLE', '').replace('<main>', () => `${trail}<main>`))
  expect('the trail: its last link keeps the page', await page.$eval('.breadcrumb [aria-current]', (a) => [a.pathname, a.hash]), ['/pantry', ''])
  const drawn = () => page.$eval('#jars', (u) => getComputedStyle(u).display)
  for (const [name, html, turns] of [['the markup', draw, 'grid'], ['control, without its rule', draw.replace(/<style>[\s\S]*?<\/style>/, ''), 'block']]) {
    await put(bare.replace('STYLE', '').replace('<main>', () => `${html}<main>`))
    const first = await drawn(); await page.check('[value=grid]')
    expect(`List or Grid, ${name}: one list, drawn anew`, [first, await drawn(), await page.locator('#jars').count()], ['block', turns, 1])
  }
  const previous = '[aria-label="Previous page"]'
  for (const [name, html, goes] of [['the markup', bare, false], ['control, with its href', bare.replace('<a role="link"', '<a href="?page=1"'), true]]) {
    await put(html.replace('STYLE', '')); await page.click(previous, { force: true }); await wait(page, 500)
    expect(`previous page, ${name}: leads somewhere`, page.url().endsWith('?page=1'), goes)
  }
  const essay = menu.replace('#site-menu:not(:popover-open) { all: unset; display: block }', '#site-menu { display: block; position: static }')
  const always = menu.replace(':not(:popover-open)', '')
  for (const [name, html, ground] of [['the rule', menu, true], ['control, undone while open too', always, false]]) {
    await page.setViewportSize({ width: 390, height: 700 }); await put(plain.replace(/<style>[\s\S]*?<\/style>/, sheet).replace('<main>', () => `${html}<main>`))
    await page.click('[popovertarget]'); await page.setViewportSize({ width: 844, height: 390 }); await wait(page)
    expect(`opened, then the phone turned, ${name}: open, on a ground of its own`, await page.$eval('#site-menu', (n) => [n.matches(':popover-open'), getComputedStyle(n).backgroundColor !== 'rgba(0, 0, 0, 0)']), [true, ground])
    await page.keyboard.press('Escape'); await wait(page); expect(`and Escape, ${name}: in the page, no longer a popover`, await page.$eval('#site-menu', (n) => [n.matches(':popover-open'), n.checkVisibility(), getComputedStyle(n).position]), [false, true, 'static'])
  }
  for (const [name, html, same] of [['the rule', menu, true], ['control, the essay\'s', essay, false]]) {
    const box = () => page.$eval('#site-menu', (n) => { const r = n.getBoundingClientRect(); return [r.x, r.width, getComputedStyle(n).borderTopStyle].join() })
    const at = (h) => plain.replace(/<style>[\s\S]*?<\/style>/, sheet).replace('<main>', () => `${h}<main>`)
    await page.setViewportSize({ width: 1000, height: 700 })
    await put(at(html.replace(' popover ', ' ').replace(/<style>[\s\S]*?<\/style>/, ''))); const want = await box()
    await put(at(html)); expect(`menu in a wide window, ${name}: as if it were never a popover`, (await box()) === want, same)
    await page.setViewportSize({ width: 320, height: 700 }); await put(at(html))
    expect(`${name}: folded at 320`, await page.isVisible('#site-menu'), false)
    await page.click('[popovertarget]'); expect(`${name}: opens`, await page.isVisible('#site-menu'), true)
    expect(`${name}: no sideways scroll`, await page.evaluate(() => document.documentElement.scrollWidth), 320)
  }
}, { viewport: { width: 1000, height: 700 } })
