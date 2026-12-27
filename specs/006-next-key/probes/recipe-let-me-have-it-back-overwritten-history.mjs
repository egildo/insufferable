// Reset and what a copy brings back; one history for the document, the button answer, and the studio's guard.
import { probe } from './browser.mjs'

const undo = 'Meta+z'
const form = `<form id="f">
  <input name="text" value="130,72"> <textarea name="area">note</textarea>
  <select name="sel"><option>pt</option><option>px</option></select>
  <label><input type="checkbox" name="box" checked> box</label>
  <label><input type="checkbox" name="off" checked> off</label>
  <label><input type="radio" name="r" value="a" checked> a</label><label><input type="radio" name="r" value="b"> b</label>
  <input type="checkbox" name="mix">
  <button type="reset">Reset</button> <button type="button" id="back">Put mine back</button></form>`

await probe('overwritten: reset and history', async ({ page, engine, blank, see, expect }) => {
  const k = page.keyboard
  const state = () => page.evaluate(() => {
    const e = document.getElementById('f').elements
    return `text=${e.text.value} area=${e.area.value} sel=${e.sel.value} box=${+e.box.checked} off=${+e.off.checked} r=${e.r.value} mix=${e.mix.indeterminate ? 'mixed' : +e.mix.checked} invalid=${e.text.getAttribute('aria-invalid')} custom="${e.text.validationMessage}"`
  })
  const fill = async () => {
    await blank(form)
    await page.evaluate(() => { const m = document.getElementById('f').elements.mix; m.indeterminate = true })
    await page.click('[name=area]'); await k.press('Meta+a'); await k.type('my note')
    await page.selectOption('[name=sel]', 'px'); await page.click('[name=box]'); await page.click('[value=b]')
    // unticked by the person, ticked by default: the box a FormData copy says nothing about
    await page.click('[name=text]'); await k.press('Meta+a'); await k.type('1405,0')
    await page.evaluate(() => { const t = document.getElementById('f').elements.text; t.setAttribute('aria-invalid', 'true'); t.setCustomValidity('Two decimals') })
  }

  await fill(); const mine = await state(); see('4 the person\'s answers', mine)
  await page.click('[type=reset]'); see('4 after reset', await state())
  await k.press(undo); see('4 undo, focus where the press left it', await state())
  await page.focus('[name=text]'); await k.press(undo); see('4 undo in the text field', await state())
  await page.focus('[name=area]'); await k.press(undo); see('4 undo in the textarea', await state())

  // the least script
  for (const how of ['fields', 'FormData']) {
    await fill()
    await page.evaluate((how) => {
      const f = document.getElementById('f')
      let kept
      f.addEventListener('reset', (e) => {
        if (e.defaultPrevented) return
        kept = how === 'fields' ? [...f.elements].map((el) => [el, el.value, el.checked, el.indeterminate]) : new FormData(f)
        window.kept = how === 'fields' ? null : [...kept]
      })
      document.getElementById('back').onclick = () => {
        if (how === 'fields') for (const [el, value, checked, mixed] of kept) { if (el.localName === 'button') continue; el.value = value; if ('checked' in el) { el.checked = checked; el.indeterminate = mixed } }
        else for (const [name, value] of kept) { const el = f.elements[name]; if (el.type === 'checkbox') el.checked = true; else el.value = value }
      }
    }, how)
    await page.click('[type=reset]')
    if (how === 'FormData') see('4 what FormData held', await page.evaluate(() => window.kept))
    await page.click('#back')
    see(`4 put back from ${how}`, await state())
    if (how === 'fields') expect('4 all answers return', await state(), mine)
  }
  await fill()
  await page.evaluate(() => document.getElementById('f').addEventListener('reset', (e) => e.preventDefault()))
  await page.click('[type=reset]')
  expect('4 control: a cancelled reset changes nothing', await state(), mine)

  // 5. one history
  const doc = `<input id="a"> <input id="b"> <label><input type="checkbox" id="c"> paid</label>
    <ul id="l"><li>Quince paste <button id="x">Take off</button></li></ul> <button id="u" disabled>Undo</button>`
  const s = () => page.evaluate(() => `a="${a.value}" b="${b.value}" c=${+c.checked} row=${l.children.length} @${document.activeElement.id || 'body'}`)
  const work = async () => {
    await page.click('#a'); await k.type('alpha'); await page.click('#b'); await k.type('bravo'); await page.click('#c'); await page.click('#x')
  }
  const oneHistory = () => {
    const done = [], last = new Map()
    const field = (el) => el.matches?.('input:not([type=checkbox]), textarea')
    const commit = (el) => {
      const was = last.get(el)
      if (was !== undefined && was !== el.value) { done.push(() => { el.value = was; last.set(el, was); el.focus() }); last.set(el, el.value) }
    }
    addEventListener('focusin', (e) => { if (field(e.target)) last.set(e.target, e.target.value) })
    addEventListener('change', (e) => {
      const el = e.target
      if (field(el)) commit(el)
      else done.push(() => { el.checked = !el.checked })
    })
    x.onclick = () => { const row = x.closest('li'), next = row.nextSibling; row.remove(); done.push(() => l.insertBefore(row, next)) }
    const back = (e) => {
      e.preventDefault()
      if (field(document.activeElement)) commit(document.activeElement)
      done.pop()?.()
    }
    addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.isComposing && e.key.toLowerCase() === 'z') back(e) })
    addEventListener('beforeinput', (e) => { if (e.inputType === 'historyUndo') back(e) })
  }
  await blank(doc); await page.evaluate(oneHistory); await work()
  see('5 one history: done', await s())
  for (let i = 1; i <= 5; i++) { await k.press(undo); see(`  undo ${i}`, await s()) }
  await blank(doc); await page.evaluate(oneHistory)
  await page.click('#a'); await k.type('alpha'); await page.click('#b'); await page.click('#a'); await k.press('End'); await k.type(' qui')
  see('5 half typed word', await s()); await k.press(undo); see('  undo', await s()); await k.press(undo); see('  undo', await s())
  await blank(doc); await page.evaluate(oneHistory); await work(); await page.click('#a')
  await page.evaluate(() => document.execCommand('undo')); see('5 execCommand(undo), standing in for the Edit menu', await s())

  // the lesser answer: native in the fields, a button that names what it will undo
  const button = () => {
    x.onclick = () => {
      const row = x.closest('li'), next = row.nextSibling; row.remove()
      u.textContent = 'Undo: Quince paste taken off'; u.disabled = false
      u.onclick = () => { l.insertBefore(row, next); u.textContent = 'Undo'; u.disabled = true }
    }
  }
  const guard = () => addEventListener('beforeinput', (e) => { if (/^history(Undo|Redo)$/.test(e.inputType) && !e.composedPath()[0].matches(':focus')) { e.preventDefault(); e.stopImmediatePropagation() } }, { capture: true })
  const log = () => addEventListener('beforeinput', (e) => { if (/^history/.test(e.inputType)) (window.sent ??= []).push(`${e.composedPath()[0].id}${e.composedPath()[0].matches(':focus') ? ' focused' : ' unfocused'}`) }, { capture: true })
  const sent = () => page.evaluate(() => (window.sent ?? []).splice(0).join(', ') || 'no event')
  const press = async (label) => { await k.press(undo); see(`    ${label}`, `${await s()} [${await sent()}]`) }
  for (const guarded of [false, true]) {
    const open = async () => { await blank(doc); await page.evaluate(button); await page.evaluate(log); if (guarded) await page.evaluate(guard) }
    const name = guarded ? 'with the guard' : 'button, no guard'
    await open(); await page.click('#a'); await k.type('alpha'); await page.click('#b'); await k.type('bravo'); await page.click('#x')
    see(`5 ${name}: typed a, b, row off`, await s()); await press('undo 1'); await press('undo 2')
    await page.click('#u'); see('    button', await s())
    await open(); await page.click('#a'); await k.type('alpha'); await page.click('#b'); await k.type('bravo')
    see(`5 ${name}: b focused, undo three times`, await s()); await press('undo 1'); await press('undo 2'); await press('undo 3')
    await open(); await page.click('#a'); await k.type('alpha'); await page.click('#b'); await k.type('bravo'); await page.click('#a')
    see(`5 ${name}: typed a then b, back in a`, await s()); await press('undo 1'); await press('undo 2'); await press('undo 3')
    await open(); await page.click('#a'); await k.type('alpha'); await page.evaluate(() => document.activeElement.blur())
    see(`5 ${name}: typed a, focus left`, await s()); await press('undo 1')
  }
})
