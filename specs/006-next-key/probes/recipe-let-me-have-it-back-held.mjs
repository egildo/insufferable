// A held Enter after a removal: five places for the focus, on small pages of their own. Then Take theirs, in and out of a form.
import { probe } from './browser.mjs'

const names = ['Paste', 'Jelly', 'Poached', 'Vinegar', 'Dried']
const list = (mode) => `<ul>${names.map((n) => `<li data-n="${n}"><button type="button">Take ${n} off</button></li>`).join('')}</ul>
<script>
  const mode = ${JSON.stringify(mode)}; window.log = []; window.repeats = []
  addEventListener('keydown', (e) => repeats.push(e.repeat), true)
  const ul = document.querySelector('ul')
  if (mode === 'next, repeat ignored') ul.addEventListener('keydown', (e) => { if (e.repeat && e.key === 'Enter') e.preventDefault() })
  ul.addEventListener('click', (e) => {
    const button = e.target.closest('button'); if (!button) return
    const li = button.parentElement, off = !li.dataset.off
    log.push((off ? '-' : '+') + li.dataset.n); li.toggleAttribute('data-off', off); if (off) li.dataset.off = '1'
    if (mode === 'the same button, new words') return void (button.textContent = (off ? 'Put ' : 'Take ') + li.dataset.n)
    li.innerHTML = off ? '<span>' + li.dataset.n + ' taken off</span> <button type="button">Put ' + li.dataset.n + ' back</button>' : '<button type="button">Take ' + li.dataset.n + ' off</button>'
    if (mode === 'the line') { li.tabIndex = -1; li.focus() }
    else if (mode === "the line's Put it back" || !off) li.querySelector('button').focus()
    else li.nextElementSibling?.querySelector('button').focus()
  })
</script>`
const modes = ['the line', "the line's Put it back", 'the next batch', 'the same button, new words', 'next, repeat ignored']

await probe('held Enter after a removal', async ({ page, blank, see, expect }) => {
  const hold = async (n) => { for (let i = 0; i <= n; i++) { await page.keyboard.down('Enter'); await page.waitForTimeout(40) } await page.keyboard.up('Enter'); await page.waitForTimeout(100) }
  for (const mode of modes) {
    const off = {}
    for (const n of [1, 2, 5]) {
      await blank(list(mode)); await page.focus('li:first-child button'); await hold(n)
      const { log, repeats, end } = await page.evaluate(() => ({ log: window.log, repeats: window.repeats, end: [...document.querySelectorAll('li[data-off]')].map((li) => li.dataset.n) }))
      expect(`${mode}, ${n}: repeat really true`, repeats.filter(Boolean).length, n)
      off[n] = { removed: log.filter((s) => s[0] === '-').length, restored: log.filter((s) => s[0] === '+').length, offAtEnd: end.join(' ') || 'none' }
    }
    see(mode, off)
    const harmless = [1, 2, 5].every((n) => off[n].removed === 1 && off[n].restored === 0)
    expect(`${mode}: one removal whatever the number of repeats`, harmless, mode === 'the line' || mode === 'next, repeat ignored')
  }

  // Take theirs: the focus goes to the field. A field in a form with a submit button takes the repeats as "send".
  const theirs = (form) => `${form ? '<form>' : '<div>'}<label>Sugar <input id="f" value="600 g"></label> <button type="button" id="t">Take theirs</button> <button type="submit">Save</button>${form ? '</form>' : '</div>'}
<script>window.sent = 0; window.taken = 0; document.querySelector('form')?.addEventListener('submit', (e) => { e.preventDefault(); sent++ }); t.onclick = () => { taken++; f.value = '650 g'; t.remove(); f.focus() }</script>`
  for (const form of [false, true]) for (const n of [1, 2, 5]) {
    await blank(theirs(form)); await page.focus('#t'); await hold(n)
    see(`Take theirs, ${form ? 'in a form' : 'no form'}, ${n} repeats`, await page.evaluate(() => ({ taken, sent })))
  }
  // Space, held, on the two candidates a repeat could move
  for (const mode of ['the next batch', 'the same button, new words']) {
    await blank(list(mode)); await page.focus('li:first-child button')
    for (let i = 0; i <= 5; i++) await page.keyboard.down('Space')
    await page.keyboard.up('Space'); await page.waitForTimeout(100)
    expect(`held Space, ${mode}: actions`, await page.evaluate(() => log.length), 1)
  }
})
