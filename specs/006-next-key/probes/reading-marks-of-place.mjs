// Marks of place: an unreachable "previous", aria-current on four hosts, two navigations, previous and next by title.
import { tmpdir } from 'node:os'
import { probe } from './browser.mjs'

const icons = '<script type="module" src="/dist/components/icon.js"></script>'
const icon = '<insufferable-icon name="chevron-left"></insufferable-icon>'
const item = {
  published: `<a href="?p=1" aria-label="Previous page" aria-disabled="true">${icon}</a>`,
  nohref: `<a aria-label="Previous page" aria-disabled="true">${icon}</a>`,
  omitted: null,
  disabled: `<button aria-label="Previous page" disabled>${icon}</button>`,
}
const pager = (prev) => `${icons}<nav aria-label="Pagination"><ul class="pagination">${prev ? `<li>${prev}</li>` : ''}<li><a href="?p=1" aria-current="page">1</a></li><li><a href="?p=2">2</a></li></ul></nav>`

// Chromium's own tree, as [role, name, states] of the nodes that are not ignored.
async function tree(page, roles) {
  const c = await page.context().newCDPSession(page)
  const { nodes } = await c.send('Accessibility.getFullAXTree')
  await c.detach()
  return nodes.filter((n) => !n.ignored && roles.includes(n.role?.value)).map((n) => [n.role.value, n.name?.value ?? '', Object.fromEntries((n.properties ?? []).filter((p) => ['disabled', 'focusable', 'expanded', 'current'].includes(p.name)).map((p) => [p.name, p.value.value]))])
}
const look = (page, selector) => page.$$eval(selector, (all) => all.map((e) => { const s = getComputedStyle(e); return { text: e.textContent.trim() || e.getAttribute('aria-label'), current: e.getAttribute('aria-current'), color: s.color, bg: s.backgroundColor, weight: s.fontWeight, line: s.textDecorationLine, cursor: s.cursor } }))

await probe('marks of place', async ({ page, base, engine, blank, see, expect, ax }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const active = () => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'body' : e.getAttribute('aria-label') || e.textContent.trim() })

  console.log('\n -- 1. no previous page')
  for (const [name, prev] of Object.entries(item)) {
    await blank(pager(prev))
    await page.waitForFunction(() => customElements.get('insufferable-icon'))
    const first = 'ul.pagination li:first-child > *'
    see(`${name} drawn`, prev ? (await look(page, first))[0] : 'nothing; row starts at "1"')
    if (prev) {
      await page.hover(first, { force: true })
      see(`${name} hovered`, (await look(page, first))[0])
    }
    await page.mouse.move(600, 600)
    const stops = []
    for (let i = 0; i < 3; i++) { await page.keyboard.press(tab); stops.push(await active()) }
    see(`${name} Tab stops`, stops)
    if (engine === 'chromium') see(`${name} tree`, (await tree(page, ['link', 'button', 'generic'])).filter((n) => n[1] === 'Previous page' || (n[0] !== 'generic' && n[1] !== '2' && n[1] !== '1')))
    else see(`${name} ariaSnapshot (Playwright's own)`, await ax('ul.pagination'))
    if (!prev) continue
    const box = await page.locator(first).boundingBox()
    const at = [box.x + box.width / 2, box.y + box.height / 2]
    const outcome = async (label, act) => {
      await blank(pager(prev))
      const opened = []
      const on = (p) => opened.push(p)
      page.context().on('page', on)
      await act()
      await page.waitForTimeout(700)
      page.context().off('page', on)
      see(`${name} ${label}`, { url: page.url().replace(base, ''), newPages: opened.map((p) => p.url().replace(base, '')) })
      for (const p of opened) await p.close()
    }
    await outcome('click', () => page.mouse.click(...at))
    await outcome('Enter', async () => { await page.locator(first).focus(); await page.keyboard.press('Enter') })
    await outcome('modifier click', async () => { await page.keyboard.down('Meta'); await page.mouse.click(...at); await page.keyboard.up('Meta') })
    await outcome('middle click', () => page.mouse.click(...at, { button: 'middle' }))
  }

  console.log('\n -- 2. aria-current on four hosts')
  await blank(`<nav aria-label="Breadcrumb"><ol class="breadcrumb" id="bc"><li><a href="#a">Notebook</a></li><li><a href="#b" aria-current="page">Quince paste</a></li></ol></nav>
    <nav aria-label="Pagination"><ul class="pagination" id="pg"><li><a href="#1">1</a></li><li><a href="#2" aria-current="page">2</a></li></ul></nav>
    <nav aria-label="Site"><ul id="site"><li><a href="#h">Home</a></li><li><a href="#p" aria-current="page">Preserves</a></li></ul></nav>
    <ol id="steps"><li><a href="#c">Basket</a></li><li><a href="#d" aria-current="step">Address</a></li><li>Payment</li></ol>
    <ol id="textsteps"><li>Basket</li><li aria-current="step">Address</li><li>Payment</li></ol>
    <ol class="breadcrumb" id="bcstep"><li><a href="#c">Basket</a></li><li><a href="#d" aria-current="step">Address</a></li></ol>
    <ul class="pagination" id="pgstep"><li><a href="#1">1</a></li><li><a href="#2" aria-current="step">2</a></li></ul>`)
  for (const id of ['bc', 'pg', 'site', 'steps', 'textsteps', 'bcstep', 'pgstep']) see(id, (await look(page, `#${id} ${id === 'textsteps' ? 'li' : 'a'}`)).map(({ cursor, ...rest }) => rest))
  if (engine === 'chromium') {
    see('tree: which nodes carry a current state', (await tree(page, ['link', 'listitem'])).map((n) => [n[0], n[1], n[2]]))
    const c = await page.context().newCDPSession(page)
    const { nodes } = await c.send('Accessibility.getFullAXTree')
    see('property names seen anywhere in the tree', [...new Set(nodes.flatMap((n) => (n.properties ?? []).map((p) => p.name)))])
    see('aria-current anywhere in the CDP answer', /aria-?current|"current"/i.test(JSON.stringify(nodes)))
  }
  see('site ariaSnapshot (Playwright\'s own)', await ax('nav[aria-label=Site]'))

  console.log('\n -- 3. two navigations, and the breadcrumb mark')
  for (const [a, b] of [['Notebook', 'Notebook'], ['Notebook actions', 'Notebook sections']]) {
    await blank(`<nav aria-label="${a}"><a href="#a">Home</a></nav><nav aria-label="${b}"><a href="#b">Recipes</a></nav>`)
    if (engine === 'chromium') see(`names ${a} / ${b}`, await tree(page, ['navigation']))
  }
  const trail = (extra) => `<style>${extra}</style><nav aria-label="Breadcrumb"><ol class="breadcrumb"><li><a href="#a">Notebook</a></li><li><a href="#b">Recipes</a></li><li><a href="#c" aria-current="page">Quince paste</a></li></ol></nav>`
  for (const [label, css] of [['the kit', ''], ['control: mark on the link, no alt text', "ol.breadcrumb a::after { content: ' >>' }"]]) {
    await blank(trail(css))
    if (engine === 'chromium') see(label, await tree(page, ['link', 'StaticText', 'ListMarker']))
    else see(label, await ax('nav'))
  }
  await page.goto(`${base}/dev/demo.html`)
  await page.waitForFunction(() => customElements.get('insufferable-tabs') && customElements.get('insufferable-menu'))
  if (engine === 'chromium') {
    see('demo.html: navigation and tablist nodes', await tree(page, ['navigation', 'tablist']))
  }
  see('demo.html: links inside its nav', await page.$$eval('header nav a', (a) => a.length))
  see('demo.html: nav ariaSnapshot (Playwright\'s own)', await ax('header nav'))

  console.log('\n -- 5. previous and next by title')
  for (const dir of ['ltr', 'rtl']) {
    for (const [label, html] of [
      ['bare nav', '<nav aria-label="Recipes"><a href="#p" rel="prev">Membrillo</a> <a href="#n" rel="next">Rosehip jelly</a></nav>'],
      ['list with words', '<nav aria-label="Recipes"><ul><li>Previous: <a href="#p" rel="prev">Membrillo</a></li><li>Next: <a href="#n" rel="next">Rosehip jelly</a></li></ul></nav>'],
      ['Arabic titles, arrows', '<nav aria-label="Recipes"><a href="#p">← معجون السفرجل</a> <a href="#n">مربى الورد →</a><br><a href="#p">‹ معجون السفرجل</a> <a href="#n">مربى الورد ›</a></nav>'],
      ['arrows ← → and ‹ ›', '<nav aria-label="Recipes"><a href="#p">← Membrillo</a> <a href="#n">Rosehip jelly →</a><br><a href="#p">‹ Membrillo</a> <a href="#n">Rosehip jelly ›</a></nav>'],
    ]) {
      await blank(`<div dir="${dir}">${html}</div>`)
      see(`${dir} ${label}: links by x`, await page.$$eval('nav a', (a) => a.map((e) => [e.textContent, Math.round(e.getBoundingClientRect().x), Math.round(e.getBoundingClientRect().y)])))
      if (engine === 'chromium') see(`${dir} ${label}: tree`, (await tree(page, ['link'])).map((n) => n[1]))
      await page.locator('nav').screenshot({ path: `${process.env.SHOTS ?? tmpdir()}/${engine}-${dir}-${label.split(' ')[0]}.png` })
    }
  }
})
