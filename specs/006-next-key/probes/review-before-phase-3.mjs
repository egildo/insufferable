// Four observations for reviews/5-before-phase-3.md. Run against the build under review.
// These print what happened. They never substitute proposed code for the kit's modules.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const recipe = readFileSync(new URL('../recipes/put-me-back.md', import.meta.url), 'utf8')
const [, removal] = recipe.match(/```html\n([\s\S]*?)```/)

await probe('Before phase 3', async ({ page, blank, see, ax }) => {
  const load = (name) => page.evaluate(async (name) => { await import('/dist/components/' + name + '.js') }, name)

  // Reach Apple. Change only the way the same new suggestions arrive.
  for (const change of ['options', 'list', 'remove']) {
    await blank(`<insufferable-combobox filter="none" results="Results: {n}">
      <label>Variety <input list="fruit"></label>
      <datalist id="fruit"><option value="Apple"><option value="Pear"></datalist>
    </insufferable-combobox>`)
    await load('combobox')
    await page.focus('input')
    await page.keyboard.press('ArrowDown')
    await page.waitForSelector('[role=option][aria-selected=true]')
    await page.evaluate((change) => {
      const old = document.querySelector('datalist')
      const next = old.cloneNode(false)
      next.innerHTML = '<option value="Plum"><option value="Pear">'
      if (change === 'options') old.replaceChildren(...next.children)
      if (change === 'list') old.replaceWith(next)
      if (change === 'remove') old.remove()
    }, change)
    const active = await page.evaluate(() => document.querySelector('[role=option][aria-selected=true]')?.textContent ?? null)
    await page.keyboard.press('Enter')
    see(change === 'remove' ? 'Remove list' : 'Replace ' + change, { active, committed: await page.inputValue('input') })
  }

  // The reader is already editing the second passage when the tabs arrive.
  await blank(`<insufferable-tabs aria-label="Notebook">
      <button type="button" aria-controls="a">Pantry</button>
      <button type="button" aria-controls="b">Notes</button>
    </insufferable-tabs>
    <section id="a">Five kilograms</section>
    <section id="b"><label>Note <textarea></textarea></label></section>`)
  await page.focus('textarea')
  await page.keyboard.type('ab')
  await load('tabs')
  await page.keyboard.type('cd')
  see('Type ab, upgrade, type cd', { visible: await page.isVisible('textarea'), value: await page.inputValue('textarea') })

  // The element's own id is free. Is the name it makes for the month free too?
  await blank(`<h1 id="booking-title">Manage rooms</h1>
    <insufferable-calendar id="booking" month="2026-12" previous="Previous" next="Next"></insufferable-calendar>`)
  await load('calendar')
  see('Calendar headings', await page.locator('#booking-title').allTextContents())
  see('Grid in the accessibility snapshot', (await ax('table')).split('\n')[0])

  // Hold both replies. The first is a refusal, the second a success.
  await blank(removal, { css: false })
  const replies = new Map(['windfall', 'ripe'].map((name) => [name, Promise.withResolvers()]))
  await page.route('**/labels', async (route) => {
    const name = new URLSearchParams(route.request().postData()).get('remove')
    const status = await replies.get(name).promise
    await route.fulfill({ status, body: '' })
  })
  for (const name of replies.keys()) {
    const sent = page.waitForRequest('**/labels')
    await page.locator('#labels button[value="' + name + '"]').click()
    await sent
  }
  const answer = async (name, status, words) => {
    replies.get(name).resolve(status)
    await page.waitForFunction((words) => document.querySelector('#said').textContent.includes(words), words)
    see('Reply ' + status, await page.locator('#said').evaluate((p) => [p.role, p.textContent]))
  }
  await answer('windfall', 409, 'still listed')
  await answer('ripe', 200, 'Removed ripe')
})
