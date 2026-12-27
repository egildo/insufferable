// Tries to make the recipe "read, work down or write" false, with the keyboard or a change to its content.
// Markup is copied from the recipe's own blocks.
// An `expect` states what happens now. A line that begins `limit` is a break that still works, and the recipe warns of it.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const recipe = readFileSync(new URL('../recipes/read-work-or-write.md', import.meta.url), 'utf8')
const [read, heading, work, write, first] = [...recipe.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1].replaceAll('/node_modules/insufferable/dist', '/dist'))
const noScript = work.replace(/<script[^>]*><\/script>/, '')
const load = async (page) => { await page.addScriptTag({ url: '/dist/components/table.js', type: 'module' }); await page.waitForFunction(() => customElements.get('insufferable-table')); await page.waitForTimeout(100) }
const active = (page) => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'body' : e.ariaLabel || e.name || e.textContent.trim().slice(0, 30) })
const catching = (page) => page.evaluate(() => { window.got = []; addEventListener('submit', (e) => { e.preventDefault(); got.push(String(new URLSearchParams(new FormData(e.target, e.submitter)))) }) })
const keys = async (page, ...all) => { for (const key of all) { await page.keyboard.press(key); await page.waitForTimeout(60) } }

await probe('A: the script arrives while she is in the table', async ({ page, blank, engine, see, expect }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  for (const late of [false, true]) {
    await blank(noScript + '<button id="after">after</button><div style="height:2000px"></div>')
    if (!late) await load(page)
    await page.focus('[aria-label="Print order 41"]')
    if (late) await load(page)
    await keys(page, 'ArrowDown')
    const after = await active(page)
    if (late) expect('limit, late: Down does nothing', after, 'Print order 41')
    else expect('control, script first: Down goes to the next row', after, 'Print order 42')
    see('scrollY', await page.evaluate(() => scrollY))
    if (late) { await keys(page, tab); see('late: then Tab lands on', await active(page)) }
  }
})

await probe('B: a written table gains a button or a textarea per row', async ({ page, blank, expect }) => {
  const remove = (type) => write.replace(/(aria-labelledby="(\w+) kg"><\/td>)/g, `$1<td><button ${type}name="remove" value="$2">Remove</button></td>`)
  for (const [what, html, want] of [['as written', write, ['vranja=9&champion=12']], ['limit: with a Remove button per row', remove(''), ['vranja=9&remove=vranja&champion=12']], ['control, Remove type=button', remove('type="button" '), ['vranja=9&champion=12']]]) {
    await blank(html, { css: false }); await catching(page)
    await page.focus('[name=champion]'); await keys(page, 'Enter')
    expect(`${what}: Enter in Champion sends`, await page.evaluate(() => got), want)
  }
  await blank(write.replace(/(aria-labelledby="(\w+) kg"><\/td>)/g, '$1<td><textarea name="note-$2" aria-label="Note $2"></textarea></td>'), { css: false }); await catching(page)
  await page.focus('[name=note-vranja]'); await keys(page, 'Enter')
  expect('with a note per row: Enter begins a new line there, and sends nothing', await page.evaluate(() => got.length), 0)
})

await probe('C: Enter on a radio of the queue', async ({ page, blank, expect }) => {
  await blank(first, { css: false })
  await page.check('[value="43"]'); await page.focus('[value="43"]'); await keys(page, 'Enter')
  expect('order after Enter', await page.$$eval('input', (all) => all.map((i) => i.value).join()), '41,43,42')
  expect('focus after Enter', await page.evaluate(() => document.activeElement.value ?? 'body'), '43')
})

await probe('D: a variety with two batches (rowspan), sorted', async ({ page, blank, see, expect }) => {
  const two = `<insufferable-table><table><thead><tr><th scope="col">Variety</th>${heading.trim()}</tr></thead><tbody>
    <tr><th scope="rowgroup" rowspan="2">Vranja</th><td><data value="9">9</data></td></tr><tr><td><data value="30">30</data></td></tr>
    <tr><th scope="row">Champion</th><td><data value="12">12</data></td></tr></tbody></table></insufferable-table>`
  await blank(two); await load(page); await page.click('thead button')
  const rows = await page.$$eval('tbody tr', (all) => all.map((r) => [...r.cells].map((c) => c.textContent).join(' ')))
  see('rows after one press', rows)
  expect('limit: 30 no longer belongs to Vranja', rows.join('|').includes('Vranja 9|30'), false)
  see('heading says', await page.$eval('th[aria-sort]', (h) => h.ariaSort))
})

await probe('E: a second weights table copied onto the page', async ({ page, blank, expect }) => {
  const jars = write.replace('Weights to correct', 'Jars to correct').replace('id="kg">Kilograms', 'id="kg">Jars').replace('action="/weights"', 'action="/jars"')
  await blank(write + jars, { css: false })
  expect('limit, one id twice: fields named "Vranja Jars"', await page.getByRole('textbox', { name: 'Vranja Jars', exact: true }).count(), 0)
})

await probe('F: a second Enter after Finish', async ({ page, blank, expect }) => {
  for (const grid of [true, false]) {
    await blank(grid ? work : work.replace(' grid>', '>')); await page.waitForFunction(() => customElements.get('insufferable-table')); await page.waitForTimeout(100)
    await page.evaluate(() => { window.got = []; document.forms[0].addEventListener('submit', (e) => { e.preventDefault(); got.push(`${e.submitter.name}=${e.submitter.value}`); if (e.submitter.name === 'finish') e.submitter.closest('tr').remove() }) })
    await page.focus('[aria-label="Finish order 41"]'); await keys(page, 'Enter', 'Enter')
    expect(`${grid ? 'limit, grid' : 'control, plain'}: two presses on 41's Finish finish`, await page.evaluate(() => got), grid ? ['finish=41', 'finish=42'] : ['finish=41'])
  }
})

await probe('G: the app redraws every row while she is in one', async ({ page, blank, expect }) => {
  await blank(work); await page.waitForFunction(() => customElements.get('insufferable-table')); await page.waitForTimeout(100)
  await page.focus('[aria-label="Print order 42"]')
  await page.evaluate(() => { const b = document.querySelector('tbody'); b.innerHTML = b.innerHTML.replaceAll(/ tabindex="-?\d"/g, '') }); await page.waitForTimeout(100)
  expect('focus after the redraw', await active(page), 'Print order 42')
})

await probe('H: right to left', async ({ page, blank, expect, see }) => {
  await blank('<div dir="rtl">' + work + '</div>'); await page.waitForFunction(() => customElements.get('insufferable-table')); await page.waitForTimeout(100)
  await page.focus('[aria-label="Print order 41"]'); await keys(page, 'ArrowDown', 'ArrowLeft')
  expect('Down then Left reaches order 42', await active(page), 'Order 42')
  const css = recipe.match(/```css\n([\s\S]*?)```/)[1]
  await blank(`<style>${css}</style><insufferable-table dir="rtl" style="width:200px"><table><thead><tr><th>Name</th>${'<th>Week of the year</th>'.repeat(6)}</tr></thead><tbody><tr><th scope="row">Vranja</th>${'<td>12</td>'.repeat(6)}</tr></tbody></table></insufferable-table>`); await load(page)
  expect('names held at the right', await page.evaluate(() => { const box = document.querySelector('insufferable-table'); box.scrollLeft = -150; return box.scrollLeft < -50 && [...document.querySelectorAll('tr > :first-child')].every((e) => Math.abs(e.getBoundingClientRect().right - box.getBoundingClientRect().right) < 1) }), true)
})

await probe('I: a weight not yet taken', async ({ page, blank, see }) => {
  const t = read.replace('<th scope="col">Kilograms</th>', heading.trim()).replace('<table>', '<insufferable-table><table>').replace('</table>', '</table></insufferable-table>').replace('</tbody>', '<tr><th scope="row">Portugal</th><td></td><td>—</td></tr></tbody>')
  await blank(t); await load(page); await page.click('thead button')
  see('ascending', await page.$$eval('tbody th', (all) => all.map((e) => e.textContent).join()))
  await page.click('thead button'); see('descending', await page.$$eval('tbody th', (all) => all.map((e) => e.textContent).join()))
})
