// Follow-up to -who-speaks.mjs: repair while inside, repair then wrong again, a script that always throws, where the browser's scroll leaves the words.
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


await probe('who speaks: repair, more closely', async (t) => {
  const { page, engine, see, expect } = t
  const { open, value, field, words, add } = kit(t)
  const look = () => field('crates').evaluate((e) => ({ userInvalid: e.matches(':user-invalid'), edge: getComputedStyle(e).borderTopColor, hint: getComputedStyle(document.getElementById('room')).color }))
  for (const label of ['2 red hint', '3 words in HTML', '4 bubble and script', '5 bubble cancelled']) {
    console.log(` -- ${label}`)
    await open(candidates[label]); await value('crates', '25'); await page.keyboard.press('Tab')
    see('25 left', [await words('crates'), await look()])
    await value('crates', '5'); await page.waitForTimeout(300)
    see('5, inside', [await words('crates'), await look()])
    await page.keyboard.press('Tab')
    see('5, left', [await words('crates'), await look()])
    await value('crates', '25'); await page.keyboard.press('Tab')
    see('25 again after leaving with 5', [await words('crates'), await look()])
    await value('crates', '5'); await value('crates', '25'); await page.keyboard.press('Tab')
    see('5 then 25 without leaving, then left', await words('crates'))
  }
  // the same CSS without :has
  console.log(' -- 3 with a sibling selector instead of :has')
  await open(page1(form({ cratesRef: 'aria-describedby="room"', crates: '<small class="why naive">Give a whole number.</small>' }), '.naive{display:none} input:user-invalid ~ .naive{display:block}'))
  await value('crates', '25'); await page.keyboard.press('Tab'); await value('crates', '5'); await page.waitForTimeout(300)
  see('5, inside', [await words('crates'), await look()])
})

await probe('who speaks: a script that always throws', async (t) => {
  const { page, engine, see, expect } = t
  const { open, words, focus, add } = kit(t)
  const all = (opts) => page1(form(), '', script({ cancel: true, ...opts }).replace("if (field.name === '') throw", 'throw'))
  for (const [label, early] of [['say, then cancel', false], ['cancel, then say', true]]) {
    await open(all({ early })); await add(); await page.waitForTimeout(400)
    const got = [await focus(), await words('name'), await words('email')]
    see(`${label}: focus, name, email`, got)
    expect(`${label}: nothing on the page`, got.slice(1), ['', ''])
    if (engine === 'chromium') await shot(page, `always-${early ? 'cancel-first' : 'say-first'}`)
  }
})

await probe('who speaks: scroll at 320 px, 200%', async (t) => {
  const { page, see } = t
  const { open, value, field } = kit(t)
  const big = (html) => `<meta name="viewport" content="width=device-width"><style>html{font-size:200%}.pad{block-size:100vh}</style><div class="pad"></div>${html}<div class="pad"></div>`
  for (const label of ['4 bubble and script', '5 bubble cancelled']) {
    for (const from of ['below', 'above']) {
      await open(big(candidates[label]))
      await value('name', 'x'); await value('email', 'a@x.it')
      await page.evaluate((from) => { document.activeElement.blur(); const r = document.forms[0].elements.crates.getBoundingClientRect(); scrollBy(0, from === 'below' ? r.top - innerHeight - 10 : r.bottom + 10) }, from)
      await page.evaluate(() => document.forms[0].requestSubmit()); await page.waitForTimeout(2500)
      const box = await field('crates').evaluate((e) => ({ viewport: innerHeight, field: [e.getBoundingClientRect().top, e.getBoundingClientRect().bottom].map(Math.round), words: [...e.parentElement.querySelectorAll('small')].map((s) => [s.getBoundingClientRect().top, s.getBoundingClientRect().bottom].map(Math.round)) }))
      see(`${label[0]} crates from ${from}: top, bottom`, box)
      if (label[0] === '4') await page.screenshot({ path: `${shots}-scroll-4-${from}-${page.context().browser().browserType().name()}.png` })
    }
  }
}, { viewport: { width: 320, height: 568 } })
