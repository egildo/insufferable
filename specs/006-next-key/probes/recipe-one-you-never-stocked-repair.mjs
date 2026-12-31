// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// The smallest repair of the refreshed list: only a rewrite by the app keeps the active option, by its value and text. Typing
// lets it go, as today. When the rewrite removes it, the next Enter closes the list and does nothing else. A closed list shows nothing.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

let code = readFileSync(new URL('../../../dist/components/combobox.js', import.meta.url), 'utf8').replace("from '../keys.js'", "from '/dist/keys.js'")
for (const [from, to] of [
  ['#active = -1;\n    /** True', '#active = -1;\n    /** True when the app has removed the option a key had reached. */\n    #gone = false;\n    /** True'],
  ["item.setAttribute('role', 'option');", "item.setAttribute('role', 'option');\n            item.dataset.value = choice.value;"],
  [/this\.#read\(\);\n        if \(this\.#isOpen\)\n            this\.#render\(\);/, `this.#read();
        if (!this.#isOpen) { this.#shown = []; return; }
        const was = this.#list.querySelector('[aria-selected=true]');
        this.#render();
        if (!was) return;
        this.#active = this.#shown.findIndex((i) => this.#choices[i].value === was.dataset.value && this.#choices[i].text === was.textContent && !this.#choices[i].disabled);
        this.#gone = this.#active < 0;
        this.#mark();`],
  ["this.#active = -1;\n        this.#list.replaceChildren(", "this.#active = -1;\n        this.#gone = false;\n        this.#list.replaceChildren("],
  ["this.#status.textContent = '';\n        if", "this.#status.textContent = '';\n        this.#gone = false;\n        if"],
  ['        const action = comboboxAction(', "        if (event.key === 'Enter' && this.#gone) {\n            event.preventDefault();\n            this.#close();\n            return;\n        }\n        if (event.key.startsWith('Arrow'))\n            this.#gone = false;\n        const action = comboboxAction("],
]) { const out = code.replace(from, to); if (out === code) throw new Error(`combobox.js no longer holds ${from}`); code = out }

for (const repaired of [true, false]) await probe(repaired ? 'repaired' : 'control: as shipped', async ({ page, blank, expect }) => {
  if (repaired) await page.route('**/dist/components/combobox.js', (r) => r.fulfill({ contentType: 'text/javascript', body: code }))
  const errors = []; page.on('pageerror', (e) => errors.push(e.message))
  const open = async (typed = 'ch', keys = ['ArrowDown']) => {
    await blank(`<form id="f"><insufferable-combobox filter="none" results="{n}" empty="None"><label>Fruit <input id="i" list="v"></label><datalist id="v"><option value="Champion"><option value="Chinese quince"></datalist></insufferable-combobox><button>Send</button></form>
      <script>window.sent = []; f.addEventListener('submit', (e) => { e.preventDefault(); sent.push(i.value) })</script><script type="module" src="/dist/components/combobox.js"></script>`)
    await page.waitForFunction(() => customElements.get('insufferable-combobox'))
    await page.focus('#i'); await page.keyboard.type(typed); for (const k of keys) await page.keyboard.press(k)
  }
  const fill = (list) => page.evaluate((list) => v.replaceChildren(...list.map(([value, label]) => new Option(label ?? value, value))), list)
  const enter = async () => { await page.keyboard.press('Enter'); return page.evaluate(() => [i.value, sent.splice(0)]) }
  const taken = repaired ? ['Champion', []] : ['ch', ['ch']], nothing = repaired ? ['ch', []] : ['ch', ['ch']]
  for (const [what, list, want] of [['more above and below', [['Cherry'], ['Champion'], ['Chokeberry']], taken], ['the same again', [['Champion'], ['Chinese quince']], taken], ['it is removed', [['Chinese quince']], nothing], ['all removed', [], nothing]]) {
    await open(); await fill(list); expect(what, await enter(), want)
    if (want === nothing) expect('  Enter again', await enter(), ['ch', ['ch']])
  }
  await open(); await page.keyboard.type('i'); expect('she types on: the word is hers', await enter(), ['chi', ['chi']])
  await open('ch', ['ArrowDown', 'ArrowDown']); await fill([['Champion', 'pear'], ['Champion', 'apple']])
  await open('ch', []); await fill([['Champion', 'pear'], ['Champion', 'apple']]); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await fill([['Champion', 'pear'], ['Champion', 'apple']])
  expect('one value twice: the second stays reached', await page.evaluate(() => document.getElementById(i.getAttribute('aria-activedescendant'))?.textContent ?? null), repaired ? 'apple' : null)
  await open('ch', ['Escape']); await fill([]); errors.splice(0); await page.keyboard.press('Escape'); await page.waitForTimeout(50)
  expect('shut, then all removed, any key: errors', errors.length, repaired ? 0 : 1)
})
