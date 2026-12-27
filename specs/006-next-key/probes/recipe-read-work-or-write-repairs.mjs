// What two strangers broke in the recipe, and what mends it. Each repair stands beside the case without it.
// The markup and the lines of script are the recipe's own, so the file fails if the recipe loses them.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const recipe = readFileSync(new URL('../recipes/read-work-or-write.md', import.meta.url), 'utf8')
const blocks = (kind) => [...recipe.matchAll(new RegExp('```' + kind + '\\n([\\s\\S]*?)```', 'g'))].map((m) => m[1].replaceAll('/node_modules/insufferable/dist', '/dist'))
const [read, heading, work, write, first] = blocks('html')
const [css] = blocks('css'), [late] = blocks('js')
const ready = async (page) => { await page.waitForFunction(() => customElements.get('insufferable-table')); await page.waitForTimeout(100) }
const keys = async (page, ...all) => { for (const key of all) { await page.keyboard.press(key); await page.waitForTimeout(60) } }
const active = (page) => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'body' : e.ariaLabel || e.id || e.name || e.textContent.trim().slice(0, 30) })
const catching = (page) => page.evaluate(() => { window.got = []; addEventListener('submit', (e) => { e.preventDefault(); got.push(String(new URLSearchParams(new FormData(e.target, e.submitter)))) }) })
const got = (page) => page.evaluate(() => window.got)

// The kit as proposed: with no cell of its own yet, the grid takes the one that has the focus.
const marks = 'const row = grid.findIndex((cells) => cells.includes(this.#cell));\n        if (row >= 0)'
const mended = (source) => {
  if (source.split(marks).length !== 2) throw new Error('table.js has changed: the patch has no place')
  return source.replace(marks, `if (!this.#cell) {
            const active = this.getRootNode().activeElement;
            this.#cell = grid.flat().find((cell) => cell.contains(active)) ?? null;
            this.#held = this.#cell !== null;
        }
        ${marks}`)
}

await probe('1: the script comes two seconds late, over the network', async ({ page, blank, base, engine, expect }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  await blank(work) // so that the page exists to be opened again below
  for (const [how, patch, line, down] of [['the kit as it is', false, '', 'Print order 41'], ['with the line of the recipe', false, `<script type="module">${late}</script>`, 'Print order 42'], ['the kit mended', true, '', 'Print order 42']]) {
    await page.route('**/components/table.js', async (route) => {
      await new Promise((done) => setTimeout(done, 2000))
      const body = readFileSync(new URL('../../../dist/components/table.js', import.meta.url), 'utf8')
      await route.fulfill({ contentType: 'text/javascript', body: patch ? mended(body) : body })
    })
    await page.goto('about:blank')
    await page.route('**/late.html', (route) => route.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="en"><title>late</title>${work}<button id="after">after</button>${line}` }))
    await page.goto(`${base}/late.html`, { waitUntil: 'commit' })
    await page.locator('[aria-label="Print order 41"]').focus()
    expect(`${how}: she is there before the script`, await page.evaluate(() => [!customElements.get('insufferable-table'), document.activeElement.value]), [true, '41'])
    await ready(page); await keys(page, 'ArrowDown')
    expect(`${how}: Down`, await active(page), down)
    if (down.endsWith('41')) {
      await keys(page, tab); expect(`${how}: the next Tab leaves the table`, await active(page), 'after')
      await keys(page, engine === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab', 'ArrowDown'); expect(`${how}: gone out and come back, Down moves`, await active(page), 'Print order 41')
    }
    await page.unroute('**/components/table.js'); await page.unroute('**/late.html')
  }
})

await probe('2: the mended kit, grid written later, and a focus that is elsewhere', async ({ page, blank, expect }) => {
  await page.route('**/components/table.js', (route) => route.fulfill({ contentType: 'text/javascript', body: mended(readFileSync(new URL('../../../dist/components/table.js', import.meta.url), 'utf8')) }))
  await blank(work.replace(' grid>', '>')); await ready(page)
  await page.focus('[aria-label="Print order 41"]'); await page.evaluate(() => document.querySelector('insufferable-table').setAttribute('grid', '')); await page.waitForTimeout(100)
  await keys(page, 'ArrowDown'); expect('grid added under her: Down', await active(page), 'Print order 42')
  await blank(work); await page.focus('[name=do]'); await ready(page)
  expect('focus outside: left alone', await page.evaluate(() => document.activeElement.name), 'do')
})

await probe('3: Enter in the queue', async ({ page, blank, expect }) => {
  const old = first.replace("row[up ? 'after' : 'before'](other)", "other[up ? 'before' : 'after'](row)")
  expect('the control differs', old !== first, true)
  for (const [how, html, focus] of [['the recipe', first, '43'], ['control, the chosen row moves', old, 'body']]) {
    await blank(html, { css: false }); await page.check('[value="43"]'); await page.focus('[value="43"]'); await keys(page, 'Enter')
    expect(`${how}: order, focus`, await page.evaluate(() => [[...document.querySelectorAll('input')].map((i) => i.value).join(), document.activeElement.value ?? 'body']), ['41,43,42', focus])
  }
  await blank(first, { css: false }); await page.check('[value="41"]')
  for (const n of [2, 3, 3]) { await page.click('[value=down]'); expect('Move down', await page.$eval('output', (o) => o.value), `Order 41 is ${n} of 3.`) }
})

await probe('4: Remove in each written row', async ({ page, blank, expect }) => {
  const rows = write.replace(/(aria-labelledby="(\w+) kg"><\/td>)/g, '$1<td><button name="remove" value="$2" aria-label="Remove $2">Remove</button></td>')
  const save = '  <button>Save weights</button>\n'
  for (const [how, html, want] of [['Save below', rows, ['vranja=9&remove=vranja&champion=12']], ['Save above', rows.replace(save, '').replace('  <table>', save + '  <table>'), ['vranja=9&champion=12']]]) {
    await blank(html, { css: false }); await catching(page); await page.focus('[name=champion]'); await keys(page, 'Enter')
    expect(`${how}: Enter in Champion sends`, await got(page), want)
    if (how === 'Save above') expect('sent by a script, the focus stays in the field', await active(page), 'champion')
  }
})

await probe('5: Finish held, and pressed twice', async ({ page, blank, expect }) => {
  const four = work.replace('</tbody>', [43, 44].map((n) => `<tr><td></td><th scope="row">Order ${n}</th><td><button name="finish" value="${n}" aria-label="Finish order ${n}">Finish</button></td></tr>`).join('') + '</tbody>')
  for (const [how, guard, held, want] of [['held', false, true, 4], ['held, repeats ignored', true, true, 1], ['pressed twice, repeats ignored', true, false, 2]]) {
    await blank(four); await ready(page); await catching(page)
    await page.evaluate((guard) => {
      addEventListener('submit', (e) => e.submitter.closest('tr').remove())
      if (guard) addEventListener('keydown', (e) => { if (e.repeat && e.key === 'Enter') e.preventDefault() })
    }, guard)
    await page.focus('[aria-label="Finish order 41"]')
    if (held) { for (let i = 0; i < 4; i++) { await page.keyboard.down('Enter'); await page.waitForTimeout(60) } await page.keyboard.up('Enter') } else await keys(page, 'Enter', 'Enter')
    expect(`${how}: orders finished`, (await got(page)).length, want)
  }
})

await probe('6: every row header held; a sort cancelled; a name over two rows', async ({ page, blank, expect }) => {
  const cells = (tag, text) => `<${tag}>${text}</${tag}>`.repeat(6)
  const wide = (style) => `<style>${style}</style><script type="module" src="/dist/components/table.js"></script><insufferable-table style="width:200px" tabindex="0" role="region" aria-labelledby="c"><table><caption id="c">Weeks</caption><thead><tr><th>Name</th>${cells('th', 'Week of the year')}</tr></thead><tbody><tr><th scope="row">Vranja</th>${cells('td', 12)}</tr></tbody><tfoot><tr><th scope="row">Total</th>${cells('td', 12)}</tr></tfoot></table></insufferable-table>`
  const held = () => page.evaluate(() => { const box = document.querySelector('insufferable-table'); box.scrollLeft = 150; return [...document.querySelectorAll('tr > :first-child')].map((e) => { const r = e.getBoundingClientRect(); return Math.abs(r.left - box.getBoundingClientRect().left) < 1 && e.contains(document.elementFromPoint(r.left + 15, r.top + r.height / 2)) }) })
  await blank(wide(css)); await ready(page); expect('corner, name, total held', await held(), [true, true, true])
  await blank(wide(css.replace(':is(tbody, tfoot) th', 'tbody th'))); await ready(page); expect('control, tbody alone: the total goes', await held(), [true, true, false])

  const sorting = read.replace('<th scope="col">Kilograms</th>', heading.trim()).replace('<table>', '<script type="module" src="/dist/components/table.js"></script><insufferable-table><table>').replace('</table>', '</table></insufferable-table>')
  for (const [how, where, capture, want] of [['on the document, capture', 'html', true, 'none'], ['control: on the element, no capture', 'insufferable-table', false, 'ascending']]) {
    await blank(sorting); await ready(page)
    await page.evaluate(([where, capture]) => document.querySelector(where).addEventListener('command', (event) => { if (event.command === '--sort') event.preventDefault() }, { capture }), [where, capture])
    await page.click('thead button'); expect(`sort cancelled ${how}: the mark`, await page.$eval('[aria-sort]', (th) => th.ariaSort), want)
  }

  await blank(sorting.replace(/<tbody>[^]*<\/tbody>/, '<tbody><tr><th scope="rowgroup" rowspan="2">Vranja</th><td></td><td><data value="9">9</data></td></tr><tr><td></td><td><data value="30">30</data></td></tr><tr><th scope="row">Champion</th><td></td><td><data value="12">12</data></td></tr></tbody>')); await ready(page)
  await page.click('thead button')
  expect('a name over two rows: its second row is torn off', await page.$$eval('tbody tr', (all) => all.map((r) => r.textContent.trim())), ['30', 'Vranja9', 'Champion12'])
})

await probe('7: the first column of a grid hidden by a media query', async ({ page, blank, engine, expect }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  for (const [how, from, to, lands] of [['the window narrows with the page open', 900, 390, false], ['control, it stays wide', 900, 900, true], ['narrow from the start: the grid chooses a cell that shows', 390, 390, true]]) {
    await page.setViewportSize({ width: from, height: 700 })
    await blank(`<style>@media (width < 600px) { tr > :nth-child(1) { display: none } }</style>${work}<button id="after">after</button>`); await ready(page)
    await page.setViewportSize({ width: to, height: 700 }); await page.waitForTimeout(100)
    await page.focus('[name=do]'); await keys(page, tab)
    expect(`${how}: Tab lands in the table, after it`, await page.evaluate(() => [document.activeElement.closest('table') !== null, document.activeElement.id === 'after']), [lands, !lands])
  }
})

// A server of three orders. It keeps what arrives when it answers, as one that does the work first would.
await probe('8: the queue sends the place, each after the answer to the last', async ({ page, blank, expect }) => {
  const comment = '    // Send the place she now sees, not the step: order=43 and place=2.\n'
  if (!first.includes(comment)) throw new Error('the recipe has lost its comment')
  const place = `const body = new URLSearchParams({ order: row.querySelector('input').value, place: rows.indexOf(row) + 1 })\n`
  const post = `fetch('/queue', { method: 'POST', body })`
  const chained = first.replace(comment, place + `window.last = (window.last ?? Promise.resolve()).then(() => ${post})\n`)
  const loose = first.replace(comment, place + post + '\n')
  const guarded = first.replace('event.preventDefault()\n', `event.preventDefault()
    const body = new URLSearchParams(new FormData(queue, event.submitter))
    if (!window.waiting) { window.waiting = true; ${post}.then(() => { window.waiting = false }) }\n`)
  const run = async (html, delays, twice = false) => {
    let held = ['41', '42', '43'], n = 0
    const act = (sent) => {
      const order = sent.get('order'), from = held.indexOf(order)
      const to = sent.has('place') ? Number(sent.get('place')) - 1 : Math.max(0, from - 1)
      held = held.filter((each) => each !== order); held.splice(to, 0, order)
    }
    await page.unrouteAll(); await page.route('**/queue', async (route) => {
      const sent = new URLSearchParams(route.request().postData())
      await new Promise((done) => setTimeout(done, delays[n++] ?? 50))
      act(sent); if (twice) act(sent)
      await route.fulfill({ body: '' })
    })
    await blank(html, { css: false }); await page.check('[value="43"]')
    await page.click('[value=up]'); if (!twice) await page.click('[value=up]')
    await page.waitForTimeout(900)
    return [await page.$$eval('input', (all) => all.map((each) => each.value).join()), held.join()]
  }
  expect('two presses, places in turn: page, server', await run(chained, [400, 50]), ['43,41,42', '43,41,42'])
  expect('control, places not in turn, the first slower', await run(loose, [400, 50]), ['43,41,42', '41,43,42'])
  expect('control, the step, with a guard that ignores presses', await run(guarded, [400, 50]), ['43,41,42', '41,43,42'])
  expect('one press received twice, the place', await run(chained, [50], true), ['41,43,42', '41,43,42'])
  expect('control, one press received twice, the step', await run(guarded, [50], true), ['41,43,42', '43,41,42'])
})
