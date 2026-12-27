// The kit's tree at its ends, and Space inside a name typed quickly: does the page move while the person only looks?
import { probe } from './browser.mjs'

await probe('look before choosing: the tree at its edges', async ({ page, blank, see, expect }) => {
  await blank(`<div style="height:120vh"></div><insufferable-tree aria-label="Recipe parts"><ul>
      <li aria-selected="true"><span>Fruit</span></li><li><span>Quince jelly</span></li><li><span>Quince paste</span></li>
    </ul></insufferable-tree><div style="height:200vh"></div>
    <script type="module" src="/dist/components/tree.js"></script>`)
  await page.waitForFunction(() => document.querySelector('[role=tree]'))
  const at = () => page.evaluate(() => document.activeElement.textContent.trim())
  const moved = async (name, key) => {
    await page.getByRole('treeitem', { name }).focus()
    await page.evaluate(() => scrollTo(0, 700))
    await page.waitForTimeout(700)
    const before = await page.evaluate(() => scrollY)
    if (key.length > 6 && key.includes(' ')) await page.keyboard.type(key); else await page.keyboard.press(key)
    await page.waitForTimeout(600)
    return [await at(), Math.round(await page.evaluate(() => scrollY) - before)]
  }
  expect('control: down from the first row moves the focus, not the page', await moved('Fruit', 'ArrowDown'), ['Quince jelly', 0])
  const scrolls = async (...way) => { const [name, by] = await moved(...way); see('page moved by', by); return [name, by !== 0] }
  // What the tree does today. A repair turns these three over.
  expect('today: down on the last row scrolls the page', await scrolls('Quince paste', 'ArrowDown'), ['Quince paste', true])
  expect('today: up on the first row scrolls the page', await scrolls('Fruit', 'ArrowUp'), ['Fruit', true])
  expect('today: the space in "quince p" scrolls, and Quince paste is not reached', await scrolls('Fruit', 'quince p'), ['Quince jelly', true])
})
