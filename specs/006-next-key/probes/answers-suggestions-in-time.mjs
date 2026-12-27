// The combobox while its suggestions change under the person: double change, a late reply, an app that narrows, late arrival, removal.
import { probe } from './browser.mjs'

const options = (...v) => v.map((x) => `<option value="${x}">`).join('')
// A form that logs what it hears. `combo` wraps the field in the element; `load: false` leaves the module for later.
const form = ({ combo = true, attrs = 'results="{n} results" empty="No matches"', opts = options('Champion', 'Chinese quince', 'Vranja'), load = true } = {}) => `
<form>${combo ? `<insufferable-combobox ${attrs}>` : '<div>'}<label>Fruit <input list="fruit" name="fruit"></label><datalist id="fruit">${opts}</datalist><small></small>${combo ? '</insufferable-combobox>' : '</div>'}<button>Send</button></form>
<script>
  window.log = []
  for (const type of ['input', 'change']) document.addEventListener(type, (e) => log.push(type + ':' + e.target.value))
  document.addEventListener('submit', (e) => { e.preventDefault(); log.push('submit:' + JSON.stringify([...new FormData(e.target)])) })
</script>
${load ? '<script type="module" src="/dist/components/combobox.js"></script>' : ''}`

const state = (page) => page.evaluate(() => {
  const i = document.querySelector('input'), list = document.querySelector('[role=listbox]'), active = document.getElementById(i.getAttribute('aria-activedescendant'))
  return { value: i.value, caret: i.selectionStart, expanded: i.getAttribute('aria-expanded'), active: active?.textContent ?? null,
    shown: list?.matches(':popover-open') ? [...list.children].map((li) => li.textContent) : null, status: document.querySelector('[role=status]')?.textContent ?? null }
})
const log = (page) => page.evaluate(() => log.splice(0))

await probe('combobox: suggestions in time', async ({ page, base, blank, see, expect }) => {
  const open = async (o) => { await blank(form(o)); if (o?.load !== false && o?.combo !== false) await page.waitForFunction(() => customElements.get('insufferable-combobox')); await page.locator('input').focus() }
  const press = async (...keys) => { for (const k of keys) await page.keyboard.press(k) }

  // 1. change twice
  await open(); await page.keyboard.type('ch'); await press('ArrowDown', 'Enter', 'Tab')
  see('choose Champion, Tab', await log(page))
  await open(); await page.keyboard.type('ch'); await press('Tab')
  see('control: type, Tab, no choice', await log(page))
  await open({ combo: false }); await page.keyboard.type('ch'); await press('Tab')
  see('control: bare field, type, Tab', await log(page))
  await open(); await press('ArrowDown', 'ArrowDown', 'Enter', 'Tab')
  see('choose with nothing typed, Tab', await log(page))
  await open(); await page.keyboard.type('ch'); await press('ArrowDown', 'Enter'); await log(page); await press('Escape', 'Tab')
  see('after a choice, Escape empties, Tab: events', await log(page))

  // 2. a late reply while an option is active
  const late = {
    'no change': () => {},
    'a change outside the datalist': () => { document.querySelector('small').textContent = 'loading' },
    'append one option': () => document.querySelector('datalist').append(new Option('Cherry')),
    'rewrite the same options': () => { const d = document.querySelector('datalist'); d.replaceChildren(...[...d.options].map((o) => new Option(o.value))) },
    'one attribute on one option': () => document.querySelector('option:last-child').setAttribute('data-seen', ''),
  }
  for (const [name, change] of Object.entries(late)) {
    await open(); await page.keyboard.type('ch'); await press('ArrowDown'); await log(page)
    await page.evaluate(change); const after = await state(page); await press('Enter')
    see(`late reply, ${name}`, { active: after.active, value: (await state(page)).value, events: await log(page) })
  }
  // the bare datalist with the same keys; the control says whether its popup can be driven at all
  for (const name of ['no change', 'append one option']) {
    await open({ combo: false }); await page.keyboard.type('ch'); await press('ArrowDown'); await log(page)
    await page.evaluate(late[name]); await press('Enter')
    see(`bare datalist, ${name}`, { value: await page.inputValue('input'), events: await log(page) })
  }
  // pointer held on an option while the same options are rewritten
  await open(); await page.keyboard.type('ch'); await log(page)
  await page.getByRole('option', { name: 'Champion' }).hover(); await page.mouse.down(); await page.evaluate(late['rewrite the same options']); await page.mouse.up()
  see('click straddling a rewrite', { ...await state(page), events: await log(page) })

  // 3. an app that narrows: what shows while waiting
  for (const attrs of ['filter="none" results="{n} results" empty="No matches"', 'filter="none" results="{n} results"']) {
    await open({ attrs, opts: '' }); await page.keyboard.type('ch')
    see(`waiting [${attrs}]`, await state(page))
    await page.evaluate(() => document.querySelector('datalist').replaceChildren(new Option('Champion')))
    see('  reply arrived', await state(page))
    await press('ArrowDown')
    see('  then Down', await state(page))
  }
  // a reply with nothing in it, while open, no empty words
  await open({ attrs: 'filter="none"' }); await page.keyboard.type('ch')
  await page.evaluate(() => document.querySelector('datalist').replaceChildren())
  see('open list emptied, no empty words', await state(page))

  // 4. replies out of order, then the least app code that drops the stale one
  for (const guard of [false, true]) {
    await open({ attrs: 'filter="none" empty="No matches"', opts: '' })
    await page.evaluate((guard) => {
      const input = document.querySelector('input'), data = document.querySelector('datalist')
      input.addEventListener('input', () => { const q = input.value; setTimeout(() => {
        if (guard && q !== input.value) return
        data.replaceChildren(...(q === 'c' ? ['Cotogna', 'Champion'] : ['Champion']).map((v) => new Option(v)))
      }, q === 'c' ? 400 : 50) })
    }, guard)
    await page.keyboard.type('ch'); await page.waitForTimeout(700)
    expect(guard ? 'guarded: list for ch' : 'unguarded: list for ch', (await state(page)).shown, guard ? ['Champion'] : ['Cotogna', 'Champion'])
  }

  // 5. late arrival of the module
  await open({ load: false }); await page.keyboard.type('Chmpion'); for (let n = 0; n < 5; n++) await press('ArrowLeft'); await log(page)
  see('before the module', await page.evaluate(() => ({ caret: document.querySelector('input').selectionStart, list: document.querySelector('input').getAttribute('list') })))
  await page.addScriptTag({ type: 'module', url: `${base}/dist/components/combobox.js` }); await page.waitForFunction(() => customElements.get('insufferable-combobox'))
  see('after the module', await state(page))
  await page.keyboard.type('a')
  see('one letter more', await state(page))
  await press('Enter')
  see('Enter', await log(page))
  expect('fields', await page.locator('input').count(), 1)

  // 6. removal with the list open
  const attrs = () => window.kept.getAttributeNames().map((n) => `${n}=${window.kept.getAttribute(n)}`)
  for (const [name, remove] of Object.entries({
    'the element removed': () => { window.gone = document.querySelector('insufferable-combobox'); window.kept = gone.querySelector('input'); gone.remove() },
    'the element unwrapped, field stays': () => { const el = document.querySelector('insufferable-combobox'); window.kept = el.querySelector('input'); el.replaceWith(...el.children) },
  })) {
    await open(); await page.keyboard.type('ch'); await press('ArrowDown'); await page.evaluate(remove)
    see(name, await page.evaluate(attrs))
  }
  await open(); await page.keyboard.type('ch'); await press('ArrowDown')
  await page.evaluate(() => document.querySelector('form').append(document.querySelector('insufferable-combobox')))
  await page.locator('input').focus(); await press('ArrowDown')
  see('element moved, then Down', await state(page))
})
