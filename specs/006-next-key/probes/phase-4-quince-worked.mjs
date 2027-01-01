// Journey B: dev/table.html#worked, with focus inside and then outside.
import { probe } from './browser.mjs'
await probe('worked table', async ({ page, base, see, expect }) => {
  await page.goto(`${base}/dev/table.html#worked`)
  await page.evaluate(() => customElements.whenDefined('insufferable-table'))
  await page.evaluate(() => {
    window.name_ = (e) => { if (!e || e === document.body) return 'body'; const tr = e.closest('tr'); const td = e.closest('td,th'); return `${e.tagName.toLowerCase()}[${tr?.querySelector('a')?.textContent ?? (tr ? 'head' : '-')}:${td ? td.cellIndex : '-'}]${tr ? '' : ' ' + e.textContent.trim().slice(0, 14)}` }
    window.trace = []
    document.addEventListener('focusin', (e) => window.trace.push('in ' + window.name_(e.target)))
    document.addEventListener('change', (e) => window.trace.push('change ' + window.name_(e.target)))
    document.addEventListener('command', (e) => window.trace.push('command ' + e.command), true)
    window.t = document.querySelector('#worked')
    window.original = t.querySelector('tbody').innerHTML
  })
  const focus = () => page.evaluate(() => window.name_(document.activeElement))
  const info = () => page.evaluate(() => ({ focus: window.name_(document.activeElement), rows: [...t.querySelectorAll('tbody tr')].map((r) => r.querySelector('a')?.textContent.slice(6)), checked: [...t.querySelectorAll('tbody input:checked')].map((b) => b.closest('tr').querySelector('a').textContent.slice(6)), head: [t.querySelector('thead input').checked, t.querySelector('thead input').indeterminate], sort: [...t.querySelectorAll('th[aria-sort]')].map((h) => h.ariaSort), stops: [...t.querySelectorAll('[tabindex="0"]')].map(window.name_) }))
  const trace = async () => { see('trace', await page.evaluate(() => window.trace.splice(0).join(' | '))) }
  const press = async (...keys) => { for (const k of keys) { await page.keyboard.press(k); await page.waitForTimeout(30) } }
  await page.locator('#worked tbody input').nth(1).focus(); await press('Space')
  see('42 chosen', await info())
  await press('ArrowUp', 'ArrowRight', 'ArrowRight', 'ArrowRight'); see('header kg', await focus())
  await press('Enter'); see('sorted asc', await info())
  await press('Enter'); see('sorted desc', await info())
  await press('Home'); see('Home', await focus()); await press('End'); see('End', await focus())
  await press('ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft'); see('left edge', await focus())
  await press('Control+End'); see('ctrl end', await focus()); await press('Control+Home'); see('ctrl home', await focus())
  await trace()
  // remove the focused row
  await press('ArrowDown', 'ArrowDown', 'End'); see('on done', await focus())
  await press('Enter'); await page.waitForTimeout(50); see('removed', await info())
  await press('Control+End', 'Enter'); await page.waitForTimeout(50); see('removed last', await info())
  await trace()
  // replace a control
  await page.evaluate(() => { const c = document.activeElement.closest('td'); c.innerHTML = '<button>Undo</button>' }); await page.waitForTimeout(50); see('control replaced', await info())
  await page.evaluate(() => { document.activeElement.disabled = true }); await page.waitForTimeout(50); see('control disabled', await info())
  await page.evaluate(() => { document.activeElement.closest('td').textContent = 'gone' }); await page.waitForTimeout(50); see('control gone to text', await info())
  await page.evaluate(() => { for (const r of t.querySelectorAll('tbody tr')) r.remove() }); await page.waitForTimeout(50); see('all removed', await info())
  await press('ArrowDown', 'ArrowRight'); see('keys after', await info())
  await trace()
  // redraw tbody whole, with focus in the header then in a row
  await page.evaluate(() => { t.querySelector('tbody').innerHTML = original }); await page.waitForTimeout(50); see('redrawn', await info())
  await page.locator('#worked tbody a').nth(2).focus()
  await page.evaluate(() => { t.querySelector('tbody').innerHTML = original }); await page.waitForTimeout(50); see('redrawn under focus', await info())
  await page.evaluate(() => { const b = document.createElement('tbody'); b.innerHTML = original; t.querySelector('tbody').replaceWith(b) }); await page.waitForTimeout(50); see('tbody replaced', await info())
  await trace()

  // now outside
  await page.evaluate(() => { t.querySelector('tbody').innerHTML = original; const b = document.createElement('button'); b.id = 'out'; b.textContent = 'outside'; t.before(b) })
  for (const way of ['other control', 'click on text', 'Tab out']) {
    await page.evaluate(() => { t.querySelector('tbody').innerHTML = original })
    await page.locator('#worked tbody button').nth(1).focus()
    if (way === 'other control') await page.locator('#out').focus()
    else if (way === 'click on text') await page.locator('#composition > p').first().click({ position: { x: 600, y: 5 } })
    else await press('Shift+Tab')
    if (way === 'Tab out') { await press('Shift+Tab', 'Shift+Tab', 'Shift+Tab') }
    await page.waitForTimeout(80)
    const want = await focus()
    const y = await page.evaluate(() => scrollY)
    const step = async (what, f) => { await page.evaluate(f); await page.waitForTimeout(80); expect(`${way}: ${what}`, await focus(), want) }
    see(`${way}: focus`, want)
    await step('sort by script', () => t.querySelector('th[aria-sort] button').click())
    await step('remove row that had it', () => t.querySelectorAll('tbody tr')[1].remove())
    await step('replace a control', () => { t.querySelector('tbody td:last-child').innerHTML = '<button>Undo</button>' })
    await step('redraw body', () => { t.querySelector('tbody').innerHTML = original })
    await step('hide a row', () => { t.querySelector('tbody tr').hidden = true })
    await step('toggle grid', () => { t.removeAttribute('grid'); t.setAttribute('grid', '') })
    await step('resize', () => { t.style.width = '400px'; t.style.width = '' })
    await step('remove all', () => { for (const r of t.querySelectorAll('tbody tr')) r.remove() })
    expect(`${way}: page did not scroll`, await page.evaluate(() => scrollY), y)
    see('state', await info())
  }
}, { viewport: { width: 900, height: 700 } })
