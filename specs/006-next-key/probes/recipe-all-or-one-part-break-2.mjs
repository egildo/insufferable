// Two follow-ups to recipe-all-or-one-part-break.mjs: where the first Tab goes on arrival with #spain, by each way of arriving,
// and whether a loop repairs the panel lines for a panel inside a panel.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const recipe = readFileSync(new URL('../recipes/all-or-one-part.md', import.meta.url), 'utf8').replaceAll('/node_modules/insufferable/dist', '/dist')
const [page1, lines] = [...recipe.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1])
const html = page1.replace('<a href="#spain">', '<a id="go" href="#spain">').replace('blend, then add the sugar.', 'blend, then add the sugar. <button id="in-spain">timer</button>')
const active = (page) => page.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.id)
const wait = (page) => page.waitForTimeout(500)

const loop = lines.replace("'/dist/components/tabs.js' // where your page keeps it", "'/dist/components/tabs.js'")
  .replace(/const panel = target[\s\S]*?target\.scrollIntoView\(\)/, `let shown = false
  for (let p = target?.closest('[role=tabpanel]'); p; p = p.parentElement.closest('[role=tabpanel]'))
    if (p.hidden) { document.querySelector(\`[role=tab][aria-controls="\${CSS.escape(p.id)}"]\`)?.click(); shown = true }
  if (shown) target.scrollIntoView()`)

await probe('arrival, and a repair for nested panels', async ({ page, base, blank, see, expect, engine }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const first = async () => { await wait(page); await page.keyboard.press(tab); return active(page) }
  await blank(html, { css: false })
  await page.goto('about:blank'); await page.goto(`${base}/blank.html#spain`)
  see('address typed, from another page: first Tab', await first())
  await page.reload()
  see('then reload: first Tab', await first())
  await page.goto('about:blank'); await page.goto(`${base}/blank.html`)
  await page.evaluate(() => { location.hash = 'spain' })
  see('address gains #spain on the open page: first Tab', await first())
  const fresh = await page.context().newPage()
  await fresh.goto(`${base}/blank.html#spain`); await wait(fresh); await fresh.keyboard.press(tab)
  see('a new tab: first Tab', await active(fresh))
  // control: no fold at all, the same arrival
  await blank(html.replace(/<\/?details>/g, '').replace(/<\/?summary>/g, ''), { css: false })
  const plain = await page.context().newPage()
  await plain.goto(`${base}/blank.html#spain`); await wait(plain); await plain.keyboard.press(tab)
  see('control, no folds, a new tab: first Tab', await active(plain))
  await plain.reload(); await wait(plain); await plain.keyboard.press(tab)
  see('control, no folds, reloaded: first Tab', await active(plain))

  const tabs = (name, ids) => `<insufferable-tabs aria-label="${name}">${ids.map((id) => `<button aria-controls="${id}">${id}</button>`).join('')}</insufferable-tabs>`
  await blank(`<p><a href="#g">Galicia</a></p>${tabs('Country', ['pt', 'es'])}<div id="pt">P</div><div id="es">${tabs('Region', ['an', 'ga'])}<div id="an">A</div><div id="ga"><p id="g">G</p></div></div>${loop}`, { css: false })
  await page.waitForFunction(() => customElements.get('insufferable-tabs')); await wait(page)
  await page.click('a'); await wait(page)
  expect('with a loop, one follow shows the nested passage', await page.locator('#g').evaluate((e) => e.checkVisibility()), true)
})
