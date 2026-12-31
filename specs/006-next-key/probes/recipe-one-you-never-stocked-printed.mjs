// The code printed in the recipe, read from the recipe: the word, the dialog, composition, the late list, chips, the strict list.
// A line the recipe asks for is also tried with it taken out, and must then fail.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const recipe = readFileSync(new URL('../recipes/one-you-never-stocked.md', import.meta.url), 'utf8')
const blocks = [...recipe.matchAll(/```html\n([\s\S]*?)```/g)].map(([, code]) => code.replaceAll('/node_modules/insufferable/', '/'))
const pick = (word) => { const found = blocks.filter((b) => b.includes(word)); if (found.length !== 1) throw new Error(`${found.length} blocks hold ${word}`); return found[0] }
const kit = pick('id="free"'), late = pick('Still looking'), chips = pick('as-chips'), strict = pick('setCustomValidity'), plain = blocks[0]
const cut = (code, line) => { const out = code.replace(line, ''); if (out === code) throw new Error(`nothing to cut: ${line}`); return out }
const head = kit.match(/^[\s\S]*?<\/script>/)[0]
const hear = `<script>window.sent = []; document.addEventListener('submit', (e) => { e.preventDefault(); sent.push([...new FormData(e.target)].map(([, v]) => v)) })</script>`
const tools = (page, blank) => ({
  open: async (html, module_ = true) => { await blank(hear + html); if (module_) await page.waitForFunction(() => customElements.get('insufferable-combobox')) },
  press: async (...keys) => { for (const key of keys) await page.keyboard.press(key) },
  type: async (at, text) => { await page.focus(at); await page.keyboard.type(text) },
  sent: () => page.evaluate(() => sent.splice(0)),
})
const field = 'input[name=variety]'

await probe('one word', async ({ page, blank, expect }) => {
  const { open, press, type, sent } = tools(page, blank)
  for (const [name, html] of [['plain', plain], ['kit', kit]]) {
    await open(html, name === 'kit'); await type(field, 'Medlar'); await press('Tab')
    expect(`${name}: leaving sends nothing, keeps the word`, [await sent(), await page.inputValue(field)], [[], 'Medlar'])
    await page.focus(field); await press('Enter'); expect(`${name}: Enter sends the word`, await sent(), [['Medlar']])
  }
  await open(kit); await type(field, 'pesca'); await press('ArrowDown', 'Enter')
  expect('kit: one of ours, nothing sent', [await page.inputValue(field), await sent()], ['Pèsca', []])
  await press('Enter'); expect('kit: then Enter sends it', await sent(), [['Pèsca']])
})

// The kit's line for "nothing matches" is drawn over whatever follows the field. With the button there, instead of the hint, she cannot press it.
await probe('her own word, then the button', async ({ page, blank, expect }) => {
  const { open, type, sent } = tools(page, blank)
  const bare = cut(kit, /<small id="free">.*<\/small>/)
  for (const [name, code] of [['printed', kit], ['no hint', bare], ['control, an empty line and no hint', bare.replace('results="Results: {n}"', '$& empty="Not in our list. It is kept as you typed it."')]]) {
    await open(code); await type(field, 'Medlar'); await page.waitForTimeout(100)
    const box = await page.locator('form > button').boundingBox()
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    expect(`${name}: the click sends`, await sent(), name.startsWith('control') ? [] : [['Medlar']])
  }
})

// Nothing of the page's own stands between the key and the element. The control is a search field, which Chromium and Firefox empty themselves.
await probe('Escape in a dialog', async ({ page, blank, engine, expect }) => {
  const { open, press, type } = tools(page, blank)
  const search = kit.replace('<input name="variety"', '<input type="search" name="variety"')
  for (const [name, code] of [['printed', kit], ['control, a search field', search]]) for (const [text, times] of [['ch', 2], ['zz', 1]]) {
    await open(`<button commandfor="d" command="show-modal" id="o">Open</button><dialog id="d" aria-label="Add">${code}</dialog>`)
    await page.click('#o'); await type(field, text)
    for (let n = 0; n < times; n++) await press('Escape')
    const got = await page.evaluate((at) => [document.querySelector('#d').open, document.querySelector(at).value], field)
    if (name === 'printed') expect(`${name}: "${text}", Escape ${times} times: dialog open, word`, got, [false, text])
    else expect(`${name}: "${text}", Escape ${times} times: the word is kept`, got[1] === text, engine === 'webkit')
  }
})

await probe('composition', async ({ page, blank, engine, expect }) => {
  const { open, press, type } = tools(page, blank)
  const key = (init, at = field) => page.evaluate(([at, init]) => {
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...init })
    if (init.keyCode) Object.defineProperty(event, 'keyCode', { value: init.keyCode })
    document.querySelector(at).dispatchEvent(event)
  }, [at, init])
  for (const [init, want] of [[{ isComposing: true }, 'ch'], [{ keyCode: 229 }, 'ch'], [{}, 'Champion']]) {
    await open(kit); await type(field, 'ch'); await press('ArrowDown'); await key(init)
    expect(`a made-up Enter, ${JSON.stringify(init)}`, await page.inputValue(field), want)
  }
  const typed = (head + chips).replace('id="one-more"', 'name="typed"').replace("getElementById('one-more')", "querySelector('[name=typed]')")
  for (const [init, want] of [[{ keyCode: 229 }, 0], [{}, 1]]) {
    await open(typed); await type('[name=typed]', 'zz'); await key(init, '[name=typed]')
    expect(`chips: Enter ${JSON.stringify(init)}, chips made`, await page.locator('.chips li').count(), want)
  }
  if (engine !== 'chromium') return
  const cdp = await page.context().newCDPSession(page)
  await open(kit.replace('value="Champion"', 'value="Momo"')); await page.focus(field)
  await cdp.send('Input.imeSetComposition', { text: 'mo', selectionStart: 2, selectionEnd: 2 }); await press('ArrowDown')
  await press('Enter')
  // Only the value: Playwright's Enter keeps its default here, which an input method would have taken.
  const before = await page.inputValue(field); await cdp.send('Input.insertText', { text: 'もも' })
  expect('composing "mo", Down, Enter, commit', [before, await page.inputValue(field)], ['mo', 'もも'])
})

await probe('the late list', async ({ page, blank, expect }) => {
  const { open, press, type, sent } = tools(page, blank)
  const fake = `<script>window.asked = []; window.waits = () => 300; window.gives = (t) => t === 'c' ? ['Cox'] : ['Champion', 'Chinese quince']
    window.search = (t) => { asked.push(t); const g = gives(t); return new Promise((ok, no) => setTimeout(() => g ? ok(g) : no(new Error('refused')), waits(t))) }</script>`
  const start = (code = late) => open(head + fake + code)
  const seen = () => page.evaluate(() => { const l = document.querySelector('[role=listbox]'); return [l.matches(':popover-open') ? [...l.children].map((li) => li.textContent) : 'shut', document.querySelector('#said').textContent] })
  const none = 'Not in our list. Kept as typed.', failed = 'No answer. Your word is kept.'
  await start(); await type('#variety', 'ch'); await page.waitForTimeout(80)
  expect('waiting', await seen(), ['shut', 'Still looking'])
  await press('Enter'); expect('Enter while waiting sends the word', await sent(), [['ch']])
  await page.waitForTimeout(500); expect('the answer then opens nothing', await seen(), ['shut', ''])
  await start(); await type('#variety', 'ch')
  await page.waitForTimeout(500); expect('answered', await seen(), [['Champion', 'Chinese quince'], ''])
  await press('ArrowDown', 'Enter'); await page.waitForTimeout(500)
  expect('a choice: value, sent, asked', [await page.inputValue('#variety'), await sent(), await page.evaluate(() => asked)], ['Champion', [], ['c', 'ch']])
  for (const [what, gives, words] of [['none', '() => []', none], ['refused', '() => null', failed]]) {
    await start(); await page.evaluate((g) => { window.gives = eval(g) }, gives); await type('#variety', 'zz'); await page.waitForTimeout(500)
    expect(what, await seen(), ['shut', words])
  }
  // the words in the element's `empty` line, and the line under the field unused, as the first version had it
  const inside = cut(cut(late, /<p id="said".*<\/p>/), 'said.textContent = words').replace('if (!found.length ||', "field.closest('insufferable-combobox').setAttribute('empty', words); list.dataset.turn = turn\n    if (!found.length ||")
  for (const [name, code] of [['printed', late], ['control, the words in the list', inside]]) for (const answer of ['() => []', '() => null']) {
    await start(code); await page.evaluate((g) => { window.gives = eval(g) }, answer); await type('#variety', 'Medlar')
    const at = async () => { const b = await page.locator('form > button').boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
    const early = await at(); await page.waitForTimeout(500); const point = await at(); await page.mouse.click(...point)
    expect(`${name}, ${answer}: her own word, one click; the button moved`, [await sent(), point[1] - early[1]], [name === 'printed' ? [['Medlar']] : [], 0])
  }
  for (const [name, code] of [['printed', late], ['control, nothing opens it', cut(late, "field.dispatchEvent(new Event('input', { bubbles: true }))")]]) {
    await start(code); await type('#variety', 'ch'); await page.waitForTimeout(500)
    expect(`${name}: the answer opens the list`, (await seen())[0], name === 'printed' ? ['Champion', 'Chinese quince'] : 'shut')
  }
  // She has finished, by Enter or by Escape, before the answer lands. Then she presses the button.
  const ends = late.match(/  const stop = [\s\S]*?stop\(\) }\)\n/)[0]
  for (const [name, code] of [['printed', late], ['control, nothing ends the turn', cut(late, ends)]]) for (const key of ['Enter', 'Escape']) {
    await start(code); await type('#variety', 'ch'); await page.waitForTimeout(80); await press(key); await sent(); await page.waitForTimeout(500)
    const [list] = await seen(), box = await page.locator('form > button').boundingBox()
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    expect(`${name}: ${key} while waiting, then the button`, [list === 'shut', await page.inputValue('#variety'), await sent()], name === 'printed' ? [true, 'ch', [['ch']]] : [false, 'Chinese quince', []])
  }
  const click = async () => { const b = await page.locator('form > button').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2) }
  // The list from "c" is up when she types "h" and presses the button. Emptied, or left standing until the next answer.
  const stands = cut(late, "show(text && 'Still looking')").replace('if (!text) return', "said.textContent = text && 'Still looking'; if (!text) return list.replaceChildren()")
  for (const [name, code] of [['printed', late], ['control, the old list left standing', stands]]) {
    await start(code); await page.evaluate(() => { window.gives = (t) => t === 'c' ? ['Cox', 'Champion', 'Chinese quince'] : ['Champion'] }); await type('#variety', 'c'); await page.waitForTimeout(500); await page.keyboard.type('h'); await click()
    expect(`${name}: the button while she waits: her word, sent`, [await page.inputValue('#variety') === 'ch', await sent()], name === 'printed' ? [true, [['ch']]] : [false, []])
  }
  // "Still looking" written as a disabled option.
  // The words go in the list, so the line under the field goes too.
  const off = cut(cut(late, /<p id="said".*<\/p>/), 'said.textContent = words').replace("said.textContent = ''", '').replace('if (!text) return', "if (!text) return\n    list.replaceChildren(Object.assign(new Option('Still looking'), { disabled: true })); await null\n    field.dispatchEvent(new Event('input', { bubbles: true }))")
    .replace("    show(text && 'Still looking')\n", '')
  await start(off); await type('#variety', 'c'); await page.waitForTimeout(100)
  const drawn = await page.locator('[role=option]').allTextContents(); await click()
  expect('control, a disabled option: drawn, and the click does not send', [drawn, await sent()], [['Still looking'], []])
  // A search that answers twice, with the option reached between the two.
  const twice = late.replace("if (mine === turn) show(found.length ? '' : 'Not in our list. Kept as typed.', found)", "if (mine !== turn) return\n      await show('', found)\n      await new Promise((ok) => setTimeout(ok, 600))\n      if (mine === turn) show('', [...found, 'Cherry'])")
  for (const [name, code] of [['the second answer draws afresh', twice], ['sent only while shut', twice.replace('!found.length ||', "!found.length || field.getAttribute('aria-expanded') === 'true' ||")]]) {
    await start(code); await type('#variety', 'ch'); await page.waitForTimeout(450); await press('ArrowDown'); await page.waitForTimeout(700); await press('Enter')
    expect(`${name}: two answers, Down between them, Enter`, await page.inputValue('#variety'), name === 'sent only while shut' ? 'Champion' : 'ch')
  }
  await start(); await type('#variety', 'ch'); await press('Tab'); await page.waitForTimeout(500)
  expect('she has left when the answer lands: the list stays shut', await seen(), ['shut', ''])
  for (const [name, code] of [['printed', late], ['control, any turn', late.replaceAll('if (mine === turn) ', '')]]) {
    await start(code); await page.evaluate(() => { window.waits = (t) => t === 'c' ? 600 : 50 }); await type('#variety', 'ch'); await page.waitForTimeout(250)
    await press('ArrowDown'); await page.waitForTimeout(600); await press('Enter')
    expect(`${name}: "ch" reached, then the answer to "c" lands, Enter`, [await page.inputValue('#variety'), await sent()], name === 'printed' ? ['Champion', []] : ['ch', [['ch']]])
  }
})

await probe('chips', async ({ page, blank, engine, expect }) => {
  const { open, press, type, sent } = tools(page, blank), field = '.chips ~ insufferable-combobox input' 
  const all = () => page.$$eval('.chips li', (l) => l.map((i) => i.firstChild.data)), said = () => page.textContent('#chips-said')
  const start = (code = chips) => open(head + code)
  await start(); await type(field, 'Medlar'); await press('Enter', 'Enter', 'Enter')
  expect('own word, Enter three times: a chip, nothing sent', [await all(), await sent(), await said()], [['Medlar'], [], 'Medlar added.'])
  await page.keyboard.type('co'); await press('ArrowDown', 'Enter'); await press('Tab')
  expect('one of ours, then leaving: one chip', await all(), ['Medlar', 'Mela cotogna'])
  await type(field, 'Medlar'); await press('Enter'); expect('twice: said', [(await all()).length, await said(), await page.inputValue(field)], [2, 'Medlar is already there.', ''])
  await type(field, 'ch'); await page.click('[role=option]'); expect('by pointer', await all(), ['Medlar', 'Mela cotogna', 'Champion'])
  await type(field, 'Quin'); await page.click('form > button'); expect('half a word, the button', await sent(), [['Medlar\nMela cotogna\nChampion\nQuin']])
  const active = () => page.evaluate(() => document.activeElement.ariaLabel ?? document.activeElement.name)
  await page.focus('[aria-label="Remove Mela cotogna"]'); await press('Enter'); const a = await active(); await press('Enter'); const b = await active(); await press('Enter')
  expect('removing: middle, last, only', [a, b, await active(), await sent()], ['Remove Champion', 'Remove Quin', 'Remove Medlar', []])
  // the manual's sentence: any change adds
  await start(chips.replace('if (!event.isTrusted) done()', 'done()')); await type(field, 'Quin')
  const box = await page.locator('form > button').boundingBox()
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  expect('control, any change: the click is lost', [await all(), await sent()], [['Quin'], []])
  // A word of her own that some suggestion matches: the list was open.
  const press_ = async () => { const b = await page.locator('form > button').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2) }
  await start(); await type(field, 'c'); await press('Enter'); await press_()
  expect('"c", Enter, then the button', [await all(), await sent()], [['c'], [['c']]])
  // Why the textarea is not required: it is judged before `take` runs, and it is hidden.
  await start(chips.replace('name="variety" rows', 'name="variety" required rows')); await type(field, 'Quin'); await press('Escape'); await press_(); await page.waitForTimeout(200)
  expect('with required: nothing sent, nothing said', [await sent(), await said()], [[], ''])
  await page.route('**/combobox.js', (r) => r.abort()); await open(head + chips, false); await type(field, 'Medlar'); await press('Enter', 'Enter'); await type(field, 'Quin'); await page.click('form > button')
  expect('the module never arrives', await sent(), [['Medlar\nQuin']])
})

// Words already in the textarea: a late script, a page sent back, Back. The control holds the words in the chips and drops the textarea.
await probe('chips over a textarea that holds words', async ({ page, blank, engine, expect }) => {
  const { open, press, type, sent } = tools(page, blank), two = ['Medlar', 'Champion'], field = '.chips ~ insufferable-combobox input'
  const [code] = chips.match(/<script type="module">[\s\S]*<\/script>/), body = chips.replace(code, '')
  const lost = cut(code, 'several.hidden = true').replace('several.after(', 'several.replaceWith(').replace('    write(words())\n', "    lines.value = ''; write(words())\n")
  const drawn = () => page.$$eval('.chips li', (l) => l.map((i) => i.firstChild.data))
  const arrive = (script) => page.addScriptTag({ type: 'module', content: script.replace(/<\/?script[^>]*>/g, '') })
  for (const [name, script] of [['printed', code], ['control', lost.replaceAll('lines.form', "document.getElementById('batch')")]]) {
    const held = name === 'printed'
    await open(head + body); await page.fill('#lines', two.join('\n')); await page.focus('form > button'); await arrive(script); await page.waitForSelector('.chips', { state: 'attached' })
    expect(`${name}: the script comes late`, await drawn(), held ? two : [])
    await open(head + cut(body, '></textarea>').replace('aria-describedby="lines-hint"', 'aria-describedby="lines-hint">Medlar\nChampion</textarea>') + script); await page.waitForSelector('.chips', { state: 'attached' })
    expect(`${name}: a page sent back with words`, await drawn(), held ? two : [])
    await page.click('form > button'); expect(`${name}: then the button sends`, await sent(), held ? [['Medlar\nChampion']] : [[]])
    await blank(head + body.replace('method="post" action="/batches"', 'method="get" action="/dev/index.html"') + script)
    await page.waitForFunction(() => customElements.get('insufferable-combobox')); await page.waitForSelector('.chips', { state: 'attached' })
    for (const w of two) { await type(field, w); await press('Escape', 'Enter') }
    await type(field, 'Quin'); await press('Escape'); await page.focus('form > button'); await press('Enter'); await page.waitForURL(/index/); await page.goBack(); await page.waitForSelector('.chips', { state: 'attached' }); await page.waitForTimeout(300)
    expect(`${name}: Back after sending; the half word`, [await drawn(), await page.inputValue(field)], [held ? [...two, 'Quin'] : [], ''])
  }
  // the field with a name of its own: WebKit no longer knows the form
  await blank(head + body.replace('method="post" action="/batches"', 'method="get" action="/dev/index.html"').replace('id="one-more"', 'id="one-more" name="variety"') + code)
  await page.waitForFunction(() => customElements.get('insufferable-combobox')); await page.waitForSelector('.chips', { state: 'attached' })
  for (const w of two) { await type(field, w); await press('Escape', 'Enter') }
  await page.focus('form > button'); await press('Enter'); await page.waitForURL(/index/); await page.goBack(); await page.waitForSelector('.chips', { state: 'attached' }); await page.waitForTimeout(300)
  expect('control, the field has a name: Back after sending', await drawn(), engine === 'webkit' ? [] : two)
  await open(head + body); await type('#lines', 'Medlar'); await arrive(code); await page.waitForTimeout(200)
  await page.keyboard.type('s'); expect('the script comes while she writes: left alone', [await page.inputValue('#lines'), await page.locator('.chips').count()], ['Medlars', 0])
})

await probe('the strict list', async ({ page, blank, expect }) => {
  const { open, press, type, sent } = tools(page, blank)
  const go = async (text, code = strict) => { await open(code, false); await type('#grower', text); await press('Tab'); await page.click('button:not([type=reset])'); return [await sent(), await page.inputValue('#grower')] }
  expect('listed', await go('F.lli Neri (Alba)'), [[['F.lli Neri (Alba)']], 'F.lli Neri (Alba)'])
  expect('unlisted: refused, kept', await go('Quince'), [[], 'Quince'])
  expect('case', await go('monti'), [[], 'monti'])
  const retired = strict.replace('value="Monti"', 'value="Monti" disabled')
  expect('a disabled grower', await go('Monti', retired), [[], 'Monti'])
  const edit = strict.replace('list="growers"', 'list="growers" value="Monti"').replace('<button>Save', '<button type="reset">Undo</button><button>Save')
  const listens = edit.replace("  addEventListener('pageshow'", `  ${recipe.match(/`(grower\.form\.addEventListener\('reset'.*?)`/)[1]}\n$&`)
  for (const [name, code] of [['as the prose adds', listens], ['control, no reset listener', edit]]) {
    await open(code, false); await page.fill('#grower', 'Quince'); await page.click('[type=reset]'); await page.waitForTimeout(50); await page.click('button:not([type=reset])')
    expect(`${name}: a wrong word, Undo, Save`, await sent(), code === listens ? [['Monti']] : [])
  }
})

// The recipe's onCommit against a bare `change`, on the kit's field in a dialog, as the search over commands has it.
await probe('a command typed in full', async ({ page, blank, expect }) => {
  const [onCommit] = chips.match(/  function onCommit[\s\S]*?\n  }\n/)
  const run = "() => { if (field.value !== 'Print') return; field.value = ''; find.close(); ran++ }"
  const start = async (listen) => {
    await blank(`${head}<button commandfor="find" command="show-modal">Find a command</button><dialog id="find"><insufferable-combobox><label>Command <input id="wanted" list="commands"></label><datalist id="commands"><option value="Print"><option value="Print to PDF"></datalist></insufferable-combobox><button commandfor="find" command="close">Close</button></dialog>
      <script type="module">${onCommit}; window.ran = 0; const field = document.getElementById('wanted'), find = document.getElementById('find'); ${listen}</script>`)
    await page.waitForFunction(() => customElements.get('insufferable-combobox') && 'ran' in window)
    await page.click('[commandfor=find]'); await page.focus('#wanted'); await page.keyboard.type('Print')
  }
  const after = () => page.evaluate(() => [ran, document.querySelector('#find').open])
  await start(`onCommit(field, ${run})`); await page.keyboard.press('Tab'); expect('onCommit, Tab: runs nothing', await after(), [0, true])
  await start(`onCommit(field, ${run})`); await page.keyboard.press('Enter'); expect('onCommit, Enter: runs once', await after(), [1, false])
  await start(`onCommit(field, ${run})`); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); expect('onCommit, a suggestion: runs once', await after(), [1, false])
  await start(`field.addEventListener('change', ${run})`); await page.keyboard.press('Tab'); expect('control, a bare change, Tab: it runs', await after(), [1, false])
})
