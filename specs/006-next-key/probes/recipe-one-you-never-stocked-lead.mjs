// Before briefing: what Enter does with a word of one's own beside chips, and whether the waiting line shows in every engine.
import { probe } from './browser.mjs'

await probe('a word of their own, Enter, beside chips', async ({ page, blank, see }) => {
  for (const guard of [false, true]) {
    await blank(`<form id="f"><insufferable-combobox><label>Fruit <input id="i" list="v"></label><datalist id="v"><option value="Champion"><option value="Vranja"></datalist></insufferable-combobox><ul id="c"></ul><button>Send</button></form>
      <script>window.log = []; const add = (w) => { log.push('chip:' + w); const li = document.createElement('li'); li.textContent = w; c.append(li); i.value = '' }
        i.addEventListener('change', (e) => { log.push('change, trusted ' + e.isTrusted); if (i.value) add(i.value) })
        f.addEventListener('submit', (e) => { e.preventDefault(); log.push('submit') })
        ${guard ? `f.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === i && !e.defaultPrevented && !e.isComposing && i.value.trim()) { e.preventDefault(); add(i.value) } })` : ''}</script><script type="module" src="/dist/components/combobox.js"></script>`)
    await page.waitForFunction(() => customElements.get('insufferable-combobox'))
    await page.focus('#i'); await page.keyboard.type('Medlar'); await page.keyboard.press('Enter'); await page.keyboard.type('ch'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter')
    see(guard ? 'form listens for Enter' : 'change only', await page.evaluate(() => log.splice(0)))
    await page.focus('button'); see('  then leaving', await page.evaluate(() => log.splice(0)))
  }
})

await probe('the waiting line as a disabled option', async ({ page, blank, see }) => {
  await blank(`<insufferable-combobox filter="none" results="{n} results" empty="No matches"><label>Fruit <input id="i" list="v"></label><datalist id="v"></datalist></insufferable-combobox><script type="module" src="/dist/components/combobox.js"></script>`)
  await page.waitForFunction(() => customElements.get('insufferable-combobox'))
  await page.evaluate(() => i.addEventListener('input', () => { const o = new Option('Still looking', ''); o.disabled = true; v.replaceChildren(o) }))
  await page.focus('#i'); await page.keyboard.type('c'); await page.waitForTimeout(100)
  see('shown, status, options', await page.evaluate(() => [[...document.querySelectorAll('[role=listbox] li')].map((l) => l.textContent), document.querySelector('[role=status]').textContent, v.options.length]))
})
