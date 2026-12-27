// Native undo and selection in an editor: how far they carry before the app must own history.
// Real keys through Playwright; on this Mac the undo key is found by trying both on an untouched field (the control).
// SHOTS=<folder> keeps screenshots of the drawn selection.
import { probe } from './browser.mjs'

const script = (names) => names.map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')

await probe('taking back', async ({ page, base, engine, blank, see, expect, ax }) => {
  const k = page.keyboard
  const open = async (html, parts = []) => {
    await blank(html + script(parts))
    for (const n of parts) await page.waitForFunction((n) => customElements.get(`insufferable-${n}`), n)
    await page.evaluate(() => {
      window.log = []
      for (const type of ['beforeinput', 'input']) document.addEventListener(type, (e) => window.log.push(`${type}:${e.target.id || e.target.localName}:${e.inputType ?? '-'}${type === 'beforeinput' && !e.cancelable ? ':not cancelable' : ''}`), true)
    })
  }
  const events = () => page.evaluate(() => window.log.splice(0).join(' '))
  const state = (...ids) => page.evaluate((ids) => {
    const at = document.activeElement
    return ids.map((id) => { const f = document.getElementById(id); return `${id}="${f.value}" ${f.selectionStart}-${f.selectionEnd}` }).join(' | ') + ` · focus ${at.id || at.localName}`
  }, ids)
  let undo = 'Meta+z', redo = 'Meta+Shift+z'
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const step = async (label, key, ...ids) => {
    await events()
    await k.press(key)
    see(`  ${label}`, `${await state(...ids)}  [${await events()}]`)
  }

  // control: which key undoes
  for (const key of ['Meta+z', 'Control+z']) {
    await open('<input id="a">')
    await page.click('#a'); await k.type('quince'); await k.press(key)
    see(`key ${key} on an untouched field`, await state('a'))
  }
  await open('<input id="a">')
  await page.click('#a'); await k.type('quince'); await k.press(undo)
  expect('control: undo empties an untouched field', await page.inputValue('#a'), '')
  await k.press(redo)
  expect('control: redo brings it back', await page.inputValue('#a'), 'quince')

  // 1. undo after a script wrote
  const writes = {
    'value': () => { document.getElementById('a').value = 'THEIRS' },
    'setRangeText': () => { const a = document.getElementById('a'); a.setRangeText('THEIRS', 0, a.value.length, 'end') },
    'execCommand insertText': () => { const a = document.getElementById('a'); a.select(); document.execCommand('insertText', false, 'THEIRS') },
  }
  for (const [name, write] of Object.entries(writes)) {
    await open('<input id="a">')
    await page.click('#a'); await k.type('quince'); await events()
    await page.evaluate(write)
    see(`1 ${name}: written`, `${await state('a')}  [${await events()}]`)
    await step('undo', undo, 'a'); await step('undo again', undo, 'a'); await step('redo', redo, 'a'); await step('redo again', redo, 'a')
    // typing after the write, then three undos
    await open('<input id="a">')
    await page.click('#a'); await k.type('quince')
    await page.evaluate(write)
    await k.press('End'); await k.type(' more')
    see(`1 ${name}, then typed " more"`, await state('a'))
    for (const n of [1, 2, 3]) await step(`undo ${n}`, undo, 'a')
  }

  const two = '<input id="a"> <input id="b">'
  await open(two)
  await page.click('#a'); await k.type('alpha'); await page.click('#b'); await k.type('bravo')
  see('1 two fields', await state('a', 'b'))
  await step('undo 1', undo, 'a', 'b'); await step('undo 2', undo, 'a', 'b'); await step('redo 1', redo, 'a', 'b'); await step('redo 2', redo, 'a', 'b')
  await open(two)
  await page.click('#a'); await k.type('alpha'); await page.click('#b'); await k.type('bravo')
  await page.evaluate(() => { document.getElementById('b').value = 'THEIRS' })
  see('1 two fields, then script wrote B', await state('a', 'b'))
  await step('undo 1', undo, 'a', 'b'); await step('undo 2', undo, 'a', 'b')

  await open('<input id="a"> <input type="checkbox" id="mark">')
  await page.click('#a'); await k.type('alpha'); await page.click('#mark')
  see('1 typed, then ticked a checkbox', await state('a'))
  await step('undo', undo, 'a')
  see('  checkbox still', await page.isChecked('#mark'))

  await open(`<insufferable-combobox><label>Fruit <input id="a" list="fruit"></label><datalist id="fruit"><option value="Quince"><option value="Quandong"></datalist></insufferable-combobox>`, ['combobox'])
  await page.click('#a'); await k.type('qui'); await k.press('ArrowDown'); await k.press('Enter'); await events()
  see('1 combobox accepted', await state('a'))
  await step('undo', undo, 'a'); await step('undo again', undo, 'a'); await step('redo', redo, 'a')

  // 2. bold, and the words still chosen
  const prose = 'Ripen the quince slowly on a cold shelf until it smells of rose.'
  const editor = (body) => `<style>p,textarea{font:20px/1.5 serif;width:900px}*{outline:none!important}</style>
    <insufferable-toolbar aria-label="Format"><button type="button" class="plain" aria-pressed="false" id="bold">Bold</button></insufferable-toolbar>${body}<p id="other">Another paragraph.</p>`
  const chosen = () => page.evaluate(() => {
    const at = document.activeElement, t = document.getElementById('t')
    return `selection "${getSelection()}"${t ? ` textarea ${t.selectionStart}-${t.selectionEnd}` : ''} · focus ${at.id || at.localName}`
  })
  const select = () => page.evaluate(() => {
    const t = document.getElementById('t')
    if (t) { t.focus(); t.setSelectionRange(6, 23); return }
    const p = document.getElementById('p'); p.focus()
    const r = document.createRange(); r.setStart(p.firstChild, 6); r.setEnd(p.firstChild, 23)
    getSelection().removeAllRanges(); getSelection().addRange(r)
  })
  const picture = (name) => page.locator('#p, #t').screenshot({ caret: 'hide', ...(process.env.SHOTS ? { path: `${process.env.SHOTS}/${engine}-${name}.png` } : {}) })
  const drawn = async (name, bare) => !(await picture(name)).equals(bare)
  const bodies = { contenteditable: `<p id="p" contenteditable="true">${prose}</p>`, textarea: `<textarea id="t" rows="2">${prose}</textarea>` }
  for (const [kind, body] of Object.entries(bodies)) {
    for (const way of ['click', 'Shift+Tab', 'click, mousedown cancelled']) {
      const run = async () => {
        await open(editor(body), ['toolbar'])
        const bare = await picture(`${kind}-bare`)
        await select()
        if (way === 'click, mousedown cancelled') await page.evaluate(() => document.getElementById('bold').addEventListener('mousedown', (e) => e.preventDefault()))
        return bare
      }
      let bare = await run()
      if (way === 'click') see(`2 ${kind}: before`, `${await chosen()} · drawn ${await drawn(`${kind}-before`, bare)}`)
      const press = async () => { if (way === 'Shift+Tab') { await k.press('Shift+Tab'); await k.press('Space') } else await page.click('#bold') }
      await press()
      see(`2 ${kind}, ${way}`, `${await chosen()} · pressed ${await page.getAttribute('#bold', 'aria-pressed')} · drawn ${await drawn(`${kind}-${way.split(/[ ,+]/)[0]}`, bare)}`)
      await k.type('X')
      see('  then typed X', await page.evaluate(() => document.getElementById('t')?.value ?? document.getElementById('p').textContent))
      if (way !== 'click, mousedown cancelled') {
        await open(editor(body), ['toolbar']); await select()
        if (way === 'click') await page.click('#bold'); else { await k.press('Shift+Tab'); await k.press('Space') }
        await page.evaluate(() => (document.getElementById('t') ?? document.getElementById('p')).focus())
        see('  or instead the app calls focus() on the editor', await chosen())
      }
    }
  }
  await open(editor(bodies.contenteditable), ['toolbar']); await select(); await page.click('#other')
  see('2 control, click on other text', await chosen())

  // bold itself, and undo
  const bolds = {
    'execCommand bold': () => { document.execCommand('bold') },
    'script wraps in <b>': () => { getSelection().getRangeAt(0).surroundContents(document.createElement('b')) },
  }
  const html = () => page.evaluate(() => `${document.getElementById('p').innerHTML} · selection "${getSelection()}"`)
  for (const [name, bold] of Object.entries(bolds)) {
    await open(editor(bodies.contenteditable), ['toolbar'])
    await page.click('#p'); await k.press('End'); await k.type(' Yes.'); await select(); await events()
    await page.evaluate(bold)
    see(`2b typed, then ${name}`, `${await html()} [${await events()}]`)
    for (const [label, key] of [['undo 1', undo], ['undo 2', undo], ['redo 1', redo], ['redo 2', redo]]) { await k.press(key); see(`  ${label}`, `${await html()} [${await events()}]`) }
  }
  await open(editor(bodies.contenteditable)); await page.click('#p'); await k.press('End'); await k.type(' Yes.')
  await page.evaluate(() => { document.addEventListener('beforeinput', (e) => { if (e.inputType === 'historyUndo') e.preventDefault() }) })
  await events(); await k.press(undo)
  see('2c undo with beforeinput historyUndo cancelled', `${await html()} [${await events()}]`)
  await open('<input id="a">'); await page.click('#a'); await events(); await k.press(undo)
  see('2c undo on an empty history: events', `[${await events()}]`)

  // a select in the toolbar
  await open(`<button id="pre">before</button><insufferable-toolbar aria-label="Format"><button type="button" aria-pressed="false" id="bold">Bold</button><select id="style" aria-label="Style"><option>Body</option><option>Title</option></select><button type="button" aria-pressed="false" id="italic">Italic</button></insufferable-toolbar><button id="post">after</button>`, ['toolbar'])
  const at = () => page.evaluate(() => { const a = document.activeElement; return a.id + (a.id === 'style' ? `=${a.value}` : '') })
  await page.focus('#pre'); const stops = []
  for (let i = 0; i < 4; i++) { await k.press(tab); stops.push(await at()) }
  see('2d Tab from before', stops)
  await page.focus('#bold'); await k.press('ArrowRight'); see('2d Right from Bold', await at())
  for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowDown']) { await page.focus('#style'); await page.selectOption('#style', 'Body'); await k.press(key); see(`2d ${key} on the select`, await page.evaluate(() => ({ focus: document.activeElement.id || document.activeElement.localName, value: document.getElementById('style').value, open: document.getElementById('style').matches(':open') }))); await k.press('Escape') }

  // 3. someone else's value while typing
  for (const how of ['value', 'focus, select, insertText']) {
  await open(`<fieldset class="properties"><legend>Type</legend><div class="property" id="row"><input type="checkbox" aria-label="Declare importo" checked><label for="amount">importo</label><input id="amount" inputmode="decimal" value="130,72"><button type="button" class="plain" aria-label="Reset importo">r</button></div></fieldset>`)
  await page.evaluate(() => document.addEventListener('command', (e) => {
    if (e.command !== '--accept' && e.command !== '--dismiss') return
    if (e.command === '--accept') { if (window.how === 'value') e.target.value = '131,04'; else { e.target.focus(); e.target.select(); document.execCommand('insertText', false, '131,04') } }
    e.target.removeAttribute('aria-describedby'); document.getElementById('note').remove()
  }, true))
  await page.evaluate((how) => { window.how = how }, how)
  await page.click('#amount'); await k.press('Meta+a'); await k.type('140,0'); await k.press('ArrowLeft'); await k.press('ArrowLeft')
  see(`3 ${how}: half typed`, await state('amount'))
  await page.evaluate(() => new Promise((done) => setTimeout(() => {
    document.getElementById('row').insertAdjacentHTML('beforeend', '<div role="alert" class="warn" id="note"><p>Changed elsewhere to <data value="131.04">131,04 €</data></p><div><button type="button" class="plain" id="theirs" commandfor="amount" command="--accept">Take theirs</button><button type="button" class="plain" commandfor="amount" command="--dismiss">Keep mine</button></div></div>')
    document.getElementById('amount').setAttribute('aria-describedby', 'note'); done()
  }, 200)))
  see('  notice added', await state('amount'))
  await k.type('5')
  see('  typing goes on', await state('amount'))
  const path = []
  for (let i = 0; i < 3 && path.at(-1) !== 'theirs'; i++) { await k.press(tab); path.push(await page.evaluate(() => document.activeElement.id || document.activeElement.ariaLabel || document.activeElement.localName)) }
  see('  Tab to Take theirs', path)
  await k.press('Enter')
  see('  after Take theirs', await state('amount'))
  await step('undo from there', undo, 'amount')
  await k.press('Shift+Tab'); see('  Shift+Tab from there', await state('amount'))
  await page.focus('#amount')
  await step('undo in the field', undo, 'amount'); await step('undo again', undo, 'amount')
  }

  // 4. an answer, or none
  const row = (id, checked, value, reset) => `<div class="property" id="${id}"><input type="checkbox" aria-label="Declare font-size"${checked ? ' checked' : ''}><label for="${id}-v">font-size</label><input id="${id}-v" inputmode="decimal" value="${value}"><button type="button" class="plain" aria-label="Reset font-size"${reset ? '' : ' disabled'}>r</button></div>`
  const rows = { 'not-declared': [false, '', false], 'not-declared-showing-inherited': [false, '11', false], 'declared-empty': [true, '', true], 'declared-inherited': [true, '11', false], 'declared-other': [true, '14', true] }
  await open(`<fieldset class="properties"><legend>Type</legend>${Object.entries(rows).map(([id, a]) => row(id, ...a)).join('')}</fieldset>`)
  for (const id of Object.keys(rows)) see(`4 ${id}`, (await ax(`#${id}`)).replace(/\n\s*/g, ' '))
})
