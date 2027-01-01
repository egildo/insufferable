// The lines of script the documents give (chips, disclosure), the dialog and drawer samples in use, the divider's rule for a toolbar.
import { probe } from './browser.mjs'
import { fences, script, second } from './phase-4-samples-a-lib.mjs'
const [chips] = fences('chips'), [chipsJs] = fences('chips', 'js')
const [fold] = fences('disclosure'), [foldJs] = fences('disclosure', 'js')
const [dialog] = fences('dialog'), [drawer] = fences('drawer')
const [, rule] = [null, ...fences('divider', 'css')]
await probe('scripts and uses', async ({ page, see, expect, blank, ax }) => {
  // chips: three chips made of the sample's one item, an adding field, the app's remove() as the document has it
  const item = /<li>[\s\S]*?<\/li>/.exec(chips)[0]
  const three = chips.replace(item, ['hyphens', 'widows', 'orphans'].map((v) => item.replaceAll('hyphens', v)).join('\n'))
  await blank(`<form id="f">${three}<label>Add <input id="add" name="add"></label><button>Send</button></form><script>
    const field = document.getElementById('add'); window.sent = 0; f.addEventListener('submit', (e) => { e.preventDefault(); sent++ })
    const remove = (value) => [...document.querySelectorAll('.chips button')].find((b) => b.value === value).closest('li').remove()
  ${chipsJs}</script>`)
  const where = () => page.evaluate(() => document.activeElement.value || document.activeElement.id || document.activeElement.localName)
  await page.focus('[value=widows]'); await page.keyboard.press('Enter')
  expect('chips: middle removed, focus', await where(), 'orphans')
  await page.keyboard.press('Space')
  expect('chips: last removed, focus', await where(), 'hyphens')
  await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.down('Enter'); await page.keyboard.up('Enter')
  expect('chips: held Enter on the last chip: focus, forms sent', [await where(), await page.evaluate(() => sent)], ['add', 0])
  // disclosure: a required field in a fold, the document's lines
  await blank(`<form id="form">${fold.replace('</details>', '<label>Name <input name="n" required></label></details>')}<button>Send</button></form><script>const form = document.getElementById('form'); ${foldJs}</script>`)
  await page.click('button')
  expect('disclosure: refused form opens the fold and focuses the field', await page.evaluate(() => [document.querySelector('details').open, document.activeElement.name]), [true, 'n'])
  // dialog, twice
  await blank(dialog + second(dialog))
  for (const n of ['', '2']) {
    const opener = page.locator(`[commandfor=edit${n}][command=show-modal]`)
    await opener.focus(); await page.keyboard.press('Enter')
    expect(`dialog${n}: focus on opening`, await page.evaluate(() => document.activeElement.name), 'title')
    await page.keyboard.type('Quince'); await page.keyboard.press('Escape')
    await page.keyboard.press('Enter')
    expect(`dialog${n}: Escape keeps what was typed`, await page.inputValue(`#edit${n} input`), 'Quince')
    await page.locator(`#edit${n} input`).press('Enter')
    expect(`dialog${n}: Enter saves`, await page.evaluate((n) => [document.getElementById('edit' + n).open, document.getElementById('edit' + n).returnValue], n), [false, 'save'])
  }
  await page.click('[commandfor=edit][command=show-modal]')
  see('dialog open tree', await ax('#edit'))
  await page.click('#edit footer [command=close]')
  expect('dialog: Cancel closes', await page.evaluate(() => document.getElementById('edit').open), false)
  // drawer
  await blank(drawer)
  await page.focus('button'); await page.keyboard.press('Enter'); await page.waitForTimeout(600)
  see('drawer open', await page.evaluate(() => { const r = document.querySelector('dialog').getBoundingClientRect(); return { x: r.x, right: r.right, height: r.height, window: [innerWidth, innerHeight], focus: document.activeElement.ariaLabel } }))
  await page.keyboard.press('Escape'); await page.waitForTimeout(600)
  expect('drawer: Escape closes and gives the focus back', await page.evaluate(() => [document.querySelector('dialog').open, document.activeElement.textContent]), [false, 'Filters'])
  // divider: the document's upright line in a toolbar
  await blank(`${script('toolbar')}<insufferable-toolbar aria-label="Tools"><button type="button">Cut</button><hr><button type="button">Paste</button></insufferable-toolbar><style>${rule}</style>`)
  see('upright line', await page.evaluate(() => { const h = document.querySelector('hr'), r = h.getBoundingClientRect(), s = getComputedStyle(h); return { w: r.width, h: r.height, border: s.borderInlineStartWidth + ' ' + s.borderInlineStartColor, visibility: s.visibility, display: s.display } }))
})
