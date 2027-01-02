// The critical views of Phase 5, each taken the same way every time, so that a before and an after can be compared.
//
//   node specs/008-ultramarine-in-use/probes/views.mjs <folder> [name…]
//
// A name is the start of a view's name: `notebook`, `studio-mid`. CSS=<file> adds an app's own rules after the kit's
// sheet, which is how a candidate is tried. `pnpm build` first. Chromium alone: these are for the eye, not for proof.
import { mkdirSync, readFileSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const [folder, ...names] = process.argv.slice(2)
mkdirSync(folder, { recursive: true })
const css = process.env.CSS ? readFileSync(process.env.CSS, 'utf8') : ''

const notebook = '/specs/005-quince-notebook/study.html'
const wide = { width: 900, height: 760 }, phone = { width: 390, height: 844 }, desk = { width: 1440, height: 920 }

// Halfway through adding fruit: a name, a weight that will not fit, and the refusal.
const refused = async (page) => {
  await page.locator('nav > button').focus(); await page.keyboard.press('Enter')
  await page.keyboard.type('Aiva')
  await page.locator('[name=weight]').fill('9'); await page.keyboard.press('Enter')
}
// Halfway through choosing: the third row's box holds the keyboard.
const choosing = async (page) => {
  await page.locator('thead input').focus()
  for (let n = 0; n < 6; n++) await page.keyboard.press('Tab')
  await page.keyboard.press('Space')
}
const recipe = async (page) => { await page.locator('#scale').click(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowLeft') }
// Halfway through a correction: a paragraph chosen in the tree, the amount being typed over in the inspector.
const correcting = async (page) => {
  const field = page.locator('#amount')
  await field.focus(); await field.evaluate((e) => e.setSelectionRange(e.value.length, e.value.length)); await page.keyboard.type(' ')
}
const inTree = async (page) => { await page.locator('[role=treeitem][aria-selected=true]').first().focus(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowUp') }
const inLog = async (page) => { await page.locator('button[aria-controls="print-log"]').click() }

const views = []
const both = (name, path, viewport, steps, more) => { for (const scheme of ['light', 'dark']) views.push({ name: `${name}-${scheme}`, path, viewport, scheme, steps, ...more }) }
both('notebook-rest', notebook, wide)
both('notebook-mid', notebook, wide, refused)
both('notebook-choosing', notebook, wide, choosing)
both('notebook-recipe', notebook, wide, recipe)
both('notebook-phone-rest', notebook, phone)
both('notebook-phone-mid', notebook, phone, refused)
both('notebook-phone-recipe', notebook, phone, recipe)
both('studio-rest', '/dev/studio.html', desk)
both('studio-mid', '/dev/studio.html', desk, correcting)
both('studio-tree', '/dev/studio.html', desk, inTree)
both('studio-log', '/dev/studio.html', desk, inLog)
both('studio-phone', '/dev/studio.html', phone)
both('app-rest', '/examples/app/index.html', wide, null, { full: true })
both('app-pantry', '/examples/app/index.html', wide, async (page) => { await page.getByRole('tab', { name: 'Pantry' }).click(); await page.locator('[name=kilograms]').focus() }, { full: true })
both('type', '/dev/type.html', wide, null, { full: true })
views.push({ name: 'notebook-paper', path: notebook, viewport: wide, scheme: 'light', steps: recipe, paper: true })

const wanted = views.filter(({ name }) => !names.length || names.some((start) => name.startsWith(start)))
await probe(`views into ${folder}`, async ({ page, base, see }) => {
  for (const { name, path, viewport, scheme, steps, full, paper } of wanted) {
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
    await page.setViewportSize(viewport)
    await page.goto(base + path)
    await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(350)
    if (css) await page.evaluate((css) => {
      const sheet = new CSSStyleSheet(); sheet.replaceSync(css)
      for (const at of [document, ...[...document.querySelectorAll('*')].map((e) => e.shadowRoot).filter(Boolean)]) at.adoptedStyleSheets = [...at.adoptedStyleSheets, sheet]
    }, css)
    await steps?.(page); await page.waitForTimeout(250)
    if (paper) { await page.pdf({ path: `${folder}/${name}.pdf`, format: 'A5' }); see(name, 'pdf'); continue }
    await page.screenshot({ path: `${folder}/${name}.png`, fullPage: !!full })
    see(name, 'taken')
  }
}, { engines: ['chromium'] })
