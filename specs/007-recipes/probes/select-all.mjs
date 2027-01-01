// The header's box and the count, rows that cannot be chosen, a filter that sets a tick aside or does not, every row, and the server's reading.
import { printed, probe, serve, settles } from './lib.mjs'
const { html: [bare, script, search, every], wrong: [mistake], js: [js] } = printed('select-all')
const page_ = bare + script
const choose = new Function(`${js}; return choose`)()
const full = bare.replace('</form>', `${every.replace(/<script>[\s\S]*<\/script>/, '')}</form>`) + script + search + every.match(/<script>[\s\S]*<\/script>/)[0]
const view = full.replace(/\n\s*if \(box\) box\.disabled = row\.hidden[^\n]*/, '')

let body = ''
const server = await serve(({ method, path, body: sent }) => {
  if (method === 'POST') { body = sent; return '<!doctype html><title>Done</title>' }
  return path === '/away' ? '<!doctype html><title>Away</title>' : `${full}<a href="/away">away</a>`
})

await probe('select all', async ({ page, engine, expect, blank }) => {
  const count = () => page.textContent('output')
  const header = () => page.evaluate(() => { const a = document.getElementById('all'); return [a.checked, a.indeterminate, a.disabled] })
  const sent = (name = 'order') => page.evaluate((name) => new FormData(document.getElementById('orders')).getAll(name), name)

  await blank(bare, { css: false })
  expect('no script: no header box, no count, rows tick', [await page.isVisible('#all'), await count(), await page.locator('[name=order]').count()], [false, '', 2])

  await blank(page_, { css: false })
  expect('as it opens', [await count(), await header(), await page.isVisible('#all')], ['0 chosen. 1 cannot be chosen', [false, false, false], true])
  await page.check('[value="41"]')
  expect('one of two: mixed', [await count(), await header()], ['1 chosen. 1 cannot be chosen', [false, true, false]])
  await page.click('#all')
  expect('a press on the mixed box ticks every row', [await count(), await header(), await sent()], ['2 chosen. 1 cannot be chosen', [true, false, false], ['41', '42']])
  await page.click('#all')
  expect('and the next clears them', [await sent(), await header()], [[], [false, false, false]])
  expect('the mixed look is never sent', await page.evaluate(() => { document.querySelector('[value="41"]').click(); return [...new FormData(document.forms[0]).keys()] }), ['order'])
  await page.evaluate(() => { document.querySelector('[value="42"]').checked = true })
  expect('a tick by script tells nobody', await count(), '1 chosen. 1 cannot be chosen')
  await page.evaluate(() => document.forms[0].dispatchEvent(new Event('change')))
  expect('  until a change is sent', await count(), '2 chosen. 1 cannot be chosen')
  await page.evaluate(() => document.forms[0].reset())
  expect('reset', [await settles(count, '0 chosen. 1 cannot be chosen'), await header()], ['0 chosen. 1 cannot be chosen', [false, false, false]])

  for (const box of ['#all', '[value="41"]']) {
    await page.goto(server.at + '/orders'); body = ''
    await page.focus(box); await page.keyboard.press('Enter'); await settles(() => page.title(), 'Done')
    expect(`Enter on ${box} presses Print and ticks nothing`, body, 'do=print')
  }

  // The filter narrows the choice, then only the view.
  for (const [html, words, ids, after] of [
    [full, '0 chosen. 1 cannot be chosen. 1 more ticked, set aside by the filter', [], '1 chosen. 1 cannot be chosen. 1 more ticked, set aside by the filter'],
    [view, '1 chosen, 1 of them not shown. 1 cannot be chosen', ['41'], '2 chosen, 1 of them not shown. 1 cannot be chosen'],
  ]) {
    await blank(html, { css: false })
    await page.check('[value="41"]'); await page.fill('#find', 'vranja')
    expect('ticked, then filtered away', [await count(), await sent(), await header()], [words, ids, [false, false, false]])
    await page.click('#all')
    expect('  the header takes the rows shown', [await count(), await header()], [after, [true, false, false]])
    await page.fill('#find', '')
    expect('  lifted: both are sent', await sent(), ['41', '42'])
  }
  await blank(full, { css: false })
  await page.fill('#find', 'nothing like it')
  expect('no row shown: the header is off', await header(), [false, false, true])
  await page.focus('#find'); await page.keyboard.press('Enter'); await page.waitForTimeout(300)
  expect('Enter in the search field sends nothing', page.url().endsWith('blank.html'), true)

  // Every row.
  await page.fill('#find', '')
  await page.click('#every')
  expect('all 40', [await count(), await sent(), await sent('scope')], ['All 40 open orders chosen, on every page', ['41', '42'], ['all-40']])
  await page.uncheck('[value="41"]')
  expect('a tick by hand takes it back', [await count(), await sent('scope')], ['1 chosen. 1 cannot be chosen', []])
  await page.click('#every'); await page.click('#all')
  expect('so does the header', await sent('scope'), [])
  await page.click('#every'); await page.fill('#find', 'vranja')
  expect('and a filter, which also switches the button off', [await sent('scope'), await page.isDisabled('#every')], [[], true])
  await page.fill('#find', ''); await page.click('#every')
  await page.evaluate(() => document.getElementById('orders').reset())
  expect('and reset', [await sent('scope'), await settles(count, '0 chosen. 1 cannot be chosen')], [[], '0 chosen. 1 cannot be chosen'])

  // Back.
  await page.goto(server.at + '/orders')
  await page.check('[value="41"]'); await page.fill('#find', 'vranja'); await page.click('a'); await settles(() => page.title(), 'Away')
  await page.goBack(); await settles(() => page.title(), 'Fruit orders'); await page.waitForTimeout(500)
  const state = await page.evaluate(() => ({ word: document.getElementById('find').value, marked: document.querySelector('[value="41"]').checked, hidden: document.querySelector('[value="41"]').closest('tr').hidden, sent: new FormData(document.getElementById('orders')).getAll('order'), words: document.querySelector('output').textContent }))
  expect('after Back, the words are true', state.words, `${state.sent.length} chosen. 1 cannot be chosen${state.marked && state.hidden ? '. 1 more ticked, set aside by the filter' : ''}`)
  expect('  and a word put back filters again', state.hidden, state.word === 'vranja')

  await blank(mistake, { css: false })
  expect('the mistake: one row seen, order 41 sent', [await page.locator('tr:visible').count(), await page.isChecked('[value="42"]'), await page.evaluate(() => new FormData(document.forms[0]).getAll('order'))], [1, false, ['41']])

  await blank(full.replace('<td>Shipped</td>', '<td><input type="checkbox" name="order" value="43" disabled></td>'), { css: false })
  await page.click('#all')
  expect('a box the server disabled is switched on by the filter, and sent', await sent(), ['41', '42', '43'])

  const open = ['41', '42']
  expect('a second Delete, the orders gone, is refused', choose('order=41&do=delete', ['42']).status, 422)
  expect('the server', ['', 'do=delete', 'order=41&order=42', 'order=43', 'order=41&order=99', 'scope=all-2&order=41', 'scope=all-40', 'scope='].map((b) => { const a = choose(b, open); return a.ids ?? a.status }), [422, 422, ['41', '42'], 422, 422, ['41', '42'], 422, 422])

  await blank(`${bare.replace('<table>', '<insufferable-table><table>').replace('</table>', '</table></insufferable-table>').replace(' hidden>', '>')}<script type="module" src="/dist/components/table.js"></script>`, { css: false })
  await page.waitForFunction(() => customElements.get('insufferable-table'))
  await page.click('#all')
  expect('inside the element, the header ticks the rows', await settles(() => sent(), ['41', '42']), ['41', '42'])
  await page.uncheck('[value="41"]')
  expect('  and is mixed again', await settles(header, [false, true, false]), [false, true, false])
})
server.close()
