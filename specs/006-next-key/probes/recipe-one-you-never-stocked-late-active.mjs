// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// The list is rewritten while an option is active: what does the next Enter commit to? As shipped (A), an app that holds its
// rewrite (B), an app that skips an unchanged one (C), and two patched copies that keep the active option by value (D, E).
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const source = readFileSync(new URL('../../../dist/components/combobox.js', import.meta.url), 'utf8')
function patch(pairs) {
  let code = source.replace("from '../keys.js'", "from '/dist/keys.js'")
  for (const [from, to] of pairs) { if (!code.includes(from)) throw new Error(`combobox.js no longer holds ${from}`); code = code.replace(from, to) }
  return code
}
const keep = [
  ['#active = -1;\n    /** True', '#active = -1;\n    #gone = false;\n    /** True'],
  ['        this.#active = -1;\n        this.#list.replaceChildren(', "        const was = this.#active < 0 ? undefined : this.#list.querySelectorAll('[role=option]')[this.#active]?.dataset.value;\n        this.#active = -1;\n        this.#list.replaceChildren("],
  ["item.setAttribute('role', 'option');", "item.setAttribute('role', 'option');\n            item.dataset.value = choice.value;"],
  ['        this.#announce(this.#shown.length);', '        this.#active = this.#shown.findIndex((index) => this.#choices[index].value === was && !this.#choices[index].disabled);\n        if (was !== undefined)\n            this.#gone = this.#active < 0;\n        this.#announce(this.#shown.length);'],
  ["this.#status.textContent = '';\n        if", "this.#status.textContent = '';\n        this.#gone = false;\n        if"],
]
// D: while the value is gone, the next Enter closes the list and does nothing else.
const swallow = ['        const action = comboboxAction(', "        if (event.key === 'Enter' && this.#gone && this.#isOpen) {\n            event.preventDefault();\n            this.#close();\n            return;\n        }\n        if (event.key.startsWith('Arrow'))\n            this.#gone = false;\n        const action = comboboxAction("]
const copies = { D: patch([...keep, swallow]), E: patch(keep) }

const apps = {
  B: `let held
    const flush = () => { if (held && !i.hasAttribute('aria-activedescendant')) { v.replaceChildren(...held); held = null } }
    new MutationObserver(flush).observe(i, { attributeFilter: ['aria-activedescendant'] })
    i.addEventListener('input', () => { held = null })
    window.fill = (options) => { held = options; flush() }`,
  C: `const key = (list) => JSON.stringify([...list].map((o) => [o.value, o.label || o.value, o.disabled]))
    window.fill = (options) => { if (key(options) !== key(v.children)) v.replaceChildren(...options) }`,
  plain: 'window.fill = (options) => v.replaceChildren(...options)',
}

await probe('the active option under a rewrite', async ({ page, blank, engine, see, expect }) => {
  const open = async (name, { filter = 'none', values = ['Champion', 'Chinese quince'] } = {}) => {
    await page.unroute('**/dist/components/combobox.js')
    if (copies[name]) await page.route('**/dist/components/combobox.js', (r) => r.fulfill({ contentType: 'text/javascript', body: copies[name] }))
    await blank(`<form id="f"><insufferable-combobox filter="${filter}" results="{n} results"><label>Fruit <input id="i" name="fruit" list="v"></label><datalist id="v">${values.map((x) => `<option value="${x}">`).join('')}</datalist></insufferable-combobox><button>Send</button></form>
      <script>window.log = []; f.addEventListener('submit', (e) => { e.preventDefault(); log.push(i.value) }); ${apps[name] ?? apps.plain}</script><script type="module" src="/dist/components/combobox.js"></script>`)
    await page.waitForFunction(() => customElements.get('insufferable-combobox'))
    await page.focus('#i'); await page.keyboard.type('ch'); await page.keyboard.press('ArrowDown')
  }
  const state = () => page.evaluate(() => ({
    value: i.value, sent: [...log], open: document.querySelector('[role=listbox]').matches(':popover-open'),
    descendant: document.getElementById(i.getAttribute('aria-activedescendant'))?.textContent ?? null,
    selected: document.querySelector('[role=option][aria-selected=true]')?.textContent ?? null,
  }))
  const fill = (values) => page.evaluate((values) => window.fill(values.map((x) => new Option(x))), values)
  const line = (s) => `value=${s.value} sent=${JSON.stringify(s.sent)} open=${s.open} descendant=${s.descendant} selected=${s.selected}`
  const enter = async () => { await page.keyboard.press('Enter'); await page.waitForTimeout(40); return state() }

  const changes = {
    'no change (control)': null,
    'append above and below': ['Cherry', 'Champion', 'Chinese quince', 'Chokeberry'],
    'same options again': ['Champion', 'Chinese quince'],
    'active one removed': ['Chinese quince'],
    'list emptied': [],
  }
  for (const [what, values] of Object.entries(changes)) for (const name of ['A', 'B', 'C', 'D', 'E']) {
    await open(name)
    if (values) await fill(values)
    await page.waitForTimeout(40)
    const after = await state(), one = await enter(), two = await enter()
    see(`${what} · ${name} · after`, line(after)); see(`${what} · ${name} · Enter`, line(one)); see(`${what} · ${name} · Enter again`, line(two))
    if (!values) expect(`${name}: with no change Enter takes Champion`, [one.value, one.sent], ['Champion', []])
  }

  // typing after Down, the element narrowing
  for (const [what, key] of [['a letter that filters it out ("chi")', 'i'], ['a letter that keeps it ("cha")', 'a']]) for (const name of ['A', 'D', 'E']) {
    await open(name, { filter: 'contains' })
    await page.keyboard.type(key); await page.waitForTimeout(40)
    const after = await state(), one = await enter(), two = await enter()
    see(`${what} · ${name} · after`, line(after)); see(`${what} · ${name} · Enter`, line(one)); see(`${what} · ${name} · Enter again`, line(two))
  }

  // two options with one value: the second is active, the same pair is written again
  for (const name of ['D', 'E']) {
    await open('plain', { values: [] })
    await open(name, { values: [] })
    const pair = () => page.evaluate(() => fill([new Option('pear', 'Champion'), new Option('apple', 'Champion')]))
    await pair(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); const before = await state(); await pair(); await page.waitForTimeout(40)
    expect(`${name}: one value twice, active before and after`, [before.selected, (await state()).selected], ['apple', 'pear'])
  }

  // the closed list after Escape: which marks are left
  await open('A'); await page.keyboard.press('Escape'); see('A, after Down then Escape', line(await state()))

  // B's price: the held answer says Champion is gone, and Enter still takes it; and when does the held list arrive?
  await open('B'); await fill(['Chinese quince']); await page.keyboard.press('Tab')
  see('B, held then Tab: datalist', await page.evaluate(() => [...v.children].map((o) => o.value)))

  // B applies the held list just as the list closes; if it is shorter, the second Escape no longer empties the field
  for (const values of [['Champion', 'Chinese quince'], []]) {
    await open('B'); await fill(values); await page.keyboard.press('Escape'); await page.waitForTimeout(40); await page.keyboard.press('Escape'); await page.waitForTimeout(40)
    expect(`B, Escape twice, held list of ${values.length}`, await page.evaluate(() => i.value), values.length ? '' : 'ch')
  }
}, {})
