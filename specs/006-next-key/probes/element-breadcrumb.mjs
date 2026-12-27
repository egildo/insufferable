// The breadcrumb's plan: the present step in three forms, the link's planned rule, two landmarks, copying, and href="#".
import { probe } from './browser.mjs'

const trail = (last, label = 'Breadcrumb') => `<nav aria-label="${label}"><ol class="breadcrumb">
  <li><a href="/notebook">Notebook</a></li>
  <li><a href="/notebook/recipes">Recipes</a></li>
  <li>${last}</li>
</ol></nav>`
const forms = {
  'link page': '<a href="/q" aria-current="page">Quince paste</a>',
  'span page': '<span aria-current="page">Quince paste</span>',
  'span true': '<span aria-current="true">Quince paste</span>',
  'span plain': '<span>Quince paste</span>',
  'link true': '<a href="/q" aria-current="true">Quince paste</a>',
  'link plain': '<a href="/q">Quince paste</a>',
}
const style = (page, selector) => page.$eval(selector, (e) => { const s = getComputedStyle(e); return { color: s.color, weight: s.fontWeight, line: s.textDecorationLine, thickness: s.textDecorationThickness, bg: s.backgroundColor, outline: `${s.outlineStyle} ${s.outlineColor}` } })
const last = '.breadcrumb li:last-child > *'

await probe('breadcrumb: the present step', async ({ page, blank, see, expect }) => {
  const got = {}
  for (const [name, html] of Object.entries(forms)) {
    await blank(trail(html))
    got[name] = await style(page, last)
    see(name, got[name])
  }
  see('neighbour link', await style(page, '.breadcrumb li:first-child a'))
  expect('page weight, link and span', [got['link page'].weight, got['span page'].weight], ['500', '500'])
  expect('span true looks like plain text', got['span true'], got['span plain'])
  expect('link true looks like a plain link', got['link true'], got['link plain'])
})

await probe("breadcrumb: the link's planned rule", async ({ page, base, blank, see, expect }) => {
  const css = await (await page.request.get(`${base}/dist/insufferable.css`)).text()
  const link = /\n  a:any-link \{[\s\S]*?\n  \}\n/
  if (!link.test(css)) throw new Error('the link block has changed')
  const body = '{ color: var(--ins-color-text-1); font-weight: var(--ins-font-weight-medium); text-decoration-line: none }'
  const rules = {
    kit: '',
    where: `  a:any-link:where([aria-current]) ${body}\n`,
    bare: `  a:any-link[aria-current] ${body}\n`,
    'control, a rule that must show': '  a:any-link[aria-current][aria-current][aria-current] { color: red }\n',
  }
  const got = {}
  for (const [name, rule] of Object.entries(rules)) {
    await page.unroute('**/dist/insufferable.css')
    await page.route('**/dist/insufferable.css', (r) => r.fulfill({ contentType: 'text/css', body: css.replace(link, (m) => m + rule) }))
    got[name] = {}
    for (const [host, html] of [
      ['trail page', trail(forms['link page'])],
      ['trail true', trail(forms['link true'])],
      ['pagination', '<nav aria-label="Pages"><ul class="pagination"><li><a href="?page=1" aria-current="page">1</a></li></ul></nav>'],
    ]) {
      await blank(html)
      const selector = host === 'pagination' ? '.pagination a' : last
      await page.mouse.move(900, 500); const rest = await style(page, selector)
      await page.hover(selector); const hover = await style(page, selector)
      await page.mouse.move(900, 500); await page.keyboard.press('Shift'); await page.focus(selector); const focus = await style(page, selector)
      got[name][host] = { rest, hover, focus }
    }
  }
  const same = (rule, host) => JSON.stringify(got[rule][host]) === JSON.stringify(got.kit[host])
  expect('where: trail page unchanged', same('where', 'trail page'), true)
  expect('bare: trail page unchanged', same('bare', 'trail page'), true)
  expect('control: trail page changes', same('control, a rule that must show', 'trail page'), false)
  expect('where: pagination unchanged', same('where', 'pagination'), true)
  expect('bare: pagination changes', same('bare', 'pagination'), false)
  expect('where: a link marked true changes', same('where', 'trail true'), false)
  see('link true, kit', got.kit['trail true'].rest)
  see('link true, where', got.where['trail true'].rest)
})

await probe('breadcrumb: two landmarks', async ({ page, blank, see, expect }) => {
  for (const [menu, label] of [['distinct', 'Notebook'], ['equal', 'Breadcrumb']]) {
    await blank(`<nav aria-label="${label}"><ul><li><a href="/a">Pantry</a></li></ul></nav>${trail(forms['link page'])}`)
    const c = await page.context().newCDPSession(page)
    const { nodes } = await c.send('Accessibility.getFullAXTree'); await c.detach()
    const names = nodes.filter((n) => n.role?.value === 'navigation' && !n.ignored).map((n) => n.name?.value)
    expect(`${menu}: navigation names`, names, [label, 'Breadcrumb'])
  }
}, { engines: ['chromium'] })

await probe('breadcrumb: without the sheet, and copied', async ({ page, blank, see, expect, ax }) => {
  const read = () => page.evaluate(() => { const s = getSelection(); s.selectAllChildren(document.querySelector('ol')); return s.toString() })
  const steps = ['Notebook', 'Recipes', 'Quince paste']
  const merged = (text) => /NotebookRecipes|RecipesQuince/.test(text)
  for (const css of [false, true]) {
    for (const built of ['parsed', 'script']) {
      await blank(trail(forms['span page']), { css })
      // as an app builds it: no white space between the items
      if (built === 'script') await page.evaluate(() => { const ol = document.querySelector('ol'); ol.replaceChildren(...ol.querySelectorAll(':scope > li')); for (const li of ol.children) li.replaceChildren(li.firstElementChild) })
      const name = `${css ? 'with' : 'without'} sheet, ${built}`
      const text = await read()
      see(`${name}: selection`, JSON.stringify(text))
      see(`${name}: innerText`, JSON.stringify(await page.$eval('ol', (e) => e.innerText)))
      expect(`${name}: steps merge`, merged(text), false)
      expect(`${name}: all steps there`, steps.every((s) => text.includes(s)), true)
    }
    if (!css) see('without sheet, tree', await ax('nav'))
  }
  await blank(`<style>li { display: inline }</style><ol><li>Notebook</li><li>Recipes</li></ol>`, { css: false })
  expect('control: inline items with no space do merge', merged(await read()), true)
})

await probe('breadcrumb: href="#" against the own address', async ({ page, base, blank, see, expect }) => {
  const got = {}
  for (const href of ['#', '/blank.html?q=quince']) {
    await blank(`<div style="block-size: 1500px"></div>${trail(`<a href="${href}" aria-current="page">Quince paste</a>`)}<div style="block-size: 1500px"></div>`)
    await page.goto(`${base}/dev/breadcrumb.html`)
    await page.goto(`${base}/blank.html?q=quince`)
    await page.evaluate(() => { scrollTo(0, 1400); window.kept = true })
    await page.waitForTimeout(300)
    const read = async () => { const u = new URL(page.url()); return { address: u.pathname + u.search + (page.url().includes('#') ? '#' + u.hash.slice(1) : ''), y: Math.round(await page.evaluate(() => scrollY)), length: await page.evaluate(() => history.length), sameDocument: await page.evaluate(() => window.kept === true) } }
    const before = await read()
    await page.click(last); await page.waitForTimeout(800)
    const after = await read()
    await page.goBack(); await page.waitForTimeout(800)
    const back = await read()
    got[href] = { before, after, back }
    see(`href="${href}"`, got[href])
  }
  const [hash, own] = [got['#'], got['/blank.html?q=quince']]
  expect('#: address gains #', hash.after.address, '/blank.html?q=quince#')
  expect('#: jumps to the top, same document', [hash.after.y, hash.after.sameDocument], [0, true])
  expect('#: adds a history entry', hash.after.length - hash.before.length, 1)
  expect('#: Back stays on the page', hash.back.address, '/blank.html?q=quince')
  expect('own: address kept, page loaded anew', [own.after.address, own.after.sameDocument], ['/blank.html?q=quince', false])
  expect('own: adds no history entry', own.after.length - own.before.length, 0)
  expect('own: Back leaves the page', own.back.address, '/dev/breadcrumb.html')
})
