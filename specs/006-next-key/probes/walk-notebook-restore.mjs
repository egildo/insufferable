// Sort, tick, reload: where do the ticks come back? Control: the same page with autocomplete="off" on the row boxes.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'
const study = '/specs/005-quince-notebook/study.html'
const html = readFileSync(new URL('../../005-quince-notebook/study.html', import.meta.url), 'utf8')

await probe('notebook: ticks after sort and reload', async ({ page, base, see }) => {
  for (const off of [false, true]) {
    await page.unrouteAll()
    if (off) await page.route(`**${study}`, (route) => route.fulfill({ contentType: 'text/html', body: html.replaceAll('<input type="checkbox"', '<input autocomplete="off" type="checkbox"') }))
    const state = () => page.evaluate(() => ({ ticked: [...document.querySelectorAll('tbody input:checked')].map((b) => b.closest('tr').querySelector('bdi').textContent), summary: document.querySelector('#summary').textContent }))
    const ready = async () => { await page.waitForFunction(() => customElements.get('insufferable-table')); await page.waitForTimeout(300) }
    await page.goto(`${base}${study}?off=${off}`.replace(`?off=${off}`, ''))
    await ready()
    // Firefox may already be restoring the last round's ticks: set them by hand to the page's own two.
    for (const name of ['Champion', 'Vranja', 'Bereczki', 'Portugal']) await page.getByRole('checkbox', { name: `Select ${name}` }).setChecked(['Champion', 'Bereczki'].includes(name))
    await page.getByRole('button', { name: 'Weight' }).click()
    await page.getByRole('checkbox', { name: 'Select Champion' }).click()
    await page.getByRole('checkbox', { name: 'Select Vranja' }).click()
    see(`autocomplete off: ${off}; before reload`, await state())
    await page.reload()
    await ready()
    see('after reload', await state())
  }
}, { engines: ['chromium', 'firefox', 'webkit'] })
