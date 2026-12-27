// WebKit sent nothing in two cases of the specimen probe: which Enter is eaten, and by what.
import { probe } from './browser.mjs'

const url = '/specs/006-next-key/recipes/one-you-never-stocked.html'
const module_ = '**/dist/components/combobox.js'
const heard = (page, id) => page.evaluate((id) => document.querySelector(`#${id} output`).textContent, id)

await probe('late module, Enter twice', async ({ page, base, see, expect }) => {
  for (const [name, before, after] of [['part typed before it arrives', 'Mela co', 'togna'], ['a word of their own', 'Med', 'lar'], ['all typed after it', '', 'Mela cotogna']]) {
    let release
    const held = new Promise((done) => { release = done })
    await page.unroute(module_); await page.route(module_, async (route) => { await held; await route.continue() })
    await page.goto(base + url, { waitUntil: 'commit' }); await page.waitForSelector('#element output', { state: 'attached' })
    await page.focus('#element input[name=variety]'); await page.keyboard.type(before)
    release(); await page.waitForFunction(() => customElements.get('insufferable-combobox'))
    await page.keyboard.type(after)
    for (const n of [1, 2]) { await page.keyboard.press('Enter'); see(`${name}, after Enter ${n}: SENT lines`, ((await heard(page, 'element')).match(/^SENT/gm) ?? []).length) }
    see('  value', await page.inputValue('#element input[name=variety]'))
  }
})

await probe('module blocked, chips', async ({ page, base, see }) => {
  await page.route(module_, (route) => route.abort())
  for (const word of ['Medlar', 'Vranja', 'Vran']) {
    await page.goto(base + url); await page.focus('#chips label input'); await page.keyboard.type(word)
    for (const n of [1, 2, 3]) {
      await page.keyboard.press('Enter')
      see(`${word}, Enter ${n}`, await page.evaluate(() => [[...document.querySelectorAll('#chips ul input')].map((i) => i.value), document.querySelector('#chips label input').value, (document.querySelector('#chips output').textContent.match(/^SENT/gm) ?? []).length]))
    }
  }
}, {})
