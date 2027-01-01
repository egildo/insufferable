// The page's pieces as printed, with the scripts in dist/ served as they are and no stylesheet of the kit. Build first.
import { existsSync, readFileSync } from 'node:fs'
import { printed, probe, serve, settles } from './lib.mjs'

const { html: [tabs, menu, tree, combobox, table], css: [tabsCss, menuCss, treeCss, comboCss, tableCss], js: [hear] } = printed('one-element-alone')
const pieces = { tabs, menu, tree, combobox, table }
const styles = { tabs: tabsCss, menu: menuCss, tree: treeCss, combobox: comboCss, table: tableCss }
const needs = { tabs: ['commands', 'elements', 'keys'], menu: ['elements', 'keys'], tree: ['commands', 'elements', 'keys'], combobox: ['elements', 'keys'], table: ['commands', 'elements', 'keys'] }
const dist = new URL('../../../dist/', import.meta.url)

// each element has a folder of its own that holds only the files the page's table names
const site = await serve(({ path, query }) => {
  // a copy of tabs.js under another name, changed only on its last line
  if (path === '/renamed') return `<!doctype html><title>t</title>${tabs.replaceAll('insufferable-tabs', 'my-tabs')}<script type="module" src="/tabs/vendor/components/mine.js"></script>`
  if (path === '/tabs/vendor/components/mine.js') {
    const lines = readFileSync(new URL('components/tabs.js', dist), 'utf8').trimEnd().split('\n')
    lines.push(lines.pop().replaceAll('insufferable-tabs', 'my-tabs'))
    return { headers: { 'content-type': 'text/javascript' }, body: lines.join('\n') }
  }
  const file = path.match(/^\/(\w+)\/vendor\/(components\/)?(\w+)\.js$/)
  if (file) {
    const [, element, inside, name] = file
    const allowed = inside ? name === element : needs[element].includes(name)
    const url = new URL(`${inside ?? ''}${name}.js`, dist)
    return allowed && existsSync(url) ? { headers: { 'content-type': 'text/javascript' }, body: readFileSync(url, 'utf8') } : { status: 404, body: '' }
  }
  const element = path.slice(1)
  const css = query.has('css') ? `<style>${styles[element]}</style>` : ''
  const script = query.has('bare') ? '' : `<script type="module" src="/${element}/vendor/components/${element}.js"></script>`
  const extra = query.has('grid') ? pieces[element].replace('<insufferable-table>', '<insufferable-table grid>').replace('</tbody>', `${'<tr><td></td><td>Fig</td><td>1</td></tr>'.repeat(8)}</tbody>`) : pieces[element]
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>t</title>${css}${extra}<input aria-label="after" id="after">${script}`
})

await probe('one element alone', async ({ page, expect }) => {
  const go = async (element, how = '') => {
    await page.goto(`${site.at}/${element}${how}`)
    if (!how.includes('bare')) await page.waitForFunction((name) => !!customElements.get(name), `insufferable-${element}`)
  }
  const press = (key) => page.keyboard.press(key)
  const focus = () => page.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.getAttribute('aria-label') ?? document.activeElement.firstElementChild?.textContent.trim() ?? document.activeElement.textContent.trim())
  const is = async (name, want) => expect(name, await settles(focus, want), want)
  const style = (selector, ...names) => page.$eval(selector, (e, names) => names.map((n) => getComputedStyle(e)[n]), names)
  const box = (selector) => page.$eval(selector, (e) => { const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), bottom: Math.round(b.bottom), width: Math.round(b.width) } })

  console.log(' -- tabs')
  await go('tabs')
  const panels = () => Promise.all([page.isVisible('#details'), page.isVisible('#history')])
  expect('roles, one panel', [await page.getByRole('tab').count(), await panels()], [2, [true, false]])
  await page.focus('[role=tab] >> nth=0'); await press('ArrowRight')
  expect('the arrow chooses', await panels(), [false, true])
  const mark = () => page.$$eval('[role=tab]', (all) => all.map((t) => { const s = getComputedStyle(t); return [s.fontWeight, s.borderBottomWidth, s.borderBottomStyle].join() }))
  let seen = await mark()
  expect('no stylesheet: no tab is marked', seen[0] === seen[1], true)
  await go('tabs', '?css'); seen = await mark()
  expect('with the line, the chosen one is', [seen[0].startsWith('700,3px,solid'), seen[0] !== seen[1]], [true, true])
  await go('tabs', '?bare')
  expect('no script: every panel shows', await panels(), [true, true])

  await page.goto(`${site.at}/renamed`)
  await page.waitForFunction(() => !!customElements.get('my-tabs'))
  expect('under another name it works', await settles(panels, [true, false]), [true, false])

  console.log(' -- menu')
  const opened = () => page.$eval('insufferable-menu', (m) => m.matches(':popover-open'))
  for (const css of ['', '?css']) {
    await go('menu', css)
    await page.focus('[command]'); await press('Enter'); await is('Enter opens on the first item', 'Duplicate')
    await press('ArrowDown'); await is('the arrows walk', 'Mark as paid')
    await press('Enter')
    expect('a choice closes', await settles(opened, false), false)
    await is('and the focus returns', 'Actions')
    await press('Enter'); await settles(opened, true)
    const [b, m] = [await box('[command]'), await box('insufferable-menu')]
    if (css) {
      expect('with the lines, under its button', [m.x - b.x, m.y - b.bottom], [0, 0])
      expect('one item to a line', await page.$$eval('insufferable-menu button', (all) => new Set(all.map((i) => i.getBoundingClientRect().top)).size), 3)
      expect('the unavailable one is grey', (await style('insufferable-menu button >> nth=2', 'color'))[0] !== (await style('insufferable-menu button >> nth=0', 'color'))[0], true)
    } else expect('no stylesheet: far from its button', m.x - b.x > 200 && m.y - b.bottom > 100, true)
  }

  console.log(' -- tree')
  const quince = () => page.isVisible('text=Quince')
  const state = () => page.$eval('li[aria-expanded]', (li) => li.getAttribute('aria-expanded'))
  await go('tree')
  expect('no stylesheet: the closed branch is in view', [await state(), await quince()], ['false', true])
  await page.focus('li >> nth=0'); await press('ArrowDown'); await press('ArrowRight')
  expect('the arrows open', await state(), 'true')
  await press('ArrowLeft'); await press('Home'); await press('j'); await is('a letter finds', 'Jam')
  await press('Enter')
  const chosen = () => page.$$eval('[aria-selected=true] > span', (all) => all.map((s) => s.textContent))
  expect('Enter chooses', await chosen(), ['Jam'])
  expect('and nothing shows it', await style('[aria-selected=true] > span', 'fontWeight', 'textDecorationLine'), ['400', 'none'])
  const jam = await box('li[aria-expanded] > span')
  await page.mouse.click(jam.x + 3, jam.y + 5)
  expect('a click at the start of the line opens nothing', await state(), 'false')
  await go('tree', '?css')
  expect('with the lines, a closed branch is not drawn', await quince(), false)
  const line = await box('li[aria-expanded] > span')
  await page.mouse.click(line.x + 5, line.y + 8)
  expect('a click on the mark opens it', [await state(), await settles(quince, true), await chosen()], ['true', true, []])
  await page.mouse.click(line.x + 5, line.y + 8)
  expect('and shuts it', await state(), 'false')
  await page.click('text=Jam')
  expect('a click on the words chooses, and it shows', [await chosen(), await style('[aria-selected=true] > span', 'fontWeight', 'textDecorationLine')], [['Jam'], ['700', 'underline']])
  await press('ArrowUp')
  expect('the focus ring is on the line', await style('li:focus > span', 'outlineStyle', 'outlineWidth'), ['solid', '2px'])
  expect('the mark is not in the name', await page.getByRole('treeitem', { name: 'Jam', exact: true }).count(), 1)
  await go('tree', '?bare')
  expect('no script: nested lists, all open', [await quince(), await page.getByRole('treeitem').count()], [true, 0])

  console.log(' -- what you hear')
  const heard = []
  page.on('console', (message) => heard.push(message.text()))
  await go('menu'); await page.addScriptTag({ content: hear })
  await page.click('[command]'); await page.click('text=Send a reminder', { force: true }); await page.click('text=Duplicate')
  expect('a choice is heard, the unavailable one is not acted on', await settles(() => heard.splice(0, 9), ['act: Duplicate']), ['act: Duplicate'])
  await go('tree'); await page.addScriptTag({ content: hear })
  await page.focus('li >> nth=0'); await press('Enter')
  expect('a chosen line is heard', await settles(() => heard.splice(0, 9), ['chosen: Drafts']), ['chosen: Drafts'])

  console.log(' -- combobox')
  const list = 'insufferable-combobox [role=listbox]'
  const options = () => page.$$eval(`${list} [role=option]`, (all) => all.map((o) => o.textContent))
  for (const css of ['', '?css']) {
    await go('combobox', css)
    await page.focus('input[name=variety]'); await page.keyboard.type('a')
    expect('the list narrows', await options(), ['Champion', 'Vranja'])
    await page.keyboard.type('n'); expect('as you type', await options(), ['Vranja'])
    await press('Backspace'); await press('ArrowDown')
    const looks = await page.$$eval(`${list} [role=option]`, (all) => all.map((o) => { const s = getComputedStyle(o); return [s.backgroundColor, s.color, s.fontWeight, s.outlineStyle, s.borderStyle].join() }))
    const [f, l] = [await box('input[name=variety]'), await box(list)]
    const status = await box('insufferable-combobox [role=status]')
    if (css) {
      expect('with the lines, under the field', [l.x - f.x, l.y - f.bottom], [0, 0])
      expect('at least as wide', l.width >= f.width, true)
      expect('the reached option is marked', looks[0] !== looks[1], true)
      expect('the count is not drawn', [status.width, await page.textContent('insufferable-combobox [role=status]')], [1, 'Results: 2'])
    } else {
      expect('no stylesheet: far from the field', l.y - f.bottom > 100, true)
      expect('no stylesheet: no mark', looks[0] === looks[1], true)
      expect('no stylesheet: the count shows', [status.width > 1, await page.isVisible('text=Results: 2')], [true, true])
    }
    await press('Enter')
    expect('Enter takes it', await page.inputValue('input[name=variety]'), 'Champion')
    await page.fill('input[name=variety]', 'zzz')
    expect('the empty words', await page.isVisible('text=No match'), true)
  }
  await go('combobox', '?bare')
  expect('no script: the field keeps its datalist', await page.getAttribute('input[name=variety]', 'list'), 'varieties')

  console.log(' -- table')
  const rows = () => page.$$eval('tbody tr', (all) => all.map((r) => r.cells[1].textContent))
  const after = () => page.$$eval('th button', (all) => all.map((b) => getComputedStyle(b, '::after').content))
  await go('table')
  await page.click('text=Jars >> nth=-1')
  expect('numbers sort as numbers', await rows(), ['Damson', 'Quince'])
  await page.click('th button >> nth=1')
  expect('and the other way', await rows(), ['Quince', 'Damson'])
  expect('no stylesheet: nothing shows the order', await after(), ['none', 'none'])
  await page.click('[aria-label="Select all"]')
  expect('the top box ticks all', await page.$$eval('tbody input', (all) => all.map((i) => i.checked)), [true, true])
  await go('table', '?css')
  await page.click('th button >> nth=1')
  expect('with the lines, a mark', (await after())[1].includes('▲'), true)
  await page.click('th button >> nth=1')
  expect('and the other', (await after())[1].includes('▼'), true)
  expect('the mark is not in the name', await page.getByRole('button', { name: 'Jars', exact: true }).count(), 1)
  const paged = async (how) => {
    await go('table', how)
    await page.focus('tbody input >> nth=0')
    await press('PageDown')
    return page.evaluate(() => document.activeElement.closest('tr').rowIndex)
  }
  expect('grid, no stylesheet: Page Down moves one row', await paged('?grid'), 2)
  expect('with the first line, further', await paged('?grid&css') > 2, true)
  await go('table', '?bare')
  await page.click('th button >> nth=1')
  expect('no script: the button does nothing', await rows(), ['Quince', 'Damson'])
})
site.close()
