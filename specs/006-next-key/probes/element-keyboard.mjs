// Which keys does each element take that are not its own, and does one rule for all of them hold?
// The rule is tried on copies of dist/components, patched as the browser asks for them; no file is written.
import { probe } from './browser.mjs'

const rows = (n) => `<tr><th scope="row">r${n}</th><td id="c${n}a">a</td><td id="c${n}b">b</td></tr>`
const menu = '<insufferable-menu id="m" popover><button id="i1">One</button><button id="i2">Two</button><button id="i3">Three</button></insufferable-menu>'
const bar = (o) => `<insufferable-toolbar aria-label="t" ${o}><button type="button" id="b1">One</button><button type="button" id="b2">Two</button><button type="button" id="b3">Three</button></insufferable-toolbar>`
const combo = '<insufferable-combobox><label>V <input id="in" list="l"></label><datalist id="l"><option value="ban"><option value="can"><option value="dan"></datalist></insufferable-combobox>'
const open2 = async (page) => { await page.focus('#in'); await page.$eval('#in', (i) => { i.value = 'an' }); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.$eval('#in', (i) => i.setSelectionRange(1, 1)) }

// name: [markup, put the keyboard in the middle of it, the plain key that must act]
const lines = {
  'tabs': ['<insufferable-tabs aria-label="t"><button id="t1" value="1">1</button><button id="t2" value="2" aria-selected="true">2</button><button id="t3" value="3">3</button></insufferable-tabs>', (p) => p.focus('#t2'), 'ArrowRight'],
  'toolbar': [bar(''), (p) => p.focus('#b2'), 'ArrowRight'],
  'toolbar, vertical': [bar('aria-orientation="vertical"'), (p) => p.focus('#b2'), 'ArrowDown'],
  'menu': [`<button id="o" commandfor="m" command="toggle-popover">More</button>${menu}`, async (p) => { await p.$eval('#m', (m) => m.showPopover()); await p.waitForFunction(() => document.activeElement.id === 'i1'); await p.focus('#i2') }, 'ArrowDown'],
  'menu opener': [`<button id="o" commandfor="m" command="toggle-popover">More</button>${menu}`, (p) => p.focus('#o'), 'ArrowDown'],
  'tree': ['<insufferable-tree><ul><li id="n1"><span>Apple</span></li><li id="n2" aria-expanded="true"><span>Banana</span><ul><li id="n3"><span>Cherry</span></li></ul></li><li id="n4"><span>Damson</span></li></ul></insufferable-tree>', (p) => p.focus('#n2'), 'ArrowDown'],
  'grid': [`<insufferable-table grid><table aria-label="g"><tbody>${[1, 2, 3].map(rows).join('')}</tbody></table></insufferable-table>`, (p) => p.focus('#c2a'), 'ArrowDown'],
  'splitter': ['<div style="display:flex;inline-size:600px"><div id="pane" style="min-inline-size:100px;max-inline-size:300px">p</div><insufferable-splitter id="s" aria-controls="pane" aria-valuenow="50"></insufferable-splitter><div>q</div></div>', (p) => p.focus('#s'), 'ArrowRight'],
  'calendar': ['<insufferable-calendar value="2026-05-13" month="2026-05"></insufferable-calendar>', (p) => p.focus('td > button[value="2026-05-13"]'), 'ArrowRight'],
  'combobox, closed': [combo, async (p) => { await p.focus('#in'); await p.$eval('#in', (i) => { i.value = 'an'; i.setSelectionRange(1, 1) }) }, 'ArrowDown'],
  'combobox, open': [combo, open2, 'ArrowDown'],
}
const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', 'Enter', 'Escape', 'Tab']
const mods = ['', 'Shift', 'Alt', 'Control', 'Meta']

// The rule, as written into each patched module. `named` is the chord a pattern names.
const rule = (file, { shift, except }) => {
  const named = !except ? 'false' : file === 'combobox' ? "e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')"
    : file === 'table' ? "e.ctrlKey && !e.altKey && !e.metaKey && (e.key === 'Home' || e.key === 'End')"
    : file === 'calendar' ? "e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'PageUp' || e.key === 'PageDown')" : 'false'
  return `if (event.defaultPrevented || event.isComposing || event.keyCode === 229 || ((e => (e.altKey || e.ctrlKey || e.metaKey${shift ? ' || e.shiftKey' : ''}) && !(${named}))(event))) return;`
}
const variants = { today: null, 'rule, no exceptions': { shift: false, except: false }, 'rule, with exceptions': { shift: false, except: true }, 'rule with Shift, with exceptions': { shift: true, except: true } }

const named = { grid: ['Control+Home', 'Control+End'], 'combobox, closed': ['Alt+ArrowUp', 'Alt+ArrowDown'], 'combobox, open': ['Alt+ArrowUp'] }
const state = (page) => page.evaluate(() => {
  const a = document.activeElement
  return JSON.stringify([a.id || a.value || a.textContent, [...document.querySelectorAll('[aria-selected=true],[aria-expanded=true]')].map((e) => e.id || e.textContent),
    document.querySelector('#s')?.getAttribute('aria-valuenow'), document.querySelector('#in')?.value, document.querySelector('insufferable-calendar')?.getAttribute('month'),
    !!document.querySelector('[popover]:popover-open')])
})
const caret = (page) => page.evaluate(() => { const i = document.querySelector('#in, #plain'); return i ? `${i.selectionStart}-${i.selectionEnd}` : '' })

async function world(page, base, blank, variant) {
  await page.unroute('**/dist/components/*.js')
  if (variant) await page.route('**/dist/components/*.js', async (route) => {
    const response = await route.fetch()
    const file = route.request().url().match(/([a-z]+)\.js$/)[1]
    const body = (await response.text()).replace(/(#on(Opener)?[Kk]eydown = \(event\) => \{)/g, (m) => m + rule(file, variant))
    await route.fulfill({ response, body })
  })
  await blank(['tabs', 'toolbar', 'menu', 'tree', 'table', 'splitter', 'calendar', 'combobox'].map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join(''))
  await page.waitForFunction(() => customElements.get('insufferable-combobox') && customElements.get('insufferable-table') && customElements.get('insufferable-calendar'))
  // Last on the way up: was the key cancelled? A chord is then cancelled here, or Playwright's WebKit goes back on it and leaves the probe's page.
  await page.evaluate(() => { addEventListener('keydown', (e) => { window.cancelled = e.defaultPrevented; if (e.altKey || e.ctrlKey || e.metaKey) e.preventDefault() }) })
}
// Toggle events and the menu's close come a task later.
const settle = (page) => page.evaluate(() => new Promise((done) => setTimeout(done, 30)))
async function put(page, html, focus) {
  await page.evaluate((h) => { document.body.innerHTML = h }, html)
  await focus(page)
  await settle(page)
}

await probe('keyboard', async ({ page, base, blank, see, expect }) => {
  const plain = {}
  for (const [name, variant] of Object.entries(variants)) {
    await world(page, base, blank, variant)
    console.log(`  -- ${name}`)
    for (const [line, [html, focus]] of Object.entries(lines)) {
      const taken = []
      for (const mod of mods) for (const key of keys) {
        await put(page, html, focus)
        const before = await state(page), at = await caret(page)
        await page.evaluate(() => { window.cancelled = false })
        await page.keyboard.press(mod ? `${mod}+${key}` : key); await settle(page)
        const cancelled = await page.evaluate(() => window.cancelled)
        const after = await state(page)
        // Tab is never cancelled: it is taken when the element shuts its popup on it.
        const shut = key === 'Tab' && before.endsWith('true]') && after.endsWith('false]')
        if (mod) {
          if (cancelled || shut) taken.push(`${mod}+${key}${shut ? ' (shuts)' : before !== after ? '' : ' (nothing moves)'}`)
        } else {
          const got = JSON.stringify([cancelled, after, at === (await caret(page))])
          if (!variant) plain[`${line} ${key}`] = got
          else if (got !== plain[`${line} ${key}`]) taken.push(`PLAIN ${key} CHANGED`)
        }
      }
      see(line, taken.join(', ') || '-')
      if (name === 'rule, with exceptions') expect(`${line}: chords taken, Shift and Tab aside`, taken.filter((t) => !/^Shift|Tab/.test(t)), named[line] ?? [])
    }
    await put(page, lines.menu[0], lines.menu[1]); await page.keyboard.press('Shift+Tab'); await settle(page)
    see('menu, Shift+Tab: still open, focus', await page.evaluate(() => [document.querySelector('#m').matches(':popover-open'), document.activeElement.id]))
    // Letters in the tree: Shift makes capitals and the asterisk.
    await put(page, lines.tree[0], lines.tree[1])
    await page.keyboard.press('Shift+D')
    see('tree, Shift+D finds Damson', await page.evaluate(() => document.activeElement.id === 'n4'))
  }

  // Negative control and capture-phase cancel: the plain key acts; cancelled by the app first, who acts all the same?
  for (const [name, variant] of [['today', null], ['rule, with exceptions', variants['rule, with exceptions']]]) {
    await world(page, base, blank, variant)
    const all = [], quiet = []
    for (const [line, [html, focus, acts]] of Object.entries(lines)) {
      const key = line === 'combobox, open' ? 'Enter' : acts
      for (const cancel of [false, true]) {
        await put(page, html, focus)
        if (cancel) await page.evaluate(() => { window.no = (e) => e.preventDefault(); addEventListener('keydown', window.no, true) })
        const before = await state(page)
        await page.keyboard.press(key); await settle(page)
        const moved = before !== await state(page)
        if (cancel) await page.evaluate(() => removeEventListener('keydown', window.no, true))
        if (cancel && moved) all.push(line)
        if (!cancel && !moved) quiet.push(line)
      }
    }
    expect(`${name}: control, every plain key acts when nobody cancels`, quiet, [])
    see(`${name}: act on a cancelled key`, all.join('; ') || '-')
    // Down on a menu button in a grid cell, and in a vertical toolbar: the grid or toolbar has used it.
    for (const [where, html] of [['grid', `<insufferable-table grid><table aria-label="g"><tbody><tr><td><button id="o" commandfor="m" command="toggle-popover">More</button>${menu}</td></tr><tr><td id="below">x</td></tr></tbody></table></insufferable-table>`],
      ['vertical toolbar', `<insufferable-toolbar aria-label="t" aria-orientation="vertical"><button type="button" id="o" commandfor="m" command="toggle-popover">More</button><button type="button" id="below">Next</button></insufferable-toolbar>${menu}`]]) {
      await put(page, html, (p) => p.focus('#o')); await page.keyboard.press('ArrowDown'); await settle(page)
      see(`${name}: Down on a menu button in a ${where}: menu open, focus`, await page.evaluate(() => [document.querySelector('#m').matches(':popover-open'), document.activeElement.id]))
    }
    // A key that is part of a composition. Synthetic: no input method was run.
    for (const [flag, init] of [['no flag (control)', {}], ['isComposing', { isComposing: true }], ['keyCode 229', { keyCode: 229 }]]) {
      const acted = []
      for (const [what, line, key] of [['combobox Enter', 'combobox, open', 'Enter'], ['combobox Down', 'combobox, open', 'ArrowDown'], ['combobox Escape', 'combobox, open', 'Escape'], ['tree letter d', 'tree', 'd']]) {
        await put(page, lines[line][0], lines[line][1])
        const before = await state(page)
        const read = await page.evaluate(([key, init]) => { const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }); document.activeElement.dispatchEvent(e); return [e.isComposing, e.keyCode] }, [key, init])
        if (before !== await state(page)) acted.push(what)
        if (init.keyCode) expect(`${what}: the synthetic event carries 229`, read[1], 229)
      }
      see(`${name}: ${flag}, acts`, acted.join(', ') || '-')
    }
  }

  // Does the caret of a field nobody touches move on these chords? What the combobox would be taking.
  await blank('<input id="plain" value="banana">')
  for (const chord of ['Meta+ArrowUp', 'Meta+ArrowDown', 'Shift+ArrowUp', 'Shift+ArrowDown', 'Alt+ArrowUp', 'Alt+ArrowDown', 'Control+ArrowUp', 'Control+ArrowDown']) {
    await page.focus('#plain'); await page.$eval('#plain', (i) => i.setSelectionRange(3, 3))
    await page.keyboard.press(chord)
    see(`plain field, ${chord}: selection from 3-3`, await caret(page))
  }
})
