// A stranger's build of recipes/the-day.md, and what the recipe says about it.
import { probe } from '../../probes/browser.mjs'

const url = '/specs/006-next-key/notes/recipes/the-day-built.html'

await probe('the day, built from the recipe', async ({ page, base, see, expect, ax, blank }) => {
  const sent = []
  await page.route(/\/(pickings|visits|press)$/, (route) => { sent.push(route.request().postData()); route.fulfill({ status: 204 }) })
  const open = async () => { await page.goto(base + url); await page.waitForTimeout(400) }
  const press = async (name) => { sent.length = 0; await page.getByRole('button', { name }).click(); await page.waitForTimeout(250); return [...sent] }
  await open()

  // Held date
  const picked = page.locator('[name=picked]')
  expect('empty date is not sent', await press('Save'), [])
  await picked.fill('2026-11-12')
  expect('a held date is sent', await press('Save'), ['picked=2026-11-12'])

  // Typing a year, with and without min
  for (const min of ['2026-09-01', null]) {
    await blank(`<form action="/pickings" method="post"><input type="date" name="d" ${min ? `min="${min}" max="2026-12-31"` : ''} required><button>Save</button></form>
      <script>window.seen=[];d=document.querySelector('input');d.onchange=()=>seen.push(d.value+(d.validity.valid?' valid':' invalid'))</script>`, { css: false })
    await page.locator('input').click({ position: { x: 8, y: 8 } })
    await page.keyboard.type('11122026', { delay: 60 })
    see(`typing 11 12 2026, min ${min}: change events`, await page.evaluate(() => window.seen))
    see(`  sent`, await press('Save'))
  }

  // step="7"
  for (const min of [null, '2026-09-01', '2026-11-07']) {
    await blank(`<input type="date" step="7" ${min ? `min="${min}"` : ''}>`, { css: false })
    const ok = await page.evaluate(() => ['2026-11-12', '2026-11-13', '2026-11-14', '2026-11-17'].filter((v) => { const i = document.querySelector('input'); i.value = v; return i.validity.valid }))
    see(`step=7, min ${min}: of Thu 12, Fri 13, Sat 14, Tue 17 valid`, ok)
  }

  // She is looking for it
  await open()
  expect('nothing chosen is not sent', await press('Ask for this day'), [])
  see('focus and message after that', await page.evaluate(() => [document.activeElement.value, document.querySelector('[value="2026-11-14"]').validationMessage, document.querySelector('[value="2026-11-07"]').willValidate]))
  await open()
  await page.locator('[name=picked]').evaluate((e) => e.closest('form').querySelector('button').focus())
  await page.keyboard.press('Tab')
  const at = () => page.evaluate(() => `${document.activeElement.tagName} ${document.activeElement.value ?? ''} checked=${document.querySelector('[name=day]:checked')?.value ?? 'none'}`)
  see('Tab from Save lands on', await at())
  await page.locator('[value="2026-11-14"]').focus()
  for (const key of ['ArrowDown', 'ArrowDown', 'ArrowUp']) { await page.keyboard.press(key); see(key, await at()) }
  see('sent only on the button', sent)
  expect('the button sends it', (await press('Ask for this day')).length, 1)
  see('tree of the list', await ax('fieldset'))

  // She finds it by its place in the week
  await open()
  see('calendar element defined', await page.evaluate(() => !!customElements.get('insufferable-calendar')))
  see('sentence still there', (await page.locator('insufferable-calendar').textContent()).includes('Type the date'))
  see('calendar tree', (await ax('insufferable-calendar')).split('\n').slice(0, 14).join('\n'))
  see('value property', await page.evaluate(() => typeof document.querySelector('insufferable-calendar').value))
  const field = page.locator('[name=pressing]')
  await field.fill('2026-12-10')
  see('field to month: heading or selection after 10 December', await page.evaluate(() => { const m = document.querySelector('insufferable-calendar'); return [m.value, m.querySelector('[aria-selected=true], [aria-pressed=true], [aria-current]')?.outerHTML.slice(0, 160), m.innerText.split('\n')[0]] }))
  await field.fill('2026-11-01')
  await page.evaluate(() => { window.got = []; const m = document.querySelector('insufferable-calendar'); for (const t of ['input', 'change']) m.addEventListener(t, () => got.push(`${t} ${m.value}`)) })
  const day = page.locator('insufferable-calendar').getByRole('button', { name: /(^|\D)19(\D|$)/ }).or(page.locator('insufferable-calendar').getByRole('gridcell', { name: /(^|\D)19(\D|$)/ })).first()
  see('click 19 November', await day.click({ timeout: 3000 }).then(() => 'clicked', (e) => e.message.split('\n')[0]))
  see('events from the month', await page.evaluate(() => window.got))
  see('month to field', await field.inputValue())
  expect('a taken day is not sent', (await field.inputValue()) === '2026-11-19' ? await press('Book') : 'field never got the day', [])

  // Whatever stands between the tags
  await blank(`<insufferable-calendar>Kept? <input value="2026-11-12"></insufferable-calendar>`)
  await page.addScriptTag({ type: 'module', url: '/dist/components/calendar.js' })
  await page.waitForTimeout(400)
  see('inside the tags after the script', await page.evaluate(() => { const m = document.querySelector('insufferable-calendar'); return [m.textContent.includes('Kept?'), !!m.querySelector('input[value="2026-11-12"]')] }))
}, { locale: 'en-US' })

// Stopping at a two-digit year, and what a person with developer tools would find the month doing.
await probe('the day, two more questions', async ({ page, base, see, blank }) => {
  const sent = []
  await page.route(/\/(pickings|press)$/, (route) => { sent.push(route.request().postData()); route.fulfill({ status: 204 }) })
  await page.goto(base + url)
  for (const min of ['2026-09-01', null]) {
    sent.length = 0
    await blank(`<form action="/pickings" method="post"><input type="date" name="d" ${min ? `min="${min}"` : ''} required><button>Save</button></form>`, { css: false })
    await page.locator('input').click({ position: { x: 8, y: 8 } })
    await page.keyboard.type('111220', { delay: 60 })
    await page.getByRole('button', { name: 'Save' }).click()
    await page.waitForTimeout(250)
    see(`year typed as 20, Save, min ${min}: sent`, [...sent])
  }

  await page.addInitScript(() => {
    window.fired = []
    const dispatch = EventTarget.prototype.dispatchEvent
    EventTarget.prototype.dispatchEvent = function (e) { fired.push(`${e.type} on ${this.localName} ${JSON.stringify(e.detail ?? null)}`); return dispatch.call(this, e) }
  })
  sent.length = 0
  await page.goto(base + url)
  await page.waitForTimeout(400)
  await page.locator('[name=pressing]').fill('2026-11-01')
  await page.evaluate(() => { fired.length = 0 })
  await page.locator('insufferable-calendar button[value="2026-12-19"]').click()
  see('dispatched by the element on a day', await page.evaluate(() => fired))
  see('form data after the click', await page.evaluate(() => [...new FormData(document.querySelector('#press'))]))
  see('sent by the click alone', sent)
}, { locale: 'en-US', engines: ['chromium'] })
