// Put me back where I was: the specimen, tried with real keys and a real pointer in three engines.
// The variants in the address (?return= &place= &redraw= &undo=) are the controls: nothing written must come out otherwise.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const built = new URL('../../../dist/components/', import.meta.url)
const alter = async (page, file, pairs) => {
  let code = readFileSync(new URL(file, built), 'utf8')
  for (const [from, to] of pairs) {
    if (!code.includes(from)) throw new Error(`${file} no longer holds ${from}`)
    code = code.replace(from, to)
  }
  await page.route(`**/dist/components/${file}`, (route) => route.fulfill({ contentType: 'text/javascript', body: code }))
}
const menuFirst = [["this.addEventListener('click', this.#onClick)", "this.addEventListener('click', this.#onClick, true)"], ['setTimeout(() => this.#open && this.hidePopover())', 'this.#open && this.hidePopover()']]

const tools = ({ page, base, engine }) => {
  const wait = (ms = 120) => page.waitForTimeout(ms)
  const go = async (query = '') => {
    await page.goto(`${base}/specs/006-next-key/recipes/put-me-back.html?${query}`)
    await page.waitForFunction(() => customElements.get('insufferable-menu') && customElements.get('insufferable-toolbar'))
  }
  const at = () => page.evaluate(() => {
    const a = document.activeElement
    if (a === document.body) return 'body'
    if (a.closest('#rows tr')) return `${a.closest('tr').dataset.id}:${a.dataset.do ?? a.textContent.trim()}`
    if (a.closest('#labels')) return a.getAttribute('aria-label')
    if (a.closest('#ask')) return `ask:${a.value}`
    return a.id || a.localName
  })
  const tab = async (back) => { await page.keyboard.press(`${engine === 'webkit' ? 'Alt+' : ''}${back ? 'Shift+' : ''}Tab`); await wait(60); return at() }
  const press = async (selector, by) => {
    if (by === 'click') await page.click(selector)
    else { await page.focus(selector); await page.keyboard.press('Enter') }
    await wait()
  }
  const leave = async (how, by) => {
    if (how === 'Escape') { await page.keyboard.press('Escape'); await wait() }
    else await press(`#ask button[value=${how === 'Cancel' ? 'cancel' : 'delete'}]`, by)
  }
  const row = (id, what = 'delete') => `tr[data-id=${id}] [data-do=${what}]`
  /** Opens the question about a row, from its Delete button or from its menu. */
  const ask = async (id, by, menu) => {
    if (!menu) return press(row(id), by)
    if (by === 'click') await page.click(row(id, 'more'))
    else { await page.focus(row(id, 'more')); await page.keyboard.press('ArrowDown') }
    await wait()
    await press(`#m-${id} button`, by)
  }
  return { wait, go, at, tab, press, leave, row, ask }
}

await probe('1. after a dialog', async (t) => {
  const { page, engine, expect } = t
  const { go, at, leave, ask } = tools(t)
  const webkit = engine === 'webkit'
  const run = async (query, menu) => {
    const got = {}
    for (const by of ['key', 'click']) for (const how of ['Escape', 'Cancel', 'Delete']) {
      await go(query); await ask('rowan', by, menu); await leave(how, by)
      got[`${by} ${how}`] = await at()
    }
    return got
  }
  const want = (stay, gone) => Object.fromEntries(['key', 'click'].flatMap((by) => [['Escape', stay], ['Cancel', stay], ['Delete', gone]].map(([how, f]) => [`${by} ${how}`, f(by)])))
  const opener = (what) => () => `rowan:${what}`
  const next = (what) => () => `sloe:${what}`
  const platform = (what) => (by) => webkit && by === 'click' ? 'body' : `rowan:${what}`
  const lost = () => 'body'
  expect('row button, nothing written', await run('return=none&place=none'), want(platform('delete'), lost))
  expect('row button, (a) on close', await run('return=close'), want(opener('delete'), next('delete')))
  expect('row button, (b) before opening', await run('return=before'), want(opener('delete'), next('delete')))
  expect('menu as shipped, nothing written', await run('return=none&place=none', true), want(lost, lost))
  expect('menu as shipped, (a) on close', await run('return=close', true), want(opener('more'), next('more')))
  expect('menu as shipped, focus(source) only', await run('return=asis', true), want(lost, next('more')))
  expect('menu, listener hides it, then focus(source)', await run('return=bare', true), want(platform('more'), next('more')))
  expect('menu, listener hides it, then focuses its opener', await run('return=before', true), want(opener('more'), next('more')))
  await alter(page, 'menu.js', menuFirst)
  expect('menu closing first, nothing written but the next place', await run('return=none', true), want(platform('more'), next('more')))
  expect('menu closing first, (b) focus(source) only', await run('return=asis', true), want(platform('more'), next('more')))
  await page.unroute('**/dist/components/menu.js')
})

await probe('1b. opened by script, no command', async (t) => {
  const { page, engine, expect, blank } = t
  const { go, at, wait, row } = tools(t)
  for (const how of ['close', 'before', 'none']) {
    await go(`return=${how}`); await page.focus(row('rowan')); await page.keyboard.press('Delete'); await wait(); await page.keyboard.press('Escape'); await wait()
    expect(`Delete key on a row, ${how}`, await at(), 'rowan:delete')
  }
  for (const [name, code, want] of [
    ['nothing', 'd.showModal()', engine === 'webkit' ? 'body' : 'b'],
    ['(a) remember it, focus it on close', 'd.onclose = () => this.focus(); d.showModal()', 'b'],
    ['(b) focus it, then open', 'this.focus(); d.showModal()', 'b'],
  ]) {
    await blank(`<button type="button" id="b" onclick="${code}">Open</button><dialog id="d"><button>Fine</button></dialog>`)
    await page.click('#b'); await wait(); await page.keyboard.press('Escape'); await wait()
    expect(`clicked, showModal by script: ${name}`, await at(), want)
  }
})

// Why the specimen empties returnValue before each question.
await probe('1c. what Escape leaves in returnValue', async ({ page, blank, see }) => {
  await blank(`<button type="button" commandfor="d" command="show-modal" id="b">Open</button><dialog id="d"><form method="dialog"><button value="delete" id="yes">Delete</button></form></dialog>`)
  await page.click('#b'); await page.click('#yes'); await page.click('#b'); await page.keyboard.press('Escape'); await page.waitForTimeout(150)
  see('after Delete once, then Escape', await page.evaluate(() => d.returnValue))
})

await probe('2. a row deleted', async (t) => {
  const { page, see } = t
  const { go, at, tab, wait, row, ask, leave } = tools(t)
  const ids = ['quince', 'medlar', 'rowan', 'sloe', 'damson']
  for (const [name, id, only] of [['first', 'quince'], ['middle', 'rowan'], ['last', 'damson'], ['only', 'rowan', true]]) {
    for (const query of ['return=close', 'return=none&place=none']) for (const by of ['key', 'click']) {
      const seen = []
      for (const back of [false, true]) {
        await go(query)
        if (only) await page.evaluate(() => document.querySelectorAll('#rows tr:not([data-id=rowan])').forEach((r) => r.remove()))
        await ask(id, by); await leave('Delete', by)
        if (!back) seen.push(await at())
        seen.push(await tab(back))
      }
      see(`${name} row, ${by}, ${query}: focus, Tab, Shift+Tab`, seen.join(' | '))
    }
  }
})

await probe('3. a chip removed', async (t) => {
  const { page, expect, see } = t
  const { go, at, tab, press } = tools(t)
  const chip = (word) => `#labels button[aria-label="Remove ${word}"]`
  for (const by of ['key', 'click']) for (const [name, word, only, want] of [['first', 'for jelly', false, 'Remove windfall'], ['last', 'ripe', false, 'Remove windfall'], ['only', 'ripe', true, 'field']]) {
    for (const query of ['', 'place=none']) {
      await go(query)
      if (only) await page.evaluate(() => [...labels.children].slice(0, 2).forEach((c) => c.remove()))
      await press(chip(word), by)
      const got = await at()
      if (!query) expect(`${name} chip, ${by}`, got, want)
      else expect(`${name} chip, ${by}, nothing written`, got, 'body')
      see('  then Tab', await tab())
    }
  }
})

await probe('4. Undo runs out', async (t) => {
  const { page, see, expect, blank } = t
  const { go, at, tab, press, leave, ask, wait } = tools(t)
  for (const stays of [false, true]) {
    if (stays) await alter(page, 'toolbar.js', [['!isEnabled(this.#stop)', "(!isEnabled(this.#stop) && !this.#stop.matches(':focus'))"]])
    for (const by of ['aria', 'disabled']) {
      await go(by === 'disabled' ? 'undo=disabled' : '')
      for (const id of ['quince', 'medlar']) { await ask(id, 'key'); await leave('Delete', 'key') }
      await press('#undo', 'key'); await page.keyboard.press('Enter'); await wait(200)
      const after = await at()
      const stop = await page.evaluate(() => document.querySelector('insufferable-toolbar [tabindex="0"]')?.id)
      await page.keyboard.press('Enter'); await wait()
      const rows = await page.evaluate(() => rows.rows.length)
      const next = await tab()
      see(`${stays ? 'altered' : 'shipped'} toolbar, ${by}: focus, stop, rows after one more Enter, Tab`, [after, stop, rows, next])
      expect('  the focus stays on Undo only with aria-disabled', after === 'undo', by === 'aria')
    }
    await page.unroute('**/dist/components/toolbar.js')
  }
  for (const by of ['aria-disabled', 'disabled']) {
    await blank(`<button type="button" id="u" onclick="if(this.getAttribute('aria-disabled')!=='true')this.setAttribute('${by}','true')">Undo</button> <button type="button" id="r">Redo</button>`)
    await page.focus('#u'); await page.keyboard.press('Enter'); await wait(300)
    const after = await at()
    expect(`plain buttons, ${by}: focus`, after, by === 'disabled' ? 'body' : 'u')
    expect(`plain buttons, ${by}: Tab`, await tab(), 'r')
  }
  await go()
  see('nothing to undo yet: Tab stops in the toolbar', await page.evaluate(() => document.querySelectorAll('insufferable-toolbar [tabindex="0"]').length))
})

await probe('5. the list drawn again', async (t) => {
  const { page, expect, see } = t
  const { go, at, tab, wait, row } = tools(t)
  for (const [redraw, again, gone] of [['record', 'medlar:delete', 'damson:delete'], ['place', 'sloe:delete', 'damson:delete'], ['none', 'body', 'body']]) {
    for (const [key, want] of [['r', again], ['s', gone]]) {
      await go(`redraw=${redraw}`); await page.focus(row('medlar')); await page.keyboard.press(key); await wait()
      expect(`${redraw}, key ${key}`, await at(), want)
      see('  then Tab', await tab())
    }
  }
})

await probe('5c. drawn into a grid', async (t) => {
  const { page, blank, expect } = t
  const { wait, at } = tools(t)
  for (const [name, after, want] of [['at once', 'now', 'b'], ['a task later', 'later', 'b'], ['nothing', 'none', 'a'], ['record gone', 'gone', 'a']]) {
    await blank(`<insufferable-table grid><table><tbody></tbody></table></insufferable-table><script type="module" src="/dist/components/table.js"></script>
      <script>const body = document.querySelector('tbody'); window.draw = (ids) => body.innerHTML = ids.map((i) => '<tr><th scope="row">' + i + '</th><td><button type="button" id="' + i + '">Delete ' + i + '</button></td></tr>').join(''); draw(['a','b','c'])</script>`)
    await page.waitForFunction(() => customElements.get('insufferable-table'))
    await page.focus('#b'); await wait()
    await page.evaluate((after) => {
      draw(after === 'gone' ? ['c', 'a'] : ['c', 'a', 'b'])
      // Drawn as c, a, b the second place is a, and the record is b.
      if (after === 'now') document.getElementById('b').focus()
      if (after === 'later') setTimeout(() => document.getElementById('b').focus(), 50)
    }, after)
    await wait(300)
    expect(`app focuses the record ${name}: focus ends on`, await at(), want)
    expect('  the one Tab stop', await page.evaluate(() => [...document.querySelectorAll('[tabindex="0"]')].map((e) => e.id).join()), want)
  }
})

await probe('6. layers', async (t) => {
  const { page, blank, expect } = t
  const { wait, at, press } = tools(t)
  for (const by of ['key', 'click']) {
    await blank(`<button type="button" id="a" commandfor="one" command="show-modal">Ask</button>
      <dialog id="one"><button type="button" id="b" commandfor="two" command="show-modal">Ask again</button> <button type="button" id="c" commandfor="m" command="toggle-popover">More</button>
        <insufferable-menu id="m" popover><button type="button">Copy</button></insufferable-menu></dialog>
      <dialog id="two"><button type="button">Fine</button></dialog><script type="module" src="/dist/components/menu.js"></script>`)
    await page.waitForFunction(() => customElements.get('insufferable-menu'))
    const open = () => page.evaluate(() => [...document.querySelectorAll(':modal, :popover-open')].map((e) => e.id).join())
    const esc = async () => { await page.keyboard.press('Escape'); await wait(); return [await open(), await at()] }
    const lost = t.engine === 'webkit' && by === 'click'
    await press('#a', by); await press('#b', by)
    // WebKit, after a click: the layer above returns to the dialog itself, not to the button in it.
    expect(`${by}: second dialog, one Escape`, await esc(), ['one', lost ? 'one' : 'b'])
    await press('#c', by)
    expect(`${by}: menu in the dialog, one Escape`, (await esc())[0], 'one')
    expect('  and the focus', await at(), lost ? 'one' : 'c')
    expect(`${by}: the last Escape`, await esc(), ['', lost ? 'body' : 'a'])
  }
})

await probe('7. the ring after a click', async (t) => {
  const { page, see } = t
  const { go, at, press, ask, leave } = tools(t)
  const ring = async () => `${await at()} ${await page.evaluate(() => document.activeElement !== document.body && document.activeElement.matches(':focus-visible') ? `ring (${getComputedStyle(document.activeElement).outlineStyle})` : 'no ring')}`
  for (const by of ['click', 'key']) {
    for (const how of ['none&place=none', 'close', 'before']) {
      await go(`return=${how}`); await ask('rowan', by); await leave('Cancel', by)
      see(`${by}, return=${how}, Cancel`, await ring())
    }
    for (const how of ['close', 'before']) {
      await go(`return=${how}`); await ask('rowan', by); await leave('Delete', by)
      see(`${by}, return=${how}, next row`, await ring())
    }
    await go(); await ask('rowan', by, true); await leave('Cancel', by); see(`${by}, from the menu, (a), Cancel`, await ring())
    await go(); await press('#labels li:first-child button', by); see(`${by}, next chip`, await ring())
    await go(); await press('#labels li:first-child button', by); await press('#labels li:first-child button', by); await press('#labels li:first-child button', by); see(`${by}, last chip gone, the field`, await ring())
  }
})

await probe('8. the place is out of view', async (t) => {
  const { page, see } = t
  const { go, at, wait, row } = tools(t)
  const inView = () => page.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return document.activeElement !== document.body && r.bottom > 0 && r.top < innerHeight })
  for (const how of ['none&place=none', 'close', 'before']) {
    await go(`return=${how}`); await page.focus(row('quince')); await page.keyboard.press('Enter'); await wait()
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await wait()
    await page.keyboard.press('Escape'); await wait(400)
    see(`return=${how}, scrolled away, Escape: focus, in view, scrollY`, [await at(), await inView(), await page.evaluate(() => Math.round(scrollY))])
  }
  for (const how of ['none&place=none', 'close', 'before']) {
    await go(`return=${how}`); await page.click(row('quince')); await wait()
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await wait()
    await page.keyboard.press('Escape'); await wait(400)
    see(`return=${how}, opened by click: focus, in view`, [await at(), await inView()])
  }
  await page.evaluate(() => document.activeElement.scrollIntoView({ block: 'nearest' }))
  see('  and after scrollIntoView on it', await inView())
  await go(); await page.focus(row('quince')); await page.keyboard.press('Enter'); await wait()
  await page.focus('#ask button[value=delete]'); await page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await page.keyboard.press('Enter'); await wait(400)
  see('next row, scrolled away: focus, in view', [await at(), await inView()])
}, { viewport: { width: 600, height: 260 } })

await probe('9. without script', async (t) => {
  const { page, base, expect, see } = t
  const { at, wait, row } = tools(t)
  await page.goto(`${base}/specs/006-next-key/recipes/put-me-back.html`)
  const open = () => page.evaluate(() => document.querySelector('#ask').open)
  await page.click(row('rowan')); await wait()
  expect('Delete opens the question', await open(), true)
  await page.click('#ask button[value=cancel]'); await wait()
  expect('Cancel closes it', await open(), false)
  see('  focus', await at())
  await page.focus(row('rowan')); await page.keyboard.press('Enter'); await wait(); await page.click('#ask button[value=delete]'); await wait()
  expect('Delete in the question removes nothing', await page.locator('#rows tr').count(), 5)
  see('  focus, opened by key', await at())
  await page.click(row('rowan', 'more')); await wait()
  expect('the menu opens', await page.locator('#m-rowan').isVisible(), true)
  await page.click('#m-rowan button'); await wait()
  expect('its Delete… opens the question', await open(), true)
  await page.keyboard.press('Escape'); await wait()
  see('  after Escape: focus, menu still open', [await at(), await page.locator('#m-rowan').isVisible()])
  await page.keyboard.press('Escape'); await wait()
  await page.click('#labels li:first-child button'); await wait()
  expect('a chip button removes nothing', await page.locator('#labels li').count(), 3)
  await page.fill('#field', 'x'); await page.press('#field', 'Enter'); await wait(500)
  see('Add reloads the page: address ends', page.url().slice(-30))
}, { javaScriptEnabled: false })

if (process.env.SHOT) await probe('a picture', async ({ page, base }) => {
  await page.goto(`${base}/specs/006-next-key/recipes/put-me-back.html`)
  await page.waitForTimeout(300)
  await page.screenshot({ path: process.env.SHOT, fullPage: true })
}, { engines: ['chromium'] })
