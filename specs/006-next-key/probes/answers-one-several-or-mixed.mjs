// One of many, several of many, select all, mixed as an answer. macOS. Run: node answers-one-several-or-mixed.mjs
import { probe } from './browser.mjs'

const names = ['Akane','Ambrosia','Antonovka','Ashmead','Baldwin','Belfort','Boskoop','Braeburn','Calville','Cortland','Cox','Delicious','Egremont','Elstar','Empire','Fiesta','Fuji','Gala','Golden','Gravenstein','Idared','Jonagold','Sansa','Santana','Scrumptious','Spartan','Spitzenburg','Vista','Winesap','Zestar']
const target = names[23] // Santana, the 24th
const opts = names.map((n) => `<option>${n}</option>`).join('')
const grouped = [0, 10, 20].map((i) => `<optgroup label="Group ${i / 10 + 1}">${names.slice(i, i + 10).map((n) => `<option>${n}</option>`).join('')}</optgroup>`).join('')
const radios = names.map((n) => `<label><input type="radio" name="v" value="${n}" ${n === names[0] ? 'checked' : ''}> ${n}</label>`).join('')

const data = (page) => page.evaluate(() => new URLSearchParams(new FormData(document.forms[0])).toString())
const watch = (page) => page.evaluate(() => { window.log = []; for (const t of ['input', 'change']) document.addEventListener(t, (e) => log.push(`${t}:${e.target.value}`)) })
const drain = (page) => page.evaluate(() => log.splice(0).join(' '))

for (const css of [true, false]) await probe(`answers ${css ? 'kit css' : 'no css'}`, async ({ page, blank, see, engine }) => {
  const engineTab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  see('CSS.supports base-select', await page.evaluate(() => CSS.supports('appearance', 'base-select')))

  // 1. one of many
  for (const [kind, body] of [['select', `<select name="v">${opts}</select>`], ['optgroup', `<select name="v">${grouped}</select>`], ['radios', `<fieldset>${radios}</fieldset>`]]) {
    const fresh = async () => { await blank(`<form>${body}</form>`, { css }); await watch(page); await page.focus(kind === 'radios' ? 'input' : 'select') }
    await fresh()
    let n = 0
    for (; n < 4 && !(await data(page)).endsWith(target); n++) await page.keyboard.press(`Key${'SANT'[n]}`)
    see(`1 ${kind} typed "SANT"[0..${n}]`, `${await data(page)} | events ${await drain(page)}`)
    await page.keyboard.press('Escape'); see(`1 ${kind} typed then Escape`, await data(page))
    await fresh()
    await page.keyboard.press('ArrowDown')
    see(`1 ${kind} one ArrowDown`, `${await data(page)} | events ${await drain(page)} | picker open ${await page.evaluate(() => { try { return document.querySelector('select')?.matches(':open') ?? false } catch { return 'no :open' } })}`)
    for (let i = 1; i < 23; i++) await page.keyboard.press('ArrowDown')
    see(`1 ${kind} 23 ArrowDown`, `${await data(page)} | events ${(await drain(page)).split(' ').filter(Boolean).length}`)
    await page.keyboard.press('Enter'); see(`1 ${kind} then Enter`, `${await data(page)} | events ${await drain(page)}`)
  }

  // 2. several of many
  const fruit = ['A', 'B', 'C', 'D', 'E', 'F']
  const multi = `<form><button type="button">before</button><select name="m" multiple size="6">${fruit.map((f) => `<option>${f}</option>`).join('')}</select></form>`
  await blank(multi, { css })
  see('2 computed appearance: dropdown, size, multiple', await page.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<select id=d><option>x</select><select id=s size=3><option>x</select>'); return ['#d', '#s', '[multiple]'].map((q) => getComputedStyle(document.querySelector(q)).appearance) }))
  const where = () => page.evaluate(() => `focus=${document.activeElement.localName}:${document.activeElement.value ?? ''} ${new URLSearchParams(new FormData(document.forms[0]))}`)
  for (const [recipe, keys] of [
    ['arrows+Space', ['ArrowDown', 'Space', 'ArrowDown', 'ArrowDown', 'Space', 'ArrowDown', 'ArrowDown', 'Space']],
    ['Meta+arrows+Space', ['Space', 'Meta+ArrowDown', 'Meta+ArrowDown', 'Space', 'Meta+ArrowDown', 'Meta+ArrowDown', 'Space']],
    ['Control+arrows+Space', ['Space', 'Control+ArrowDown', 'Control+ArrowDown', 'Space', 'Control+ArrowDown', 'Control+ArrowDown', 'Space']],
  ]) {
    await blank(multi, { css }); await page.focus('button'); await page.keyboard.press(engineTab)
    see(`2 ${recipe} after Tab`, await where())
    for (const k of keys) await page.keyboard.press(k)
    see(`2 ${recipe} end`, await where())
  }
  const set = async () => { await blank(multi, { css }); await page.evaluate(() => { const s = document.querySelector('select'); for (const i of [0, 2, 4]) s.options[i].selected = true }); await watch(page) }
  for (const [name, act] of [
    ['Tab in', async () => { await page.focus('button'); await page.keyboard.press(engineTab) }],
    ['Tab in, one ArrowDown', async () => { await page.focus('button'); await page.keyboard.press(engineTab); await page.keyboard.press('ArrowDown') }],
    ['Tab in, type F', async () => { await page.focus('button'); await page.keyboard.press(engineTab); await page.keyboard.press('KeyF') }],
    ['Tab in, Meta+A', async () => { await page.focus('button'); await page.keyboard.press(engineTab); await page.keyboard.press('Meta+a') }],
    ['plain click B', async () => { await page.locator('option').nth(1).click() }],
    ['Meta click B', async () => { await page.locator('option').nth(1).click({ modifiers: ['Meta'] }) }],
  ]) { await set(); try { await act(); see(`2 chosen A,C,E; ${name}`, `${await where()} | ${await drain(page)}`) } catch (e) { see(`2 ${name}`, 'click failed: ' + e.message.split('\n')[0]) } }
  const boxes = `<form><button type="button">before</button>${fruit.map((f) => `<label><input type="checkbox" name="m" value="${f}" ${'ACE'.includes(f) ? 'checked' : ''}> ${f}</label>`).join('')}</form>`
  await blank(boxes, { css }); await page.focus('button'); await page.keyboard.press(engineTab)
  for (const k of ['ArrowDown', 'ArrowDown', 'KeyF', 'Meta+a']) await page.keyboard.press(k)
  see('2 boxes A,C,E; arrows, F, Meta+A', await where())
  await page.keyboard.press('Space'); see('2 boxes one careless Space', await where())
  await page.keyboard.press('Space'); see('2 boxes Space again', await where())
  await page.locator('label').nth(1).click(); see('2 boxes plain click B', await where())
  // keyboard from nothing, non-adjacent
  await blank(boxes.replaceAll(' checked', ''), { css }); await page.focus('button')
  const tab = engineTab
  for (const k of [tab, 'Space', tab, tab, 'Space', tab, tab, 'Space']) await page.keyboard.press(k)
  see(`2 boxes keyboard from nothing (${tab})`, await where())

  // 3. select all, not in a table
  await blank(`<form><label><input type="checkbox" id="all"> All</label><fieldset id="g">${['a', 'b', 'c'].map((f) => `<label><input type="checkbox" name="t" value="${f}" ${f === 'a' ? 'checked' : ''}> ${f}</label>`).join('')}</fieldset><button type="reset">reset</button></form>
    <script>const boxes = [...g.querySelectorAll('input')]
    const sync = () => { const n = boxes.filter(b => b.checked).length; all.checked = n === boxes.length; all.indeterminate = n > 0 && n < boxes.length }
    g.onchange = sync; all.onchange = () => boxes.forEach(b => b.checked = all.checked); sync()</script>`, { css })
  const all = () => page.evaluate(() => `checked=${document.querySelector('#all').checked} indeterminate=${document.querySelector('#all').indeterminate} data="${new URLSearchParams(new FormData(document.forms[0]))}"`)
  see('3 mixed', await all())
  see('3 mixed, name given to All', await page.evaluate(() => { document.querySelector('#all').name = 'all'; const r = new URLSearchParams(new FormData(document.forms[0])).toString(); document.querySelector('#all').name = ''; return r }))
  see('3 ax of All', await page.locator('#all').ariaSnapshot())
  await page.focus('#all')
  for (const i of [1, 2, 3]) { await page.keyboard.press('Space'); see(`3 Space ${i}`, await all()) }
  await page.click('[type=reset]'); see('3 after reset, no handler', await all())

  // 4. mixed as an answer
  await blank(`<form><input type="checkbox" name="ripe" id="r"> <script>r.indeterminate = true</script></form>`, { css })
  const state = () => page.evaluate(() => `indeterminate=${r.indeterminate} checked=${r.checked} data="${new URLSearchParams(new FormData(document.forms[0]))}"`)
  see('4 untouched mixed box', await state())
  await page.evaluate(() => { r.indeterminate = false }); see('4 plain unchecked box', await state())
  await page.evaluate(() => { r.checked = true; r.indeterminate = true }); see('4 mixed drawing over checked=true', await state())
  await page.evaluate(() => { r.checked = false; r.indeterminate = true }); await page.focus('#r')
  for (const i of [1, 2]) { await page.keyboard.press('Space'); see(`4 Space ${i}`, await state()) }
  for (const [kind, body] of [
    ['select', '<select name="ripe"><option value="">Leave as they are</option><option value="yes">Ripe</option><option value="no">Not ripe</option></select>'],
    ['radios', '<fieldset><label><input type="radio" name="ripe" value="" checked> Leave as they are</label><label><input type="radio" name="ripe" value="yes"> Ripe</label><label><input type="radio" name="ripe" value="no"> Not ripe</label></fieldset>'],
  ]) {
    await blank(`<form>${body}<button type="reset">reset</button></form>`, { css }); await page.focus(kind === 'select' ? 'select' : 'input')
    see(`4 ${kind} untouched`, await data(page))
    if (kind === 'select') { for (const k of ['KeyR']) await page.keyboard.press(k); see('4 select typed R', await data(page)); await page.keyboard.press('KeyN'); await page.waitForTimeout(1500); await page.keyboard.press('KeyN'); see('4 select typed N', await data(page)); await page.keyboard.press('Escape'); await page.waitForTimeout(1500); await page.keyboard.press('KeyL'); see('4 select typed L (back to leave)', await data(page)) }
    else for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown']) { await page.keyboard.press(k); see(`4 radios ${k}`, await data(page)) }
  }
})
