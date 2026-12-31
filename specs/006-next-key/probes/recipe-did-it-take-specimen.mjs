// Trial of recipes/did-it-take.html. ONLY=1,2 runs some blocks. Controls rewrite the served page and must come out the other way.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { probe as run } from './browser.mjs'

const only = process.env.ONLY?.split(',')
const probe = (title, steps, options) => !only || only.includes(title.split(':')[0]) ? run(title, steps, options) : null
const file = fileURLToPath(new URL('../recipes/did-it-take.html', import.meta.url))
const path = '/specs/006-next-key/recipes/did-it-take.html'
const shots = process.env.SHOTS

// Open the specimen, with pieces of its source replaced. A replacement that finds nothing is a broken control.
const open = async (page, base, ...swaps) => {
  await page.unrouteAll()
  if (swaps.length) {
    let html = readFileSync(file, 'utf8')
    for (const [from, to] of swaps) { if (!html.includes(from)) throw new Error(`no ${from}`); html = html.replace(from, to) }
    await page.route(`**${path}**`, (route) => route.fulfill({ contentType: 'text/html', body: html }))
  }
  await page.goto('about:blank'); await page.goto(base + path)
  await page.waitForLoadState('load')
}
const focus = (page) => page.evaluate(() => { const a = document.activeElement; return !a || a === document.body ? 'body' : a.id || a.name || a.tagName })
const text = (page, id) => page.locator(`#${id}`).textContent()
const NOFLAG = ['if (busy) return;', '']
const save = (page) => page.locator('#saving')
const busyIn = (page) => page.$$eval('#save [aria-busy], #save[aria-busy]', (a) => a.length)
const behave = (page, how) => page.check(`[name=behaviour][value=${how}]`)
const settled = (page) => page.waitForFunction(() => !document.querySelector('#saving[aria-busy]'), null, { timeout: 15000 })

await probe('1: which button is sent', async ({ page, base, expect, see }) => {
  let loads = 0
  page.on('request', (r) => { if (r.resourceType() === 'document' && r.url().includes('did-it-take')) loads++ })
  const sent = () => new URL(page.url()).searchParams.getAll('do').join()
  const fill = async () => { await open(page, base); await page.check('[value="41"]'); await page.fill('[name=remark]', 'ripe') }
  for (const [name, want] of [['Print these', 'print'], ['Discard these', 'discard']]) {
    await fill(); await page.getByRole('button', { name }).click(); await page.waitForURL(/do=/)
    expect(`${name} sends`, sent(), want)
    expect(`${name} in words`, await text(page, 'arrived'), `What arrived: ${want}; orders 41; remark “ripe”.`)
  }
  await fill(); await page.press('[name=remark]', 'Enter'); await page.waitForURL(/do=/)
  expect('Enter in the text field sends', sent(), 'print')
  await fill(); await page.press('[value="41"]', 'Enter'); await page.waitForTimeout(500)
  see('Enter on a checkbox sends', sent() || 'nothing')
  await fill(); loads = 0
  await page.click('#prices'); await page.waitForTimeout(300)
  expect('toggle: pressed, prices shown, sends nothing', [await page.getAttribute('#prices', 'aria-pressed'), await page.isVisible('#price'), loads], ['true', true, 0])
  await page.getByRole('button', { name: 'Clear the form' }).click(); await page.waitForTimeout(300)
  expect('reset: field, box, toggle cleared, sends nothing', [await page.inputValue('[name=remark]'), await page.isChecked('[value="41"]'), await page.isVisible('#price'), loads], ['', false, false, 0])
  await fill(); loads = 0
  await page.getByRole('button', { name: 'Print these' }).dblclick(); await page.waitForTimeout(800)
  see('double click on Print: page requests', loads)
  await open(page, base, ['type="button" class="plain" id="prices"', 'class="plain" id="prices"'])
  await page.click('#prices'); await page.waitForTimeout(600)
  expect('control: toggle without type submits', new URL(page.url()).search.includes('remark='), true)
})

await probe('2: a second press', async ({ page, base, engine, expect, see }) => {
  const gestures = {
    'double click': async () => { await save(page).dblclick() },
    'Enter twice': async () => { await save(page).focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Enter') },
    'click then Space': async () => { await save(page).click(); await page.keyboard.press('Space') },
  }
  for (const flag of [true, false]) {
    for (const [name, press] of Object.entries(gestures)) {
      await open(page, base, ...(flag ? [] : [NOFLAG]))
      const before = { box: await save(page).boundingBox(), name: await save(page).ariaSnapshot() }
      await page.focus('#note'); await press(); await page.waitForTimeout(150)
      const received = Number(await text(page, 'received'))
      if (flag) {
        expect(`${name}: received`, received, 1)
        see(`${name}: focus during`, await focus(page))
        expect(`${name}: busy, not disabled`, [await save(page).getAttribute('aria-busy'), await save(page).getAttribute('disabled')], ['true', null])
        expect(`${name}: width during`, (await save(page).boundingBox()).width, before.box.width)
        expect(`${name}: name during`, await page.getByRole('button', { name: 'Save', exact: true }).count(), 1)
        see(`${name}: tree during`, await save(page).ariaSnapshot())
        await settled(page)
        expect(`${name}: saved`, await text(page, 'saved'), '1')
        see(`${name}: focus after`, await focus(page))
        expect(`${name}: width after`, (await save(page).boundingBox()).width, before.box.width)
      } else if (engine === 'webkit' && name === 'click then Space') {
        expect(`control ${name}: a click gives WebKit's button no focus, so Space never reaches it`, received, 1)
      } else {
        expect(`control ${name}: no flag, received more than 1`, received > 1, true)
        await settled(page); see(`control ${name}: saved, the key still holds`, await text(page, 'saved'))
      }
    }
  }
  // Keyboard only, the focus before, during, after.
  await open(page, base); await save(page).focus()
  const seen = [await focus(page)]
  await page.keyboard.press('Enter'); await page.waitForTimeout(200); seen.push(await focus(page))
  await settled(page); seen.push(await focus(page))
  expect('keyboard: focus before, during, after', seen, ['saving', 'saving', 'saving'])
})

await probe('3: the four behaviours', async ({ page, base, expect, see }) => {
  const press = async () => { await save(page).focus(); await page.keyboard.press('Enter') }
  const words = () => text(page, 'outcome')
  for (const how of ['answers', 'refuses', 'lost']) {
    await open(page, base); await behave(page, how); await press(); await page.waitForTimeout(100)
    expect(`${how}: busy while waiting`, await busyIn(page), 1)
    expect(`${how}: words while waiting`, (await words()).startsWith('Saving the note'), true)
    await settled(page)
    expect(`${how}: busy afterwards`, await busyIn(page), 0)
    expect(`${how}: stop hidden afterwards`, await page.isVisible('#stop'), false)
    see(how, await words())
  }
  // lost, then retried with the same key
  await behave(page, 'answers'); await press(); await settled(page)
  expect('lost then retry: received, saved', [await text(page, 'received'), await text(page, 'saved')], ['2', '1'])
  expect('retry says already saved', (await words()).startsWith('Already saved'), true)
  await behave(page, 'refuses'); await press(); await settled(page)
  see('refuses, on a key already saved', await words())
  await page.fill('#note', 'Pick on Tuesday.'); await behave(page, 'answers'); await press(); await settled(page)
  expect('changed text after a yes, new key: saved', await text(page, 'saved'), '2')
  await page.fill('#note', ''); await page.fill('#note', 'Pick on Tuesday.'); await press(); await settled(page)
  expect('the same written again after a yes: saved', await text(page, 'saved'), '3')
  await open(page, base, ['if (saved && typed) {', '{'])
  await behave(page, 'lost'); await press(); await settled(page); await behave(page, 'answers'); await press(); await settled(page)
  expect('control: a fresh key on retry does the work twice', await text(page, 'saved'), '2')
  // lost, edited, retried
  await open(page, base); await behave(page, 'lost'); await press(); await settled(page)
  await page.fill('#note', 'Pick on Monday'); await behave(page, 'answers'); await press(); await settled(page)
  expect('lost, then edited, then saved: nothing silent', [await text(page, 'saved'), (await words()).startsWith('Not saved yet')], ['1', true])
  await press(); await settled(page)
  expect('pressed again: both saved', await text(page, 'saved'), '2')
  // lost, and she has written something else meanwhile
  await open(page, base); await behave(page, 'lost'); await press(); await page.fill('#note', 'Prune the medlar.'); await settled(page)
  expect('lost, typed on meanwhile: no promise about pressing again', [(await words()).endsWith('Look in the harvest book before you save that.'), (await words()).includes('is safe')], [true, false])
  // never answers: Stop waiting, and the time limit
  await open(page, base); await behave(page, 'never'); await press()
  await page.waitForTimeout(3500)
  expect('never: busy while truly waiting', await busyIn(page), 1)
  await page.keyboard.press('Tab')
  see('Tab from Save while waiting goes to', await focus(page))
  await page.focus('#stop'); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
  expect('stop: busy afterwards', await busyIn(page), 0)
  see('stop', await words()); await page.waitForTimeout(400); expect('stop: focus goes to Save', await focus(page), 'saving')
  await press(); await settled(page)
  expect('time limit: busy afterwards', await busyIn(page), 0)
  expect('time limit words', (await words()).startsWith('No answer after ten seconds. We do not know'), true)
  // a late answer
  for (const [name, swaps] of [['late answer', []], ['control: stop does not stop the race', [['stop = fail;', 'stop = () => {};']]]]) {
    await open(page, base, ...swaps); await press(); await page.waitForTimeout(800); await page.click('#stop')
    await page.waitForTimeout(3000)
    expect(`${name}: the server saved all the same`, await text(page, 'saved'), '1')
    expect(`${name}: words still say stopped`, (await words()).startsWith('You stopped waiting'), !swaps.length)
  }
})

await probe('4: toolbar inside the form', async ({ page, base, expect }) => {
  const MODULE = ['<script type="module" src="../../../dist/components/toolbar.js"></script>', '']
  const load = async () => { await page.addScriptTag({ url: '/dist/components/toolbar.js', type: 'module' }); await page.waitForFunction(() => customElements.get('insufferable-toolbar')) }
  const state = async () => [await page.getAttribute('#bold', 'aria-pressed'), await text(page, 'received')]
  for (const [how, swaps, before, after] of [
    ['type=button', [], ['false', '0'], ['true', '0']],
    // A toggle with no type sends the form until the module arrives; from then on the toolbar has written one.
    ['no type', [['type="button" class="plain" id="bold"', 'class="plain" id="bold"']], ['false', '1'], ['true', '1']],
  ]) {
    await open(page, base, MODULE, ...swaps)
    await page.click('#bold'); await page.waitForTimeout(150)
    expect(`${how}, before the module: pressed, received`, await state(), before)
    if (swaps.length) await settled(page)
    await load(); await page.click('#bold'); await page.waitForTimeout(150)
    expect(`${how}, after the module: pressed, received`, await state(), after)
  }
})

await probe('5: the old answer', async ({ page, base, expect, see }) => {
  const names = () => page.$$eval('#list li', (a) => a.map((li) => li.textContent.split(',')[0]))
  const busy = () => page.getAttribute('#list', 'aria-busy')
  for (const [how, swaps, want] of [['with the check', [], ['42']], ['control: no check', [['if (mine !== latest) return;', '']], ['41', '43']]]) {
    await open(page, base, ...swaps)
    expect(`${how}, first load: busy, skeletons, sentence`, [await busy(), await page.locator('#list .skeleton').count(), await text(page, 'reading')], ['true', 2, 'Reading Ada\'s orders…'])
    await page.check('[value=Bruno]'); await page.waitForTimeout(3600)
    expect(`${how}: radio`, await page.isChecked('[value=Bruno]'), true)
    expect(`${how}: orders shown`, await names(), want)
    see(`${how}: sentence`, await text(page, 'reading'))
  }
  await open(page, base); await page.waitForTimeout(3200)
  await page.click('#again')
  expect('the same question again keeps the old list, says it is old', [await names(), await text(page, 'reading'), await busy()], [['41', '43'], 'Reading Ada\'s orders again. Those below are from before.', 'true'])
  await page.check('[value=Bruno]')
  expect('another question takes the old list away', [await names(), await text(page, 'reading')], [[], 'Reading Bruno\'s orders…'])
  await page.waitForTimeout(700)
  for (const how of ['none', 'fail']) {
    await page.check(`[name=reading][value=${how}]`); await page.click('#again'); await page.waitForTimeout(700)
    expect(`${how}: busy cleared`, await busy(), null)
    see(how, [await text(page, 'reading'), await text(page, 'list')])
  }
  await page.getByRole('button', { name: 'Try again' }).focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
  expect('Try again: focus goes to a button that stays', await focus(page), 'again')
  await page.waitForTimeout(700)
  expect('Try again loads', await names(), ['42'])
})

await probe('6: why is it grey', async ({ page, base, engine, expect, see }) => {
  await open(page, base)
  await page.focus('#printer')
  await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
  expect('Tab reaches it', await focus(page), 'send')
  const snap = () => page.evaluate(() => [location.href, document.getElementById('sent').textContent, document.getElementById('send').outerHTML])
  const before = await snap()
  await page.keyboard.press('Enter'); await page.keyboard.press('Space'); await page.click('#send', { force: true })
  expect('a press changes nothing', await snap(), before)
  const described = async () => {
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    await cdp.detach()
    const node = nodes.find((n) => n.name?.value === 'Send to the printer' && n.role?.value === 'button')
    return { description: node.description?.value ?? '', disabled: node.properties.find((p) => p.name === 'disabled')?.value.value ?? false }
  }
  if (engine === 'chromium') expect('tree', await described(), { description: 'You cannot send yet: the printer is switched off. Tick the box above.', disabled: true })
  await page.check('#printer')
  if (engine === 'chromium') expect('tree once removed', await described(), { description: '', disabled: false })
  await page.click('#send')
  expect('then it sends', await text(page, 'sent'), 'Sent to the printer.')
  if (engine === 'chromium') {
    await open(page, base, ["$('why').textContent = on ? '' :", "$('why').hidden = on; if (!on) $('why').textContent ="])
    await page.check('#printer')
    see('control: reason only hidden, description stays', (await described()).description)
  }
})

await probe('7: script off', async ({ page, base, engine, expect, see }) => {
  await open(page, base)
  await page.check('[value="41"]'); await page.fill('[name=remark]', 'ripe')
  await page.getByRole('button', { name: 'Discard these' }).click(); await page.waitForURL(/do=/)
  expect('part 1 sends', new URL(page.url()).search, '?order=41&remark=ripe&do=discard')
  expect('part 1 words', await text(page, 'arrived'), '')
  await page.press('[name=remark]', 'Enter'); await page.waitForTimeout(500)
  expect('Enter still sends Print', new URL(page.url()).searchParams.get('do'), 'print')
  await page.click('#prices'); expect('toggle does nothing', await page.getAttribute('#prices', 'aria-pressed'), 'false')
  const posts = []; page.on('request', (r) => { if (r.method() === 'POST') posts.push(r.postData()) })
  await open(page, base); await page.click('#bold'); expect('Bold sends nothing', posts.length, 0)
  await page.dblclick('#saving'); await page.waitForTimeout(800)
  see('Save double clicked: posts', posts)
  await open(page, base)
  expect('Stop is hidden', await page.isVisible('#stop'), false)
  expect('no busy, no skeleton', await page.locator('[aria-busy], .skeleton').count(), 0)
  await page.check('#printer')
  expect('part 4 stays unavailable', await page.getAttribute('#send', 'aria-disabled'), 'true')
}, { javaScriptEnabled: false })

await probe('8: reduced motion and 390px', async ({ page, base, engine, expect }) => {
  const fits = async (when) => expect(`${when}: no sideways overflow`, await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0)
  const shot = async (name, selector) => { if (shots) { await page.locator(selector).scrollIntoViewIfNeeded(); await page.screenshot({ path: `${shots}/${engine}-${name}.png` }) } }
  await open(page, base)
  await fits('loading'); await shot('1-print', '#arrived'); await shot('3-loading', '#list')
  await save(page).click(); await page.waitForTimeout(200)
  expect('ring still', await save(page).evaluate((b) => getComputedStyle(b, '::after').animationName), 'none')
  expect('words say work goes on', (await text(page, 'outcome')).startsWith('Saving'), true)
  await fits('saving'); await shot('2-saving', '#outcome')
  await settled(page); await page.waitForTimeout(500); await fits('after')
  await shot('3-loaded', '#list'); await shot('4-grey', '#sent')
}, { reducedMotion: 'reduce', viewport: { width: 390, height: 700 } })

await probe('9: opened from the disk, and a span in a busy button', async ({ page, blank, engine, expect, see }) => {
  const errors = []; page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto(`file://${file}`); await page.waitForTimeout(800)
  expect('from disk: toolbar module defined', await page.evaluate(() => !!customElements.get('insufferable-toolbar')), engine === 'firefox')
  see('from disk: first error', errors[0]?.slice(0, 120) ?? 'none')
  await page.click('#saving'); await page.waitForTimeout(3500)
  expect('from disk: Save works', (await text(page, 'outcome')).startsWith('Saved'), true)
  await blank('<button id="bare" aria-busy="true">Save</button> <button id="span" aria-busy="true"><span>Send</span></button>')
  expect('busy button, bare words, found by name', await page.getByRole('button', { name: 'Save' }).count(), 1)
  expect('busy button, words in a span, found by name (kit)', await page.getByRole('button', { name: 'Send' }).count(), 1)
  see('the two in the tree', await page.locator('body').ariaSnapshot())
})

// The least part 2 needs, as listed in the note.
const LEAST = `<form>
  <label for="note">Note</label>
  <textarea id="note"></textarea>
  <button id="go">Save</button>
</form>
<p role="status" id="out"></p>
<script>
let busy, key, sent
document.querySelector('form').onsubmit = async (event) => {
  event.preventDefault()
  if (busy) return
  busy = true
  const text = note.value
  if (text !== sent) [key, sent] = [crypto.randomUUID(), text]
  go.ariaBusy = 'true'
  out.textContent = 'Saving…'
  const unsure = 'We do not know whether it was saved. Saving again is safe.'
  try {
    const answer = await fetch('/notes', { method: 'POST', body: text,
      headers: { 'Idempotency-Key': key }, signal: AbortSignal.timeout(10000) })
    out.textContent = answer.ok ? 'Saved.'
      : answer.status < 500 ? 'Not saved: ' + await answer.text() : unsure
  } catch {
    out.textContent = unsure
  }
  busy = false
  go.ariaBusy = null
}
</script>`

await probe('10: the least part 2', async ({ page, blank, expect }) => {
  const keys = []
  let how = 'lost'
  await page.route('**/notes', async (route) => {
    keys.push(route.request().headers()['idempotency-key'])
    await new Promise((done) => setTimeout(done, 700))
    if (how === 'lost') return route.abort()
    route.fulfill({ status: how, body: 'the book is closed' })
  })
  await blank(LEAST)
  await page.fill('#note', 'Pick on Monday.')
  const press = async () => { await page.focus('#go'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await page.waitForFunction(() => !document.querySelector('[aria-busy]')) }
  await press()
  expect('two presses, one request; lost', [keys.length, await page.textContent('#out')], [1, 'We do not know whether it was saved. Saving again is safe.'])
  how = 500; await press()
  expect('500 is not knowing, same key', [keys[1] === keys[0], (await page.textContent('#out')).startsWith('We do not know')], [true, true])
  how = 422; await press()
  expect('refused', await page.textContent('#out'), 'Not saved: the book is closed')
  how = 200; await page.fill('#note', 'Pick on Tuesday.'); await press()
  expect('changed text, new key, saved', [keys[3] !== keys[0], await page.textContent('#out')], [true, 'Saved.'])
})
