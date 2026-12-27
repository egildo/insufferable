// Read-only, disabled, output, code and data holding one reference number; then a password reveal button. Each with and without the kit's stylesheet.
import { probe } from './browser.mjs'

const refs = `<form id="f">
<label>Editable <input id="edit" name="edit" value="AB-1234-XY"></label>
<label>Read-only <input id="ro" name="ro" value="AB-1234-XY" readonly></label>
<label>Disabled <input id="dis" name="dis" value="AB-1234-XY" disabled></label>
<p>Output <output id="out" name="out">AB-1234-XY</output></p>
<p>Code <code id="code">AB-1234-XY</code></p>
<p>Data <data id="data" value="1234">AB-1234-XY</data></p>
<button id="go">Send</button></form>`

await probe('copy: read-only and friends', async ({ page, blank, see, expect, ax }) => {
  for (const css of [true, false]) {
    console.log(` -- kit css: ${css}`)
    await blank(refs, { css })
    const style = (id) => page.$eval('#' + id, (e) => { const s = getComputedStyle(e); return [s.color, s.backgroundColor, s.borderTopColor, s.borderTopStyle, s.cursor].join(' | ') })
    for (const id of ['edit', 'ro', 'dis']) see(`style ${id}`, await style(id))
    // The same field, switched in place, so position cannot change the pixels.
    const shot = async () => (await page.locator('#edit').screenshot()).toString('base64')
    const edit = await shot()
    await page.$eval('#edit', (e) => { e.readOnly = true })
    expect('readonly pixels identical to editable, at rest', await shot() === edit, true)
    await page.$eval('#edit', (e) => { e.readOnly = false; e.disabled = true })
    expect('control: disabled pixels identical to editable', await shot() === edit, false)
    await page.$eval('#edit', (e) => { e.disabled = false })
    const stops = []
    for (let i = 0; i < 5; i++) { await page.keyboard.press('Tab'); stops.push(await page.evaluate(() => document.activeElement.id || document.activeElement.tagName)) }
    see('Tab stops in order', stops)
    for (const id of ['edit', 'ro', 'dis']) {
      await page.evaluate(() => { document.activeElement.blur(); getSelection().removeAllRanges(); for (const i of document.querySelectorAll('input')) i.setSelectionRange(0, 0) })
      await page.locator('#' + id).click({ clickCount: 3, force: true })
      const pointer = await page.$eval('#' + id, (e) => e.value.slice(e.selectionStart, e.selectionEnd))
      await page.$eval('#' + id, (e) => { e.setSelectionRange(0, 0); e.focus() })
      await page.keyboard.press('ControlOrMeta+a')
      const keys = await page.$eval('#' + id, (e) => ({ focused: document.activeElement === e, selected: e.value.slice(e.selectionStart, e.selectionEnd) }))
      see(`select ${id}`, { pointer, keys })
    }
    for (const id of ['out', 'code', 'data']) {
      await page.evaluate(() => getSelection().removeAllRanges())
      await page.locator('#' + id).click({ clickCount: 3 })
      see(`pointer triple click ${id} selects`, await page.evaluate(() => getSelection().toString().trim()))
    }
    see('tree', await ax('form'))
    see('FormData', await page.$eval('#f', (f) => [...new FormData(f)].map((p) => p.join('='))))
    see('willValidate', await page.$$eval('input, output', (all) => all.map((e) => `${e.id}:${e.willValidate}`)))
    for (const [what, attr] of [['readonly', 'readonly'], ['disabled', 'disabled'], ['control editable', '']]) {
      await blank(`<form id="f"><label>Ref <input id="x" name="x" required ${attr}></label><button>Send</button></form>`, { css })
      const got = await page.evaluate(() => { let sent = false; f.addEventListener('submit', (e) => { sent = true; e.preventDefault() }); f.requestSubmit(); return { sent, invalid: x.matches(':invalid') } })
      see(`empty required, ${what}`, got)
    }
  }
})

await probe('reveal: what survives a type switch', async ({ page, blank, see, ax, engine }) => {
  for (const css of [true, false]) {
    console.log(` -- kit css: ${css}`)
    for (const how of ['script, field focused', 'mouse click on button', 'click, button cancels mousedown', 'keyboard on button']) {
      await blank(`<form><label>Password <input id="p" type="password" autocomplete="current-password" value=""></label><button type="button" id="b" aria-pressed="false">Show password</button></form>`, { css })
      await page.evaluate((cancel) => {
        b.onclick = () => { const show = p.type === 'password'; p.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', show) }
        if (cancel) b.onmousedown = (e) => e.preventDefault()
      }, how.includes('cancels'))
      await page.locator('#p').click()
      await page.keyboard.type('invented words')
      await page.$eval('#p', (e) => e.setSelectionRange(3, 7))
      const state = () => page.evaluate(() => ({ type: p.type, value: p.value, sel: [p.selectionStart, p.selectionEnd], focus: document.activeElement.id || document.activeElement.tagName }))
      const out = []
      for (let turn = 0; turn < 2; turn++) {
        if (how.startsWith('script')) await page.evaluate(() => b.onclick())
        else if (how.startsWith('keyboard')) { await page.focus('#b'); await page.keyboard.press(turn ? 'Space' : 'Enter') }
        else await page.click('#b')
        out.push(await state())
      }
      see(how, out)
      await page.focus('#p')
      see(`${how}: after returning focus to the field`, await state())
    }
  }
  // Where the next letter lands, when the switch leaves focus in the field.
  for (const how of ['script, timer', 'key pressed in the field', 'click, mousedown cancelled', 'click, mousedown cancelled, selection put back', 'click, mousedown cancelled, put back a frame later']) {
    await blank(`<label>Password <input id="p" type="password"></label><button type="button" id="b">Show password</button>`)
    await page.evaluate((how) => {
      const flip = () => { const sel = [p.selectionStart, p.selectionEnd]; p.type = p.type === 'password' ? 'text' : 'password'; if (how.endsWith('back')) p.setSelectionRange(...sel); if (how.endsWith('later')) requestAnimationFrame(() => p.setSelectionRange(...sel)) }
      b.onclick = flip
      b.onmousedown = (e) => e.preventDefault()
      p.onkeydown = (e) => { if (e.key === 'F2') flip() }
    }, how)
    await page.locator('#p').click()
    await page.keyboard.type('abcdef')
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft')
    if (how.startsWith('script')) await page.evaluate(() => new Promise((done) => setTimeout(() => { b.onclick(); done() }, 50)))
    else if (how.startsWith('key')) await page.keyboard.press('F2')
    else await page.click('#b')
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
    await page.keyboard.type('X')
    see(`${how}: abc|def then X (${engine})`, await page.inputValue('#p'))
  }
  await blank(`<button type="button" aria-pressed="true">Show password</button> <button type="button">Hide password</button>`)
  see('names in the tree', await ax('body'))
}, {})
