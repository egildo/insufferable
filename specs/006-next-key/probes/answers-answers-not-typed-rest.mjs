// File input, the autofill hook, and the short catalogue. Each claim about the kit is run without it too.
import { probe } from './browser.mjs'

const file = (name, mimeType = 'image/png') => ({ name, mimeType, buffer: Buffer.from('x') })

await probe('file input', async ({ page, blank, see, expect, ax }) => {
  for (const css of [true, false]) {
    console.log(` -- kit css: ${css}`)
    await blank(`<form id="f"><label id="l">Photographs <input id="x" type="file" name="photos" accept="image/*" multiple required></label><button type="reset">Reset</button></form>`, { css })
    see('layout', await page.evaluate(() => { const r = x.getBoundingClientRect(), s = getComputedStyle(x), b = getComputedStyle(x, '::file-selector-button'); return { labelDisplay: getComputedStyle(l).display, label: l.getBoundingClientRect().toJSON(), input: [r.x, r.y, r.width, r.height], inputFont: s.font, buttonFont: b.font, buttonBorder: b.border, buttonBg: b.backgroundColor } }))
    await page.keyboard.press('Tab')
    see('first Tab lands on', await page.evaluate(() => document.activeElement.id))
    see('focus outline', await page.$eval('#x', (e) => { const s = getComputedStyle(e); return [s.outlineStyle, s.outlineWidth, s.outlineColor, s.outlineOffset].join(' ') }))
    await page.screenshot({ path: `${process.env.SHOTS ?? '/tmp'}/file-${css}-${page.context().browser().browserType().name()}.png`, clip: { x: 0, y: 0, width: 420, height: 90 } })
    for (const key of ['Enter', 'Space']) {
      await page.focus('#x')
      const chooser = page.waitForEvent('filechooser', { timeout: 3000 }).then(() => true, () => false)
      await page.keyboard.press(key)
      see(`${key} opens a chooser`, await chooser)
    }
    const state = () => page.evaluate(() => ({ files: [...x.files].map((f) => f.name), value: x.value, valid: x.validity.valid, missing: x.validity.valueMissing }))
    see('empty', await state())
    see('tree empty', await ax('body'))
    await page.evaluate(() => { window.ev = []; for (const t of ['input', 'change']) x.addEventListener(t, () => ev.push(t)) })
    await page.setInputFiles('#x', [file('one.png'), file('two.png')])
    see('after two', await state())
    see('tree with two', await ax('body'))
    await page.setInputFiles('#x', [file('three.png')])
    expect('a second choice replaces the first', (await state()).files, ['three.png'])
    see('events', await page.evaluate(() => ev))
    await page.setInputFiles('#x', [file('notes.txt', 'text/plain')])
    see('a file outside accept, set by automation', await state())
    await page.click('button[type=reset]')
    see('after reset', await state())
    await blank(`<div style="width:200px"><label>Photographs <input id="x" type="file"></label></div>`, { css })
    await page.setInputFiles('#x', [file('a-very-long-file-name-from-a-camera-export-2026-12-26-final.png')])
    see('in a 200px column, input width', await page.$eval('#x', (e) => e.getBoundingClientRect().width))
  }
})

await probe('autofill, combobox and catalogue', async ({ page, base, blank, see, expect }) => {
  await blank('<input id="x">')
  see('selector support', await page.evaluate(() => ({ autofill: CSS.supports('selector(:autofill)'), webkit: CSS.supports('selector(:-webkit-autofill)'), fieldSizing: CSS.supports('field-sizing', 'content'), fileButton: CSS.supports('selector(::file-selector-button)') })))
  for (const script of [false, true]) {
    await blank(`<insufferable-combobox><input id="x" autocomplete="street-address" list="l" aria-label="Street"></insufferable-combobox><datalist id="l"><option>Via Roma</datalist>${script ? '<script type="module" src="/dist/components/combobox.js"></script>' : ''}`)
    if (script) await page.waitForFunction(() => customElements.get('insufferable-combobox'))
    see(`author's autocomplete, combobox script ${script}`, await page.getAttribute('#x', 'autocomplete'))
  }
  for (const css of [true, false]) {
    console.log(` -- kit css: ${css}`)
    await blank(['email', 'tel', 'url', 'text', 'color', 'hidden'].map((t) => `<label>${t} <input id="${t}" type="${t}" ${t === 'text' ? 'autocomplete="one-time-code" inputmode="numeric" enterkeyhint="done"' : ''}></label>`).join('') + '<label>grow <textarea id="grow" style="field-sizing:content"></textarea></label>', { css })
    see('boxes [display of label, w, h, border colour]', await page.$$eval('input, textarea', (all) => all.map((e) => `${e.id} ${getComputedStyle(e.parentElement).display} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)} ${getComputedStyle(e).borderTopColor}`)))
    see('reflected', await page.$eval('#text', (e) => [e.inputMode, e.enterKeyHint, e.autocomplete]))
    const before = await page.$eval('#grow', (e) => e.getBoundingClientRect().height)
    await page.fill('#grow', 'a\nb\nc\nd\ne\nf')
    see('textarea height, empty then six lines', [before, await page.$eval('#grow', (e) => e.getBoundingClientRect().height)])
  }
  await blank(`<input id="from" value="abcdefghij"><input id="to" maxlength="5"><input id="min" minlength="5"><input id="set" maxlength="3">`)
  await page.$eval('#from', (e) => { e.focus(); e.select() })
  await page.keyboard.press('ControlOrMeta+c')
  await page.focus('#to')
  await page.keyboard.press('ControlOrMeta+v')
  see('paste of ten into maxlength 5', await page.$eval('#to', (e) => ({ value: e.value, tooLong: e.validity.tooLong, message: e.validationMessage })))
  await page.keyboard.type('z')
  see('then one more typed', await page.inputValue('#to'))
  await page.focus('#from'); await page.$eval('#from', (e) => e.select()); await page.keyboard.press('ControlOrMeta+c')
  await page.$eval('#to', (e) => { e.value = ''; e.focus() })
  await page.keyboard.press('ControlOrMeta+v')
  see('control: same paste, maxlength removed', await (async () => { await page.$eval('#to', (e) => { e.removeAttribute('maxlength'); e.value = '' }); await page.keyboard.press('ControlOrMeta+v'); return page.inputValue('#to') })())
  await page.focus('#min')
  await page.keyboard.press('ControlOrMeta+v')
  see('same clipboard into a minlength-only field', await page.inputValue('#min'))
  await page.fill('#min', 'ab')
  see('two typed into minlength 5', await page.$eval('#min', (e) => ({ tooShort: e.validity.tooShort, message: e.validationMessage })))
  see('script sets six into maxlength 3', await page.$eval('#set', (e) => { e.value = 'abcdef'; return { value: e.value, tooLong: e.validity.tooLong } }))
})
