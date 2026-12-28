// Holds the repairs that reviews/5-before-phase-3.md asked for. It fails on the kit as shipped and passes with every patch in.
// From the root of the copy under review, after `pnpm build`: node specs/006-next-key/probes/before-phase-3.mjs [combobox tabs shell names removal]
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const asked = process.argv.slice(2)
const wants = (name) => !asked.length || asked.includes(name)
const [, removal] = readFileSync(new URL('../recipes/put-me-back.md', import.meta.url), 'utf8').match(/```html\n([\s\S]*?)```/)

await probe('before phase 3', async ({ page, blank, expect, ax }) => {
  const load = (...names) => page.evaluate(async (names) => { for (const name of names) await import(`/dist/components/${name}.js`) }, names)
  const settle = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done))))

  if (wants('combobox')) {
    const open = async () => {
      await blank(`<form><insufferable-combobox filter="none"><label>Variety <input name="v" list="fruit"></label>
        <datalist id="fruit"><option value="Apple"><option value="Pear"><option value="Sloe"></datalist></insufferable-combobox><button>Save</button></form>`)
      await page.evaluate(() => { window.sent = 0; document.forms[0].addEventListener('submit', (event) => { event.preventDefault(); sent++ }) })
      await load('combobox')
      await page.focus('input')
    }
    const change = (how, options) => page.evaluate(([how, options]) => {
      const old = document.querySelector('datalist'), next = old.cloneNode(false)
      next.innerHTML = options
      if (how === 'options') old.replaceChildren(...next.children)
      else if (options) old.replaceWith(next)
      else old.remove()
    }, [how, options])
    const seen = () => page.evaluate(() => [document.querySelector('input').value, sent])
    const reached = () => page.evaluate(() => document.querySelector('[role=option][aria-selected=true]')?.textContent ?? null)

    // Apple is reached. The list changes. Then Enter.
    for (const how of ['options', 'list']) for (const [name, options, active, value] of [
      ['kept', '<option value="Apple"><option value="Plum">', 'Apple', 'Apple'],
      ['moved down', '<option value="Plum"><option value="Pear"><option value="Apple">', 'Apple', 'Apple'],
      ['gone', '<option value="Plum"><option value="Pear">', null, ''],
      ['gone, and the list shorter', '<option value="Plum">', null, ''],
      ['disabled', '<option value="Apple" disabled><option value="Plum">', null, ''],
      ['same value, other words', '<option value="Apple" label="Apple, sold out"><option value="Plum">', null, ''],
      ['nothing left', '', null, ''],
    ]) {
      await open(); await page.keyboard.press('ArrowDown'); await change(how, options); await settle()
      const was = await reached()
      await page.keyboard.press('Enter')
      expect(`combobox, ${how} replaced, ${name}: reached, then Enter gives and sends`, [was, ...await seen()], [active, value, 0])
    }
    // By hand, she gets the words she pressed on.
    for (const how of ['options', 'list']) {
      await open(); await page.keyboard.press('ArrowDown'); await change(how, '<option value="Plum"><option value="Pear">'); await settle()
      const first = page.locator('[role=option]').first(), words = await first.textContent()
      await first.click()
      expect(`combobox, ${how} replaced, a click: the words pressed, the value`, [words, ...await seen()], ['Plum', 'Plum', 0])
    }
    await open(); await page.keyboard.type('Med'); await change('list', '<option value="Medlar">'); await settle(); await page.keyboard.press('Enter')
    expect('combobox, control, nothing reached: Enter is the form\'s', await seen(), ['Med', 1])
    await open(); await page.evaluate(() => { const box = document.querySelector('insufferable-combobox'); box.remove(); box.querySelector('datalist').remove(); document.forms[0].prepend(box) }); await settle()
    await page.focus('input'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter')
    expect('combobox, taken out and put back without its list: nothing is offered', await seen(), ['', 1])
    expect('combobox: no data attribute of its own', await page.locator('insufferable-combobox [data-value]').count(), 0)
  }

  if (wants('tabs')) {
    const strip = (first = '', second = '') => `<insufferable-tabs aria-label="Notebook"><button type="button" aria-controls="a" ${first}>Pantry</button>
      <button type="button" aria-controls="b" ${second}>Notes</button></insufferable-tabs>
      <section id="a">Five kilograms</section><section id="b"><label>Note <textarea></textarea></label></section>`
    const state = () => page.evaluate(() => {
      const root = document.querySelector('#host')?.shadowRoot ?? document
      const [a, b] = root.querySelectorAll('insufferable-tabs > button'), field = root.querySelector('textarea')
      return { value: field.value, caret: field.selectionStart, focus: root.activeElement === field, panels: [!root.getElementById('a').hidden, !root.getElementById('b').hidden], selected: [a, b].map((t) => t.ariaSelected), stop: [a.tabIndex, b.tabIndex] }
    })
    const late = async (html, shadow) => {
      await blank(shadow ? '<div id="host"></div>' : html)
      if (shadow) await page.evaluate((html) => { document.querySelector('#host').attachShadow({ mode: 'open' }).innerHTML = html }, html)
      await page.locator('textarea').focus()
      await page.keyboard.type('ab'); await page.keyboard.press('ArrowLeft'); await load('tabs'); await page.keyboard.type('cd')
    }
    const kept = { value: 'acdb', caret: 3, focus: true, panels: [false, true], selected: ['false', 'true'], stop: [-1, 0] }
    await late(strip()); expect('tabs, late, writing in the second panel', await state(), kept)
    await page.evaluate(() => document.querySelector('insufferable-tabs > button').setAttribute('aria-selected', 'true'))
    await page.evaluate(() => document.querySelectorAll('insufferable-tabs > button')[1].setAttribute('aria-selected', 'false')); await settle()
    expect('  then the app puts the first in front', (await state()).panels, [true, false])
    await late(strip(), true); expect('tabs, late, in a shadow root', await state(), kept)
    await late(strip('', 'disabled')); expect('tabs, late, that tab is disabled: the first', (await state()).panels, [true, false])
    await late(strip('aria-selected="true"')); expect('tabs, late, the app marked the first: the mark wins', (await state()).panels, [true, false])
    await blank(strip()); await page.focus('[aria-controls=b]'); await load('tabs')
    expect('tabs, late, standing on the second tab: it is the one', await page.evaluate(() => [...document.querySelectorAll('insufferable-tabs > button')].map((tab) => [tab.ariaSelected, tab.tabIndex, tab === document.activeElement])), [['false', -1, false], ['true', 0, true]])
    await blank(strip()); await load('tabs'); expect('tabs, control, nobody inside: the first', (await state()).panels, [true, false])
  }

  if (wants('shell')) {
    const desk = (field = '', open = true) => `<insufferable-shell style="block-size: 500px"><insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Panes">
      <button type="button" id="one" aria-expanded="${open}" aria-controls="left">Left</button><button type="button" id="two" class="plain">Other</button></insufferable-toolbar>
      <aside class="pane" id="left"><label>Name <input ${field}></label></aside><main class="pane"><h1>Quince</h1></main></insufferable-shell>`
    const state = () => page.evaluate(() => [document.querySelector('input').value, document.activeElement.localName, document.querySelector('#left').matches(':popover-open'), one.ariaExpanded])
    // The page itself brings the scripts, and nothing is asked of it before: Playwright's `evaluate` counts as a person's press.
    const bring = (order) => `(async () => { for (const name of ${JSON.stringify(order)}) await import('/dist/components/' + name + '.js'); document.title = 'here' })()`
    await page.setViewportSize({ width: 900, height: 700 })
    for (const order of [['toolbar', 'shell'], ['shell', 'toolbar']]) {
      await blank(`${desk('autofocus')}<script>document.querySelector('input').addEventListener('input', (event) => { if (event.target.value === 'two bru') ${bring(order)} })</script>`)
      await page.waitForSelector('input:focus'); await page.keyboard.type('two bru'); await page.waitForFunction(() => document.title === 'here'); await settle(); await page.keyboard.type('ised')
      expect(`shell, late and narrow, ${order[0]} first: she goes on writing`, await state(), ['two bruised', 'input', true, 'true'])
      await page.keyboard.press('Escape'); await settle()
      expect('  Escape uncovers the page, and the dock has the focus', [await page.evaluate(() => document.activeElement.id), (await state()).slice(2)], ['one', [false, 'false']])
      await blank(`${desk('autofocus')}<script>setTimeout(() => ${bring(order)}, 200)</script>`)
      await page.waitForTimeout(700)
      expect('shell, control, an autofocus nobody has touched: closed', [await page.title(), (await state()).slice(2)], ['here', [false, 'false']])
    }
    // The same page, reached by a link of the same site: Chromium then counts the press on the last page as a use of this one.
    const paper = (body) => `<!doctype html><title>paper</title><link rel="stylesheet" href="/dist/insufferable.css">${body}`
    await page.route('**/desk.html', (route) => route.fulfill({ contentType: 'text/html', body: paper(`${desk('autofocus')}<script>setTimeout(() => ${bring(['toolbar', 'shell'])}, 200)</script>`) }))
    await page.route('**/door.html', (route) => route.fulfill({ contentType: 'text/html', body: paper('<a href="/desk.html" style="position: fixed; inset: 0">Desk</a>') }))
    await page.goto(new URL('/door.html', page.url()).href); await page.mouse.click(300, 300); await page.waitForURL('**/desk.html'); await page.waitForTimeout(900)
    expect('shell, control, the same by a link of the same site: closed', [await page.title(), (await state()).slice(2)], ['here', [false, 'false']])
    // Its button says it is closed, and the page shows it all the same. The toolbar comes first and hides it: it stays hidden.
    await blank(desk('', false)); await page.focus('input'); await page.keyboard.type('ab'); await load('toolbar', 'shell'); await settle()
    expect('shell, late, a pane its dock has just hidden: it is not opened', (await state()).slice(2), [false, 'false'])
    await blank(desk()); await page.focus('#two'); await load('toolbar')
    expect('toolbar, late, on the second button: it keeps the stop', await page.evaluate(() => [one.tabIndex, two.tabIndex]), [-1, 0])
  }

  if (wants('names')) {
    await blank(`<h1 id="booking-title">Manage rooms</h1><p id="ins-calendar-title-1">Taken</p>
      <insufferable-calendar id="booking" month="2026-12" previous="Previous" next="Next"></insufferable-calendar>`)
    await load('calendar')
    const named = () => page.evaluate(() => {
      const table = document.querySelector('insufferable-calendar table'), id = table.getAttribute('aria-labelledby')
      return [document.getElementById(id).textContent, document.querySelectorAll(`#${id}`).length]
    })
    expect('names, the grid is called by its month', [await named(), (await ax('table')).split('\n')[0].includes('December 2026')], [['December 2026', 1], true])
    await page.click('insufferable-calendar header button:last-child')
    expect('  and by the next one', await named(), ['January 2027', 1])
    await page.evaluate(() => { const calendar = document.querySelector('insufferable-calendar'); calendar.remove(); document.body.append(calendar) })
    expect('  and when it is put back', await named(), ['January 2027', 1])
    await blank(`${[1, 2, 3].map((n) => `<p id="ins-combobox-list-${n}-option-0">Taken</p><p id="ins-combobox-${n}-option-0">Taken</p>`).join('')}${Array.from({ length: 9 }, (_, n) => `<p id="ins-combobox-option-${n}">Taken</p>`).join('')}
      <insufferable-combobox><label>Fruit <input list="fruit"></label><datalist id="fruit"><option value="Apple"><option value="Pear"></datalist></insufferable-combobox>`)
    await load('combobox'); await page.focus('input'); await page.keyboard.press('ArrowDown')
    expect('names, the reached option is the one the field points at', await page.evaluate(() => document.getElementById(document.querySelector('input').getAttribute('aria-activedescendant')).textContent), 'Apple')
  }

  if (wants('removal')) {
    const refused = 'windfall is still listed. The server did not confirm.'
    for (const [name, order, want] of [
      ['refused, then done', [['windfall', 409], ['ripe', 200]], [['alert', refused], ['status', `Removed ripe. ${refused}`]]],
      ['done, then refused', [['ripe', 200], ['windfall', 409]], [['status', 'Removed ripe.'], ['alert', refused]]],
    ]) {
      await blank(removal, { css: false })
      const replies = new Map(['windfall', 'ripe'].map((name) => [name, Promise.withResolvers()]))
      await page.unroute('**/labels').catch(() => {})
      await page.route('**/labels', async (route) => {
        const reply = replies.get(new URLSearchParams(route.request().postData()).get('remove'))
        await route.fulfill({ status: await reply.promise, body: '' })
      })
      for (const each of replies.keys()) { const sent = page.waitForRequest('**/labels'); await page.click(`#labels button[value="${each}"]`); await sent }
      const heard = []
      for (const [each, status] of order) {
        const before = await page.textContent('#said')
        replies.get(each).resolve(status)
        await page.waitForFunction((before) => said.textContent !== before, before)
        heard.push(await page.evaluate(() => [said.getAttribute('role'), said.textContent]))
      }
      expect(`removal, two on their way, ${name}`, heard, want)
      if (order[0][0] !== 'windfall') continue
      replies.set('windfall', Promise.withResolvers())
      await page.click('#labels button[value="windfall"]')
      expect('  tried again: the old refusal goes', await page.textContent('#said'), 'Removing windfall…')
      replies.get('windfall').resolve(200); await page.waitForFunction(() => said.textContent.startsWith('Removed'))
      expect('  and it goes', await page.evaluate(() => [said.getAttribute('role'), said.textContent]), ['status', 'Removed windfall.'])
    }
  }
})
