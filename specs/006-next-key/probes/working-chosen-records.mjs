// What "all" takes when some records are not in view: hidden, on another page, appended, or not drawn.
import { probe } from './browser.mjs'

const script = '<script type="module" src="/dist/components/table.js"></script>'
const wait = (page) => page.waitForFunction(() => customElements.get('insufferable-table'))
const head = '<thead><tr><th scope="col"><input type="checkbox" aria-label="Select all"></th><th scope="col">Order</th></tr></thead>'
const row = (i, extra = '') => `<tr${extra}><td><input type="checkbox" name="order" value="${i}" aria-label="Select ${i}"${i === 1 || i === 4 ? ' checked' : ''}></td><td>${i}</td></tr>`
const six = `<insufferable-table><table aria-label="Orders">${head}<tbody>${[1, 2, 3, 4, 5, 6].map((i) => row(i)).join('')}</tbody></table></insufferable-table>`
const state = (page) => page.evaluate(() => {
  const all = document.querySelector('thead input')
  return { header: all.indeterminate ? 'mixed' : all.checked ? 'checked' : 'unchecked', checked: [...document.querySelectorAll('tbody input:checked')].map((b) => +b.value), shown: [...document.querySelectorAll('tbody tr')].filter((r) => r.checkVisibility()).map((r) => +r.cells[1].textContent) }
})

await probe('chosen records', async ({ page, engine, blank, see, expect }) => {
  // Control: nothing hidden.
  await blank(six + script); await wait(page)
  await page.getByLabel('Select all').click()
  expect('control: all six checked, header agrees', await state(page), { header: 'checked', checked: [1, 2, 3, 4, 5, 6], shown: [1, 2, 3, 4, 5, 6] })

  // 1. Filter, then all. Rows 4, 5, 6 go; 4 was checked.
  const ways = {
    'hidden attribute': () => [4, 5, 6].forEach((i) => { document.querySelectorAll('tbody tr')[i - 1].hidden = true }),
    'stylesheet rule': () => { document.head.insertAdjacentHTML('beforeend', '<style>.out{display:none}</style>'); [4, 5, 6].forEach((i) => document.querySelectorAll('tbody tr')[i - 1].classList.add('out')) },
    'rows removed': () => { window.gone = [...document.querySelectorAll('tbody tr')].slice(3); window.gone.forEach((r) => r.remove()) },
  }
  for (const [way, hide] of Object.entries(ways)) {
    await blank(six + script); await wait(page)
    await page.evaluate(hide)
    see(`1 ${way}, before`, await state(page))
    await page.getByLabel('Select all').click()
    see(`1 ${way}, after one press`, await state(page))
    if (way === 'rows removed') {
      await page.evaluate(() => document.querySelector('tbody').append(...window.gone))
      see(`1 ${way}, put back`, await state(page))
    } else {
      await page.getByLabel('Select all').click()
      see(`1 ${way}, second press`, await state(page))
    }
  }
  // Every checked row filtered out.
  await blank(six + script); await wait(page)
  await page.evaluate(() => [1, 4].forEach((i) => { document.querySelectorAll('tbody tr')[i - 1].hidden = true }))
  see('1 both checked rows hidden', await state(page))

  // 2. What is sent. Row 2 hidden and checked, row 3 disabled and checked, row 4 removed and checked, row 5 out by stylesheet and checked.
  const form = `<style>.out{display:none}</style><form><insufferable-table><table aria-label="Orders">${head.replace('<th scope="col">Order</th>', '<th scope="col" aria-sort="none"><button>Order</button></th>')}<tbody>${[1, 2, 3, 4, 5, 6].map((i) => row(i)).join('')}</tbody></table></insufferable-table><button name="print" value="labels">Print labels</button></form>`
  for (const kit of [false, true]) {
    const who = kit ? 'with the kit' : 'no kit script'
    await blank(form + (kit ? script : '')); if (kit) await wait(page)
    await page.evaluate(() => {
      window.sent = []
      document.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); window.sent.push([...new FormData(e.target, e.submitter)].map((p) => p.join('='))) })
      const rows = [...document.querySelectorAll('tbody tr')]
      rows.forEach((r) => { r.querySelector('input').checked = true })
      rows[1].hidden = true; rows[2].querySelector('input').disabled = true; rows[4].className = 'out'; rows[3].remove()
    })
    await page.getByRole('button', { name: 'Print labels' }).click()
    see(`2 ${who}: entries on Print labels`, await page.evaluate(() => window.sent.at(-1)))
    await page.evaluate(() => { window.sent = [] })
    await page.locator('thead button').click()
    see(`2 ${who}: forms sent by a press on the sort button`, await page.evaluate(() => window.sent))
    await page.evaluate(() => { window.sent = [] })
    await page.evaluate(() => { window.commands = 0; document.addEventListener('command', () => window.commands++, { capture: true }) })
    await page.locator('tbody input').first().press('Enter')
    see(`2 ${who}: commands sent by that Enter`, await page.evaluate(() => window.commands))
    see(`2 ${who}: forms sent by Enter on a row's box`, await page.evaluate(() => window.sent))
  }

  // Is it the sort button that stops Enter? The same form and script, the column without a button.
  await blank(form.replace('<button>Order</button>', 'Order') + script); await wait(page)
  await page.evaluate(() => { window.sent = 0; document.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); window.sent++ }) })
  await page.locator('tbody input').first().press('Enter')
  see('2 with the kit, no sort button: forms sent by Enter on a row\'s box', await page.evaluate(() => window.sent))

  // 3. A page of a longer list: 1,000 orders, this is the first 20 of them as the server has them.
  const kilos = Array.from({ length: 1000 }, (_, i) => (i * 379 + 500) % 1000)
  const tr = (k, i) => `<tr><td><input type="checkbox" aria-label="Select ${i}"></td><td><data value="${k}">${k}</data></td></tr>`
  await blank(`<insufferable-table><table aria-label="Orders">${head.replace('<th scope="col">Order</th>', '<th scope="col" aria-sort="none"><button>Kilograms</button></th>')}<tbody>${kilos.slice(0, 20).map(tr).join('')}</tbody></table></insufferable-table><nav aria-label="Pagination"><ul class="pagination"><li><a href="?p=1" aria-current="page">1</a></li><li><a href="?p=2">2</a></li><li><a href="?p=50">50</a></li></ul></nav>${script}`)
  await wait(page)
  await page.locator('thead button').click()
  const read = () => page.evaluate(() => { const v = [...document.querySelectorAll('tbody data')].map((d) => +d.value); return { ariaSort: document.querySelector('th[aria-sort]').getAttribute('aria-sort'), rows: v.length, first: v[0], last: v.at(-1), inOrder: v.every((x, i) => !i || v[i - 1] <= x) } })
  see('3 after sorting page 1', await read())
  see('3 smallest and largest of all 1,000', [Math.min(...kilos), Math.max(...kilos)])
  await page.getByLabel('Select all').click()
  await page.evaluate((html) => document.querySelector('tbody').insertAdjacentHTML('beforeend', html), kilos.slice(20, 40).map((k, i) => tr(k, i + 20)).join(''))
  see('3 after appending 20 rows', await read())
  see('3 header box after appending, all 20 having been checked', await page.$eval('thead input', (b) => b.indeterminate ? 'mixed' : String(b.checked)))

  // 4a. Which parts of a table can be left undrawn. A cell far down the page: is it skipped? The div is the control.
  for (const on of ['div', 'tbody tr', 'tbody', 'table', 'tbody td']) {
    await blank(`<style>${on === 'div' ? '.far' : on}{content-visibility:auto;contain-intrinsic-size:auto 40px}</style><table><tbody>${Array.from({ length: 400 }, (_, i) => `<tr><td><span>row ${i}</span></td></tr>`).join('')}</tbody></table><div style="height:9000px"></div><div class="far"><span id="in">x</span></div>`)
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done, 100))))
    see(`4 content-visibility auto on ${on}: far content still drawn`, await page.evaluate((on) => (on === 'div' ? document.getElementById('in') : on === 'table' ? (document.querySelector('.far').before(document.querySelector('table')), document.querySelector('td span')) : [...document.querySelectorAll('td span')].at(-1)).checkVisibility({ contentVisibilityAuto: true }), on))
  }
  // hidden="until-found" on a row.
  await blank('<table><tbody><tr hidden="until-found"><td>in a hidden row</td></tr><tr><td>in a shown row</td></tr></tbody></table>')
  see('4 hidden="until-found" row: height in px, cell visible', await page.evaluate(() => [document.querySelector('tr').getBoundingClientRect().height, document.querySelector('td').checkVisibility()]))

  if (engine !== 'chromium') return
  // 4b. Timing. Each figure ends after the next frame, so about 16 ms is the floor ("nothing").
  const median = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)]
  for (const n of [500, 1000, 5000]) {
    const body = Array.from({ length: n }, (_, i) => `<tr><td><input type="checkbox" aria-label="Select ${i}"></td><td>Order ${i}</td><td>The market</td><td>Champion</td><td><data value="${i % 97}">${i % 97}</data></td></tr>`).join('')
    const table = `<table aria-label="Orders"><thead><tr><th><input type="checkbox" aria-label="Select all"></th><th>Order</th><th>Buyer</th><th>Variety</th><th>Kg</th></tr></thead><tbody>${body}</tbody></table>`
    for (const [kind, html] of Object.entries({
      plain: table,
      'plain, content-visibility on rows': `<style>tbody tr{content-visibility:auto;contain-intrinsic-size:auto 40px}</style>${table}`,
      'insufferable-table': `<insufferable-table>${table}</insufferable-table>${script}`,
      'insufferable-table grid': `<insufferable-table grid>${table}</insufferable-table>${script}`,
    })) {
      const runs = { nothing: [], load: [], all: [], one: [], arrow: [] }
      for (let go = 0; go < 3; go++) {
        await blank(html)
        if (html.includes('<insufferable-table')) await wait(page)
        runs.load.push(await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(() => done(performance.now()))))))
        await page.waitForTimeout(300)
        const time = (what) => page.evaluate((what) => new Promise((done) => {
          let act = () => {}
          if (what === 'all') act = () => document.querySelector('thead input').click()
          if (what === 'one') act = () => document.querySelector('tbody input').click()
          if (what === 'arrow') { const box = document.querySelector('tbody input'); box.focus(); act = () => box.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })) }
          requestAnimationFrame(() => setTimeout(() => { const t = performance.now(); act(); requestAnimationFrame(() => setTimeout(() => done(performance.now() - t))) }))
        }), what)
        runs.nothing.push(await time('nothing'))
        runs.all.push(await time('all'))
        runs.one.push(await time('one'))
        if (kind.endsWith('grid')) {
          runs.arrow.push(await time('arrow'))
          if (go === 0) expect(`4 ${n} grid: the arrow moved`, await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Select 1')
        }
      }
      see(`4 ${n} rows, ${kind}, ms (median of 3)`, Object.fromEntries(Object.entries(runs).filter(([, v]) => v.length).map(([k, v]) => [k, Math.round(median(v))])))
    }
  }
})
