// The page built from the recipe put-me-back alone. `expect` states what was observed, so the file fails if it changes.
import { probe } from '../../probes/browser.mjs'

await probe('put me back, built by a stranger', async ({ page, base, see, expect }) => {
  const url = `${base}/specs/006-next-key/notes/recipes/put-me-back-built.html`
  let ok = true
  await page.route(/\/(orders|labels)$/, async (route) => { await new Promise((done) => setTimeout(done, 400)); await route.fulfill({ status: ok ? 200 : 500, body: '' }) })
  const at = () => page.evaluate(() => {
    const e = document.activeElement
    return e === document.body ? 'body' : (e.getAttribute('aria-label') ?? (e.id || e.textContent.trim()))
  })
  const orders = () => page.$$eval('#list li', (all) => all.map((li) => li.id))
  const button = (name) => page.getByRole('button', { name, exact: true })
  const settle = () => page.waitForTimeout(700)
  const open = async (query = '') => { ok = true; await page.goto(url + query) }
  const enter = async (name) => { await button(name).focus(); await page.keyboard.press('Enter') }
  const confirm = async (name) => { await enter(name); await page.locator('#ask button[value=delete]').focus(); await page.keyboard.press('Enter') }
  const hold = async () => { for (let i = 0; i < 6; i++) await page.keyboard.down('Enter'); await page.keyboard.up('Enter'); await settle() }
  const row = async (name, steps) => { await open(); await steps(); await settle(); see(name, [await at(), await orders()]); return [await at(), await orders()] }

  await row('Escape', async () => { await enter('Delete Cheese'); await page.keyboard.press('Escape') })
  expect('confirm lands on the next Delete', await row('confirm', () => confirm('Delete Cheese')), ['Delete Eggs', ['bread', 'eggs']])
  await row('last item', () => confirm('Delete Eggs'))
  await row('by pointer', async () => { await button('Delete Cheese').click(); await page.locator('#ask button[value=delete]').click() })
  see('ring after pointer', await page.evaluate(() => document.activeElement.matches(':focus-visible')))
  await row('refused', async () => { ok = false; await confirm('Delete Cheese') })
  expect('hidden next row: focus falls', (await row('filtered: next is hidden', async () => { await page.fill('#filter', 'e'); await page.evaluate(() => { document.getElementById('eggs').hidden = true }); await confirm('Delete Cheese') }))[0], 'body')
  expect('asked again, then cancelled: focus falls', (await row('asked again while waiting, answered, then cancelled', async () => { await confirm('Delete Cheese'); await page.waitForTimeout(100); await page.keyboard.press('Enter'); await settle(); await page.keyboard.press('Escape') }))[0], 'body')
  await open()
  let sent = 0
  const count = (request) => { if (request.method() === 'POST') sent++ }
  page.on('request', count)
  await enter('Delete Cheese'); await page.locator('#ask button[value=delete]').focus()
  await page.evaluate(() => { const d = document.getElementById('ask'); d.close('delete'); document.querySelector('[aria-label="Delete Cheese"]').click() })
  await settle()
  see('asked again before the close event: requests sent, orders', [sent, await orders()])
  page.off('request', count)
  await open(); await enter('Delete Cheese'); await page.keyboard.press('Tab'); see('Tab inside the question goes to', await at())
  for (const gap of [0, 100]) { await open(); await confirm('Delete Cheese'); if (gap) await page.waitForTimeout(gap); await page.keyboard.press('Enter'); await settle(); see(`Enter again ${gap} ms after confirming: focus, question open, orders`, [await at(), await page.locator('#ask').evaluate((d) => d.open), await orders()]) }

  // Held and repeated keys
  await open(); await button('Remove weekly').focus(); await hold(); see('held Enter on a tag', [await at(), await page.locator('#labels li').count()])
  await open('?noguard'); await button('Remove weekly').focus(); await hold(); expect('control: without the guard none is left', await page.locator('#labels li').count(), 0)
  await open(); await button('Delete Cheese').focus(); await hold(); see('held Enter on Delete', [await at(), await page.locator('#ask').evaluate((d) => d.open), (await orders()).length])
  await open(); await page.locator('#note').focus(); await hold(); expect('the guard also stops a held Enter in a textarea', await page.locator('#note').evaluate((t) => t.value.length), 1)
  await open('?noguard'); await page.locator('#note').focus(); await hold(); expect('control: without the guard it repeats', await page.locator('#note').evaluate((t) => t.value.length), 6)

  // Tags: refused, and Undo
  await open(); ok = false; await enter('Remove cold'); await settle(); expect('a refused tag goes anyway, silently', [await page.locator('#labels li').count(), await page.locator('#said').textContent()], [2, ''])
  await open(); await enter('Remove fragile'); await enter('Remove cold'); await enter('Remove weekly'); see('all tags removed', await at())
  await enter('Undo'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); see('undo to the end', [await at(), await page.locator('#labels li').allTextContents()])

  // Menu
  for (const query of ['', '?nomenu']) {
    for (const how of ['key', 'click']) {
      await open(query)
      if (how === 'key') { await enter('More for Cheese'); await page.locator('#more-cheese button').focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Escape') }
      else { await button('More for Cheese').click(); await page.locator('#more-cheese button').click(); await page.locator('#rename button[value=cancel]').click() }
      await settle(); expect(`menu, ${how}${query}`, await at(), query ? 'body' : 'More for Cheese')
    }
  }

  // Somebody else redraws the list
  const without = (id) => page.evaluate((id) => { const ul = document.querySelector('#list ul'); const copy = ul.cloneNode(true); copy.querySelector('#' + id).remove(); redraw(copy.innerHTML) }, id)
  await open(); await button('Delete Cheese').focus(); await without('cheese'); see('redraw, my row gone, on Delete', await at())
  await open(); await button('Delete Cheese').focus(); await without('bread'); see('redraw, another row gone, on Delete', await at())
  await open(); await button('More for Cheese').focus(); await without('bread'); expect('redraw moves from the menu button to the link', await at(), 'Cheese')
  await open(); await enter('More for Cheese'); await page.locator('#more-cheese button').focus(); await page.keyboard.press('Enter'); await without('bread'); await page.keyboard.press('Escape'); await settle(); expect('redraw under a dialog: focus falls', await at(), 'body')
  await open(); await enter('Delete Cheese'); await without('bread'); await page.keyboard.press('Escape'); await settle(); see('redraw while the question is open, then Escape', await at())
  await open(); await enter('Delete Cheese'); await without('bread'); await page.locator('#ask button[value=delete]').focus(); await page.keyboard.press('Enter'); await settle()
  expect('redraw under the question, then confirm: the row stays and the page says it went', [await orders(), await page.locator('#said').textContent()], [['cheese', 'eggs'], 'Deleted Cheese.'])
}, {})

await probe('put me back, before the script', async ({ page, base, engine, expect }) => {
  await page.goto(`${base}/specs/006-next-key/notes/recipes/put-me-back-built.html#eggs`)
  await page.keyboard.press('Tab')
  expect('first Tab from #eggs', await page.evaluate(() => { const e = document.activeElement; return [e.tagName, e.id, e.getAttribute('aria-label') ?? e.textContent.trim().slice(0, 20)] }), { chromium: ['A', '', 'Eggs'], firefox: ['BUTTON', '', 'More for Eggs'], webkit: ['INPUT', 'label', ''] }[engine])
}, { javaScriptEnabled: false })
