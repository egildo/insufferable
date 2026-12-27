// May the element take back its own mark when the rows stop being in order? node specs/006-next-key/probes/element-table-sort-still.mjs
// On a copy of the built table.js. Each case sorts, changes the table, and reads the mark against the order.
import { probe } from './browser.mjs'
import { load } from './element-table-sort-lib.mjs'

const changes = [
  // the comparison, lifted out of #order so that the check uses the same one
  [`#order(header, direction) {`, `#by(header, direction) {`],
  [`for (const body of header.closest('table')?.tBodies ?? []) {\n            const rows = [...body.rows];`,
    `return (a, b) => direction * compare(keyOf(a.cells[header.cellIndex]), keyOf(b.cells[header.cellIndex]));
    }
    #order(header, direction) {
        for (const body of header.closest('table')?.tBodies ?? []) {
            const rows = [...body.rows];`],
  [`rows.sort((a, b) => direction * compare(keyOf(a.cells[header.cellIndex]), keyOf(b.cells[header.cellIndex])));`, `rows.sort(this.#by(header, direction));`],
  [`#observer = new MutationObserver(() => this.#sync());`, `#wrote = null;
    #observer = new MutationObserver((records) => {
        // the app wrote the mark, even the same word: it is the app's now
        if (records.some((r) => r.attributeName === 'aria-sort' && r.target === this.#wrote?.header)) this.#wrote = null;
        this.#sync(); this.#check();
    });
    #check() {
        const { header, order } = this.#wrote ?? {};
        if (!header?.isConnected || header.getAttribute('aria-sort') !== order) return;
        const compare = this.#by(header, order === 'ascending' ? 1 : -1);
        for (const body of header.closest('table')?.tBodies ?? []) {
            const rows = [...body.rows];
            if (!rows.some((row, i) => i && compare(rows[i - 1], row) > 0)) continue;
            header.setAttribute('aria-sort', 'none');
            this.#wrote = null;
            return;
        }
    }`],
  [`attributeFilter: ['checked', 'disabled', 'hidden', 'grid'] });`, `attributeFilter: ['checked', 'disabled', 'hidden', 'grid', 'value', 'datetime', 'aria-sort'], characterData: true });`],
  [`this.#order(header, order === 'ascending' ? 1 : -1);`, `this.#observer.takeRecords();\n        this.#wrote = { header, order };\n        this.#order(header, order === 'ascending' ? 1 : -1);`],
]

const row = (name, kg) => `<tr><th scope="row">${name}</th><td><data value="${kg}">${kg}</data></td></tr>`
const page0 = (rows, mark = 'none') => `<insufferable-table><table aria-label="Store"><thead><tr><th>Variety</th><th id="kg" aria-sort="${mark}"><button type="button">Kilograms</button></th></tr></thead><tbody>${rows.map((r) => row(...r)).join('')}</tbody></table></insufferable-table>`
const four = [['Champion', 12], ['Vranja', 9], ['Star', 2], ['Meech', 20]]
const tr = (name) => `[...document.querySelectorAll('tbody tr')].find((r) => r.cells[0].textContent === '${name}')`
const set = (name, kg) => `{ const d = ${tr(name)}.querySelector('data'); d.value = '${kg}'; d.textContent = '${kg}' }`
const add = (name, kg, where = 'beforeend', at = `document.querySelector('tbody')`) => `${at}.insertAdjacentHTML('${where}', '${row(name, kg)}')`

// name: [what happens after an ascending sort, the mark expected, whether that mark is true]
const cases = {
  'a row added in its place': [add('New', 10, 'beforebegin', tr('Champion')), 'ascending', true],
  'a row added out of place': [add('New', 10), 'none', true],
  'a data value changed': [set('Vranja', 30), 'none', true],
  'a data value changed, order unharmed': [set('Vranja', 10), 'ascending', true],
  'a row moved by hand': [`{ const r = ${tr('Meech')}; r.previousElementSibling.before(r) }`, 'none', true],
  'a text node edited in place': [`${tr('Vranja')}.querySelector('data').replaceWith('9'); ${tr('Vranja')}.cells[1].firstChild.data = '30'`, 'none', true],
  'moved, then moved back': [`{ const r = ${tr('Meech')}; const p = r.previousElementSibling; p.before(r); await new Promise(requestAnimationFrame); r.before(p) }`, 'none', true],
  'a hidden row out of place': [`document.querySelector('tbody').insertAdjacentHTML('beforeend', '${row('New', 1).replace('<tr>', '<tr hidden>')}')`, 'none', 'no: every row that shows is in order'],
  'a detail row under its row': [`${tr('Vranja')}.insertAdjacentHTML('afterend', '<tr><td colspan="2">Note</td></tr>')`, 'none', 'arguable'],
  'the app re-sorts by its own rule, writes the same word': [`${tr('Meech')}.parentElement.prepend(${tr('Meech')}); document.querySelector('#kg').setAttribute('aria-sort', 'ascending')`, 'ascending', 'the app\'s word'],
  'the app places a row by its own rule, writes nothing': [add('Untitled', 0), 'none', 'NO if the app\'s rule puts it last'],
  'the app re-sorts first, marks a task later': [`${tr('Meech')}.parentElement.prepend(${tr('Meech')}); await new Promise((r) => setTimeout(r)); document.querySelector('#kg').setAttribute('aria-sort', 'ascending')`, 'ascending', 'the app\'s word'],
}

await probe('still in order?', async ({ page, blank, see, expect }) => {
  const open = async (html) => { await blank(html); await load(page, changes) }
  const run = (code) => page.evaluate(`(async () => { ${code}; await new Promise((r) => setTimeout(r, 30)) })()`)
  const state = () => page.evaluate(() => [kg.getAttribute('aria-sort'), [...document.querySelectorAll('tbody data')].map((d) => d.value).join(' ')])
  for (const [how, [code, mark, truth]] of Object.entries(cases)) {
    await open(page0(four))
    await page.click('#kg button')
    await run(code)
    const got = await state()
    see(how, `${got.join(' · ')} · true: ${truth}`)
    expect(how, got[0], mark)
  }
  await open(page0(four))
  await page.click('#kg button'); await run(set('Vranja', 30)); await page.click('#kg button')
  expect('the press after none sorts ascending', await state(), ['ascending', '2 12 20 30'])

  await open(page0([['A', 2], ['B', 9]], 'ascending'))
  await run(add('New', 1))
  expect('server-sorted page, never pressed: silent, and false', (await state())[0], 'ascending')

  await open(page0(four))
  await page.evaluate(() => addEventListener('command', (e) => { e.preventDefault(); kg.setAttribute('aria-sort', 'ascending') }, true))
  await page.click('#kg button'); await run(add('New', 1))
  expect('an app that cancels --sort: silent', (await state())[0], 'ascending')

  await open(page0(four).replaceAll('</data></td>', '</data><input type="number" aria-label="kg"></td>'))
  await page.click('#kg button')
  await page.locator('tbody input').first().fill('50'); await run('')
  expect('typed into a field beside the data: silent', (await state())[0], 'ascending')

  await open(`<insufferable-table><table><thead><tr><th id="kg" aria-sort="none"><button type="button">kg</button></th></tr></thead><tbody>${[12, 9, 2].map((v) => `<tr><td><input type="number" value="${v}" aria-label="kg"></td></tr>`).join('')}</tbody></table></insufferable-table>`)
  await page.click('#kg button'); await run('')
  expect('a column of fields: moves nothing, marked sorted, the check agrees', await page.evaluate(() => [kg.getAttribute('aria-sort'), [...document.querySelectorAll('input')].map((i) => i.value).join(' ')]), ['ascending', '12 9 2'])

  for (const [column, cell] of [['figures', (i) => `<data value="${i}">${i}</data>`], ['text', (i) => `Variety ${i}`]]) {
    await blank(`<insufferable-table><table><thead><tr><th id="kg" aria-sort="none"><button type="button">X</button></th></tr></thead><tbody>${Array.from({ length: 1000 }, (_, i) => `<tr><td>${cell(i)}</td></tr>`).join('')}</tbody></table></insufferable-table>`)
    await load(page, [...changes, [`connectedCallback() {`, `connectedCallback() {\n        window.check = () => this.#check();`]])
    await page.click('#kg button')
    const ms = await page.evaluate(() => { const t = performance.now(); for (let i = 0; i < 100; i++) check(); return (performance.now() - t) / 100 })
    expect(`1,000 rows of ${column}: still ascending`, await page.getAttribute('#kg', 'aria-sort'), 'ascending')
    see(`1,000 rows of ${column}, one check in order (mean of 100), ms`, Math.round(ms * 100) / 100)
  }
})
