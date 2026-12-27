// The value the combobox leaves: composition, accents, a strict list, duplicate options, and the bare datalist after removal.
import { probe } from './browser.mjs'

const opt = (v, text) => `<option value="${v}">${text ?? ''}</option>`
const form = (opts, { combo = true, attrs = 'empty="No matches"' } = {}) => `
<form>${combo ? `<insufferable-combobox ${attrs}>` : ''}<label>Fruit <input list="fruit" name="fruit"></label><datalist id="fruit">${opts.map((o) => opt(...[o].flat())).join('')}</datalist>${combo ? '</insufferable-combobox>' : ''}<button>Send</button></form>
<script>
  window.log = []
  for (const type of ['input', 'change']) document.addEventListener(type, (e) => log.push(type + ':' + e.target.value))
  document.addEventListener('keydown', (e) => log.push('keydown:' + e.key + (e.isComposing ? ' composing' : '')), true)
  for (const type of ['compositionstart', 'compositionend']) document.addEventListener(type, (e) => log.push(type + ':' + e.data))
  document.addEventListener('submit', (e) => { e.preventDefault(); log.push('submit:' + new FormData(e.target).get('fruit')) })
</script>
<script type="module" src="/dist/components/combobox.js"></script>`

const log = (page) => page.evaluate(() => log.splice(0))
const shown = (page) => page.evaluate(() => [...document.querySelectorAll('[role=option]')].map((o) => o.textContent))

await probe('combobox: values', async ({ page, engine, blank, see, expect }) => {
  const open = async (opts, o) => { await blank(form(opts, o)); await page.waitForFunction(() => customElements.get('insufferable-combobox')); await page.locator('input').focus() }
  const press = async (...keys) => { for (const k of keys) await page.keyboard.press(k) }
  const value = () => page.inputValue('input')
  const fruit = ['Momo', 'Mombin']

  // 1. composition
  if (engine === 'chromium') {
    const cdp = await page.context().newCDPSession(page)
    const compose = (text) => cdp.send('Input.imeSetComposition', { text, selectionStart: text.length, selectionEnd: text.length })
    for (const key of ['ArrowDown', 'Enter', 'Escape']) {
      await open(fruit); await compose('mo'); await press('ArrowDown'); await log(page)
      await press(key); const after = await value(); await cdp.send('Input.insertText', { text: 'もも' })
      see(`CDP composing 'mo', option active, then ${key}`, { afterKey: after, afterCommit: await value(), events: await log(page) })
    }
    await open(fruit); await compose('mo'); see('CDP composing, list', await shown(page))
    await cdp.send('Input.insertText', { text: 'もも' }); see('  committed', { value: await value(), shown: await shown(page) })
  } else {
    await open(fruit); await page.keyboard.type('mo'); await press('ArrowDown'); await log(page)
    await page.evaluate(() => document.querySelector('input').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true })))
    see('SYNTHETIC keydown Enter with isComposing', { value: await value(), events: await log(page) })
  }

  // 2. accents and case
  const names = ['Pèsca', 'Pe\u0300ra', 'Straße', 'İnjir', 'Diyarbakır ayvası', 'Mela cotogna', 'Søt eple']
  await open(names)
  for (const q of ['pesca', 'pe\u0300sca', 'PÈSCA', 'pèra', 'strasse', 'straße', 'STRASSE', 'injir', 'İNJİR', 'diyarbakir', 'DIYARBAKIR', 'cotogna', 'sot']) {
    await page.fill('input', q); see(`query ${JSON.stringify(q)}`, await shown(page))
  }

  // 3. strict: setCustomValidity on the field, set from one event or another
  for (const when of ['input', 'change']) {
    const strict = async () => { await open(['Champion', 'Vranja']); await page.evaluate((when) => {
      const input = document.querySelector('input'), listed = () => [...document.querySelector('datalist').options].map((o) => o.value)
      input.addEventListener(when, () => input.setCustomValidity(!input.value || listed().includes(input.value) ? '' : 'Choose a listed fruit'))
    }, when); await log(page) }
    const result = async () => ({ value: await value(), valid: await page.evaluate(() => document.querySelector('input').validity.valid), sent: (await log(page)).filter((l) => l.startsWith('submit')) })
    await strict(); await page.keyboard.type('Quince'); await press('Enter'); see(`${when}: unlisted, Enter`, await result())
    await strict(); await page.keyboard.type('champion'); await press('Escape', 'Enter'); see(`${when}: differs by case only`, await result())
    await strict(); await page.keyboard.type('ch'); await press('ArrowDown', 'Enter'); await page.keyboard.type('x'); await press('Escape', 'Enter'); see(`${when}: chosen, then edited`, await result())
    await strict(); await page.keyboard.type('Quince'); await press('Enter'); await press('Escape', 'Escape'); see(`${when}: refused, then emptied by Escape`, await result())
    await strict(); await page.keyboard.type('zz'); await press('Enter'); await page.fill('input', ''); await page.keyboard.type('vr'); await press('ArrowDown'); await press('Enter'); await press('Enter'); see(`${when}: refused, then a choice, Enter`, await result())
  }

  // 4. same text with two values; same value twice
  for (const [name, opts] of [['one text, two values', [['q-1', 'Champion'], ['q-2', 'Champion']]], ['one value twice', ['Champion', 'Champion']]]) {
    await open(opts); await page.keyboard.type('ch'); const list = await shown(page); await press('ArrowDown', 'ArrowDown', 'Enter'); see(name, { list, field: await value() })
  }

  // 5. the field after the element is unwrapped: does the platform's list come back?
  for (const combo of [true, false]) {
    await open(['Champion', 'Chinese quince'], { combo })
    if (combo) await page.evaluate(() => { const el = document.querySelector('insufferable-combobox'); el.replaceWith(...el.children) })
    await page.locator('input').focus(); await page.keyboard.type('ch'); await press('ArrowDown', 'Enter')
    see(combo ? 'unwrapped field, ch Down Enter' : 'control: never wrapped', { value: await value(), autocomplete: await page.getAttribute('input', 'autocomplete') })
  }

  // 6. the bare datalist and a late reply, a second Enter
  await open(['Champion', 'Chinese quince'], { combo: false }); await page.keyboard.type('ch'); await press('ArrowDown'); await log(page)
  await page.evaluate(() => document.querySelector('datalist').append(new Option('Cherry')))
  await press('Enter'); see('bare, late reply, Enter', { value: await value(), events: await log(page) })
  await press('Enter'); see('  Enter again', { value: await value(), events: await log(page) })
})

// What the bare datalist matches, readable only where Down and Enter drive its popup (WebKit, as the control above shows).
await probe('bare datalist: matching', async ({ page, blank, see }) => {
  for (const q of ['Pè', 'pe', 'PÈ', 'pe\u0300', 'Stras', 'Straß', 'strass', 'Diyarbakir', 'Diyarbakır', 'cotogna', 'Mela']) {
    await blank('<input list="f"><datalist id="f"><option value="Pèsca"><option value="Straße"><option value="Diyarbakır"><option value="Mela cotogna"></datalist>')
    await page.locator('input').focus(); await page.keyboard.type(q)
    await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter')
    see(`query ${JSON.stringify(q)} leaves`, await page.inputValue('input'))
  }
}, { engines: ['webkit'] })
