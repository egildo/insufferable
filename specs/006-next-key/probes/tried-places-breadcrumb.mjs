// Scout's trial of elements/places.md, Breadcrumb: the last link gets its own address. Run: node probes/tried-places-breadcrumb.mjs
import { probe } from './browser.mjs'

const path = '/notebook/recipes/quince-paste'
const trail = (last) => `<!doctype html><link rel="stylesheet" href="/dist/insufferable.css"><nav aria-label="Breadcrumb"><ol class="breadcrumb"><li><a href="/notebook">Notebook</a></li><li><a href="/notebook/recipes">Recipes</a></li><li>${last}</li></ol></nav><h2 id="method">Method</h2><div style="block-size:3000px"></div>`
const own = `<a id="here" href="${path}" aria-current="page">Quince paste</a>`

await probe('breadcrumb: pressing the last step', async ({ page, base, expect, see }) => {
  let last = ''
  await page.route('**/notebook**', (route) => route.fulfill({ contentType: 'text/html', body: trail(last) }))
  const press = async (link, at = path) => {
    last = link
    await page.goto('about:blank'); await page.goto(`${base}/notebook`); await page.goto(`${base}${at}`)
    await page.evaluate(() => { window.mark = 1; scrollTo(0, 1500) })
    const before = await page.evaluate(() => history.length)
    await page.$eval('#here', (a) => a.click()); await page.waitForTimeout(500)
    const got = await page.evaluate(() => ({ at: location.pathname + location.search + location.hash + (location.href.endsWith('#') ? '#' : ''), loaded: !window.mark, scroll: Math.round(scrollY) }))
    return { ...got, added: await page.evaluate(() => history.length) - before }
  }
  const hash = await press('<a id="here" href="#" aria-current="page">Quince paste</a>')
  see('as published, href="#"', hash); expect('the case fails as written: a step for Back', hash.added, 1)
  const fixed = await press(own)
  see('own address', fixed); expect('after: loaded again, no step added, same address', [fixed.loaded, fixed.added, fixed.at], [true, 0, path])
  for (const [what, at] of [['with a query', `${path}?scale=2`], ['after an in-page link', `${path}#method`], ['with a trailing slash', `${path}/`]]) see(`own address, reader is on ${what}`, await press(own, at))
  const parent = await press(`<a id="here" href="/notebook/recipes">Recipes</a>`)
  expect('control: a parent link goes there and adds a step', [parent.at, parent.added], ['/notebook/recipes', 1])

  // The other form the document allows, and the separator (the neighbour: the icon font)
  const look = async (tag) => {
    last = tag; await page.goto(`${base}${path}`); await page.evaluate(() => document.fonts.ready)
    return page.$eval('li:last-child > *', (e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return [s.color, s.fontWeight, s.textDecorationLine, Math.round(r.width), Math.round(r.height), getComputedStyle(e.parentElement.previousElementSibling, '::after').content] })
  }
  const a = await look(own), span = await look('<span aria-current="page">Quince paste</span>')
  expect('a span is drawn like the link, separator unchanged', span, a)
})
