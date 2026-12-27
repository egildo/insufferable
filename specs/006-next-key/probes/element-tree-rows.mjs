// The tree's rows: hidden, folded from outside, removed, added, marked by the app, and many.
// 'holds' states what happens today unless the line says 'repair'. Names: Chromium's own tree; Firefox and WebKit, Playwright's reckoning.
//   node probes/element-tree-rows.mjs [hidden fold remove ids mark multi long]
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const built = readFileSync(new URL('../../../dist/components/tree.js', import.meta.url), 'utf8')
const swap = (s, from, to) => { if (!s.includes(from)) throw new Error(`dist has changed, not found: ${from}`); return s.replace(from, to) }
const only = process.argv.slice(2)
const want = (name) => !only.length || only.includes(name)

// The candidate repairs, as edits to a served copy of the built element.
const repairs = {
  today: (s) => s,
  ids: (s) => swap(s, 'row.id = `${this.id}-row-${index}`', 'row.id = `${this.id}-row-${++count}`'),
  noLabel: (s) => swap(s, "set(node, 'aria-labelledby', row.id);", ''),
  // 'hidden' is heard; a row under [hidden] inside the tree is not reachable; a key also skips what CSS does not draw.
  hidden: (s) => {
    s = swap(s, "attributeFilter: ['aria-expanded', 'aria-selected']", "attributeFilter: ['aria-expanded', 'aria-selected', 'hidden']")
    s = swap(s, `closest('li[aria-expanded="false"]'));`, `closest('li[aria-expanded="false"]') && (node.closest('[hidden]') === null || node.closest('[hidden]') === this || !this.contains(node.closest('[hidden]'))));`)
    return swap(s, 'const visible = this.#visible;\n        const current', 'const visible = this.#visible.filter((each) => each.checkVisibility());\n        const current')
  },
}
let serving = 'today'
const li = (name, inner = '', attrs = '') => `<li id="${name}" ${attrs}><span>${name}</span>${inner ? `<ul>${inner}</ul>` : ''}</li>`
const tree = (rows, id = 't', label = 'T') => `<insufferable-tree id="${id}" aria-label="${label}"><ul>${rows}</ul></insufferable-tree>`
const flat = ['Ada', 'Bruno', 'Carla', 'Dario', 'Elena'].map((n) => li(n)).join('')
const nested = li('Ada') + li('Bruno', li('Carla') + li('Dario'), 'aria-expanded="true"') + li('Elena')

async function steps(env) {
  const { page, base, blank, see, expect, engine } = env
  await page.route('**/dist/components/tree.js', (route) => route.fulfill({ contentType: 'text/javascript', body: repairs[serving](built) }))
  const open = async (html, repair = 'today', head = '') => {
    serving = repair
    await blank(`${head}<button id="before">before</button>${html}<button id="after">after</button><script type="module" src="/dist/components/tree.js"></script>`)
    await page.waitForFunction(() => document.querySelector('li[role=treeitem][tabindex]'))
  }
  const run = (f, a) => page.evaluate(f, a)
  const settle = () => run(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30))))
  const where = () => run(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id })
  const stops = () => run(() => [...document.querySelectorAll('li[tabindex="0"]')].map((n) => n.id))
  const focus = (id) => run((id) => document.getElementById(id).focus(), id)
  const key = async (k) => { await page.keyboard.press(k); await settle() }
  // Playwright's WebKit does not Tab to a button, so past the tree is 'body' there and a button elsewhere.
  const past = (at) => ['body', 'before', 'after'].includes(at) ? 'past it' : at
  const tabIn = async () => { await focus('before'); await key('Tab'); return past(await where()) }
  const backIn = async () => { await focus('after'); await key('Shift+Tab'); return past(await where()) }
  // The accessible name of every treeitem, by the engine's own tree where Playwright can reach it.
  const names = async () => {
    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page)
      const { nodes } = await cdp.send('Accessibility.getFullAXTree')
      await cdp.detach()
      return nodes.filter((n) => !n.ignored && n.role?.value === 'treeitem').map((n) => n.name?.value ?? '')
    }
    return (await page.locator('body').ariaSnapshot()).split('\n').filter((l) => /- treeitem/.test(l)).map((l) => { const m = l.match(/treeitem (".*?(?<!\\)"|\/.*\/)/); return m ? m[1].slice(1, -1) : '' })
  }
  const show = (s) => s.replace(/[\u{E000}-\u{F8FF}]/gu, (c) => `U+${c.codePointAt(0).toString(16)}`)

  if (want('hidden')) {
    for (const how of ['attribute', 'css']) for (const repair of ['today', 'hidden']) {
      const tag = `${repair === 'today' ? '' : 'repair: '}${how}`
      const hide = (id) => run(([id, how]) => { const n = document.getElementById(id); how === 'css' ? n.classList.add('off') : (n.hidden = true) }, [id, how])
      const head = '<style>.off{display:none}</style>'
      // a row ahead of the focus
      await open(tree(flat), repair, head); await focus('Ada'); await hide('Bruno'); await settle()
      await key('ArrowDown'); const first = await where(); await key('ArrowDown')
      expect(`${tag}: two arrows down past hidden Bruno`, [first, await where()], repair === 'today' ? ['Ada', 'Ada'] : ['Carla', 'Dario'])
      see(`${tag}: stop then`, await stops())
      await focus('before')
      expect(`${tag}: then Tab into the tree`, await tabIn(), repair === 'today' ? 'past it' : 'Dario')
      see(`${tag}: and Shift+Tab into it`, await backIn())
      // the focused row itself
      await open(tree(flat), repair, head); await focus('Carla'); await hide('Carla'); await settle()
      see(`${tag}: focused row hidden, focus`, await where())
      see(`${tag}: focused row hidden, stop`, await stops())
      const back = await tabIn()
      expect(`${tag}: focused row hidden, Tab reaches`, back, repair === 'hidden' && how === 'attribute' ? 'Ada' : 'past it')
      // the selected row, focus elsewhere
      await open(tree(li('Ada') + li('Bruno', '', 'aria-selected="true"') + li('Carla')), repair, head); await focus('before'); await hide('Bruno'); await settle()
      see(`${tag}: selected row hidden, stop`, await stops())
      expect(`${tag}: selected row hidden, Tab reaches`, await tabIn(), repair === 'hidden' && how === 'attribute' ? 'Ada' : 'past it')
      // End on a hidden last row, and letters
      await open(tree(flat), repair, head); await focus('Ada'); await hide('Elena'); await settle(); await key('End')
      expect(`${tag}: End with the last row hidden`, await where(), repair === 'today' ? 'Ada' : 'Dario')
      await open(tree(flat), repair, head); await focus('Ada'); await hide('Carla'); await settle(); await key('c')
      expect(`${tag}: typing "c" with Carla hidden, focus and stop`, [await where(), await stops()], ['Ada', repair === 'today' ? ['Carla'] : ['Ada']])
    }
    // control: the same filter by drawing again
    await open(tree(flat)); await focus('Carla')
    await run(() => { document.querySelector('#t > ul').innerHTML = ['Ada', 'Carla', 'Elena'].map((n) => `<li id="${n}"><span>${n}</span></li>`).join('') }); await settle()
    expect('control, drawn again: focus, then Tab reaches', [await where(), await tabIn()], ['body', 'Ada'])
    await key('ArrowDown')
    expect('control, drawn again: arrow down', await where(), 'Carla')
    // the repair's limit: the whole tree inside something hidden must keep its stop
    await open(`<div id="pane">${tree(flat)}</div>`, 'hidden'); await run(() => { document.getElementById('pane').hidden = true; document.getElementById('Ada').setAttribute('aria-selected', 'true') }); await settle()
    await run(() => { document.getElementById('pane').hidden = false }); await settle()
    expect('repair: a pane hidden, written to, shown again: Tab reaches', await tabIn(), 'Ada')
  }

  if (want('fold')) {
    for (const selected of [false, true]) {
      const tag = selected ? 'selected inside' : 'nothing selected'
      await open(tree(li('Ada') + li('Bruno', li('Carla') + li('Dario', '', selected ? 'aria-selected="true"' : ''), 'aria-expanded="true"') + li('Elena'))); await focus('Dario')
      await run(() => document.getElementById('Bruno').setAttribute('aria-expanded', 'false')); await settle()
      expect(`fold by the app, ${tag}: focus`, await where(), 'body')
      expect(`fold by the app, ${tag}: stop`, await stops(), ['Ada'])
      await key('ArrowDown'); see(`fold by the app, ${tag}: an arrow then`, await where())
      expect(`fold by the app, ${tag}: Tab reaches`, await tabIn(), 'Ada')
    }
    await open(tree(nested)); await focus('Dario'); await page.locator('#Bruno > span').click({ position: { x: 14, y: 8 } }); await settle()
    expect('control, click on the chevron: focus, stop, state', [await where(), await stops(), await page.getAttribute('#Bruno', 'aria-expanded')], ['Bruno', ['Bruno'], 'false'])
  }

  if (want('remove')) {
    await open(tree(nested)); await focus('Carla'); await run(() => document.getElementById('Carla').remove()); await settle()
    expect('remove the focused row: focus, stop', [await where(), await stops()], ['body', ['Ada']])
    expect('remove the focused row: Tab reaches', await tabIn(), 'Ada')
    await open(tree(li('Ada') + li('Bruno', '', 'aria-selected="true"') + li('Carla'))); await focus('before'); await run(() => document.getElementById('Bruno').remove()); await settle()
    expect('remove the row with the stop, focus elsewhere: stop, Tab reaches', [await stops(), await tabIn()], [['Ada'], 'Ada'])
    await open(tree(nested)); await focus('Carla'); await run(() => document.getElementById('Bruno').remove()); await settle()
    expect('remove the parent of the focused row: Tab reaches', await tabIn(), 'Ada')
  }

  if (want('ids')) {
    const state = () => run(() => {
      const rows = [...document.querySelectorAll('li[role=treeitem]')]
      const ids = [...document.querySelectorAll('[id]')].map((e) => e.id)
      return { dup: [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))].length, wrong: rows.filter((n) => document.getElementById(n.getAttribute('aria-labelledby'))?.parentElement !== n).length }
    })
    const plain = (name, inner = '', attrs = '') => `<li data-n="${name}" ${attrs}><span>${name}</span>${inner ? `<ul>${inner}</ul>` : ''}</li>`
    const rows = plain('Ada') + plain('Bruno', plain('Carla'), 'aria-expanded="true"') + plain('Dario')
    const ops = {
      'insert first': () => document.querySelector('#t > ul').insertAdjacentHTML('afterbegin', '<li><span>Zero</span></li>'),
      'insert in the middle': () => document.querySelector('[data-n=Bruno]').insertAdjacentHTML('beforebegin', '<li><span>Zero</span></li>'),
      'move a row': () => document.querySelector('#t > ul').prepend(document.querySelector('[data-n=Dario]')),
      'clone a row': () => document.querySelector('#t > ul').append(document.querySelector('[data-n=Ada]').cloneNode(true)),
      'replace the list': () => { document.querySelector('#t > ul').innerHTML = '<li><span>Uno</span></li><li><span>Due</span></li>' },
      'fill a folder that was empty, as practical-pig does': () => document.querySelector('[data-n=Ada] > ul').insertAdjacentHTML('beforeend', '<li><span>inside</span></li>'),
    }
    const expected = {
      today: { 'insert first': 1, 'insert in the middle': 1, 'move a row': 0, 'clone a row': 1, 'replace the list': 0, 'fill a folder that was empty, as practical-pig does': 1 },
      ids: { 'insert first': 0, 'insert in the middle': 0, 'move a row': 0, 'clone a row': 1, 'replace the list': 0, 'fill a folder that was empty, as practical-pig does': 0 },
    }
    for (const repair of ['today', 'ids']) for (const [name, op] of Object.entries(ops)) {
      await open(tree(name.startsWith('fill') ? '<li data-n="Ada" aria-expanded="true"><span>Ada</span><ul></ul></li>' + plain('Bruno') : rows), repair)
      await run(op); await settle()
      const got = await state()
      expect(`${repair === 'today' ? '' : 'repair: '}${name}: duplicate ids, rows labelled by another's`, [got.dup, got.wrong > 0 ? 1 : 0], [expected[repair][name], expected[repair][name]])
      if (got.wrong) see(`  names now`, await names())
    }
    await open(tree(plain('Ada') + plain('Bruno'), '', 'One') + tree(plain('Carla') + plain('Dario'), '', 'Two'))
    expect('two trees without ids: duplicates, wrong', await state(), { dup: 0, wrong: 0 })
    for (const repair of ['today', 'noLabel']) {
      await open(tree(plain('Ada') + plain('Bruno', plain('Carla') + plain('Dario'), 'aria-expanded="true"') + plain('Elena', plain('Fulvio'))), repair)
      see(`${repair === 'today' ? 'with aria-labelledby' : 'without aria-labelledby'}: names`, (await names()).map(show))
    }
  }

  if (want('mark')) {
    const rows = li('Ada', li('Bruno'), 'aria-expanded="true"') + li('Carla', li('Dario')) + li('Elena')
    const fix = `<style>insufferable-tree li[role=treeitem][aria-expanded] > span::before { content: '\\ea61' / '' }</style>`
    for (const dir of ['ltr', 'rtl']) {
      const shots = {}, told = {}
      for (const [tag, head] of [['today', ''], ['repair', fix]]) {
        await open(`<div dir="${dir}" style="width:300px">${tree(rows)}</div>`, 'today', head)
        await run(() => document.fonts.ready); await settle()
        shots[tag] = await page.locator('#t').screenshot()
        told[tag] = (await names()).map(show)
        see(`${dir} ${tag}: names`, told[tag])
        see(`${dir} ${tag}: computed content of the chevron`, show(await run(() => getComputedStyle(document.querySelector('#Carla > span'), '::before').content)))
      }
      expect(`${dir}: the drawing is the same with the repair`, shots.today.equals(shots.repair), true)
      expect(`${dir}: chevron in a name, today and repaired`, [told.today.some((n) => n.includes('U+ea61')), told.repair.some((n) => n.includes('U+ea61'))], [true, false])
      expect(`${dir}: the end row's name is unchanged`, told.repair.at(-1), told.today.at(-1))
    }
    await open(tree(rows), 'today', fix)
    await page.locator('#Carla > span').click({ position: { x: 14, y: 8 } }); await settle()
    expect('repair: a click on the chevron still opens', await page.getAttribute('#Carla', 'aria-expanded'), 'true')
    await open(tree(rows), 'today', `<style>insufferable-tree li[role=treeitem] > span::before { content: none !important }</style>`)
    await run(() => document.fonts.ready)
    const bare = await page.locator('#t').screenshot()
    await open(tree(rows)); await run(() => document.fonts.ready)
    expect('control: a tree without chevrons draws differently', bare.equals(await page.locator('#t').screenshot()), false)
  }

  if (want('multi')) {
    const marked = () => run(() => [...document.querySelectorAll('li[aria-selected=true]')].map((n) => n.id))
    await open(tree(nested).replace('<insufferable-tree', '<insufferable-tree aria-multiselectable="true"'))
    await run(() => { for (const id of ['Carla', 'Elena']) document.getElementById(id).setAttribute('aria-selected', 'true') }); await settle()
    await run(() => document.querySelector('#t > ul').insertAdjacentHTML('beforeend', '<li id="Zeno"><span>Zeno</span></li>')); await settle()
    expect('several marks after a sync', await marked(), ['Carla', 'Elena'])
    expect('aria-multiselectable after a sync', await page.getAttribute('#t', 'aria-multiselectable'), 'true')
    expect('the stop: the first marked', await stops(), ['Carla'])
    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page)
      const { nodes } = await cdp.send('Accessibility.getFullAXTree')
      await cdp.detach()
      see('Chromium: multiselectable on the tree', nodes.find((n) => n.role?.value === 'tree')?.properties?.find((p) => p.name === 'multiselectable')?.value?.value ?? false)
    }
    await focus('Ada'); await key('Enter')
    expect('Enter, the command not cancelled: marks', await marked(), ['Ada'])
    await run(() => { for (const id of ['Carla', 'Elena']) document.getElementById(id).setAttribute('aria-selected', 'true'); document.getElementById('t').addEventListener('command', (e) => e.preventDefault(), { capture: true }) })
    await key('Enter')
    expect('Enter, the command cancelled: marks', await marked(), ['Ada', 'Carla', 'Elena'])
  }

  if (want('long')) {
    for (const shape of ['flat', 'in tens']) for (const n of [200, 1000, 3000]) {
      const rows = shape === 'flat' ? Array.from({ length: n }, (_, i) => li(`r${i}`)).join('')
        : Array.from({ length: n / 10 }, (_, g) => li(`r${g * 10}`, Array.from({ length: 9 }, (_, i) => li(`r${g * 10 + i + 1}`)).join(''), 'aria-expanded="true"')).join('')
      await open(tree(rows))
      await run((id) => {
        window.times = []
        let start
        addEventListener('keydown', () => { start = performance.now() }, true)
        addEventListener('focusin', () => { const at = start; setTimeout(() => times.push(['focus', performance.now() - at])); requestAnimationFrame(() => setTimeout(() => times.push(['frame', performance.now() - at]))) })
        document.getElementById(id).focus()
      }, `r${n / 2}`)
      await settle(); await run(() => { times.length = 0 })
      for (let i = 0; i < 7; i++) { await page.keyboard.press('ArrowDown'); await page.waitForFunction((k) => times.length >= k, 2 * (i + 1)) }
      const median = (kind) => run((kind) => { const t = times.filter((x) => x[0] === kind).map((x) => x[1]).sort((a, b) => a - b); return Math.round(t[3]) }, kind)
      see(`${shape}, ${n} rows: key to focus handled, key to next frame (ms, median of 7)`, [await median('focus'), await median('frame')])
      expect(`${shape}, ${n}: the arrow moved seven rows`, await where(), `r${n / 2 + 7}`)
    }
  }
}

await probe('tree: its rows', steps, { viewport: { width: 600, height: 700 } })
