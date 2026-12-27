// Five rows the map calls "compose" and nothing had run. Each composition runs, and each has the case that must fail.
// The system clipboard is never touched: navigator.clipboard is replaced, so whether a browser allows the write is not tested here.
import { probe } from './browser.mjs'

const active = (page) => page.evaluate(() => document.activeElement.id || document.activeElement.tagName)
const press = async (page, id) => { await page.focus('#' + id); await page.keyboard.press('Enter') }

await probe('copy: a button beside a code, that says it copied', async ({ page, blank, see, expect }) => {
  const html = (type, call) => `<form action="/sent"><code id="t">tabularius show .</code> <button ${type} id="b">Copy</button> <span role="status" id="s"></span></form>
    <script>window.got = []; window.writes = 0
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (x) => { got.push(x) } } })
    b.onclick = () => (${call}).then(() => { s.textContent = 'Copied' }, () => { s.textContent = 'Not copied. The text is selected.'; getSelection().selectAllChildren(t) })
    new MutationObserver(() => writes++).observe(s, { childList: true })</script>`
  const safe = `navigator.clipboard?.writeText(t.textContent) ?? Promise.reject()`
  await blank(html('type="button"', safe))
  await press(page, 'b'); await page.waitForTimeout(100)
  expect('text handed over, words, focus', [await page.evaluate(() => got), await page.textContent('#s'), await active(page)], [['tabularius show .'], 'Copied', 'b'])
  await press(page, 'b'); await page.waitForTimeout(100)
  see('a second press writes the same words again (times the region changed)', await page.evaluate(() => writes))
  for (const [what, value] of [['refused', '({ writeText: async () => { throw new Error("no") } })'], ['absent', 'undefined']]) {
    await blank(html('type="button"', safe))
    await page.evaluate(`Object.defineProperty(navigator, 'clipboard', { configurable: true, value: ${value} })`)
    await press(page, 'b'); await page.waitForTimeout(100)
    expect(`clipboard ${what}: words, selection, focus`, [await page.textContent('#s'), await page.evaluate(() => String(getSelection())), await active(page)], ['Not copied. The text is selected.', 'tabularius show .', 'b'])
  }
  await blank(html('type="button"', 'navigator.clipboard.writeText(t.textContent)'))
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined }))
  await press(page, 'b'); await page.waitForTimeout(100)
  expect('MUST FAIL without the ?. : the page says nothing', await page.textContent('#s'), '')
  await blank(html('', safe))
  await press(page, 'b'); await page.waitForTimeout(300)
  expect('MUST FAIL without type="button": the form is sent', new URL(page.url()).pathname, '/sent')
})

await probe('all and none above a group, in a form with a reset', async ({ page, blank, see, expect }) => {
  const html = ({ type = 'type="button"', tell = true, again = true, skip = ':not(:disabled)' } = {}) => `<form id="f" action="/sent">
    <fieldset id="g"><legend>Fruit</legend>
      <p><button ${type} id="all">All</button> <button ${type} id="none">None</button></p>
      <label><input type="checkbox" name="t" value="a" checked> Apple</label>
      <label><input type="checkbox" name="t" value="p"> Pear</label>
      <label><input type="checkbox" name="t" value="q" disabled> Quince</label>
      <label hidden><input type="checkbox" name="t" value="s"> Sloe, filtered out</label>
    </fieldset>
    <output id="o"></output> <button type="reset" id="r">Reset</button></form>
    <script>const boxes = () => [...g.querySelectorAll('input${skip}')]
    const count = () => { o.value = g.querySelectorAll('input:checked').length + ' chosen' }
    const set = (on) => { for (const box of boxes()) box.checked = on; ${tell ? `g.dispatchEvent(new Event('change', { bubbles: true }))` : ''} }
    all.onclick = () => set(true); none.onclick = () => set(false); g.onchange = count; count()
    ${again ? 'f.onreset = () => setTimeout(count)' : ''}</script>`
  const state = () => page.evaluate(() => [o.value, new URLSearchParams(new FormData(f)).toString()])
  await blank(html())
  await press(page, 'all')
  expect('All: count, sent, focus', [...await state(), await active(page)], ['3 chosen', 't=a&t=p&t=s', 'all'])
  see('All took the box the filter hides', await page.$eval('[value=s]', (e) => e.checked))
  await press(page, 'none'); expect('None', await state(), ['0 chosen', ''])
  await press(page, 'r'); await page.waitForTimeout(50)
  expect('Reset goes back to the written marks, count with it', await state(), ['1 chosen', 't=a'])
  await blank(html({ tell: false })); await press(page, 'all')
  expect('MUST FAIL without the change event: count stale', (await state())[0], '1 chosen')
  await blank(html({ again: false })); await press(page, 'all'); await press(page, 'r'); await page.waitForTimeout(50)
  expect('MUST FAIL without the reset listener: the count is empty', await state(), ['', 't=a'])
  await blank(html({ skip: '' })); await press(page, 'all')
  expect('MUST FAIL without :not(:disabled): a box nobody can untick is ticked', await page.$eval('[value=q]', (e) => e.checked), true)
  await blank(html({ type: '' })); await press(page, 'all'); await page.waitForTimeout(300)
  expect('MUST FAIL without type="button": the form is sent', new URL(page.url()).pathname, '/sent')
})

await probe('clear beside a plain search field', async ({ page, blank, expect }) => {
  const html = ({ type = 'type="button"', send = `q.dispatchEvent(new Event('input', { bubbles: true }))`, heard = 'input' } = {}) => `<form action="/sent" onsubmit="window.sent = true; return false">
    <label>Find <input type="search" id="q"></label> <button ${type} id="c">Clear</button> <button id="go">Find</button></form>
    <ul><li>Apple</li><li>Pear</li></ul>
    <script>q.addEventListener('${heard}', () => { for (const li of document.querySelectorAll('li')) li.hidden = !li.textContent.toLowerCase().includes(q.value.toLowerCase()) })
    c.onclick = () => { q.value = ''; q.focus(); ${send} }</script>`
  const type = async () => { await page.fill('#q', 'pe'); await page.locator('#q').dispatchEvent('change') }
  const state = () => page.evaluate(() => [q.value, document.querySelectorAll('li:not([hidden])').length])
  await blank(html()); await type()
  await page.click('#c')
  expect('press: field, rows shown, focus', [...await state(), await active(page)], ['', 2, 'q'])
  await type(); await page.focus('#q'); await page.keyboard.press('Enter')
  expect('Enter in the field leaves the words', (await state())[0], 'pe')
  await blank(html({ send: '' })); await type(); await page.click('#c')
  expect('MUST FAIL without the event: the old filter stays', await state(), ['', 1])
  await blank(html({ heard: 'change' })); await type(); await page.click('#c')
  expect('MUST FAIL for an app that listens to change, told only input', await state(), ['', 1])
  await blank(html({ type: '' })); await type(); await page.focus('#q'); await page.keyboard.press('Enter')
  expect('MUST FAIL without type="button": Enter in the field presses Clear', (await state())[0], '')
})

await probe('clear beside the combobox', async ({ page, blank, see, expect }) => {
  const html = (send) => `<insufferable-combobox results="{n} results" empty="No matches"><label>Find <input type="search" id="q" list="v"></label>
    <datalist id="v"><option value="Apple"><option value="Pear"></datalist></insufferable-combobox> <button type="button" id="c">Clear</button>
    <script type="module" src="/dist/components/combobox.js"></script>
    <script>window.heard = []; document.addEventListener('input', () => heard.push('delegated'))
    q.addEventListener('input', () => heard.push('field'))
    c.onclick = () => { q.value = ''; q.focus(); ${send} }</script>`
  for (const [what, send] of [
    ['input that bubbles', `q.dispatchEvent(new Event('input', { bubbles: true }))`],
    ['input that does not bubble', `q.dispatchEvent(new Event('input'))`],
    ['no event', ''],
  ]) {
    await blank(html(send))
    await page.waitForFunction(() => q.getAttribute('role') === 'combobox')
    await page.locator('#q').pressSequentially('pe'); await page.keyboard.press('Escape'); await page.evaluate(() => { heard.length = 0 })
    await page.click('#c'); await page.waitForTimeout(100)
    const got = await page.evaluate(() => ({ value: q.value, open: q.getAttribute('aria-expanded'), status: document.querySelector('[role=status]').textContent, heard, focus: document.activeElement.id }))
    see(what, got)
    if (what === 'input that bubbles') expect('MUST FAIL as a composition: Clear opens the list on every choice', [got.open, got.status], ['true', '2 results'])
    if (what === 'input that does not bubble') expect('shut, and only a listener on the field hears', [got.open, got.heard], ['false', ['field']])
  }
})

await probe('two buttons that call stepUp and stepDown', async ({ page, blank, see, expect }) => {
  const html = (spent = '') => `<button type="button" id="less">Fewer</button> <label>Eggs <input type="number" id="n" min="0" max="5" value="4"></label> <button type="button" id="more">More</button> <output id="o">4 eggs</output>
    <script>window.heard = []; n.addEventListener('input', () => { heard.push('input'); o.value = n.value + ' eggs' })
    const step = (by) => { by > 0 ? n.stepUp() : n.stepDown(); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); ${spent} }
    more.onclick = () => step(1); less.onclick = () => step(-1)</script>`
  await blank(html())
  await press(page, 'more'); await press(page, 'more')
  expect('stops at max, the output follows, focus stays', await page.evaluate(() => [n.value, o.value, document.activeElement.id]), ['5', '5 eggs', 'more'])
  see('events at the limit too', await page.evaluate(() => heard.length))
  await page.evaluate(() => { n.value = '' }); await press(page, 'more')
  see('More on an empty field', await page.inputValue('#n'))
  for (const attr of ['readOnly', 'disabled']) {
    await blank(html()); await page.evaluate((a) => { n[a] = true }, attr); await press(page, 'more')
    expect(`stepUp ignores ${attr}: the button still moves the value`, await page.inputValue('#n'), '5')
  }
  await blank(html('more.disabled = n.value === n.max')); await press(page, 'more')
  await page.waitForTimeout(500)
  expect('MUST FAIL if the spent button is disabled: the focus is gone', await active(page), 'BODY')
  await page.keyboard.press('Enter'); await page.keyboard.press('Shift+Tab')
  see('and Shift+Tab then lands on', await active(page))
})
