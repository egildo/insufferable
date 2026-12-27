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

// ================= focus, staying, repair
await probe('who speaks: focus and words', async (t) => {
  const { page, engine, see, expect } = t
  const { field, words, focus, add, value, open } = kit(t)
  for (const [label, html] of Object.entries(candidates)) {
    console.log(` -- ${label}`)
    await open(html); await add()
    const first = await focus()
    await add(); const second = await focus()
    await page.keyboard.press('Enter'); const third = await focus()
    expect('focus after refusal, second click, Enter', [first, second, third], ['name', 'name', 'name'])
    await open(html); await add()
    see('at once: name | crates | email', [await words('name'), await words('crates'), await words('email')])
    const bubble = engine === 'chromium' ? await shot(page, `${label[0]}-once`) : null
    await page.waitForTimeout(10_000)
    see('after 10 s', [await words('name'), await words('crates'), await words('email')])
    if (bubble) see('chromium picture unchanged after 10 s (the first is taken while the bubble fades in; see -bubble.mjs)', bubble.equals(await shot(page, `${label[0]}-ten`)))
    await page.keyboard.type('V')
    see('name after one letter', await words('name'))
    await field('email').focus(); await page.keyboard.type('q')
    see('email after one letter', await words('email'))
    await open(html); await value('name', 'Vranja'); await value('crates', '3'); await add()
    expect('only email refused: focus', await focus(), 'email')
    // the crates, value by value
    const seen = {}
    for (const v of ['25', '1.5', '0', '']) { await open(html); await value('name', 'x'); await value('crates', v); await value('email', 'a@x.it'); await add(); seen[v || 'empty'] = await words('crates') }
    see('crates, by value', seen)
    if (label[0] < '3') expect('the hint says the same for every fault', new Set(Object.values(seen)).size, 1)
    await open(html); await value('crates', '25'); await page.keyboard.press('Tab')
    see('25 left', await words('crates'))
    await value('crates', '5')
    see('repaired to 5', await words('crates'))
    await value('crates', '25')
    see('25 again, still inside', await words('crates'))
    await page.keyboard.press('Tab')
    see('left again', await words('crates'))
  }
})

// ================= candidate 3 and the tree
await probe('who speaks: the description', async (t) => {
  const { page, see, expect } = t
  const { field, add, value, open } = kit(t)
  const cdp = await page.context().newCDPSession(page)
  const node = async (name) => {
    const { root } = await cdp.send('DOM.getDocument')
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: `[name=${name}]` })
    const { nodes: [n] } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })
    return `${n.description?.value ?? ''} {invalid ${n.properties?.find((p) => p.name === 'invalid')?.value.value}}`
  }
  const variants = {
    'display none, referenced': page1(form(bare(true)), naiveCss('display')),
    'visibility hidden, referenced': page1(form(bare(true)), naiveCss('visibility')),
    'no reference': page1(form(bare(false)), naiveCss('display')),
    'wrapper shown, one sentence': page1(form(one), wrapCss),
    'wrapper shown, one per fault': page1(form(each), wrapCss),
  }
  for (const [label, html] of Object.entries(variants)) {
    console.log(` -- ${label}`)
    await open(html); await value('name', 'x'); await value('email', 'a@x.it')
    see('before', await node('crates'))
    await value('crates', '25'); await add()
    see('refused', await node('crates'))
    await value('crates', '5'); await page.keyboard.press('Tab')
    const after = await node('crates')
    see('repaired', after)
    if (label.startsWith('wrapper')) expect('described by the hint alone once repaired', after, 'There is room for 8 crates. {invalid false}')
    if (label.startsWith('display') || label.startsWith('visibility')) expect('a repaired field still described by its error', after.includes('Give a whole number'), true)
  }
  await open(page1(form(each), wrapCss))
  await add()
  see('per fault, all empty', [await node('name'), await node('crates'), await node('email')])
}, { engines: ['chromium'] })

// ================= the script lost or broken
await probe('who speaks: broken script', async (t) => {
  const { page, engine, see, expect } = t
  const { words, focus, add, open } = kit(t)
  const run = async (label, opts) => {
    await open(page1(form(), '', data + script(opts))); await add()
    const got = { focus: await focus(), words: [await words('name'), await words('crates').then((w) => w.replace('There is room for 8 crates.', '')), await words('email')] }
    if (engine === 'chromium') { await page.waitForTimeout(500); await shot(page, `broken-${label.replace(/\W+/g, '-')}`) }
    see(label, got); return got
  }
  await run('4 throws on first field', { breaks: 'name' })
  await run('4 throws on third field', { breaks: 'email' })
  await run('5 throws on first field', { own: true, cancel: true, breaks: 'name' })
  await run('5 throws on third field', { own: true, cancel: true, breaks: 'email' })
  const silent = await run('control: 5 cancels first, then throws', { own: true, cancel: true, early: true, breaks: 'name' })
  expect('control leaves no words for the first field', silent.words[0], '')
})

// ================= language
const sample = async (t) => {
  const { page, see, expect } = t
  const { open, value, field } = kit(t)
  await open(page1(form()).replace(/^/, '<script>document.documentElement.lang="it"</script>'))
  const got = {}
  for (const [name, v] of [['name', ''], ['crates', '25'], ['crates', '1.5'], ['crates', ''], ['email', 'quince']]) {
    await value(name, v); got[`${name} "${v}"`] = await field(name).evaluate((e) => e.validationMessage)
  }
  see('navigator.language, lang', await page.evaluate(() => [navigator.language, document.documentElement.lang]))
  see('validationMessage', got)
  expect('English under lang=it', /^(Please fill|Fill out)/.test(got['name ""']), true)
}
for (const locale of ['en-US', 'it-IT']) await probe(`who speaks: context ${locale}, page lang=it`, sample, { locale })
process.env.LANG = process.env.LC_ALL = 'it_IT.UTF-8'
await probe('who speaks: process LANG=it_IT, context it-IT', sample, { locale: 'it-IT' })
delete process.env.LANG; delete process.env.LC_ALL

await probe('who speaks: page words from data-', async (t) => {
  const { page, see, expect } = t
  const { open, value, field, add, words } = kit(t)
  await open(candidates['5 bubble cancelled'])
  for (const [name, v, want] of [['name', '', 'Write a name.'], ['crates', '25', 'Choose at most 8 crates.'], ['crates', '0', 'Choose at least 1 crate.'], ['crates', '1.5', 'Count whole crates.'], ['crates', '', 'Say how many crates.'], ['email', 'quince', 'An address looks like ann@example.org.']]) {
    await value(name, v); await add()
    expect(`${name} "${v}"`, (await words(name)).replace('There is room for 8 crates. / ', ''), want)
  }
  await value('crates', '1e'); await add()
  see('crates "1e"', { words: await words('crates'), badInput: await field('crates').evaluate((e) => e.validity.badInput) })
  await open(candidates['3 words in HTML'])
  await value('crates', '1e'); await add()
  see('candidate 3, crates "1e"', { words: await words('crates'), flags: await field('crates').evaluate((e) => [e.validity.badInput, e.matches(':placeholder-shown')]) })
})

// ================= the press that is lost
await probe('who speaks: the press that is lost', async (t) => {
  const { page, see, expect } = t
  const { open, value } = kit(t)
  const reserved = page1(form(), 'form small.why{min-block-size:1lh}', script()
    .replace("document.createElement('small')", "field.parentElement.querySelector('.why')").replace("field.parentElement.append(message)", '')
    .replace('message.remove()', "message.textContent = ''")).replace(/(<input id="(name|crates|email)"[^>]*>(<small id="room">[^<]*<\/small>)?)/g, '$1<small class="why"></small>').replace("message.className = 'why'; ", '')
  const variants = {
    'control: nothing inserted (browser alone)': candidates['1 browser alone'],
    'red hint': candidates['2 red hint'],
    'words in HTML, shown on leaving': candidates['3 words in HTML'],
    'script writes on leaving': candidates['4 bubble and script'],
    'script writes on submission only': page1(form(), '', script({ change: false })),
    'script writes into a kept line': reserved,
  }
  for (const [label, html] of Object.entries(variants)) {
    const out = {}
    for (const at of ['top', 'middle', 'bottom']) {
      await open(html)
      await page.evaluate(() => { window.clicks = 0; document.getElementById('cancel').addEventListener('click', () => clicks++) })
      await value('email', 'quince')
      const box = await page.locator('#cancel').boundingBox()
      await page.mouse.move(box.x + box.width / 2, box.y + { top: 2, middle: box.height / 2, bottom: box.height - 2 }[at])
      await page.mouse.down(); await page.waitForTimeout(100)
      const moved = (await page.locator('#cancel').boundingBox()).y - box.y
      await page.mouse.up()
      out[at] = await page.evaluate(() => clicks)
      out.shift = Math.round(moved); out.height = Math.round(box.height)
    }
    see(label, out)
    if (label === 'red hint' || label.includes('submission only')) expect(`${label}: every press arrives`, [out.top, out.middle, out.bottom], [1, 1, 1])
    if (label.includes('on leaving')) expect(`${label}: a press near the top edge is lost`, out.top, 0)
    if (label.startsWith('control')) expect('control: every press arrives', [out.top, out.middle, out.bottom], [1, 1, 1])
  }
})

// ================= 320 px, 200% text
await probe('who speaks: 320 px, text 200%', async (t) => {
  const { page, engine, see } = t
  const { open, value, field, focus } = kit(t)
  const big = (html) => `<meta name="viewport" content="width=device-width"><style>html{font-size:200%}.pad{block-size:100vh}</style><div class="pad"></div>${html}<div class="pad"></div>`
  const view = (name) => field(name).evaluate((e) => {
    const all = [...e.parentElement.querySelectorAll('small')].filter((s) => s.innerText.trim())
    const box = (n) => { const r = n.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight ? 'in' : r.bottom <= 0 || r.top >= innerHeight ? 'out' : 'cut' }
    return { field: box(e), words: all.map((s) => `${box(s)}: ${s.innerText.trim().slice(0, 24)}`) }
  })
  await open(big(candidates['1 browser alone']))
  see('input font size', await field('name').evaluate((e) => getComputedStyle(e).fontSize))
  for (const [label, html] of Object.entries(candidates)) {
    for (const target of ['name', 'crates', 'email']) {
      for (const from of ['below the fold', 'above the fold']) {
        await open(big(html))
        for (const [n, v] of [['name', 'x'], ['crates', '3'], ['email', 'a@x.it']]) if (n !== target) await value(n, v)
        await page.evaluate(([target, from]) => {
          document.activeElement.blur()
          const r = document.forms[0].elements[target].getBoundingClientRect()
          scrollBy(0, from === 'below the fold' ? r.top - innerHeight - 10 : r.bottom + 10)
        }, [target, from])
        await page.evaluate(() => document.forms[0].requestSubmit())
        await page.waitForTimeout(700)
        see(`${label[0]} ${target}, ${from}: focus ${await focus()}`, await view(target))
        if (engine === 'chromium' && label[0] === '5' && target === 'email') await page.screenshot({ path: `${shots}-320-${from[0]}.png` })
      }
    }
  }
}, { viewport: { width: 320, height: 568 } })
