// What an element writes on somebody else's button (`type`), and what it may promise about a name it invents (`id`).
// The repairs are string patches on dist/, served by page.route; dist/ is not touched.
// Blocks: 1 type, 2 position, 3 two prefixes, 4 copies, 5 control. ONLY=1,3 runs some.
import { readFileSync } from 'node:fs'
import { probe as run } from './browser.mjs'

const only = process.env.ONLY?.split(',')
const probe = (title, steps) => !only || only.includes(title[0]) ? run(title, steps) : null
const dist = (name) => readFileSync(new URL(`../../../dist/components/${name}.js`, import.meta.url), 'utf8')

const swap = (code, from, to) => {
  if (!code.includes(from)) throw new Error(`patch misses: ${from}`)
  return code.replace(from, () => to)
}
const buttonOf = { tabs: 'tab', toolbar: 'button', table: 'button' }
const repairs = {
  // Beside `command`, a type where the page wrote none.
  type: (code, name) => {
    const b = buttonOf[name]
    return b ? swap(code, `aim(${b}, this.id);`, `aim(${b}, this.id); if (!${b}.hasAttribute('type')) ${b}.type = 'button';`) : code
  },
  // A number never used again.
  counter: (code, name) => name === 'tabs' ? swap(code, '-tab-${index}`', '-tab-${++count}`') : name === 'tree' ? swap(code, '-row-${index}`', '-row-${++count}`') : code,
  // The position's name, or the next one nobody has.
  free: (code, name) => {
    const [el, part] = name === 'tabs' ? ['tab', 'tab'] : name === 'tree' ? ['row', 'row'] : []
    return el ? swap(code, `${el}.id = \`\${this.id}-${part}-\${index}\`;`, `{ let n = index; while (this.getRootNode().getElementById(\`\${this.id}-${part}-\${n}\`)) n++; ${el}.id = \`\${this.id}-${part}-\${n}\`; }`) : code
  },
  local: (code, name) => swap(code, `\`ins-${name}-\${++count}\``, '`${this.localName}-${++count}`'),
  // The `ins-` name kept, but skipped while anything in the tree has it.
  skip: (code, name) => swap(code, `this.id = \`ins-${name}-\${++count}\`;`, `do this.id = 'ins-${name}-' + ++count; while (this.getRootNode().querySelectorAll('#' + this.id).length > 1);`),
  // The element's own name: from its localName, renamed when another element in the tree has it, and known again on a copied button.
  own: (code, name) => {
    code = code.replace(/if \(!this\.id\)\s+this\.id = `ins-[a-z]+-\$\{\+\+count\}`;/, () => `{ const root = this.getRootNode(), made = new RegExp('^' + this.localName + '-\\\\d+$'), taken = () => root.querySelectorAll('#' + CSS.escape(this.id)).length > 1;
      if (!this.id || (made.test(this.id) && taken())) do this.id = this.localName + '-' + ++count; while (taken()); }`)
    if (name === 'tabs' || name === 'toolbar' || name === 'table') code = swap(code, 'current !== aimed.get(button))', `current !== aimed.get(button) && !/^insufferable-${name}-\\d+$/.test(current))`)
    if (name === 'tabs') code = swap(code, 'if (!tab.id)', `if (!tab.id || (/-tab-\\d+$/.test(tab.id) && this.getRootNode().querySelectorAll('#' + CSS.escape(tab.id)).length > 1))`)
    return code
  },
}

// Loads the elements with a list of repairs; an empty list is the kit as shipped. `quince` loads a second copy under that prefix.
async function load(page, names, fixes = [], { quince = false } = {}) {
  await page.unroute('**/dist/components/**')
  await page.route('**/dist/components/**', (route) => {
    const url = new URL(route.request().url())
    const name = url.pathname.split('/').pop().replace('.js', '')
    let code = !['tabs', 'toolbar', 'table', 'tree'].includes(name) ? dist(name) : fixes.reduce((code, fix) => repairs[fix](code, name), dist(name))
    if (url.search === '?quince') code = code.replaceAll('insufferable-', 'quince-')
    route.fulfill({ contentType: 'text/javascript', body: code })
  })
  for (const name of names) {
    for (const [query, prefix] of [['', 'insufferable'], ...(quince ? [['?quince', 'quince']] : [])]) {
      await page.addScriptTag({ url: `/dist/components/${name}.js${query}`, type: 'module' })
      await page.waitForFunction((n) => customElements.get(n), `${prefix}-${name}`)
    }
  }
}
const settle = (page) => page.waitForTimeout(120)
const watch = (page) => page.evaluate(() => {
  window.got = { sent: 0, clicked: [] }
  addEventListener('submit', (e) => { e.preventDefault(); got.sent++ }, true)
  addEventListener('click', (e) => got.clicked.push(e.target.textContent), true)
})

const parts = (type = '') => `
  <insufferable-toolbar aria-label="Format"><button ${type} id="bold" aria-pressed="false">Bold</button></insufferable-toolbar>
  <insufferable-table><table><thead><tr><th aria-sort="none" id="h"><button ${type} id="sort">Variety</button></th></tr></thead><tbody><tr><td>Vranja</td></tr><tr><td>Champion</td></tr></tbody></table></insufferable-table>
  <insufferable-tabs aria-label="Notebook"><button ${type} id="t1" aria-controls="p1">Recipes</button><button ${type} id="t2" aria-controls="p2">Pantry</button></insufferable-tabs><section id="p1">1</section><section id="p2">2</section>`
const all = ['toolbar', 'table', 'tabs']
const state = (page) => page.evaluate(() => ({ pressed: bold.ariaPressed, sorted: h.getAttribute('aria-sort'), pantry: t2.ariaSelected, sent: got.sent }))

await probe('1: a button with a command and no type, in a form', async ({ page, blank, see, expect }) => {
  for (const [how, fixes, want] of [['shipped', [], { pressed: 'false', sorted: 'none', pantry: 'false', sent: 0 }], ['element writes type', ['type'], { pressed: 'true', sorted: 'ascending', pantry: 'true', sent: 0 }]]) {
    await blank(`<form id="f">${parts()}<input id="field" aria-label="Name"><button id="save">Save</button></form>`)
    await watch(page); await load(page, all, fixes)
    for (const id of ['bold', 'sort', 't2']) await page.click(`#${id}`)
    await settle(page)
    expect(`${how}: after three presses`, await state(page), want)
    see(`${how}: type attribute and property`, await page.$$eval('#bold, #sort, #t2', (b) => b.map((x) => [x.getAttribute('type'), x.type])))
    await page.evaluate(() => { got.sent = 0; got.clicked = [] })
    await page.focus('#field'); await page.keyboard.press('Enter'); await settle(page)
    see(`${how}: Enter in the field`, await page.evaluate(() => got))
  }

  // Near miss and the explicit type.
  for (const fixes of [[], ['type']]) {
    const how = fixes.length ? 'element writes type' : 'shipped'
    await blank(`<form id="f"><insufferable-toolbar aria-label="Format"><button id="bold" aria-pressed="false">Bold</button><button id="save">Save</button><button id="send" type="submit" aria-pressed="false">Send</button></insufferable-toolbar><input id="field" aria-label="Name"></form>`)
    await watch(page); await load(page, ['toolbar'], fixes)
    await page.click('#save'); await settle(page)
    expect(`${how}: plain Save in the toolbar still sends`, await page.evaluate(() => [got.sent, save.getAttribute('type'), save.hasAttribute('command')]), [1, null, false])
    await page.click('#send'); await settle(page)
    expect(`${how}: an explicit submit toggle sends and keeps its type`, await page.evaluate(() => [got.sent, send.getAttribute('type'), send.ariaPressed]), [2, 'submit', 'false'])
  }

  // Looking for markup that works today and would stop. The page's own command and commandfor; popovertarget; a click listener.
  for (const fixes of [[], ['type']]) {
    const how = fixes.length ? 'element writes type' : 'shipped'
    await blank(`<form id="f"><insufferable-toolbar aria-label="Format"><button id="own" aria-pressed="false" command="--mine" commandfor="box">Own</button><button id="pop" aria-pressed="false" popovertarget="panel">Pop</button></insufferable-toolbar><input id="field" aria-label="Name"></form><div id="box"></div><div id="panel" popover>panel</div>`)
    await watch(page); await page.evaluate(() => { window.heard = 0; box.addEventListener('command', () => heard++) })
    await load(page, ['toolbar'], fixes)
    await page.click('#own'); await page.click('#pop'); await settle(page)
    see(`${how}: page's own command heard, popover open, forms sent`, await page.evaluate(() => [heard, panel.matches(':popover-open'), got.sent, own.getAttribute('type'), pop.getAttribute('type')]))
  }

  // Before the script, both versions are the same page: the bare button sends.
  await blank(`<form id="f">${parts()}</form>`); await watch(page)
  await page.click('#bold'); await settle(page)
  expect('no script: Bold with no type sends the form', await page.evaluate(() => got.sent), 1)
})

await probe('2: a tab and a tree node put in front', async ({ page, blank, see, expect }) => {
  const html = `<insufferable-tabs aria-label="Fruit"><button type="button" aria-controls="apple">Apple</button><button type="button" aria-controls="pear">Pear</button></insufferable-tabs><div id="apple">a</div><div id="pear">p</div><div id="quince">q</div>
    <insufferable-tree aria-label="Orchard"><ul><li><span>Apple tree</span></li><li><span>Pear tree</span></li></ul></insufferable-tree>`
  const front = () => page.evaluate(() => {
    const t = document.createElement('button'); t.type = 'button'; t.textContent = 'Quince'; t.setAttribute('aria-controls', 'quince')
    document.querySelector('insufferable-tabs')?.prepend(t)
    const n = document.createElement('li'); n.innerHTML = '<span>Quince tree</span>'
    document.querySelector('insufferable-tree > ul')?.prepend(n)
  })
  const names = () => page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map((e) => e.id)
    return {
      twice: ids.filter((id, i) => ids.indexOf(id) !== i),
      panels: ['quince', 'apple', 'pear'].map((id) => document.getElementById(document.getElementById(id).getAttribute('aria-labelledby'))?.textContent),
      nodes: [...document.querySelectorAll('li')].map((li) => document.getElementById(li.getAttribute('aria-labelledby')).textContent),
    }
  })
  const right = ['Quince', 'Apple', 'Pear'], tree = ['Quince tree', 'Apple tree', 'Pear tree']
  for (const fix of [null, 'counter', 'free']) {
    await blank(html); await load(page, ['tabs', 'tree'], fix ? [fix] : [])
    await front(); await settle(page)
    const got = await names()
    expect(`${fix ?? 'shipped'}: ids used twice`, got.twice.length, fix ? 0 : 2)
    expect(`${fix ?? 'shipped'}: panel labels`, got.panels, fix ? right : ['Quince', 'Quince', 'Pear'])
    expect(`${fix ?? 'shipped'}: node labels`, got.nodes, fix ? tree : ['Quince tree', 'Quince tree', 'Pear tree'])
    // The name a screen reader is given, asked of the engine.
    await page.evaluate(() => { apple.hidden = false })
    see(`${fix ?? 'shipped'}: tabpanel named Quince / Apple`, [await page.getByRole('tabpanel', { name: 'Quince', includeHidden: true }).count(), await page.getByRole('tabpanel', { name: 'Apple', includeHidden: true }).count()])
  }
  // The same, on a page restored from saved HTML: the names are there already and the counter starts again.
  await blank(html); await load(page, ['tabs', 'tree'])
  const saved = await page.evaluate(() => document.body.innerHTML.replace(/<script[^]*?<\/script>/g, ''))
  for (const fix of ['counter', 'free']) {
    // Ids as a session would have left them after adding: tab numbers 1 and 2.
    const stored = saved.replace(/-tab-1"/g, '-tab-2"').replace(/-tab-0"/g, '-tab-1"').replace(/-row-1"/g, '-row-2"').replace(/-row-0"/g, '-row-1"')
    await blank(stored); await load(page, ['tabs', 'tree'], [fix])
    await front(); await settle(page)
    const got = await names()
    see(`${fix} on restored HTML: twice, panels, nodes`, [got.twice, got.panels, got.nodes])
  }
})

await probe('3: two copies of the kit under two prefixes', async ({ page, blank, see, expect }) => {
  const strip = (p, k) => `<${p}-tabs aria-label="${p}"><button type="button" aria-controls="${k}1">${p} one</button><button type="button" aria-controls="${k}2">${p} two</button></${p}-tabs><div id="${k}1">1</div><div id="${k}2">2</div>`
  for (const fixes of [[], ['local'], ['skip']]) {
    await blank(strip('insufferable', 'a') + strip('quince', 'b'))
    await load(page, ['tabs'], fixes, { quince: true })
    await page.getByText('quince two').click(); await settle(page)
    const ids = await page.$$eval('[role=tablist]', (all) => all.map((e) => e.id))
    const picked = await page.$$eval('[aria-selected=true]', (all) => all.map((e) => e.textContent))
    see(`${fixes[0] ?? 'shipped'}: ids`, ids)
    expect(`${fixes[0] ?? 'shipped'}: selected after pressing the second copy`, picked, fixes.length ? ['insufferable one', 'quince two'] : ['insufferable one', 'quince one'])
  }
})

const fruit = (id = '') => `<insufferable-tabs ${id} aria-label="Fruit"><button type="button" aria-controls="apple">Apple</button><button type="button" aria-controls="pear">Pear</button></insufferable-tabs><div id="apple">a</div><div id="pear">p</div>`
const strips = (page) => page.$$eval('insufferable-tabs', (all) => all.map((s) => ({ id: s.id, to: s.firstElementChild.getAttribute('commandfor'), selected: s.querySelector('[aria-selected=true]')?.textContent })))
const pressPear = async (page, i) => { await page.locator('insufferable-tabs').nth(i).getByText('Pear').click(); await settle(page) }

await probe('4: copies, saved HTML, the example twice', async ({ page, blank, see }) => {
  for (const fixes of [[], ['own']]) {
    const how = fixes[0] ?? 'shipped'
    // A clone after and before the original; the app renames the copy's panels, as it must, and knows nothing of the strip's id.
    for (const where of ['after', 'before']) {
      await blank(`<main>${fruit()}</main>`); await load(page, ['tabs'], fixes)
      await page.evaluate((where) => {
        const main = document.querySelector('main'), copy = main.cloneNode(true)
        for (const panel of copy.querySelectorAll('div')) panel.id += '2'
        for (const tab of copy.querySelectorAll('button')) tab.setAttribute('aria-controls', tab.getAttribute('aria-controls') + '2')
        main[where](copy)
      }, where)
      await settle(page)
      const copy = where === 'after' ? 1 : 0
      await pressPear(page, copy)
      see(`${how}: clone ${where}, press Pear in the copy`, await strips(page))
      await pressPear(page, 1 - copy)
      see(`${how}: clone ${where}, then in the original`, await strips(page))
    }
    // The strip alone cloned: both control the same panels.
    await blank(fruit()); await load(page, ['tabs'], fixes)
    await page.evaluate(() => { const s = document.querySelector('insufferable-tabs'); s.after(s.cloneNode(true)) })
    await settle(page); await pressPear(page, 1)
    see(`${how}: strip alone cloned, Pear in the copy`, [await strips(page), await page.$$eval('#apple, #pear', (p) => p.map((x) => x.hidden))])

    // Saved with outerHTML and put back.
    await blank(`<main>${fruit()}</main>`); await load(page, ['tabs'], fixes)
    await page.evaluate(() => { const s = document.querySelector('main'); s.innerHTML = s.innerHTML }); await settle(page); await pressPear(page, 0)
    see(`${how}: saved and put back in the same place`, await strips(page))
    await blank(`<main>${fruit()}</main>`); await load(page, ['tabs'], fixes)
    const saved = await page.evaluate(() => document.querySelector('main').innerHTML.replaceAll('apple', 'fig').replaceAll('pear', 'plum').replaceAll('>Apple<', '>Fig<').replaceAll('>Pear<', '>Plum<'))
    await blank(`<main></main>`); await load(page, ['tabs'], fixes)
    // A fresh page: a new strip connects first and takes the first number, then the saved one arrives.
    await page.evaluate(([fresh, saved]) => { document.querySelector('main').insertAdjacentHTML('beforeend', fresh); document.querySelector('main').insertAdjacentHTML('beforeend', saved) }, [fruit(), saved])
    await settle(page)
    await page.locator('insufferable-tabs').nth(1).getByText('Plum').click(); await settle(page)
    see(`${how}: saved strip put beside a new one, press Plum`, await strips(page))

    // The example pasted twice: bare, then with an id on the strip.
    for (const [what, id] of [['no id on the strip', ''], ['id="fruit" on the strip', 'id="fruit"']]) {
      await blank(fruit(id) + fruit(id)); await load(page, ['tabs'], fixes); await pressPear(page, 1)
      see(`${how}: pasted twice, ${what}`, [await strips(page), await page.$$eval('#apple, #pear', (p) => p.map((x) => x.hidden))])
    }
  }
  // Toolbar and table: the same clone, shipped and repaired.
  for (const fixes of [[], ['own']]) {
    await blank(`<main><insufferable-toolbar aria-label="F"><button type="button" aria-pressed="false">Bold</button></insufferable-toolbar><insufferable-table><table><thead><tr><th aria-sort="none"><button type="button">V</button></th></tr></thead><tbody><tr><td>b</td></tr><tr><td>a</td></tr></tbody></table></insufferable-table></main>`)
    await load(page, ['toolbar', 'table'], fixes)
    await page.evaluate(() => { const m = document.querySelector('main'); m.after(m.cloneNode(true)) }); await settle(page)
    await page.getByText('Bold').nth(1).click(); await page.getByRole('button', { name: 'V' }).nth(1).click(); await settle(page)
    see(`${fixes[0] ?? 'shipped'}: cloned toolbar and table, press in the copy (first, copy)`, await page.evaluate(() => ({ pressed: [...document.querySelectorAll('[aria-pressed]')].map((b) => b.ariaPressed), sorted: [...document.querySelectorAll('th')].map((h) => h.getAttribute('aria-sort')) })))
  }
})

await probe('5: control, ids and types written by the author', async ({ page, blank, expect }) => {
  const html = `<form>${parts('type="button"').replace('<insufferable-toolbar', '<insufferable-toolbar id="tb"').replace('<insufferable-table', '<insufferable-table id="tab"').replace('<insufferable-tabs', '<insufferable-tabs id="nb"')}</form>`
  const results = []
  for (const fixes of [[], ['type', 'free', 'own']]) {
    await blank(html); await watch(page); await load(page, all, fixes)
    for (const id of ['bold', 'sort', 't2']) await page.click(`#${id}`)
    await settle(page)
    results.push([await state(page), await page.evaluate(() => document.querySelector('form').outerHTML)])
  }
  expect('shipped: it works', results[0][0], { pressed: 'true', sorted: 'ascending', pantry: 'true', sent: 0 })
  expect('repaired: the same markup and state', results[1], results[0])
})
