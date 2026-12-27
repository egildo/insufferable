// The markup of recipes/put-me-back.md, copied out and used with real keys and a real pointer in three engines.
//   1 the page: the question, the late answer, the labels, the held key. Controls: the same page without the guard, or without the line on `close`.
//   1b the page when its rows hold a box, a field or another button that sends, stand outside the form, or sit in a page that is a form. Controls: the script as it was.
//   2 the lines for dialogs opened by `command`, with the kit's menu as shipped. Control: without them.
//     And the same with nothing but tabindex="0" on the button.
//   3 the redraw, by record. 4 the page without script: a form that posts. 5 a row moved, by insertBefore and by moveBefore.
//   6 two repairs to the kit, tried on altered copies of dist/. Control: as shipped.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const [html, ...js] = [...readFileSync(new URL('../recipes/put-me-back.md', import.meta.url), 'utf8').matchAll(/```(?:html|js)\n([\s\S]*?)```/g)].map((m) => m[1])
const commands = js.find((code) => code.includes('openers'))
const redraw = js.find((code) => code.includes('function redraw'))
const without = (code, line) => { if (!code.includes(line)) throw new Error(`the recipe no longer holds ${line}`); return code.replace(line, '') }
const guard = "if (event.repeat && event.key === 'Enter' && event.target.matches('button, input')) event.preventDefault()"
const land = html.match(/const land = [\s\S]*?\n  }\)\n/)[0]

const kit = ({ page, engine }) => {
  const wait = (ms = 100) => page.waitForTimeout(ms)
  return {
    wait,
    at: () => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.getAttribute('aria-label') || a.id || a.textContent.trim() }),
    key: async (k) => { await page.keyboard.press(k === 'Tab' && engine === 'webkit' ? 'Alt+Tab' : k); await wait() },
    hold: async (k, n = 5) => { for (let i = 0; i < n; i++) { await page.keyboard.down(k); await wait(50) } await page.keyboard.up(k); await wait() },
  }
}

await probe('1. the page', async (t) => {
  const { page, blank, expect, see, engine } = t
  const { wait, at, key, hold } = kit(t)
  let status = 200
  await page.route(/\/(batches|labels)$/, async (route) => { await wait(400); await route.fulfill({ status, body: '' }) })
  const count = () => page.evaluate(() => [document.querySelectorAll('tbody tr').length, document.querySelectorAll('#labels li').length])
  const open = async (code = html) => { status = 200; await blank(code, { css: false }) }
  const del = (name, by) => by === 'click' ? page.click(`[aria-label="Delete ${name}"]`) : page.focus(`[aria-label="Delete ${name}"]`).then(() => key('Enter'))
  const yes = (by) => by === 'click' ? page.click('#ask [value=delete]') : page.focus('#ask [value=delete]').then(() => key('Enter'))

  for (const by of ['key', 'click']) {
    await open(); await del('Medlar', by); await key('Escape')
    expect(`${by}: Escape`, await at(), 'Delete Medlar')
    await del('Medlar', by); await yes(by)
    expect(`${by}: while the server thinks`, [await at(), (await count())[0]], ['Delete Medlar', 3])
    await wait(600)
    expect(`${by}: the row has gone`, [await at(), (await count())[0]], ['Delete Sloe', 2])
    await del('Sloe', by); await key('Escape'); await wait(600)
    expect(`${by}: Escape after an earlier Delete removes nothing`, [await at(), (await count())[0]], ['Delete Sloe', 2])
    await del('Sloe', by); await yes(by); await wait(700)
    expect(`${by}: the last row goes`, await at(), 'Delete Quince')
    await del('Quince', by); await yes(by); await wait(700)
    expect(`${by}: the only row goes`, await at(), 'batches')
    await open(); await del('Medlar', by); status = 500; await yes(by); await wait(700)
    expect(`${by}: refused, and it interrupts`, [await at(), await page.textContent('#said'), await page.getAttribute('#said', 'role')], ['Delete Medlar', 'Medlar is still listed. The server did not confirm.', 'alert'])
  }
  await open(html.replace('land(find(list, asked), heading)', '{}')); await del('Medlar', 'click'); await key('Escape')
  expect('control, no line on close: click, Escape', await at(), engine === 'webkit' ? 'body' : 'Delete Medlar')

  // The person who has gone on.
  await open(); await del('Medlar', 'key'); await yes('key'); await page.focus('#label'); await page.keyboard.type('quince', { delay: 120 }); await wait(400)
  expect('gone on to type: focus, letters, rows', [await at(), await page.inputValue('#label'), (await count())[0]], ['label', 'quince', 2])
  // WebKit leaves the page alone with or without preventScroll. The row's own height, and the sentence said, may still move the page by a line or two.
  for (const [name, code, stays] of [['scrolled away', html, true], ['control, without preventScroll', without(html, '{ preventScroll: true }'), false]]) {
    await open(`${code}<div style="height:3000px"></div>`); await del('Medlar', 'click'); await yes('click'); await page.mouse.wheel(0, 1500); await wait(150)
    const y = await page.evaluate(() => scrollY); await wait(600)
    const moved = await page.evaluate((y) => Math.round(scrollY - y), y)
    see(`${name}: scrolled to, then moved by`, [y, moved])
    expect(`${name}: focus, page left alone`, [y > 500, await at(), Math.abs(moved) < 60], [true, 'Delete Sloe', stays || engine === 'webkit'])
  }
  await open(`${html}<div style="height:3000px"></div>`); await del('Medlar', 'key'); await yes('key'); await page.mouse.click(700, 500); await wait(700)
  expect('clicked on empty page: left alone', [await at(), (await count())[0]], ['body', 2])

  // Labels, and the held key.
  for (const by of ['key', 'click']) {
    await open()
    const seen = []
    for (const word of ['ripe', 'for jelly', 'windfall']) {
      const sel = `[aria-label="Remove ${word}"]`
      if (by === 'click') { await page.click(sel); await wait() } else { await page.focus(sel); await key('Enter') }
      await wait(500)
      seen.push(await at())
    }
    expect(`${by}: labels, last then first then only`, seen, ['Remove windfall', 'Remove windfall', 'label'])
  }
  for (const [name, code, left] of [['held Enter', html, 2], ['control, no guard', without(html, guard), 0]]) {
    await open(code); await page.focus('[aria-label="Remove for jelly"]'); await hold('Enter', 40)
    expect(`${name}: labels left`, (await count())[1], left)
  }
  for (const [name, code, want] of [['the next one is hidden by a filter', html, 'Remove ripe'], ['control, without asking whether it took', without(html, 'return place && place === document.activeElement').replace('places.some((place) => {', 'places.some((place) => { if (place) { place.focus(); return true }'), 'body']]) {
    await open(code); await page.evaluate(() => { document.querySelector('#labels li:nth-child(2)').hidden = true }); await page.focus('[aria-label="Remove for jelly"]'); await key('Enter'); await wait(500)
    expect(name, await at(), want)
  }
  for (const [gap, left] of [[0, 2], [600, 1]]) {
    await open(); await page.focus('[aria-label="Remove for jelly"]'); await key('Enter'); await wait(gap); await key('Enter'); await wait(600)
    expect(`two presses, the second ${gap ? 'after' : 'before'} the answer: labels left`, (await count())[1], left)
  }
  await open(html.replaceAll(/<td><button (.*?value="(\w+)")/g, '<td>note</td><td><button type="button" name="more" aria-label="More for $2">More</button> <button $1')); await del('Medlar', 'key'); await yes('key'); await wait(600)
  expect('another column and another button in each row', [await at(), await page.locator('[name=more]').count()], ['Delete Sloe', 2])
  await open(html.replace('windfall <', 'ripe <').replace('value="windfall" aria-label="Remove windfall"', 'value="ripe" aria-label="Remove first ripe"')); await page.focus('[aria-label="Remove ripe"]'); await key('Enter'); await wait(600)
  expect('counterexample: two items with one value, the wrong one goes', await page.$$eval('#labels button', (all) => all.map((b) => b.ariaLabel)), ['Remove for jelly', 'Remove ripe'])
  await open(); status = 500; await page.click('[aria-label="Remove windfall"]'); await wait(600)
  expect('refused label', [await at(), (await count())[1], await page.textContent('#said')], ['Remove windfall', 3, 'windfall is still listed. The server did not confirm.'])

  // Between the question and the answer.
  const again = (gone) => page.evaluate((gone) => { const body = document.querySelector('tbody'); const copy = body.cloneNode(true); copy.querySelector(gone)?.remove(); body.innerHTML = copy.innerHTML }, gone)
  const byNode = html.replace('land(find(list, asked), heading)', 'pressed.focus()').replace('asked = button.value', 'asked = button.value; window.pressed = button')
  for (const [name, code, want] of [['drawn again under the question', html, 'Delete Medlar'], ['control, remembering the button', byNode, 'body']]) {
    await open(code); await del('Medlar', 'key'); await again('#none'); await key('Escape')
    expect(`${name}: Escape`, await at(), want)
  }
  for (const by of ['key', 'click']) {
    await open(); await del('Medlar', by); await again('#quince'); await yes(by); await wait(600)
    expect(`${by}: drawn again under the question, confirmed`, [await at(), await page.$$eval('tbody tr', (all) => all.map((r) => r.id)), await page.textContent('#said')], ['Delete Sloe', ['sloe'], 'Removed Medlar.'])
  }
  await open(); await del('Medlar', 'key'); await again('#medlar'); await key('Escape')
  expect('the record goes under the question: Escape', await at(), 'batches')
  let posts = 0; const post = (request) => { if (request.method() === 'POST') posts++ }; page.on('request', post)
  await open(); await del('Medlar', 'key'); await yes('key'); await key('Enter')
  expect('Enter again while waiting: no question', [await page.evaluate(() => ask.open), await page.textContent('#said')], [false, 'Removing Medlar…'])
  await wait(600); expect('  then', [await at(), posts], ['Delete Sloe', 1]); page.off('request', post)
  await open(); await page.focus('[aria-label="Remove for jelly"]'); await hold('Space'); await wait(600)
  expect('held Space', (await count())[1], 2)
  await open(); await page.focus('[aria-label="Delete Medlar"]'); await hold('Enter')
  see('held Enter on Delete: rows, dialog open', [(await count())[0], await page.evaluate(() => ask.open)])
}, { viewport: { width: 800, height: 600 } })

const swap = (code, ...pairs) => pairs.reduce((now, [from, to]) => { if (!now.includes(from)) throw new Error(`the recipe no longer holds ${from}`); return now.replaceAll(from, () => to) }, code)
await probe('1b. other controls in the row, and other forms', async (t) => {
  const { page, blank, expect } = t
  const { wait, at, key } = kit(t)
  let posts = []
  await page.route(/\/(batches|labels|orders|outer)$/, async (route) => { posts.push(`${new URL(route.request().url()).pathname} ${route.request().postData()}`); await wait(200); await route.fulfill({ status: 200, contentType: 'text/html', body: '<title>sent</title>' }) })
  const open = async (code) => { posts = []; await blank(code, { css: false }) }
  const cell = (what) => (code) => code.replaceAll(/<td><button (name="remove" value="(\w+)")/g, (_, button, id) => `<td>${what.replaceAll('ID', id)}</td><td><button ${button}`)
  const ask = () => page.evaluate(() => document.getElementById('ask')?.open ? document.getElementById('ask-title').textContent : 'no question')
  const rows = () => page.locator('tbody tr').count()
  const oldFind = [["button.name === 'remove' && button.value === value", 'button.value === value']]
  const oldListener = [["if (button?.name !== 'remove') return // another button of the form: the browser sends it\n", '']]
  const box = cell('<input type="checkbox" name="order" value="ID" aria-label="Select ID">'), label = cell('<button name="label" value="ID" aria-label="Print a label for ID">Label</button>'), field = cell('<input name="weight" aria-label="Weight of ID">')

  for (const [name, code, want] of [['a box in the row', box(html), 'Delete Medlar'], ['CONTROL find by value alone', box(swap(html, ...oldFind)), 'Select medlar']]) {
    await open(code); await page.focus('[aria-label="Delete Medlar"]'); await key('Enter'); await key('Escape')
    expect(`${name}: Escape`, await at(), want)
  }
  await open(label(html)); await page.click('[aria-label="Print a label for medlar"]'); await wait(400)
  expect('another button that sends: the browser sends it, nothing is asked', [posts, await page.title()], [['/batches label=medlar'], 'sent'])
  await open(label(swap(html, ...oldListener))); await page.click('[aria-label="Print a label for medlar"]'); await wait(400)
  expect('CONTROL every submit is a deletion', [posts, await ask()], [[], 'Print a label for medlar?'])

  // Enter in a box or a field presses the first button of the form. The warning, and its repair: the list's form stands empty, elsewhere.
  const tied = (code) => swap(code, ['<form id="list" action="/batches" method="post">', '<form id="list" action="/batches" method="post"></form><form action="/orders" method="post"><button name="print">Print</button>'], ['<button name="remove" value="quince"', '<button form="list" name="remove" value="quince"'], ['<button name="remove" value="medlar"', '<button form="list" name="remove" value="medlar"'], ['<button name="remove" value="sloe"', '<button form="list" name="remove" value="sloe"'])
  for (const [what, add, sel] of [['a box', box, '[aria-label="Select medlar"]'], ['a field', field, '[aria-label="Weight of medlar"]']]) {
    await open(add(html)); await page.focus(sel); await key('Enter')
    expect(`${what}, in the list's own form, Enter: the fault the recipe names`, await ask(), 'Delete Quince?')
    await open(tied(add(html))); await page.focus(sel); await key('Enter'); await wait(400)
    expect(`${what}, Delete tied to its own form, Enter`, posts.map((post) => post.split(' ')[0]), ['/orders'])
    await open(tied(add(html))); await page.focus('[aria-label="Delete Medlar"]'); await key('Enter'); await page.focus('#ask [value=delete]'); await key('Enter'); await wait(500)
    expect(`${what}, the same page: Delete`, [await at(), await rows(), await page.textContent('#said'), await page.getAttribute('#said', 'role')], ['Delete Sloe', 2, 'Removed Medlar.', 'status'])
  }
  // Rows in no form at all.
  const loose = (code) => tied(code).replace('<form action="/orders" method="post"><button name="print">Print</button>', '').replace('</table>\n</form>', '</table>')
  for (const [name, code, want] of [['rows in no form', html, ['Delete Sloe', 2, 'Removed Medlar.']], ['CONTROL looking in the form', swap(html, ["item.closest('table, ul, ol')", "item.closest('form')"]), ['Delete Medlar', 3, 'Removing Medlar…']]]) {
    await open(loose(code)); await page.focus('[aria-label="Delete Medlar"]'); await key('Enter'); await page.focus('#ask [value=delete]'); await key('Enter'); await wait(500)
    expect(name, [await at(), await rows(), await page.textContent('#said'), posts], [...want, ['/batches remove=medlar']])
  }
  // A page that is a form already.
  const around = (code) => code.replace('<h2 id="batches"', '<form action="/outer" method="post"><h2 id="batches"').replace('<script type="module">', '</form><script type="module">')
  await open(around(html)); await page.click('[aria-label="Delete Medlar"]'); await wait(400)
  expect('CONTROL a form around the page: Delete goes to it', [posts.length, posts[0]?.split(' ')[0]], [1, '/outer'])
  const outside = (code) => {
    const [dialog] = code.match(/<dialog[^]*?<\/dialog>/), inner = swap(code, [dialog, ''], ['<form id="list" action="/batches" method="post">', ''], ['<form id="labels" action="/labels" method="post">', ''], ['</form>', '']).replace('<form action="/labels" method="post">', '')
    return around(inner.replaceAll(/<button (name="remove" value="(\w+)" aria-label="Delete)/g, '<button form="list" $1').replaceAll(/<button (name="remove" value="[^"]+" aria-label="Remove)/g, '<button form="labels" $1').replace('name="add"', 'form="new" name="add"').replace('<button>Add</button>', '<button form="new">Add</button>'))
      .replace('<script type="module">', `<form id="list" action="/batches" method="post"></form><form id="new" action="/labels" method="post"></form><form id="labels" action="/labels" method="post"></form>${dialog}<script type="module">`)
  }
  await open(outside(html)); await page.focus('[aria-label="Delete Medlar"]'); await key('Enter'); await key('Escape')
  expect('the forms and the dialog outside it: Escape', await at(), 'Delete Medlar')
  await key('Enter'); await page.focus('#ask [value=delete]'); await key('Enter'); await wait(500)
  await page.focus('[aria-label="Remove windfall"]'); await key('Enter'); await wait(500)
  expect('  then Delete, and a label', [await at(), await rows(), posts], ['Remove ripe', 2, ['/batches remove=medlar', '/labels remove=windfall']])

  const link = (code) => swap(code, ['Delete this batch?</h2>', 'Delete this batch?</h2><p>Its <a href="/history">history</a> goes too.</p>'])
  for (const [name, code, want] of [['a link in the question', html, 'Cancel'], ['CONTROL without autofocus', swap(html, [' autofocus', '']), 'history']]) {
    await open(link(code)); await page.focus('[aria-label="Delete Medlar"]'); await key('Enter')
    expect(name, await at(), want)
  }
})

await probe('2. dialogs opened by command, the menu as shipped', async (t) => {
  const { page, blank, expect } = t
  const { wait, at, key } = kit(t)
  for (const [name, code] of [['with the lines', commands], ['control', '']]) for (const by of ['key', 'click']) {
    await blank(`<button type="button" id="plain" commandfor="d" command="show-modal">Ask</button>
      <button type="button" id="more" commandfor="m" command="toggle-popover">More</button><button type="button" id="other" commandfor="m" command="toggle-popover">More</button>
      <insufferable-menu id="m" popover><button type="button" id="item" commandfor="d" command="show-modal">Delete…</button></insufferable-menu>
      <dialog id="d"><button type="button" id="fine">Fine</button></dialog><script type="module" src="/dist/components/menu.js"></script><script>{${code}}</script>`)
    await page.waitForFunction(() => customElements.get('insufferable-menu'))
    const press = async (id) => { if (by === 'click') await page.click(id); else { await page.focus(id); await key('Enter') } await wait() }
    await press('#plain'); await key('Escape')
    expect(`${name}, ${by}: from a button`, await at(), code || by === 'key' || t.engine !== 'webkit' ? 'plain' : 'body')
    await press('#more'); await press('#item'); await key('Escape')
    expect(`${name}, ${by}: from a menu`, await at(), code ? 'more' : 'body')
    await press('#other'); await press('#item'); await key('Escape')
    expect(`${name}, ${by}: from the same menu, by its second button`, await at(), code ? 'other' : 'body')
  }
})

await probe('2b. tabindex="0" on the button, no script', async (t) => {
  const { page, blank, expect, engine } = t
  const { wait, at, key } = kit(t)
  for (const attr of ['tabindex="0"', '']) {
    await blank(`<button type="button" id="b" ${attr} commandfor="d" command="show-modal">Ask</button><dialog id="d"><form method="dialog"><button id="fine">Fine</button></form></dialog>`)
    await page.click('#b'); await wait(); await key('Escape')
    expect(`${attr || 'control'}: click, Escape`, await at(), attr || engine !== 'webkit' ? 'b' : 'body')
    await page.click('#b'); await page.click('#fine'); await wait()
    expect(`${attr || 'control'}: click, closed by a click`, await at(), attr || engine !== 'webkit' ? 'b' : 'body')
  }
}, { javaScriptEnabled: false })

// The menu altered to close before its item acts, and tabindex="0" on the button that opens it: does the platform do the rest?
await probe('2c. menu closing first, tabindex="0" on its button', async (t) => {
  const { page, blank, expect, engine } = t
  const { wait, at, key } = kit(t)
  await page.route('**/dist/components/menu.js', (route) => {
    let code = readFileSync(new URL('../../../dist/components/menu.js', import.meta.url), 'utf8')
    code = without(code, "this.addEventListener('click', this.#onClick);").replace("this.addEventListener('focusout'", "this.addEventListener('click', this.#onClick, true); this.addEventListener('focusout'")
    if (!code.includes('setTimeout(() => this.#open && this.hidePopover())')) throw new Error('menu.js has changed')
    return route.fulfill({ contentType: 'text/javascript', body: code.replace('setTimeout(() => this.#open && this.hidePopover())', 'this.#open && this.hidePopover()') })
  })
  for (const attr of ['tabindex="0"', '']) for (const by of ['key', 'click']) {
    await blank(`<button type="button" id="more" ${attr} commandfor="m" command="toggle-popover">More</button><insufferable-menu id="m" popover><button type="button" id="item" commandfor="d" command="show-modal">Delete…</button></insufferable-menu><dialog id="d"><button type="button">Fine</button></dialog><script type="module" src="/dist/components/menu.js"></script>`)
    await page.waitForFunction(() => customElements.get('insufferable-menu'))
    const press = async (id) => { if (by === 'click') await page.click(id); else { await page.focus(id); await key('Enter') } await wait() }
    const want = attr || by === 'key' || engine !== 'webkit' ? 'more' : 'body'
    await press('#more'); await key('Escape'); expect(`${attr || 'control'}, ${by}: menu, Escape`, await at(), want)
    await press('#more'); await press('#item'); await key('Escape'); expect(`${attr || 'control'}, ${by}: dialog from the menu, Escape`, await at(), want)
  }
})

await probe('3. the list drawn again', async (t) => {
  const { page, blank, expect } = t
  const { at } = kit(t)
  const rows = (ids) => ids.map((id) => `<tr id="${id}"><th><a href="#x">${id}</a></th><td><button name="remove" aria-label="Delete ${id}">Delete</button></td></tr>`).join('')
  for (const [name, on, ids, want] of [['another order', '#b button', ['c', 'a', 'b'], 'Delete b'], ['from the link', '#b a', ['c', 'a', 'b'], 'b'], ['record gone', '#b button', ['a', 'c'], 'c'], ['last record gone', '#c button', ['a', 'b'], 'b'], ['nothing left', '#b button', [], 'heading'], ['the person elsewhere', '#field', ['c', 'a'], 'field']]) {
    await blank(`<h2 id="heading" tabindex="-1">List</h2><input id="field"><table id="list"><tbody>${rows(['a', 'b', 'c'])}</tbody></table><script>const body = document.querySelector('tbody'), heading = document.getElementById('heading');${land};${redraw}</script>`, { css: false })
    await page.focus(on); await page.evaluate((r) => redraw(r), rows(ids))
    expect(name, await at(), want)
  }
  const items = (ids, off = '') => ids.map((id) => `<li id="${id}"><a href="#x">${id}</a> <button name="remove" ${id === off ? 'disabled' : ''} aria-label="Delete ${id}">Delete</button></li>`).join('')
  for (const [name, rows, want] of [['a plain list', items(['c', 'a', 'b']), 'Delete b'], ['a plain list, the button now disabled', items(['c', 'a', 'b'], 'b'), 'b'], ['a plain list, record gone', items(['a', 'c']), 'c']]) {
    await blank(`<h2 id="heading" tabindex="-1">List</h2><ul>${items(['a', 'b', 'c'])}</ul><script>const body = document.querySelector('ul'), heading = document.getElementById('heading');${land};${redraw}</script>`, { css: false })
    await page.focus('#b button'); await page.evaluate((r) => redraw(r), rows)
    expect(name, await at(), want)
  }
})

await probe('4. the page without script', async (t) => {
  const { page, blank, expect } = t
  let sent
  await page.route(/\/batches$/, (route) => { sent = route.request().postData(); return route.fulfill({ contentType: 'text/html', body: 'ok' }) })
  await blank(html, { css: false }); await page.click('[aria-label="Delete Medlar"]'); await page.waitForURL(/batches$/)
  expect('the button posts which batch', sent, 'remove=medlar')
  await blank(html, { css: false }); await page.goto(`${page.url()}#sloe`); await kit(t).key('Tab')
  expect('the answer at #sloe, then Tab: the row it lands in', await page.evaluate(() => document.activeElement.closest('tr')?.id), 'sloe')
}, { javaScriptEnabled: false })

await probe('5. a row moved, not built again', async (t) => {
  const { page, blank, see, expect } = t
  for (const how of ['insertBefore', 'moveBefore']) {
    await blank('<ul id="u"><li>a</li><li><button id="b">b</button></li></ul>', { css: false }); await page.focus('#b')
    const got = await page.evaluate((how) => { if (!u[how]) return 'not there'; u[how](u.lastElementChild, u.firstElementChild); return document.activeElement.id || 'body' }, how)
    if (how === 'insertBefore') expect('insertBefore drops the focus', got, 'body')
    else see('moveBefore', got)
  }
})

await probe('6. two repairs to the kit', async (t) => {
  const { page, blank, expect } = t
  const { wait, at, key, hold } = kit(t)
  const alter = (file, pairs) => page.route(`**/dist/components/${file}`, (route) => {
    let code = readFileSync(new URL(`../../../dist/components/${file}`, import.meta.url), 'utf8')
    for (const [from, to] of pairs) { if (!code.includes(from)) throw new Error(`${file} no longer holds ${from}`); code = code.replace(from, to) }
    return route.fulfill({ contentType: 'text/javascript', body: code })
  })
  for (const repaired of [false, true]) {
    if (repaired) {
      // The stop stays on a button that is unavailable while it has the focus; with nothing available, the first button that can take the focus has it.
      await alter('toolbar.js', [['!isEnabled(this.#stop)', "(!isEnabled(this.#stop) && !this.#stop.matches(':focus'))"], ['buttons.find(isEnabled) ??', 'buttons.find(isEnabled) ?? buttons.find((button) => !button.disabled) ??']])
      // A held Enter on a button in the grid presses once.
      await alter('table.js', [['if (event.defaultPrevented ||', "if (event.repeat && event.key === 'Enter' && event.target.matches('button')) return event.preventDefault();\n        if (event.defaultPrevented ||"]])
    }
    const name = repaired ? 'repaired' : 'shipped'
    await blank(`<button type="button" id="before">Before</button><insufferable-toolbar aria-label="History"><button type="button" id="undo" aria-disabled="true">Undo</button><button type="button" id="redo" aria-disabled="true">Redo</button></insufferable-toolbar><button type="button" id="after">After</button><script type="module" src="/dist/components/toolbar.js"></script>`)
    await page.waitForFunction(() => customElements.get('insufferable-toolbar'))
    await page.focus('#before'); await key('Tab')
    expect(`${name}: Tab into a toolbar with nothing available`, await at(), repaired ? 'undo' : 'after')
    await page.evaluate(() => { undo.setAttribute('aria-disabled', 'false'); redo.setAttribute('aria-disabled', 'false'); undo.onclick = () => undo.setAttribute('aria-disabled', 'true') })
    await page.focus('#undo'); await key('Enter')
    expect(`${name}: Undo runs out`, await at(), 'undo')
    await key('Tab')
    expect('  then Tab', await at(), repaired ? 'after' : 'redo')
    await blank(`<insufferable-table grid><table><tbody>${['a', 'b', 'c', 'd'].map((i) => `<tr><th scope="row">${i}</th><td><button type="button" id="${i}">Done ${i}</button></td></tr>`).join('')}</tbody></table></insufferable-table><script type="module" src="/dist/components/table.js"></script><script>addEventListener('click', (e) => e.target.closest('tr')?.remove())</script>`)
    await page.waitForFunction(() => customElements.get('insufferable-table')); await wait()
    await page.focus('#b'); await hold('Enter')
    expect(`${name}: held Enter in the grid, rows left of 4`, await page.locator('tbody tr').count(), repaired ? 3 : 0)
    if (repaired) { expect('  the focus', await at(), 'c'); await key('Enter'); expect('  a second press removes the next', await page.locator('tbody tr').count(), 2) }
  }
})
