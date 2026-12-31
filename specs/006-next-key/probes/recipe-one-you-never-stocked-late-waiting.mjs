// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// Waiting, one hit, nothing, refused: three ways of saying "Still looking", then the app code the note prints, read from the note.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const note = readFileSync(new URL('../notes/recipes/one-you-never-stocked-late-lists.md', import.meta.url), 'utf8').split('<!-- app -->')[1]
const [markup, code] = ['html', 'js'].map((lang) => note?.match(new RegExp('```' + lang + '\\n([\\s\\S]*?)```'))?.[1])
if (!markup || !code) throw new Error('the note no longer holds the code')

// search(): 600 ms. window.mode says what comes back; window.delay may differ by text, for the late answer.
const fake = `window.mode = 'hit'; window.asked = []; window.delay = () => 600
  window.search = (text) => { asked.push(text); const m = mode; return new Promise((ok, no) => setTimeout(() => m === 'refuse' ? no(new Error('refused')) : ok(m === 'hit' ? [text === 'c' ? 'Cox' : 'Champion'] : []), delay(text))) }`
const way = (body) => `const i = document.querySelector('input'), v = document.querySelector('datalist'), box = document.querySelector('insufferable-combobox')
  const off = (label) => { const o = new Option(label, ''); o.disabled = true; return o }
  i.addEventListener('input', async () => { ${body} })`
const ways = {
  'disabled option': ['empty="No matches"', way(`v.replaceChildren(off('Still looking'))
    try { const f = await search(i.value); v.replaceChildren(...f.map((x) => new Option(x))) } catch { v.replaceChildren(off('The search failed')) }`)],
  'empty attribute': ['', way(`box.setAttribute('empty', 'Still looking'); v.replaceChildren()
    try { const f = await search(i.value); box.setAttribute('empty', 'No matches'); v.replaceChildren(...f.map((x) => new Option(x))) } catch { box.setAttribute('empty', 'The search failed'); v.replaceChildren() }`)],
  'line outside': ['', way(`said.textContent = 'Still looking'; v.replaceChildren()
    try { const f = await search(i.value); said.textContent = f.length ? '' : 'No matches'; v.replaceChildren(...f.map((x) => new Option(x))) } catch { said.textContent = 'The search failed' }`)],
}

await probe('waiting and nothing', async ({ page, blank, see, expect }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const load = async (html, script) => {
    await blank(`<form id="f">${html}<button>Send</button></form><script>window.sent = []; f.addEventListener('submit', (e) => { e.preventDefault(); sent.push(document.querySelector('input').value) })
      ${fake}\n${script}</script><script type="module" src="/dist/components/combobox.js"></script>`)
    await page.waitForFunction(() => customElements.get('insufferable-combobox'))
    await page.focus('input')
  }
  const at = () => page.evaluate(() => {
    const list = document.querySelector('[role=listbox]'), i = document.querySelector('input')
    return { drawn: list.matches(':popover-open') ? [...list.children].map((li) => li.textContent) : 'shut', status: document.querySelector('insufferable-combobox [role=status]').textContent,
      outside: document.getElementById('said')?.textContent ?? '', active: document.getElementById(i.getAttribute('aria-activedescendant'))?.textContent ?? null }
  })
  const wait = (ms) => page.waitForTimeout(ms)
  const type = async (mode, text = 'ch') => { await page.evaluate((m) => { window.mode = m }, mode); await page.keyboard.type(text); await wait(100) }

  for (const [name, [attrs, script]] of Object.entries(ways)) {
    const html = `<insufferable-combobox filter="none" results="{n} results" ${attrs}><label>Fruit <input id="i" list="v"></label><datalist id="v"></datalist></insufferable-combobox><p id="said" role="status"></p>`
    for (const mode of ['hit', 'none', 'refuse']) {
      await load(html, script); await type(mode)
      see(`${name} · ${mode} · waiting`, await at())
      if (mode === 'hit') { await page.keyboard.press('ArrowDown'); see(`${name} · Down while waiting`, (await at()).active); await page.keyboard.press('Enter'); see(`${name} · Enter while waiting, [value, sent]`, await page.evaluate(() => [i.value, sent.splice(0)])) }
      await wait(800)
      see(`${name} · ${mode} · answered`, await at())
    }
  }

  // the printed code
  const own = () => load(markup, code)
  const seen = async (what, drawn, status, outside) => { const s = await at(); expect(what, [s.drawn, s.status, s.outside], [drawn, status, outside]) }
  for (const [mode, drawn, status, outside] of [['hit', ['Champion'], '1 results', ''], ['none', ['No matches'], '', 'No matches'], ['refuse', ['The search did not answer'], '', 'The search did not answer']]) {
    await own(); await type(mode)
    await seen(`${mode}: waiting`, ['Still looking'], '', 'Still looking')
    await page.keyboard.press('ArrowDown'); expect(`${mode}: Down cannot land on the waiting line`, (await at()).active, null)
    await wait(800); await seen(`${mode}: answered`, drawn, status, outside)
  }
  await own(); await type('hit'); await page.keyboard.press('Enter')
  expect("Enter while waiting is the form's", await page.evaluate(() => sent), ['ch'])

  // late answer: "c" takes 900 ms, "ch" 100 ms; then the older one refused
  for (const older of ['hit', 'refuse']) {
    await own(); await page.evaluate(() => { window.delay = (t) => t === 'c' ? 900 : 100 })
    await page.evaluate((m) => { window.mode = m }, older); await page.keyboard.type('c'); await page.evaluate(() => { window.mode = 'hit' }); await page.keyboard.type('h'); await wait(1200)
    await seen(`late ${older}: the answer to "ch" stays`, ['Champion'], '1 results', '')
  }

  // one answer per keystroke: a choice asks nothing, and Down and Enter after the answer are safe
  await own(); await type('hit'); await wait(800); await page.keyboard.press('ArrowDown'); await wait(800); await page.keyboard.press('Enter'); await wait(800)
  expect('a choice: [value, asked, sent]', await page.evaluate(() => [field.value, asked, sent]), ['Champion', ['c', 'ch'], []])
  await seen('after a choice', 'shut', '', '')
  await page.keyboard.press('Escape'); await seen('Escape after the choice', 'shut', '', '')
  expect('Escape empties the field', await page.evaluate(() => field.value), '')
  expect('no page error in the printed code', errors.splice(0), [])

  // Escape while waiting: the answer does not reopen the list
  await own(); await type('hit'); await page.keyboard.press('Escape'); await wait(800)
  await seen('closed while waiting', 'shut', '', '')

  // found on the way: a datalist that shrinks while the list is closed leaves the element pointing at options that are gone
  for (const shrink of [false, true]) {
    await load('<insufferable-combobox filter="none"><input id="i" list="v"><datalist id="v"><option value="Champion"></datalist></insufferable-combobox>', '')
    await page.keyboard.type('ch'); await page.keyboard.press('Escape'); errors.splice(0)
    if (shrink) await page.evaluate(() => document.querySelector('datalist').replaceChildren())
    await page.keyboard.press('Escape'); await wait(50)
    expect(`closed list${shrink ? ', datalist emptied' : ' (control)'}: the second Escape leaves [value, errors]`, await page.evaluate(() => i.value).then((v) => [v, errors.splice(0).length]), shrink ? ['ch', 1] : ['', 0])
  }

  // control: without the data-turn line, "nothing" never replaces "Still looking"
  const cut = code.replace(/^.*list\.dataset\.turn.*$/m, '')
  if (cut === code) throw new Error('control: line not found')
  await load(markup, cut); await type('none'); await wait(800)
  expect('control, no data-turn: the drawn line', (await at()).drawn, ['Still looking'])
})
