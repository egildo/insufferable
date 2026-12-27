// Tries to break the recipe's printed code with changes an author might make.
// An `expect` states what happens now. A line that begins `limit` is a break that still works, and the recipe warns of it.
// The control of each case is the same page without the change, and must hold.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const recipe = readFileSync(new URL('../recipes/one-you-never-stocked.md', import.meta.url), 'utf8')
const blocks = [...recipe.matchAll(/```html\n([\s\S]*?)```/g)].map(([, code]) => code.replaceAll('/node_modules/insufferable/', '/'))
const pick = (word) => blocks.find((b) => b.includes(word))
const kit = pick('Until the element leaves'), late = pick('Still looking'), chips = pick('as-chips'), strict = pick('setCustomValidity')
const guard = kit.match(/<script>[\s\S]*<\/script>/)[0], head = kit.match(/^[\s\S]*?<\/script>/)[0]
const [, chipsScript] = chips.match(/<script type="module">([\s\S]*)<\/script>/)
const chipsPage = chips.replace(/<script type="module">[\s\S]*<\/script>/, '')
const swap = (code, from, to) => { if (!code.includes(from)) throw new Error(`the recipe no longer has: ${from}`); return code.replace(from, () => to) }
const hear = `<script>window.sent = []; document.addEventListener('submit', (e) => { e.preventDefault(); sent.push([...new FormData(e.target)].map(([, v]) => v)) })</script>`
const sent = (page) => page.evaluate(() => window.sent.splice(0))
const arrive = async (page) => { await page.addScriptTag({ type: 'module', content: chipsScript }); await page.waitForSelector('.chips', { state: 'attached' }) }
const kept = (page) => page.$$eval('[name=variety]', (all) => all.map((i) => i.value).filter(Boolean))

await probe('chips take the place of a textarea that holds words', async ({ page, base, blank, expect }) => {
  const words = ['Medlar', 'Champion']
  // control: empty textarea, script arrives, one chip made and sent
  await blank(hear + head + chipsPage); await arrive(page)
  await page.focus('.chips ~ insufferable-combobox input'); await page.keyboard.type('Medlar'); await page.keyboard.press('Enter')
  expect('control: a chip made after the script', await kept(page), ['Medlar'])

  await blank(hear + head + chipsPage); await page.focus('#lines'); await page.keyboard.type('Medlar\nChampion')
  expect('before the script', await kept(page), ['Medlar\nChampion'])
  await page.addScriptTag({ type: 'module', content: chipsScript }); await page.waitForTimeout(300)
  expect('late script: never under someone who is writing: chips, words', [await page.locator('.chips').count(), await kept(page)], [0, ['Medlar\nChampion']])

  await blank(hear + head + chipsPage.replace('></textarea>', '>Medlar\nChampion</textarea>')); await arrive(page)
  expect('the server sends the page back with the words (refusal, or editing a batch): chips, words', [await page.locator('.chips li').count(), await kept(page)], [2, ['Medlar\nChampion']])
  await page.click('form > button'); expect('then Add the batch sends them', await sent(page), [['Medlar\nChampion']])

  // Back after a real send
  for (const [name, script] of [['control: no chips script', ''], ['chips', `<script type="module">${chipsScript}</script>`]]) {
    await blank(head + chipsPage.replace('method="post" action="/batches"', 'method="get" action="/dev/index.html"') + script)
    await page.waitForFunction(() => customElements.get('insufferable-combobox'))
    if (script) { for (const w of words) { await page.focus('.chips ~ insufferable-combobox input'); await page.keyboard.type(w); await page.keyboard.press('Enter') } } // no Escape: with no suggestion open, the kit empties the field
    else { await page.focus('#lines'); await page.keyboard.type(words.join('\n')) }
    await page.focus('form > button'); await page.keyboard.press('Enter'); await page.waitForURL(/index/); await page.goBack(); await page.waitForTimeout(500)
    expect(`${name}: after Back, the words`, (await kept(page)).join('\n'), words.join('\n'))
  }
})

await probe('the strict list, changed', async ({ page, blank, expect }) => {
  const go = async (code, steps) => { await blank(hear + code, { css: false }); await steps(); await page.focus('form button:not([type=reset])'); await page.keyboard.press('Enter'); return sent(page) }
  const type = (text) => async () => { await page.focus('#grower'); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type(text) }
  const edit = swap(swap(strict, 'list="growers"', 'list="growers" value="Monti"'), '<button>Save</button>', '<button type="reset">Undo</button><button>Save</button>')
  const heard = swap(edit, "grower.addEventListener('input', judge)", "grower.addEventListener('input', judge)\n  grower.form.addEventListener('reset', () => setTimeout(judge))")
  expect('control: an edit form, saved as it came', await go(edit, async () => {}), [['Monti']])
  const undo = async () => { await type('Quince')(); await page.focus('[type=reset]'); await page.keyboard.press('Enter'); await page.waitForTimeout(100) }
  expect('limit: a wrong word, then Undo, then Save: the refusal outlives the word', await go(edit, undo), [])
  expect('  with the line the recipe gives for a reset', await go(heard, undo), [['Monti']])
  expect('a grower marked disabled, typed in full, is refused', await go(swap(strict, 'value="Monti"', 'value="Monti" disabled'), type('Monti')), [])
})

await probe('the field made type=search, in a dialog', async ({ page, blank, see }) => {
  for (const [name, code] of [['control: as printed', kit], ['type=search', kit.replace('<input name="variety"', '<input type="search" name="variety"')]]) {
    await blank(hear + `<button commandfor="d" command="show-modal" id="o">Open</button><dialog id="d" aria-label="Add">${code}</dialog>`)
    await page.click('#o'); await page.focus('input[name=variety]'); await page.keyboard.type('ch'); await page.keyboard.press('Escape'); await page.keyboard.press('Escape')
    see(`${name}: Escape twice: dialog open, word`, await page.evaluate(() => [document.querySelector('#d').open, document.querySelector('[name=variety]').value]))
  }
})

await probe('held: the late list', async ({ page, blank, expect }) => {
  const fake = `<script>window.search = (t) => new Promise((ok, no) => setTimeout(() => t.endsWith('x') ? no(new Error('refused')) : ok(['Champion']), 300))</script>`
  const start = async () => { await blank(hear + guard + head + fake + `<form>${late}<button>Add</button></form>`); await page.waitForFunction(() => customElements.get('insufferable-combobox')); await page.focus('#variety') }
  const open = () => page.evaluate(() => document.querySelector('[role=listbox]').matches(':popover-open'))
  await start(); await page.keyboard.type('ch'); await page.keyboard.press('Escape'); await page.waitForTimeout(500)
  expect('Escape while waiting: the answer does not reopen the list', await open(), false)
  await page.keyboard.press('Enter'); expect('and Enter sends her word', await sent(page), [['ch']])
  await start(); await page.keyboard.type('ch'); await page.waitForTimeout(400); await page.keyboard.press('Backspace'); await page.keyboard.press('Backspace'); await page.waitForTimeout(400)
  expect('emptied field: no list', await open(), false)
  const long = 'Mela cotogna di Vranja a maturazione tardiva del podere di sopra, seconda scelta'
  await start(); await page.keyboard.type(long); await page.keyboard.press('Enter'); expect('a long name, Enter mid-search', await sent(page), [[long]])
  await start(); await page.keyboard.type('zx'); await page.waitForTimeout(500); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter')
  expect('refused, Down, Enter', await sent(page), [['zx']])
})
