// Measurements behind the notebook findings. Chromium.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/notebook-facts.mjs <folder>
import { mkdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { probe } from '../../006-next-key/probes/browser.mjs'

const folder = process.argv[2]
mkdirSync(folder, { recursive: true })

await probe('facts', async ({ page, base, see, blank }) => {
  const study = async (width, scheme = 'light') => {
    await page.emulateMedia({ colorScheme: scheme, media: null })
    await page.setViewportSize({ width, height: 844 })
    await page.goto(`${base}/specs/005-quince-notebook/study.html`)
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
  }
  for (const width of [900, 390, 320]) {
    await study(width)
    see(`header text tops ${width}`, await page.evaluate(() => [...document.querySelectorAll('thead th')].filter((th) => th.offsetWidth && th.textContent.trim()).map((th) => {
      const at = th.querySelector('button') ?? th, r = document.createRange()
      const text = [...at.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()); r.selectNodeContents(text)
      return [text.textContent.trim(), r.getBoundingClientRect().top, getComputedStyle(at).flexDirection, getComputedStyle(at).alignItems, at.getBoundingClientRect().height, getComputedStyle(at, '::after').fontSize, getComputedStyle(at, '::after').lineHeight]
    })))
    see(`row ${width}`, await page.evaluate(() => [...document.querySelector('tbody tr').cells].map((td) => [td.textContent.trim().replace(/\s+/g, ' '), Math.round(td.getBoundingClientRect().width), getComputedStyle(td).fontSize, getComputedStyle(td).color])))
    see(`small date ${width}`, await page.evaluate(() => { const s = document.querySelector('td:nth-child(2) small'), c = getComputedStyle(s); return [c.display, c.fontSize, c.fontWeight, c.color] }))
    await page.locator('#scale').click(); await page.waitForTimeout(200)
    see(`plain button edge ${width}`, await page.evaluate(() => { const b = document.getElementById('back'), r = document.createRange(); r.selectNodeContents(b); const p = document.querySelector('#recipe p'); return { words: r.getBoundingClientRect().left, prose: p.getBoundingClientRect().left, button: b.getBoundingClientRect().left, border: getComputedStyle(b).borderColor, colour: getComputedStyle(b).color, text: getComputedStyle(p).color, deco: getComputedStyle(b).textDecorationLine } }))
    // the dialog, refused
    await page.locator('nav > button').click(); await page.waitForTimeout(200)
    const look = () => page.evaluate(() => { const w = document.querySelector('[name=weight]'), room = document.getElementById('room'), c = getComputedStyle(room); return { words: room.textContent, colour: c.color, edge: getComputedStyle(w).borderColor, edgeWidth: getComputedStyle(w).borderWidth, invalid: w.matches(':user-invalid'), widths: [...document.querySelectorAll('dialog input, dialog select')].map((e) => Math.round(e.getBoundingClientRect().width)) } })
    see(`dialog rest ${width}`, await look())
    await page.locator('[name=variety]').fill('Aiva'); await page.locator('[name=weight]').fill('9'); await page.keyboard.press('Tab')
    see(`dialog invalid ${width}`, await look())
    await page.waitForTimeout(6000)
    await page.screenshot({ path: `${folder}/invalid-left-${width}.png` })
  }
  for (const scheme of ['light', 'dark']) {
    await study(390, scheme)
    await page.locator('tbody input').nth(1).focus()
    await page.locator('tbody').screenshot({ path: `${folder}/boxes-${scheme}.png` })
    see(`box ${scheme}`, await page.evaluate(() => { const c = getComputedStyle(document.querySelector('tbody input:not(:checked)')); return [c.appearance, c.width, c.borderColor, c.backgroundColor, c.accentColor] }))
    await page.locator('thead').screenshot({ path: `${folder}/head-${scheme}.png` })
  }
  // A bare page with no kit: does the browser print its own focus ring?
  for (const css of [false, true]) {
    await blank('<button id="b">Recipe</button>', { css })
    await page.locator('#b').focus()
    see(`focus-visible, kit=${css}`, await page.evaluate(() => document.getElementById('b').matches(':focus-visible')))
    await page.pdf({ path: `${folder}/ring-${css}.pdf`, width: '200px', height: '80px' })
    execFileSync('pdftoppm', ['-r', '150', '-png', '-singlefile', `${folder}/ring-${css}.pdf`, `${folder}/ring-${css}`])
  }
}, { engines: ['chromium'], viewport: { width: 390, height: 844 } })
