// The exit check for the patches elements/records-*.patch: the kit's own pages, sheets and documents, as built in the tree this file stands in.
// It fails on the kit as shipped, which is its control. After `pnpm build`, name the patches that are in:
//   node specs/006-next-key/probes/element-records-pages.mjs table-membership table-sorting table-grid table-headings card empty chips
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const all = ['table-membership', 'table-sorting', 'table-grid', 'table-headings', 'card', 'empty', 'chips']
const named = process.argv.slice(2)
if (named.some((name) => !all.includes(name))) throw new Error(`Names it knows, each its own word: ${all.join(' ')}`)
const on = (name) => (named.length ? named : all).includes(name)
const block = (file, language, holds) => [...readFileSync(new URL(`../../../src/components/${file}`, import.meta.url), 'utf8').matchAll(/```(\w+)\n([\s\S]*?)```/g)].filter(([, l, t]) => l === language && t.includes(holds)).map(([, , t]) => t)[0] ?? ''

await probe('records: the pages', async ({ page, base, blank, engine, expect, ax }) => {
  const open = async (name) => { await page.goto(`${base}/dev/${name}.html`); await page.waitForTimeout(250) }
  const focus = () => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'page' : e.getAttribute('aria-label') ?? e.name ?? e.localName })

  if (on('table-membership')) {
    await open('table'); await page.locator('#reserved thead input').click()
    expect('table page: Select all takes', await page.$$eval('#reserved tbody input:checked', (a) => a.map((b) => b.ariaLabel)), ['Select order 51', 'Select order 52', 'Order 52 is reserved'])
    await page.locator('#reserved tbody input').nth(0).click()
    expect('  one taken back: mixed', await page.$eval('#reserved thead input', (b) => b.indeterminate), true)
  }
  if (on('table-sorting')) {
    await open('table')
    expect('table page: every sort button of an element has its type', await page.$$eval('insufferable-table th[aria-sort] > button', (a) => a.every((b) => b.getAttribute('type') === 'button')), true)
  }
  if (on('table-grid')) {
    await open('table')
    await page.addStyleTag({ content: '@media (width < 500px) { #worked tr > :nth-child(1) { display: none } }' })
    await page.setViewportSize({ width: 420, height: 800 }); await page.waitForTimeout(200)
    expect('table page, narrowed: the grid keeps a stop that shows', await page.$eval('#worked table [tabindex="0"]', (e) => e.checkVisibility()), true)
    await page.setViewportSize({ width: 1280, height: 800 })
  }
  if (on('table-headings')) {
    await open('table')
    const look = (selector) => page.$eval(selector, (e) => { const c = getComputedStyle(e); return [c.color, c.fontSize, c.fontWeight, c.fontFamily, c.borderBlockEndColor].join(' ') })
    expect('a row header looks as the cell beside it', await look('#variants th[scope=row]') === await look('#variants th[scope=row] + td'), true)
    expect('  and a column header does not', await look('#variants th[scope=col]') === await look('#variants td'), false)
    if (engine === 'chromium') expect('  the sort mark is in no name', /[\ue000-\uf8ff]/.test(JSON.stringify(await (await page.context().newCDPSession(page)).send('Accessibility.getFullAXTree').then(({ nodes }) => nodes.filter((n) => ['button', 'columnheader'].includes(n.role?.value)).map((n) => n.name?.value)))), false)
  }
  if (on('card')) {
    await open('card')
    expect('card page: the title is a link, and Share is named by it', [await page.$eval('#quince a', (a) => a.textContent), (await ax('.card')).includes('button "Share Quince paste"')], ['Quince paste', true])
  }
  if (on('empty')) {
    for (const width of [600, 280]) {
      await blank(`<div style="width:${width}px"><div class="empty"><h4>No</h4></div><div class="empty"><h6>No</h6></div></div>`)
      expect(`empty, ${width}px: h6 takes the colour of h4`, await page.$$eval('.empty > *', ([a, b]) => getComputedStyle(a).color === getComputedStyle(b).color), true)
    }
    // The place named for the focus, a heading, takes it only with a tabindex: with none it stays on the page.
    await blank('<h2 id="without">Recipes</h2><h2 id="with" tabindex="-1">Recipes</h2>')
    expect('empty: a heading takes the focus without, and with, tabindex="-1"', await page.evaluate(() => ['without', 'with'].map((id) => { document.activeElement.blur(); const heading = document.getElementById(id); heading.focus(); return document.activeElement === heading })), [false, true])
    expect("  and the document says so", readFileSync(new URL('../../../src/components/empty.md', import.meta.url), 'utf8').includes('tabindex="-1"'), true)
    await blank(block('empty.md', 'html', 'class="empty"')); await page.locator('.empty a').click()
    expect("  the document's action goes somewhere without a script", new URL(page.url()).pathname, '/recipes/new')
  }
  if (on('chips')) {
    await open('chips')
    const box = await page.$eval('#long-narrow', (ul) => { const r = ul.getBoundingClientRect(); return [...ul.querySelectorAll('button')].every((b) => b.getBoundingClientRect().right <= r.right + 1) })
    expect('chips page: long values stay in the narrow box', box, true)
    const list = page.locator('#picked button')
    await list.nth(2).focus(); await page.keyboard.press('Enter'); const one = await focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Enter')
    expect('  the last chip gone, the focus goes to', [one, await focus()], ['Remove Medlar', 'fruit'])
    await page.locator('#heard button').nth(0).focus(); await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.up('Enter')
    expect('  a held Enter removes one', await page.locator('#heard li').count(), 2)
    await blank(`<div id="pane" style="width:280px"><article class="card"><ul class="chips"><li><code>Quittenverarbeitungsgenossenschaftsversammlungsprotokoll</code> <button type="button">x</button></li></ul></article></div>`)
    expect('  and in a card', await page.evaluate(() => document.querySelector('.chips button').getBoundingClientRect().right <= document.getElementById('pane').getBoundingClientRect().right), true)
    for (const name of ['card', 'demo']) { await open(name); await page.locator('.chips button').nth(0).focus(); await page.keyboard.press('Enter'); expect(`${name} page: the focus goes on`, (await focus()).startsWith('Remove '), true) }
    await page.keyboard.press('Enter'); expect('  after the last, to the heading', await focus(), 'h2')
    // The document's example and its script, as printed, inside a form.
    const item = "document.querySelector(`button[value=${value}]`).closest('li')"
    const printed = async (remove, change = (script) => script) => {
      await blank(`<form>${block('chips.md', 'html', 'class="chips"')}<input name="add"></form><script>window.sent = 0; document.forms[0].addEventListener('submit', (event) => { event.preventDefault(); sent++ }); const field = document.querySelector('[name=add]'); const remove = (value) => { ${remove} }</script><script>${change(block('chips.md', 'js', '--remove'))}</script>`)
      await page.locator('.chips button').focus()
    }
    const outcome = async () => { await page.waitForTimeout(150); return [await page.locator('.chips li').count(), await focus(), await page.evaluate(() => sent)] }
    const hold = async () => { for (let n = 0; n < 4; n++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter') }
    await printed(`${item}.remove()`); await hold()
    expect("  the document's example, as printed, in a form, Enter held: chips left, focus, forms sent", await outcome(), [0, 'add', 0])
    await page.keyboard.press('Enter'); expect('    a fresh Enter in the field sends', await page.evaluate(() => sent), 1)
    await printed(`${item}.remove()`, (script) => script.replace('event.target === field || ', '')); await hold()
    expect('    without the field in the guard (control)', (await outcome())[2] > 0, true)
    await printed("document.getElementById('declarations').remove()"); await page.keyboard.press('Enter')
    expect('    the empty list is not drawn: focus', (await outcome())[1], 'add')
    await printed(`return new Promise((done) => setTimeout(() => { ${item}.remove(); done() }, 60))`, (script) => script.replace('({ command, source }) =>', 'async ({ command, source }) =>').replace('remove(source.value)', 'await remove(source.value)')); await page.keyboard.press('Enter')
    expect('    the answer comes later, awaited: chips left, focus', (await outcome()).slice(0, 2), [0, 'add'])
  }
}, { viewport: { width: 1280, height: 800 } })
