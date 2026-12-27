// From the first refusal to the accepted submission: what the browser says, and what it leaves unsaid.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const file = readFileSync(new URL('./answers-refused-and-corrected.html', import.meta.url), 'utf8')
const markup = file.split('<script>')[0]
const scripted = file
const shots = (process.env.TMPDIR ?? '/tmp/') + 'insufferable-answers-refused'

await probe('answers', async ({ page, engine, base, blank, see, expect }) => {
  const watch = () => page.evaluate(() => {
    window.log = []
    for (const type of ['invalid', 'submit', 'reset', 'input', 'change']) document.addEventListener(type, (e) => log.push(`${type}:${e.target.name || e.target.id}`), true)
  })
  const open = async (html) => { await blank(html); await watch() }
  const state = () => page.evaluate(() => ({
    focus: document.activeElement.name || document.activeElement.tagName,
    userInvalid: [...document.querySelectorAll(':user-invalid')].map((e) => e.name),
    events: (window.log ?? []).filter((e) => /^(invalid|submit)/.test(e)),
    text: document.body.innerText.replace(/\s+/g, ' ').trim(),
    query: location.search,
  }))
  const clear = () => page.evaluate(() => { log.length = 0 })
  const field = (name) => page.locator(`[name="${name}"]`).first()
  const userInvalid = (name) => field(name).evaluate((e) => e.matches(':user-invalid'))
  const submitButton = () => page.locator('button:not([type=reset])').first().click()
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  const described = async (selector) => {
    if (!cdp) return 'not read in this engine'
    const { root } = await cdp.send('DOM.getDocument')
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector })
    const { nodes: [node] } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })
    const props = Object.fromEntries(node.properties.filter((p) => ['invalid', 'required', 'errormessage'].includes(p.name)).map((p) => [p.name, p.value.value ?? p.value.relatedNodes?.map((n) => n.idref ?? n.text)]))
    return { name: node.name?.value, description: node.description?.value ?? '', ...props }
  }

  console.log(' -- 1 empty, no script')
  await open(markup)
  see('before', await state())
  see('tree of name before (chromium)', await described('[name=name]'))
  await field('name').click()
  await page.keyboard.press('Enter')
  see('after Enter', await state())
  see('messages the script can still read', await page.$$eval('input:invalid', (all) => all.map((e) => `${e.name}: ${e.validationMessage}`)))
  see('tree of name after (chromium)', await described('[name=name]'))
  await open(markup)
  await submitButton()
  see('after button, fresh page', await state())

  console.log(' -- 2 wrong, leave, return, correct')
  await open(markup)
  await field('email').click()
  await page.keyboard.press('Tab')
  see('focused and left untouched: user-invalid', await userInvalid('email'))
  await field('email').click()
  await page.keyboard.type('quince')
  see('typed wrong, still inside', await userInvalid('email'))
  await page.keyboard.press('Tab')
  see('left', await userInvalid('email'))
  await field('email').click()
  await page.keyboard.press('End')
  see('returned', await userInvalid('email'))
  const steps = []
  for (const key of '@x.it') { await page.keyboard.type(key); steps.push(`${key}:${await userInvalid('email')}`) }
  see('correcting, key by key', steps)
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.press('Backspace')
  see('emptied again, still inside', await userInvalid('email'))
  await open(markup)
  await field('email').click()
  await page.keyboard.type('quince')
  await page.keyboard.press('Enter')
  see('Enter while first typing', await userInvalid('email'))

  console.log(' -- 3 two addresses, handler on the second only, then on the form')
  const pair = `<form action="/blank.html"><label>Email <input type="email" name="email" required></label><label>Again <input type="email" name="again" required></label><button>Send</button></form>`
  for (const [label, where] of [['second only', 'again'], ['whole form', 'form']]) {
    await open(pair)
    await page.evaluate((where) => {
      const form = document.forms[0]
      const { email, again } = form.elements
      ;(where === 'form' ? form : again).addEventListener('input', () => again.setCustomValidity(again.value === email.value ? '' : 'The two addresses differ.'))
    }, where)
    await field('email').click(); await page.keyboard.type('a@x.it')
    await field('again').click(); await page.keyboard.type('b@x.it')
    await submitButton()
    see(`${label}: refused`, await state())
    await field('email').click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('b@x.it')
    see(`${label}: first repaired`, { again: await field('again').evaluate((e) => e.validationMessage), userInvalid: await userInvalid('again') })
    await submitButton()
    await page.waitForTimeout(200)
    see(`${label}: sent`, await page.evaluate(() => location.search))
  }

  console.log(' -- 4 the app error beside a permanent hint')
  await open(`<form><label for="kg">Kilograms</label><input id="kg" name="kg" type="number" aria-describedby="room"><small id="room">Room for 8 kg.</small><button>Add</button></form>`)
  see('before', await described('#kg'))
  await field('kg').evaluate((e) => { e.insertAdjacentHTML('afterend', '<small id="most">Too heavy.</small>'); e.setAttribute('aria-invalid', 'true'); e.setAttribute('aria-describedby', 'room most') })
  see('during', await described('#kg'))
  await field('kg').evaluate((e) => { document.getElementById('most').remove(); e.removeAttribute('aria-invalid'); e.setAttribute('aria-describedby', 'room') })
  see('after', await described('#kg'))
  await field('kg').evaluate((e) => { e.insertAdjacentHTML('afterend', '<small id="most">Too heavy.</small>'); e.setAttribute('aria-invalid', 'true'); e.setAttribute('aria-errormessage', 'most') })
  see('errormessage instead of describedby', await described('#kg'))
  await field('kg').evaluate((e) => e.setAttribute('aria-describedby', 'room most'))
  see('errormessage and describedby', await described('#kg'))
  await field('kg').evaluate((e) => { document.getElementById('most').textContent = 'Stale.'; e.removeAttribute('aria-invalid') })
  see('message left behind, aria-invalid gone', await described('#kg'))
  await field('kg').evaluate((e) => e.setAttribute('aria-invalid', 'true'))
  await field('kg').click(); await page.keyboard.type('5'); await page.keyboard.press('Enter')
  await page.waitForTimeout(200)
  see('aria-invalid on a valid value: sent', await page.evaluate(() => location.search))

  console.log(' -- demo: 25 to 5')
  await page.goto(`${base}/dev/demo.html`)
  const weight = page.locator('input[aria-describedby=most]')
  await weight.evaluate((e) => { for (let n = e; n; n = n.parentElement) n.hidden = false })
  see('demo field visible', await weight.isVisible())
  await weight.click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('5'); await page.keyboard.press('Tab')
  see('demo after correcting', await weight.evaluate((e) => ({ invalid: e.getAttribute('aria-invalid'), valid: e.validity.valid, edge: getComputedStyle(e).borderColor, hint: document.getElementById('most').textContent })))

  console.log(' -- 5 required kinds')
  const kinds = {
    text: '<label>Name <input name="name" required></label>',
    checkbox: '<label><input type="checkbox" name="ok" required> I checked it</label>',
    radios: '<label><input type="radio" name="cook" value="a" required> Baked</label><label><input type="radio" name="cook" value="b"> Raw</label>',
    segmented: '<fieldset class="segmented"><legend>Cook</legend><label><input type="radio" name="seg" value="a" required> Baked</label><label><input type="radio" name="seg" value="b"> Raw</label></fieldset>',
  }
  const look = () => page.evaluate(() => [...document.querySelectorAll('input, fieldset')].map((e) => { const s = getComputedStyle(e); return `${e.name || e.tagName}${e.value && e.type === 'radio' ? '=' + e.value : ''} edge ${s.borderColor} outline ${s.outlineColor} opacity ${s.opacity}${e.matches(':user-invalid') ? ' USER-INVALID' : ''}${e === document.activeElement ? ' FOCUS' : ''}${e.matches(':focus-visible') ? ' visible' : ''}` }))
  for (const [kind, html] of Object.entries(kinds)) {
    for (const way of ['button', 'keyboard']) {
      await open(`<form style="padding:2rem">${html}<p><button>Send</button></p></form>`)
      const region = { x: 0, y: 0, width: 420, height: 100 }
      const before = await page.screenshot({ clip: region })
      if (way === 'button') await submitButton()
      else { await page.locator('button').focus(); await page.keyboard.press('Enter') }
      await page.waitForTimeout(150)
      const after = await page.screenshot({ clip: region, path: `${shots}/${engine}-${kind}-${way}.png` })
      see(`${kind} by ${way}`, { events: (await state()).events, changed: !before.equals(after), look: await look() })
    }
  }
  await open(`<form>${Object.values(kinds).join('')}<button>Send</button></form>`)
  await submitButton()
  see('all four at once', await state())
  await open(`<form style="padding:2rem">${kinds.segmented.replaceAll('name="seg"', 'name="seg" aria-invalid="true"')}</form>`)
  const marked = await page.screenshot({ path: `${shots}/${engine}-segmented-aria.png` })
  await open(`<form style="padding:2rem">${kinds.segmented}</form>`)
  see('aria-invalid on segmented radios changes pixels', !marked.equals(await page.screenshot()))

  console.log(' -- 6 reset')
  await open(`<form><input name="t" value="start" required><input name="a" value="25" aria-describedby="h"><small id="h">hint</small><output name="o">0 kg</output><input type="checkbox" name="c" checked><input type="checkbox" name="i"><button type="reset">Clear</button></form>`)
  await page.evaluate(() => {
    const f = document.forms[0]
    f.elements.a.setAttribute('aria-invalid', 'true')
    f.elements.o.value = '5 kg'
    f.elements.i.indeterminate = true
    f.elements.a.setCustomValidity('app says no')
    const read = () => ({ t: f.elements.t.value, a: f.elements.a.value, ariaInvalid: f.elements.a.getAttribute('aria-invalid'), custom: f.elements.a.validationMessage, o: f.elements.o.value, c: f.elements.c.checked, i: f.elements.i.checked, indeterminate: f.elements.i.indeterminate, userInvalid: f.elements.t.matches(':user-invalid') })
    window.read = read
    f.addEventListener('reset', () => { window.during = read(); queueMicrotask(() => { window.micro = read() }); setTimeout(() => { window.later = read() }) })
  })
  await field('t').fill(''); await field('t').blur()
  await field('a').fill('5'); await field('c').click(); await field('i').click()
  await page.evaluate(() => { document.forms[0].elements.i.indeterminate = true; log.length = 0 })
  see('before reset', await page.evaluate(() => read()))
  await page.locator('button').click()
  await page.waitForTimeout(100)
  see('in the handler', await page.evaluate(() => during))
  see('in a microtask after it', await page.evaluate(() => micro))
  see('in a timeout after it', await page.evaluate(() => later))
  see('events', await page.evaluate(() => log))

  console.log(' -- 7 what travels')
  const travel = `<form action="/blank.html"><input name="off" value="1" disabled><input name="ro" value="2" readonly><input name="empty"><input type="checkbox" name="unchecked"><input type="checkbox" name="checked" checked><input value="unnamed"><input type="radio" name="none"><select name="sel"></select><textarea name="note"></textarea><button name="do" value="add">Add</button><button name="do" value="other">Other</button></form>`
  await open(travel)
  see('FormData without submitter', await page.evaluate(() => new URLSearchParams(new FormData(document.forms[0])).toString()))
  await submitButton(); await page.waitForTimeout(200)
  see('sent by Add', await page.evaluate(() => location.search))
  await open(travel)
  await field('ro').click(); await page.keyboard.press('Enter'); await page.waitForTimeout(200)
  see('sent by Enter', await page.evaluate(() => location.search))
  await open(travel)
  await page.evaluate(() => document.forms[0].addEventListener('submit', (e) => {
    e.submitter.disabled = true
    sessionStorage.setItem('in', new URLSearchParams(new FormData(e.target, null)).toString())
  }))
  await submitButton(); await page.waitForTimeout(300)
  see('submitter disabled in handler: sent', await page.evaluate(() => location.search))

  console.log(' -- send once: two clicks while the server is slow')
  let requests = []
  await page.route('**/blank.html?*', async (route) => { requests.push(new URL(route.request().url()).search); await new Promise((r) => setTimeout(r, 1500)); await route.fulfill({ body: 'ok', contentType: 'text/html' }).catch(() => {}) })
  await open('<form action="/blank.html"><input name="n" value="1"><button>Send</button></form>')
  const box = await page.locator('button').boundingBox()
  await page.mouse.click(box.x + 5, box.y + 5)
  await page.waitForTimeout(400)
  await page.mouse.click(box.x + 5, box.y + 5)
  await page.waitForTimeout(2200)
  see('requests that reached the server', requests.length)
  await page.unroute('**/blank.html?*')

  console.log(' -- control: novalidate')
  await open(markup.replace('<form ', '<form novalidate '))
  await page.evaluate(() => document.forms[0].addEventListener('submit', (e) => e.preventDefault()))
  await submitButton()
  const free = await state()
  expect('no invalid event under novalidate', free.events.filter((e) => e.startsWith('invalid')), [])
  expect('submit happens', free.events.length, 1)
  see('user-invalid under novalidate', free.userInvalid)

  console.log(' -- the least script')
  await open(scripted)
  await submitButton()
  see('refused', await state())
  see('kg described', await described('#kg'))
  await field('name').click(); await page.keyboard.type('Vranja')
  await field('kg').click(); await page.keyboard.type('25'); await page.keyboard.press('Tab')
  see('kg 25', await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ')))
  expect('a second wrong value has its reason again', await page.locator('#kg-error').count(), 1)
  await field('kg').fill(''); await field('kg').click(); await page.keyboard.type('5')
  see('kg 5 described', await described('#kg'))
  await field('email').click(); await page.keyboard.type('a@x.it')
  await field('again').click(); await page.keyboard.type('b@x.it')
  see('addresses differ', (await state()).text)
  await field('email').click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('b@x.it')
  see('first repaired', (await state()).text)
  expect('no message left', await page.locator('[aria-invalid]').count(), 0)
  expect('hint survives', await page.getAttribute('#kg', 'aria-describedby'), 'room')
  await page.keyboard.press('Enter'); await page.waitForTimeout(200)
  see('accepted', await page.evaluate(() => location.search))
})
