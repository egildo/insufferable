// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// Which boxes does the header's box speak for? Three rules, each an altered copy of the built table module.
// shipped: every enabled box in a body. selector: first cell of a row without `hidden`. shows: first cell, row test as `#grid` has it.
// Each line reads: the boxes the press ticked, what the header said, the rows tinted, the rows with a bar.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const built = readFileSync(new URL('../../../dist/components/table.js', import.meta.url), 'utf8')
const shipped = "return [...this.querySelectorAll('tbody input[type=checkbox]:not(:disabled)')];"
if (!built.includes(shipped)) throw new Error('table.js no longer holds the getter')
const rules = {
  shipped,
  selector: "return [...this.querySelectorAll('tbody:not([hidden]) > tr:not([hidden]) > :first-child input[type=checkbox]:not(:disabled)')];",
  shows: "const shows = this.checkVisibility() ? (each) => each.checkVisibility() : (each) => !each.hidden; return [...this.querySelectorAll('tbody > tr > :first-child input[type=checkbox]:not(:disabled)')].filter((box) => shows(box.closest('tr')));",
}

const box = (id, more = '') => `<input type="checkbox" id="${id}" aria-label="${id}" ${more}>`
const row = (id, { attr = '', first = box(id), rest = '' } = {}) => `<tr id="r-${id}" ${attr}><td>${first}</td><td>${id}</td>${rest}</tr>`
const table = (bodies, { head = '', around = (t) => t } = {}) => around(`<insufferable-table id="t"><table aria-label="Fruit"><thead><tr><th>${box('all')}</th><th>Variety</th>${head}</tr></thead>${bodies}</table></insufferable-table>`)
const body = (...rows) => `<tbody>${rows.join('')}</tbody>`
const inner = `<table><tbody><tr><td>${box('n1')}</td><td>${box('n2')}</td></tr></tbody></table>`

const read = () => {
  const all = document.querySelector('#all')
  const rows = [...document.querySelectorAll('tbody tr')]
  const name = (r) => r.id.slice(2) || 'inner'
  return {
    ticked: [...document.querySelectorAll('tbody input:checked')].map((b) => b.id).join(' '),
    header: all.indeterminate ? 'mixed' : all.checked ? 'ticked' : 'clear',
    tint: rows.filter((r) => getComputedStyle(r).backgroundColor !== 'rgba(0, 0, 0, 0)').map(name).join(' '),
    bar: rows.filter((r) => getComputedStyle(r.firstElementChild, '::before').content !== 'none').map(name).join(' '),
  }
}
const line = (s) => `[${s.ticked}] ${s.header} tint[${s.tint}] bar[${s.bar}]`

const press = async (page) => { await page.click('#all') }
const write = (ids) => (page) => page.evaluate((ids) => { for (const id of ids) document.getElementById(id).setAttribute('checked', '') }, ids)
const details = (t) => `<details id="d"><summary>Store</summary>${t}</details>`
const panel = (t) => `<div id="d" hidden>${t}</div>`
const open = (page) => page.evaluate(() => { d.open = true; d.hidden = false })

// name: [markup, steps]. A step is a function of the page; a string is a moment to read.
const cases = {
  'later cell': [table(body(row('a', { rest: `<td>${box('paid-a')}</td>` }), row('b', { rest: `<td>${box('paid-b')}</td>` }))), [press, 'press']],
  'row with hidden': [table(body(row('a'), row('b', { attr: 'hidden' }))), [press, 'press']],
  'row hidden by class': [table(body(row('a'), row('b', { attr: 'class="out"' }))), [press, 'press']],
  'tbody hidden': [table(body(row('a')) + `<tbody hidden>${row('b')}</tbody>`), [press, 'press']],
  'nested in first cell': [table(body(row('a', { first: box('a') + inner }), row('b'))), [press, 'press']],
  'nested in first cell, only an inner box ticked': [table(body(row('a', { first: box('a') + inner }), row('b'))), [(p) => p.click('#n2'), 'tick n2']],
  'nested in later cell': [table(body(row('a', { rest: `<td>${inner}</td>` }), row('b'))), [press, 'press']],
  'th scope=row with label': [table(body(...['a', 'b'].map((id) => `<tr id="r-${id}"><th scope="row"><label>${box(id)} ${id}</label></th><td>x</td></tr>`))), [press, 'press']],
  'two boxes in first cell': [table(body(row('a', { first: box('a') + box('flag-a') }), row('b'))), [press, 'press']],
  'second header box changed': [table(body(row('a', { rest: '<td></td>' }), row('b', { rest: '<td></td>' })), { head: `<th><label>${box('show-paid')} Show paid</label></th>` }), [(p) => p.click('#show-paid'), 'tick Show paid']],
  'ticked and disabled row': [table(body(row('a'), row('lock', { first: box('lock', 'checked disabled') }))), [press, 'press', press, 'press again']],
  'no eligible row': [table(body(row('lock', { first: box('lock', 'checked disabled') }))), [press, 'press']],
  'every row hidden': [table(body(row('a', { attr: 'hidden' }))), [press, 'press']],
  // The mark, when nothing the observer hears has happened.
  'class filter after ticking': [table(body(row('a'), row('b'))), [(p) => p.click('#a'), 'tick a', (p) => p.evaluate(() => document.getElementById('r-b').classList.add('out')), 'then b gets the class', press, 'press']],
  'closed details, app writes checked': [table(body(row('a'), row('b', { attr: 'hidden' })), { around: details }), [write(['a']), 'written', open, 'opened']],
  'closed details, a class row': [table(body(row('a'), row('b', { attr: 'class="out"' })), { around: details }), [write(['a']), 'written', open, 'opened']],
  'hidden panel, a hidden tbody': [table(body(row('a')) + `<tbody hidden>${row('b')}</tbody>`, { around: panel }), [write(['a']), 'written', open, 'opened']],
}

const results = {}
for (const [rule, code] of Object.entries(rules)) {
  await probe(`membership, ${rule}`, async ({ page, blank, engine, see }) => {
    await page.route('**/dist/components/table.js', (route) => route.fulfill({ contentType: 'text/javascript', body: built.replace(shipped, code) }))
    for (const [name, [markup, steps]] of Object.entries(cases)) {
      await blank(`<style>.out{display:none}</style>${markup}<script type="module" src="/dist/components/table.js"></script>`)
      await page.waitForFunction(() => customElements.get('insufferable-table'))
      const got = []
      for (const step of steps) {
        if (typeof step !== 'string') { await step(page); await page.waitForTimeout(60); continue }
        got.push(`${step}: ${line(await page.evaluate(read))}`)
      }
      ;((results[name] ??= {})[rule] ??= {})[engine] = got.join(' | ')
      see(name, got.join(' | '))
    }
  })
}

// What must hold: [case, rule, text the line must contain]. The shipped line is the case that comes out the other way.
const holds = [
  ['nested in first cell, only an inner box ticked', 'shows', '[n2] mixed tint[a]'], ['every row hidden', 'shipped', '[a] ticked'], ['every row hidden', 'shows', '[] clear'],
  ['later cell', 'shipped', '[a paid-a b paid-b]'], ['later cell', 'selector', '[a b]'], ['later cell', 'shows', '[a b]'],
  ['row with hidden', 'shipped', '[a b]'], ['row with hidden', 'selector', '[a]'], ['row with hidden', 'shows', '[a]'],
  ['row hidden by class', 'shipped', '[a b]'], ['row hidden by class', 'selector', '[a b]'], ['row hidden by class', 'shows', '[a]'],
  ['tbody hidden', 'shipped', '[a b]'], ['tbody hidden', 'selector', '[a]'], ['tbody hidden', 'shows', '[a]'],
  ['nested in later cell', 'selector', '[a n1 b]'], ['nested in later cell', 'shows', '[a n1 b]'],
  ['nested in first cell', 'selector', '[a n1 n2 b]'],
  ['two boxes in first cell', 'selector', '[a flag-a b]'],
  ['second header box changed', 'shipped', '[a b]'], ['second header box changed', 'selector', '[a b]'], ['second header box changed', 'shows', '[a b]'],
  ['ticked and disabled row', 'shows', 'press: [a lock] ticked'],
  ['no eligible row', 'shows', '[lock] clear'],
  ['class filter after ticking', 'shows', 'then b gets the class: [a] mixed'],
  ['closed details, a class row', 'shows', 'opened: [a] mixed'],
  ['hidden panel, a hidden tbody', 'shows', 'written: [a] mixed'], ['hidden panel, a hidden tbody', 'selector', 'written: [a] ticked'],
]
console.log('\njudged')
for (const [name, rule, text] of holds) for (const [engine, got] of Object.entries(results[name]?.[rule] ?? {})) {
  if (got.includes(text)) continue
  process.exitCode = 1
  console.log(`  FAILS ${name} · ${rule} · ${engine}: ${got}, expected ${text}`)
}
console.log(`  exit ${process.exitCode ?? 0}`)
