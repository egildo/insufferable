// The two samples that need a module: the module 2 s late while a person types or presses, and never. Calendar beside a date field, once and twice.
import { probe } from './browser.mjs'
import { fences, script, second } from './phase-4-samples-a-lib.mjs'
const [combo] = fences('combobox'), [, beside] = fences('calendar'), [month] = fences('calendar')
await probe('late modules', async ({ page, see, expect, blank, ax }) => {
  let mode = 'late'
  await page.route('**/dist/components/*.js', async (route) => {
    if (mode === 'never') return route.abort()
    if (mode === 'late') await new Promise((done) => setTimeout(done, 2000))
    await route.continue()
  })
  for (mode of ['late', 'never', 'now']) {
    // combobox
    let loading = blank(script('combobox') + combo)
    await page.waitForSelector('input[name=variety]')
    await page.locator('input[name=variety]').pressSequentially('Vr')
    await loading
    if (mode !== 'never') await page.waitForSelector('input[role=combobox]')
    see(`combobox ${mode}`, await page.evaluate(() => { const i = document.querySelector('input'); return { value: i.value, list: i.getAttribute('list'), role: i.getAttribute('role'), expanded: i.ariaExpanded, focused: document.activeElement === i } }))
    if (mode !== 'never') {
      await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter')
      expect(`combobox ${mode}: Down, Enter after "Vr"`, await page.inputValue('input'), 'Vranja')
    }
    // calendar beside the field
    loading = blank(script('calendar') + beside)
    await page.waitForSelector('#on')
    await page.locator('#on').fill('2026-12-15')
    await loading
    await page.waitForTimeout(200)
    see(`beside ${mode}: typed while waiting`, await page.evaluate(() => ({ on: document.getElementById('on').value, value: document.getElementById('month').getAttribute('value'), month: document.getElementById('month').getAttribute('month'), heading: document.querySelector('h2')?.textContent ?? document.getElementById('month').textContent.trim() })))
    if (mode !== 'never') {
      await page.click('#month button[value="2026-12-20"]')
      expect(`beside ${mode}: a day pressed fills the field`, await page.inputValue('#on'), '2026-12-20')
      await page.locator('#on').fill('2026-11-03')
      expect(`beside ${mode}: the field moves the month`, await page.evaluate(() => [document.querySelector('h2').textContent, document.querySelector('[aria-selected=true] button')?.value]), ['November 2026', '2026-11-03'])
    }
    // the smallest one
    await blank(script('calendar') + month)
    if (mode !== 'never') await page.waitForSelector('tbody button')
    see(`smallest ${mode}: text`, (await page.evaluate(() => document.body.innerText.trim())).slice(0, 30))
  }
  // twice, ids of their own
  mode = 'now'
  await blank(script('calendar') + beside + second(beside).replaceAll('name="on"', 'name="on2"'))
  await page.waitForSelector('#month2 tbody button')
  await page.click('#month2 button[value="2026-11-20"]')
  expect('twice: the second calendar fills the second field only', await page.evaluate(() => [document.getElementById('on').value, document.getElementById('on2').value]), ['', '2026-11-20'])
  await blank(script('combobox') + combo + second(combo).replace('name="variety"', 'name="variety2"'))
  await page.waitForSelector('input[list]', { state: 'detached' }).catch(() => {})
  await page.locator('input[name=variety2]').pressSequentially('Ch'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter')
  expect('twice: the second combobox takes its own choice', await page.evaluate(() => [...document.querySelectorAll('input')].map((e) => e.value)), ['', 'Champion'])
  see('twice tree', await ax('body'))
})
