import { readFileSync } from 'node:fs'
import { probe } from '../../probes/browser.mjs'
const at = '/specs/006-next-key/notes/recipes/all-or-one-part-built.html'
const html = readFileSync(new URL('all-or-one-part-built.html', import.meta.url), 'utf8')

await probe('all or one part, built by a stranger', async ({ page, base, engine, see, expect }) => {
  const open = () => page.$$eval('details', (d) => d.map((x) => x.open))
  const top = (s) => page.$eval(s, (e) => Math.round(e.getBoundingClientRect().top))
  const settle = () => page.waitForTimeout(400)
  const go = async (hash = '') => { await page.goto('about:blank'); await page.goto(base + at + hash); await page.waitForFunction(() => customElements.get('insufferable-tabs')); await settle() }
  const spain = page.locator('summary', { hasText: 'Spain' })
  const shown = () => page.$$eval('[role=tabpanel]', (p) => p.filter((x) => !x.hidden).map((x) => x.id))

  // folds
  await go()
  const start = await page.evaluate(() => scrollY)
  await page.click('#link'); await settle()
  expect('link opens Spain only', await open(), [false, false, true, false])
  see('Spain title top after link', await top('details:nth-of-type(3) summary'))
  await page.keyboard.press('Tab')
  expect('next Tab starts from the passage', await page.evaluate(() => document.activeElement.id), 'pulp')
  await spain.click(); await page.click('#link'); await settle()
  expect('closed, same link again opens', (await open())[2], true)
  await page.locator('summary', { hasText: 'Portugal' }).click()
  expect('Portugal too', await open(), [true, false, true, false])
  await page.goBack(); await settle()
  expect('Back returns to where she was', await page.evaluate(() => scrollY), start)
  see('Spain open after Back, hash', [(await open())[2], await page.evaluate(() => location.hash)])
  await page.goForward(); await settle()
  await page.reload(); await settle()
  expect('reload: only the named one', await open(), [false, false, true, false])
  await go('#spain')
  expect('arrive with #spain', await open(), [false, false, true, false])
  see('Spain title top on arrival', await top('details:nth-of-type(3) summary'))
  await page.keyboard.press('Tab')
  see('first Tab on arrival lands on', await page.evaluate(() => document.activeElement.id || document.activeElement.tagName))

  // paper
  await go()
  await page.emulateMedia({ media: 'print' })
  const visible = () => page.$$eval('#portugal p, #italy p, #spain p, #answer', (e) => e.map((x) => x.checkVisibility({ contentVisibilityAuto: true }) && x.getBoundingClientRect().height > 0))
  expect('print: three methods, not the answer', await visible(), [true, true, true, false])
  see('print: tab panels shown', await page.$$eval('[role=tabpanel]', (p) => p.map((x) => x.getBoundingClientRect().height > 0)))
  await page.emulateMedia({ media: 'screen' })
  expect('screen unchanged', await visible(), [false, false, false, false])

  // id placement: the version that must fail
  for (const [name, from, to] of [['details', '<details>\n      <summary>Spain</summary>\n      <div id="spain">', '<details id="spain">\n      <summary>Spain</summary>\n      <div>'], ['summary', '<summary>Spain</summary>\n      <div id="spain">', '<summary id="spain">Spain</summary>\n      <div>']]) {
    await page.route('**/variant.html', (r) => r.fulfill({ contentType: 'text/html', body: html.replace(from, to) }))
    await page.goto(base + '/variant.html#spain'); await settle()
    expect(`id on ${name} opens nothing`, (await open())[2], false)
    await page.unroute('**/variant.html')
  }

  // the margin, at 320 px with a title that wraps
  await page.setViewportSize({ width: 320, height: 700 })
  for (const [label, title] of [['the recipe title', 'Spain'], ['a two-line title', 'Spain, the paste with the least water of the three'], ['a long title', 'Spain, the paste with the least water of the three, the shortest time over the fire and the firmest slice on the plate the next morning']]) {
    for (const margin of ['0', '3rem', '8rem']) {
      await page.route('**/variant.html', (r) => r.fulfill({ contentType: 'text/html', body: html.replace('<summary>Spain</summary>', `<summary>${title}</summary>`).replace('8rem', margin) }))
      await page.goto('about:blank'); await page.goto(base + '/variant.html#spain'); await settle()
      see(`${label}, margin ${margin}: title top, height`, await page.$eval('details:nth-of-type(3) summary', (e) => [Math.round(e.getBoundingClientRect().top), Math.round(e.getBoundingClientRect().height)]))
      await page.unroute('**/variant.html')
    }
  }
  await page.setViewportSize({ width: 1000, height: 700 })

  // the panel
  await go()
  see('tabs as guessed: roles, shown, list box holds panels', [await page.getAttribute('insufferable-tabs', 'role'), await shown()])
  await page.click('#link-jar'); await settle()
  expect('link reaches the third panel', await shown(), ['p-jar'])
  see('#jar top', await top('#jar'))
  await page.click('#t-tin'); await page.click('#link-jar'); await settle()
  expect('same link twice', await shown(), ['p-jar'])
  await page.click('#t-tin'); await page.reload(); await settle()
  expect('reload after choosing another tab brings the linked one back', await shown(), ['p-jar'])
  see('#jar top after reload', await top('#jar'))
  await page.click('#t-tin')
  await page.evaluate(() => history.replaceState(history.state, '', location.href)); await settle()
  expect('replaceState keeping #jar brings it back over her tab', await shown(), ['p-jar'])
  await go('#%E0')
  expect('broken address leaves the first', await shown(), ['p-paper'])
  await go('#jar')
  expect('arrive with #jar', await shown(), ['p-jar'])

  // the late script
  await page.route('**/dist/components/tabs.js', async (r) => { await new Promise((d) => setTimeout(d, 1500)); await r.continue() })
  await page.goto('about:blank'); await page.goto(base + at, { waitUntil: 'commit' }); await page.waitForTimeout(600)
  const seen = () => page.$$eval('[role=tabpanel]', (p) => p.filter((x) => x.getBoundingClientRect().height > 0).map((x) => x.id))
  see('before the script, hidden in the markup', await seen())
  await page.waitForLoadState('load')
  await page.unroute('**/dist/components/tabs.js')

  // reload, four ways in
  for (const [way, steps] of [
    ['follow the link, reload', async () => { await go(); await page.click('#link') }],
    ['arrive with #spain, reload', async () => { await go('#spain') }],
    ['arrive, open Portugal, reload', async () => { await go('#spain'); await page.locator('summary', { hasText: 'Portugal' }).click() }],
    ['arrive, close Spain, reload', async () => { await go('#spain'); await spain.click() }],
  ]) {
    await steps(); await settle(); await page.reload(); await page.waitForLoadState('load'); await page.waitForTimeout(1000)
    see(`${way}: open, scrollY`, [await open(), await page.evaluate(() => Math.round(scrollY))])
  }

  // the other guess: no hidden attribute on any panel
  const bare = html.replaceAll(' hidden>', '>')
  await page.route('**/variant.html', (r) => r.fulfill({ contentType: 'text/html', body: bare }))
  const variant = async (hash = '') => { await page.goto('about:blank'); await page.goto(base + '/variant.html' + hash); await settle() }
  await variant()
  see('no hidden in markup, with script: shown', await seen())
  await variant('#jar')
  see('no hidden in markup, arrive with #jar: shown', await seen())
  await page.route('**/dist/components/tabs.js', (r) => r.abort())
  await variant('#jar')
  see('no hidden in markup, script never comes: shown, #jar top', [await seen(), await top('#jar')])
  await page.unroute('**/dist/components/tabs.js')
  await page.unroute('**/variant.html')
}, { viewport: { width: 1000, height: 700 } })

// The recipe's own block, untouched and padded to scroll: does a reload open the part named in the address?
const recipe = readFileSync(new URL('../../recipes/all-or-one-part.md', import.meta.url), 'utf8').match(/```html\n(<!doctype[\s\S]*?)```/)[1]
await probe('the recipe block, reload', async ({ page, base, blank, see }) => {
  for (const [label, extra] of [['as printed', ''], ['with a screen of text after it', '<p style="min-height:100vh">more</p>']]) {
    await page.route('**/plain.html', (r) => r.fulfill({ contentType: 'text/html', body: recipe.replace('</main>', extra + '</main>') }))
    await page.goto('about:blank'); await page.goto(`${base}/plain.html#spain`); await page.waitForTimeout(500)
    const state = () => page.evaluate(() => [document.querySelectorAll('details')[2].open, Math.round(scrollY)])
    see(`${label}: arrive, [Spain open, scrollY]`, await state())
    await page.reload(); await page.waitForTimeout(1000)
    see(`${label}: reload`, await state())
    await page.unroute('**/plain.html')
  }
}, { viewport: { width: 1000, height: 700 } })
