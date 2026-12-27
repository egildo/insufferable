// Dates, times and durations: the native fields, the calendar in use, and the composed date picker.
// SHOTS=folder keeps screenshots of the date fields.
import { probe } from './browser.mjs'

const shots = process.env.SHOTS

for (const locale of ['en-US', 'it-IT']) await probe(`known date, ${locale}`, async ({ page, blank, see, expect, engine }) => {
  await blank(`<form><label>Picked on <input type="date" name="d" required max="2026-12-21"></label><button>Save</button></form>
    <script>const f=document.forms[0],i=f.d;window.log=[];for(const t of ['input','change','invalid'])i.addEventListener(t,()=>log.push(t+':'+JSON.stringify(i.value)));f.addEventListener('submit',e=>{e.preventDefault();log.push('submit:'+new FormData(f).get('d'))})</script>`)
  const state = () => page.evaluate(() => { const i = document.forms[0].d, v = i.validity; return { value: i.value, flags: ['valueMissing', 'badInput', 'rangeOverflow'].filter((k) => v[k]), events: log.splice(0) } })
  const type = async (parts) => { await page.evaluate(() => { document.forms[0].reset(); document.activeElement.blur(); log.length = 0 }); await page.locator('input').focus(); for (const p of parts) await page.keyboard.type(p, { delay: 40 }) }
  see('type support', await page.evaluate(() => Object.fromEntries(['date', 'month', 'week', 'time', 'datetime-local'].map((t) => { const i = document.createElement('input'); i.type = t; return [t, i.type] }))))
  await type(['01', '02', '2026'])
  const first = await state()
  see('typed 01 02 2026', first)
  const dayFirst = first.value === '2026-02-01'
  see('order of the parts', dayFirst ? 'day, month' : first.value === '2026-01-02' ? 'month, day' : 'unknown')
  if (shots) await page.locator('label').screenshot({ path: `${shots}/date-${locale}-${engine}.png` })
  const dm = (d, m) => dayFirst ? [d, m] : [m, d]
  for (const [name, parts] of [['partial: two parts only', dm('12', '11')], ['31 February 2026', [...dm('31', '02'), '2026']], ['beyond max 25 12 2026', [...dm('25', '12'), '2026']], ['leap 29 02 2028', [...dm('29', '02'), '2028']], ['29 02 2027', [...dm('29', '02'), '2027']], ['year half typed 12 11 20', [...dm('12', '11'), '20']]]) {
    await type(parts)
    see(name, await state())
    await page.keyboard.press('Enter')
    see(`${name}, after Enter`, await state())
  }
  await type(dm('12', '11'))
  await page.getByRole('button').click()
  see('partial, Save clicked', { ...(await state()), message: await page.evaluate(() => document.forms[0].d.validationMessage) })
  await page.evaluate(() => { document.forms[0].noValidate = true })
  await page.getByRole('button').click()
  see('partial, novalidate submit', await state())
  expect('script: 29 Feb 2028 kept, 2027 and 31 Feb dropped', await page.evaluate(() => ['2028-02-29', '2027-02-29', '2026-02-31'].map((v) => { const i = document.createElement('input'); i.type = 'date'; i.value = v; return i.value })), ['2028-02-29', '', ''])
  await blank(`<form><fieldset><legend>Picked on</legend><label>Day <input name="day" inputmode="numeric" size="2"></label><label>Month <input name="month" inputmode="numeric" size="2"></label><label>Year <input name="year" inputmode="numeric" size="4"></label></fieldset></form>`)
  await page.getByLabel('Day').fill('31'); await page.getByLabel('Month').fill('2')
  see('three fields, 31 February with no year, FormData', await page.evaluate(() => Object.fromEntries(new FormData(document.forms[0]))))
}, { locale })

await probe('calendar before script', async ({ page, blank, see, ax }) => {
  await blank(`<insufferable-calendar value="2026-11-02" previous="Previous month" next="Next month"></insufferable-calendar>`)
  see('empty element: text', await page.evaluate(() => document.querySelector('insufferable-calendar').innerText))
  see('empty element: body tree', await ax('body'))
  await blank(`<table><caption>Saturdays in November 2026</caption><thead><tr><th>Saturday</th><th>State</th></tr></thead><tbody>
    <tr><th><time datetime="2026-11-07">7 November</time></th><td>Taken</td></tr><tr><th><time datetime="2026-11-14">14 November</time></th><td>Free</td></tr></tbody></table>`)
  see('hand-written table', await ax('table'))
})

await probe('calendar in use', async ({ page, blank, see }) => {
  const open = async (value = '2026-11-30', extra = '') => {
    await blank(`<insufferable-calendar lang="en-GB" value="${value}" ${extra} previous="Previous month" next="Next month"></insufferable-calendar><script type="module" src="/dist/components/calendar.js"></script>`)
    await page.waitForSelector('td > button')
    await page.evaluate(() => { window.cal = document.querySelector('insufferable-calendar'); window.sent = []; cal.addEventListener('command', (e) => sent.push(e.command + ' ' + e.source.value)) })
    await page.locator(`td > button[value="${value}"]`).focus()
  }
  const state = () => page.evaluate(() => { const a = document.activeElement; return { shown: cal.querySelector('h2').textContent, monthAttr: cal.getAttribute('month'), chosen: cal.getAttribute('value'), focus: a.value || a.tagName, tabstop: cal.querySelector('td > button[tabindex="0"]')?.value, today: cal.querySelector('[aria-current=date]')?.value ?? null, disabled: a.getAttribute?.('aria-disabled') ?? null, sent: sent.splice(0) } })
  const run = async (name, keys) => { for (const k of keys) await page.keyboard.press(k); see(name, await state()) }
  await open(); await run('start', []); await run('ArrowRight over month end', ['ArrowRight']); await run('then ArrowLeft', ['ArrowLeft'])
  await open('2026-10-31'); await run('31 Oct, PageDown', ['PageDown']); await run('then PageUp', ['PageUp'])
  await open(); await run('Shift PageDown', ['Shift+PageDown'])
  await open('2026-11-12', 'max="2026-11-20"'); await run('max 20 Nov, PageDown', ['PageDown']); await run('again PageDown', ['PageDown'])
  await open('2026-11-12', 'min="2026-11-12"'); await page.locator('td > button[value="2026-11-11"]').focus(); await run('Enter on an unavailable day', ['Enter'])
  await open('2026-11-12'); await page.evaluate(() => document.addEventListener('command', (e) => { if (e.command === '--select') e.preventDefault() }, { capture: true })); await run('refused --select: ArrowRight, Enter', ['ArrowRight', 'Enter'])
  const refuse = () => page.evaluate(() => document.addEventListener('command', (e) => { if (e.command === '--show') e.preventDefault() }, { capture: true }))
  await open(); await refuse(); await run('refused --show by ArrowRight', ['ArrowRight']); await run('next ArrowLeft', ['ArrowLeft'])
  await open(); await refuse(); await run('refused --show by PageDown', ['PageDown']); await run('next ArrowUp', ['ArrowUp'])
  const late = () => page.evaluate(() => document.addEventListener('command', (e) => { if (e.command !== '--show') return; e.preventDefault(); const m = e.source.value; setTimeout(() => cal.setAttribute('month', m), 300) }, { capture: true }))
  await open(); await late(); await run('late: before the answer', ['ArrowRight']); await page.waitForTimeout(500); await run('late: after 300 ms', [])
  await open(); await late(); await run('late, person moves on: ArrowRight then ArrowUp', ['ArrowRight', 'ArrowUp']); await page.waitForTimeout(500); await run('late, person moved: after answer', [])
  await open(); await refuse(); await run('refused, then ArrowRight', ['ArrowRight']); await page.evaluate(() => cal.setAttribute('value', '2026-11-05')); await run('app writes value only', [])
  await open(); await page.evaluate(() => cal.addEventListener('command', (e) => e.preventDefault())); await run('cancelled on the element itself, after it connected (the wrong place)', ['ArrowRight'])
  await open('2026-11-12'); await page.locator('header > button').last().focus(); await run('Enter on the Next month button', ['Enter'])
  await open('2026-11-12'); await refuse(); await page.locator('header > button').last().focus(); await run('Enter on Next month, refused', ['Enter'])
  // an app that owns the month
  await open('2026-11-12')
  await page.evaluate(() => { window.app = { month: '2026-11' }; cal.setAttribute('month', app.month); document.addEventListener('command', (e) => { if (e.command !== '--show') return; e.preventDefault(); app.month = e.source.value; cal.setAttribute('month', app.month) }, { capture: true }) })
  await page.locator('td > button[value="2026-11-12"]').focus(); await run('owned month, Shift PageDown', ['Shift+PageDown'])
  see('app state', await page.evaluate(() => app.month))
  await page.evaluate(() => cal.setAttribute('month', app.month)); await run('app re-applies its state', [])
})

await probe('heading and week start', async ({ page, blank, see, expect }) => {
  await blank(`<insufferable-calendar value="2026-11-12" previous="Previous month" next="Next month"></insufferable-calendar><script type="module" src="/dist/components/calendar.js"></script>`)
  await page.waitForSelector('td > button')
  see('MutationObserver after next month', await page.evaluate(async () => {
    const cal = document.querySelector('insufferable-calendar'), old = cal.querySelector('h2'), seen = []
    new MutationObserver((all) => all.forEach((m) => seen.push({ type: m.type, target: m.target.localName, added: [...m.addedNodes].map((n) => n.localName), removed: [...m.removedNodes].map((n) => n.localName) }))).observe(cal, { childList: true, subtree: true, characterData: true })
    cal.setAttribute('month', '2026-12'); await 0
    return { seen, sameHeading: old === cal.querySelector('h2'), oldConnected: old.isConnected, newText: cal.querySelector('h2').textContent }
  }))
  see('first weekday by lang', await page.evaluate(async () => { const out = {}; for (const lang of ['en-US', 'en-GB', 'it', 'ar-EG', 'en']) { const c = document.querySelector('insufferable-calendar'); c.lang = lang; c.setAttribute('month', '2026-11'); c.setAttribute('month', '2026-12'); out[lang] = c.querySelector('th').abbr } return { out, getWeekInfo: 'getWeekInfo' in Intl.Locale.prototype, weekInfo: 'weekInfo' in Intl.Locale.prototype } }))
  for (const [date, month] of [['2028-02-29', 'February 2028'], ['2027-02-29', null]]) {
    const got = await page.evaluate((d) => { const c = document.querySelector('insufferable-calendar'); c.lang = 'en-GB'; c.removeAttribute('month'); c.setAttribute('value', d); return { heading: c.querySelector('h2').textContent, selected: c.querySelector('[aria-selected=true] > button')?.value ?? null } }, date)
    if (month) expect(`calendar value ${date}`, got, { heading: month, selected: date }); else see(`calendar value ${date}`, got)
  }
}, { locale: 'en-GB' })

await probe('composed picker', async ({ page, blank, see, engine }) => {
  await blank(`<label>Picked on <input type="date" id="d" min="2026-09-01" max="2026-12-21"></label>
<button type="button" commandfor="pick" command="toggle-popover">Choose date</button>
<div popover id="pick">
  <insufferable-calendar lang="en-GB" min="2026-09-01" max="2026-12-21" previous="Previous month" next="Next month"></insufferable-calendar>
</div>
<script type="module" src="/dist/components/calendar.js"></script>
<script type="module">
  const field = document.querySelector('#d'), pick = document.querySelector('#pick'), cal = pick.firstElementChild
  field.addEventListener('change', () => field.value ? cal.setAttribute('value', field.value) : cal.removeAttribute('value'))
  cal.addEventListener('command', (event) => {
    if (event.command !== '--select' || event.source.ariaDisabled === 'true') return
    field.value = event.source.value
    field.dispatchEvent(new Event('input', { bubbles: true }))
    field.dispatchEvent(new Event('change', { bubbles: true }))
    pick.hidePopover()
  })
  window.ready = true
</script>`)
  await page.waitForFunction(() => window.ready)
  const state = () => page.evaluate(() => { const a = document.activeElement; return { open: document.querySelector('#pick').matches(':popover-open'), focus: a.id || a.value || a.textContent.trim().slice(0, 20) || a.tagName, field: d.value } })
  const opener = page.getByRole('button', { name: 'Choose date' })
  await opener.focus(); await page.keyboard.press('Enter'); see('opened by Enter', await state())
  const tabs = []
  for (let n = 0; n < 4; n++) { await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); tabs.push((await state()).focus) }
  see('Tab from the opener', tabs)
  await page.keyboard.press('Escape'); see('Escape from inside', await state())
  await opener.focus(); await page.keyboard.press('Enter'); await page.locator('td > button[tabindex="0"]').focus(); await page.keyboard.press('Escape'); see('Escape with a day focused', await state())
  see('tab stop on opening, and whether it is available', await page.evaluate(() => { const b = document.querySelector('td > button[tabindex="0"]'); return [b.value, b.ariaDisabled] }))
  await opener.focus(); await page.keyboard.press('Enter'); await page.locator('td > button[tabindex="0"]').focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); see('chosen by Enter', await state())
  // what a script-written value alone fires
  see('events from field.value= alone', await page.evaluate(() => { let n = []; for (const t of ['input', 'change']) d.addEventListener(t, () => n.push(t)); d.value = '2026-10-01'; return n }))
  if (shots) await page.screenshot({ path: `${shots}/composed-${engine}.png`, clip: { x: 0, y: 0, width: 500, height: 80 } })
})

await probe('two dates, clocks, durations', async ({ page, blank, see, ax, engine }) => {
  await blank(`<form><fieldset><legend>Away</legend><label>From <input type="date" name="from" id="from"></label><label>To <input type="date" name="to" id="to"></label></fieldset><button>Save</button></form>
    <script>from.oninput=()=>to.min=from.value;document.forms[0].onsubmit=e=>e.preventDefault()</script>`)
  await page.locator('#from').fill('2026-12-03'); await page.locator('#to').fill('2026-12-09'); await page.locator('#from').fill('2026-12-15')
  const two = () => page.evaluate(() => ({ underflow: to.validity.rangeUnderflow, userInvalid: to.matches(':user-invalid'), message: to.validationMessage, focus: document.activeElement.id }))
  see('From moved past To', await two())
  await page.getByRole('button').click(); see('after Save', await two())
  await blank(`<form><input type="datetime-local" name="at" id="at"><input type="time" name="t" id="t" min="22:00" max="02:00"></form>`)
  await page.locator('#at').fill('2027-03-28T02:30')
  see('skipped local time (Europe/Rome)', await page.evaluate(() => ({ submitted: new FormData(document.forms[0]).get('at'), valid: at.validity.valid, asDate: new Date(at.value).toString().slice(0, 33) })))
  await page.locator('#at').fill('2027-10-31T02:30')
  see('repeated local time', await page.evaluate(() => ({ valid: at.validity.valid, instant: new Date(at.value).toISOString() })))
  see('time min 22:00 max 02:00', await page.evaluate(() => Object.fromEntries(['23:00', '01:00', '12:00'].map((v) => { t.value = v; return [v, t.validity.valid ? 'valid' : [t.validity.rangeUnderflow && 'under', t.validity.rangeOverflow && 'over'].filter(Boolean).join('+')] }))))
  see('support', await page.evaluate(() => ({ Temporal: typeof Temporal, DurationFormat: typeof Intl.DurationFormat, RelativeTimeFormat: typeof Intl.RelativeTimeFormat, sample: Intl.DurationFormat && new Intl.DurationFormat('en', { style: 'long' }).format({ minutes: 40 }) })))
  await blank(`<p>Time on the stove: <time datetime="PT40M">forty minutes</time></p>
    <p>Gone: <time datetime="PT12M">twelve minutes</time></p>
    <p><label>Cooking <progress value="12" max="40">12 of 40 minutes</progress></label></p>
    <p><label>Cooking meter <meter value="12" max="40">12 of 40 minutes</meter></label></p>
    <p>Gone: <output>12 min</output></p><p role="timer" aria-label="Elapsed">12:00</p>
    <label>Minutes <input type="number" value="40" min="1"></label><label>As time <input type="time" value="00:40"></label><label>As text <input value="about 40 min"></label>`)
  see('tree', '\n' + await ax('body'))
  if (engine === 'chromium') {
    const session = await page.context().newCDPSession(page)
    const { nodes } = await session.send('Accessibility.getFullAXTree')
    see('CDP role, name, live', nodes.filter((n) => !n.ignored && /time|progress|meter|status|timer|Time/i.test(n.role.value)).map((n) => [n.role.value, n.name?.value, n.properties?.find((p) => p.name === 'live')?.value.value ?? '-', n.value?.value ?? '']))
  }
  if (shots) { await page.locator('input[type=time]').screenshot({ path: `${shots}/time-${engine}.png` }) }
}, { locale: 'en-US', timezoneId: 'Europe/Rome' })

// WebKit's date field ignored typing after locator.focus(); try reaching it by Tab and by a click.
await probe('known date, WebKit by Tab and by click', async ({ page, blank, see }) => {
  await blank(`<button>before</button> <input type="date">`)
  const value = () => page.evaluate(() => [document.querySelector('input').value, document.querySelector('input').validity.badInput])
  await page.locator('button').focus(); await page.keyboard.press('Alt+Tab'); await page.keyboard.type('01022026', { delay: 80 }); see('by Tab, typed 01022026', await value())
  await page.locator('input').click({ position: { x: 14, y: 14 } }); for (const k of ['Digit0', 'Digit3', 'Digit0', 'Digit4', 'Digit2', 'Digit0', 'Digit2', 'Digit6']) await page.keyboard.press(k, { delay: 40 }); see('by click, keys 03 04 2026', await value())
  await page.keyboard.press('ArrowUp'); see('then ArrowUp', await value())
}, { engines: ['webkit'] })

await probe('calendar tab stop after arrows; untouched date field', async ({ page, blank, see, engine }) => {
  await blank(`<button>before</button><insufferable-calendar value="2026-11-12" previous="Previous month" next="Next month"></insufferable-calendar><button>after</button><input type="date" required><script type="module" src="/dist/components/calendar.js"></script>`)
  await page.waitForSelector('td > button')
  see('untouched required date field', await page.evaluate(() => { const v = document.querySelector('input').validity; return { badInput: v.badInput, valueMissing: v.valueMissing } }))
  await page.locator('td > button[tabindex="0"]').focus(); await page.keyboard.press('ArrowDown')
  const at = () => page.evaluate(() => ({ focus: document.activeElement.value || document.activeElement.textContent, tabstop: document.querySelector('td > button[tabindex="0"]').value }))
  see('after ArrowDown', await at())
  await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); see('Tab', await at())
  await page.keyboard.press(engine === 'webkit' ? 'Alt+Shift+Tab' : 'Shift+Tab'); see('Shift+Tab back', await at())
})
