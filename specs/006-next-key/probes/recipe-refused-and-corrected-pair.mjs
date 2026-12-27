// Two answers that disagree, and values that change without an input event.
// BROKEN=1 puts the listener on the second field only; the "first repaired" expect must then FAIL.
import { probe } from './browser.mjs'

const broken = !!process.env.BROKEN
const form = (type, a, b, extra = '') => `<form action="/blank.html">
  <label>First <input name="a" type="${type}" ${a}></label>
  <label>Second <input name="b" type="${type}" ${b} required></label>
  <button>Send</button></form>${extra}`
const custom = (test, where = 'f') => `<script>{const f = document.forms[0], { a, b } = f.elements
  window.check = () => b.setCustomValidity(${test} ? 'These two disagree.' : '')
  ${where}.addEventListener('input', check)}</script>`
const min = `<script>{const f = document.forms[0], { a, b } = f.elements
  window.check = () => { b.min = a.value }
  f.addEventListener('input', check)}</script>`
const before = 'a.value && b.value && b.value < a.value'
const numbers = 'a.value && b.value && +b.value < +a.value'

await probe('pairs', async ({ page, base, blank, see, expect }) => {
  const look = () => page.evaluate(() => {
    const { a, b } = document.forms[0].elements
    const flags = ['valueMissing', 'customError', 'rangeUnderflow', 'stepMismatch'].filter((k) => b.validity[k])
    return `${a.value || '(empty)'} / ${b.value || '(empty)'} | ${flags.join('+') || 'valid'} | "${b.validationMessage}" | red ${b.matches(':user-invalid')}`
  })
  const send = async () => { await page.click('button'); await page.waitForTimeout(250); const q = await page.evaluate(() => location.search); return q || 'refused' }
  const set = (name, value) => page.fill(`[name=${name}]`, value) // fires input, as typing does

  for (const [type, lo, mid, hi, test] of [['date', '2026-10-01', '2026-10-05', '2026-10-10', before], ['number', '1', '5', '10', numbers]]) {
    for (const [way, script] of [['custom', custom(test, broken ? 'b' : 'f')], ['min', min]]) {
      console.log(` -- ${type}, ${way}`)
      await blank(form(type, '', '') + script)
      await set('a', hi); await set('b', mid); see('second wrong', await look()); see('sent', await send())
      await set('a', lo); see('first repaired', await look())
      expect(`${type} ${way}: nothing left on the second`, await page.$eval('[name=b]', (b) => b.validationMessage), '')
      await blank(form(type, '', '') + script)
      await set('a', hi); see('second still empty', await look()); see('sent', await send())
      await set('b', mid); await set('a', ''); see('first emptied', await look())
      await blank(form(type, `value="${lo}"`, `value="${mid}"`) + script)
      await set('a', hi); see('meant to change the first; second prefilled, untouched', await look()); see('sent', await send()); see('after Send', await look())
      // a page that arrives already wrong, and nobody types
      await blank(form(type, `value="${hi}"`, `value="${mid}"`) + script)
      see('arrives wrong, no input: sent', await send())
    }
  }

  console.log(' -- min moves the step base')
  await blank(form('number', '', '') + min)
  await set('a', '1.5'); await set('b', '3'); expect('from 1.5, to 3, step 1: refused for its step', [await page.$eval('[name=b]', (b) => b.validity.stepMismatch), await send()], [true, 'refused'])
  await blank(form('number', '', '')); await set('a', '1.5'); await set('b', '3')
  expect('control, no min: the second is not refused', await page.$eval('[name=b]', (b) => b.validity.valid), true)

  console.log(' -- two addresses, second empty')
  await blank(form('email', '', '') + custom('b.value !== a.value'))
  await set('a', 'a@x.it'); see('missing and different', await look())

  console.log(' -- without an input event')
  const marked = (a, b) => `<form action="/blank.html">
    <label>First <input name="a" type="date" value="${a}"></label>
    <label>Second <input name="b" type="date" value="${b}" aria-invalid="true" aria-describedby="why"></label><small id="why">Before the first.</small>
    <button>Send</button><button type="reset">Clear</button></form>${custom(before)}`
  const state = () => page.evaluate(() => {
    const { a, b } = document.forms[0].elements
    return `${a.value} / ${b.value} | really wrong ${!!(a.value && b.value && b.value < a.value)} | custom ${b.validity.customError} | aria-invalid ${b.getAttribute('aria-invalid')}`
  })
  const submits = () => page.evaluate(() => { window.got = []; document.forms[0].addEventListener('submit', (e) => { e.preventDefault(); got.push('submit') }); document.forms[0].addEventListener('click', (e) => { if (e.target.type === 'submit') got.push('click') }) })
  const enter = async () => { await page.focus('[name=a]'); await page.keyboard.press('Enter'); await page.waitForTimeout(100); return page.evaluate(() => got.join(', ') || 'nothing') }

  await blank(marked('2026-10-10', '2026-10-20'))
  await submits()
  await page.evaluate(() => { document.forms[0].elements.a.value = '2026-10-25' })
  see('script breaks the pair', await state()); see('Send by Enter', await enter())
  await set('b', '2026-10-19'); await page.evaluate(() => { document.forms[0].elements.a.value = '2026-10-01' })
  see('script repairs the pair', await state()); await page.evaluate(() => { got.length = 0 }); see('Send by Enter', await enter())
  await page.evaluate(() => { got.length = 0; document.forms[0].querySelector('button').addEventListener('click', check) })
  see('with the check on the button click, Send by Enter', await enter()); see('state', await state())

  await blank(marked('2026-10-10', '2026-10-20'))
  await set('b', '2026-10-05'); see('typed wrong', await state())
  await page.click('button[type=reset]'); await page.waitForTimeout(100); see('after reset', await state())
  await submits(); see('Send by Enter', await enter())

  for (const way of ['reload', 'Back']) {
    for (const [what, value] of [['typed wrong', '2026-10-05'], ['typed right', '2026-10-25']]) {
      await blank(marked('2026-10-10', '2026-10-20'))
      await set('b', value)
      if (way === 'reload') await page.reload()
      else { await page.goto(`${base}/dev/demo.html`); await page.goBack() }
      await page.waitForTimeout(400)
      see(`${what}, then ${way}`, await state())
      await submits(); see('Send by Enter', await enter())
    }
  }

  console.log(' -- the same check again at pageshow')
  await blank(marked('2026-10-10', '2026-10-20') + '<script>addEventListener("pageshow", () => setTimeout(check))</script>')
  await set('b', '2026-10-05'); await page.reload(); await page.waitForTimeout(400)
  see('typed wrong, reload', await state())
})
