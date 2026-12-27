// What of the same task dev/demo.html can do, with real clicks and keys.
import { probe } from './browser.mjs'

await probe('demo walk', async ({ page, base, see }) => {
  const focus = () => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'body' : `${e.tagName} "${e.getAttribute('aria-label') || e.textContent.trim().slice(0, 30) || e.type}"` })
  await page.goto(`${base}/dev/demo.html`)
  await page.waitForFunction(() => customElements.get('insufferable-tabs') && customElements.get('insufferable-toolbar'))

  await page.getByRole('tab', { name: 'Pantry' }).click()
  see('pantry', await page.$eval('#pantry', (p) => ({ rowBoxes: p.querySelectorAll('tbody input').length, sortButtons: p.querySelectorAll('th button').length, liveRegions: p.querySelectorAll('output, meter').length })))
  const kg = page.getByRole('spinbutton')
  const field = () => kg.evaluate((i) => ({ value: i.value, max: i.max, ariaInvalid: i.getAttribute('aria-invalid'), valid: i.validity.valid, userInvalid: i.matches(':user-invalid'), border: getComputedStyle(i).borderColor }))
  see('field at load', await field())
  await kg.click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('5')
  await page.keyboard.press('Tab')
  see('corrected to 5', await field())
  await page.getByPlaceholder('Portugal').fill('Portugal')
  const url = page.url()
  await Promise.all([page.waitForLoadState('load'), page.getByRole('button', { name: 'Add' }).click()])
  await page.waitForTimeout(500)
  see('after Add', { urlChanged: page.url() !== url, url: page.url().replace(base, ''), rows: await page.locator('#pantry tbody tr').count(), tab: await page.locator('[role=tab][aria-selected=true]').textContent(), focus: await focus() })

  // cancel: the one dialog
  await page.getByRole('tab', { name: 'Recipes' }).click()
  const discard = page.getByRole('button', { name: 'Discard the draft' })
  await discard.focus(); await page.keyboard.press('Enter')
  see('dialog open', await page.$eval('#discard', (d) => d.open))
  await page.keyboard.press('Escape')
  see('after Escape', { open: await page.$eval('#discard', (d) => d.open), focus: await focus() })
  await discard.click(); await page.getByRole('dialog').getByRole('button', { name: 'Keep it' }).click()
  see('after mouse Keep it', await focus())

  const bold = page.getByRole('button', { name: 'Bold' })
  await bold.click()
  see('Bold pressed after click', await bold.getAttribute('aria-pressed'))

  await page.getByRole('button', { name: 'Remove Preserve' }).focus(); await page.keyboard.press('Enter')
  see('after removing a label', { left: await page.locator('#labels li').count(), focus: await focus() })

  await page.getByRole('tab', { name: 'Notes' }).click()
  see('something to write a note in', await page.locator('#notes textarea, #notes [contenteditable]').count())
  await page.getByRole('link', { name: 'See the recipe' }).click()
  see('link to the recipe tab', { url: page.url().replace(base, ''), tab: await page.locator('[role=tab][aria-selected=true]').textContent(), recipeShows: await page.locator('#recipes').isVisible() })
})
