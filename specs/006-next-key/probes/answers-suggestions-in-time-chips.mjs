// Several values and clearing: chips focus, chips in a form, type=search, Escape in a dialog.
import { probe } from './browser.mjs'

await probe('chips and clearing', async ({ page, base, blank, see }) => {
  const press = async (...keys) => { for (const k of keys) await page.keyboard.press(k) }
  const focus = () => page.evaluate(() => { const e = document.activeElement; return e.getAttribute('aria-label') || e.name || e.textContent.trim().slice(0, 20) && e.tagName.toLowerCase() + ' ' + e.textContent.trim().slice(0, 20) || e.tagName.toLowerCase() })

  // 1. where focus goes
  for (const [path, list] of [['/dev/chips.html', '#picked'], ['/dev/demo.html', '#labels']]) {
    for (const [name, order] of [['middle, last in row, only one', [1, -1, 0]]]) {
      await page.goto(base + path); await page.waitForLoadState('networkidle')
      if (path.endsWith('demo.html')) await page.evaluate((list) => { const ul = document.querySelector(list); const li = ul.lastElementChild.cloneNode(true); li.querySelector('button').setAttribute('aria-label', 'Remove Third'); ul.append(li) }, list)
      for (const at of order) {
        const button = page.locator(`${list} button`); await (at < 0 ? button.last() : button.nth(at)).focus()
        const removed = await focus(); await press('Enter'); await page.waitForTimeout(100)
        see(`${path} ${removed}: focus, left`, [await focus(), await page.locator(`${list} li`).count()])
        await press('Tab'); see('  next Tab', await focus())
      }
    }
  }

  // 2. chips inside a form, with the combobox adding them on change
  for (const type of ['', ' type="button"']) {
    for (const clears of [false, true]) {
      await blank(`<form><insufferable-combobox><label>Fruit <input list="f" name="fruit"></label><datalist id="f"><option value="Champion"><option value="Vranja"></datalist></insufferable-combobox>
        <ul class="chips" id="c" aria-label="Fruit"><li>Quince <button${type} commandfor="c" command="--remove" value="quince" aria-label="Remove Quince">x</button></li></ul><button>Send</button></form>
        <script>window.log = []
          document.addEventListener('command', (e) => { log.push('command') }, true)
          document.addEventListener('submit', (e) => { e.preventDefault(); log.push('submit:' + JSON.stringify([...new FormData(e.target)])) })
          document.addEventListener('change', (e) => { const v = e.target.value; log.push('change:' + v); if (!v) return
            const li = document.createElement('li'); li.textContent = v; document.getElementById('c').append(li); if (${clears}) e.target.value = '' })</script>
        <script type="module" src="/dist/components/combobox.js"></script>`)
      await page.waitForFunction(() => customElements.get('insufferable-combobox'))
      await page.locator('input').focus(); await page.keyboard.type('ch'); await press('ArrowDown', 'Enter', 'Tab')
      see(`chip button [${type || 'no type'}], app adds on change${clears ? ' and empties' : ''}`, { chips: await page.locator('li:not([role])').allTextContents(), field: await page.inputValue('input'), events: await page.evaluate(() => log.splice(0)) })
      await page.getByLabel('Remove Quince').focus(); await press('Enter')
      see('  Enter on the chip button', await page.evaluate(() => log.splice(0)))
      await page.locator('input').focus(); await press('Enter')
      see('  Enter in the field', await page.evaluate(() => log.splice(0)))
    }
  }

  // 3. clearing: type=search, bare and in the element; 4. Escape in a modal dialog
  for (const [name, type, combo] of [['search bare', 'search', false], ['search combobox', 'search', true], ['text combobox', 'text', true], ['text with datalist', 'text', false], ['plain text', 'plain', false]]) {
    const field = `<label>Fruit <input type="${type === 'plain' ? 'text' : type}" name="fruit" ${type === 'plain' ? '' : 'list="f"'}></label><datalist id="f"><option value="Champion"><option value="Vranja"></datalist>`
    const html = `<dialog><form method="dialog">${combo ? `<insufferable-combobox>${field}</insufferable-combobox>` : field}<button>Close</button></form></dialog>
      <script>window.log = []; const d = document.querySelector('dialog'); d.showModal()
        for (const t of ['input', 'change', 'search']) document.querySelector('input').addEventListener(t, (e) => log.push(t + ':' + e.target.value))
        d.addEventListener('cancel', () => log.push('cancel'))</script>
      ${combo ? '<script type="module" src="/dist/components/combobox.js"></script>' : ''}`
    const open = async () => { await blank(html); if (combo) await page.waitForFunction(() => customElements.get('insufferable-combobox')); await page.locator('input').focus(); await page.keyboard.type('ch') }
    await open()
    const steps = []
    for (let n = 0; n < 3; n++) {
      await page.evaluate(() => log.splice(0)); await press('Escape'); await page.waitForTimeout(50)
      steps.push(await page.evaluate(() => ({ value: document.querySelector('input').value, list: !!document.querySelector('[role=listbox]:popover-open'), dialog: document.querySelector('dialog').open, events: log.splice(0).join(' ') })))
    }
    see(`${name}: Escape x3 after 'ch'`, steps)
    if (type === 'search') {
      await open(); await press('Tab'); see(`${name}: Tab from the field goes to`, await focus())
      await open(); const box = await page.locator('input').boundingBox(); await page.locator('input').hover()
      await page.screenshot({ path: `${process.env.SHOTS}/${name.replace(' ', '-')}-${page.context().browser().browserType().name()}.png`, clip: { x: box.x - 60, y: box.y - 5, width: box.width + 70, height: box.height + 10 } })
      await page.evaluate(() => log.splice(0))
      for (let dx = 6; dx <= 34 && await page.inputValue('input'); dx += 4) await page.mouse.click(box.x + box.width - dx, box.y + box.height / 2)
      see(`${name}: clicking the field's right end`, { value: await page.inputValue('input'), events: await page.evaluate(() => log.splice(0).join(' ')) })
    }
  }
})
