// The dev pages' own dialogs and drawers; an unavailable submit; a native refusal at the top of a long dialog.
import { probe } from './browser.mjs'
const who = () => { const e = document.activeElement; return e === document.body ? 'body' : (e.getAttribute('commandfor') || e.name || e.value || e.textContent.trim().slice(0, 20)) }
await probe('dev pages', async ({ page, base, see, expect }) => {
  await page.goto(`${base}/dev/dialog.html`); await page.waitForTimeout(200)
  for (const id of ['edit', 'alert', 'ask', 'rtl-edit']) {
    const op = page.locator(`button[commandfor="${id}"][command="show-modal"]`).first()
    await op.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
    const first = await page.evaluate(who)
    const y = await page.evaluate(() => scrollY)
    await page.keyboard.press(id === 'edit' || id === 'rtl-edit' ? 'Enter' : 'Escape'); await page.waitForTimeout(100)
    expect(`dialog #${id}: closed, focus back, scroll`, await page.evaluate(([i, y]) => [document.getElementById(i).open, document.activeElement.getAttribute('commandfor'), scrollY === y], [id, y]), [false, id, true])
    see(`${id} first focus`, first)
  }
  await page.goto(`${base}/dev/drawer.html`); await page.waitForTimeout(200)
  for (const id of ['filters', 'notes', 'long', 'rtl']) {
    await page.focus(`button[commandfor="${id}"]`); await page.keyboard.press('Enter'); await page.waitForTimeout(450)
    see(`${id} first focus`, await page.evaluate(who))
    await page.keyboard.press('Escape'); await page.waitForTimeout(450)
    expect(`drawer #${id}: Escape`, await page.evaluate((i) => [document.getElementById(i).open, document.activeElement.getAttribute('commandfor')], id), [false, id])
  }
})
await probe('unavailable submit', async ({ page, see, blank }) => {
  for (const attr of ['disabled', 'aria-disabled="true"']) {
    await blank(`<button type="button" commandfor="d" command="show-modal">o</button><dialog id="d" aria-label="x"><form method="dialog"><input name="t" autofocus><footer><button value="save" ${attr}>Save</button></footer></form></dialog>`)
    await page.click('[commandfor=d]'); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
    see(`Enter with ${attr}: open`, await page.evaluate(() => document.getElementById('d').open))
  }
})
await probe('native refusal at the top of a long dialog', async ({ page, see, expect, blank }) => {
  const fields = Array.from({ length: 14 }, (_, i) => `<label>Field ${i + 1} <input name="f${i}" ${i === 3 ? 'required' : ''}></label>`).join('')
  for (const title of ['Edit', 'What to do with the quinces that fell early']) {
    await blank(`<button type="button" commandfor="d" command="show-modal">o</button><dialog id="d" aria-labelledby="t"><header><h2 id="t">${title}</h2><button type="button" commandfor="d" command="close">x</button></header><form method="dialog">${fields}<footer><button>Save</button></footer></form></dialog>`)
    await page.click('[commandfor=d]'); await page.focus('[name=f13]'); await page.keyboard.press('Enter'); await page.waitForTimeout(500)
    expect(`"${title}": refused field focused and uncovered`, await page.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(), h = document.querySelector('header').getBoundingClientRect(); return [e.name, r.top >= h.bottom, document.elementFromPoint(r.left + 20, r.top + r.height / 2) === e] }), ['f3', true, true])
  }
}, { viewport: { width: 1280, height: 800 } })
