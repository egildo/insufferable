// The failing cases of elements/overlays.md for toolbar, menu and popover, then attempts to break the proposed change.
//   node tried-overlays-1.mjs
// A line with two stated answers is a check; a line that only reports ("see") is a finding to read.
import { probe } from './browser.mjs'
import { cases, copy, focused, press, serve, script, wait } from './tried-overlays-1-lib.mjs'

const after = copy()
console.log(`after: ${after}`)
const open = (page, sel) => page.evaluate((s) => document.querySelector(s).matches(':popover-open'), sel)
const stops = (page) => page.$$eval('insufferable-toolbar > button', (all) => all.filter((b) => b.tabIndex === 0).map((b) => b.id).join() || 'none')

await probe('toolbar', async (t) => {
  const it = cases(t, after)
  const bar = (a = '', b = '', c = '') => `<insufferable-toolbar aria-label="Edit"><button id="a" ${a}>Undo</button><button id="b" ${b}>Redo</button><button id="c" ${c}>Bold</button></insufferable-toolbar><input id="after">`
  const off = 'aria-disabled="true"'
  await it('row 1, Undo spent under the focus: stop, then Right, then Left', { html: bar(), names: ['toolbar'], was: ['b', 'b', 'c'], is: ['a', 'b', 'c'], run: async (page) => { await page.focus('#a'); await page.evaluate(() => a.setAttribute('aria-disabled', 'true')); await wait(page); const s = await stops(page); await press(page, 'ArrowRight'); const r = await focused(page); await press(page, 'ArrowLeft'); return [s, r, await focused(page)] } })
  await it('row 2, all aria-disabled: Tab from before lands on', { html: `<input id="first">${bar(off, off, off)}`, names: ['toolbar'], was: 'after', is: 'a', run: async (page) => { await page.focus('#first'); await press(page, 'Tab'); return focused(page) } })
  await it('row 3, first hidden: Tab lands on', { html: `<input id="first">${bar('hidden')}`, names: ['toolbar'], was: 'after', is: 'b', run: async (page) => { await page.focus('#first'); await press(page, 'Tab'); return focused(page) } })
  await it('row 4, toggle in a form: pressed', { html: `<form>${bar('', '', 'aria-pressed="false"')}</form>`, names: ['toolbar'], was: 'false', is: 'true', run: async (page) => { await page.click('#c'); await wait(page); return page.evaluate(() => c.ariaPressed) } })
  await it('row 5, Escape in a pane of a narrow shell: focus, closed, errors', { html: `<insufferable-shell><insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Panes"><button id="d" type="button" aria-expanded="false" aria-controls="p">Files</button></insufferable-toolbar><aside id="p" class="pane" aria-label="Files"><input id="note"></aside><main class="pane">Text</main></insufferable-shell>`, names: ['toolbar', 'splitter', 'shell'], size: [900, 700], was: ['d', false, true], is: ['d', false, false], run: async (page, errors) => { await page.waitForFunction(() => p.hasAttribute('popover')); await wait(page, 300); await page.focus('#d'); await press(page, 'Enter'); await page.focus('#note'); errors.length = 0; await press(page, 'Escape'); return [await focused(page), await open(page, '#p'), errors.length > 0] } })
  await it('row 6, Alt+Right on a button: cancelled', { html: bar(), names: ['toolbar'], was: true, is: false, run: (page) => page.evaluate(() => !a.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', altKey: true, bubbles: true, cancelable: true }))) })
  await it('control, a disabled button gives up the stop', { html: bar(), names: ['toolbar'], was: 'b', is: 'b', run: async (page) => { await page.focus('#a'); await page.evaluate(() => { a.disabled = true }); await wait(page); return stops(page) } })
  await it('control, a typed submit still sends; plain Right still moves', { html: `<form id="f">${bar('', '', 'type="submit" aria-pressed="false"')}</form><script>window.sent=0;f.onsubmit=(e)=>{e.preventDefault();sent++}</script>`, names: ['toolbar'], was: [1, 'b'], is: [1, 'b'], run: async (page) => { await page.click('#c'); await wait(page); await page.focus('#a'); await press(page, 'ArrowRight'); return [await page.evaluate(() => sent), await focused(page)] } })
  // ---- attempts to break ----
  await it('break: a button with its own command (show-modal) in a form, no type: dialog opens', { html: `<form>${bar('commandfor="dl" command="show-modal"')}</form><dialog id="dl">x</dialog>`, names: ['toolbar'], run: async (page) => { await page.click('#a'); await wait(page); return page.evaluate(() => dl.open) } })
  await it('break: app hides what a button shows, inside the toolbar, while expanded: stays hidden', { html: `<insufferable-toolbar aria-label="x"><button id="a" aria-expanded="true" aria-controls="z">Find</button><span id="z">Found</span></insufferable-toolbar>`, names: ['toolbar'], run: async (page) => { await page.evaluate(() => { z.hidden = true }); await wait(page); return page.evaluate(() => z.hidden) } })
  await it('break: focused button gets hidden: focus, stop', { html: bar(), names: ['toolbar'], run: async (page) => { await page.focus('#a'); await page.evaluate(() => { a.hidden = true }); await wait(page, 300); return [await focused(page), await stops(page)] } })
})

const opener = '<button type="button" id="o" commandfor="m" command="toggle-popover">More</button>'
await probe('menu', async (t) => {
  const it = cases(t, after)
  const { engine } = t
  const acts = `${opener}<insufferable-menu id="m" popover><button type="button" id="ask">Delete</button><button type="button" id="cmd" commandfor="d" command="show-modal">Ask</button></insufferable-menu><dialog id="d"><button type="button">Keep</button></dialog><script>ask.onclick=()=>d.showModal()</script>`
  for (const [item, how] of [['#ask', 'Enter'], ['#cmd', 'click']]) await it(`row 1, ${item} by ${how} opens a dialog, Escape: focus`, { html: acts, names: ['menu'], was: 'body', is: 'o', run: async (page) => { await page.focus('#o'); await press(page, 'ArrowDown'); if (how === 'click') await page.click(item); else { await page.focus(item); await press(page, 'Enter') } await wait(page); await press(page, 'Escape'); return focused(page) } })
  await it('row 2, button clicked, Escape: focus', { html: acts, names: ['menu'], was: engine === 'webkit' ? 'body' : 'o', is: 'o', run: async (page) => { await page.click('#o'); await wait(page); await press(page, 'Escape'); return focused(page) } })
  const three = ['Ada', 'Bruno', 'Cleo'].map((n) => `<button type="button" id="o${n}" commandfor="m" command="toggle-popover">${n}</button>`).join('') + '<insufferable-menu id="m" popover><button type="button">Send</button></insufferable-menu>'
  await it('row 3, the second of three opens: named by', { html: three, names: ['menu'], was: 'oAda', is: 'oBruno', run: async (page) => { await page.focus('#oBruno'); await press(page, 'Enter'); return page.evaluate(() => m.getAttribute('aria-labelledby')) } })
  const spent = `${opener}<insufferable-menu id="m" popover><button type="button" id="one">Cut</button><button type="button" id="no" disabled>Paste</button><hr id="line"><button type="button" id="two">All</button></insufferable-menu>`
  for (const at of ['#no', '#line', 'gap']) await it(`row 4, a press on ${at}, then Down: open, focus`, { html: spent, names: ['menu'], was: [true, 'body'], is: [true, 'two'], run: async (page) => { await page.focus('#o'); await press(page, 'ArrowDown'); const b = await page.locator(at === 'gap' ? '#line' : at).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2 + (at === 'gap' ? 3 : 0)); await wait(page); await press(page, 'ArrowDown'); return [await open(page, '#m'), await focused(page)] } })
  const vert = `<insufferable-toolbar aria-orientation="vertical" aria-label="x">${opener}<button type="button" id="next">Next</button></insufferable-toolbar><insufferable-menu id="m" popover><button type="button">Cut</button></insufferable-menu>`
  await it('row 5, Down on its button in a vertical toolbar: menu open', { html: vert, names: ['toolbar', 'menu'], was: true, is: false, run: async (page) => { await page.focus('#o'); await press(page, 'ArrowDown'); return open(page, '#m') } })
  await it('neighbour toolbar, horizontal: Down on the menu button opens it, Escape returns, Right moves on', { html: vert.replace('aria-orientation="vertical"', ''), names: ['toolbar', 'menu'], was: [true, 'o', 'next'], is: [true, 'o', 'next'], run: async (page) => { await page.focus('#o'); await press(page, 'ArrowDown'); const is = await open(page, '#m'); await press(page, 'Escape'); const f = await focused(page); await press(page, 'ArrowRight'); return [is, f, await focused(page)] } })
  // controls
  await it('control: custom command goes out, menu closed', { html: `${opener}<insufferable-menu id="m" popover><button type="button" id="own" commandfor="box" command="--copy">Copy</button></insufferable-menu><div id="box"></div><script>window.heard=[];box.addEventListener('command',(e)=>heard.push(e.command))</script>`, names: ['menu'], was: [['--copy'], false], is: [['--copy'], false], run: async (page) => { await page.click('#o'); await wait(page); await page.click('#own'); await wait(page); return [await page.evaluate(() => heard), await open(page, '#m')] } })
  await it('control: an item that submits its form still submits', { html: `<form id="f">${opener}<insufferable-menu id="m" popover><button id="s">Save</button></insufferable-menu></form><script>window.sent=0;f.onsubmit=(e)=>{e.preventDefault();sent++}</script>`, names: ['menu'], was: 1, is: 1, run: async (page) => { await page.click('#o'); await wait(page); await page.click('#s'); await wait(page); return page.evaluate(() => sent) } })
  // ---- attempts to break ----
  const refuse = `<input id="field">${opener}<insufferable-menu id="m" popover><button type="button">Cut</button></insufferable-menu>`
  await it('break: app refuses the opening with a listener added AFTER the element is defined: focus, open', { html: refuse, names: ['menu'], was: ['field', false], is: ['o', false], run: async (page) => { await page.evaluate(() => m.addEventListener('beforetoggle', (e) => e.preventDefault())); await page.focus('#field'); await page.evaluate(() => m.showPopover({ source: o })); await wait(page); return [await focused(page), await open(page, '#m')] } })
  await it('break: app opens it from a text field with showPopover({source: button}), then Escape: focus', { html: refuse, names: ['menu'], run: async (page) => { await page.focus('#field'); await page.evaluate(() => m.showPopover({ source: o })); await wait(page); await press(page, 'Escape'); return focused(page) } })
  const pop = `${opener}<insufferable-menu id="m" popover><button type="button" id="ren" commandfor="q" command="toggle-popover">Rename</button></insufferable-menu><div id="q" popover><input id="name"></div>`
  await it('break: an item opens a popover (by command): popover open, its box x,y, the button box x,y', { html: `<div style="margin:200px 0 0 300px">${pop}</div>`, names: ['menu'], run: async (page) => { await page.click('#o'); await wait(page); await page.click('#ren'); await wait(page, 300); return page.evaluate(() => [q.matches(':popover-open'), [q.getBoundingClientRect().x, q.getBoundingClientRect().y].map(Math.round), [o.getBoundingClientRect().x, o.getBoundingClientRect().y].map(Math.round)]) } })
  await it('break: a text field inside the menu, clicked: focus', { html: `${opener}<insufferable-menu id="m" popover><button type="button">Cut</button><input id="q"></insufferable-menu>`, names: ['menu'], run: async (page) => { await page.click('#o'); await wait(page); await page.click('#q'); await wait(page); return focused(page) } })
  await it('break: item listener asks whether the menu is open', { html: `${opener}<insufferable-menu id="m" popover><button type="button" id="i">Cut</button></insufferable-menu><script>i.onclick=()=>window.was=m.matches(':popover-open')</script>`, names: ['menu'], was: true, is: false, run: async (page) => { await page.click('#o'); await wait(page); await page.click('#i'); await wait(page); return page.evaluate(() => was) } })
})

// ---- the small window: twelve places, menu and popover ----
const tops = ['0px', 'calc(50dvh - 1.5rem)', 'calc(100dvh - 11rem)', 'calc(100dvh - 3rem)']
const twelve = (what, last) => async (page) => {
  const out = []
  for (const top of tops) for (const line of ['start', 'center', 'end']) out.push(await page.evaluate(async ([top, line, what, last]) => {
    stage.style.cssText = `position:absolute;inset-inline:8px;top:${top};display:flex;justify-content:${line}`
    const o = stage.querySelector('button'), p = document.querySelector(what)
    const frame = () => new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d)))
    const seen = new Promise((d) => p.addEventListener('toggle', d, { once: true }))
    o.click(); await seen; await frame()
    const end = p.querySelector(last); end.focus(); await frame()
    const content = p.scrollHeight
    const r = p.getBoundingClientRect(), b = end.getBoundingClientRect(), a = o.getBoundingClientRect()
    const hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)
    p.hidePopover(); await frame()
    return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), content,
      whole: r.left >= -0.5 && r.top >= -0.5 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5,
      pressed: !!hit && end.contains(hit) && b.bottom <= innerHeight + 0.5 && b.right <= innerWidth + 0.5,
      covers: r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top }
  }, [top, line, what, last]))
  return out
}
const sum = (all) => ({ whole: all.filter((m) => m.whole).length, pressed: all.filter((m) => m.pressed).length, covers: all.filter((m) => m.covers).length, narrowest: Math.min(...all.map((m) => m.w)), tallestContent: Math.max(...all.map((m) => m.content)) })
const words = 'A batch is what goes into the pan at one time, and it is never more than four kilos of fruit.'
const stage = (kind, inner) => `<div id="stage"><button type="button" commandfor="p" command="toggle-popover">Do</button></div>` + (kind === 'menu' ? `<insufferable-menu id="p" popover>${inner}</insufferable-menu>` : `<div id="p" popover role="group" aria-label="x">${inner}</div>`)
const items = Array.from({ length: 9 }, (_, i) => `<button type="button">Send reminder number ${i} (no address)</button>`).join('')
const long = '<button type="button">By the date they were last cooked, newest first of all <kbd>P</kbd></button><button type="button">Copy the link <kbd>⌘L</kbd></button>'
await probe('small window', async (t) => {
  const it = cases(t, after)
  for (const [name, kind, inner, last] of [['nine items', 'menu', items, 'button:last-of-type'], ['long item', 'menu', long, 'button:first-of-type'], ['popover, three paragraphs', 'div', `<p>${words}</p>`.repeat(3) + '<button type="button">Send</button>', 'button:last-child']]) {
    for (const size of [[320, 256], [390, 700]]) await it(`${name} at ${size.join(' by ')}`, { html: stage(kind, inner), names: kind === 'menu' ? ['menu'] : [], size, run: async (page) => sum(await twelve('#p', last)(page)) })
  }
  // 1280 by 800: nothing moves
  for (const [name, kind, inner] of [['nine items', 'menu', items], ['long item', 'menu', long], ['popover', 'div', `<p>${words}</p><button type="button">Send</button>`], ['popover short form', 'div', '<h3>Share</h3><label>Send to <input></label><button type="button">Send</button>']]) {
    const got = []
    await it(`${name} at 1280 by 800, boxes`, { html: stage(kind, inner), names: kind === 'menu' ? ['menu'] : [], size: [1280, 800], run: async (page) => { got.push((await twelve('#p', 'button:last-of-type')(page)).flatMap((m) => [m.x, m.y, m.w, m.h])); return got.length } })
    t.see(`${name} at 1280 by 800, most any edge moves (px)`, Math.max(...got[0].map((n, i) => Math.abs(n - got[1][i]))))
  }
  // ---- neighbour of the popover: a shell pane made a popover by the shell (an aside, so the rule must not reach it) ----
  await it('shell pane as popover, open at 600 by 500: box', { html: `<insufferable-shell><insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Panes"><button id="d" type="button" aria-expanded="false" aria-controls="p">Files</button></insufferable-toolbar><aside id="p" class="pane" aria-label="Files"><input id="note"></aside><main class="pane">Text</main></insufferable-shell>`, names: ['toolbar', 'splitter', 'shell'], size: [600, 500], was: [0, 438, 521, 62], is: [0, 438, 521, 62], run: async (page) => { await page.waitForFunction(() => p.hasAttribute('popover')); await page.click('#d'); await wait(page, 500); return page.evaluate(() => { const r = p.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round) }) } })
})
