// Who puts the focus where after the dialog: the platform, or the study's close handler (switched off as the control).
//   Also: what the status regions hold, and how the invalid field looks.
import { probe } from './browser.mjs'
const study = '/specs/005-quince-notebook/study.html'

await probe('notebook focus after the dialog', async ({ page, base, see, ax }) => {
  const focus = () => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'body' : `${e.tagName} "${e.textContent.trim() || e.name}"` })
  for (const [kg, handler] of [['1', true], ['1', false], ['8', true], ['8', false]]) {
    await page.goto(base + study)
    await page.waitForFunction(() => customElements.get('insufferable-table'))
    // A close event does not bubble, so a capture listener above the dialog stops the study's own handler from hearing it.
    if (!handler) await page.evaluate(() => addEventListener('close', (e) => e.stopImmediatePropagation(), { capture: true }))
    const add = page.getByRole('button', { name: 'Add fruit' })
    await add.click()
    await page.keyboard.type('Leskovac')
    await page.getByLabel('Weight in kilograms').fill(kg)
    await page.keyboard.press('Enter')
    await page.waitForTimeout(200)
    see(`add ${kg} kg, study's close handler ${handler ? 'on' : 'off'}`, { focus: await focus(), addDisabled: await add.isDisabled() })
  }
  await page.goto(base + study)
  await page.waitForFunction(() => customElements.get('insufferable-table'))
  const border = () => page.$eval('[name=weight]', (w) => getComputedStyle(w).borderColor)
  await page.getByRole('button', { name: 'Add fruit' }).click()
  await page.keyboard.type('x')
  await page.getByLabel('Weight in kilograms').click()
  const before = await border()
  await page.keyboard.type('9')
  await page.keyboard.press('Enter')
  see('weight border before and after refusal', [before, await border()])
  see('dialog tree', await ax('#batch'))
  await page.keyboard.press('Escape')
  await page.locator('th button', { hasText: 'Weight' }).click()
  see('pantry tree', await ax('#pantry'))
})
