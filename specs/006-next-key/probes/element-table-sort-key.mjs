// Which fact in a cell does its column sort by? node specs/006-next-key/probes/element-table-sort-key.mjs
// Four rules, each a patch of keyOf in the built table.js, over one list of cells. The table printed is cell against rule.
import { probe } from './browser.mjs'
import { load } from './element-table-sort-lib.mjs'

const FIND = `const typed = cell?.querySelector('data[value], time[datetime]');`
const found = `const found = cell?.querySelector('data[value], time[datetime]');`
const before = `const range = found && document.createRange(); range?.setStart(cell, 0); range?.setEndBefore(found);`
const rules = {
  'a shipped': FIND,
  'b only element': `${found} const typed = found && cell.children.length === 1 && cell.firstElementChild === found ? found : null;`,
  'c no text before': `${found} ${before} const typed = found && !range.toString().trim() ? found : null;`,
  'd no letter or digit before': `${found} ${before} const typed = found && !/[\\p{L}\\p{N}]/u.test(range.toString()) ? found : null;`,
}

const d = (v, t = v) => `<data value="${v}">${t}</data>`
const t = '<time datetime="2026-10-02">2 October</time>'
// cell, then what a person expects the column to go by; a RegExp where any text that begins so will do
const cells = {
  'control: the name alone': ['<b>Vranja</b>', /^Vranja/],
  'name, br, time': [`<b>Vranja</b><br>${t}`, /^Vranja/],
  'bare name, then time (the only element)': [`Vranja ${t}`, /^Vranja/],
  'count after a name': [`Vranja ${d(3)}`, /^Vranja/],
  'name, then a nested table with data': [`Vranja<table><tr><td>${d(3)}</td></tr></table>`, /^Vranja/],
  'data alone': [d(1200, '1,200'), '1200'],
  'time alone': [t, '2026-10-02'],
  'data, then unit in small': [`${d(1200, '1,200')} <small>kg</small>`, '1200'],
  '€ then data': [`€ ${d(1200, '1,200')}`, '1200'],
  'CHF then data': [`CHF ${d(1200, '1,200')}`, '1200'],
  'data in b': [`<b>${d(1200, '1,200')}</b>`, '1200'],
  'data in a link': [`<a href="#">${d(1200, '1,200')}</a>`, '1200'],
  'time in a link': [`<a href="#">${t}</a>`, '2026-10-02'],
  'icon first, then time': [`<insufferable-icon name="x"></insufferable-icon> ${t}`, '2026-10-02'],
  'sign ● first, then data': [`<span>●</span> ${d(1200, '1,200')}`, '1200'],
  'word "Late" first, then time': [`<span>Late</span> ${t}`, '2026-10-02'],
  'empty data beside a field': [`${d(12, '')}<input value="12" aria-label="kg">`, '12'],
  'a field alone': ['<input value="12" aria-label="kg">', '12'],
  'empty cell': ['', ''],
  'a dash': ['—', /^$|^—$/],
}

await probe('cell against rule', async ({ page, blank, see, expect }) => {
  const table = {}
  for (const [rule, code] of Object.entries(rules)) {
    await blank('<p>cells</p>')
    await load(page, [[FIND, code], [`const isNumber =`, `window.keyOf = keyOf;\nconst isNumber =`]])
    const keys = await page.evaluate((all) => all.map((html) => {
      const row = document.createElement('table').insertRow()
      row.innerHTML = `<td>${html}</td>`
      return keyOf(row.cells[0])
    }), Object.values(cells).map(([html]) => html))
    Object.entries(cells).forEach(([name, [, want]], i) => {
      const ok = want instanceof RegExp ? want.test(keys[i]) : keys[i] === want
      ;(table[name] ??= {})[rule] = ok ? 'yes' : `NO (${keys[i]})`
    })
  }
  for (const [name, row] of Object.entries(table)) see(name, Object.values(row).join(' | '))
  const fails = (rule) => Object.keys(table).filter((name) => table[name][rule] !== 'yes')
  expect('a fails', fails('a shipped'), ['name, br, time', 'bare name, then time (the only element)', 'count after a name', 'name, then a nested table with data', 'a field alone'])
  expect('b fails', fails('b only element'), ['bare name, then time (the only element)', 'count after a name', 'data, then unit in small', 'data in b', 'data in a link', 'time in a link', 'icon first, then time', 'sign ● first, then data', 'word "Late" first, then time', 'empty data beside a field', 'a field alone'])
  expect('c fails', fails('c no text before'), ['€ then data', 'CHF then data', 'sign ● first, then data', 'word "Late" first, then time', 'a field alone'])
  expect('d fails', fails('d no letter or digit before'), ['CHF then data', 'word "Late" first, then time', 'a field alone'])
})

// What the text fallback costs where a rule falls back to it, and what an empty key and a dash do: a real sort.
await probe('the fallback, sorted', async ({ page, blank, see, expect }) => {
  const order = async (list) => {
    await blank(`<insufferable-table><table><thead><tr><th aria-sort="none"><button type="button">X</button></th></tr></thead><tbody>${list.map((c) => `<tr><td>${c}</td></tr>`).join('')}</tbody></table></insufferable-table>`)
    await load(page)
    await page.click('th button')
    return page.$$eval('tbody td', (all) => all.map((td) => td.textContent).join(' | '))
  }
  expect('text prices with a thousands mark', await order(['CHF 1,200', 'CHF 900', 'CHF 1,000']), 'CHF 1,000 | CHF 1,200 | CHF 900')
  see('empty, dash, figures', await order(['12', '—', '', '2']))
})
