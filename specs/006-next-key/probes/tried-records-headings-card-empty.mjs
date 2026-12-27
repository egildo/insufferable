// The proposals for table headings, card and empty, each seen on the kit as shipped and with the patches.
import { probe } from './browser.mjs'
import { patched, file } from './tried-records-lib.mjs'

const block = (path, language, holds) => [...file(path).matchAll(/```(\w+)\n([\s\S]*?)```/g)].find(([, l, t]) => l === language && t.includes(holds))[2]

await probe('records: headings, card, empty', async ({ page, base, blank, see, expect, ax, engine }) => {
  const settle = () => page.waitForTimeout(250)
  const style = (selector, ...props) => page.$eval(selector, (e, props) => props.map((p) => getComputedStyle(e)[p]), props)
  for (const on of [false, true]) {
    console.log(` == ${on ? 'patched' : 'shipped'}`)
    await patched(page, base, on)

    // table headings, the case as written
    await blank(`<table><thead><tr><th scope="col">Variety</th><th scope="col">Kilograms</th></tr></thead>
      <tbody><tr><th scope="row">Vranja</th><td>4</td></tr><tr><th>Bare</th><td>5</td></tr></tbody></table>
      <style>.quiet th[scope=row] { color: var(--ins-color-text-2); font: var(--ins-typography-label) }</style>`)
    const props = ['fontSize', 'fontWeight', 'color', 'borderBlockEndColor', 'textAlign']
    const [name, cell, column, bare] = [await style('tbody th[scope=row]', ...props), await style('tbody td', ...props), await style('thead th', ...props), await style('tbody tr + tr th', ...props)]
    see('row header', name); see('cell', cell); see('column header', column)
    expect('row header looks as its cell', JSON.stringify(name) === JSON.stringify(cell), on)
    expect('  column header still differs (control)', JSON.stringify(column) !== JSON.stringify(cell), true)
    expect('  th with no scope keeps the header look', JSON.stringify(bare) === JSON.stringify(column), true)
    const tops = await page.$$eval('tbody tr:first-child > *', (all) => all.map((c) => { const r = document.createRange(); r.selectNodeContents(c); const b = r.getBoundingClientRect(); return Math.round(b.bottom * 10) / 10 }))
    see('bottom of the text, row header and cell', tops)
    await page.evaluate(() => document.body.classList.add('quiet'))
    expect("  the document's way back to a quiet name works", JSON.stringify((await style('tbody th[scope=row]', 'fontSize', 'color'))) === JSON.stringify(await style('thead th', 'fontSize', 'color')), true)

    // the sort mark in the name; calendar as the neighbour
    await page.goto(`${base}/dev/table.html`); await settle()
    const pua = /[\ue000-\uf8ff]/
    see('glyph in the ARIA snapshot (Playwright computes the name)', pua.test(await ax('#anatomy table')))
    if (engine === 'chromium') {
      const { nodes } = await (await page.context().newCDPSession(page)).send('Accessibility.getFullAXTree')
      expect('  glyph in no button or header name (the engine)', pua.test(JSON.stringify(nodes.filter((n) => ['button', 'columnheader'].includes(n.role?.value)).map((n) => n.name?.value))), !on)
    }
    expect('  the mark is still drawn', await page.$eval('th[aria-sort=ascending] > button', (b) => [getComputedStyle(b, '::after').content.startsWith('"\uea25"'), getComputedStyle(b, '::after').fontSize !== '0px']), [true, true])
    for (const width of [320]) {
      await page.setViewportSize({ width, height: 800 })
      see(`table page at ${width}px: width of the page`, await page.evaluate(() => document.documentElement.scrollWidth))
      await page.setViewportSize({ width: 1280, height: 800 })
    }
    await page.goto(`${base}/dev/calendar.html`); await settle()
    see('calendar th and td', await page.$$eval('insufferable-calendar th, insufferable-calendar td', (all) => [...new Set(all.map((c) => { const s = getComputedStyle(c); return [c.localName, s.fontSize, s.color].join(' ') }))]))

    // card: the document's example (patched) against the page as shipped
    await page.goto(`${base}/dev/card.html`); await settle()
    see('first card', await ax('.card'))
    if (on) {
      await blank(`<form action="/sent">${block('src/components/card.md', 'html', 'share-paste')}</form>`)
      expect('card example: name of Share', (await ax('.card')).includes('button "Share Quince paste"'), true)
      see('  the whole card', await ax('.card'))
      await page.getByRole('button').click(); await settle()
      expect('  Share sends nothing in a form', new URL(page.url()).pathname, '/blank.html')
      see('  title link colour, decoration, size; a plain h2', [await style('.card h2 a', 'color', 'textDecorationLine', 'fontSize'), await style('.card h2', 'color')])
      await page.getByRole('link').click()
      expect('  the title leads somewhere', new URL(page.url()).pathname, '/recipes/paste')
      // the same document's sentence about counting, followed by a stranger
      const card = '<li><article class="card">A</article></li>'
      await blank(`<ul class="cards">${card}${card}</ul>`)
      see('card.md, “ul, li, article”: list-style, indent, margin', await style('ul', 'listStyleType', 'paddingInlineStart', 'marginBlockStart'))
    }

    // empty: levels
    for (const width of [600, 280]) {
      await blank(`<div style="width:${width}px">${[2, 4, 5, 6].map((n) => `<div class="empty"><h${n}>No</h${n}><p>words</p></div>`).join('')}</div>`)
      const look = await page.$$eval('.empty > :first-child', (all) => all.map((h) => { const s = getComputedStyle(h); return [h.localName, s.fontSize, s.fontWeight, s.color].join(' ') }))
      see(`empty ${width}px`, look)
      const rest = (s) => s.slice(3)
      expect('  h5 and h6 look as h4', [rest(look[2]) === rest(look[1]), rest(look[3]) === rest(look[1])], [on, on])
    }
    // empty: the document's action, and the button neighbour
    await page.goto(`${base}/dev/empty.html`); await settle()
    see('empty page buttons: type, height, width', await page.$$eval('.empty button', (all) => all.map((b) => [b.type, Math.round(b.getBoundingClientRect().height), Math.round(b.getBoundingClientRect().width)].join(' '))))
    if (on) {
      await blank(block('src/components/empty.md', 'html', 'class="empty"'))
      see('document example: link colour, size; paragraph colour', [await style('.empty a', 'color', 'fontSize'), await style('.empty p', 'color')])
      see('  link target height', await page.$eval('.empty a', (a) => Math.round(a.getBoundingClientRect().height)))
      await page.locator('.empty a').click()
      expect('  the action works with no script', new URL(page.url()).pathname, '/recipes/new')
      // “move the focus to the field that adds, else to the list's own heading”
      await blank('<h2>Recipes</h2><ul><li><button>Remove</button></li></ul>')
      await page.focus('button')
      expect('  after the list is replaced the focus is on the page (the case)', await page.evaluate(() => { document.querySelector('ul').outerHTML = '<div class="empty"><h3>No recipes yet</h3></div>'; return document.activeElement.localName }), 'body')
      expect("  moving it to the list's own heading, as written", await page.evaluate(() => { document.querySelector('h2').focus(); return document.activeElement.localName }), 'body')
      expect('  with tabindex="-1" added (control)', await page.evaluate(() => { const h = document.querySelector('h2'); h.tabIndex = -1; h.focus(); return document.activeElement.localName }), 'h2')
    }
  }
}, { viewport: { width: 1280, height: 800 } })
