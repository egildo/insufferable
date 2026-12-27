// A row's own header, and the sort mark in the sort button's name.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'
import { contrast } from '../../../src/color.ts'

const sheet = readFileSync(new URL('../../../dist/insufferable.css', import.meta.url), 'utf8')
const swap = (text, from, to) => {
  if (!text.includes(from)) throw new Error(`not in the sheet: ${from}`)
  return text.replace(from, to)
}
// The two candidate rules, applied to a copy of the built sheet.
const rowAsCell = swap(sheet, '\n  th {\n    color: var(--ins-table-header-color', '\n  th:not(:where([scope=row])) {\n    color: var(--ins-table-header-color')
let quiet = sheet
for (const glyph of ['\\eb1d', '\\ea25', '\\ea16']) quiet = swap(quiet, `content: '${glyph}';`, `content: '${glyph}';\n        content: '${glyph}' / '';`)
const loudCrumb = swap(sheet, "content: '\\ea61' / '';", "content: '\\ea61';")

const out = process.env.SHOTS
const hex = (rgb) => '#' + rgb.match(/\d+/g).slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('')

await probe('table headings', async ({ page, base, engine, see, expect, blank }) => {
  let served = sheet
  await page.route('**/dist/insufferable.css', (route) => route.fulfill({ contentType: 'text/css', body: served }))
  const pageAt = async (scheme) => {
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto(`${base}/specs/006-next-key/notes/elements/table-headings.html`)
    await page.waitForFunction(() => customElements.get('insufferable-table'))
    await page.evaluate(() => document.fonts.ready)
  }
  const measure = (selector) => page.$eval(selector, (cell) => {
    const mark = document.createElement('span')
    mark.style.cssText = 'display:inline-block;inline-size:0;block-size:0'
    cell.prepend(mark)
    const baseline = Math.round((mark.getBoundingClientRect().top - cell.getBoundingClientRect().top) * 10) / 10
    mark.remove()
    const s = getComputedStyle(cell)
    return { color: s.color, size: s.fontSize, weight: s.fontWeight, line: s.borderBlockEndColor, baseline }
  })

  console.log(' -- the row header beside its cell')
  for (const scheme of ['light', 'dark']) {
    await pageAt(scheme)
    for (const v of ['a', 'b', 'c']) {
      const th = await measure(`#${v} .store tbody tr:first-child th`)
      const td = await measure(`#${v} .store tbody tr:first-child td:nth-child(3)`)
      see(`${scheme} ${v} th`, th)
      see(`${scheme} ${v} td`, td)
      expect(`${v} same line under both`, th.line === td.line, v !== 'a')
      expect(`${v} same colour`, th.color === td.color, v !== 'a')
      expect(`${v} baselines agree`, th.baseline === td.baseline, v !== 'a')
    }
    expect('shipped: a row header is drawn as a column header', (({ baseline, ...rest }) => rest)(await measure('#a .store tbody th')), (({ baseline, ...rest }) => rest)(await measure('#a .store thead th:nth-child(3)')))
    const chosen = await page.$eval('#a .store tbody tr:nth-child(2)', (row) => [getComputedStyle(row).backgroundColor, getComputedStyle(row.querySelector('th')).color, getComputedStyle(row.querySelector('td:nth-child(3)')).color])
    if (chosen.every((c) => c.startsWith('rgb'))) see(`${scheme} chosen row, contrast on the tint: header, cell`, [chosen[1], chosen[2]].map((c) => contrast(hex(c), hex(chosen[0])).toFixed(2)))
    else see(`${scheme} chosen row colours`, chosen)
    if (out && engine === 'chromium') await page.screenshot({ path: `${out}/headings-${scheme}.png`, fullPage: true })
  }

  console.log(' -- 320 px')
  await page.setViewportSize({ width: 320, height: 700 })
  await pageAt('light')
  for (const v of ['a', 'b', 'c']) {
    see(`${v} name column, table width, box width`, await page.$eval(`#${v} .store`, (host) => [host.querySelector('tbody th').offsetWidth, host.querySelector('table').offsetWidth, host.clientWidth]))
    see(`${v} long name row height`, await page.$eval(`#${v} .store tbody tr:nth-child(2)`, (row) => row.offsetHeight))
  }
  if (out && engine === 'chromium') await page.screenshot({ path: `${out}/headings-320.png`, fullPage: true })
  await page.setViewportSize({ width: 900, height: 700 })

  console.log(' -- which selector finds which header')
  await blank(`<table id="nobody"><tr><th scope="col" data-is="column, no thead">A<th scope="col" data-is="column, no thead">B<tr><th scope="row" data-is="row">r<td>1</table>
    <table><thead><tr><td><th scope="col" data-is="column after a corner td">B</thead><tbody>
      <tr><th scope="rowgroup" colspan="2" data-is="rowgroup">g</tr><tr><th data-is="row, no scope">r<td>1<tr><th scope="ROW" data-is="row, in capitals">r<td>1</tbody>
      <tfoot><tr><th scope="row" data-is="row in tfoot">t<td>1</tfoot></table>`)
  await page.evaluate(() => {
    const table = document.body.appendChild(document.createElement('table'))
    const row = table.appendChild(document.createElement('tr'))
    const th = row.appendChild(document.createElement('th'))
    th.scope = 'row'; th.textContent = 's'; th.dataset.is = 'row, script, no tbody'
    row.appendChild(document.createElement('td'))
  })
  const found = (selector) => page.$$eval('th', (all, selector) => [...new Set(all.filter((th) => th.matches(selector)).map((th) => th.dataset.is))], selector)
  for (const s of ['tbody th', 'th[scope=row]', ':is(tbody, tfoot) th', 'tr:has(> td) > th']) see(s, await found(s))
  expect('tbody th takes a column heading written without thead', (await found('tbody th')).includes('column, no thead'), true)
  expect('tbody th misses a script-built row', (await found('tbody th')).includes('row, script, no tbody'), false)
  expect('th[scope=row]', await found('th[scope=row]'), ['row', 'row, in capitals', 'row in tfoot', 'row, script, no tbody'])
  expect('tr:has(> td) takes a column header after a corner cell', (await found('tr:has(> td) > th')).includes('column after a corner td'), true)

  console.log(' -- the candidate rule, on the built sheet')
  const styles = (selector) => page.$eval(selector, (e) => { const s = getComputedStyle(e); return [s.color, s.font, s.letterSpacing, s.borderBlockEndColor, s.textAlign, s.paddingBlockStart] })
  const fixture = '<div class="panel"><table><thead><tr><th scope="col">K</th></tr></thead><tbody><tr><th scope="row">r</th><td>1</td></tr></tbody></table></div>'
  await blank(fixture)
  const head = await styles('thead th')
  served = rowAsCell
  await blank(fixture)
  expect('row header equals its cell', await styles('tbody th'), await styles('tbody td'))
  expect('column header unchanged', await styles('thead th'), head)
  const tabularius = '<style>.panel th[scope="row"] { padding-block: 0; border-color: var(--ins-color-line); vertical-align: middle }</style>'
  await blank(tabularius + fixture)
  const [line, pad] = await page.$eval('tbody th', (e) => [getComputedStyle(e).borderBlockEndColor, getComputedStyle(e).paddingBlockStart])
  expect('Tabularius: its padding still wins', pad, '0px')
  expect('Tabularius: its line colour now says what the kit says', line, (await styles('tbody td'))[3])
  served = sheet
  await blank(tabularius + fixture)
  expect('Tabularius today: its line colour wins over the kit', await page.$eval('tbody th', (e) => getComputedStyle(e).borderBlockEndColor), line)

  console.log(' -- the sort mark')
  const after = (selector) => page.$eval(selector, (e) => getComputedStyle(e, '::after').content)
  const names = async () => {
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    await cdp.detach()
    const show = (t) => [...t].map((c) => c.charCodeAt(0) > 126 ? `\\u${c.charCodeAt(0).toString(16)}` : c).join('')
    return nodes.filter((n) => !n.ignored && ['button', 'columnheader'].includes(n.role?.value) && /Variety|Picked|Kilograms/.test(n.name?.value ?? '')).map((n) => `${n.role.value} ${show(n.name.value)}`)
  }
  const drawn = {}
  for (const [label, body] of [['shipped', sheet], ['alt', quiet], ['no mark', swap(sheet, "content: '\\eb1d';", "content: '';")]]) {
    served = body
    await pageAt('light')
    const buttons = page.locator('#a .store thead button')
    drawn[label] = []
    for (let i = 0; i < 3; i++) drawn[label].push((await buttons.nth(i).screenshot()).toString('base64'))
    see(`${label}: ::after content`, await Promise.all([0, 1, 2].map((i) => after(`#a .store thead th:nth-child(${i + 2}) > button`))))
    if (engine === 'chromium') see(`${label}: Chromium tree`, [...new Set(await names())])
    if (engine === 'chromium' && label !== 'no mark') expect(`${label}: a private character in a name`, (await names()).some((n) => n.includes('\\ue')), label === 'shipped')
  }
  expect('the mark is drawn the same with the empty alternative', drawn.alt.join() === drawn.shipped.join(), true)
  expect('a lost mark would be seen', drawn['no mark'][1] === drawn.shipped[1], false)
  see('the declaration is accepted', await page.evaluate(() => CSS.supports('content', "'x' / ''")))
  served = swap(sheet, "content: '\\eb1d';", "content: '\\eb1d';\n        content: '\\eb1d' / / '';")
  await pageAt('light')
  expect('an engine that refuses the second declaration keeps the first', (await after('#a .store thead th:nth-child(3) > button')).includes('\ueb1d'), true)

  if (engine === 'chromium') {
    console.log(' -- the control: the breadcrumb chevron')
    for (const [label, body] of [['shipped', sheet], ['alternative taken away', loudCrumb]]) {
      served = body
      await page.goto(`${base}/dev/breadcrumb.html`)
      const cdp = await page.context().newCDPSession(page)
      const { nodes } = await cdp.send('Accessibility.getFullAXTree')
      await cdp.detach()
      expect(`${label}: the chevron is in the tree`, nodes.some((n) => !n.ignored && n.name?.value?.includes('\uea61')), label !== 'shipped')
    }
  }
}, { viewport: { width: 900, height: 700 } })
