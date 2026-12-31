// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// The specimen recipes/all-of-these.html, with real clicks and keys. After each step: the header's box,
// the rows ticked in sight and out of sight, the count's words and the form's two names.
// Controls: the kit's module as shipped must come out differently from the page's script (block 9).
// ONLY=1,9 runs some blocks.
import { readFileSync } from 'node:fs'
import { probe as run } from './browser.mjs'

const only = process.env.ONLY?.split(',')
const probe = (title, steps, options) => !only || only.includes(title[0]) ? run(title, steps, options) : null
const path = '/specs/006-next-key/recipes/all-of-these.html'
const source = readFileSync(new URL('../recipes/all-of-these.html', import.meta.url), 'utf8')
const built = readFileSync(new URL('../../../dist/components/table.js', import.meta.url), 'utf8')
const shippedSelector = "'tbody input[type=checkbox]:not(:disabled)'"
const definition = "'tbody:not([hidden]) > tr:not([hidden]) > :first-child input[type=checkbox]:not(:disabled)'"
if (!built.includes(shippedSelector)) throw new Error('table.js no longer holds the selector')

const swap = (text, from, to) => { if (!text.includes(from)) throw new Error(`no ${from}`); return text.replace(from, to) }
const serve = (page, body) => page.route(`**${path}*`, (route) => route.fulfill({ contentType: 'text/html', body }))
// The same document, with the kit's element in place of the page's own header().
const wrapped = swap(swap(swap(swap(source, 'function header() {', 'function header() { return'), 'if (event.target === all) for', 'if (false) for'),
  '<table>', '<insufferable-table><table>'), '</table>', '</table></insufferable-table><script type="module" src="/dist/components/table.js"></script>')

const wait = (page) => page.waitForTimeout(120)
const state = (page) => page.evaluate(() => {
  const all = document.querySelector('#all')
  const form = document.querySelector('#orders')
  const ticked = [...form.querySelectorAll('[name=order]:checked')]
  const seen = (box) => box.closest('tr').checkVisibility()
  return {
    header: (all.indeterminate ? 'mixed' : all.checked ? 'ticked' : 'clear') + (all.disabled ? ' (disabled)' : ''),
    inSight: ticked.filter(seen).map((b) => b.value).join(' '),
    outOfSight: ticked.filter((b) => !seen(b)).map((b) => b.value + (b.disabled ? ' off' : '')).join(' '),
    count: document.querySelector('#count').textContent,
    order: new FormData(form).getAll('order').join(' '),
    paid: new FormData(form).getAll('paid').join(' '),
    scope: new FormData(form).get('scope'),
  }
})

async function open(t, { meaning = 'choice', kit } = {}) {
  const { page, base } = t
  await page.unrouteAll()
  if (kit) {
    await serve(page, wrapped)
    await page.route('**/dist/components/table.js', (route) => route.fulfill({ contentType: 'text/javascript', body: kit === 'shipped' ? built : built.replace(shippedSelector, definition) }))
  }
  await page.goto(base + path)
  if (kit) await page.waitForFunction(() => customElements.get('insufferable-table'))
  if (meaning === 'view') await page.check('[value=view]')
}
// One step: do it, record, and hold the count to the form.
async function step(t, name, act) {
  await act?.(); await wait(t.page)
  const s = await state(t.page)
  t.see(name, s)
  if (!s.scope) {
    const [, n = 0, , away = 0] = s.count.match(/^(\d+) chosen(, (\d+) of them not shown)?/) ?? []
    t.expect(`  count agrees with the form (${name})`, [Number(n), Number(away)],
      [s.order ? s.order.split(' ').length : 0, s.outOfSight.split(' ').length ? (s.outOfSight.match(/\d+(?! off)\b/g) ?? []).length : 0])
  }
  return s
}
const tick = (page, ...n) => async () => { for (const each of n) await page.click(`[aria-label="Select order ${each}"]`) }
const find = (page, word) => () => page.locator('#find').pressSequentially(word)
const lift = (page) => async () => { await page.click('#find', { clickCount: 3 }); await page.keyboard.press('Backspace'); if (await page.isChecked('#unpaid')) await page.click('#unpaid') }
const unpaid = (page) => () => page.click('#unpaid')
const header = (page) => () => page.click('#all', { force: true })
const sent = (page) => page.textContent('#sent')

async function case1(t, meaning, kit) {
  const { page } = t
  await open(t, { meaning, kit })
  await step(t, `${meaning}: tick 43`, tick(page, 43))
  await step(t, `${meaning}: unpaid only`, unpaid(page))
  const pressed = await step(t, `${meaning}: press the header's box`, header(page))
  const lifted = await step(t, `${meaning}: lift the filter`, lift(page))
  return { pressed: pressed.order, paidPressed: pressed.paid, header: pressed.header, lifted: lifted.order }
}

await probe('1: tick 43, filter it away, press the header', async (t) => {
  const choice = await case1(t, 'choice')
  t.expect('choice: sent while filtered', choice.pressed, '41 44 45 46')
  t.expect('choice: ticked once lifted', choice.lifted, '41 43 44 45 46')
  const view = await case1(t, 'view')
  t.expect('view: sent while filtered', view.pressed, '41 43 44 45 46')
})

await probe('2: two, filter, two more, print', async (t) => {
  const { page } = t
  for (const meaning of ['choice', 'view']) {
    await open(t, { meaning })
    await step(t, `${meaning}: tick 41 43`, tick(page, 41, 43))
    await step(t, `${meaning}: find vranja`, find(page, 'vranja'))
    const during = await step(t, `${meaning}: tick 44 46`, tick(page, 44, 46))
    await page.click('text=Print'); const early = await sent(page)
    t.see(`${meaning}: Print while filtered`, early)
    await step(t, `${meaning}: lift`, lift(page))
    await page.click('text=Print')
    t.expect(`${meaning}: Print after lifting`, (await sent(page)).match(/order=\d+/g).join(' '), 'order=41 order=43 order=44 order=46')
    t.expect(`${meaning}: chosen while filtered`, during.order, meaning === 'choice' ? '44 46' : '41 43 44 46')
  }
})

await probe('3 and 4: all ticks out of sight, then no rows', async (t) => {
  const { page } = t
  for (const meaning of ['choice', 'view']) {
    await open(t, { meaning })
    await step(t, `${meaning}: tick 41 43`, tick(page, 41, 43))
    await step(t, `${meaning}: find vranja (both ticks go)`, find(page, 'vranja'))
    await step(t, `${meaning}: lift`, lift(page))
    const none = await step(t, `${meaning}: find medlar (no rows)`, find(page, 'medlar'))
    t.expect(`${meaning}: header with no rows`, none.header, 'clear (disabled)')
    const after = await step(t, `${meaning}: press the header`, header(page))
    t.expect(`${meaning}: the press changes nothing`, after, none)
  }
})

await probe('5: the header from mixed', async (t) => {
  const { page } = t
  for (const [how, press] of [['click', () => page.click('#all')], ['Space', async () => { await page.focus('#all'); await page.keyboard.press('Space') }]]) {
    await open(t)
    await step(t, `${how}: tick 42`, tick(page, 42))
    t.expect(`${how}: first press ticks all`, (await step(t, `${how}: press`, press)).header, 'ticked')
    t.expect(`${how}: second press clears`, (await step(t, `${how}: press again`, press)).header, 'clear')
  }
})

await probe('6: Enter on a row box', async (t) => {
  const { page } = t
  for (const order of ['Print then Delete', 'Delete then Print']) {
    await open(t)
    if (order === 'Delete then Print') await page.evaluate(() => { const d = document.querySelector('[value=delete]'); d.parentNode.insertBefore(d, document.querySelector('[value=print]')) })
    await page.click('[aria-label="Select order 41"]')
    await page.keyboard.press('Shift') // no effect; keeps the focus where the click left it
    await page.focus('[aria-label="Select order 44"]'); await page.keyboard.press('Enter'); await wait(page)
    t.see(`${order}: Enter on the unticked box of 44`, [await sent(page), await page.isChecked('[aria-label="Select order 44"]')])
    t.expect(`${order}: the first submit button`, (await sent(page)).split(':')[0], `Sent by ${order.split(' ')[0]}`)
    await page.focus('#all'); await page.keyboard.press('Enter'); await wait(page)
    t.see(`${order}: then Enter on the header's box`, await sent(page))
  }
})

await probe('7: the Paid box in a filtered row', async (t) => {
  const { page } = t
  for (const both of [false, true]) {
    await open(t)
    await tick(page, 41, 43)(); await unpaid(page)()
    if (both) await page.evaluate(() => { for (const b of document.querySelectorAll('tr[hidden] [name=paid]')) b.disabled = true })
    const s = await step(t, `paid box ${both ? 'disabled too' : 'left enabled'}`)
    t.expect(`paid sent, ${both ? 'both disabled' : 'row box only'}`, s.paid, both ? '' : '42 43')
  }
})

await probe('8: the whole list of 40', async (t) => {
  const { page } = t
  await open(t)
  const all = await step(t, 'press Select all 40', () => page.click('#every'))
  t.expect('it sends the scope', all.scope, 'all-40')
  await page.click('text=Print'); t.see('Print', await sent(page))
  t.expect('untick 42 drops the scope', (await step(t, 'untick 42', tick(page, 42))).scope, null)
  await step(t, 'press again', () => page.click('#every'))
  t.expect('a filter drops the scope', (await step(t, 'unpaid only', unpaid(page))).scope, null)
  t.expect('choice filter disables the button', await page.isDisabled('#every'), true)
  await open(t, { meaning: 'view' })
  await unpaid(page)()
  await step(t, 'view filter, then Select all 40', () => page.click('#every'))
})

for (const scripted of [false, true]) {
  await probe(`N: no script, ${scripted ? 'script-only parts shown anyway (control)' : 'as written'}`, async (t) => {
    const { page, base, see, expect } = t
    if (scripted) await serve(page, source.replace(/ hidden(?=[ >])/g, '').replace(' type="hidden"', ' type="hidden"'))
    await page.goto(base + path)
    see('visible', await page.evaluate(() => ['#find', '#all', '#every', '#count', '#sends'].filter((s) => { const e = document.querySelector(s); return e.checkVisibility() && e.getBoundingClientRect().width > 0 })))
    await tick(page, 41)()
    if (scripted) {
      await page.click('#all'); await page.click('#every'); await find(page, 'vranja')(); await wait(page)
      see('after header, Select all 40 and a search', { rowsTicked: await page.locator('[name=order]:checked').count(), rowsShown: await page.locator('tbody tr:visible').count(), header: await page.isChecked('#all') })
    }
    await page.focus('[aria-label="Select order 41"]'); await page.keyboard.press('Enter'); await page.waitForURL(/\?/)
    expect('Enter sends by the first button', new URL(page.url()).search, '?order=41&paid=42&paid=43&do=print')
    await page.click('text=Delete'); await page.waitForURL(/delete/)
    see('Delete goes to', new URL(page.url()).search)
  }, { javaScriptEnabled: false })
}

for (const kit of ['shipped', 'definition']) {
  await probe(`9: the kit's element, ${kit}`, async (t) => {
    const { page } = t
    for (const meaning of ['choice', 'view']) {
      const got = await case1(t, meaning, kit)
      const want = kit === 'shipped'
        ? { pressed: meaning === 'choice' ? '41 44 45 46' : '41 42 43 44 45 46', paid: '41 42 43 44 45 46' }
        : { pressed: meaning === 'choice' ? '41 44 45 46' : '41 43 44 45 46', paid: '42 43' }
      t.expect(`${meaning}: order and paid after the press`, { pressed: got.pressed, paid: got.paidPressed }, want)
    }
    // case 3 and 4
    await open(t, { meaning: 'view', kit })
    await step(t, 'tick 41 43', tick(page, 41, 43))
    await step(t, 'find vranja', find(page, 'vranja'))
    await step(t, 'lift', lift(page))
    const none = await step(t, 'find medlar', find(page, 'medlar'))
    await step(t, 'press the header', header(page))
    t.see('header enabled with no rows', !none.header.includes('disabled'))
    // case 7
    await open(t, { kit })
    await tick(page, 41, 43)(); await unpaid(page)()
    await step(t, 'paid left enabled')
    await page.evaluate(() => { for (const b of document.querySelectorAll('tr[hidden] [name=paid]')) b.disabled = true })
    await step(t, 'paid disabled too')
  })
}

// Control for the count's agreement with the form: a count that forgets `disabled` must disagree.
await probe('0: control, a count that forgets disabled', async (t) => {
  await serve(t.page, swap(source, 'const chosen = ticked.filter((row) => !box(row).disabled)', 'const chosen = ticked'))
  await t.page.goto(t.base + path)
  await tick(t.page, 43)(); await unpaid(t.page)(); await wait(t.page)
  const s = await state(t.page)
  t.expect('count and form disagree', [s.count, s.order], ['1 chosen, 1 of them not shown', ''])
})
