// Leaving a dialog, on the markup exactly as dialog.md and dev/dialog.html publish it: it is read out of them at each run.
// node element-dialog-leaving.mjs [ways|value|harm|back|land|close|popover|status|tab ...]
// Controls that must come out the other way: a keyed opener still there takes the focus back; a status line inside the dialog is not inert.
// `expect` states what happens now, so FAILS means the document, the kit or an engine has changed.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const md = readFileSync(new URL('../../../src/components/dialog.md', import.meta.url), 'utf8')
const published = md.match(/```html\n([\s\S]*?)```/)[1]
const only = process.argv.slice(2)
const want = (name) => only.length === 0 || only.includes(name)
const scripts = '<script type="module" src="/dist/components/icon.js"></script>'

await probe('dialog: leaving', async ({ page, base, blank, see, expect, engine }) => {
  const key = async (k) => { await page.keyboard.press(k); await page.waitForTimeout(80) }
  const open = () => page.evaluate(() => document.querySelector('dialog').open)
  const at = () => page.evaluate(() => {
    const a = document.activeElement
    return a === document.body ? 'body' : `${a.localName}${a.id ? '#' + a.id : ''} ${a.getAttribute('aria-label') ?? a.textContent.trim().slice(0, 30)}`.trim()
  })
  const listen = (refuse) => page.evaluate((refuse) => {
    window.log = []
    for (const type of ['cancel', 'close', 'submit']) addEventListener(type, (e) => {
      log.push(type)
      if (refuse && type === 'cancel') e.preventDefault()
    }, true)
    window.bubbled = []
    for (const type of ['cancel', 'close']) document.addEventListener(type, () => bubbled.push(type))
  }, refuse)

  if (want('ways')) {
    const ways = {
      Escape: () => key('Escape'),
      'header Close': () => page.getByRole('button', { name: 'Close' }).click(),
      Cancel: () => page.getByRole('button', { name: 'Cancel' }).click(),
      Save: () => page.getByRole('button', { name: 'Save' }).click(),
      'Enter in Title': async () => { await page.getByLabel('Title').focus(); await key('Enter') },
      'click on the shade': () => page.mouse.click(5, 5),
    }
    const got = {}
    for (const [name, leave] of Object.entries(ways)) for (const refuse of [false, true]) {
      await blank(published + scripts); await listen(refuse)
      await page.getByRole('button', { name: 'Edit the recipe' }).click()
      await page.getByLabel('Title').pressSequentially('quince')
      await leave(); await page.waitForTimeout(100)
      const row = await page.evaluate(() => ({ open: edit.open, sent: log.join(' '), value: edit.returnValue, bubbled: bubbled.join(' ') }))
      if (!row.open) await page.getByRole('button', { name: 'Edit the recipe' }).click()
      row.words = await page.getByLabel('Title').inputValue()
      see(`${name}${refuse ? ', app refuses cancel' : ''}`, row)
      got[name + (refuse ? '!' : '')] = [row.open, row.value, row.words]
    }
    expect('Escape refused keeps it open', got['Escape!'][0], true)
    expect('the header Close and Cancel cannot be refused', [got['header Close!'][0], got['Cancel!'][0]], [false, false])
    expect('Cancel keeps the typed words', got.Cancel, [false, 'cancel', 'quince'])
    expect('Enter in Title does nothing', got['Enter in Title'], [true, '', 'quince'])
    expect('the shade does nothing', got['click on the shade'][0], true)

    await blank(published + scripts)
    await page.evaluate(() => { window.sent = null; addEventListener('submit', (e) => { sent = [...new FormData(e.target, e.submitter)].map(String) }, true) })
    await page.getByRole('button', { name: 'Edit the recipe' }).click()
    await page.getByLabel('Title').fill('quince')
    await page.getByRole('button', { name: 'Save' }).click()
    expect('what the published form holds at Save', await page.evaluate(() => sent), [])

    // The obvious repair: the field moved inside the form.
    await blank(published.replace(/(<label>Title[^\n]*\n)(\s*<form method="dialog">\n)/, '$2$1') + scripts); await listen(false)
    await page.getByRole('button', { name: 'Edit the recipe' }).click()
    await page.getByLabel('Title').focus(); await key('Enter')
    expect('field inside the form: Enter presses Cancel', await page.evaluate(() => [edit.open, edit.returnValue]), [false, 'cancel'])
  }

  if (want('value')) {
    const run = async (name, remedy, last) => {
      await blank(published + scripts)
      await page.evaluate(remedy)
      await page.getByRole('button', { name: 'Edit the recipe' }).click()
      await page.getByRole('button', { name: 'Save' }).click(); await page.waitForTimeout(80)
      await page.getByRole('button', { name: 'Edit the recipe' }).click()
      await last(); await page.waitForTimeout(80)
      const got = await page.evaluate(() => [edit.returnValue, window.said ?? null])
      see(`${name}  [returnValue after, what the app heard]`, got)
      return got
    }
    const escape = () => key('Escape')
    const header = () => page.getByRole('button', { name: 'Close' }).click()
    const reads = () => { addEventListener('close', () => { window.said = edit.returnValue }, true) }
    expect('as published: Save, open, Escape', await run('as published, Escape', reads, escape), engine === 'chromium' ? ['', ''] : ['save', 'save'])
    expect('as published: Save, open, header Close', await run('as published, header Close', reads, header), ['save', 'save'])
    const clear = () => { addEventListener('beforetoggle', (e) => { if (e.newState === 'open') e.target.returnValue = '' }, true); addEventListener('close', () => { window.said = edit.returnValue }, true) }
    expect('cleared on beforetoggle', await run('cleared on opening', clear, escape), ['', ''])
    const submit = () => { addEventListener('submit', (e) => { window.said = e.submitter?.value ?? null }, true) }
    expect('submit: the second leaving is silent', await run('submit, then Escape', submit, escape), [engine === 'chromium' ? '' : 'save', 'save'])
    await blank(published + scripts)
    await page.evaluate(() => { window.said = []; addEventListener('submit', (e) => said.push(e.submitter?.value), true) })
    await page.getByRole('button', { name: 'Edit the recipe' }).click(); await key('Escape')
    expect('submit: Escape sends none', await page.evaluate(() => said), [])
  }

  if (want('harm')) {
    // The published alert, and an app that reads returnValue on close as the document says.
    const alert = readFileSync(new URL('../../../dev/dialog.html', import.meta.url), 'utf8').match(/<dialog id="alert"[\s\S]*?<\/dialog>/)[0]
    await blank(`<button commandfor="alert" command="show-modal">Ask</button>${alert}${scripts}`)
    await page.evaluate(() => { window.discarded = 0; addEventListener('close', (e) => { if (e.target.returnValue === 'discard') discarded++ }, true) })
    await page.getByRole('button', { name: 'Ask' }).click()
    await page.getByRole('button', { name: 'Discard' }).click(); await page.waitForTimeout(80)
    await page.getByRole('button', { name: 'Ask' }).click(); await key('Escape'); await page.waitForTimeout(80)
    expect('Discard once, then Escape: times discarded', await page.evaluate(() => discarded), engine === 'chromium' ? 1 : 2)
    // Markup alone opens a dialog that is not modal, and a command closes it.
    await blank('<dialog id="n" open aria-label="n"><button commandfor="n" command="close">Close</button></dialog>')
    const before = await page.evaluate(() => [n.open, n.matches(':modal')])
    await page.getByRole('button', { name: 'Close' }).click()
    expect('open in markup: open, not modal, closed by command', [...before, await page.evaluate(() => n.open)], [true, false, false])
  }

  if (want('back')) {
    const dialog = published.slice(published.indexOf('<dialog'))
    const opener = '<button id="o" commandfor="edit" command="show-modal">Edit the recipe</button>'
    const run = async (name, html, openIt, during = () => {}) => {
      await blank(`<p><a href="#x">before</a></p>${html}${dialog}<p><a href="#y">after</a></p>${scripts}<script type="module" src="/dist/components/menu.js"></script>`)
      await page.waitForTimeout(150)
      await openIt(); await page.waitForTimeout(150)
      await page.evaluate(during); await key('Escape'); await page.waitForTimeout(150)
      const got = await at()
      await key('Tab')
      see(name, `${got}; Tab then goes to ${await at()}`)
      return got
    }
    const keyed = (selector) => async () => { await page.focus(selector); await key('Enter') }
    expect('control: keyed opener, still there', await run('keyed opener', opener, keyed('#o')), 'button#o Edit the recipe')
    expect('clicked opener', await run('clicked opener', opener, () => page.click('#o')), engine === 'webkit' ? 'body' : 'button#o Edit the recipe')
    const menu = '<button id="m" commandfor="acts" command="toggle-popover">Actions</button><insufferable-menu id="acts" popover><button id="o" commandfor="edit" command="show-modal">Edit</button></insufferable-menu>'
    expect('item of the kit menu, by key', await run('item of the kit menu, by key', menu, async () => { await keyed('#m')(); await key('Enter') }), 'body')
    expect('item of the kit menu, by click', await run('item of the kit menu, by click', menu, async () => { await page.click('#m'); await page.click('#o') }), 'body')
    expect('opener removed while open', await run('opener removed while open', opener, keyed('#o'), () => o.remove()), 'body')
    expect('opener disabled while open', await run('opener disabled while open', opener, keyed('#o'), () => { o.disabled = true }), 'body')
    expect('opener hidden while open', await run('opener hidden while open', opener, keyed('#o'), () => { o.hidden = true }), 'body')
    expect('opened by script from a field', await run('opened by script from a field', `<input id="f" aria-label="a field">`, async () => { await page.focus('#f'); await page.evaluate(() => edit.showModal()) }), 'input#f a field')
  }

  if (want('land')) {
    await page.goto(`${base}/dev/dialog.html`)
    const land = async (id, change) => {
      await page.goto(`${base}/dev/dialog.html`); await page.waitForTimeout(150)
      if (change) await page.evaluate(change)
      await page.focus(`[commandfor="${id}"][command="show-modal"]`); await key('Enter')
      const got = await at()
      see(`#${id}${change ? ', ' + change.name : ''}`, got)
      return got
    }
    for (const id of ['edit', 'long', 'alert', 'ask']) await land(id)
    function link() { document.querySelector('#alert-text').insertAdjacentHTML('beforeend', ' <a href="#why">Why?</a>') }
    function list() { document.querySelector('#alert-text').insertAdjacentHTML('afterend', `<ul style="max-block-size:4em;overflow:auto">${'<li>a line</li>'.repeat(20)}</ul>`) }
    function linkAuto() { document.querySelector('#alert-text').insertAdjacentHTML('beforeend', ' <a href="#why">Why?</a>'); document.querySelector('#alert [value=keep]').setAttribute('autofocus', '') }
    function listAuto() { document.querySelector('#alert-text').insertAdjacentHTML('afterend', `<ul style="max-block-size:4em;overflow:auto">${'<li>a line</li>'.repeat(20)}</ul>`); document.querySelector('#alert [value=keep]').setAttribute('autofocus', '') }
    expect('alert with a link', await land('alert', link), 'a Why?')
    expect('alert with a scrolling list: the list in Chromium', (await land('alert', list)).startsWith('ul'), engine === 'chromium')
    expect('link, with autofocus', await land('alert', linkAuto), 'button Keep it')
    expect('list, with autofocus', await land('alert', listAuto), 'button Keep it')
    expect('the published example lands on', await land('edit'), 'button Close')
    await page.setViewportSize({ width: 900, height: 300 }); see('300 px high', ''); await land('long'); await land('parts')
    await page.setViewportSize({ width: 1280, height: 720 })
  }

  if (want('close')) {
    const rc = published.replace('command="close"', 'command="request-close"')
    for (const [name, html] of [['close', published], ['request-close', rc]]) for (const refuse of [false, true]) {
      await blank(html + scripts); await listen(refuse)
      await page.getByRole('button', { name: 'Edit the recipe' }).click()
      await page.getByRole('button', { name: 'Close' }).click(); await page.waitForTimeout(80)
      see(`header says ${name}${refuse ? ', app refuses' : ''}  [open, sent, returnValue]`, await page.evaluate(() => [edit.open, log.join(' '), edit.returnValue]))
    }
    // The published events example, Escape twice with nothing between, refusing. No evaluate between the two keys.
    await blank(published + scripts); await listen(true)
    await page.getByRole('button', { name: 'Edit the recipe' }).focus(); await key('Enter'); await key('Escape'); await key('Escape')
    expect('a second Escape is not refused', await open(), false)
    await blank(published + scripts)
    await page.evaluate(() => { window.log = []; addEventListener('beforetoggle', (e) => log.push('beforetoggle ' + e.newState), true); addEventListener('toggle', (e) => log.push('toggle ' + e.newState), true) })
    await page.getByRole('button', { name: 'Edit the recipe' }).click(); await key('Escape'); await page.waitForTimeout(150)
    expect('a dialog also sends toggles', await page.evaluate(() => log), ['beforetoggle open', 'toggle open', 'beforetoggle closed', 'toggle closed'])
    see('closedBy and request-close here', await page.evaluate(() => ['closedBy' in HTMLDialogElement.prototype, 'requestClose' in HTMLDialogElement.prototype]))
  }

  if (want('popover')) {
    const pop = published.replace('command="show-modal"', 'command="toggle-popover"').replace('<dialog id="edit"', '<dialog id="edit" popover="manual"')
    await blank(`<p style="margin-block-start:200vh"></p>${pop}<p style="block-size:200vh"></p>${scripts}`)
    const o = page.getByRole('button', { name: 'Edit the recipe' })
    await o.focus(); await key('Enter')
    const got = await page.evaluate(() => {
      const s = getComputedStyle(edit), r = edit.getBoundingClientRect()
      return { shown: edit.matches(':popover-open'), modal: edit.matches(':modal'), attribute: edit.open, display: s.display, gap: s.rowGap, position: s.position, top: Math.round(r.top), height: Math.round(r.height), window: innerHeight, shadow: s.boxShadow !== 'none' }
    })
    see('popover=manual dialog', got); see('focus on opening', await at())
    expect('shown, not modal, no [open]', [got.shown, got.modal, got.attribute], [true, false, false])
    expect('the kit lays it out', got.display, 'block')
    await key('Escape'); expect('Escape leaves it', await page.evaluate(() => edit.matches(':popover-open')), true)
    for (const name of ['Close', 'Cancel', 'Save']) {
      await page.getByRole('button', { name, exact: true }).click(); await page.waitForTimeout(80)
      expect(`${name} leaves it`, await page.evaluate(() => edit.matches(':popover-open')), true)
    }
    await o.focus(); await key('Enter'); expect('the opener toggles it away', await page.evaluate(() => edit.matches(':popover-open')), false)
    await key('Enter'); await page.getByLabel('Title').focus()
    await page.evaluate(() => edit.hidePopover()); await page.waitForTimeout(300); see('focus after hidePopover from inside', await at())
    await blank(pop.replaceAll('command="close"', 'command="hide-popover"') + scripts); await o.focus(); await key('Enter')
    await page.getByRole('button', { name: 'Close' }).focus(); await key('Enter'); await page.waitForTimeout(150)
    expect('a hide-popover button does close it', await page.evaluate(() => edit.matches(':popover-open')), false)
    see('focus then', await at())
    await blank(`<p style="margin-block-start:200vh"></p>${published}<p style="block-size:200vh"></p>`)
    await page.evaluate(() => scrollTo(0, 0))
    see('for comparison, show(): position, top', await page.evaluate(() => { document.querySelector('dialog').show(); scrollTo(0, 0); const d = document.querySelector('dialog'); return [getComputedStyle(d).position, Math.round(d.getBoundingClientRect().top)] }))
    const auto = pop.replace('popover="manual"', 'popover')
    await blank(auto + scripts); await o.focus(); await key('Enter'); await page.getByLabel('Title').focus(); await key('Escape')
    see('popover (auto) instead: open after Escape, focus', [await page.evaluate(() => edit.matches(':popover-open')), await at()])
  }

  if (want('status')) {
    await blank(`<div role="status" id="out"><button>outside</button> Saved outside</div><dialog id="d" aria-label="d"><div role="status" id="in"><button>inside</button> Saved inside</div></dialog>`)
    await page.evaluate(() => d.showModal())
    const takes = await page.evaluate(() => ['out', 'in'].map((id) => { const b = document.getElementById(id).firstElementChild; b.focus(); return document.activeElement === b }))
    expect('outside is inert, inside is not', takes, [false, true])
    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page)
      const { nodes } = await cdp.send('Accessibility.getFullAXTree')
      const texts = nodes.filter((n) => !n.ignored && n.role?.value === 'StaticText').map((n) => n.name.value.trim())
      see('texts in Chromium tree', texts)
      expect('outside status text in the tree', texts.includes('Saved outside'), false)
      expect('inside status text in the tree', texts.includes('Saved inside'), true)
      see('why ignored', [...new Set(nodes.flatMap((n) => n.ignoredReasons ?? []).map((r) => r.name))])
    }
  }

  if (want('tab')) {
    await blank(`<a href="#x">before</a>${published}<a href="#y">after</a>${scripts}`)
    await page.getByRole('button', { name: 'Edit the recipe' }).focus(); await key('Enter')
    const seen = [await at()]
    for (let i = 0; i < 6; i++) { await key('Tab'); seen.push(await at()) }
    see('Tab from opening', seen.join(' > '))
  }
})
