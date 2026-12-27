// What a table goes on saying after it changes: the sort mark, a refused sort, what sorts badly, a hidden column.
// node specs/006-next-key/probes/recipe-read-work-or-write-stale.mjs   (ONLY=1,4 runs some)
import { probe as run } from './browser.mjs'

const only = process.env.ONLY?.split(',')
const probe = (title, steps) => !only || only.includes(title[0]) ? run(title, steps) : null
const load = async (page) => { await page.addScriptTag({ url: '/dist/components/table.js', type: 'module' }); await page.waitForFunction(() => customElements.get('insufferable-table')) }
const table = (head, body, foot = '') => `<insufferable-table><table aria-label="Store"><thead><tr>${head}</tr></thead><tbody>${body}</tbody>${foot}</table></insufferable-table>`
const sortable = (name, id = '') => `<th scope="col" aria-sort="none" ${id && `id="${id}"`}><button type="button">${name}</button></th>`

await probe('1: the mark of order', async ({ page, blank, see, expect }) => {
  const row = (name, kg) => `<tr><th scope="row">${name}</th><td><data value="${kg}">${kg}</data></td></tr>`
  const changes = {
    'a: append 10 kg': () => document.querySelector('tbody').insertAdjacentHTML('beforeend', '<tr><th scope="row">Portugal</th><td><data value="10">10</data></td></tr>'),
    'b: Vranja 9 becomes 30': () => { const d = [...document.querySelectorAll('tbody tr')].find((r) => r.cells[0].textContent === 'Vranja').querySelector('data'); d.value = '30'; d.textContent = '30' },
    'c: Meech moved up': () => { const r = [...document.querySelectorAll('tbody tr')].at(-1); r.previousElementSibling.before(r) },
    'd: Vranja removed (control)': () => [...document.querySelectorAll('tbody tr')].find((r) => r.cells[0].textContent === 'Vranja').remove(),
    'e: a name changes': () => { document.querySelector('tbody th').textContent = 'Zzz' },
  }
  const state = () => page.evaluate(() => {
    const kg = [...document.querySelectorAll('tbody data')].map((d) => Number(d.value))
    const mark = document.querySelector('#kg').getAttribute('aria-sort')
    const real = kg.every((v, i) => !i || kg[i - 1] <= v) ? 'ascending' : kg.every((v, i) => !i || kg[i - 1] >= v) ? 'descending' : 'none'
    return { mark, kg, real, true: mark === 'none' || mark === real }
  })
  for (const [how, change] of Object.entries(changes)) {
    for (const reset of [false, true]) {
      await blank(table(sortable('Variety') + sortable('Kilograms', 'kg'), [['Champion', 12], ['Vranja', 9], ['Star', 2], ['Meech', 20]].map((r) => row(...r)).join('')))
      await load(page)
      await page.click('#kg button')
      await page.evaluate(change)
      if (reset) await page.evaluate(() => document.querySelector('#kg').setAttribute('aria-sort', 'none'))
      await page.waitForTimeout(50)
      const before = await state()
      let presses = 0, first
      for (let s = before; !(s.mark === 'ascending' && s.real === 'ascending'); s = await state()) { if (presses === 3) break; await page.click('#kg button'); presses++; first ??= await state() }
      see(`${how}${reset ? ', page writes none' : ''}`, { mark: before.mark, kg: before.kg.join(' '), statementTrue: before.true, afterOnePress: first && `${first.mark} ${first.kg.join(' ')}`, pressesToAscending: presses })
      if (!reset) expect(`${how}: mark true`, before.true, how[0] === 'd' || how[0] === 'e')
      expect(`${how}${reset ? ' (none)' : ''}: presses`, presses, reset ? 1 : how[0] === 'd' || how[0] === 'e' ? 0 : 2)
    }
  }
})

await probe('2: a refused sort', async ({ page, blank, expect }) => {
  for (const refuse of [false, true]) {
    await blank(table(sortable('Kilograms', 'kg'), '<tr><td>12</td></tr><tr><td>9</td></tr>'))
    await load(page)
    if (refuse) await page.evaluate(() => addEventListener('command', (e) => e.preventDefault(), true))
    await page.click('#kg button')
    expect(refuse ? 'cancelled' : 'not cancelled (control)', await page.evaluate(() => [kg.getAttribute('aria-sort'), ...[...document.querySelectorAll('tbody td')].map((c) => c.textContent)]), refuse ? ['none', '12', '9'] : ['ascending', '9', '12'])
  }
})

await probe('3: what sorts badly', async ({ page, blank, see, expect }) => {
  const field = (v, data) => `${data ? `<data value="${v}"></data>` : ''}<input type="number" value="${v}" aria-label="kg">`
  const cases = {
    'equal figures, A B C': ['<data value="5">A</data>', '<data value="2">B</data>', '<data value="5">C</data>'],
    'empty cell among figures': ['12', '', '9', '2'],
    'bare 12 kg, 9 kg, 2 kg': ['12 kg', '9 kg', '2 kg'],
    'bare 1.5 kg, 1.25 kg': ['1.5 kg', '1.25 kg'],
    'bare 1,200 and 900': ['1,200', '900', '1,000'],
    'bare date beside <time>': ['<time datetime="2026-04-10">10 April 2026</time>', '5 March 2026', '<time datetime="2026-01-20">20 January 2026</time>'],
    'number fields': [field(12), field(9), field(2)],
    'data beside each field': [field(12, true), field(9, true), field(2, true)],
  }
  const read = () => page.$$eval('tbody td', (all) => all.map((c) => c.querySelector('input')?.value ?? c.textContent))
  for (const [how, cells] of Object.entries(cases)) {
    await blank(table(sortable('X', 'x'), cells.map((c) => `<tr><td>${c}</td></tr>`).join('')))
    await load(page)
    await page.click('#x button'); const up = await read()
    await page.click('#x button'); const down = await read()
    see(how, { up: up.join(' | '), down: down.join(' | ') })
    if (how === 'number fields') expect('number fields: the mark still claims an order', await page.getAttribute('#x', 'aria-sort'), 'descending')
    const want = { 'equal figures, A B C': 'B A C', 'empty cell among figures': ' 2 9 12', 'bare 12 kg, 9 kg, 2 kg': '2 kg 9 kg 12 kg', 'bare 1,200 and 900': '1,000 1,200 900', 'number fields': '12 9 2', 'bare 1.5 kg, 1.25 kg': '1.5 kg 1.25 kg', 'bare date beside <time>': '5 March 2026 20 January 2026 10 April 2026', 'data beside each field': '2 9 12' }[how]
    if (want !== undefined) expect(`${how}: ascending`, up.join(' '), want)
    if (how === 'data beside each field') {
      // the figure 2, now first after two presses is last: sort ascending again, then change the smallest to 50
      await page.click('#x button')
      await page.locator('tbody input').first().fill('50')
      await page.click('#x button'); await page.click('#x button')
      expect('field changed 2 to 50, data not: ascending still puts it first', (await read()).join(' '), '50 9 12')
    }
  }
})

await probe('4: a hidden column and a total', async ({ page, blank, see, expect }) => {
  const names = ['Variety', 'Rootstock', 'Row', 'Kilograms', 'Value']
  const hidden = '@media (max-width: 500px) { SEL { display: none } }'
  const span = (cls) => `<tfoot><tr><th scope="row" colspan="3">Total</th><td>KG</td><td>EUR</td></tr></tfoot>`
  const each = (cls) => `<tfoot><tr><th scope="row">Total</th><td></td><td ${cls}></td><td>KG</td><td>EUR</td></tr></tfoot>`
  const variants = {
    'colspan, :nth-child(3)': ['tr > :nth-child(3)', '', span],
    'colspan, class on the cells': ['.wide', 'class="wide"', span],
    'one cell each, :nth-child(3)': ['tr > :nth-child(3)', '', each],
    'one cell each, class': ['.wide', 'class="wide"', each],
  }
  for (const [how, [sel, cls, foot]] of Object.entries(variants)) {
    for (const width of [800, 390]) {
      await page.setViewportSize({ width, height: 700 })
      const head = names.map((n, i) => `<th scope="col" aria-sort="none" id="h${i}" ${i === 2 ? cls : ''}><button type="button">${n}</button></th>`).join('')
      const body = [['Champion', 'Q-A', '3', '12', '30'], ['Vranja', 'Q-C', '1', '9', '50']].map((r) => `<tr>${r.map((v, i) => `<td ${i === 2 ? cls : ''}>${v}</td>`).join('')}</tr>`).join('')
      await blank(`<style>${hidden.replace('SEL', sel)}</style>${table(head, body, foot(cls))}`)
      await load(page)
      const under = () => page.evaluate(() => {
        const box = (e) => e.getBoundingClientRect()
        const heads = [...document.querySelectorAll('thead th')].filter((h) => h.checkVisibility())
        return Object.fromEntries([...document.querySelectorAll('tfoot td')].filter((c) => c.textContent).map((c) => [c.textContent,
          heads.find((h) => Math.abs(box(h).left - box(c).left) < 1 && Math.abs(box(h).right - box(c).right) < 1)?.textContent ?? 'no heading has these edges']))
      })
      const got = await under()
      see(`${how} at ${width}`, got)
      const truth = width === 800 || how.startsWith('one cell')
      expect(`${how} at ${width}: each total under its own heading`, got.KG === 'Kilograms' && got.EUR === 'Value', truth)
      if (width === 390) {
        await page.click('#h3 button')
        expect(`${how}: sorted by Kilograms, past the hidden column`, await page.$$eval('tbody td:nth-child(4)', (all) => all.map((c) => c.textContent)), ['9', '12'])
      }
    }
  }
})
