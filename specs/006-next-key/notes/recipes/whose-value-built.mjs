// Runs whose-value-built.html, with this file as its server.
import { readFileSync } from 'node:fs'
import { probe } from '../../probes/browser.mjs'

const html = readFileSync(new URL('whose-value-built.html', import.meta.url), 'utf8')
const url = '/specs/006-next-key/notes/recipes/whose-value-built.html'

await probe('whose-value: stranger build', async ({ page, base, engine, see, expect }) => {
  let sent, reply = html
  await page.route(/\/(rules|bill)\//, (route) => {
    sent = [...new URLSearchParams(route.request().postData() ?? '')]
    route.fulfill({ contentType: 'text/html', body: reply })
  })
  const open = async (body) => {
    await page.unroute('**/built-case').catch(() => {})
    await page.route('**/built-case', (route) => route.fulfill({ contentType: 'text/html', body }))
    await page.goto(`${base}/built-case`)
  }
  const load = () => open(html)
  const state = (name) => page.evaluate((name) => {
    const f = document.querySelector('#rule'), mark = f.querySelector(`[name=declare][value=${name}]`)
    return [f.elements[name].value, mark.checked]
  }, name)
  const mark = (name) => page.locator(`[name=declare][value=${name}]`)
  const submit = async (button) => { await Promise.all([page.waitForLoadState(), button.click()]); await page.waitForTimeout(300) }

  await load()
  expect('at rest, weight', await state('font-weight'), ['700', false])
  expect('colour hidden at rest', await page.locator('#color').isVisible(), false)
  await submit(page.locator('#rule button:not([type=reset])'))
  see('sent untouched', sent)

  await load()
  await page.selectOption('#weight', '400')
  expect('choose 400', await state('font-weight'), ['400', true])
  await mark('font-weight').click()
  expect('clear', await state('font-weight'), ['700', false])
  await mark('color').click()
  await page.fill('#color', '#ff0000')
  await mark('color').click()
  expect('clear colour', await state('color'), ['#000000', false])
  await page.fill('#alt', 'x'); await page.fill('#alt', '')
  expect('alt typed then deleted', await state('alt'), ['', false])
  await mark('alt').click()
  expect('alt ticked empty', await state('alt'), ['', true])
  await page.fill('#size', '')
  expect('size emptied', await state('font-size'), ['', true])
  see('size emptied, words on show', await page.textContent('#size-source'))

  await load()
  await page.fill('#size', '12 pt')
  await mark('font-size').click()
  expect('clear size', await state('font-size'), ['9 pt', false])
  await page.click('#rule [type=reset]')
  expect('reset', await state('font-size'), ['11 pt', true])
  see('focus after reset', await page.evaluate(() => document.activeElement.textContent.trim().slice(0, 20)))

  // Served with alt declared. Untick, type, reset, delete all.
  const declared = html.replace('value="alt" aria-label="Declare alt"', 'value="alt" aria-label="Declare alt" checked').replace('name="alt" aria', 'name="alt" value="Seal" aria')
  await open(declared)
  await page.fill('#alt', '')
  expect('declared alt emptied stays declared', await state('alt'), ['', true])
  await open(declared)
  await mark('alt').click(); await page.fill('#alt', 'y'); await page.click('#rule [type=reset]')
  await page.fill('#alt', '')
  expect('same, after untick, type, reset', await state('alt'), ['', true])

  // Keyboard on the closed select
  await load()
  await page.focus('#weight'); await page.keyboard.press('4'); await page.waitForTimeout(200)
  see('key 4 on closed select', await state('font-weight'))
  await load()
  await page.focus('#weight'); await page.keyboard.press('ArrowUp'); await page.waitForTimeout(200)
  see('ArrowUp on closed select', await state('font-weight'))
  await page.keyboard.press('Escape')

  // Surroundings the recipe does not mention
  const errors = []
  const listen = (e) => errors.push(e.message)
  page.on('pageerror', listen)
  await open(html.replace('<article>', '<form role="search"><input name="q"></form><article>'))
  await page.selectOption('#weight', '400')
  expect('a search form comes first: 400 still ticks', await state('font-weight'), ['400', true])
  await open(html.replace('<button>Save</button>\n  <button type="reset">', '<p><label>Rule name <input id="rn" name="rule-name"></label><button>Save</button>\n  <button type="reset">'))
  await page.fill('#rn', 'a'); await page.waitForTimeout(200)
  see('a plain field in the same form: errors', errors.splice(0))
  page.off('pageerror', listen)

  // Amount: no script needed. The server returns the held page.
  const held = html.replace(/<form id="bill"[\s\S]*?<\/form>/, `<form id="bill" action="/bill/amount" method="post">
  <p><label for="amount">Amount</label> <input id="amount" name="amount" value="131,04 €" readonly aria-describedby="held"></p>
  <p id="held">Three pages show this amount. Write 131,04 € on all three?</p>
  <button name="answer" value="no">No</button> <button name="answer" value="yes">Go on</button></form>`)
  await load()
  reply = held
  await page.fill('#amount', '131,04 €')
  await submit(page.locator('#bill button'))
  expect('first send, disabled field left out', sent, [['amount', '131,04 €']])
  reply = html; sent = null
  await open(held)
  await page.focus('#amount'); await page.keyboard.press('Enter'); await page.waitForTimeout(500)
  see('Enter in the held field sends', sent)
  sent = null
  await open(held.replaceAll('<button name="answer"', '<button type="button" name="answer"'))
  await page.focus('#amount'); await page.keyboard.press('Enter'); await page.waitForTimeout(500)
  see('same, buttons type=button, Enter sends', sent)

  // Select held in place
  await load()
  await page.selectOption('#size-of-paper', 'Letter')
  expect('question shows', await page.locator('#ask').isVisible(), true)
  await page.selectOption('#size-of-paper', 'A4')
  expect('changed back, question goes', await page.locator('#ask').isVisible(), false)

  // readonly on a number
  await load()
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<input type="number" id="ro" value="5" readonly>'))
  await page.focus('#ro'); await page.keyboard.press('ArrowUp')
  expect('readonly number ignores ArrowUp', await page.inputValue('#ro'), '5')

  // Long passage: Select all takes its text alone
  await load()
  await page.click('#terms'); await page.keyboard.press('ControlOrMeta+a')
  see('select all in textarea', await page.evaluate(() => { const t = document.querySelector('#terms'); return [t.selectionStart, t.selectionEnd, t.value.length, String(getSelection()).length] }))
  if (engine === 'chromium') await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.click('#copy'); await page.waitForTimeout(300)
  see('copy says', await page.textContent('#copied'))

  // "In the kit": the recipe's row, on the built stylesheet.
  const kit = (extra, width) => `<!doctype html><link rel="stylesheet" href="/dist/insufferable.css">
<script type="module" src="/dist/components/icon.js"></script><style>${extra}</style>
<form style="inline-size:${width}px"><dl><dt>Element</dt><dd><code>p.name</code></dd></dl><fieldset class="properties">
<div class="property"><input type="checkbox" name="declare" value="font-weight" aria-label="Declare font-weight">
<label for="weight">font-weight</label><select id="weight" name="font-weight" aria-describedby="weight-source"><option>400</option><option selected>700</option></select>
<button type="button" class="plain" aria-label="Reset font-weight" disabled><insufferable-icon name="restore"></insufferable-icon></button>
<small id="weight-source">unticked: 700 from <code>.name</code></small></div></fieldset></form>`
  for (const [name, rule] of [['no rule', ''], ['recipe rule', 'div.property > small { grid-column: 3 / -1 }']]) {
    for (const width of [280, 320, 480]) {
      await open(kit(rule, width))
      await page.waitForTimeout(300)
      see(`kit ${name} ${width}`, await page.evaluate(() => Object.fromEntries(['[type=checkbox]', 'label', 'select', 'button', 'small'].map((s) => {
        const r = document.querySelector(`.property ${s}`).getBoundingClientRect(); return [s, [r.x, r.y, r.width].map(Math.round)]
      }))))
    }
  }
  see('icon defined, drawn', await page.evaluate(() => [!!customElements.get('insufferable-icon'), document.querySelector('insufferable-icon').getBoundingClientRect().width]))

  // "before the reset": the sentence placed ahead of the button in the markup
  await open(kit('div.property > small { grid-column: 3 / -1 }', 320).replace(/(<button[\s\S]*?<\/button>)\s*(<small[\s\S]*?<\/small>)/, '$2$1'))
  await page.waitForTimeout(300)
  see('kit, sentence before the button, value width', await page.evaluate(() => Math.round(document.querySelector('select').getBoundingClientRect().width)))

  // The kit row as printed, with the recipe's script
  const script = html.match(/<script>\n\/\/ Copied[\s\S]*?<\/script>/)[0]
  errors.length = 0; page.on('pageerror', listen)
  await open(kit('', 320) + script)
  await page.selectOption('#weight', '400'); await page.waitForTimeout(200)
  expect('kit row as printed: 400 ticks', await page.isChecked('[name=declare]'), true)
  see('errors', errors)
  page.off('pageerror', listen)
})
