// The tree's keyboard: three rules for Space tried on a served copy of dist/, a native listbox beside them, then the ends,
// modified keys, controls inside a row, a held key, a cancelled key and the two tools' own listeners.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const dist = (file) => readFileSync(new URL(`../../../dist/${file}`, import.meta.url), 'utf8')
const swap = (source, from, to) => {
  if (!source.includes(from)) throw new Error(`dist has changed, not found: ${from}`)
  return source.replace(from, to)
}

// The candidates, as edits to the built element. 'today' is dist/ untouched.
function candidate(rule) {
  let tree = dist('components/tree.js')
  let keys = dist('keys.js')
  if (rule === 'today') return { tree, keys }
  keys = swap(keys, "case 'Enter':\n            return { select: current };", "case 'Enter':\n        case ' ':\n            return { select: current };")
  if (rule === 'A') return { tree, keys }
  const goes = rule === 'C'
    ? `recent && visible.some((each) => (rowOf(each)?.textContent ?? '').trim().toLowerCase().startsWith((this.#typed + ' ').toLowerCase()))`
    : 'recent'
  tree = swap(tree, 'const action = treeAction(key, current, rows);', `const recent = this.#typed !== '' && event.timeStamp - this.#typedAt < 500;
        const searching = key === ' ' && ${goes};
        if (searching) event.preventDefault();
        const action = searching ? null : treeAction(key, current, rows);`)
  tree = swap(tree, "event.key !== ' ' && ", "(event.key !== ' ' || searching) && ")
  if (rule === 'B' || rule === 'C') return { tree, keys }
  // 'repaired' is B and the other repairs, each one line.
  tree = swap(tree, 'const visible = this.#visible;\n        const current', `if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
        const visible = this.#visible;
        const current`)
  tree = swap(tree, 'if (action) {\n            event.preventDefault();', `if (/^(Arrow|Home|End)/.test(key)) { event.preventDefault(); this.#typed = ''; }
        if (action) {
            event.preventDefault();
            if (event.repeat && 'select' in action) return;`)
  tree = swap(tree, "const row = event.target.closest?.('li[role=\"treeitem\"] > span');", `if (event.target.closest?.('a[href], button, input, select, textarea, label, summary')) return;
        const row = event.target.closest?.('li[role="treeitem"] > span');`)
  return { tree, keys }
}

const script = '<script type="module" src="/dist/components/tree.js"></script>'
const rows = (...names) => `<ul>${names.map((name) => name.startsWith('<li') ? name : `<li><span>${name}</span></li>`).join('')}</ul>`
const long = (tree) => `<div style="height:120vh"></div>${tree}<div style="height:200vh"></div>`

await probe('tree keyboard', async ({ page, blank, see, expect, engine }) => {
  let rule = 'today'
  await page.route('**/dist/components/tree.js', (route) => route.fulfill({ contentType: 'text/javascript', body: candidate(rule).tree }))
  await page.route('**/dist/keys.js', (route) => route.fulfill({ contentType: 'text/javascript', body: candidate(rule).keys }))
  const listen = () => page.evaluate(() => {
    window.sent = []
    document.addEventListener('command', (event) => sent.push(`${event.command} ${event.source.querySelector(':scope > span').textContent.trim()}`), true)
  })
  const open = async (html, using = rule) => {
    rule = using
    await blank(html + script)
    await page.waitForFunction(() => !document.querySelector('insufferable-tree') || document.querySelector('[role=tree]'))
    await listen()
  }
  const focused = () => page.evaluate(() => (document.activeElement.querySelector(':scope > span') ?? document.activeElement).textContent.trim())
  const sent = () => page.evaluate(() => window.sent)

  // 1. Three rules for Space. Each case: [names, keys and pauses]. A string is typed; a number is a pause; {key} is pressed.
  const two = ['Fruit', 'Quince jelly', 'Quince paste', '<li aria-expanded="false"><span>Storing</span><ul><li><span>Jam jars</span></li></ul></li>']
  const one = ['Fruit', 'Quince', 'Sugar']
  const cases = {
    'two: "quince p"': [two, ['quince p']],
    'two: "q", Space': [two, ['q ']],
    'two: "quince", Space': [two, ['quince ']],
    'one word: "q", Space': [one, ['q ']],
    'typo: "quinse p"': [two, ['quinse p']],
    'closed branch: "jam j"': [two, ['jam j']],
    'slow: "quince", 0.7 s, " p"': [two, ['quince', 700, ' p']],
    '"q", Down, Space': [two, ['q', { key: 'ArrowDown' }, ' ']],
    'Space alone': [two, [' ']],
  }
  const table = {}
  for (const using of ['today', 'A', 'B', 'C', 'repaired']) {
    for (const [name, [names, steps]] of Object.entries(cases)) {
      await open(long(`<insufferable-tree aria-label="Parts">${rows(...names)}</insufferable-tree>`), using)
      await page.getByRole('treeitem', { name: 'Fruit' }).focus()
      await page.evaluate(() => scrollTo(0, 700))
      const before = await page.evaluate(() => scrollY)
      for (const step of steps) {
        if (typeof step === 'number') await page.waitForTimeout(step)
        else if (typeof step === 'string') await page.keyboard.type(step)
        else await page.keyboard.press(step.key)
      }
      await page.waitForTimeout(500)
      const chosen = (await sent()).map((line) => line.replace('--select ', '')).join(' + ') || 'nothing'
      table[`${using} | ${name}`] = [chosen, await focused(), Math.round(await page.evaluate(() => scrollY) - before)]
      see(`${using} | ${name} [chosen, focus, page moved]`, table[`${using} | ${name}`])
    }
  }
  expect('control: today Space alone chooses nothing and scrolls', [table['today | Space alone'][0], table['today | Space alone'][2] > 0], ['nothing', true])
  expect('A chooses Quince jelly on the way to Quince paste', table['A | two: "quince p"'][0], 'Quince jelly')
  expect('B reaches Quince paste and chooses nothing', table['B | two: "quince p"'], ['nothing', 'Quince paste', 0])
  expect('C reaches Quince paste and chooses nothing', table['C | two: "quince p"'], ['nothing', 'Quince paste', 0])
  expect('B after a typo chooses nothing', table['B | typo: "quinse p"'][0], 'nothing')
  expect('C after a typo chooses', table['C | typo: "quinse p"'][0] !== 'nothing', true)
  expect('B keeps Space for the search after an arrow', table['B | "q", Down, Space'][0], 'nothing')
  expect('repaired: an arrow ends the search, so Space chooses', table['repaired | "q", Down, Space'][0] !== 'nothing', true)

  // The same keys on a native listbox.
  for (const [name, [names, steps]] of Object.entries(cases)) {
    if (name.startsWith('closed')) continue
    await blank(long(`<select size="8" aria-label="Parts">${names.filter((n) => !n.startsWith('<')).map((n) => `<option>${n}</option>`).join('')}</select>`), { css: false })
    await page.locator('select').focus()
    await page.evaluate(() => { scrollTo(0, 700); window.changes = []; document.querySelector('select').addEventListener('change', (e) => changes.push(e.target.value)) })
    const before = await page.evaluate(() => scrollY)
    for (const step of steps) {
      if (typeof step === 'number') await page.waitForTimeout(name.startsWith('slow') ? 1500 : step)
      else if (typeof step === 'string') await page.keyboard.type(step)
      else await page.keyboard.press(step.key)
    }
    await page.waitForTimeout(500)
    see(`native | ${name} [value, change events, page moved]`, await page.evaluate((b) => [document.querySelector('select').value, window.changes, Math.round(scrollY - b)], before))
  }

  // 2. Ends and dead keys, in a pane that scrolls both ways, inside a page that scrolls.
  const tall = ['First', '<li aria-expanded="true"><span>Branch</span><ul><li><span>Leaf</span></li></ul></li>', ...Array.from({ length: 12 }, (_, i) => `Line ${i + 1}`), 'Last']
  const ends = [['Last', 'ArrowDown', 200], ['First', 'ArrowUp', 40], ['Leaf', 'ArrowRight', 0], ['First', 'ArrowLeft', 40], ['First', 'Home', 40], ['Last', 'End', 200], ['Line 2', 'ArrowDown', null]]
  for (const using of ['today', 'repaired']) {
    const moves = {}
    for (const [from, key, top] of ends) {
      await open(long(`<div id="pane" style="height:160px;width:220px;overflow:auto"><insufferable-tree aria-label="Parts" style="display:block;width:600px">${rows(...tall)}</insufferable-tree></div>`), using)
      const before = await page.evaluate(([from, top]) => {
        const node = [...document.querySelectorAll('li')].find((li) => li.querySelector(':scope > span').textContent === from)
        node.focus({ preventScroll: true })
        scrollTo(0, 700)
        pane.scrollLeft = 100
        pane.scrollTop = top ?? node.offsetTop - node.parentElement.parentElement.offsetTop - 40
        return [scrollX, scrollY, pane.scrollLeft, pane.scrollTop]
      }, [from, top])
      await page.keyboard.press(key)
      await page.waitForTimeout(1500)
      const after = await page.evaluate(() => [scrollX, scrollY, pane.scrollLeft, pane.scrollTop])
      moves[`${key} on ${from}`] = after.map((value, i) => Math.round(value - before[i]))
    }
    see(`${using}: moved [page x, page y, pane x, pane y]`, moves)
    if (using === 'repaired') expect('repaired: no end or dead key scrolls, and the mid-list arrow neither', Object.values(moves).flat().every((n) => n === 0), true)
    else expect('today: something scrolls', Object.values(moves).flat().some((n) => n !== 0), true)
  }

  // 3. Modified keys: what is taken (default cancelled), where the focus goes, what is sent.
  const nest = ['First', '<li aria-expanded="true"><span>Branch</span><ul><li><span>Leaf</span></li></ul></li>', 'Last']
  for (const using of ['today', 'repaired']) {
    const got = {}
    for (const chord of ['Alt+ArrowLeft', 'Alt+ArrowRight', 'Meta+ArrowLeft', 'Meta+ArrowDown', 'Control+Home', 'Shift+ArrowDown', 'Control+Space', 'Shift+Space']) {
      await open(`<insufferable-tree aria-label="Parts">${rows(...nest)}</insufferable-tree>`, using)
      await page.getByRole('treeitem', { name: 'Branch' }).focus()
      // An entry to go back to, in the same document: if the hash is gone afterwards, the browser's Back ran.
      await page.evaluate(() => history.pushState(null, '', '#here'))
      await page.evaluate(() => { window.taken = false; addEventListener('keydown', (e) => { if (!['Alt', 'Meta', 'Control', 'Shift'].includes(e.key)) window.taken = e.defaultPrevented }) })
      await page.keyboard.press(chord)
      await page.waitForTimeout(400)
      got[chord] = [await page.evaluate(() => window.taken), await focused(), (await sent()).join(), await page.evaluate(() => location.hash ? '' : 'went back')]
    }
    see(`${using}: [taken, focus, sent, history] from Branch, open`, got)
    expect(`${using}: Alt+Left is taken`, got['Alt+ArrowLeft'][0], using === 'today')
  }

  // 4. A control inside a row, as both tools have. A parent row and an end row, each with a checkbox.
  const boxes = `<insufferable-tree aria-label="Lines"><ul><li aria-expanded="true"><span><input type="checkbox" aria-label="Show group"> <span>Group</span></span><ul><li><span><input type="checkbox" aria-label="Show line"> <span>Line A</span> <button type="button" tabindex="-1">more</button></span></li></ul></li></ul></insufferable-tree>`
  for (const using of ['today', 'repaired']) {
    for (const [name, act] of [
      ['Space on the group box', async () => { await page.getByLabel('Show group').focus(); await page.keyboard.press('Space') }],
      ['Space on the line box', async () => { await page.getByLabel('Show line').focus(); await page.keyboard.press('Space') }],
      ['click on the line box', () => page.getByLabel('Show line').click()],
      ['click on the button', () => page.getByText('more').click()],
      ['Enter on the line row', async () => { await page.getByRole('treeitem', { name: /Line A/ }).last().focus(); await page.keyboard.press('Enter') }],
    ]) {
      await open(boxes, using)
      await act()
      const state = await page.evaluate(() => [[...document.querySelectorAll('input')].map((box) => +box.checked).join(''), document.activeElement.tagName, sent.map((s) => s.replace(/\s+/g, ' ')).join()])
      see(`${using}: ${name} [boxes, focused, sent]`, state)
      if (name === 'Space on the line box') expect(`${using}: Space on a box in a row ${using === 'today' ? 'also chooses the row' : 'only ticks it'}`, [state[0], state[2] === ''], ['01', using === 'repaired'])
    }
  }

  // 5. A held key, with a native button beside it.
  for (const using of ['today', 'A', 'repaired']) {
    for (const key of ['Enter', ' ']) {
      await open(`<insufferable-tree aria-label="Parts">${rows('First')}</insufferable-tree>`, using)
      await page.getByRole('treeitem').focus()
      for (let i = 0; i < 6; i++) await page.keyboard.down(key)
      await page.keyboard.up(key)
      see(`${using}: ${JSON.stringify(key)} held, six keydowns, --select sent`, (await sent()).length)
    }
  }
  for (const key of ['Enter', ' ']) {
    await blank('<button>b</button>')
    await page.evaluate(() => { window.clicks = 0; document.querySelector('button').onclick = () => clicks++ })
    await page.locator('button').focus()
    for (let i = 0; i < 6; i++) await page.keyboard.down(key)
    await page.keyboard.up(key)
    see(`native button: ${JSON.stringify(key)} held, clicks`, await page.evaluate(() => clicks))
  }

  // 6. A key somebody has already cancelled in the capture phase.
  for (const using of ['today', 'repaired']) {
    await open(`<div id="outer"><insufferable-tree aria-label="Parts">${rows('First', 'Last')}</insufferable-tree></div>`, using)
    await page.evaluate(() => outer.addEventListener('keydown', (e) => e.preventDefault(), true))
    await page.getByRole('treeitem', { name: 'First' }).focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('ArrowDown')
    const got = [await focused(), (await sent()).length]
    expect(`${using}: cancelled Enter and Down [focus, commands]`, got, using === 'today' ? ['Last', 1] : ['First', 0])
  }

  // 7. The tools' own listeners, copied: tabularius navigates on the arrows (bubbling); practical-pig stops one-character keys above the tree (capture).
  for (const using of ['today', 'repaired']) {
    await open(`<div id="layers"><insufferable-tree aria-label="Lines"><ul><li aria-expanded="true"><span><input type="checkbox" aria-label="Show group"> <span>Group</span></span><ul><li><span>Line A</span></li><li><span>Line B</span></li></ul></li></ul></insufferable-tree></div>`, using)
    await page.evaluate(() => {
      window.went = []
      document.querySelector('[role=tree]').addEventListener('keydown', (e) => { if (/^(Arrow|Home|End)/.test(e.key)) went.push(document.activeElement.textContent.trim()) })
    })
    await page.getByRole('treeitem', { name: 'Line A' }).focus()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    see(`${using}: tabularius's arrow listener heard`, await page.evaluate(() => went))
    await page.evaluate(() => {
      window.stopped = []
      layers.addEventListener('keydown', (e) => { if (e.key.length === 1) { e.stopPropagation(); stopped.push(e.key) } }, true)
    })
    await page.keyboard.press('Space')
    expect(`${using}: under practical-pig's stopper Space never reaches the tree`, [await page.evaluate(() => stopped), (await sent()).length], [[' '], 0])
    await page.getByLabel('Show group').focus()
    await page.keyboard.press('Space')
    see(`${using}: under the stopper, Space on the group box [ticked, focused, sent]`, await page.evaluate(() => [document.querySelector('input').checked, document.activeElement.tagName, sent.length]))
  }
})
