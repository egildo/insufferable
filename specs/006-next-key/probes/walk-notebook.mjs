// The Quince study, one task all the way through, with real clicks and keys.
//   node walk-notebook.mjs [chromium,firefox,webkit]
import { probe } from './browser.mjs'
const engines = process.argv[2]?.split(',') ?? ['chromium', 'firefox', 'webkit']
const study = '/specs/005-quince-notebook/study.html'

await probe('notebook walk', async ({ page, base, see, expect }) => {
  const focus = () => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'body' : `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''} "${e.getAttribute('aria-label') || e.name || e.textContent.trim().slice(0, 40)}"` })
  const state = () => page.evaluate(() => ({
    tab: document.querySelector('[role=tab][aria-selected=true]').textContent.trim(),
    checked: [...document.querySelectorAll('tbody input:checked')].map((b) => b.closest('tr').querySelector('bdi').textContent),
    summary: document.querySelector('#summary').textContent,
  }))
  const rows = () => page.$$eval('tbody tr', (all) => all.map((r) => r.querySelector('bdi').textContent + ' ' + r.querySelector('data').value))
  const sorts = () => page.$$eval('th[aria-sort]', (all) => all.map((h) => h.getAttribute('aria-sort')))
  const picked = () => page.textContent('#picked')
  const header = page.getByRole('checkbox', { name: 'Select all batches' })

  await page.goto(base + study)
  await page.waitForFunction(() => customElements.get('insufferable-table') && customElements.get('insufferable-tabs'))
  see('load', await state())
  see('header box mixed', await header.evaluate((b) => b.indeterminate))

  // 1 weigh the selection
  await page.click('#scale')
  see('after Scale', { ...(await state()), focus: await focus() })
  see('recipe text', await picked())
  await page.keyboard.press('ArrowLeft')
  see('after ArrowLeft', { ...(await state()), focus: await focus() })

  // change the selection, keyboard then mouse
  const vranja = page.getByRole('checkbox', { name: 'Select Vranja' })
  await vranja.focus(); await page.keyboard.press('Space')
  see('Space on Vranja', await state())
  await vranja.click()
  await header.click()
  see('Select all', await state())
  await header.click()
  see('Select none', { ...(await state()), scaleDisabled: await page.isDisabled('#scale'), recipe: await picked() })
  await header.click()
  await page.click('#scale')
  see('recipe again', await picked())
  await page.keyboard.press('ArrowLeft')

  // 2 add a batch, with a wrong quantity
  const add = page.getByRole('button', { name: 'Add fruit' })
  await add.click()
  see('dialog opens, focus', await focus())
  await page.keyboard.type('Leskovac')
  await page.getByLabel('Weight in kilograms').click()
  await page.keyboard.type('9')
  await page.keyboard.press('Enter')
  const field = () => page.$eval('[name=weight]', (w) => ({ value: w.value, max: w.max, open: w.closest('dialog').open, userInvalid: w.matches(':user-invalid'), ariaInvalid: w.getAttribute('aria-invalid'), message: w.validationMessage, roomColour: getComputedStyle(document.querySelector('#room')).color, room: document.querySelector('#room').textContent }))
  see('submit 9', { ...(await field()), focus: await focus() })
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('1.55')
  await page.keyboard.press('Enter')
  see('submit 1.55 (off step)', await field())
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('1.5')
  see('corrected to 1.5, before submit', await field())
  await page.keyboard.press('Enter')
  expect('dialog closed', await page.$eval('#batch', (d) => d.open), false)
  see('after add', { ...(await state()), focus: await focus(), rows: await rows(), sorts: await sorts() })
  see('capacity', await page.evaluate(() => ({ used: used.textContent, free: free.textContent, count: document.querySelector('nav data').textContent, meter: document.querySelector('meter').value, report: report.textContent })))
  see('new row', await page.$eval('tbody tr:last-child', (r) => ({ box: r.querySelector('input').getAttribute('aria-label'), text: r.textContent.replace(/\s+/g, ' ').trim() })))

  // 3 sort, cancel three ways, return to the note
  const weight = page.getByRole('button', { name: 'Weight' })
  await weight.focus(); await page.keyboard.press('Enter')
  see('sorted', { rows: await rows(), sorts: await sorts(), focus: await focus(), ...(await state()) })
  const order = await rows()
  await add.focus(); await page.keyboard.press('Enter')
  expect('dialog open (control for Escape)', await page.$eval('#batch', (d) => d.open), true)
  await page.keyboard.type('Ghost')
  await page.keyboard.press('Escape')
  expect('Escape closes', await page.$eval('#batch', (d) => d.open), false)
  see('after Escape focus', await focus())
  expect('order holds', await rows(), order)
  expect('sort holds', (await sorts())[2], 'ascending')
  see('selection holds', await state())
  await add.click()
  see('reopened form', await page.$eval('#batch form', (f) => ({ variety: f.variety.value, weight: f.weight.value })))
  await page.getByRole('button', { name: 'Cancel' }).click()
  see('after mouse Cancel focus', await focus())
  await add.click()
  await page.getByRole('button', { name: 'Close' }).click()
  see('after mouse Close focus', await focus())

  await page.getByRole('tab', { name: 'Notes' }).click()
  const note = page.getByRole('textbox')
  await note.click(); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('Less sugar next time.')
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft')
  const caret = () => note.evaluate((t) => [t.value, t.selectionStart])
  see('note', await caret())
  await page.getByRole('tab', { name: 'Pantry' }).click()
  await page.getByRole('tab', { name: 'Notes' }).click()
  see('note after tabs', await caret())

  // the interval: fill the pantry, so the button that opened the dialog is disabled when it closes
  await page.getByRole('tab', { name: 'Pantry' }).click()
  await add.click()
  await page.keyboard.type('Vranja')
  await page.getByLabel('Weight in kilograms').fill('6.5')
  await page.keyboard.press('Enter')
  see('full pantry', { addDisabled: await add.isDisabled(), focus: await focus(), free: await page.textContent('#free'), rows: await rows(), sorts: await sorts() })
  see('row box names', await page.$$eval('tbody input', (all) => all.map((b) => b.getAttribute('aria-label'))))

  await page.reload()
  await page.waitForFunction(() => customElements.get('insufferable-table'))
  await page.waitForTimeout(300)
  see('after reload', { ...(await state()), note: await page.inputValue('textarea'), batches: (await rows()).length })

  // restored form state: change boxes, reload
  await page.getByRole('checkbox', { name: 'Select Vranja' }).click()
  await page.reload()
  await page.waitForFunction(() => customElements.get('insufferable-table'))
  await page.waitForTimeout(300)
  see('tick Vranja, reload', await state())
}, { engines })

await probe('notebook without script', async ({ page, base, see }) => {
  await page.goto(base + study)
  see('visible sections', await page.$$eval('section, article', (all) => all.filter((e) => e.checkVisibility()).map((e) => e.id)))
  await page.getByRole('button', { name: 'Add fruit' }).click()
  see('Add fruit opens', await page.locator('#batch').evaluate((d) => d.open))
  await page.getByRole('button', { name: 'Cancel' }).click()
  await page.getByRole('checkbox', { name: 'Select all batches' }).click()
  see('Select all, summary', [await page.locator('tbody input:checked').count(), await page.textContent('#summary'), await page.textContent('#used')])
}, { engines, javaScriptEnabled: false })

await probe('notebook at 390', async ({ page, base, see }) => {
  await page.goto(base + study)
  see('widths and date shown', await page.evaluate(() => ({ doc: document.documentElement.scrollWidth, dateCell: document.querySelector('tbody time').checkVisibility(), dateUnderName: document.querySelector('tbody td small').checkVisibility(), sortByDate: document.querySelectorAll('thead th button')[1].checkVisibility() })))
}, { engines, viewport: { width: 390, height: 844 } })
