// Run: node specs/006-next-key/notes/recipes/which-of-these-built.mjs
import { readFileSync } from 'node:fs'
import { probe } from '../../probes/browser.mjs'

const file = readFileSync(new URL('./which-of-these-built.html', import.meta.url), 'utf8')
const path = '/specs/006-next-key/notes/recipes/which-of-these-built.html'

await probe('which of these, built from the text', async ({ page, base, see, expect, ax, blank }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const open = async (change) => {
    await page.unrouteAll()
    // A body, because Firefox shows its own error page for an empty 404.
    await page.route('**/batches?*', (route) => route.fulfill({ contentType: 'text/html', body: '<p>Saved</p>' }))
    if (change) await page.route(`**${path}`, (route) => route.fulfill({ contentType: 'text/html', body: change(file) }))
    await page.goto(base + path)
  }
  const season = page.locator('[name=season]'), variety = page.locator('[name=variety]')
  const state = () => page.evaluate(() => ({
    season: document.querySelector('[name=season]').value,
    variety: document.querySelector('[name=variety]').value,
    offered: [...document.querySelector('[name=variety]').options].slice(1).map((o) => o.value),
    said: document.getElementById('gone').textContent,
  }))
  const sent = () => page.evaluate(() => new URLSearchParams(new FormData(document.querySelector('form'))).toString())
  const valid = () => page.evaluate(() => document.querySelector('form').checkValidity())

  await open()
  see('on load', await state())
  expect('untouched form sends', await sent(), 'season=Autumn&variety=&add=sugar')
  await page.locator('[value=sugar]').uncheck()
  expect('empty group sends no name', await sent(), 'season=Autumn&variety=')
  await variety.selectOption('Vranja')
  expect('no cooking chosen, Save refused', await valid(), false)
  await page.getByLabel('Bake').check()
  await page.getByLabel('Bake').click()
  expect('second press leaves the radio set', await page.getByLabel('Bake').isChecked(), true)
  await season.selectOption('Spring')
  see('Vranja, then Spring', await state())
  expect('Save refused after loss', await valid(), false)
  await season.selectOption('Autumn')
  expect('Vranja returns', (await state()).variety, 'Vranja')

  // typing on the closed season select
  await page.evaluate(() => { window.log = []; document.querySelector('[name=season]').addEventListener('change', (e) => log.push([e.target.value, document.getElementById('gone').textContent])) })
  await season.focus()
  await page.keyboard.type('su', { delay: 60 })
  see('typed "su": changes', await page.evaluate(() => log))
  see('typed "su": end', await state())

  // form reset
  await season.selectOption('Spring')
  await page.evaluate(() => document.querySelector('form').reset())
  see('after reset()', await state())

  // Back, as written and with offer() run at once
  const early = (html) => html.replace("season.addEventListener('change', offer)", "season.addEventListener('change', offer); offer()")
  for (const [name, change] of [['as written', null], ['control, offer() at once', early], ['control, no script', (h) => h.replace(/<script>[\s\S]*<\/script>/, '')]]) {
    for (const pair of [['Winter', 'Belle'], ['Summer', 'Vranja']]) {
      await open(change)
      await page.getByLabel('Stew').check()
      await season.selectOption(pair[0])
      await variety.selectOption(pair[1])
      await Promise.all([page.waitForURL('**/batches?*'), page.getByRole('button', { name: 'Save' }).click()])
      const url = new URL(page.url())
      await page.goBack({ waitUntil: 'load' })
      await page.waitForTimeout(300)
      see(`${name}, ${pair}: sent`, url.search)
      const s = await state()
      see(`${name}, ${pair}: after Back`, { season: s.season, variety: s.variety, stew: await page.getByLabel('Stew').isChecked(), said: s.said })
    }
  }

  await open((h) => h.replace(/<script>[\s\S]*<\/script>/, ''))
  expect('no script: whole list', (await state()).offered.length, 5)

  await open((h) => h.replace('<option>Spring</option>', '<option selected>Spring</option>').replace('<option data-in="Autumn Summer Winter">', '<option selected data-in="Autumn Summer Winter">'))
  see('server renders Spring with Vranja', await state())

  errors.length = 0
  await open((h) => h.replace('<main>', '<header><form role="search"><input type="search" name="q" aria-label="Search"></form></header><main>'))
  await season.selectOption('Spring')
  see('search form before: errors', errors)
  see('search form before: offered', (await state()).offered)

  await open()
  see('switch', await ax('label:has([role=switch])'))
  see('pressed button', await ax('#bold'))
  see('radio group', await ax('fieldset'))

  for (const css of [false, true]) {
    await blank('<select multiple size="4"><option selected>a<option selected>b<option>c<option>d</select>', { css })
    await page.locator('select').focus()
    await page.keyboard.press('ArrowDown')
    see(`select multiple after ArrowDown, kit css ${css}`, await page.evaluate(() => [...document.querySelector('select').selectedOptions].map((o) => o.value)))
  }
})
