// Which boxes does the header's box speak for? Five rules, one set of tables. See element-table-membership-rules.mjs.
// a shipped · b first cell of a row without hidden · c b, own table · d the header box's column, own table · e c, own header box, only it works in bulk
// Each moment reads: ticked boxes | header boxes (o clear, - mixed, x ticked) | tinted rows | rows with a bar | focus.
import { probe } from './browser.mjs'
import { rules } from './element-table-membership-rules.mjs'

const box = (id, more = '') => `<input type="checkbox" id="${id}" aria-label="${id}" ${more}>`
const tr = (id, cells = [box(id), id], attr = '') => `<tr id="r-${id}" ${attr}>${cells.map((c) => c.startsWith('<th') || c.startsWith('<td') ? c : `<td>${c}</td>`).join('')}</tr>`
const head = (...cells) => `<thead><tr>${cells.map((c) => c.startsWith('<th') ? c : `<th>${c}</th>`).join('')}</tr></thead>`
const sort = (id, title) => `<th aria-sort="none"><button id="${id}">${title}</button></th>`
const table = (thead, body, { id = 't', attr = '' } = {}) => `<insufferable-table id="${id}" ${attr}><table aria-label="${id}">${thead}${body.startsWith('<tbody') ? body : `<tbody>${body}</tbody>`}</table></insufferable-table>`
const two = table(head(box('all'), 'Name'), tr('a') + tr('b'))

const press = (id) => async (page) => { await page.focus(`#${id}`); await page.keyboard.press('Space') }
const click = (id) => (page) => page.click(`#${id}`)
const run = (code) => (page) => page.evaluate(code)

const inner = table(head(box('iall'), sort('isort', 'Lot')), tr('n1', [box('n1'), '2']) + tr('n2', [box('n2'), '1']), { id: 'i' })
const nest = (where, outerAll = box('all')) => table(head(outerAll, sort('osort', 'Name'), 'Lots'), tr('b', [box('b'), 'b', '']) + tr('a', [box('a') + (where === 'first' ? inner : ''), 'a', where === 'later' ? inner : '']))
const nestSteps = ['load', press('iall'), 'inner header', press('iall'), run(() => document.getElementById('all') && document.getElementById('all').click()), 'outer header', click('isort'), 'inner sort',
  run(() => document.querySelector('#t > table > tbody').insertAdjacentHTML('beforeend', '<tr id="r-z"><td></td><td>z</td><td></td></tr>')), 'after outer row added', click('isort'), 'inner sort again']

const full = (grid) => [table(head(box('all'), sort('s', 'Name')), `<tbody>${tr('b')}${tr('a')}</tbody><tbody>${tr('d')}${tr('c')}</tbody>`, { attr: grid }),
  [press('all'), 'all', run(() => { document.getElementById('b').focus() }), run(() => { document.getElementById('r-b').outerHTML = '<tr id="r-b"><td><input type="checkbox" id="b" aria-label="b"></td><td>b</td></tr>' }), 'row b replaced', click('s'), 'sorted', press('all'), 'all again']]

const cases = {
  'control: one box in each first cell': [two, [press('all'), 'all', press('a'), 'untick a']],
  'choosing box in the last column': [table(head('Name', 'Paid', box('all')), tr('a', ['a', box('paid-a'), box('a')]) + tr('b', ['b', box('paid-b'), box('b')])), [press('all'), 'all', press('a'), 'untick a']],
  'name first, box second': [table(head('Name', box('all'), 'Paid'), tr('a', ['a', box('a'), box('paid-a')]) + tr('b', ['b', box('b'), box('paid-b', 'checked')])), ['load', press('all'), 'all', press('all'), 'none']],
  'the plan: a Reserved box in a later cell': [table(head(box('all'), 'Name', 'Reserved'), ['champion', 'vranja'].map((n) => tr(n, [box(n), `<th scope="row">${n}</th>`, `<label>${box(`res-${n}`)} Reserved</label>`])).join('')), [press('res-champion'), 'Reserved alone', press('champion'), 'one row', press('vranja'), 'both rows', press('res-champion'), 'Reserved off', press('all'), 'header clears']],
  'two columns, two header boxes': [table(head(box('all'), 'Name', box('pall')), tr('a', [box('a'), 'a', box('paid-a')]) + tr('b', [box('b'), 'b', box('paid-b')])), [press('all'), 'first header', press('pall'), 'second header', press('pall'), 'second header again']],
  'Show paid after Select all': [table(head(box('all'), 'Name', `<label>${box('show')} Show paid</label>`), tr('a', [box('a'), 'a', box('paid-a')]) + tr('b', [box('b'), 'b', box('paid-b')])), [press('show'), 'Show paid', press('show'), press('a'), 'tick a']],
  'Show paid in a row above Select all': [table(`<thead><tr><th></th><th></th><th><label>${box('show')} Show paid</label></th></tr><tr><th>${box('all')}</th><th>Name</th><th>Paid</th></tr></thead>`, tr('a', [box('a'), 'a', box('paid-a')]) + tr('b', [box('b'), 'b', box('paid-b')])), [press('show'), 'Show paid', press('show'), press('all'), 'Select all']],
  'label, th scope=row, span': [table(head(box('all'), 'Name'), tr('a', [`<label>${box('a')} a</label>`, 'x']) + tr('b', [`<th scope="row"><label>${box('b')} b</label></th>`, 'x']) + tr('c', [`<span>${box('c')}</span>`, 'x'])), [press('all'), 'all']],
  'two boxes in the first cell': [table(head(box('all'), 'Name'), tr('a', [box('a') + box('flag-a'), 'a']) + tr('b')), [press('all'), 'all', press('all'), press('flag-a'), 'only the flag', press('flag-a'), press('a'), 'only a']],
  'first cell with rowspan': [table(head(box('all'), 'Lot', 'Paid'), tr('a', [`<td rowspan="2">${box('a')}</td>`, '1', box('paid-a')]) + tr('a2', ['2', box('paid-a2')]) + tr('b', [box('b'), '3', box('paid-b')])), [press('all'), 'all']],
  'header colspan before the box': [table(head('<th colspan="2">Name</th>', box('all')), tr('a', ['a', 'x', box('a')]) + tr('b', ['b', 'x', box('b')])), [press('all'), 'all']],
  'header colspan over box and name': [table(head(`<th colspan="2">${box('all')} Order</th>`, 'Paid'), tr('a', [box('a'), 'a', box('paid-a')]) + tr('b', [box('b'), 'b', box('paid-b')])), [press('all'), 'all']],
  'two bodies, a row replaced, a sort': full(''),
  'two bodies, a row replaced, a sort, grid': full('grid'),
  'nested element, in a later cell': [nest('later'), nestSteps],
  'nested element, in a first cell': [nest('first'), nestSteps],
  'nested element, outer has no header box': [nest('later', ''), nestSteps],
  'nested plain table in a first cell': [table(head(box('all'), 'Name'), tr('a', [box('a') + `<table><tbody>${tr('n1')}</tbody></table>`, 'a']) + tr('b')), [press('all'), 'all', press('all'), press('n1'), 'only the inner box']],
  'hidden row, hidden body, row hidden by a class': [table(head(box('all'), 'Name'), `<tbody>${tr('a')}${tr('h', undefined, 'hidden')}${tr('k', undefined, 'class="out"')}</tbody><tbody hidden>${tr('g')}</tbody>`), [press('all'), 'all']],
  'locked row, ticked and disabled': [table(head(box('all'), 'Name'), tr('a') + tr('lock', [box('lock', 'checked disabled'), 'lock'])), ['load', press('all'), 'all', press('all'), 'none']],
  'tabularius Carves: no header box, property writes': [table(head('', 'Carve'), tr('a') + tr('b') + tr('c')), [run(() => { a.checked = true; b.checked = true }), 'script ticks a b', run(() => { a.checked = false; c.checked = true }), 'script moves to b c', press('a'), 'person ticks a']],
}

const read = () => {
  const rows = [...document.querySelectorAll('tbody tr')]
  const name = (r) => r.id.slice(2)
  const list = (a) => a.join(' ')
  const sorts = [...document.querySelectorAll('th[aria-sort]')].map((th) => `${th.querySelector('button').id}>${th.querySelector('button').getAttribute('commandfor')}=${th.getAttribute('aria-sort').slice(0, 4)}`)
  return [
    list([...document.querySelectorAll('tbody input:checked')].map((e) => e.id)),
    list([...document.querySelectorAll('thead input')].map((e) => `${e.id}:${e.indeterminate ? '-' : e.checked ? 'x' : 'o'}`)),
    `tint ${list(rows.filter((r) => getComputedStyle(r).backgroundColor !== 'rgba(0, 0, 0, 0)').map(name))}`,
    `bar ${list(rows.filter((r) => r.firstElementChild && getComputedStyle(r.firstElementChild, '::before').content !== 'none').map(name))}`,
    `at ${document.activeElement?.id || document.activeElement?.tagName}`,
    ...(sorts.length ? [`${list(sorts)} order ${list(rows.map(name))}`] : []),
  ].join(' | ')
}

// Selectors tried in place of `:has(> :first-child input[type=checkbox]:checked)`: the rows each one matches.
const selectors = {
  shipped: ':has(> :first-child input[type=checkbox]:checked)',
  near: ':has(> :first-child > input[type=checkbox]:checked, > :first-child > :not(table) > input[type=checkbox]:checked)',
  // For rule d: one selector for each column, written out. Three columns here.
  column: [1, 2, 3].map((n) => `:is(table:has(> thead > tr > :nth-child(${n}) input[type=checkbox]) > tbody > tr):has(> :nth-child(${n}) > input[type=checkbox]:checked)`).join(', '),
  notInner: ':has(> :first-child input[type=checkbox]:checked:not(td table input, th table input))',
}

const results = {}
await probe('table: membership', async ({ page, blank, engine, see, expect }) => {
  await page.route('**/dist/components/table.js*', (route) => route.fulfill({ contentType: 'text/javascript', body: rules[new URL(route.request().url()).searchParams.get('rule')] }))
  for (const rule of Object.keys(rules)) for (const [name, [markup, steps]] of Object.entries(cases)) {
    await blank(`<style>.out{display:none}</style>${markup}<script type="module" src="/dist/components/table.js?rule=${rule}"></script>`)
    await page.waitForFunction(() => customElements.get('insufferable-table'))
    await page.waitForTimeout(30)
    const got = []
    for (const step of steps) {
      if (typeof step !== 'string') { await step(page); await page.waitForTimeout(30); continue }
      const match = await page.evaluate((selectors) => Object.entries(selectors).map(([k, s]) => `${k}[${[...document.querySelectorAll('tbody tr')].filter((r) => r.matches(s.startsWith(':is(') ? s : `tr${s}`)).map((r) => r.id.slice(2)).join(' ')}]`).join(' '), selectors)
      got.push({ step, line: await page.evaluate(read), match })
    }
    ;((results[name] ??= {})[rule] ??= {})[engine] = got
  }
  // The `near` selector as a style, over the shipped one, on the case it is for.
  await blank(`${cases['nested plain table in a first cell'][0]}<script type="module" src="/dist/components/table.js?rule=c"></script>`)
  await page.addStyleTag({ content: `insufferable-table tbody > tr { background: transparent !important } insufferable-table tbody > tr${selectors.near} { background: rgb(1, 2, 3) !important }` })
  await press('n1')(page)
  expect('near selector as a style, inner box ticked: the rows painted', await page.$$eval('tbody tr', (all) => all.filter((r) => getComputedStyle(r).backgroundColor === 'rgb(1, 2, 3)').map((r) => r.id)), ['r-n1'])

  await blank(`${cases['nested element, in a later cell'][0]}<script type="module" src="/dist/components/table.js?rule=a"></script>`)
  await page.waitForFunction(() => customElements.get('insufferable-table'))
  const aimedAt = () => page.getAttribute('#isort', 'commandfor')
  await page.evaluate(() => { window.got = []; document.addEventListener('command', (e) => got.push(e.target.id), true) })
  expect('inner sort button at load points at', await aimedAt(), 'i')
  await page.click('#iall')
  expect('after one tick in the inner table it points at', await aimedAt(), 't')
  await page.click('#isort')
  expect('the element that got the command', await page.evaluate(() => got), ['t'])
  expect('after the rows moved it points at', await aimedAt(), 'i')

  const match = (name, rule, step, key) => results[name][rule][engine].find((m) => m.step === step).match.match(new RegExp(`${key}\\[([^\\]]*)\\]`))[1]
  expect('near agrees with rule c where only the inner box is ticked', match('nested plain table in a first cell', 'c', 'only the inner box', 'near'), 'n1')
  expect('the shipped selector does not', match('nested plain table in a first cell', 'c', 'only the inner box', 'shipped'), 'a n1')
  expect('column selectors follow rule d, box in the second column', match('name first, box second', 'd', 'all', 'column'), 'a b')
  const line = (name, rule, step) => results[name][rule][engine].find((m) => m.step === step).line
  const has = (name, rule, step, text) => expect(`${name} · ${rule} · ${step}`, line(name, rule, step).includes(text) ? text : line(name, rule, step), text)
  for (const rule of ['b', 'c', 'd', 'e']) for (const step of ['all', 'untick a']) expect(`control · ${rule} agrees with a · ${step}`, line('control: one box in each first cell', rule, step), line('control: one box in each first cell', 'a', step))
  has('name first, box second', 'a', 'all', 'a paid-a b paid-b |')
  has('name first, box second', 'b', 'all', 'paid-b | all:o')
  has('name first, box second', 'd', 'all', 'a b paid-b | all:x')
  has('choosing box in the last column', 'd', 'all', 'a b | all:x | tint  |')
  has('two columns, two header boxes', 'c', 'second header', '| all:x pall:x |')
  has('two columns, two header boxes', 'd', 'second header', 'a paid-a b paid-b | all:x pall:x |')
  has('two columns, two header boxes', 'e', 'second header', 'a b | all:x pall:x |')
  has('Show paid after Select all', 'c', 'Show paid', 'a b | all:x show:x')
  has('Show paid after Select all', 'd', 'Show paid', 'paid-a paid-b | all:o show:x')
  has('Show paid after Select all', 'e', 'Show paid', '| all:o show:x')
  has('the plan: a Reserved box in a later cell', 'a', 'Reserved alone', 'all:-')
  for (const rule of ['b', 'c', 'd', 'e']) has('the plan: a Reserved box in a later cell', rule, 'Reserved alone', 'res-champion | all:o | tint  |')
  has('two boxes in the first cell', 'b', 'all', 'a flag-a b |')
  has('header colspan before the box', 'd', 'all', ' | all:o')
  has('nested element, in a later cell', 'a', 'inner header', 'b a iall n1 n2')
  has('nested element, in a later cell', 'a', 'inner header', 'b a n1 n2')
  has('nested element, in a later cell', 'c', 'inner header', 'b a n1 n2')
  has('nested element, in a later cell', 'd', 'inner header', '| all:o')
  has('nested element, in a later cell', 'e', 'inner header', '| all:o')
  has('locked row, ticked and disabled', 'e', 'none', 'lock | all:o')
}, { viewport: { width: 700, height: 900 } })

console.log('\n== table of results (engines merged where they agree)')
for (const [name, byRule] of Object.entries(results)) {
  console.log(`\n## ${name}`)
  const seen = new Map()
  for (const [rule, byEngine] of Object.entries(byRule)) {
    const engines = Object.entries(byEngine)
    const text = engines.every(([, g]) => JSON.stringify(g.map((m) => m.line)) === JSON.stringify(engines[0][1].map((m) => m.line)))
      ? engines[0][1].map((m) => `    ${m.step}: ${m.line}`).join('\n')
      : engines.map(([e, g]) => g.map((m) => `    ${e} ${m.step}: ${m.line}`).join('\n')).join('\n')
    seen.set(text, [...(seen.get(text) ?? []), rule])
  }
  for (const [text, who] of seen) console.log(`  rules ${who.join(' ')}\n${text}`)
  for (const r of ['c', 'd']) console.log(`  selectors (rule ${r}): ${byRule[r].chromium.map((m) => `${m.step}: ${m.match}`).join(' ; ')}`)
}
