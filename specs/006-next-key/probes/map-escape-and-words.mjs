// Two families meet here: a dialog closed by Escape keeps what was typed, and a combobox empties its field on Escape.
// The plain field in the same dialog is the control: its words must survive every Escape.
import { probe } from './browser.mjs'

for (const [title, typed, options] of [['the list is open', 'ch', '<option value="Champion"><option value="Chinese quince">'], ['nothing matches, no list', 'zz', '<option value="Champion">']]) {
  await probe(`combobox in a dialog: ${title}`, async ({ page, blank, see, expect }) => {
    await blank(`<button commandfor="d" command="show-modal">Add</button>
      <dialog id="d" aria-label="Add fruit"><form method="dialog">
        <label>Note <input id="plain"></label>
        <insufferable-combobox><label>Variety <input id="v" list="vs"></label><datalist id="vs">${options}</datalist></insufferable-combobox>
      </form></dialog>
      <script type="module" src="/dist/components/combobox.js"></script>`)
    await page.waitForFunction(() => customElements.get('insufferable-combobox'))
    await page.evaluate(() => document.querySelector('#d').showModal())
    await page.locator('#plain').pressSequentially('from the north tree')
    await page.locator('#v').pressSequentially(typed)
    const state = () => page.evaluate(() => ({ open: document.querySelector('#d').open, expanded: document.querySelector('#v').getAttribute('aria-expanded'), variety: document.querySelector('#v').value }))
    see('typed', await state())
    for (const n of [1, 2, 3]) {
      if (!(await state()).open) break
      await page.keyboard.press('Escape')
      see(`Escape ${n}`, await state())
    }
    expect('the dialog has closed', (await state()).open, false)
    expect('the plain field kept its words', await page.inputValue('#plain'), 'from the north tree')
    see('the combobox kept its word', (await state()).variety === typed)
  })
}
