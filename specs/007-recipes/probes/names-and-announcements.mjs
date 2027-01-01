// The page's blocks as printed, with nothing of the kit on the page. Names and roles are Playwright's reading of the page (ax), which is the
// same code in every engine and not the browser's own tree. Descriptions are read from Chromium's own tree. Nothing here hears anything.
import { printed, probe } from './lib.mjs'
const { under } = printed('names-and-announcements')
const [removes, twice] = under('Name it once')
const [hint] = under('A hint describes, it does not name')
const [progress] = under('A drawing is not an announcement')
const [status] = under('The place for news is there first')
const [alert] = under('When to interrupt')
const [list] = under('A list without bullets')
const [colour] = under('Never colour alone')

await probe('names and announcements', async ({ page, blank, expect, ax, engine }) => {
  const load = (html) => blank(html, { css: false })
  const tree = async (html) => { await load(html); return ax('body') }
  const buttons = (snapshot) => [...snapshot.matchAll(/- button "([^"]*)"/g)].map((m) => m[1])

  expect('each × is named', buttons(await tree(removes)), ['Remove windfall', 'Remove ripe'])
  expect('without aria-label, all alike', buttons(await tree(removes.replace(/ aria-label="[^"]*"/g, ''))), ['×', '×'])
  expect('named twice', buttons(await tree(twice)), ['Search Search'])
  expect('with the drawing hidden, once', buttons(await tree(twice.replace('role="img" aria-label="Search"', 'aria-hidden="true"'))), ['Search'])

  if (engine === 'chromium') {
    const named = async (html, role) => {
      await load(html)
      const session = await page.context().newCDPSession(page)
      const { nodes } = await session.send('Accessibility.getFullAXTree')
      return nodes.filter((node) => node.role?.value === role).map((node) => node.name.value.trim())
    }
    expect('Chromium: each ×', await named(removes, 'button'), ['Remove windfall', 'Remove ripe'])
    expect('Chromium: named twice', await named(twice, 'button'), ['Search Search'])
    expect('Chromium: the bar, wrapped and beside', [await named(progress, 'progressbar'), await named('<p>Printing <progress></progress></p>', 'progressbar')], [['Printing'], ['']])
  }

  // [name, description] of each field, from Chromium's own tree
  const fields = async (html) => {
    await load(html)
    const session = await page.context().newCDPSession(page)
    const { nodes } = await session.send('Accessibility.getFullAXTree')
    return nodes.filter((node) => node.role?.value === 'textbox').map((node) => [node.name.value, node.description?.value ?? ''])
  }
  const inside = hint.replace('<label for="kg">Fruit, kg</label>', '<label for="kg">Fruit, kg <small>From 0.1 to 20.</small></label>').replace(/<small id="kg-hint">.*\n/, '')
  expect('beside: the name is the label', (await tree(hint)).match(/textbox "([^"]*)"/)[1], 'Fruit, kg')
  expect('inside: the hint joins the name', (await tree(inside)).match(/textbox "([^"]*)"/)[1], 'Fruit, kg From 0.1 to 20.')
  if (engine === 'chromium') {
    expect('the hint is the description', await fields(hint), [['Fruit, kg', 'From 0.1 to 20.']])
    expect('into a closed details: empty', await fields('<input aria-label="a" aria-describedby="in"><details><summary>More</summary><p id="in">Words inside</p></details>'), [['a', '']])
  }

  const dot = '<p>Printer <span style="display: inline-block; width: 1em; height: 1em; background: green"></span></p><p>Jars <data>2</data></p>'
  const before = await tree(dot)
  await page.evaluate(() => { document.querySelector('span').style.background = 'red' })
  expect('a dot turned red: the tree is the same', await ax('body') === before, true)
  expect('and neither it nor the number is in a live region', await page.locator('[aria-live], [role=status], [role=alert], output').count(), 0)
  expect('the bar is named by its label', (await tree(progress)).includes('progressbar "Printing"'), true)
  expect('words beside it do not name it', /progressbar "/.test(await tree('<p>Printing <progress></progress></p>')), false)

  expect('the status is there, empty', (await tree(status)).split('\n').includes('- status'), true)
  await page.click('#save')
  expect('then holds the sentence', (await ax('body')).includes('- status: "Saved: Quince, 2 kg."'), true)
  expect('a hidden region is not in the tree', (await tree(status.replace('role="status"', 'role="status" hidden'))).includes('status'), false)

  await load(alert)
  const alerts = () => page.locator('[role=alert]').count()
  expect('no alert as it loads', await alerts(), 0)
  await page.click('#save')
  expect('one, with its words', (await ax('body')).includes('- alert: "Not saved: the notebook is full."'), true)
  await page.evaluate(() => { window.old = document.querySelector('[role=alert]') })
  await page.click('#save')
  expect('the next refusal: still one, and a new one', [await alerts(), await page.evaluate(() => window.old.isConnected)], [1, false])

  expect('the list keeps its role and its items', await tree(list), '- list:\n  - listitem: for jelly\n  - listitem: windfall')
  expect('and has no bullets', await page.locator('ul').evaluate((e) => getComputedStyle(e).listStyleType), 'none')

  if (engine !== 'webkit') {
    await page.emulateMedia({ forcedColors: 'active' })
    await load(`${colour}<p>Saved.</p>`)
    expect('forced colours: both the same', await page.evaluate(() => { const [a, b] = [...document.querySelectorAll('p')].map((p) => getComputedStyle(p).color); return a === b }), true)
    await page.emulateMedia({ forcedColors: 'none' })
  }
  await load(`${colour}<p>Saved.</p>`)
  expect('without them, red and not', await page.evaluate(() => [...document.querySelectorAll('p')].map((p) => getComputedStyle(p).color)), ['rgb(187, 0, 0)', 'rgb(0, 0, 0)'])
})
