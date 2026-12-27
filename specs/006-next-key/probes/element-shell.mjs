// The shell's narrowing, attacked: shipped, the recipe's proposal, and a smaller answer (close as shipped, stand on the dock's button).
// Each shell is served altered; dist/ is read, never written. The replacements of the proposal are copied from recipe-keep-this-beside-me-lead-shell.mjs.
// `expect` states what was observed, so the file fails if it stops being so. GROUP=4 node element-shell.mjs runs one group.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const built = readFileSync(new URL('../../../dist/components/shell.js', import.meta.url), 'utf8')
const change = (text, [from, to]) => { if (!text.includes(from)) throw new Error('shell.js no longer holds ' + from); return text.replace(from, () => to) }
const held = [
  ['#internals = this.attachInternals();', `#internals = this.attachInternals();\n #states = this.#internals.states;`],
  ['const states = this.#internals.states;', 'const states = this.#states;'],
]
const shut = `                set(pane, 'popover', 'auto');
                for (const button of buttons)
                    set(button, 'aria-expanded', 'false');`
const proposed = [...held,
  [shut, `const held = pane.matches(':focus-within');
    set(pane, 'popover', 'auto');
    if (held) pane.showPopover({ source: buttons[0] });
    for (const button of buttons) button.setAttribute('aria-expanded', String(held));
    pane.addEventListener('beforetoggle', this.#onBeforetoggle);`],
  [`                pane.removeAttribute('popover');`, `const field = pane.matches(':popover-open:focus-within') && this.getRootNode().activeElement;
    pane.removeAttribute('popover');
    if (field && field !== this.getRootNode().activeElement) field.focus({ preventScroll: true });`],
  ['    #fit() {', `#onBeforetoggle = ({ currentTarget: pane, newState }) => {
    if (newState !== 'closed' || !pane.hasAttribute('popover') || !pane.matches(':focus-within')) return;
    pane.addEventListener('toggle', () => {
      const now = this.getRootNode().activeElement;
      if (!now || now === document.body || pane.contains(now)) this.#buttonsOf(pane)[0]?.focus();
    }, { once: true });
  };
  #fit() {`],
].reduce(change, built)
const small = [...held,
  [shut, `const held = pane.matches(':focus-within');\n${shut}\n if (held) buttons[0]?.focus();`],
].reduce(change, built)
// The proposal with three more conditions, to price what the attack found.
const mended = [
  [`const held = pane.matches(':focus-within');`, `const active = this.getRootNode().activeElement;
    const held = !!buttons[0] && (pane.contains(active) || active?.localName === 'insufferable-splitter' && active.getAttribute('aria-controls') === pane.id);`],
  [`if (newState !== 'closed' || !pane.hasAttribute('popover') || !pane.matches(':focus-within')) return;`, `if (newState !== 'closed' || !pane.hasAttribute('popover') || !pane.contains(this.getRootNode().activeElement)) return;`],
  [`if (held) pane.showPopover({ source: buttons[0] });`, `if (held) { pane.showPopover({ source: buttons[0] }); (pane.contains(active) ? active : buttons[0]).focus(); }`],
].reduce(change, proposed)
const shells = { shipped: built, proposed, small, mended }

const dock = (label, buttons) => `<insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="${label}">${buttons}</insufferable-toolbar>`
const btn = (id, open, text = id) => `<button type="button" aria-expanded="${open}" aria-controls="${id}">${text}</button>`
const scripts = (names) => names.map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
const html = ({ inLeft = '', inMain = '', auto = false, order = ['toolbar', 'splitter', 'shell', 'menu', 'combobox', 'tree'], orphan = false } = {}) => `
<style>html,body{block-size:100%}body{margin:0;max-inline-size:none}#box{block-size:100%}</style>${scripts(order)}
<div id="box"><insufferable-shell>
${dock('Left', btn('left', true) + btn('extra', false))}
<aside class="pane" id="left" aria-labelledby="lt"><header><h2 id="lt">Left</h2></header>
<label>Name <input name="name"></label><label>Note <textarea name="note"${auto === 'note' ? ' autofocus' : ''}></textarea></label>${inLeft}<button type="button" id="last">Last</button></aside>
<insufferable-splitter aria-controls="left"></insufferable-splitter>
<aside class="pane" id="extra"><label>Extra <input name="extra"></label></aside>
${orphan ? '<aside class="pane" id="orphan"><label>Orphan <input name="orphan"></label></aside>' : ''}
<main class="pane"><h1>Doc</h1><label>Find <input name="find" type="search"></label> <button type="button" id="doc">In the document</button>${inMain}</main>
<insufferable-splitter aria-controls="right"></insufferable-splitter>
<aside class="pane" id="right"><label>Value <input name="value"></label></aside>
${dock('Right', btn('right', true))}
</insufferable-shell></div>
<script type="module">
  addEventListener('command', (e) => { if (e.command !== '--expand' || !e.target.matches('.dock') || e.source.getAttribute('aria-expanded') === 'true') return
    for (const other of e.target.querySelectorAll('button[aria-expanded="true"]')) other.setAttribute('aria-expanded', 'false') }, true)
</script>`

const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 120)))))
const state = (page) => page.evaluate(() => {
  const a = document.activeElement
  const name = !a || a === document.body ? 'body' : a.name || a.id || (a.getAttribute('aria-controls') && `${a.localName === 'button' ? 'button' : 'splitter'}:${a.getAttribute('aria-controls')}`) || a.textContent.trim().slice(0, 20) || a.localName
  let seen = false
  if (name !== 'body') { const r = a.getBoundingClientRect(); const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); seen = !!hit && (a === hit || a.contains(hit)) }
  const panes = {}, lies = []
  for (const p of document.querySelectorAll('aside.pane')) {
    panes[p.id] = p.hasAttribute('popover') ? (p.matches(':popover-open') ? 'over' : 'closed') : p.hidden ? 'hidden' : 'row'
    for (const b of document.querySelectorAll(`button[aria-controls="${p.id}"][aria-expanded]`))
      if ((b.getAttribute('aria-expanded') === 'true') !== ['over', 'row'].includes(panes[p.id])) lies.push(`${b.textContent}${b.closest('.dock') ? '' : ' (no toolbar)'} says ${b.getAttribute('aria-expanded')}`)
  }
  return { focus: name, seen: name === 'body' ? false : seen, panes: Object.entries(panes).map(([k, v]) => `${k}=${v}`).join(' '), lies }
})
const letters = async (page, text = 'Z') => {
  await page.keyboard.type(text); await settle(page)
  return page.evaluate((text) => [...document.querySelectorAll('input, textarea')].filter((f) => [...text].some((c) => f.value.includes(c))).map((f) => `${f.name}:"${f.value}"`).join(' ') || 'nowhere', text)
}
const only = process.env.GROUP
const group = (n) => !only || only.split(',').includes(String(n))

await probe('element: shell', async ({ page, base, see, expect, blank, engine }) => {
  let errors = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 70)))
  const size = async (width, height = 700) => { await page.setViewportSize({ width, height }); await settle(page) }
  const open = async (shell, width = 1200, options) => {
    await page.unrouteAll()
    await page.route('**/dist/components/shell.js', (route) => route.fulfill({ contentType: 'text/javascript', body: shells[shell] }))
    await size(width); await blank(html(options))
    await page.waitForFunction(() => ['toolbar', 'splitter', 'shell', 'menu'].every((n) => customElements.get(`insufferable-${n}`)))
    await settle(page)
    await page.evaluate(() => { window.heard = []; for (const t of ['input', 'change', 'command', 'toggle']) document.addEventListener(t, (e) => { if (t !== 'input') heard.push(`${t}:${e.command || e.target.name || e.target.id || e.target.localName}${e.newState ? '=' + e.newState : ''}`) }, true) })
    errors = []
  }
  const report = async (label) => { const s = await state(page); const heard = await page.evaluate(() => window.heard.splice(0)); see(label, { ...s, heard, errors: errors.splice(0) }); return s }

  if (group(1)) {
    see('— 1', 'the smaller answer: type "two bruised", Space, without looking')
    for (const auto of [false, 'note']) for (const shell of ['shipped', 'proposed', 'small']) {
      const tag = `${shell}${auto ? ', pane has autofocus' : ''}`
      await open(shell, 1200, { auto }); await page.focus('[name=note]'); await size(900)
      await report(`${tag}: narrowed`)
      const where = await letters(page, 'two bruised')
      see(`${tag}: the letters`, where)
      const s = await report(`${tag}: after typing`)
      if (shell === 'proposed') expect(`${tag}: all landed`, where, 'note:"two bruised"')
      if (shell === 'small' && !auto) expect(`${tag}: lost, and Space opened the pane`, [where, s.focus, s.panes.includes('left=over')], ['nowhere', 'button:left', true])
      if (shell === 'shipped') expect(`${tag}: lost`, [where, s.focus], ['nowhere', 'body'])
    }
    // Two spaces, and Enter as a person ends a line of a note.
    for (const [what, text] of [['three words', 'two very bruised'], ['a new line', 'two\nbruised']]) {
      await open('small'); await page.focus('[name=note]'); await size(900); await letters(page, text); await report(`small, ${what}`)
    }
    await open('small'); await page.focus('[name=note]'); await page.keyboard.type('abc'); await page.evaluate(() => document.querySelector('[name=note]').setSelectionRange(1, 1)); await size(900); await report('small, mid-word: events')
    let tabs = 0; await page.keyboard.press('Enter'); await settle(page)
    while (tabs < 8 && (await state(page)).focus !== 'note') { await page.keyboard.press('Tab'); tabs++ }
    expect('small: the way back, Enter then this many Tabs, caret kept', [tabs, await page.evaluate(() => document.querySelector('[name=note]').selectionStart)], [2, engine === 'webkit' ? 0 : 1])
  }

  if (group(2)) {
    see('— 2', 'focus in or near the pane')
    const tree = '<insufferable-tree aria-label="t"><ul><li><span>Row one</span></li><li><span>Row two</span></li></ul></insufferable-tree>'
    const cases = [['splitter', 'insufferable-splitter[aria-controls=left]'], ['tree row', '#left li'], ['button', '#last'], ['dock button', 'button[aria-controls=left]'], ['dock button of another pane', 'button[aria-controls=extra]'], ['document (control)', '[name=find]']]
    for (const shell of ['shipped', 'proposed', 'mended']) for (const [what, selector] of cases) {
      await open(shell, 1200, { inLeft: tree }); await page.focus(selector); await size(900)
      const s = await report(`${shell}: ${what}`)
      if (what === 'splitter') expect(`${shell}: splitter focus`, s.focus, shell === 'mended' ? 'button:left' : 'body')
      if (what.startsWith('dock') || what.startsWith('document')) expect(`${shell}: ${what} keeps the focus`, s.focus !== 'body', true)
    }
    // The proposal against autofocus: showing a popover runs the focusing steps.
    for (const shell of ['proposed', 'mended']) {
      await open(shell, 1200, { auto: 'note' }); await page.focus('[name=name]'); await page.keyboard.type('Vr'); await size(900)
      const s = await report(`${shell}: typing in Name, Note has autofocus`)
      const where = await letters(page); see(`${shell}: next letter`, where)
      expect(`${shell}: stays in Name`, s.focus, shell === 'mended' ? 'name' : 'note')
    }
    // Widening with the splitter or a tree row
    for (const shell of ['shipped', 'mended']) { await open(shell); await page.focus('insufferable-splitter[aria-controls=left]'); await size(900); await size(1200); await report(`${shell}: splitter, narrow and wide again`) }
  }

  if (group(3)) {
    see('— 3', 'something open inside the pane')
    const menu = '<button type="button" id="actions" commandfor="m" command="toggle-popover">Actions</button><insufferable-menu popover id="m"><button type="button">Rename</button><button type="button">Delete</button></insufferable-menu>'
    const combo = '<insufferable-combobox><label>Fruit <input list="fr" name="fruit"></label><datalist id="fr"><option value="Quince"><option value="Quandong"></datalist></insufferable-combobox>'
    const dialog = '<button type="button" id="ask" commandfor="d" command="show-modal">Ask</button><dialog id="d" aria-label="Sure?"><label>Reason <input name="reason"></label><form method="dialog"><button>Yes</button></form></dialog>'
    const open3 = () => page.evaluate(() => ({ menu: document.getElementById('m')?.matches(':popover-open'), list: document.querySelector('[role=listbox]')?.matches(':popover-open'), dialog: document.getElementById('d')?.open }))
    const onTop = (selector) => page.evaluate((s) => { const e = document.querySelector(s); const r = e.getBoundingClientRect(); const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return r.width > 0 && !!hit && e.contains(hit) }, selector)
    // Control: the pane opened by its button while narrow, the list typed into afterwards.
    await open('shipped', 900, { inLeft: combo }); await page.click('button[aria-controls=left]'); await settle(page); await page.focus('[name=fruit]'); await page.keyboard.type('Qu'); await settle(page)
    expect('control: list in a pane opened by its button is on top', await onTop('[role=option]'), true)
    for (const shell of ['shipped', 'proposed', 'mended']) {
      await open(shell, 1200, { inLeft: menu }); await page.click('#actions'); await settle(page); await size(900)
      await report(`${shell}: menu open`); see(`${shell}: menu`, await open3())

      await open(shell, 1200, { inLeft: combo }); await page.focus('[name=fruit]'); await page.keyboard.type('Qu'); await settle(page); await size(900)
      await report(`${shell}: combobox list open`); see(`${shell}: list`, await open3())
      if (shell !== 'shipped') {
        expect(`${shell}: list drawn on top`, await onTop('[role=option]'), engine === 'chromium')
        await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await settle(page)
        see('ArrowDown, Enter', await page.inputValue('[name=fruit]'))
        await page.fill('[name=fruit]', ''); await page.keyboard.type('Qu'); await page.keyboard.press('Escape'); await settle(page)
        await report(`${shell}: Escape with the list open`); see(`${shell}: list`, await open3())
      }

      await open(shell, 1200, { inLeft: dialog }); await page.click('#ask'); await settle(page); await page.focus('[name=reason]'); await page.keyboard.type('be'); await size(900)
      await report(`${shell}: modal dialog open`)
      const drawn = await onTop('[name=reason]')
      expect(`${shell}: the question is still seen`, drawn, shell === 'mended' || shell === 'proposed' && engine === 'firefox')
      see(`${shell}: next letter`, await letters(page))
      for (const n of [1, 2]) { await page.keyboard.press('Escape'); await settle(page); await report(`${shell}: Escape ${n}`); see(`${shell}: dialog open, seen`, [(await open3()).dialog, await onTop('[name=reason]')]) }
    }
  }

  if (group(4)) {
    see('— 4', 'two panes, two buttons, no button')
    for (const shell of ['shipped', 'proposed']) {
      await open(shell); await page.focus('[name=value]'); await size(900); await report(`${shell}: both sides open, focus right`); await size(1200)
      const s = await report(`${shell}: widened`)
      expect(`${shell}: both panes back`, [s.panes.includes('left=row'), s.panes.includes('right=row')], [true, true])

      await open(shell, 1200, { inMain: btn('left', true, 'Second') }); await page.focus('[name=note]'); await size(900); await report(`${shell}: second button, no toolbar: narrowed`)
      await page.keyboard.press('Escape'); await settle(page); const two = await report(`${shell}: second button: Escape`)
      expect(`${shell}: second button tells the truth after Escape`, two.lies.length, shell === 'proposed' ? 1 : 0)
      if (shell === 'proposed') expect('  Escape goes to the first button', two.focus, 'button:left')

      await open(shell, 1200, { orphan: true }); await page.focus('[name=orphan]'); await size(900); await report(`${shell}: pane no button names`)
      see(`${shell}: next letter`, await letters(page))
      await page.keyboard.press('Escape'); await settle(page); await report(`${shell}: orphan: Escape`)
    }
    await open('mended', 1200, { orphan: true }); await page.focus('[name=orphan]'); await size(900); await report('mended: pane no button names')
  }

  if (group(5)) {
    see('— 5', 'before the script arrives: 900 px, autofocus in a pane')
    for (const shell of ['shipped', 'proposed', 'small']) for (const order of [['toolbar', 'splitter', 'shell'], ['shell', 'splitter', 'toolbar']]) {
      const tag = `${shell}, ${order[0]} script first`
      await page.unrouteAll()
      let release; const gate = new Promise((done) => release = done)
      await page.route('**/dist/components/*.js', async (route) => { await gate; const u = route.request().url(); await (u.endsWith('shell.js') ? route.fulfill({ contentType: 'text/javascript', body: shells[shell] }) : route.continue()) })
      await size(900)
      await page.goto('about:blank') // or the wait below can be answered by the last page
      errors = []
      const loading = blank(html({ auto: 'note', order })) // load waits for the modules
      const autofocused = await page.waitForFunction(() => document.activeElement?.name === 'note', null, { timeout: 4000 }).then(() => true, () => false)
      if (!autofocused) { see(`${tag}: autofocus had not run before the modules; the field is focused by hand`, true); await page.focus('[name=note]') }
      await page.keyboard.type('tw')
      release(); await loading
      await page.waitForFunction(() => customElements.get('insufferable-shell') && customElements.get('insufferable-toolbar')); await settle(page)
      await page.evaluate(() => window.heard = [])
      const where = await letters(page, 'o'); const s = await report(tag); see(`${tag}: letters`, where)
      await size(1200); const w = await report(`${tag}: widened`)
      if (shell === 'proposed') expect(`${tag}: letters`, where, 'note:"two"')
      if (shell === 'shipped') expect(`${tag}: lost`, where, 'nowhere')
    }
    await page.unrouteAll()
  }

  if (group(6)) {
    see('— 6', 'width nought: the container hidden, then shown')
    for (const shell of ['shipped', 'proposed']) for (const from of ['nothing focused', 'focus in the pane']) {
      await open(shell)
      await page.focus('insufferable-splitter[aria-controls=left]'); await page.keyboard.press('End'); await settle(page)
      await page.evaluate(() => document.activeElement.blur())
      if (from !== 'nothing focused') await page.focus('[name=note]')
      const measure = () => page.evaluate(() => [...document.querySelectorAll('insufferable-splitter')].map((s) => `${s.getAttribute('aria-controls')} ${s.value}${s.hidden ? ' hidden' : ''} ${Math.round(document.getElementById(s.getAttribute('aria-controls')).getBoundingClientRect().width)}px`).join(', '))
      const before = [await measure(), (await state(page)).panes]
      await page.evaluate(() => document.getElementById('box').style.display = 'none'); await settle(page)
      await report(`${shell}, ${from}: hidden`)
      await page.evaluate(() => document.getElementById('box').style.display = ''); await settle(page)
      const s = await report(`${shell}, ${from}: shown`)
      expect(`${shell}, ${from}: panes and widths as before`, [await measure(), s.panes], before)
    }
    // The control: a pane the app's button had closed must stay closed.
    await open('shipped'); await page.click('button[aria-controls=left]'); await settle(page)
    await page.evaluate(() => document.getElementById('box').style.display = 'none'); await settle(page)
    await page.evaluate(() => document.getElementById('box').style.display = ''); await settle(page)
    expect('control: a closed pane stays closed', (await state(page)).panes.includes('left=hidden'), true)
    // Loaded while hidden.
    await page.unrouteAll(); await size(1200)
    await blank(html().replace('<div id="box">', '<div id="box" style="display:none">')); await settle(page)
    await page.evaluate(() => { window.heard = []; document.getElementById('box').style.display = '' }); await settle(page)
    await report('shipped, loaded hidden, then shown')
  }

  if (group(7)) {
    see('— 7', '1200 to 390, 900, 1200; then Tab out of the opened pane')
    for (const shell of ['shipped', 'proposed']) {
      await open(shell); await page.focus('[name=note]'); await page.keyboard.type('abc')
      for (const width of [390, 900, 1200]) { await size(width); await report(`${shell}: at ${width}`) }
    }
    for (const width of [900, 390]) for (const way of ['narrowed', 'by its button']) {
      await open('proposed', way === 'narrowed' ? 1200 : width)
      if (way === 'narrowed') { await page.focus('#last'); await size(width) } else { await page.click('button[aria-controls=left]'); await settle(page); await page.focus('#last') }
      const walk = []
      for (let i = 0; i < 4; i++) { await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); await settle(page); const s = await state(page); walk.push(`${s.focus}${s.seen ? '' : ' (covered)'}${s.panes.includes('left=over') ? '' : ' [pane shut]'}`) }
      see(`${width}, ${way}: Tab from Last`, walk.join(' > '))
      await page.focus('#last'); await page.keyboard.press(engine === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab'); await page.focus('[name=name]'); await page.keyboard.press(engine === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab'); await settle(page)
      see(`${width}, ${way}: Shift+Tab from Name`, (await state(page)).focus)
    }
    // The toolbar's error on Escape, with its stack, for the toolbar's family.
    const stack = []; const listen = (e) => stack.push(e.stack?.split('\n').filter((l) => /toolbar|shell/.test(l) || /Error/.test(l)).join(' | ').replaceAll(base, '') || e.message)
    page.on('pageerror', listen)
    await open('shipped', 900); await page.click('button[aria-controls=left]'); await settle(page); await page.focus('[name=note]'); await page.keyboard.press('Escape'); await settle(page)
    see('Escape, narrow, shipped: error stack', stack.splice(0))
    expect('  an error was thrown', errors.length > 0, true); errors = []
    await open('shipped', 900); await page.click('button[aria-controls=left]'); await settle(page); await page.mouse.click(600, 600); await settle(page)
    expect('  control: a click outside throws none', errors.splice(0), [])
    page.off('pageerror', listen)
  }
}, { viewport: { width: 1200, height: 700 } })
