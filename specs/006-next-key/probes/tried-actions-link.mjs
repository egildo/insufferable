// Link, as elements/actions.md writes it: the failing case, the change, the controls, and the breadcrumb and pagination.
import { probe } from './browser.mjs'
import { build, serve, SHIPPED, differ } from './tried-actions-lib.mjs'

const { css: BUILT } = build()
const HTML = `<style>body{padding:20px}</style>
<nav aria-label="Site" id="nav"><a href="/pantry">Pantry</a> <a id="here" href="/harvest" aria-current="page">Harvest</a> <a id="step" href="/s" aria-current="step">Step</a> <a id="true" href="/t" aria-current="true">True</a> <a id="false" href="/f" aria-current="false">False</a> <a id="empty" href="/e" aria-current="">Empty</a> <a id="other" href="/o">Other</a></nav>
<p>Prose <a href="#x">link</a>, <a id="prose" href="/p" aria-current="page">here</a>.</p>
<nav aria-label="Breadcrumb"><ol class="breadcrumb"><li><a href="/a">Pantry</a></li><li><a href="/b" aria-current="page">Harvest</a></li></ol></nav>
<nav aria-label="Pagination"><ul class="pagination"><li><a href="#1">1</a></li><li><a href="#2" aria-current="page">2</a></li><li><a>3</a></li></ul></nav>`
const PROPS = ['color', 'fontWeight', 'textDecorationLine', 'textDecorationThickness', 'backgroundColor', 'borderColor', 'outlineColor', 'fontSize']
const read = (page, selector) => page.$$eval(selector, (all, props) => all.map((e) => props.map((p) => getComputedStyle(e)[p]).join(' | ')), PROPS)

await probe('link', async ({ page, blank, engine, see, expect }) => {
  const seen = {}
  for (const [name, sheet] of [['shipped', SHIPPED], ['built', BUILT]]) {
    await serve(page, sheet); await blank(HTML)
    expect(`${name}: served sheet has the new rule`, await page.evaluate(async () => /aria-current\]:not/.test(await (await fetch('/dist/insufferable.css')).text())), name === 'built')
    const [here] = await read(page, '#here'), [other] = await read(page, '#other')
    see(`${name} current`, here); see(`${name} other`, other)
    expect(`${name}: current differs from its neighbour`, here !== other, name === 'built')
    for (const id of ['step', 'true', 'false', 'empty', 'prose']) expect(`${name}: #${id} drawn as current`, (await read(page, `#${id}`))[0] !== other, name === 'built' && !['false', 'empty'].includes(id))
    const around = { rest: await read(page, 'ol.breadcrumb a, ul.pagination a') }
    for (const [i, a] of (await page.locator('ol.breadcrumb a, ul.pagination a').all()).entries()) { await a.hover(); around[`hover${i}`] = await read(page, 'ol.breadcrumb a, ul.pagination a'); await page.mouse.move(0, 0) }
    around.shot = await page.locator('nav[aria-label=Breadcrumb], nav[aria-label=Pagination]').first().screenshot()
    around.shot2 = await page.locator('nav[aria-label=Pagination]').screenshot()
    await page.locator('#here').hover(); see(`${name} current, under pointer`, (await read(page, '#here'))[0]); await page.mouse.move(0, 0)
    await page.locator('#here').focus(); see(`${name} current, focused`, (await read(page, '#here'))[0])
    see(`${name} width of the current word`, await page.$eval('#here', (e) => e.getBoundingClientRect().width))
    if (engine !== 'webkit') {
      await page.emulateMedia({ forcedColors: 'active' }); await blank(HTML)
      const [h] = await read(page, '#here'), [o] = await read(page, '#other')
      see(`${name} forced: current / other`, [h, o]); expect(`${name}: forced colours tell them apart`, h !== o, name === 'built')
      await page.emulateMedia({ forcedColors: 'none' })
    }
    seen[name] = around
  }
  for (const key of Object.keys(seen.shipped).filter((k) => !k.startsWith('shot'))) expect(`breadcrumb and pagination unchanged, ${key}`, seen.built[key], seen.shipped[key])
  for (const key of ['shot', 'shot2']) expect(`breadcrumb and pagination pixels, ${key}`, await differ(page, seen.shipped[key], seen.built[key]), 0)
  // The control: the same rule with weight does change the pagination.
  await serve(page, BUILT.replace(/:where\((\[aria-current\]:not\([^)]*\))\)/, '$1')); await blank(HTML)
  expect('control: with weight the pagination changes', JSON.stringify(await read(page, 'ul.pagination a')) !== JSON.stringify(seen.shipped.rest.slice(2)), true)
})
