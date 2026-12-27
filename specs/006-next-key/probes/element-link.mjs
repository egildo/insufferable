// Should the link draw aria-current? Three candidate rules, their neighbours, and a link dressed as a button.
// The candidate <style> comes AFTER the kit's sheet, so inside ins.components it wins every tie of weight.
// SHOTS=<folder> saves the screenshots.
import { probe } from './browser.mjs'

const SHOTS = process.env.SHOTS
const match = 'a:any-link:where([aria-current]:not([aria-current=false], [aria-current=""]))'
const layer = (css) => `@layer ins.components { ${css} }`
const text = 'color: var(--ins-color-text-1); font-weight: var(--ins-font-weight-medium)'
const rules = {
  shipped: '',
  a: layer(`${match} { ${text}; text-decoration-line: none }`),
  b: layer(`${match} { ${text} }`),
  c: layer(`${match} { font-weight: var(--ins-font-weight-medium) }`),
}
// Control: a candidate that carries weight, which must change the pagination.
const heavy = layer(`a:any-link[aria-current=page] { ${text}; text-decoration-line: none }`)

const values = ['page', 'step', 'location', 'date', 'time', 'true', 'banana', 'false', '', null]
const attr = (v) => v === null ? '' : ` aria-current="${v}"`
const menu = (name, at) => `<nav aria-label="${name}" style="display:flex;gap:1rem">${['Notebook', 'Pantry', 'Recipes', 'Seasons'].map((t, i) => `<a href="#${t}"${i === at ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`
const html = `<style id="c"></style><main style="padding:1rem">
<nav aria-label="Site"><a id="cur" href="#x" aria-current="page">Pantry</a> <a id="plain" href="#y">Recipes</a></nav>
<div id="vals">${values.map((v) => `<a href="#v"${attr(v)}>v</a>`).join(' ')}</div>
<p id="prose">A quince is the fruit of <a id="intext" href="#q" aria-current="location">Cydonia oblonga</a>, a small tree with <a href="#r">hard fruit</a>.</p>
${menu('First', 0)}${menu('Third', 2)}
<ul class="pagination"><li><a id="pg" href="#1" aria-current="page">1</a></li><li><button id="pgb" aria-current="page">2</button></li><li><a href="#3">3</a></li></ul>
<ol class="breadcrumb"><li><a href="#n">Notebook</a></li><li><a id="bc" href="#p" aria-current="page">Pantry</a></li></ol>
<ol class="breadcrumb"><li><a href="#n">Notebook</a></li><li><span id="bcs" aria-current="page">Pantry</span></li></ol>
<table role="grid" class="calendar"><tbody><tr><td><button id="today" aria-current="date">27</button></td></tr></tbody></table></main>`

const read = (page, selector) => page.$eval(selector, (e) => { const s = getComputedStyle(e); return { color: s.color, bg: s.backgroundColor, weight: s.fontWeight, line: s.textDecorationLine, thick: s.textDecorationThickness, outline: `${s.outlineStyle} ${s.outlineColor} ${s.outlineWidth}` } })
const set = (page, css) => page.$eval('#c', (s, css) => { s.textContent = css }, css)
async function states(page, engine, selector) {
  await page.mouse.move(1, 690); await page.evaluate(() => document.activeElement?.blur())
  const rest = await read(page, selector)
  await page.hover(selector); const hover = await read(page, selector); await page.mouse.move(1, 690)
  await page.keyboard.press('Shift'); await page.focus(selector)
  if (selector !== '#bcs' && !await page.$eval(selector, (e) => e.matches(':focus-visible'))) console.log(`  STOPPED no focus-visible on ${selector}`)
  const focus = await read(page, selector); await page.evaluate(() => document.activeElement.blur())
  return { rest, hover, focus }
}
const short = (s) => `${s.color} w${s.weight} ${s.line} ${s.thick} | ${s.outline}`

await probe('link: aria-current candidates', async ({ page, engine, blank, see, expect }) => {
  await blank(html)
  await page.evaluate(() => document.fonts.ready)
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme })
    const got = {}
    for (const [name, css] of Object.entries(rules)) {
      await set(page, css)
      got[name] = { cur: await states(page, engine, '#cur'), plain: await states(page, engine, '#plain') }
      for (const id of ['pg', 'pgb', 'bc', 'bcs', 'today']) got[name][id] = await states(page, engine, `#${id}`)
      for (const s of ['rest', 'hover', 'focus']) see(`${scheme} ${name} current ${s}`, short(got[name].cur[s]))
      if (name === 'shipped') { see(`${scheme} shipped plain rest`, short(got[name].plain.rest)); expect(`${scheme} shipped: current equals plain`, got.shipped.cur, got.shipped.plain); continue }
      expect(`${scheme} ${name}: plain link unchanged`, got[name].plain, got.shipped.plain)
      expect(`${scheme} ${name}: neighbours unchanged`, ['pg', 'pgb', 'bc', 'bcs', 'today'].filter((id) => JSON.stringify(got[name][id]) !== JSON.stringify(got.shipped[id])), [])
      // A thickness without a line draws nothing, so it is left out of what can be seen.
      const drawn = (s) => JSON.stringify({ ...s, thick: s.line === 'none' ? '' : s.thick })
      expect(`${scheme} ${name}: hover can be seen on the current link`, drawn(got[name].cur.hover) !== drawn(got[name].cur.rest), name !== 'a')
    }
    await set(page, heavy)
    expect(`${scheme} control, weighted rule: pagination link unchanged`, JSON.stringify(await states(page, engine, '#pg')) === JSON.stringify(got.shipped.pg), false)
  }
  await page.emulateMedia({ colorScheme: 'light' })

  await set(page, rules.a)
  const marked = await page.$$eval('#vals a', (all) => all.map((a) => getComputedStyle(a).fontWeight !== '400'))
  expect('values marked by the rule', values.filter((v, i) => marked[i]), ['page', 'step', 'location', 'date', 'time', 'true', 'banana'])

  const para = await read(page, '#prose'); const intext = await read(page, '#intext')
  see('rule a in prose: link vs its paragraph', { color: [intext.color, para.color], weight: [intext.weight, para.weight], line: [intext.line, para.line] })

  const xs = (n) => page.$$eval(`nav[aria-label=${n}] a`, (all) => all.map((a) => +a.getBoundingClientRect().x.toFixed(2)))
  for (const [name, css] of Object.entries(rules)) { await set(page, css); see(`x of the menu links, ${name}: current first / current third`, [await xs('First'), await xs('Third')]) }

  for (const [name, css] of Object.entries(rules).slice(1)) {
    await set(page, `${css} nav a { color: rgb(1, 2, 3) }`)
    expect(`${name}: an unlayered page rule wins`, (await read(page, '#cur')).color, 'rgb(1, 2, 3)')
    await set(page, `${css} @layer ins.components { nav a { color: rgb(1, 2, 3) } }`)
    see(`${name}: control, the same page rule inside the layer`, (await read(page, '#cur')).color)
  }

  await page.emulateMedia({ forcedColors: 'active' })
  if (await page.evaluate(() => matchMedia('(forced-colors: active)').matches)) for (const [name, css] of Object.entries(rules)) {
    await set(page, css)
    const [c, p] = [await read(page, '#cur'), await read(page, '#plain')]
    see(`forced ${name}: what differs`, Object.fromEntries(Object.keys(c).filter((k) => c[k] !== p[k]).map((k) => [k, [c[k], p[k]]])))
    if (SHOTS && engine !== 'webkit') {
      await page.locator('nav[aria-label=Site]').screenshot({ path: `${SHOTS}/${engine}-forced-${name}.png` })
      await page.locator('nav[aria-label=Third]').screenshot({ path: `${SHOTS}/${engine}-forced-menu-${name}.png` })
    }
  }
  if (SHOTS) {
    for (const scheme of ['light', 'dark']) { await page.emulateMedia({ colorScheme: scheme, forcedColors: 'none' }); for (const [name, css] of Object.entries(rules)) { await set(page, css); await page.screenshot({ path: `${SHOTS}/${engine}-${scheme}-${name}.png`, clip: { x: 0, y: 0, width: 600, height: 170 } }) } }
  }
}, { viewport: { width: 800, height: 700 } })

const dressed = `<style>a.dressed { display:inline-block; padding:.5em 1em; border:1px solid; border-radius:4px; text-decoration:none; color:inherit }</style>
<a class="dressed" id="link" href="?went=link">Open</a> <a class="dressed" id="role" role="button" href="?went=role">Open</a> <button id="button">Open</button><div style="height:3000px"></div>`

await probe('link dressed as a button', async ({ page, blank, engine, see, expect, ax }) => {
  for (const id of ['link', 'role', 'button']) {
    for (const [how, act] of [
      ['Meta click', () => page.click(`#${id}`, { modifiers: ['Meta'] })],
      ['Control click', () => page.click(`#${id}`, { modifiers: ['Control'] })],
      ['Enter', () => page.press(`#${id}`, 'Enter')],
      ['Space', () => page.press(`#${id}`, 'Space')],
    ]) {
      await blank(dressed)
      await page.evaluate(() => { window.clicks = 0; addEventListener('click', () => window.clicks++) })
      const opened = []; const on = (p) => opened.push(p); page.context().on('page', on)
      const before = page.url(); await act(); await page.waitForTimeout(600); page.context().off('page', on)
      const moved = page.url() !== before
      see(`${id}, ${how}`, { navigatedHere: moved, newPage: opened.length, clickEvents: moved ? '-' : await page.evaluate(() => window.clicks), scrolled: moved ? '-' : await page.evaluate(() => scrollY > 0) })
      if (how === 'Space') expect(`${id}: Space activates`, !moved && await page.evaluate(() => window.clicks) > 0, id === 'button')
      for (const p of opened) await p.close()
    }
  }
  await blank(dressed)
  for (const id of ['link', 'role', 'button']) see(`${id}: ariaSnapshot`, await ax(`#${id}`))
  if (engine === 'chromium') {
    const c = await page.context().newCDPSession(page)
    const { nodes } = await c.send('Accessibility.getFullAXTree')
    see('CDP tree', nodes.filter((n) => n.name?.value === 'Open' && ['link', 'button'].includes(n.role.value)).map((n) => [n.role.value, n.properties?.filter((p) => p.name === 'url').map((p) => p.value.value.replace(/.*\?/, '?'))]))
  }
}, { viewport: { width: 800, height: 700 } })
