// WebKit and words that stay after a repair: which CSS selector keeps them on screen. The computed display is read, not innerText.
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


await probe('who speaks: stale words by selector', async (t) => {
  const { page, engine, see, expect } = t
  const { open, value, add } = kit(t)
  const make = (css) => page1(form({ crates: '<small class="why" id="crates-why"><span>Give a whole number.</span></small>' }), css)
  const selectors = {
    ':has': '.why span{display:none} div:has(:user-invalid) span{display:inline}',
    'sibling': '.why span{display:none} input:user-invalid ~ .why span{display:inline}',
  }
  const shown = () => page.evaluate(() => [getComputedStyle(document.querySelector('.why span')).display, document.getElementById('crates').matches(':user-invalid'), document.getElementById('crates-why').getBoundingClientRect().height > 0])
  for (const [label, css] of Object.entries(selectors)) {
    await open(make(css)); await value('crates', '25'); await page.keyboard.press('Tab')
    expect(`${label}: refused, shown`, await shown(), ['inline', true, true])
    await value('crates', '5'); await page.waitForTimeout(500)
    const inside = await shown()
    await page.keyboard.press('Tab'); await page.waitForTimeout(500)
    see(`${label}: repaired, inside then left [display, user-invalid, has height]`, [inside, await shown()])
    await page.screenshot({ path: `${shots}-stale-${engine}-${label.replace(':', '')}.png`, clip: { x: 0, y: 0, width: 460, height: 240 } })
  }
})

// The sentence-per-fault rules of candidate 3, which carry :out-of-range and :placeholder-shown, alone and inside :has.
await probe('who speaks: stale sentence per fault', async (t) => {
  const { page, engine, see, expect } = t
  const { open, value, add } = kit(t)
  const forms = {
    ':has, as candidate 3': wrapCss,
    'sibling selectors': '.why span{display:none} input:user-invalid ~ .why .any{display:inline} input:user-invalid:placeholder-shown ~ .why .empty{display:inline} input:user-invalid:out-of-range ~ .why .range{display:inline} input:user-invalid:not(:placeholder-shown, :out-of-range) ~ .why .other{display:inline}',
  }
  const shown = () => page.evaluate(() => [[...document.querySelectorAll('#crates-why span')].filter((s) => getComputedStyle(s).display !== 'none').map((s) => s.className), document.getElementById('crates').matches(':user-invalid')])
  for (const [label, css] of Object.entries(forms)) {
    await open(page1(form(each), css)); await value('crates', '25'); await page.keyboard.press('Tab')
    expect(`${label}: refused`, await shown(), [['range'], true])
    await value('crates', '5'); await page.keyboard.press('Tab'); await page.waitForTimeout(500)
    expect(`${label}: repaired [spans shown, user-invalid]; WebKit keeps the range sentence`, await shown(), [engine === 'webkit' ? ['range'] : [], false])
    see(`${label}: the input matches`, await page.evaluate(() => { const e = document.getElementById('crates'); return Object.fromEntries([':user-invalid', ':out-of-range', ':user-invalid:out-of-range', ':valid'].map((q) => [q, e.matches(q)])) }))
    await page.screenshot({ path: `${shots}-stale-${engine}-full-${label[0] === ':' ? 'has' : 'sibling'}.png`, clip: { x: 0, y: 0, width: 460, height: 260 } })
  }
})
