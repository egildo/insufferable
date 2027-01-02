// A drawer closing: its title's place, now and with align-content kept while it leaves. And what a combobox says while its app is still looking. node … <folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const [folder] = process.argv.slice(2); mkdirSync(folder, { recursive: true })
await probe('drawer closing', async ({ page, base, see }) => {
  await page.setViewportSize({ width: 900, height: 600 })
  for (const [n, css] of [['now', ''], ['cure', 'dialog.drawer { align-content: start }']]) for (const id of ['filters', 'long', 'notes']) {
    await page.goto(base + '/dev/drawer.html'); await page.evaluate(() => document.fonts.ready)
    if (css) await page.addStyleTag({ content: css })
    await page.click(`[commandfor=${id}][command=show-modal]`); await page.waitForTimeout(700)
    const top = () => page.evaluate((id) => [...document.querySelectorAll(`#${id} :is(h2, h3, footer)`)].map((e) => Math.round(e.getBoundingClientRect().top)), id)
    const before = await top()
    // the leaving drawer is held still a third of the way out, for its picture
    await page.keyboard.press('Escape'); await page.waitForTimeout(40)
    await page.evaluate(() => { for (const a of document.getAnimations()) { a.pause(); a.currentTime = 80 } })
    see(`${n} ${id} before / leaving`, [before, await top()])
    await page.screenshot({ path: `${folder}/${n}-${id}.png` })
  }
  // opening, the same elements
  await page.goto(base + '/dev/combobox.html'); await page.evaluate(() => document.fonts.ready)
  const city = page.locator('input[name=city]'); await city.scrollIntoViewIfNeeded(); await city.focus(); await page.keyboard.type('T'); await page.waitForTimeout(40)
  await page.screenshot({ path: `${folder}/city-waiting.png` })
  see('said while waiting', await page.evaluate(() => { const l = document.getElementById(document.querySelector('input[name=city]').getAttribute('aria-controls')); return [l.innerText, [...document.querySelectorAll('[role=status]')].map((s) => s.textContent).filter(Boolean)] }))
  await page.waitForTimeout(900)
  see('said after', await page.evaluate(() => [...document.querySelectorAll('[role=status]')].map((s) => s.textContent).filter(Boolean)))
}, { engines: [process.env.ENGINE ?? 'chromium'] })
