// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// The repairs the map proposes, tried on altered copies of the built modules. Nothing in dist/ changes.
// Each is run as shipped first: that is the case which must come out the other way.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const built = new URL('../../../dist/components/', import.meta.url)
/** Serves a built module with some of its text replaced, and stops if the text is no longer there. */
const alter = async (page, file, pairs) => {
  let code = readFileSync(new URL(file, built), 'utf8')
  for (const [from, to] of pairs) {
    if (!code.includes(from)) throw new Error(`${file} no longer holds ${from}`)
    code = code.replace(from, to)
  }
  await page.route(`**/dist/components/${file}`, (route) => route.fulfill({ contentType: 'text/javascript', body: code }))
}
const focused = (page) => page.evaluate(() => document.activeElement.id || document.activeElement.localName)
const ready = (page, name) => page.waitForFunction((n) => customElements.get(n), name)

// The menu closes before its item acts.
const menus = `<button id="opener" commandfor="m" command="toggle-popover">Row</button><button id="elsewhere">Elsewhere</button>
  <insufferable-menu id="m" popover>
    <button id="dialog" commandfor="d" command="show-modal">Delete</button><button id="away">Go elsewhere</button>
    <button id="close" commandfor="m" command="hide-popover">Close</button><button id="popover" commandfor="p" command="show-popover">More</button>
  </insufferable-menu>
  <div id="p" popover>More</div><dialog id="d"><button id="cancel">Cancel</button></dialog>
  <dialog id="outer"><button id="inner" commandfor="mm" command="toggle-popover">Inner row</button>
    <insufferable-menu id="mm" popover><button commandfor="d" command="show-modal">Delete</button></insufferable-menu></dialog>
  <script>away.onclick = () => elsewhere.focus()</script><script type="module" src="/dist/components/menu.js"></script>`
for (const first of [false, true]) {
  await probe(`menu, ${first ? 'closing first' : 'as shipped'}`, async ({ page, blank, expect }) => {
    if (first) await alter(page, 'menu.js', [["this.addEventListener('click', this.#onClick)", "this.addEventListener('click', this.#onClick, true)"], ['setTimeout(() => this.#open && this.hidePopover())', 'this.#open && this.hidePopover()']])
    const open = async (opener) => { await page.focus(opener); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(200) }
    for (const how of ['Enter', 'Space', 'click']) {
      const choose = async (item) => {
        await blank(menus); await ready(page, 'insufferable-menu'); await open('#opener')
        if (how === 'click') await page.click(item); else { await page.focus(item); await page.keyboard.press(how) }
        await page.waitForTimeout(150)
      }
      await choose('#dialog'); await page.keyboard.press('Escape'); await page.waitForTimeout(150)
      expect(`${how}: a dialog, then Escape`, await focused(page), first ? 'opener' : 'body')
      await choose('#popover')
      expect(`${how}: another popover is open`, await page.$eval('#p', (p) => p.matches(':popover-open')), first)
      await choose('#away'); expect(`${how}: the item that sends elsewhere`, await focused(page), 'elsewhere')
      await choose('#close'); expect(`${how}: the item that closes the menu`, await focused(page), 'opener')
    }
    await blank(menus); await ready(page, 'insufferable-menu'); await page.evaluate(() => outer.showModal())
    await open('#inner'); await page.keyboard.press('Enter'); await page.waitForTimeout(150); await page.keyboard.press('Escape'); await page.waitForTimeout(150)
    expect('a menu inside a dialog, then Escape', [await focused(page), await page.$eval('#outer', (o) => o.open)], [first ? 'inner' : 'body', true])
  })
}

// Undo runs out while the focus is on it.
for (const stays of [false, true]) {
  await probe(`toolbar, ${stays ? 'the Tab stop stays under the focus' : 'as shipped'}`, async ({ page, blank, see, expect }) => {
    if (stays) await alter(page, 'toolbar.js', [['!isEnabled(this.#stop)', "(!isEnabled(this.#stop) && !this.#stop.matches(':focus'))"]])
    for (const by of ['aria-disabled', 'disabled']) {
      await blank(`<insufferable-toolbar aria-label="Edit"><button id="undo">Undo</button><button id="redo">Redo</button><button>Bold</button></insufferable-toolbar><input id="after"><script type="module" src="/dist/components/toolbar.js"></script>`)
      await ready(page, 'insufferable-toolbar'); await page.focus('#undo')
      await page.evaluate((a) => undo.setAttribute(a, 'true'), by); await page.waitForTimeout(80)
      if (by === 'disabled') { see('with disabled the focus is on', await focused(page)); continue }
      expect('with aria-disabled the focus is on', await focused(page), 'undo')
      expect('the Tab stop is on', await page.$eval('insufferable-toolbar [tabindex="0"]', (b) => b.id), stays ? 'undo' : 'redo')
      await page.keyboard.press('Tab'); expect('Tab goes to', await focused(page), stays ? 'after' : 'redo')
    }
  })
}

// Select all: the enabled box in the first cell of each row that shows.
const row = (n) => `<tr id="r${n}"><td><input type="checkbox" name="row" value="${n}" aria-label="Select ${n}"></td><th scope="row">${n}</th><td><input type="checkbox" name="paid" value="${n}" aria-label="${n} is paid"></td></tr>`
for (const repaired of [false, true]) {
  await probe(`Select all, ${repaired ? 'repaired' : 'as shipped'}`, async ({ page, blank, see, expect }) => {
    if (repaired) await alter(page, 'table.js', [["'tbody input[type=checkbox]:not(:disabled)'", "'tbody:not([hidden]) > tr:not([hidden]) > :first-child input[type=checkbox]:not(:disabled)'"]])
    for (const [filter, ticked, sent] of [['hidden', false, repaired ? '12' : '1234'], ['hidden and disabled', false, '12'], ['hidden', true, repaired ? '123' : '1234'], ['hidden and disabled', true, '12']]) {
      await blank(`<form id="f"><insufferable-table><table><thead><tr><th><input id="all" type="checkbox" aria-label="Select all"></th><th>Order</th><th>Paid</th></tr></thead><tbody>${[1, 2, 3, 4].map(row).join('')}</tbody></table></insufferable-table></form><script type="module" src="/dist/components/table.js"></script>`)
      await ready(page, 'insufferable-table')
      if (ticked) await page.click('#r3 input[name=row]')
      await page.evaluate((both) => { for (const r of [r3, r4]) { r.hidden = true; if (both) for (const box of r.querySelectorAll('input')) box.disabled = true } }, filter !== 'hidden')
      await page.waitForTimeout(80); await page.click('#all')
      const form = await page.evaluate(() => ({ row: new FormData(f).getAll('row').join(''), paid: new FormData(f).getAll('paid').join(''), header: all.indeterminate ? 'mixed' : all.checked ? 'ticked' : 'clear' }))
      expect(`the filter writes ${filter}; row 3 ticked before it: ${ticked}. Sent`, form.row, sent)
      see('the header, and the paid boxes sent', [form.header, form.paid])
    }
  })
}

// One Escape closes the hint and leaves the dialog. Chromium's own interestfor closes both either way.
for (const hint of [false, true]) {
  await probe(`tooltip in a dialog, ${hint ? 'the fallback a hint' : 'as shipped'}`, async ({ page, blank, engine, expect }) => {
    if (hint) await alter(page, 'tooltip.js', [["native ? 'hint' : 'manual'", "'hint'"]])
    await blank(`<dialog id="d"><button>First</button><button id="b" interestfor="t">Icon</button><insufferable-tooltip id="t">Words</insufferable-tooltip></dialog><script type="module" src="/dist/components/tooltip.js"></script>`)
    await ready(page, 'insufferable-tooltip'); await page.evaluate(() => d.showModal())
    await page.keyboard.press('Shift'); await page.focus('#b'); await page.waitForTimeout(1200)
    expect('the hint is shown', await page.$eval('#t', (t) => t.matches(':popover-open')), true)
    await page.keyboard.press('Escape'); await page.waitForTimeout(400)
    expect('after one Escape the dialog is open', await page.$eval('#d', (d) => d.open), hint && engine !== 'chromium')
  })
}
