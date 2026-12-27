// The field plan of elements/answers.md, tried on a built copy: the narrow boxes, the two example forms, and every page of dev/ as neighbour.
import { readdirSync } from 'node:fs'
import { probe } from './browser.mjs'
import { use, still } from './tried-answers-copy.mjs'

const long = '<select name="season"><option>Late autumn, after the first hard frost, the quinces stored down in the cellar</option><option>Winter</option></select>'
const boxes = `<div class="box" style="width:320px"><label>Season ${long}</label></div>
  <div class="box" style="width:180px"><label>Name <input value="Quince"></label><label>Notes <textarea>Hard and sour raw.</textarea></label><label>Photo <input type="file"></label></div>
  <div class="box" style="width:180px">${long}<input type="file"></div>`
const pages = readdirSync(new URL('../../../dev/', import.meta.url)).filter((f) => f.endsWith('.html') && !['density.html', 'shadow.html'].includes(f))

await probe('field', async ({ page, base, blank, see, expect }) => {
  const load = async (side, html, extra = '') => { await use(page, side); await blank(`<style>${still}${extra}</style>${html}`); await page.evaluate(() => document.fonts.ready) }
  const past = () => page.$$eval('.box', (all) => all.map((b) => Math.max(0, ...[...b.querySelectorAll('input, select, textarea')].map((e) => Math.round(e.getBoundingClientRect().right - b.getBoundingClientRect().right)))))

  await load('before', boxes); see('px past the box, shipped', await past()); expect('control: shipped, something passes the 180 box', (await past())[1] > 0, true)
  await load('after', boxes); expect('planned: nothing passes', await past(), [0, 0, 0])
  for (const one of ['min-inline-size: 0', 'max-inline-size: 100%']) { await load('before', boxes, `input, select, textarea { ${one} }`); see(`only ${one}: px past`, await past()) }

  const table = (cell) => `<div style="width:500px"><table><tr><td>${cell}</td><td>The paste sets harder in a cold room, and the jars must be warm before it is poured, or the glass will crack along the shoulder.</td></tr></table></div>`
  for (const [what, cell] of [['aria-label, control', '<input id="x" aria-label="Kg">'], ['inside its label', '<label>Kg <input id="x"></label>']]) {
    const got = []
    for (const side of ['before', 'after']) { await load(side, table(cell)); got.push(await page.$eval('#x', (e) => e.offsetWidth)) }
    see(`crowded table, ${what}: width shipped, planned`, got)
  }

  // Not in the plan: a row that does not wrap, where a field may now give way to nothing.
  const row = `<div style="display:flex; width:200px; gap:8px"><input id="a" type="date"><select id="b"><option>Autumn</option></select><button>Add this variety</button></div>`
  for (const side of ['before', 'after']) { await load(side, row); see(`unwrapped row of 200px, ${side}: date, select, row's content`, await page.$eval('div', (d) => [a.offsetWidth, b.offsetWidth, d.scrollWidth])) }

  // The two forms.
  for (const path of ['dev/demo.html', 'examples/app/index.html']) for (const side of ['before', 'after']) {
    await use(page, side); await page.goto(`${base}/${path}`); await page.locator('#pantry').evaluate((e) => { e.hidden = false })
    const form = page.locator('form', { has: page.getByRole('button', { name: 'Add', exact: true }) }).first()
    const kg = form.getByLabel('Kilograms')
    await kg.fill(''); await kg.pressSequentially('1,5'); await kg.blur()
    const typed = await kg.evaluate((e) => ({ value: e.value, valid: e.validity.valid, stillMarked: e.getAttribute('aria-invalid') }))
    see(`${path}, ${side}: 1,5 typed`, typed)
    see(`${path}, ${side}: would send`, await form.evaluate((f) => new URLSearchParams(new FormData(f)).toString()))
    if (side === 'after') {
      expect('1,5 is kept and accepted, unmarked', typed, { value: '1,5', valid: true, stillMarked: null })
      const taken = []
      for (const v of ['5', '1.5', '12.50', '0', '', '1.234', '1.500', '2.000', '2,000', '.5', '1.', '-1', ' 5', '5 kg', '1 000', '1000000', '١٫٥']) { await kg.fill(v); taken.push(`${JSON.stringify(v)}:${await kg.evaluate((e) => e.validity.valid ? 'yes' : 'no')}`) }
      see('pattern takes', taken.join('  '))
      await kg.fill('1.234'); await form.getByRole('button', { name: 'Add' }).click()
      see('refused on Add, message', await kg.evaluate((e) => e.validationMessage))
      await kg.fill('5'); await form.getByLabel('Name').fill('Portugal'); await form.getByRole('button', { name: 'Add' }).click(); await page.waitForTimeout(500)
      see('address after Add', new URL(page.url()).search)
      see('ids doubled on the page', await page.evaluate(() => [...document.querySelectorAll('[id]')].map((e) => e.id).filter((id, i, all) => all.indexOf(id) !== i)))
    }
  }

  // Neighbours: every control on every page of dev/, shipped against planned.
  for (const wide of [1280, 320]) {
    await page.setViewportSize({ width: wide, height: 900 })
    const moved = {}
    for (const file of pages) {
      const got = []
      for (const side of ['before', 'after']) {
        await use(page, side)
        if (side === 'after' && ['demo.html', 'field.html', 'choice.html'].includes(file)) await page.unroute(`**/dev/${file}`) // the same markup on both sides: only the sheet differs
        await page.goto(`${base}/dev/${file}`); await page.addStyleTag({ content: still }); await page.evaluate(() => document.fonts.ready)
        got.push(await page.$$eval('input, select, textarea, fieldset, button, label', (found) => found.map((e) => { const r = e.getBoundingClientRect(); return `${e.localName}${e.type ? `[${e.type}]` : ''} ${Math.round(r.width)}x${Math.round(r.height)}` })))
      }
      const changed = got[0].flatMap((was, i) => was === got[1][i] ? [] : `${was} -> ${got[1][i]}`)
      if (changed.length) moved[file] = [...new Set(changed)].slice(0, 6)
    }
    see(`dev pages whose controls change size at ${wide}, sheet only`, moved)
  }
}, { viewport: { width: 1100, height: 900 } })
