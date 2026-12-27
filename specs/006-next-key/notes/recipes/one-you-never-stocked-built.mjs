import { probe } from '../../probes/browser.mjs'

const url = '/specs/006-next-key/notes/recipes/one-you-never-stocked-built.html'

await probe('never stocked, built from the recipe', async ({ page, base, engine, see, expect }) => {
  let sent = []
  await page.route(/\/(batches|deliveries)$/, (route) => { sent.push(decodeURIComponent(route.request().postData().replace(/\+/g, ' '))); route.fulfill({ status: 204 }) })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const fresh = async () => { sent = []; await page.goto('about:blank'); await page.goto(base + url); await page.waitForFunction(() => customElements.get('insufferable-combobox')) }
  const wait = (ms = 250) => page.waitForTimeout(ms)
  const value = (sel) => page.inputValue(sel)
  const click = async (sel) => { // a real pointer at the button's centre, whatever lies over it
    const el = page.locator(sel); await el.scrollIntoViewIfNeeded(); const b = await el.boundingBox()
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await wait()
  }
  const at = (sel) => page.locator(sel).evaluate((el) => { el.scrollIntoView({ block: 'center' }); const r = el.getBoundingClientRect(); const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return hit === el ? 'the button' : `${hit.tagName} ${hit.textContent.trim().slice(0, 60)}` })
  const V = '#add input[name=variety]', B = '#add > button'

  await fresh()
  expect('page errors on load', errors, [])
  await page.fill(V, ''); await page.locator(V).pressSequentially('Medlar'); await page.keyboard.press('Tab'); await wait()
  expect('short list, Medlar, Tab: sent', sent, [])
  expect('  word', await value(V), 'Medlar')
  await page.focus(V); await click(B)
  expect('short list, click the button: sent', sent, ['variety=Medlar'])

  await fresh(); await page.locator(V).pressSequentially('pesca'); await wait()
  see('pesca finds', await page.locator('#add [role=option]').allTextContents())
  see('  spoken', await page.locator('#add insufferable-combobox').evaluate((e) => [...e.querySelectorAll('[role=status],[aria-live]')].map((n) => n.textContent)))
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await wait()
  expect('Enter on a suggestion sends nothing', sent, [])
  expect('  field', await value(V), 'Pèsca')

  // the dialog and the late list
  const L = '#variety', LB = '#late button:not([type])'
  const open = async () => { await click('#opener') }
  const isOpen = () => page.evaluate(() => document.getElementById('catalogue').open)
  await fresh(); await open(); await page.locator(L).pressSequentially('ch'); await wait()
  await page.keyboard.press('Escape'); await wait(); expect('dialog after first Escape', await isOpen(), true)
  await page.keyboard.press('Escape'); await wait(); expect('dialog after second Escape', await isOpen(), false)
  await open(); expect('word on reopening', await value(L), 'ch'); see('  expanded on reopening', await page.getAttribute(L, 'aria-expanded'))

  await fresh(); await open(); await page.evaluate(() => { window.delays = { c: 900, ch: 50 } })
  await page.locator(L).pressSequentially('ch', { delay: 30 }); await wait(); await page.keyboard.press('ArrowDown'); await wait(1000); await page.keyboard.press('Enter'); await wait()
  expect('late: Down, the answer to c lands, Enter: field', await value(L), 'Champion')
  expect('  sent', sent, [])

  await fresh(); await open(); await page.evaluate(() => { window.delays = { Qu: 3000 } })
  await page.locator(L).pressSequentially('Qu'); await wait(); await page.keyboard.press('Enter'); await wait()
  expect('late: Enter while still looking sends the word', sent, ['variety=Qu'])

  for (const word of ['Medlar', 'ch']) {
    await fresh(); await open(); await page.locator(L).pressSequentially(word); await wait(500)
    see(`late, ${word}: what is at the button's centre`, await at(LB))
    await click(LB)
    see(`  one click on the button sends`, sent); see('  dialog open', await isOpen()); see('  field', await value(L))
  }
  await fresh(); await open(); await page.locator(L).pressSequentially('Medlar'); await wait(500); await page.keyboard.press('Tab'); await wait(); await page.keyboard.press('Enter'); await wait()
  see('late, Medlar, Tab, Enter on the button sends', sent)

  await fresh(); await open(); await page.evaluate(() => { window.search = () => Promise.reject(new Error('no')) }); await page.locator(L).pressSequentially('Medlar'); await wait()
  see('search fails, line', await page.textContent('#said')); see('  at the button', await at(LB))

  // composition
  await fresh(); await page.focus(V)
  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page)
    await page.locator(V).pressSequentially('Mo')
    await cdp.send('Input.imeSetComposition', { text: 'もも', selectionStart: 2, selectionEnd: 2 })
    await wait(); see('composing: field', await value(V))
    for (const key of ['ArrowDown', 'Enter']) await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code: key, windowsVirtualKeyCode: 229 })
    await cdp.send('Input.insertText', { text: 'もも' }); await wait()
    expect('after accepting', await value(V), 'Moもも'); see('  sent', sent)
  } else {
    await page.locator(V).pressSequentially('a'); await wait()
    await page.locator(V).evaluate((el) => { for (const key of ['ArrowDown', 'Enter']) el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, isComposing: true })) })
    expect('made-up composing Down, Enter: field', await value(V), 'a')
  }

  // chips
  const C = '#batch input[name=variety]:not([type=hidden])', CB = '#batch > button'
  const chips = () => page.$$eval('.chips li input', (all) => all.map((i) => i.value))
  await fresh(); await page.locator(C).pressSequentially('Medlar')
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Enter'); await wait(100) }
  expect('chips: Medlar, Enter thrice', await chips(), ['Medlar']); expect('  sent', sent, [])
  see('  said', await page.textContent('#chips-said'))
  await page.locator(C).pressSequentially('Quin'); see('  at the button', await at(CB)); await click(CB)
  see('chips: Quin, one click sends', sent)

  await fresh(); await page.locator(C).pressSequentially('Vra'); await wait(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await wait()
  expect('chips: Down, Enter', await chips(), ['Vranja']); expect('  field', await value(C), '')
  await page.locator(C).pressSequentially('pes'); await wait(); await click('#batch [role=option]:visible')
  expect('chips: pointer on a suggestion', await chips(), ['Vranja', 'Pèsca'])
  await page.keyboard.press('Tab'); await wait(); expect('  after Tab', await chips(), ['Vranja', 'Pèsca'])
  await click('button[aria-label="Remove Vranja"]')
  expect('  remove first: chips', await chips(), ['Pèsca'])
  see('  focus', await page.evaluate(() => document.activeElement.getAttribute('aria-label')))
  see('  said after removing', await page.textContent('#chips-said'))
  see('  looks', await page.$eval('.chips', (u) => [getComputedStyle(u).listStyleType, getComputedStyle(u).display, getComputedStyle(u).paddingInlineStart]))

  // strict
  const G = '#grower', GB = '#delivery > button'
  for (const word of ['Quince', 'monti', 'Monti']) {
    await fresh(); await page.locator(G).pressSequentially(word); await wait()
    see(`strict ${word}: at the button`, await at(GB))
    await page.keyboard.press('Enter'); await wait()
    see(`  Enter sends`, sent); see('  message', await page.$eval(G, (i) => i.validationMessage)); see('  field', await value(G))
    await click(GB); see('  then a click: all sent', sent)
  }
  await fresh(); await page.locator(G).pressSequentially('neri'); await wait(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await wait()
  expect('strict: chosen is valid', await page.$eval(G, (i) => i.validationMessage), '')

  // change heard twice
  await fresh(); await page.evaluate(() => { window.heard = []; document.querySelector('#add input').addEventListener('change', (e) => heard.push(e.isTrusted)) })
  await page.locator(V).pressSequentially('Vra'); await wait(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); await wait(); await page.keyboard.press('Tab'); await wait()
  see('change after choose and leave (isTrusted)', await page.evaluate(() => heard))
  expect('page errors in all', errors, [])
}, { viewport: { width: 800, height: 900 } })

await probe('never stocked, no script', async ({ page, base, see, expect }) => {
  let sent = []
  await page.route(/\/(batches|deliveries)$/, (route) => { sent.push(decodeURIComponent(route.request().postData().replace(/\+/g, ' '))); route.fulfill({ status: 204 }) })
  await page.goto(base + url)
  await page.fill('#lines', 'Medlar\nChampion'); await page.click('#batch > button'); await page.waitForTimeout(300)
  expect('textarea is sent', sent, ['variety=Medlar\r\nChampion'])
  see('list attribute kept', await page.getAttribute('#add input', 'list'))
}, { javaScriptEnabled: false })

await probe('never stocked, built: second look', async ({ page, base, engine, see, expect }) => {
  let sent = []
  await page.route(/\/(batches|deliveries)$/, (route) => { sent.push(decodeURIComponent(route.request().postData().replace(/\+/g, ' '))); route.fulfill({ status: 204 }) })
  const fresh = async () => { sent = []; await page.goto('about:blank'); await page.goto(base + url); await page.waitForFunction(() => customElements.get('insufferable-combobox')) }
  const wait = (ms = 300) => page.waitForTimeout(ms)
  const V = '#add input[name=variety]', L = '#variety', LB = '#late button:not([type])'
  const click = async (sel) => { const b = await page.locator(sel).boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await wait() }

  // the late field outside a dialog, as "give the form this field" reads; then the control: the same without the empty line
  for (const line of [true, false]) {
    await fresh()
    await page.evaluate(() => { const form = document.getElementById('late'); document.querySelector('main').prepend(form) })
    await wait()
    if (!line) await page.evaluate(() => { const c = document.querySelector('#late insufferable-combobox'); const set = c.setAttribute.bind(c); c.setAttribute = (n, v) => n === 'empty' || set(n, v) })
    await page.locator(L).pressSequentially('Medlar'); await wait(500); await click(LB)
    expect(`late field, no dialog, ${line ? 'with' : 'without'} the empty line: one click sends`, sent, line ? [] : ['variety=Medlar'])
    if (line) { await click(LB); see('  a second click sends', sent) }
  }

  // an answer that lands after the list was dismissed
  for (const key of ['Escape', 'Tab']) {
    await fresh(); await click('#opener'); await page.evaluate(() => { window.delays = { ch: 700 } })
    await page.locator(L).pressSequentially('ch'); await wait(100); await page.keyboard.press(key); await wait(100)
    see(`${key} while still looking: expanded`, await page.getAttribute(L, 'aria-expanded'))
    await wait(900); see('  after the answer: expanded', await page.getAttribute(L, 'aria-expanded'))
    see('  focus', await page.evaluate(() => document.activeElement.id || document.activeElement.textContent.trim()))
  }

  // strict: a wrong word, then a suggestion taken with the pointer
  await fresh(); await page.locator('#grower').pressSequentially('ner'); await wait(); await click('#delivery [role=option]:visible')
  expect('strict: taken with the pointer', [await page.inputValue('#grower'), await page.$eval('#grower', (i) => i.validationMessage)], ['F.lli Neri (Alba)', ''])

  // the second road's "Use onCommit" on a jump field that is in no form and no dialog
  see('onCommit outside a form or dialog', await page.evaluate(() => { const f = document.createElement('input'); document.body.append(f); try { f.closest('form, dialog').addEventListener('keydown', () => {}); return 'runs' } catch (e) { return e.message } }))

  // composition as the proof table words it, with and without the listener. The recipe's list has nothing matching "mo", so "Momo" is added.
  for (const listener of [true, false]) {
    await fresh(); await page.evaluate(() => document.getElementById('stock').append(new Option('Momo'))); await page.focus(V)
    // the listener is taken out by shadowing the test it reads, on this page only
    if (!listener) await page.evaluate(() => { Event.prototype.stopPropagation = function () {} })
    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page)
      await cdp.send('Input.imeSetComposition', { text: 'mo', selectionStart: 2, selectionEnd: 2 }); await wait()
      see(`listener ${listener}: composing mo, list`, await page.locator('#add [role=option]:visible').allTextContents())
      for (const key of ['ArrowDown', 'Enter']) await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code: key, windowsVirtualKeyCode: 229 })
      await cdp.send('Input.insertText', { text: 'もも' })
    } else {
      await page.locator(V).pressSequentially('mo'); await wait()
      await page.locator(V).evaluate((el) => { for (const key of ['ArrowDown', 'Enter']) el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, isComposing: true })) })
    }
    await wait()
    see(`listener ${listener}: field`, await page.inputValue(V))
  }
}, { viewport: { width: 800, height: 900 } })
