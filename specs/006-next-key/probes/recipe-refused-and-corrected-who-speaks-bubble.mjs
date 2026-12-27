// How long the headless Chromium bubble stays when nobody does anything, and that it goes at one typed letter.
// Five candidates for "who holds the words" on one small form: browser alone, a red hint, sentences in the HTML, a script beside the bubble, a script instead of it.
import { probe } from './browser.mjs'
const shots = (process.env.TMPDIR ?? '/tmp/') + 'insufferable-who-speaks'

const css = `form{display:grid;gap:1rem;max-inline-size:24rem;padding:1rem}form div{display:grid;gap:.25rem;justify-items:start}.why{color:var(--ins-color-danger)}`

// ---- the form. `why` is what follows each field.
const form = (why = {}, hint = 'aria-describedby="room"') => `<form action="/blank.html">
<div><label for="name">Name</label><input id="name" name="name" required ${why.nameRef ?? ''}>${why.name ?? ''}</div>
<div><label for="crates">Crates</label><input id="crates" name="crates" type="number" min="1" max="8" step="1" placeholder=" " required ${why.cratesRef ?? hint}><small id="room">There is room for 8 crates.</small>${why.crates ?? ''}</div>
<div><label for="email">Email</label><input id="email" name="email" type="email" placeholder=" " required ${why.emailRef ?? ''}>${why.email ?? ''}</div>
<p><button>Add</button> <button type="button" id="cancel">Cancel</button></p></form>`

// ---- 2, the hint turns red
const redCss = `input:user-invalid + small{color:var(--ins-color-danger)}`

// ---- 3, sentences in the HTML. `one`: a sentence per field. `each`: a sentence per fault. The wrapper is always rendered, so only its shown sentence describes.
const span = (cls, text) => `<span class="${cls}">${text}</span>`
const refs = { nameRef: 'aria-describedby="name-why"', cratesRef: 'aria-describedby="room crates-why"', emailRef: 'aria-describedby="email-why"' }
const wrap = (id, inner) => `<small class="why" id="${id}-why">${inner}</small>`
const one = { ...refs, name: wrap('name', span('any', 'Write a name.')), crates: wrap('crates', span('any', 'Give a whole number from 1 to 8.')), email: wrap('email', span('any', 'Write an address such as ann@example.org.')) }
const each = { ...refs,
  name: wrap('name', span('any', 'Write a name.')),
  crates: wrap('crates', span('empty', 'Say how many crates.') + span('range', 'Choose from 1 to 8 crates.') + span('other', 'Count whole crates.')),
  email: wrap('email', span('empty', 'Write an email address.') + span('other', 'An address looks like ann@example.org.')) }
const wrapCss = `.why span{display:none} div:has(:user-invalid) .any{display:inline}
div:has(:user-invalid:placeholder-shown) .empty{display:inline}
div:has(:user-invalid:out-of-range) .range{display:inline}
div:has(:user-invalid:not(:placeholder-shown, :out-of-range)) .other{display:inline}`

// The naive forms, for the tree: the sentence itself is hidden.
const bare = (ref) => ({ ...(ref ? refs : {}), crates: '<small class="why naive" id="crates-why">Give a whole number from 1 to 8.</small>' })
const naiveCss = (how) => how === 'display' ? `.naive{display:none} div:has(:user-invalid) .naive{display:block}` : `.naive{visibility:hidden} div:has(:user-invalid) .naive{visibility:visible}`

// ---- 4 and 5, the script. `own` takes the page's words from data- attributes; `cancel` replaces the bubble.
const data = `<script>
for (const [n, d] of Object.entries({
  name: { valueMissing: 'Write a name.' },
  crates: { valueMissing: 'Say how many crates.', badInput: 'Write the number in figures.', rangeUnderflow: 'Choose at least 1 crate.', rangeOverflow: 'Choose at most 8 crates.', stepMismatch: 'Count whole crates.' },
  email: { valueMissing: 'Write an email address.', typeMismatch: 'An address looks like ann@example.org.' } }))
  Object.assign(document.forms[0].elements[n].dataset, d)
</script>`
const script = ({ own = false, cancel = false, change = true, breaks = '', early = false } = {}) => `<script>
const form = document.forms[0]
const messages = new Map()
const words = ${own ? `(field) => { for (const flag in field.validity) if (field.validity[flag] && field.dataset[flag]) return field.dataset[flag]; return field.validationMessage }` : `(field) => field.validationMessage`}
const say = (field) => {
  if (field.name === '${breaks}') throw new Error('broken on ' + field.name)
  let message = messages.get(field)
  if (!message) {
    message = document.createElement('small')
    message.className = 'why'; message.id = field.name + '-error'
    messages.set(field, message)
    field.parentElement.append(message)
    field.setAttribute('aria-describedby', [field.getAttribute('aria-describedby'), message.id].filter(Boolean).join(' '))
  }
  message.textContent = words(field)
  field.setAttribute('aria-invalid', 'true')
}
const unsay = (field) => {
  const message = messages.get(field)
  const kept = (field.getAttribute('aria-describedby') ?? '').split(' ').filter((id) => id && id !== message.id)
  kept.length ? field.setAttribute('aria-describedby', kept.join(' ')) : field.removeAttribute('aria-describedby')
  field.removeAttribute('aria-invalid'); message.remove(); messages.delete(field)
}
form.addEventListener('invalid', (event) => {
  ${early ? 'event.preventDefault()' : ''}
  say(event.target)
  ${cancel && !early ? 'event.preventDefault()' : ''}
  ${cancel ? `if (event.target === form.querySelector('input:invalid')) event.target.focus()` : ''}
}, true)
form.addEventListener('input', () => { for (const field of messages.keys()) field.validity.valid ? unsay(field) : say(field) })
${change ? `form.addEventListener('change', ({ target }) => target.validity.valid || say(target))` : ''}
</script>`

const page1 = (markup, styles = '', tail = '') => `<style>${css}${styles}</style>${markup}${tail}`
const candidates = {
  '1 browser alone': page1(form()),
  '2 red hint': page1(form(), redCss),
  '3 words in HTML': page1(form(each), wrapCss),
  '4 bubble and script': page1(form(), '', script()),
  '5 bubble cancelled': page1(form(), '', data + script({ own: true, cancel: true })),
}

const kit = ({ page, blank }) => {
  const field = (name) => page.locator(`[name="${name}"]`)
  // What a sighted reader has under one field: rendered <small> text.
  const words = (name) => field(name).evaluate((e) => [...e.parentElement.querySelectorAll('small')].map((s) => s.innerText.trim()).filter((t) => t).join(' / '))
  const focus = () => page.evaluate(() => document.activeElement.name || document.activeElement.id || document.activeElement.localName)
  const add = () => page.locator('button:not(#cancel)').click()
  const value = async (name, text) => { await field(name).focus(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.press('Backspace'); if (text) await page.keyboard.type(text) }
  const open = async (html) => { await blank(html) }
  return { field, words, focus, add, value, open }
}
const shot = (page, name) => page.screenshot({ path: `${shots}-${name}.png`, clip: { x: 0, y: 0, width: 460, height: 340 } })


await probe('who speaks: how long the bubble stays', async (t) => {
  const { page, see, expect } = t
  const { open, add } = kit(t)
  await open(candidates['1 browser alone'])
  const still = await shot(page, 'bubble-none')
  await add()
  await page.waitForTimeout(1000); const one = await shot(page, 'bubble-1s')
  await page.waitForTimeout(9000); const ten = await shot(page, 'bubble-10s')
  await page.waitForTimeout(20000); const thirty = await shot(page, 'bubble-30s')
  expect('shown at 1 s', one.equals(still), false)
  see('same picture at 1 s, 10 s, 30 s', [one.equals(ten), one.equals(thirty)])
  await page.keyboard.type('V'); await page.waitForTimeout(800)
  await shot(page, 'bubble-typed')
}, { engines: ['chromium'] })
