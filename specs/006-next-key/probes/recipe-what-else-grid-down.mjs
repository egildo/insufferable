// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// As shipped, Down on a menu button in a grid moves and opens: where is the focus once the menu is closed?
import { probe } from './browser.mjs'

await probe('grid: Down, then Escape', async ({ page, blank, see, expect }) => {
  const row = (n) => `<tr><th scope="row">${n}</th><td><button id="b-${n}" commandfor="m-${n}" command="toggle-popover" aria-label="More for ${n}">More</button><insufferable-menu id="m-${n}" popover><button>Copy</button></insufferable-menu></td></tr>`
  await blank(`<insufferable-table grid><table aria-label="Fruit"><tbody>${['champion', 'vranja', 'leskovac'].map(row).join('')}</tbody></table></insufferable-table><script type="module" src="/dist/components/table.js"></script><script type="module" src="/dist/components/menu.js"></script>`)
  await page.waitForFunction(() => customElements.get('insufferable-menu') && customElements.get('insufferable-table'))
  await page.focus('#b-vranja'); await page.keyboard.press('ArrowDown'); await page.waitForTimeout(200)
  expect('open menu', await page.$$eval('[popover]', (all) => all.filter((m) => m.matches(':popover-open')).map((m) => m.id)), ['m-vranja'])
  await page.keyboard.press('Escape'); await page.waitForTimeout(200)
  see('focus after Escape', await page.evaluate(() => document.activeElement.id || document.activeElement.localName))
})
