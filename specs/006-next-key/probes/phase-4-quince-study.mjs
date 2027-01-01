// Journey A: the Quince notebook, study and demo. node phase-4-quince-study.mjs [study|demo] [width]
import { probe } from './browser.mjs'
const part = process.argv[2] ?? 'study'
const width = Number(process.argv[3] ?? 900)

await probe(`quince ${part} ${width}`, async ({ page, base, see, expect }) => {
  const focus = () => page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return 'body'; return `${e.tagName.toLowerCase()} ${e.getAttribute('aria-label') || e.name || e.textContent.trim().replace(/\s+/g, ' ').slice(0, 30)}` })
  if (part === 'study') {
    await page.goto(`${base}/specs/005-quince-notebook/study.html`)
    const state = () => page.evaluate(() => ({ sum: document.querySelector('#summary').textContent, used: document.querySelector('#used').textContent, free: document.querySelector('#free').textContent, checked: [...document.querySelectorAll('tbody tr')].filter((r) => r.querySelector('input').checked).map((r) => r.querySelector('bdi').textContent), rows: [...document.querySelectorAll('tbody tr')].map((r) => r.querySelector('bdi').textContent), all: [document.querySelector('thead input').checked, document.querySelector('thead input').indeterminate], sort: [...document.querySelectorAll('th[aria-sort]')].map((h) => h.textContent.trim() + ':' + h.ariaSort) }))
    see('start', await state())
    await page.click('[aria-selected=true]').catch(() => {})
    await page.getByRole('tab', { name: 'Notes' }).click()
    await page.fill('textarea', 'Quarter them first.\nLess sugar.  ')
    await page.getByRole('tab', { name: 'Pantry' }).click()
    await page.locator('thead input').focus(); await page.keyboard.press('Space')
    see('all selected', await state())
    await page.locator('nav > button').focus(); await page.keyboard.press('Enter')
    see('focus on open', await focus())
    await page.keyboard.type('Aiva')
    await page.fill('[name=weight]', '9')
    await page.locator('[name=weight]').press('Enter')
    see('after 9', { open: await page.evaluate(() => document.querySelector('dialog').open), focus: await focus(), msg: await page.evaluate(() => document.querySelector('[name=weight]').validationMessage), described: await page.evaluate(() => document.querySelector('#room').textContent), color: await page.evaluate(() => getComputedStyle(document.querySelector('#room')).color), name: await page.evaluate(() => document.querySelector('[name=variety]').value) })
    await page.fill('[name=weight]', '1.5'); await page.locator('[name=weight]').press('Enter')
    await page.waitForTimeout(200)
    see('after add', { ...(await state()), focus: await focus(), report: await page.textContent('#report'), tab: await page.textContent('nav data') })
    for (const col of ['Weight', 'Weight', 'Variety', 'Picked']) {
      const b = page.locator('th button', { hasText: col })
      if (!(await b.isVisible())) { see(`sort ${col}`, 'not shown'); continue }
      await b.focus(); await page.keyboard.press('Enter')
      const s = await state()
      see(`sort ${col}`, { rows: s.rows, sort: s.sort, checked: s.checked, sum: s.sum, focus: await focus() })
    }
    for (const how of ['Cancel', 'Close', 'Escape']) {
      await page.locator('nav > button').focus(); await page.keyboard.press('Enter')
      see('reopened fields', await page.evaluate(() => [...document.querySelector('form').elements].filter((e) => e.name).map((e) => e.value)))
      await page.keyboard.type('zz')
      if (how === 'Escape') await page.keyboard.press('Escape')
      else await page.locator(`dialog button:text-is("${how}"), dialog button[aria-label="${how}"]`).first().click()
      await page.waitForTimeout(150)
      see(`after ${how}`, { open: await page.evaluate(() => document.querySelector('dialog').open), focus: await focus(), rows: (await state()).rows.length })
    }
    await page.getByRole('tab', { name: 'Notes' }).click()
    expect('note kept', await page.inputValue('textarea'), 'Quarter them first.\nLess sugar.  ')
    await page.locator('#scale').evaluate(() => {})
    return
  }
  await page.goto(`${base}/dev/demo.html`)
  const state = () => page.evaluate(() => ({ chips: document.querySelectorAll('#labels li').length, tab: document.querySelector('[role=tab][aria-selected=true]')?.textContent.trim(), url: location.pathname + location.search + location.hash }))
  await page.locator('#labels button').first().focus()
  await page.keyboard.press('Enter'); see('after chip 1', { ...(await state()), focus: await focus() })
  await page.keyboard.press('Enter'); see('after chip 2', { ...(await state()), focus: await focus(), list: await page.evaluate(() => document.querySelector('#labels').getBoundingClientRect().height) })
  await page.locator('[role=tab]').first().focus()
  for (const key of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowLeft', 'End', 'Home', 'ArrowRight']) {
    await page.keyboard.press(key); see(key, { focus: await focus(), tab: (await state()).tab })
  }
  await page.keyboard.press('Tab'); see('Tab from tabs', await focus())
  await page.locator('[name=name]').fill('Aiva')
  await page.locator('[name=kilograms]').fill('1.555')
  await page.locator('[name=kilograms]').press('Enter')
  await page.waitForTimeout(300)
  see('refused', { ...(await state()), focus: await focus(), msg: await page.evaluate(() => document.querySelector('[name=kilograms]').validationMessage), invalid: await page.evaluate(() => document.querySelector('[name=kilograms]').matches(':user-invalid')) })
  await page.locator('[name=kilograms]').fill('1.5')
  await page.locator('[name=kilograms]').press('Enter')
  await page.waitForTimeout(900)
  see('corrected and added', { ...(await state()), focus: await focus(), name: await page.inputValue('[name=name]'), kg: await page.inputValue('[name=kilograms]'), varieties: await page.evaluate(() => [...document.querySelectorAll('#pantry tbody tr')].map((r) => r.cells[0].textContent.trim())) })
  await page.locator('[commandfor=file]').focus(); await page.keyboard.press('Enter')
  see('menu open', { focus: await focus(), open: await page.evaluate(() => document.querySelector('#file').matches(':popover-open')) })
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); see('down twice', await focus())
  await page.keyboard.press('Escape'); see('after Escape', await focus())
  await page.keyboard.press('Enter'); await page.keyboard.press('Enter'); see('after choosing', { focus: await focus(), open: await page.evaluate(() => document.querySelector('#file').matches(':popover-open')) })
  await page.getByRole('tab', { name: 'Recipes' }).click()
  await page.locator('[commandfor=discard]').focus(); await page.keyboard.press('Enter')
  see('dialog', await focus())
  await page.keyboard.press('Escape'); await page.waitForTimeout(100); see('after Escape', await focus())
  await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await page.waitForTimeout(150)
  see('after delete', { focus: await focus(), open: await page.evaluate(() => document.querySelector('#discard').open) })
}, { viewport: { width, height: 800 } })
