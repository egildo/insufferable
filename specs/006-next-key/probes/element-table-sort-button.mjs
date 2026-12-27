// Can the element write type="button" itself, late? node specs/006-next-key/probes/element-table-sort-button.mjs
// A form with a sort button above the field and Save below. The copy writes the type in #sync when the button has none.
import { probe } from './browser.mjs'
import { load } from './element-table-sort-lib.mjs'

const fix = [[`aim(button, this.id);`, `aim(button, this.id);\n            if (!button.hasAttribute('type')) button.type = 'button';`]]
const form = (button) => `<form id="f"><insufferable-table><table aria-label="Store"><thead><tr><th id="h" aria-sort="none">${button}</th></tr></thead><tbody><tr><td><input id="i" name="kg" type="number" value="9"></td></tr></tbody></table></insufferable-table><button id="save">Save weights</button></form>`
const plain = '<button>Variety</button>'
const listen = () => {
  window.got = { clicked: [], sent: [] }
  addEventListener('submit', (e) => { e.preventDefault(); got.sent.push([...new FormData(e.target, e.submitter).keys()].join('+')) })
  addEventListener('click', (e) => { got.clicked.push(e.target.textContent) })
}

await probe('type written by the element', async ({ page, blank, engine, see, expect }) => {
  const fresh = () => page.evaluate(() => { got.clicked = []; got.sent = [] })
  const enter = async () => { await fresh(); await page.focus('#i'); await page.keyboard.press('Enter'); await page.waitForTimeout(150); return page.evaluate(() => got) }
  const click = async () => { await fresh(); await page.click('th button'); await page.waitForTimeout(150); return page.evaluate(() => [got.sent.length, h.getAttribute('aria-sort'), h.querySelector('button').getAttribute('type')]) }
  const saves = { clicked: ['Save weights'], sent: ['kg'] }
  const timings = {
    'script before the markup': async (changes, button) => { await blank('<main></main>'); await page.evaluate(listen); await load(page, changes); await page.evaluate((html) => { document.querySelector('main').innerHTML = html }, form(button)) },
    'script with the page (module, after parsing)': async (changes, button) => {
      await page.unroute('**/dist/components/table.js'); await load0(changes)
      await blank(`<script>(${listen})()</script>${form(button)}<script type="module" src="/dist/components/table.js"></script>`)
      await page.waitForFunction(() => customElements.get('insufferable-table'))
    },
    'script 2 s late': async (changes, button) => { await blank(form(button)); await page.evaluate(listen); await page.focus('#i'); await page.waitForTimeout(2000); await load(page, changes) },
    'script 2 s late, after a press of Enter': async (changes, button) => { await blank(form(button)); await page.evaluate(listen); await enter(); await page.waitForTimeout(2000); await load(page, changes) },
  }
  // the route alone, for a script tag already in the markup
  async function load0(changes) {
    const { readFileSync } = await import('node:fs')
    const { patch } = await import('./element-table-sort-lib.mjs')
    const body = patch(readFileSync(new URL('../../../dist/components/table.js', import.meta.url), 'utf8'), changes)
    await page.route('**/dist/components/table.js', (route) => route.fulfill({ contentType: 'text/javascript', body }))
  }
  for (const [when, open] of Object.entries(timings)) {
    for (const [kit, changes] of [['shipped', []], ['copy', fix]]) {
      await open(changes, plain)
      const got = await enter()
      if (kit === 'shipped') { see(`shipped, ${when}: Enter`, got); if (engine === 'firefox') expect(`shipped, ${when}: Firefox does not save`, got.sent, []) }
      else {
        expect(`copy, ${when}: Enter saves`, got, saves)
        expect(`copy, ${when}: a click sorts, sends nothing`, await click(), [0, 'ascending', 'button'])
      }
    }
  }

  await blank(form(plain)); await page.evaluate(listen)
  expect('before the script a click sends the form', (await click())[0], 1)

  await timings['script 2 s late'](fix, '<button type="submit" name="by" value="kg">Variety</button>')
  see('app wrote type="submit" name: click after script', await click())
  expect('type and name left as written', await page.$eval('th button', (b) => [b.type, b.getAttribute('type'), b.name]), ['submit', 'submit', 'by'])

  await blank(form('<button name="by" value="kg">Variety</button>')); await page.evaluate(listen)
  await click()
  expect('named button, no type, no script: a click sends the name (a server sort)', await page.evaluate(() => got.sent), ['by+kg'])
  for (const [kit, changes] of [['shipped', []], ['copy', fix]]) {
    await blank(form('<button name="by" value="kg">Variety</button>')); await page.evaluate(listen); await load(page, changes)
    see(`${kit}, named button, no type: click [sent, mark, type]`, await click())
    see(`${kit}, named button, no type: Enter in the field`, await enter())
  }

  // Markup that carries the command itself, with no commandfor yet: what it does before any script.
  for (const [kit, changes] of [['shipped', []], ['copy', fix]]) {
    await blank(form('<button command="--sort">Variety</button>')); await page.evaluate(listen); await load(page, changes)
    see(`command in the markup, ${kit} late: Enter`, await enter())
    expect(`command in the markup, ${kit} late: click [sent, mark, type]`, await click(), kit === 'copy' ? [0, 'ascending', 'button'] : [0, 'none', null])
  }
  await blank(form('<button command="--sort">Variety</button>')); await page.evaluate(listen)
  expect('command in the markup, no script: Enter saves', await enter(), saves)
  expect('command in the markup, no script: a click sends nothing', (await click())[0], 0)
})
