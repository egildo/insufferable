// The kit's tree and tabs, for what the plain specimen cannot do: letters, Space, a redraw, a refusal.
import { probe } from './browser.mjs'

await probe('look before choosing: the kit tree and tabs', async ({ page, blank, see, expect }) => {
  await blank(`<insufferable-tree aria-label="Recipe parts"><ul>
      <li aria-selected="true"><span>Fruit</span></li>
      <li><span>Syrup</span></li>
      <li aria-expanded="false"><span>Storing</span><ul><li><span>Jars</span></li></ul></li>
    </ul></insufferable-tree>
    <insufferable-tabs aria-label="Amounts"><button type="button" aria-controls="w">Weight</button><button type="button" aria-controls="p">Price</button></insufferable-tabs>
    <div id="w">2 kg</div><div id="p">8 euro</div>
    <div style="height:200vh"></div>
    <script type="module" src="/dist/components/tree.js"></script><script type="module" src="/dist/components/tabs.js"></script>`)
  await page.waitForFunction(() => document.querySelector('[role=tree]') && document.querySelector('[role=tablist]'))
  await page.evaluate(() => { window.heard = []; window.refuse = false; document.addEventListener('command', (e) => { window.heard.push(e.command); if (window.refuse) e.preventDefault() }, true) })
  const at = () => page.evaluate(() => (document.activeElement.querySelector(':scope > span') ?? document.activeElement).textContent.trim())
  const state = () => page.evaluate(() => [document.querySelector('li[aria-selected=true] > span').textContent, window.heard.splice(0), Math.round(scrollY)])
  const settle = () => page.waitForTimeout(400)

  await page.getByRole('treeitem', { name: 'Fruit' }).focus()
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown')
  expect('arrows: selection, commands, scroll', await state(), ['Fruit', [], 0])
  await page.waitForTimeout(600)
  await page.keyboard.type('j')
  expect('letter j does not reach Jars in a closed branch', await at(), 'Storing')
  await page.waitForTimeout(600) // a space within half a second of a letter is part of the name
  await page.keyboard.press('Space'); await settle()
  expect('Space chooses, as Enter does, and does not scroll: selection, commands, scroll', await state(), ['Storing', ['--select'], 0])
  await page.keyboard.press('ArrowUp')

  await page.evaluate(() => { window.refuse = true })
  await page.keyboard.press('Enter'); await settle()
  expect('refused: selection, commands, scroll', await state(), ['Storing', ['--select'], 0])
  expect('focus stays on the refused row', await at(), 'Syrup')

  // drawn again: new nodes, the app keeps only what it was told, which is the selection
  await page.evaluate(() => { const t = document.querySelector('insufferable-tree'); t.innerHTML = t.innerHTML.replaceAll(/ tabindex="-?\d"/g, '') })
  await settle()
  see('after redraw, focus on', await page.evaluate(() => document.activeElement.tagName))
  expect('after redraw, the tab stop is the selection', await page.evaluate(() => document.querySelector('[role=treeitem][tabindex="0"] > span').textContent), 'Storing')

  // the near miss: tabs whose panels are here
  await page.evaluate(() => { window.refuse = false; window.heard.length = 0; scrollTo(0, 0) })
  await page.getByRole('tab', { name: 'Weight' }).focus()
  await page.keyboard.press('ArrowRight'); await settle()
  expect('tab arrow chooses', [await at(), await page.locator('#p').isVisible(), (await state())[1]], ['Price', true, ['--select']])
  await page.evaluate(() => { window.refuse = true })
  await page.keyboard.press('ArrowLeft'); await settle()
  expect('refused tab: focus, panel kept, heard', [await at(), await page.locator('#p').isVisible(), (await state())[1]], ['Weight', true, ['--select']])
})
