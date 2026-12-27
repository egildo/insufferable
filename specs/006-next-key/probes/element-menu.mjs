// The menu as it opens and as it closes. Served altered; dist/ is read, never written.
// SHIPPED (no patch) is the case which must come out the other way.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const built = readFileSync(new URL('../../../dist/components/menu.js', import.meta.url), 'utf8')
const change = (text, [from, to]) => { if (!text.includes(from)) throw new Error('menu.js no longer holds ' + from); return text.replace(from, () => to) }

// ---- The patches, as text on dist/components/menu.js ----
const noTimeout = ['setTimeout(() => this.#open && this.hidePopover());', 'this.#open && this.hidePopover();']
const patches = {
  // B: the listener stays in the bubble phase and closes at once.
  sync: [noTimeout],
  // A: the listener moves to the capture phase and closes at once.
  capture: [["this.addEventListener('click', this.#onClick);", "this.addEventListener('click', this.#onClick, true);"], noTimeout],
  // The menu focuses whatever opened it, before the platform takes note of where the focus was.
  focusSource: [["this.addEventListener('toggle', this.#onToggle);", "this.addEventListener('beforetoggle', (e) => { if (e.newState === 'open') e.source?.focus(); });\n        this.addEventListener('toggle', this.#onToggle);"]],
  // The same, without scrolling to the source.
  focusSourceStill: [["this.addEventListener('toggle', this.#onToggle);", "this.addEventListener('beforetoggle', (e) => { if (e.newState === 'open') e.source?.focus({ preventScroll: true }); });\n        this.addEventListener('toggle', this.#onToggle);"]],
  // Name and focusout follow the `source` of `toggle`; today's search is the fall back.
  nameNaive: [
    ['#observer = new', '#source = null;\n    #observer = new'],
    ['return this.#root.querySelector(`[commandfor=', 'return this.#source?.isConnected ? this.#source : this.#root.querySelector(`[commandfor='],
    ["if (event.newState !== 'open')\n            return;", "if (event.newState !== 'open')\n            return;\n        this.#source = event.source ?? null;"],
  ],
  // Down or Up that somebody has already used is left alone.
  taken: [["if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')", "if (event.defaultPrevented || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp'))"]],
  // Alt, Control and Meta belong to the browser, on the button and inside the menu.
  modified: [
    ['#onKeydown = (event) => {', '#onKeydown = (event) => {\n        if (event.altKey || event.ctrlKey || event.metaKey) return;'],
    ['#onOpenerKeydown = (event) => {', '#onOpenerKeydown = (event) => {\n        if (event.altKey || event.ctrlKey || event.metaKey) return;'],
  ],
  typed: [["set(item, 'tabindex', '-1');", "set(item, 'tabindex', '-1');\n            if (!item.hasAttribute('type')) item.setAttribute('type', 'button');"]],
  typedButForm: [["set(item, 'tabindex', '-1');", "set(item, 'tabindex', '-1');\n            if (!item.hasAttribute('type') && !item.hasAttribute('form')) item.setAttribute('type', 'button');"]],
}
// The naive name patch writes one id on several buttons. This one does not, and writes today's id when it is free.
patches.name = [...patches.nameNaive, ['opener.id = `${this.id}-opener`;', 'opener.id = this.#root.getElementById(`${this.id}-opener`) ? `${this.id}-opener-${++count}` : `${this.id}-opener`;']]
const ALL = ['capture', 'focusSourceStill', 'name', 'taken', 'modified', 'typedButForm']

const serve = async (page, names) => {
  await page.unrouteAll()
  const body = names.flatMap((n) => patches[n]).reduce(change, built)
  await page.route('**/dist/components/menu.js', (route) => route.fulfill({ contentType: 'text/javascript', body }))
}
const script = (...also) => ['menu', ...also].map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
const wait = (page) => page.waitForTimeout(150)
const load = async (t, html, ...also) => {
  await t.blank(html + script(...also))
  await t.page.waitForFunction((names) => names.every((n) => customElements.get(`insufferable-${n}`)), ['menu', ...also])
  await wait(t.page)
}
const focused = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id || a.localName })
const isOpen = (page, sel) => page.$eval(sel, (e) => e.matches(':popover-open, [open]'))
const press = async (page, key) => { await page.keyboard.press(key); await wait(page) }
const click = async (page, sel) => { await page.click(sel); await wait(page) }

// ---- 1. Closing before the item acts ----
const items = `<table><tbody><tr id="row"><th>Bruno</th><td><button id="opener" commandfor="m" command="toggle-popover">Actions</button>
  <insufferable-menu id="m" popover>
    <button id="modal" commandfor="d" command="show-modal">show-modal</button><button id="onitem">listener on item, showModal</button>
    <button id="delegated">listener on document, showModal</button><button id="pop" commandfor="p" command="show-popover">popover</button>
    <button id="custom" commandfor="target" command="--copy">custom</button><button id="send" form="f">send</button>
    <button id="remove">remove row</button><button id="away">go elsewhere</button>
  </insufferable-menu></td></tr></tbody></table>
  <form id="f"></form><dialog id="d"><button>Keep</button></dialog><div id="p" popover>More</div><div id="target"></div><button id="elsewhere">Elsewhere</button>
  <script>
    window.got = null
    const note = (what) => got = { item: what, standing: document.activeElement.id || document.activeElement.localName }
    for (const b of document.querySelectorAll('#m > button')) b.addEventListener('click', () => {
      note(b.id)
      if (b.id === 'onitem') d.showModal()
      if (b.id === 'remove') row.remove()
      if (b.id === 'away') elsewhere.focus()
    })
    document.addEventListener('click', (e) => { if (e.target.id === 'delegated') d.showModal() })
    target.addEventListener('command', (e) => got.source = e.source.id)
    f.addEventListener('submit', (e) => { e.preventDefault(); got.source = e.submitter.id })
  </script>`
const acted = {
  modal: (page) => isOpen(page, '#d'), onitem: (page) => isOpen(page, '#d'), delegated: (page) => isOpen(page, '#d'),
  pop: (page) => isOpen(page, '#p'), custom: (page) => page.evaluate(() => got?.source === 'custom'), send: (page) => page.evaluate(() => got?.source === 'send'),
  remove: (page) => page.evaluate(() => !document.getElementById('row')), away: (page) => page.evaluate(() => got?.item === 'away'),
}
async function closing(t, variant, names, how) {
  const { page } = t
  await serve(page, names)
  const out = {}
  for (const id of Object.keys(acted)) {
    await load(t, items)
    await page.focus('#opener'); await press(page, 'ArrowDown')
    if (how === 'click') await click(page, `#${id}`); else { await page.focus(`#${id}`); await press(page, how) }
    const ran = await acted[id](page)
    const got = await page.evaluate(() => window.got)
    if (['modal', 'onitem', 'delegated'].includes(id)) await press(page, 'Escape')
    out[id] = [ran ? 'acts' : 'DOES NOT ACT', got?.item === id ? 'app knows' : 'app does not know', await focused(page), got?.standing, await isOpen(page, '#m').catch(() => false)]
  }
  return out
}

// ---- Practical-pig's shape: no button, the row is the source, the app listens on the menu itself ----
const pig = `<ul><li id="li" tabindex="0">plan.ifc</li></ul><insufferable-menu id="m" popover></insufferable-menu>
  <script>
    let FILE = null; window.heard = null
    window.openIt = () => { FILE = li; m.innerHTML = '<button id="reveal" data-fa="reveal"><span>Show in Finder</span></button>'; m.showPopover({ source: li }); m.querySelector('button').focus() }
    m.addEventListener('click', (e) => { const b = e.target.closest('button[data-fa]'); heard = b && FILE ? FILE.id + ':' + b.dataset.fa : 'lost' })
    m.addEventListener('toggle', (e) => { if (e.newState !== 'closed' || !FILE) return; const row = FILE; FILE = null; if (document.activeElement === document.body || m.contains(document.activeElement)) row.focus() })
  </script>`

// ---- 2. A clicked opener ----
const clicked = (tabindex) => `<button id="opener" commandfor="m" command="toggle-popover"${tabindex ? ' tabindex="0"' : ''}>Actions</button>
  <insufferable-menu id="m" popover><button id="modal" commandfor="d" command="show-modal">Delete</button><button>Copy</button></insufferable-menu><dialog id="d"><button>Keep</button></dialog>`
const ring = (page) => page.evaluate(() => document.activeElement !== document.body && document.activeElement.matches(':focus-visible'))
const sources = `<input id="field"><table><tbody><tr id="plain"><td>plain row</td></tr><tr id="stop" tabindex="-1"><td>focusable row</td></tr></tbody></table><button id="btn">Button</button>
  <div style="height:3000px"></div><button id="far">Far</button><insufferable-menu id="m" popover aria-label="Row"><button>Copy</button></insufferable-menu>`

// ---- 3. One menu, three openers ----
const opener = (n) => `<button id="nope${n}" data-n="${n}" commandfor="m" command="toggle-popover" aria-label="More for ${n}">More</button>`
const menu = '<insufferable-menu id="m" popover><button>Copy</button><button>Print</button></insufferable-menu>'
const withoutIds = (ns) => ns.map((n) => opener(n).replace(/id="nope\d" /, '')).join('<br><br><br><br><br><br>') + menu
const named = (page) => page.evaluate(() => { const by = m.getAttribute('aria-labelledby'); return by && document.getElementById(by).getAttribute('aria-label') })
const ids = (page) => page.$$eval('[data-n]', (all) => all.map((b) => b.id))
const cdp = async (page) => {
  const session = await page.context().newCDPSession(page)
  const { nodes } = await session.send('Accessibility.getFullAXTree')
  await session.detach()
  return nodes.filter((n) => !n.ignored).map((n) => ({ role: n.role?.value, name: n.name?.value, ...Object.fromEntries((n.properties ?? []).filter((p) => ['expanded', 'hasPopup'].includes(p.name)).map((p) => [p.name, p.value.value])) }))
}

// ---- 4. Keys ----
const grid = `<insufferable-table grid><table aria-label="Fruit"><tbody>${['a', 'b', 'c'].map((n) => `<tr><th scope="row">${n}</th><td><button id="o-${n}" commandfor="m-${n}" command="toggle-popover">More</button><insufferable-menu id="m-${n}" popover><button>Copy</button></insufferable-menu></td></tr>`).join('')}</tbody></table></insufferable-table>`
const bar = `<insufferable-toolbar aria-label="Edit" aria-orientation="vertical"><button id="first">Bold</button><button id="o-b" commandfor="m-b" command="toggle-popover">More</button><button id="next">Redo</button></insufferable-toolbar><insufferable-menu id="m-b" popover><button>Copy</button></insufferable-menu>`
const three = `<button id="opener" commandfor="m" command="toggle-popover">Actions</button><insufferable-menu id="m" popover><button id="i1">One</button><button id="i2">Two</button><button id="i3">Three</button></insufferable-menu>
  <script>window.cancelled = null; addEventListener('keydown', (e) => { if (e.key.startsWith('Arrow') || e.key === 'Home' || e.key === 'End') cancelled = e.defaultPrevented })</script>`

// ---- 5. In a form ----
const forms = `<form id="f"><button id="o" type="button" commandfor="m" command="toggle-popover">Actions</button>
  <insufferable-menu id="m" popover><button id="bare">bare</button><button id="commanded" commandfor="target" command="--copy">commanded</button><button id="submit" type="submit">typed submit</button></insufferable-menu></form>
  <button id="o2" commandfor="m2" command="toggle-popover">Outside</button><insufferable-menu id="m2" popover><button id="byform" form="f" name="do" value="x">form=</button></insufferable-menu>
  <dialog id="d"><form method="dialog"><button id="o3" type="button" commandfor="m3" command="toggle-popover">In a dialog</button><insufferable-menu id="m3" popover><button id="answer" value="yes">answer</button></insufferable-menu></form></dialog>
  <div id="target"></div>
  <script>
    window.got = []
    f.addEventListener('submit', (e) => { e.preventDefault(); got.push('sent by ' + e.submitter.id) })
    target.addEventListener('command', (e) => got.push('command from ' + e.source.id))
    d.addEventListener('close', () => got.push('dialog closed with ' + d.returnValue))
  </script>`

await probe('menu', async (t) => {
  const { page, see, expect, engine } = t
  const webkit = engine === 'webkit'

  console.log('\n  == 1. closing before the item acts')
  for (const [variant, names] of [['shipped', []], ['B sync', ['sync']], ['A capture', ['capture']], ['all', ALL]]) {
    for (const how of ['Enter', 'Space', 'click']) {
      const got = await closing(t, variant, names, how)
      const closes = variant === 'A capture' || variant === 'all'
      // Shipped, the second popover opens inside the menu and goes with it. Patched, every item acts and the app knows which.
      expect(`${variant}, ${how}: items that do not act, or are not known`, Object.entries(got).filter(([, v]) => v[0] !== 'acts' || v[1] !== 'app knows').map(([k]) => k), variant === 'shipped' ? ['pop'] : [])
      expect(`${variant}, ${how}: menu left open`, Object.keys(got).filter((k) => got[k][4]), [])
      expect(`${variant}, ${how}: focus after the dialog and Escape (show-modal, on item, delegated)`, ['modal', 'onitem', 'delegated'].map((k) => got[k][2]),
        variant === 'shipped' ? ['body', 'body', 'body'] : variant === 'B sync' ? ['opener', 'body', 'opener'] : ['opener', 'opener', 'opener'])
      expect(`${variant}, ${how}: another popover stays open`, await (async () => { await load(t, items); await page.focus('#opener'); await press(page, 'ArrowDown'); if (how === 'click') await click(page, '#pop'); else { await page.focus('#pop'); await press(page, how) } return isOpen(page, '#p') })(), variant !== 'shipped')
      expect(`${variant}, ${how}: where the app's listener finds the focus (remove)`, got.remove[3], closes ? 'opener' : 'remove')
      expect(`${variant}, ${how}: the item that goes elsewhere`, got.away[2], 'elsewhere')
      see(`${variant}, ${how}: focus, custom / send / pop / remove`, [got.custom[2], got.send[2], got.pop[2], got.remove[2]])
    }
  }

  console.log('\n  == practical-pig\'s shape')
  for (const [variant, names] of [['shipped', []], ['B sync', ['sync']], ['A capture', ['capture']], ['all', ALL]]) {
    await serve(page, names)
    for (const how of ['Enter', 'click']) {
      await load(t, pig); await page.focus('#li'); await page.evaluate(() => openIt()); await wait(page)
      if (how === 'click') await click(page, '#reveal'); else await press(page, 'Enter')
      expect(`${variant}, ${how}: the app hears its item`, await page.evaluate(() => window.heard), 'li:reveal')
      expect(`${variant}, ${how}: focus`, await focused(page), 'li')
    }
    await load(t, pig); await page.focus('#li'); await page.evaluate(() => openIt()); await wait(page)
    see(`${variant}: the row's menu is named`, (await t.ax('#m')).split('\n')[0])
    // The app names the menu itself, as it must when no button opens it.
    await load(t, pig.replace('<insufferable-menu id="m" popover>', '<insufferable-menu id="m" popover aria-label="File actions">')); await page.evaluate(() => openIt()); await wait(page)
    expect(`${variant}: the app's aria-label still names the menu`, (await t.ax('#m')).includes('File actions'), variant !== 'all')
  }

  console.log('\n  == 2. a clicked opener')
  for (const [close, base] of [['shipped closing', []], ['A', ['capture']]]) {
    for (const [cure, names, tabindex] of [['nothing', [], false], ['tabindex=0', [], true], ['focus the source', ['focusSource'], false]]) {
      await serve(page, [...base, ...names])
      await load(t, clicked(tabindex)); await click(page, '#opener')
      const itemRing = await ring(page)
      await press(page, 'Escape')
      const esc = [await focused(page), await ring(page)]
      expect(`${close}, ${cure}: click, Escape`, esc[0], webkit && cure === 'nothing' ? 'body' : 'opener')
      expect(`${close}, ${cure}: no ring on the first item after a click`, itemRing, false)
      see(`${close}, ${cure}: ring on the opener after Escape`, esc[1])
      await load(t, clicked(tabindex)); await click(page, '#opener'); await click(page, '#modal'); await press(page, 'Escape')
      expect(`${close}, ${cure}: click, dialog, Escape`, await focused(page), close === 'A' && !(webkit && cure === 'nothing') ? 'opener' : 'body')
      see(`${close}, ${cure}: ring after the dialog`, await ring(page))
    }
  }
  for (const [variant, names] of [['shipped', []], ['focus the source', ['focusSource']], ['focus the source, no scroll', ['focusSourceStill']]]) {
    await serve(page, names)
    for (const source of ['plain', 'stop', 'btn', 'none', 'far']) {
      await load(t, sources); await page.focus('#field')
      await page.evaluate((s) => m.showPopover(s === 'none' ? undefined : { source: document.getElementById(s) }), source); await wait(page)
      const scrolled = await page.evaluate(() => scrollY > 0)
      await press(page, 'Escape')
      const after = variant === 'shipped' ? 'field' : { plain: 'field', stop: 'stop', btn: 'btn', none: 'field', far: 'far' }[source]
      expect(`${variant}, from the field, source ${source}: focus after Escape`, await focused(page), after)
      const moved = scrolled || await page.evaluate(() => scrollY > 0)
      // WebKit scrolls to a source off the screen even as shipped.
      if (source === 'far') expect(`${variant}, source far: the page scrolled`, moved, variant === 'focus the source' || webkit)
      else expect(`${variant}, source ${source}: the page scrolled`, moved, false)
    }
  }

  console.log('\n  == 3. the name')
  for (const [variant, names] of [['shipped', []], ['name naive', ['nameNaive']], ['name', ['name']], ['all', ALL]]) {
    await serve(page, names)
    const follows = variant === 'name' || variant === 'all'
    for (const how of ['click', 'Enter', 'ArrowDown']) {
      await load(t, withoutIds([1, 2, 3]))
      const two = '[data-n="2"]'
      if (how === 'click') await click(page, two); else { await page.focus(two); await press(page, how) }
      expect(`${variant}, ${how}: named`, await named(page), follows ? 'More for 2' : 'More for 1')
      see(`${variant}, ${how}: ids on the openers`, await ids(page))
      if (engine === 'chromium') expect(`${variant}, ${how}: expanded in Chromium's tree`, (await cdp(page)).filter((n) => n.role === 'button' && n.expanded).map((n) => n.name), ['More for 1', 'More for 2', 'More for 3'])
      await press(page, 'Escape')
      expect(`${variant}, ${how}: focus after Escape`, await page.evaluate(() => document.activeElement.getAttribute('aria-label') ?? document.activeElement.localName), webkit && how === 'click' && variant !== 'all' ? 'body' : 'More for 2')
    }
    await load(t, withoutIds([1, 2, 3])); await click(page, '[data-n="2"]'); await click(page, '[data-n="3"]')
    // Chromium and Firefox focus the pressed button, which closes the menu, and the press opens it again. WebKit only closes it.
    expect(`${variant}: third opener pressed while open: menu open`, await isOpen(page, '#m'), !webkit)
    if (!webkit) expect(`${variant}: third opener pressed while open: named`, await named(page), follows ? 'More for 3' : 'More for 1')
    await load(t, withoutIds([1])); await click(page, '[data-n="1"]')
    expect(`${variant}, control, one opener: name and id`, [await named(page), await ids(page)], ['More for 1', ['m-opener']])
  }

  if (engine === 'chromium') {
    console.log('\n  == aria-haspopup')
    await serve(page, [])
    for (const [value, attr] of [['none', ''], ['menu', ' aria-haspopup="menu"']]) {
      await load(t, `<button commandfor="m" command="toggle-popover"${attr}>Actions</button>${menu}`)
      const node = (await cdp(page)).find((n) => n.name === 'Actions' && /button/i.test(n.role))
      see(`aria-haspopup ${value}`, node)
      expect(`aria-haspopup ${value}: hasPopup in Chromium's tree`, node.hasPopup ?? null, value === 'none' ? null : 'menu')
    }
  }

  console.log('\n  == 4. a key already taken')
  for (const [variant, names] of [['shipped', []], ['taken', ['taken']], ['all', ALL]]) {
    await serve(page, names)
    for (const [where, html, also, id] of [['grid, middle row', grid, 'table', 'b'], ['grid, last row', grid, 'table', 'c'], ['vertical toolbar', bar, 'toolbar', 'b']]) {
      await load(t, html, also); await page.focus(`#o-${id}`); await press(page, 'ArrowDown')
      const down = await isOpen(page, `#m-${id}`)
      // The grid's last row has nowhere to go; the table may or may not claim the key.
      if (where === 'grid, last row') see(`${variant}, ${where}: Down opens, focus`, [down, await focused(page)])
      else expect(`${variant}, ${where}: Down opens the menu`, down, variant === 'shipped')
      if (down) await press(page, 'Escape')
      see(`${variant}, ${where}: focus after`, await focused(page))
      await page.focus(`#o-${id}`); await press(page, 'Enter')
      expect(`${variant}, ${where}: Enter opens`, await isOpen(page, `#m-${id}`), true)
    }
  }
  console.log('\n  == 4. modified keys')
  for (const [variant, names] of [['shipped', []], ['modified', ['modified']], ['all', ALL]]) {
    await serve(page, names)
    const taken = { opener: [], menu: [] }
    for (const mod of ['Alt', 'Control', 'Meta']) for (const key of ['ArrowUp', 'ArrowDown', 'Home', 'End']) {
      await load(t, three); await page.focus('#opener'); await press(page, `${mod}+${key}`)
      if (await page.evaluate(() => window.cancelled)) taken.opener.push(`${mod}+${key}`)
      await load(t, three); await page.focus('#opener'); await press(page, 'Enter'); await page.focus('#i2'); await page.evaluate(() => window.cancelled = null); await press(page, `${mod}+${key}`)
      if (await page.evaluate(() => window.cancelled)) taken.menu.push(`${mod}+${key}`)
    }
    see(`${variant}: cancelled`, taken)
    expect(`${variant}: how many cancelled, on the button and inside`, [taken.opener.length, taken.menu.length], variant === 'shipped' ? [6, 12] : [0, 0])
  }

  console.log('\n  == 5. in a form')
  for (const [variant, names] of [['shipped', []], ['typed', ['typed']], ['typed but form=', ['typedButForm']], ['all', ALL]]) {
    await serve(page, names)
    const out = {}
    for (const [id, o] of [['bare', 'o'], ['commanded', 'o'], ['submit', 'o'], ['byform', 'o2'], ['answer', 'o3']]) {
      await load(t, forms)
      if (id === 'answer') await page.evaluate(() => d.showModal())
      await click(page, `#${o}`); await click(page, `#${id}`)
      out[id] = await page.evaluate(() => window.got.join(', ') || 'nothing')
    }
    see(`${variant}`, out)
    const all = variant === 'typed'
    expect(`${variant}: bare`, out.bare, variant === 'shipped' ? 'sent by bare' : 'nothing')
    expect(`${variant}: commanded`, out.commanded, variant === 'shipped' ? 'nothing' : 'command from commanded')
    expect(`${variant}: typed submit`, out.submit, 'sent by submit')
    expect(`${variant}: form=`, out.byform, all ? 'nothing' : 'sent by byform')
    expect(`${variant}: value in form method=dialog`, out.answer, variant === 'shipped' ? 'dialog closed with yes' : 'nothing')
  }
})
