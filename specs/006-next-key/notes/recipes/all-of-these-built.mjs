// The stranger's build of "All of these, and only these". Run: node all-of-these-built.mjs
import { probe } from '../../probes/browser.mjs'

const path = '/specs/006-next-key/notes/recipes/all-of-these-built.html'

function tools({ page, base }) {
  const sent = []
  const q = (js, arg) => page.evaluate(js, arg)
  const open = async (edit) => {
    await page.unrouteAll()
    await page.route(`**${path}*`, async (route) => {
      const response = await route.fetch()
      let body = await response.text()
      for (const [a, b] of edit ?? []) { if (!body.includes(a)) throw new Error(`no ${a}`); body = body.replace(a, b) }
      await route.fulfill({ response, body })
    })
    await page.route(/\/(orders|trees)$/, (route) => { sent.push(route.request().postData()); route.fulfill({ status: 204 }) })
    await page.goto(base + path)
  }
  const press = async (act) => {
    const n = sent.length
    await act()
    for (let i = 0; i < 50 && sent.length === n; i++) await page.waitForTimeout(50)
    return sent.length === n ? null : decodeURIComponent(sent.at(-1).replaceAll('+', ' '))
  }
  const orders = (body) => [...new URLSearchParams(body)].filter(([k]) => k === 'order').map(([, v]) => v).join(' ')
  const button = (name) => page.getByRole('button', { name, exact: true })
  const box = (n) => page.getByRole('checkbox', { name: `Select order ${n}`, exact: true })
  const words = () => page.locator('output').textContent()
  const head = () => q(() => { const a = document.getElementById('all'); return a.disabled ? 'disabled' : a.indeterminate ? 'mixed' : a.checked ? 'ticked' : 'clear' })
  return { sent, q, open, press, orders, button, box, words, head, all: () => page.locator('#all'), find: page.locator('#find'), unpaid: page.getByLabel('Unpaid only') }
}

await probe('built: with script', async (p) => {
  const { page, engine, expect, see } = p
  const t = tools(p)
  const send = () => t.press(() => t.button('Print').click()).then(t.orders)
  const narrowView = [['      box(row).disabled = row.hidden // without this line, the filter narrows only the view\n', '']]

  for (const [name, edit, want] of [
    ['choice', [], [['clear', 'None chosen. 1 more ticked, set aside by the filter'], ['ticked', '4 chosen. 1 more ticked, set aside by the filter'], '41 44 45 46']],
    ['view', narrowView, [['clear', '1 chosen, 1 of them not shown'], ['ticked', '5 chosen, 1 of them not shown'], '41 43 44 45 46']],
  ]) {
    await t.open(edit)
    await t.box(43).check()
    await t.unpaid.check()
    expect(`${name}: filter on`, [await t.head(), await t.words()], want[0])
    await t.all().click()
    expect(`${name}: header pressed`, [await t.head(), await t.words()], want[1])
    expect(`${name}: sent now`, await send(), want[2])
    await t.unpaid.uncheck()
    expect(`${name}: filter lifted`, [await t.words(), await send()], ['5 chosen', '41 43 44 45 46'])
  }

  await t.open()
  await t.box(41).check()
  await t.all().click()
  expect('mixed, first press', await t.words(), '6 chosen')
  await t.all().click()
  expect('second press', await t.words(), 'None chosen')
  await t.find.fill('zzz')
  expect('no row showing', await t.head(), 'disabled')
  await t.find.fill('paid')
  see('search "paid" shows', await t.q(() => document.querySelectorAll('tbody tr:not([hidden])').length))
  await t.find.fill('')
  expect('Enter in the search field sends', await t.press(() => t.find.press('Enter')), null)

  await t.box(41).check()
  expect('Enter on a row box', await t.press(() => t.box(41).press('Enter')), 'order=41&paid=42&paid=43&do=print')
  see('Enter on the header box', await t.press(() => t.all().press('Enter')))
  await t.open([['<button name="do" value="print">Print</button>\n    <button name="do" value="delete">Delete</button>', '<button name="do" value="delete">Delete</button>\n    <button name="do" value="print">Print</button>']])
  await t.box(41).check()
  expect('Enter, Delete written first', await t.press(() => t.box(41).press('Enter')), 'order=41&paid=42&paid=43&do=delete')

  await t.open()
  await t.box(41).check()
  await t.unpaid.check()
  see('Paid travels, hidden rows too', await t.press(() => t.button('Print').click()))
  await t.q(() => { document.body.insertAdjacentHTML('beforeend', '<form id="flags" action="/orders" method="post"></form>'); for (const b of document.querySelectorAll('[name=paid]')) b.setAttribute('form', 'flags') })
  expect('with form="flags"', await t.press(() => t.button('Print').click()), 'order=41&do=print')

  await t.open()
  await t.unpaid.check()
  await page.getByLabel('Order 41 is paid').check()
  see('Paid ticked while Unpaid only: row 41 hidden', await t.q(() => document.querySelector('tbody tr').hidden))

  await t.open()
  see('Print all 40, one ticked', (await t.box(44).check(), await t.press(() => t.button('Print all 40 orders').click())))
  see('nothing ticked, Delete', (await t.box(44).uncheck(), await t.press(() => t.button('Delete').click())))
  await t.button('Select all 40 orders').click()
  expect('after Select all 40', [await t.words(), await t.head(), await t.press(() => t.button('Delete').click())], ['All 40 orders chosen', 'clear', 'paid=42&paid=43&do=delete&scope=all-40'])
  await t.box(41).check()
  expect('a tick disables scope', await t.q(() => document.querySelector('[name=scope]').disabled), true)

  await t.open()
  await t.q(() => { document.querySelector('[name=order]').checked = true })
  see('script set checked, no call', await t.words())
  await t.q(() => { header(); count() })
  expect('after header() and count()', await t.words(), '1 chosen')
  await t.q(() => { const r = document.querySelector('tbody tr').cloneNode(true); r.querySelector('[name=order]').value = '47'; document.querySelector('tbody').append(r); filter() })
  expect('row added, filter()', await t.words(), '2 chosen')

  for (const cured of [false, true]) {
    await t.open()
    await t.q((cured) => {
      const f = document.getElementById('orders')
      f.insertAdjacentHTML('beforeend', '<button type="reset">Reset</button>')
      if (cured) f.addEventListener('reset', () => setTimeout(() => { header(); count() }))
    }, cured)
    await t.box(41).check()
    await t.button('Reset').click()
    await page.waitForTimeout(100)
    expect(`Reset, setTimeout ${cured}`, [await t.head(), await t.words()], cured ? ['clear', 'None chosen'] : ['mixed', ''])
  }

  for (const [label, edit] of [['with pageshow', []], ['without pageshow', [["addEventListener('pageshow', filter)", '']]]]) {
    for (const how of ['back', 'reload']) {
      await t.open(edit)
      await t.box(41).check()
      await t.box(44).check()
      await t.find.fill('vranja')
      if (how === 'back') { await page.getByRole('link', { name: 'Growers' }).click(); await page.waitForURL(/elsewhere/); await page.goBack() }
      else await page.reload()
      await page.waitForTimeout(500)
      see(`${label}, ${how}`, await t.q(() => ({ word: document.getElementById('find').value, ticked: [...document.querySelectorAll('[name=order]:checked')].map((b) => b.value).join(' '), hidden: document.querySelectorAll('tbody tr[hidden]').length, words: document.querySelector('output').textContent })))
      const got = await send()
      if (engine === 'chromium' && how === 'back') expect(`  sent`, got, label === 'with pageshow' ? '44' : '41 44')
      else see(`  sent`, got)
    }
  }

  await t.open()
  const change = () => t.press(() => t.button('Change 5 trees').click())
  expect('change, left alone', await change(), 'tree=3&tree=5&tree=8&tree=9&tree=12&ripe=&note=')
  await page.getByLabel('Ripe').selectOption('yes')
  await page.getByLabel('New note').fill('prune')
  see('change, changed', await change())
  await page.getByLabel('Remove the notes from all 5').check()
  see('change, note and Remove', await change())
  see('tree', (await p.ax('section')).replaceAll('\n', ' '))
  see('orders tree', (await p.ax('#orders')).split('\n').slice(0, 14).join(' '))
})

await probe('built: no script', async (p) => {
  const { page, expect, see } = p
  const t = tools(p)
  await t.open()
  expect('filter, header, Select all 40 hidden', [await page.locator('#find').isVisible(), await t.all().isVisible(), await page.locator('#every').isVisible()], [false, false, false])
  await t.box(42).check()
  see('Print', await t.press(() => t.button('Print').click()))
  see('change, left alone', await t.press(() => t.button('Change 5 trees').click()))
  await page.getByLabel('Remove the notes from all 5').check()
  see('change, emptied', await t.press(() => t.button('Change 5 trees').click()))
}, { javaScriptEnabled: false })
