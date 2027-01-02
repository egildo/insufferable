// The recipe "errors under the field", as published, with the kit's sheet: what moves as a reason comes and goes. And the combobox's waiting words. node … <folder>
import { mkdirSync, readFileSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const [folder] = process.argv.slice(2); mkdirSync(folder, { recursive: true })
const md = readFileSync(new URL('../../../docs/recipes/errors-under-the-field.md', import.meta.url), 'utf8')
const blocks = [...md.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1])
const page1 = blocks[0].replace(/<!doctype html>|<html lang="en">|<meta[^>]*>|<title>.*<\/title>/g, '') + blocks[1]
await probe('errors', async ({ page, base, blank, see }) => {
  await blank(page1); await page.evaluate(() => document.fonts.ready)
  const places = () => page.evaluate(() => [...document.querySelectorAll('form > *')].map((e) => Math.round(e.getBoundingClientRect().top)).join(' '))
  see('at rest', await places()); await page.screenshot({ path: `${folder}/errors-0.png` })
  await page.click('form button'); await page.waitForTimeout(200); see('refused', await places()); await page.screenshot({ path: `${folder}/errors-1.png` })
  await page.fill('#crates', '3'); await page.waitForTimeout(100); see('first answer good', await places()); await page.screenshot({ path: `${folder}/errors-2.png` })
  await page.goto(base + '/dev/combobox.html'); await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => { const i = document.querySelector('input[name=city]'), box = i.closest('insufferable-combobox')
    i.addEventListener('input', () => { box.setAttribute('empty', 'Looking…'); setTimeout(() => box.setAttribute('empty', 'No matches'), 200) }) })
  const city = page.locator('input[name=city]'); await city.scrollIntoViewIfNeeded(); await city.focus(); await page.keyboard.type('T'); await page.waitForTimeout(40)
  see('while waiting, with the app’s own words', await page.evaluate(() => document.getElementById(document.querySelector('input[name=city]').getAttribute('aria-controls')).innerText))
}, { engines: ['chromium'], viewport: { width: 600, height: 600 } })
