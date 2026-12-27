// Stop and ask: where the focus is before, during and after a dialog; what closes on Escape; what three steps keep.
// ONLY=1,2,3,4,5,6 picks cases; CSS=0 runs without the kit's stylesheet.
import { createServer } from 'node:http'
import { probe } from './browser.mjs'

const only = (process.env.ONLY ?? '1,2,3,4,5,6').split(',')
const css = process.env.CSS !== '0'
const names = ['Quince paste', 'Plum jam', 'Fig loaf', 'Pear butter']

const list = (extra = '') => `<main><ul id="list">${names.map((n, i) => `<li id="r${i}">${n} <button id="del${i}" commandfor="ask" command="show-modal">Delete ${n}</button></li>`).join('')}</ul><a href="#after" id="after">After the list</a>
<dialog id="ask" class="small" role="alertdialog" aria-labelledby="t" aria-describedby="d" ${extra}><header><h2 id="t">Delete Plum jam?</h2></header><p id="d">It cannot be brought back.</p>
<form method="dialog"><footer><button id="cancel" value="cancel" class="plain">Cancel</button> <button id="yes" value="delete" class="solid">Delete</button></footer></form></dialog></main>`

// What holds the focus, said shortly.
const where = (page) => page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return 'body'; return e.id ? `#${e.id}` : `${e.localName} "${e.textContent.trim().slice(0, 20)}"` })
const state = (page) => page.evaluate(() => [...document.querySelectorAll('dialog, [popover]')].filter((e) => e.matches('[open], :popover-open')).map((e) => e.id).join(' ') || 'none')
const tick = (page) => page.waitForTimeout(150)
const press = async (page, key) => { await page.keyboard.press(page.context().browser().browserType().name() === 'webkit' ? key.replace('Tab', 'Alt+Tab') : key); await tick(page) }
// Keyboard only: focus the trigger, then a real Enter.
const open = async (page, id) => { await page.focus(`#${id}`); await press(page, 'Enter') }

await probe(`stop and ask, css ${css}`, async ({ page, blank, see, ax, engine }) => {
  const fresh = async (html) => { await blank(html, { css }); await tick(page) }

  if (only.includes('1')) {
    see('--- 1', 'confirmation')
    await fresh(list())
    await open(page, 'del1'); see('initial focus, nothing said', await where(page))
    see('tree', await ax('#ask'))
    await press(page, 'Enter'); see('second Enter: open, returnValue, focus', [await state(page), await page.$eval('#ask', (d) => d.returnValue), await where(page)])
    await fresh(list())
    await page.focus('#del1'); await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); await tick(page)
    see('Enter held (one repeat) on the trigger: open, returnValue', [await state(page), await page.$eval('#ask', (d) => d.returnValue)])
    await fresh(list())
    await open(page, 'del1'); await press(page, 'Escape'); see('trigger in place, Escape', [await state(page), await where(page)])
    await open(page, 'del1'); await press(page, 'Enter'); see('trigger in place, Cancel by Enter', await where(page))
    await page.click('#del1'); await tick(page); see('opened by pointer, focus', await where(page)); await press(page, 'Escape'); see('opened by pointer, Escape', await where(page))
    await fresh(list().replace('id="yes"', 'id="yes" autofocus'))
    await open(page, 'del1'); see('autofocus on Delete', await where(page))
  }

  if (only.includes('2')) {
    see('--- 2', 'the lost trigger')
    const gone = {
      'row removed on close': `ask.addEventListener('close', () => { if (ask.returnValue === 'delete') r1.remove() })`,
      'row removed on close, a frame later': `ask.addEventListener('close', () => setTimeout(() => r1.remove(), 50))`,
      'row removed before close': `yes.onclick = (e) => { e.preventDefault(); r1.remove(); ask.close('delete') }`,
      'list replaced by new nodes on close': `ask.addEventListener('close', () => { list.innerHTML = list.innerHTML })`,
      'trigger kept (the other way)': ``,
    }
    for (const [name, code] of Object.entries(gone)) {
      await fresh(`${list()}<script>const ask = document.getElementById('ask'), yes = document.getElementById('yes'), r1 = document.getElementById('r1'), list = document.getElementById('list'); ${code}</script>`)
      await open(page, 'del1'); await press(page, 'Tab'); await page.focus('#yes'); await press(page, 'Enter')
      const at = await where(page); await press(page, 'Tab'); const tab = await where(page); await press(page, 'Shift+Tab'); see(name, { after: at, tab, shiftTabAfterThat: await where(page) })
    }
    // popover: the row's button opens it, its action removes the row
    await fresh(`<ul><li>a <button id="b0">a</button></li><li id="r1">b <button id="b1" popovertarget="pop">More b</button></li><li>c <button id="b2">c</button></li></ul><div id="pop" popover><button id="rm">Remove b</button></div><script>document.getElementById('rm').onclick = () => { document.getElementById('r1').remove(); document.getElementById('pop').hidePopover() }</script>`)
    await open(page, 'b1'); await press(page, 'Tab'); see('popover: focus inside', await where(page)); await press(page, 'Enter'); see('popover: trigger gone', await where(page)); await press(page, 'Tab'); see('popover: then Tab', await where(page))
    await fresh(`<button id="b1" popovertarget="pop">More b</button> <button id="b2">c</button><div id="pop" popover><button id="rm" popovertarget="pop" popovertargetaction="hide">Done</button></div>`)
    await open(page, 'b1'); await press(page, 'Tab'); await press(page, 'Enter'); see('popover: trigger kept', await where(page))
    // menu item opens the dialog
    for (const remove of [true, false]) {
      await fresh(`<ul><li>a <button id="b0">a</button></li><li id="r1">b <button id="b1" commandfor="m" command="toggle-popover">Actions for b</button></li><li>c <button id="b2">c</button></li></ul>
<insufferable-menu id="m" popover><button id="item" commandfor="ask" command="show-modal">Delete…</button></insufferable-menu>
<dialog id="ask" role="alertdialog" aria-label="Delete b?"><form method="dialog"><button value="cancel">Cancel</button><button id="yes" value="delete">Delete</button></form></dialog>
<script type="module" src="/dist/components/menu.js"></script><script>ask.addEventListener('close', () => { if (${remove} && ask.returnValue === 'delete') r1.remove() })</script>`)
      await page.waitForFunction(() => customElements.get('insufferable-menu'))
      await open(page, 'b1'); const inMenu = await where(page); await press(page, 'Enter'); const inDialog = await where(page); const openNow = await state(page); await page.focus('#yes'); await press(page, 'Enter')
      const after = await where(page); await press(page, 'Tab'); see(`menu item to dialog, trigger ${remove ? 'gone' : 'kept'}`, { inMenu, openNow, inDialog, after, tab: await where(page) })
    }
  }

  if (only.includes('3')) {
    see('--- 3', 'layers')
    const layers = (nested) => `<button id="t0" commandfor="a" command="show-modal">open A</button>
<dialog id="a" aria-label="A"><button id="pb" popovertarget="p">popover</button><button id="mb" commandfor="m" command="toggle-popover">menu</button><button id="bb" commandfor="b" command="show-modal">open B</button>
<div id="p" popover><button id="pin">in popover</button></div><insufferable-menu id="m" popover><button id="mi">item</button></insufferable-menu>
${nested ? '<dialog id="b" aria-label="B"><button id="bin">in B</button></dialog>' : ''}</dialog>${nested ? '' : '<dialog id="b" aria-label="B"><button id="bin">in B</button></dialog>'}
<script type="module" src="/dist/components/menu.js"></script>`
    const start = async (nested) => { await fresh(layers(nested)); await page.waitForFunction(() => customElements.get('insufferable-menu')); await open(page, 't0') }
    const escapes = async (name) => { const said = []; for (let i = 0; i < 4 && (await state(page)) !== 'none'; i++) { await press(page, 'Escape'); said.push(`${await state(page)} @ ${await where(page)}`) } see(name, said) }
    await start(false); await open(page, 'pb'); await escapes('A + popover')
    await start(false); await open(page, 'mb'); await escapes('A + menu')
    await start(false); await open(page, 'bb'); see('A + B open', [await state(page), await where(page)]); await escapes('A + B')
    await start(true); await open(page, 'bb'); await escapes('A + B nested')
    // second dialog opened by the app's script, no key press in between: close watchers may be grouped
    await start(false); await page.evaluate(() => b.showModal()); await tick(page); await escapes('A + B opened by script, no activation')
    // A, popover, then B from a script, so both are still open
    await start(false); await open(page, 'pb'); await page.evaluate(() => b.showModal()); await tick(page); see('A, popover, B by script: open', await state(page)); await escapes('then Escape')
    for (const nested of [false, true]) {
      await start(nested); await open(page, 'bb'); await page.evaluate(() => a.remove()); await tick(page)
      see(`remove A under B${nested ? ' (nested)' : ''}`, { open: await state(page), focus: await where(page), pageClickable: await page.evaluate(() => { const r = document.getElementById('t0'); const q = r.getBoundingClientRect(); return document.elementFromPoint(q.x + 2, q.y + 2) === r }) })
      if (!nested) { await press(page, 'Escape'); see('then Escape', [await state(page), await where(page)]) }
    }
  }

  if (only.includes('4')) {
    see('--- 4', 'unsaved words')
    const form = (attrs = '') => `<button id="t0" commandfor="a" command="show-modal">Edit</button>
<dialog id="a" aria-labelledby="h" ${attrs}><header><h2 id="h">Edit</h2><button id="x" commandfor="a" command="close" aria-label="Close">x</button><button id="rq" commandfor="a" command="request-close" aria-label="Request close">r</button></header>
<label>Title <input id="f" name="title"></label><form method="dialog"><footer><button id="c" value="cancel">Cancel</button></footer></form></dialog>
<script>window.log = []; const a = document.getElementById('a'); a.addEventListener('cancel', (e) => { log.push('cancel cancelable=' + e.cancelable); if (window.hold) e.preventDefault() }); a.addEventListener('close', () => log.push('close'))</script>`
    const seq = async (name, steps, attrs) => {
      await fresh(form(attrs)); await open(page, 't0'); const out = []
      for (const s of steps) {
        if (s === 'hold') await page.evaluate(() => { window.hold = true })
        else if (s === 'type') await page.locator('#f').pressSequentially('words')
        else if (s.startsWith('#')) await open(page, s.slice(1))
        else await press(page, s)
        if (s !== 'hold') out.push(`${s}: ${await page.evaluate(() => log.splice(0).join(', '))} open=${await page.$eval('#a', (d) => d.open)}`)
      }
      see(name, out)
    }
    await seq('nothing held, then reopen', ['type', 'Escape'])
    await open(page, 't0'); see('value after reopening', await page.inputValue('#f'))
    await seq('held: type, Escape x3', ['hold', 'type', 'Escape', 'Escape', 'Escape'])
    await seq('held: type, Escape, type, Escape, type, Escape', ['hold', 'type', 'Escape', 'type', 'Escape', 'type', 'Escape'])
    await seq('held: no typing, Escape x3', ['hold', 'Escape', 'Escape', 'Escape'])
    await seq('held: close command button', ['hold', 'type', '#x'])
    await seq('held: request-close button, x3', ['hold', 'type', '#rq', '#rq', '#rq'])
    await seq('held: footer form button', ['hold', 'type', '#c'])
    await seq('closedby=none: Escape x3', ['type', 'Escape', 'Escape', 'Escape'], 'closedby="none"')
    see('closedBy supported', await page.evaluate(() => 'closedBy' in HTMLDialogElement.prototype))
    // the kit's own example: the field is outside the form
    await fresh(`${form().replace('value="cancel"', 'value="cancel"')}`); await open(page, 't0'); await page.locator('#f').pressSequentially('words'); await press(page, 'Enter'); see('Enter in a field outside the form: open', await page.$eval('#a', (d) => d.open))
    await fresh(`<button id="t0" commandfor="a" command="show-modal">Edit</button><dialog id="a" aria-label="Edit"><form method="dialog"><label>Title <input id="f"></label><footer><button value="cancel">Cancel</button><button value="save">Save</button></footer></form></dialog>`)
    await open(page, 't0'); await page.locator('#f').pressSequentially('words'); await press(page, 'Enter'); see('Enter in a field inside the form, Cancel first: returnValue', await page.$eval('#a', (d) => d.returnValue))
  }

  if (only.includes('5')) {
    see('--- 5', 'three steps')
    const fields = [['title', 'Title'], ['serves', 'Serves'], ['oven', 'Oven']]
    const set = (n, value = '') => `<fieldset id="s${n}"><legend>Step ${n + 1} of 3</legend><label>${fields[n][1]} <input id="${fields[n][0]}" name="${fields[n][0]}" value="${value}"></label></fieldset>`
    const server = createServer((q, r) => {
      const u = new URL(q.url, 'http://x'), v = u.searchParams, hidden = (k) => `<input type="hidden" name="${k}" value="${v.get(k) ?? ''}">`
      const body = {
        '/long': `<form action="/done">${set(0)}${set(1)}${set(2)}<button>Save</button></form>`,
        '/p1': `<form action="/p2">${set(0, v.get('title') ?? '')}<button>Next</button></form>`,
        '/p2': `<form action="/p3">${hidden('title')}${set(1)}<button>Next</button></form>`,
        '/p3': `<form action="/done">${hidden('title')}${hidden('serves')}${set(2)}<p>Title is wrong. <a id="fix" href="/p1?${v}">Fix it</a></p><button>Save</button></form>`,
        '/done': `<p id="sent">sent ${u.search}</p>`,
      }[u.pathname]
      r.writeHead(200, { 'content-type': 'text/html' }).end(`<!doctype html><title>s</title>${body}`)
    })
    await new Promise((done) => server.listen(0, '127.0.0.1', done))
    const at = `http://127.0.0.1:${server.address().port}`
    const value = (s) => page.$(s).then((e) => e?.inputValue() ?? 'absent')
    const type = async (s, t) => { await page.fill(s, ''); await page.locator(s).pressSequentially(t) }

    await page.goto(`${at}/long`); await type('#title', 'T'); await type('#serves', '4'); await page.reload(); see('long: reload keeps', [await value('#title'), await value('#serves')])
    await type('#title', 'T'); await page.goto(`${at}/done`); await page.goBack(); await tick(page); see('long: leave and Back keeps', await value('#title'))
    await page.goto(`${at}/long`); await type('#title', 'T'); await press(page, 'Enter'); await page.waitForURL(/done/); see('long: Enter in first field', page.url().replace(at, ''))
    await page.goto(`${at}/p1`); await type('#title', 'T'); await press(page, 'Enter'); await page.waitForURL(/p2/, { timeout: 5000 }).catch(() => {}); see('pages: Enter in first field', page.url().replace(at, ''))
    await type('#serves', '4'); await page.reload(); see('pages: reload on step 2 keeps title (hidden), serves', [await value('input[name=title]'), await value('#serves')])
    await type('#serves', '4'); await page.goBack(); await tick(page); see('pages: Back to step 1 keeps', await value('#title'))
    await page.goForward(); await tick(page); see('pages: Forward again, serves', await value('#serves'))
    await type('#serves', ''); await page.focus('#serves'); await press(page, 'Enter'); await type('#oven', '180'); await page.click('#fix'); see('pages: fix step 1 from step 3, title then url', [await value('#title'), page.url().replace(at, '')])
    await page.goBack(); await tick(page); see('pages: Back to step 3, oven', await value('#oven'))
    server.close()

    // one dialog whose body swaps: hidden fieldsets, or the body rewritten
    const swap = (mode, buttons) => `<button id="t0" commandfor="a" command="show-modal">New recipe</button>
<dialog id="a" aria-label="New recipe"><form method="dialog" id="w"><div id="body">${mode === 'hidden' ? set(0) + set(1).replace('<fieldset', '<fieldset hidden') + set(2).replace('<fieldset', '<fieldset hidden') : set(0)}</div>
<footer>${buttons}</footer></form></dialog>
<script>const S = [${[0, 1, 2].map((n) => JSON.stringify(set(n))).join(',')}]; let at = 0; const go = (n) => { at = n; ${mode === 'hidden' ? "document.querySelectorAll('fieldset').forEach((f, i) => f.hidden = i !== n)" : 'document.getElementById("body").innerHTML = S[n]'} };
document.getElementById('next')?.addEventListener('click', () => go(at + 1)); document.getElementById('back')?.addEventListener('click', () => go(at - 1)); window.go = go</script>`
    const buttons = '<button type="button" id="back">Back</button><button type="button" id="next">Next</button><button id="save" value="save">Save</button>'
    for (const mode of ['hidden', 'rewritten']) {
      await fresh(swap(mode, buttons)); await open(page, 't0'); await type('#title', 'T')
      see(`${mode}: tree, step 1`, await ax('#a'))
      await page.focus('#next'); await press(page, 'Enter'); see(`${mode}: Next pressed, focus`, await where(page)); see(`${mode}: tree, step 2`, await ax('#a'))
      await page.focus('#serves'); await page.evaluate(() => go(2)); await tick(page); see(`${mode}: focused field swapped away, focus`, await where(page)); await press(page, 'Tab'); see(`${mode}: then Tab`, await where(page))
      await page.evaluate(() => go(0)); see(`${mode}: back to step 1, title`, await value('#title'))
    }
    await fresh(swap('hidden', buttons)); await open(page, 't0'); await type('#title', 'T'); await press(page, 'Enter'); see('dialog: Enter in first field, open and returnValue', [await state(page), await page.$eval('#a', (d) => d.returnValue)])
    await fresh(swap('hidden', buttons)); await open(page, 't0'); await type('#title', 'T'); await press(page, 'Escape'); await open(page, 't0'); see('dialog: Escape and reopen keeps', await value('#title'))
    await page.reload(); await tick(page); await open(page, 't0'); see('dialog: reload keeps', await value('#title'))
    await fresh('<p id="before">before</p>'); await page.goto(page.url() + '?before'); await page.goto(page.url().replace('?before', '?form')); await page.setContent(swap('hidden', buttons)); await open(page, 't0'); await page.goBack(); await tick(page); see('dialog: Back with it open, url and dialog', [page.url().split('/').pop(), await state(page)])
  }

  if (only.includes('6')) {
    see('--- 6', 'follow-ups')
    // a dialog opened from inside a menu or a popover, trigger still in the page
    const from = (kind, extra = '') => `<button id="b0">a</button> <button id="b1" commandfor="m" command="toggle-popover">Actions</button>
${kind === 'menu' ? '<insufferable-menu id="m" popover><button id="item" commandfor="ask" command="show-modal">Delete…</button></insufferable-menu><script type="module" src="/dist/components/menu.js"></script>' : '<div id="m" popover><button id="item" commandfor="ask" command="show-modal">Delete…</button></div>'}
<dialog id="ask" role="alertdialog" aria-label="Delete?"><form method="dialog"><button value="cancel">Cancel</button></form></dialog><script>${extra}</script>`
    const cases = { 'menu': ['menu'], 'plain popover': ['popover'], 'menu, app focuses the opener before showing': ['menu', `item.addEventListener('click', () => b1.focus())`], 'menu, app focuses the opener on close': ['menu', `ask.addEventListener('close', () => b1.focus())`] }
    for (const [name, [kind, code]] of Object.entries(cases)) {
      await fresh(from(kind, code)); if (kind === 'menu') await page.waitForFunction(() => customElements.get('insufferable-menu'))
      await open(page, 'b1'); if (kind !== 'menu') await press(page, 'Tab'); const before = await where(page); await press(page, 'Enter'); const openNow = await state(page); await press(page, 'Escape'); see(`${name}: from, open, then Escape`, [before, openNow, await where(page)])
    }
    // is the page usable after a dialog holding a second one is removed?
    await fresh(`<button id="t0" commandfor="a" command="show-modal">open A</button><dialog id="a" aria-label="A"><button id="bb" commandfor="b" command="show-modal">open B</button><dialog id="b" aria-label="B"><button>in B</button></dialog></dialog><script>window.hits = 0; t0.addEventListener('click', () => hits++)</script>`)
    await open(page, 't0'); await open(page, 'bb'); await page.evaluate(() => a.remove()); await tick(page)
    const box = await page.locator('#t0').boundingBox(); await page.evaluate(() => { hits = 0 }); await page.mouse.click(box.x + 3, box.y + 3); await tick(page)
    see('nested removal: a real click reaches the page', await page.evaluate(() => hits > 0))
    await press(page, 'Tab'); see('nested removal: Tab then reaches', await where(page))
    // holding cancel: does a click between two Escapes restore the veto?
    await fresh(`<button id="t0" commandfor="a" command="show-modal">Edit</button><dialog id="a" aria-label="Edit"><input id="f"></dialog><script>a.addEventListener('cancel', (e) => e.preventDefault())</script>`)
    await open(page, 't0'); const kept = []
    for (let i = 0; i < 5 && (await state(page)) !== 'none'; i++) { await page.click('#f'); await press(page, 'Escape'); kept.push(await page.$eval('#a', (d) => d.open)) }
    see('held: click, Escape, five times, still open', kept)
  }
})
