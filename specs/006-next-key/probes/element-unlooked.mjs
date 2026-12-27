// Four matters the map left unexamined: landmarks, the counts of a part of a table, words for a bare number, and roles that hide their children.
// `ax()` is Playwright's own computation in all three engines; anything read through CDP is Chromium's tree, and Chromium only.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const LANDMARKS = ['banner', 'navigation', 'main', 'complementary', 'contentinfo', 'region', 'search', 'form']
const init = readFileSync(new URL('../../../scripts/init.mjs', import.meta.url), 'utf8').match(/const PAGE = `([\s\S]*?)`;/)[1]

/** Chromium's tree, flat, with the role and name of every ancestor. */
async function tree(page) {
  const cdp = await page.context().newCDPSession(page)
  const { nodes } = await cdp.send('Accessibility.getFullAXTree')
  const by = new Map(nodes.map((n) => [n.nodeId, n]))
  return nodes.map((n) => {
    const up = []
    for (let p = by.get(n.parentId); p; p = by.get(p.parentId)) up.push(p.role?.value)
    return { role: n.role?.value, name: n.name?.value ?? '', value: n.value?.value, ignored: n.ignored, up, props: Object.fromEntries((n.properties ?? []).map((p) => [p.name, p.value.value])) }
  }).filter((n) => !n.ignored)
}
const landmarks = async (page) => (await tree(page)).filter((n) => LANDMARKS.includes(n.role)).map((n) => `${n.role} "${n.name}"`)
const outside = async (page) => (await tree(page)).filter((n) => n.role === 'StaticText' && n.name.trim() && !n.up.some((r) => LANDMARKS.includes(r))).map((n) => n.name.trim())
const twins = (list) => [...new Set(list.filter((l, i) => list.indexOf(l) !== i || (l.endsWith('""') && list.filter((m) => m.split(' ')[0] === l.split(' ')[0]).length > 1)))]
const snapshotLandmarks = async (ax) => (await ax('body')).split('\n').map((l) => l.trim()).filter((l) => /^- (banner|navigation|main|complementary|contentinfo|region|search|form)\b/.test(l)).map((l) => l.replace(/^- |:$/g, ''))

await probe('1 landmarks', async ({ page, base, engine, blank, see, expect, ax }) => {
  for (const url of ['dev/demo.html', 'dev/shell.html', 'dev/studio.html', 'examples/app/index.html', 'init']) {
    if (url === 'init') await blank(init, { css: false }); else await page.goto(`${base}/${url}`)
    await page.waitForTimeout(300)
    see(`${url} (Playwright)`, await snapshotLandmarks(ax))
    if (engine !== 'chromium') continue
    const found = await landmarks(page)
    see(`${url} (Chromium)`, found)
    see(`${url} mains, twins`, [found.filter((l) => l.startsWith('main')).length, twins(found)])
    const out = await outside(page)
    see(`${url} text outside any landmark`, [out.length, out.slice(0, 8)])
  }
  await page.goto(`${base}/dev/shell.html`)
  see('shell: aria-labelledby pointing at nothing', await page.$$eval('[aria-labelledby]', (all) => all.flatMap((e) => e.getAttribute('aria-labelledby').split(' ').filter((id) => !e.getRootNode().getElementById(id)).map((id) => `${e.localName}#${e.id || e.getAttribute('aria-controls')} -> ${id}`))))
  await blank('<div role="dialog" aria-label="d"><header>in role=dialog</header></div><dialog open aria-label="D"><header>in dialog</header><footer>f</footer></dialog><section aria-label="S"><header>in section</header></section><article><header>in article</header></article><div class="card"><header>in div card</header></div>')
  see('headers and footers (Playwright)', await ax('body'))
  if (engine === 'chromium') see('headers and footers (Chromium)', (await tree(page)).filter((n) => /banner|contentinfo|header|footer/i.test(n.role)).map((n) => n.role))
  // control: two nameless navs
  await blank('<nav><a href="#a">a</a></nav><nav><a href="#b">b</a></nav><main>m</main>')
  if (engine === 'chromium') expect('control caught: two nameless navs', twins(await landmarks(page)), ['navigation ""'])
})

/** Rows whose aria-rowindex is not greater than the one before, which the specification forbids. */
const disorder = (page) => page.$$eval('tr[aria-rowindex]', (rows) => rows.map((r) => +r.getAttribute('aria-rowindex')).filter((v, i, all) => i && v <= all[i - 1]).length)
const table = (attrs, grid = '', count = 1001, idx = [1, 27, 28, 29]) => `<insufferable-table ${grid}><table ${attrs ? `aria-rowcount="${count}"` : ''}><caption>Fruit, rows 26 to 28 of 1000</caption>
<thead><tr ${attrs ? `aria-rowindex="${idx[0]}"` : ''}><th aria-sort="none"><button type="button">Name</button></th></tr></thead><tbody>
${['Cherry', 'Apple', 'Banana'].map((n, i) => `<tr ${attrs ? `aria-rowindex="${idx[i + 1]}"` : ''}><td>${n}</td></tr>`).join('')}<tr hidden><td>Hidden</td></tr></tbody></table></insufferable-table><script type="module" src="/dist/components/table.js"></script>`

await probe('2 a part of a table', async ({ page, engine, blank, see, expect, ax }) => {
  for (const grid of ['', 'grid']) for (const attrs of [false, true]) {
    await blank(table(attrs, grid))
    await page.waitForFunction(() => customElements.get('insufferable-table'))
    const label = `${grid || 'plain'}, ${attrs ? 'with' : 'without'} attributes`
    see(`${label} (Playwright)`, (await ax('table')).replace(/\n\s*/g, ' '))
    if (engine === 'chromium') {
      const t = await tree(page)
      see(`${label} table node (Chromium)`, t.filter((n) => /^(table|grid)$/.test(n.role)).map((n) => ({ name: n.name, ...n.props })))
      see(`${label} rows in tree (Chromium)`, t.filter((n) => n.role === 'row').map((n) => ({ name: n.name, ...n.props })))
    }
    if (!attrs) continue
    expect(`${label}: order right before the sort`, await disorder(page), 0)
    await page.click('th button')
    see(`${label}: indices after sorting`, await page.$$eval('tbody tr[aria-rowindex]', (r) => r.map((x) => `${x.textContent}=${x.getAttribute('aria-rowindex')}`)))
    expect(`${label}: the sort leaves aria-rowindex out of order`, await disorder(page) > 0, true)
  }
  // control: a wrong index written by hand must be caught with no sort at all
  await blank(table(true, '', 1001, [1, 29, 27, 28]))
  expect('control caught: a wrong aria-rowindex', await disorder(page) > 0, true)
  // an app that cancels --sort keeps its own numbers
  await blank(table(true))
  await page.waitForFunction(() => customElements.get('insufferable-table'))
  await page.evaluate(() => document.addEventListener('command', (e) => e.preventDefault(), true))
  await page.click('th button')
  expect('app cancels --sort: order kept', await disorder(page), 0)
})

const split = `<style>#p{min-inline-size:200px;max-inline-size:600px;inline-size:300px}body{display:flex}</style><aside class="pane" id="p" aria-labelledby="h"><h2 id="h">Structure</h2></aside><insufferable-splitter aria-controls="p"></insufferable-splitter><main style="flex:1">m</main><script type="module" src="/dist/components/splitter.js"></script>`
const truth = (page) => page.evaluate(() => { const s = document.querySelector('insufferable-splitter'); return { said: s.getAttribute('aria-valuetext'), pane: `${Math.round(document.querySelector('#p').getBoundingClientRect().width)} pixels`, now: s.getAttribute('aria-valuenow') } })
const stale = (t) => t.said !== null && t.said !== t.pane

await probe('3 words for a number', async ({ page, engine, blank, see, expect, ax }) => {
  const node = async (role) => (await tree(page)).filter((n) => n.role === role).map((n) => ({ name: n.name, value: n.value, valuetext: n.props.valuetext }))
  await blank(split)
  await page.waitForFunction(() => customElements.get('insufferable-splitter'))
  see('splitter as built (Playwright)', await ax('insufferable-splitter'))
  if (engine === 'chromium') see('splitter as built (Chromium)', (await tree(page)).filter((n) => n.name === 'Structure' && n.role !== 'heading').map((n) => ({ role: n.role, value: n.value, valuetext: n.props.valuetext })))
  await page.$eval('insufferable-splitter', (s) => s.setAttribute('aria-valuetext', '300 pixels'))
  expect('words true when written', stale(await truth(page)), false)
  await page.focus('insufferable-splitter')
  await page.keyboard.press('ArrowRight')
  see('after one key', await truth(page))
  expect('no one keeps the words after a key (stale)', stale(await truth(page)), true)
  const box = await page.locator('insufferable-splitter').boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + 10); await page.mouse.down(); await page.mouse.move(box.x + 80, box.y + 10); await page.mouse.up()
  see('after a drag', await truth(page))
  if (engine === 'chromium') see('splitter with stale words (Chromium)', (await tree(page)).filter((n) => /separator|splitter/.test(n.role)).map((n) => ({ role: n.role, value: n.value, valuetext: n.props.valuetext })))
  // the element sends input before it has sized the pane, so words read from the pane's width are one step behind
  await page.evaluate(() => { const s = document.querySelector('insufferable-splitter'); window.say = () => s.setAttribute('aria-valuetext', `${Math.round(document.querySelector('#p').getBoundingClientRect().width)} pixels`); s.addEventListener('input', window.say); window.say() })
  await page.focus('insufferable-splitter')
  await page.keyboard.press('ArrowRight')
  see('words measured on input', await truth(page))
  expect('words measured from the pane on input are one step behind', stale(await truth(page)), true)
  // worked out from .value and the pane's own limits, they are true; the app must also write them at the start
  await page.evaluate(() => { const s = document.querySelector('insufferable-splitter'); s.removeEventListener('input', window.say); window.say = () => s.setAttribute('aria-valuetext', `${Math.round(200 + s.value / 100 * 400)} pixels`); s.addEventListener('input', window.say); window.say() })
  for (const key of ['ArrowRight', 'End', 'Enter']) { await page.keyboard.press(key); expect(`words worked out from .value on input, ${key}`, stale(await truth(page)), false) }
  await page.$eval('insufferable-splitter', (s) => { s.value = 40 })
  expect('a value the app sets sends no input, so the listener misses it', stale(await truth(page)), true)

  await blank('<label>Volume <input type="range" max="5" value="3" aria-valuetext="3 of 5 jars"></label><label>Disk <meter max="5" value="3">3 of 5 jars</meter></label><label>Disk words <meter max="5" value="3" aria-valuetext="3 of 5 jars">x</meter></label><label>Weight <output>3 kg</output></label><div role="slider" tabindex="0" aria-label="Div" aria-valuenow="3" aria-valuetext="3 of 5 jars"></div>')
  see('slider and meters (Playwright)', await ax('body'))
  if (engine === 'chromium') see('slider and meters (Chromium)', [await node('slider'), await node('meter')])
  await page.focus('input'); await page.keyboard.press('ArrowRight')
  see('range after a key', await page.$eval('input', (i) => [i.value, i.getAttribute('aria-valuetext')]))
  expect('control caught: stale aria-valuetext on a range', await page.$eval('input', (i) => !i.getAttribute('aria-valuetext').startsWith(i.value)), true)
})

// Roles whose children the specification calls presentational (ARIA 1.2), plus the three the brief added, to see them apart.
const FLAT = 'button, [role=button], [role=tab], [role=option], option, [role=img], [role=separator], meter, progress, [role=menuitemcheckbox], [role=menuitemradio]'
const MEANT = 'h1, h2, h3, h4, h5, h6, a[href], button, input, select, kbd, data, time, small, .tag, .status, insufferable-icon[aria-label]'
const swallowed = (page) => page.$$eval(`${FLAT}, [role=menuitem], [role=treeitem] > span, summary`, (hosts, meant) => hosts.flatMap((h) => {
  const tab = h.matches('insufferable-tabs > button'); void tab
  return [...h.querySelectorAll(meant)].map((c) => ({ host: h.getAttribute('role') ?? h.localName, child: c.localName + (c.className ? `.${c.className.split(' ')[0]}` : ''), text: c.textContent.trim().slice(0, 30), words: h.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) }))
}), MEANT)
const interactive = (list) => list.filter((s) => /^(a|button|input|select)\b/.test(s.child))

await probe('4 roles that hide', async ({ page, base, engine, blank, see, expect, ax }) => {
  const seen = new Set()
  for (const url of ['dev/demo.html', 'dev/shell.html', 'dev/studio.html', 'dev/button.html', 'dev/menu.html', 'dev/tabs.html', 'dev/tree.html', 'dev/disclosure.html', 'dev/kbd.html', 'dev/status.html', 'dev/tag.html', 'dev/toolbar.html', 'dev/segmented.html', 'dev/choices.html', 'dev/combobox.html', 'dev/index.html', 'examples/app/index.html']) {
    await page.goto(`${base}/${url}`); await page.waitForTimeout(200)
    const all = await swallowed(page)
    for (const s of all) seen.add(`${s.host} > ${s.child}`)
    if (interactive(all).length) see(`${url} interactive inside`, interactive(all).slice(0, 6))
    const headings = all.filter((s) => /^h\d/.test(s.child))
    if (headings.length) see(`${url} heading inside`, headings.slice(0, 4))
  }
  see('pairs found on the kit pages', [...seen].sort())
  await page.goto(`${base}/dev/demo.html`); await page.waitForTimeout(300)
  see('demo tabs (Playwright)', await ax('insufferable-tabs'))
  await page.goto(`${base}/dev/shell.html`); await page.waitForTimeout(300)
  see('shell dock (Playwright)', await ax('insufferable-toolbar'))
  see('shell tree, first rows (Playwright)', (await ax('insufferable-tree')).split('\n').filter((l) => l.includes('treeitem')).slice(0, 4))
  if (engine === 'chromium') see('shell names (Chromium)', (await tree(page)).filter((n) => ['treeitem', 'button'].includes(n.role)).map((n) => `${n.role} "${n.name}"`).filter((n) => /new|Paola|riepilogo|Print/.test(n)).slice(0, 8))

  await blank(`<button aria-expanded="false">Print log <small class="status new">new</small></button>
  <button>Print <kbd><kbd>Ctrl</kbd>+<kbd>P</kbd></kbd></button>
  <div role="menu" aria-label="m"><div role="menuitem">By mail <kbd>M</kbd></div></div>
  <div role="tablist"><button role="tab">Notes <data value="1">1</data></button><button role="tab">Log <insufferable-icon role="img" aria-label="has errors">!</insufferable-icon></button></div>
  <details><summary><h3>Method</h3></summary>x</details>
  <ul role="tree"><li role="treeitem" aria-labelledby="r"><span id="r"><small class="tag">Section</small> <span>Paola</span> <code>.envelope</code></span></li></ul>
  <label><input type="radio"> <span>This paragraph</span> <small><code>#p2</code></small> <data value="1">1</data></label>
  <button id="bad">Read <a href="#x">the recipe</a></button>`)
  see('cases (Playwright)', await ax('body'))
  if (engine === 'chromium') {
    see('cases (Chromium)', (await tree(page)).filter((n) => ['button', 'menuitem', 'tab', 'DisclosureTriangle', 'heading', 'link', 'treeitem', 'radio'].includes(n.role)).map((n) => `${n.role} "${n.name}"${n.role === 'link' || n.role === 'heading' ? ` inside ${n.up.slice(0, 2)}` : ''}`))
  }
  expect('control caught: a link inside a button', interactive(await swallowed(page)).map((s) => `${s.host} > ${s.child}`), ['button > a'])
})
