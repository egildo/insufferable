// The notebook on paper, after the walk: focus on the Recipe tab, reached by the keyboard. Chromium.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/notebook-paper.mjs <folder>
// CSS=<file> adds rules after the kit's sheet.
import { mkdirSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { probe } from '../../006-next-key/probes/browser.mjs'

const folder = process.argv[2]
mkdirSync(folder, { recursive: true })
const css = process.env.CSS ? readFileSync(process.env.CSS, 'utf8') : ''

await probe('paper', async ({ page, base, see }) => {
  for (const scheme of ['light', 'dark']) for (const view of ['recipe', 'pantry', 'dialog']) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce', media: null })
    await page.goto(`${base}/specs/005-quince-notebook/study.html`)
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
    if (css) await page.addStyleTag({ content: css })
    // Choose by keyboard, then Enter on "Scale recipe": the focus lands on the Recipe tab.
    await page.locator('#scale').focus(); await page.keyboard.press('Enter')
    if (view === 'pantry') await page.keyboard.press('ArrowLeft')
    if (view === 'dialog') { await page.locator('nav > button').focus(); await page.keyboard.press('Enter'); await page.locator('[name=weight]').fill('9'); await page.keyboard.press('Enter') }
    await page.waitForTimeout(250)
    see(`${view} ${scheme} focus`, await page.evaluate(() => `${document.activeElement.tagName} ${document.activeElement.textContent.trim().slice(0, 20)} visible=${document.activeElement.matches(':focus-visible')}`))
    for (const format of ['A4', 'A5']) for (const grounds of [true, false]) {
      if (view === 'dialog' && (format === 'A4' || !grounds)) continue
      const name = `${view}-${scheme}-${format}-${grounds ? 'grounds' : 'bare'}`
      await page.pdf({ path: `${folder}/${name}.pdf`, format, printBackground: grounds, margin: { top: '10mm', bottom: '10mm', left: '10mm', right: '10mm' } })
      execFileSync('pdftoppm', ['-r', '60', '-png', `${folder}/${name}.pdf`, `${folder}/${name}`])
      see(name, 'printed')
    }
  }
}, { engines: ['chromium'], viewport: { width: 900, height: 760 } })
