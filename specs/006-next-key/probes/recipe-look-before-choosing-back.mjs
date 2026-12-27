// The arrows choose, and choosing writes the address: what does Back do then? Two ways of writing it, the same three presses.
import { probe } from './browser.mjs'

await probe('look before choosing: arrows that write the address', async ({ page, blank, see, expect }) => {
  const walk = async (write) => {
    await blank(`<insufferable-tree aria-label="Files"><ul>
        <li aria-selected="true" data-at="a"><span>Apples</span></li><li data-at="b"><span>Bread</span></li><li data-at="c"><span>Cheese</span></li><li data-at="d"><span>Dill</span></li>
      </ul></insufferable-tree><script type="module" src="/dist/components/tree.js"></script>`)
    await page.waitForFunction(() => document.querySelector('[role=tree]'))
    await page.evaluate((write) => {
      location.hash = 'a'
      document.querySelector('insufferable-tree').addEventListener('keydown', () => {
        const hash = '#' + document.activeElement.dataset.at
        if (hash === location.hash) return
        if (write === 'push') location.hash = hash; else location.replace(hash)
      })
    }, write)
    await page.getByRole('treeitem', { name: 'Apples' }).focus()
    const before = await page.evaluate(() => history.length)
    for (let i = 0; i < 3; i++) { await page.keyboard.press('ArrowDown'); await page.waitForTimeout(150) }
    const added = await page.evaluate(() => history.length) - before
    const now = await page.evaluate(() => location.hash)
    return [now, added]
  }
  expect('location.hash: address, entries added for Back', await walk('push'), ['#d', 3])
  await page.evaluate(() => history.back()); await page.waitForTimeout(400)
  expect('and one Back returns only to the row before', await page.evaluate(() => location.hash), '#c')
  expect('location.replace: address, entries added for Back', await walk('replace'), ['#d', 0])
})
