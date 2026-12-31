// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// Enter in a field, with a sort button (no type) earlier in the same form. What does Firefox do that the others do not?
// Cases: the kit's button after table.js; the same with plain HTML and no script; the two repairs.
import { probe } from './browser.mjs'

const page_ = (button) => `<form id="f"><table><thead><tr><th id="h" aria-sort="none">${button}</th></tr></thead><tbody><tr><td><input id="i" name="kg" type="number" value="9"></td></tr></tbody></table><button id="save">Save weights</button></form>`

await probe('trap: Enter and a command button', async ({ page, blank, engine, see, expect }) => {
  const enter = async (html, kit) => {
    await blank(html)
    if (kit) { await page.addScriptTag({ url: '/dist/components/table.js', type: 'module' }); await page.waitForFunction(() => customElements.get('insufferable-table')) }
    await page.evaluate(() => { window.got = { clicked: [], submitted: 0 }; f.addEventListener('submit', (e) => { e.preventDefault(); got.submitted++ }); f.addEventListener('click', (e) => got.clicked.push(e.target.textContent)) })
    await page.focus('#i'); await page.keyboard.press('Enter'); await page.waitForTimeout(150)
    return page.evaluate(() => ({ ...got, sorted: h.getAttribute('aria-sort') }))
  }
  const wrapped = (button) => page_(button).replace('<table>', '<insufferable-table><table>').replace('</table>', '</table></insufferable-table>')
  const saves = { clicked: ['Save weights'], submitted: 1, sorted: 'none' }
  const skipsNothing = { clicked: ['Variety'], submitted: 0, sorted: 'none' }
  const stale = engine === 'firefox' ? skipsNothing : saves
  expect('kit, no type: Enter in the field', await enter(wrapped('<button>Variety</button>'), true), stale)
  await page.click('th button'); await page.waitForTimeout(150)
  expect('kit, no type, in a form: a mouse click does not sort either', await page.getAttribute('#h', 'aria-sort'), 'none')
  expect('plain HTML, command written in the markup, no kit', await enter(page_('<button command="--x" commandfor="h">Variety</button>'), false), saves)
  await blank(page_('<button>Variety</button>'))
  await page.evaluate(() => { const b = document.querySelector('th button'); b.setAttribute('commandfor', 'h'); b.setAttribute('command', '--x'); window.got = 0; f.addEventListener('submit', (e) => { e.preventDefault() }); f.addEventListener('click', (e) => { got = e.target.textContent }) })
  await page.focus('#i'); await page.keyboard.press('Enter'); await page.waitForTimeout(150)
  expect('plain HTML, command added by script, no kit: what Enter clicks', await page.evaluate(() => got), engine === 'firefox' ? 'Variety' : 'Save weights')
  expect('repair: type=button, Enter', await enter(wrapped('<button type="button">Variety</button>'), true), saves)
  await page.click('th button'); await page.waitForTimeout(150)
  expect('repair: type=button, a click sorts', await page.getAttribute('#h', 'aria-sort'), 'ascending')
  expect('control: no command, no type, submits from the header', await enter(page_('<button>Variety</button>'), false), { clicked: ['Variety'], submitted: 1, sorted: 'none' })
})
