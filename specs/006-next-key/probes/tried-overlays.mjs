// What was repaired or left untried after the two trials of elements/overlays.md. `without` is the same build with the
// repair taken out again, `with` is the patches as they stand, `base` is cda1976.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { probe } from './browser.mjs'

const root = fileURLToPath(new URL('../../..', import.meta.url))
function copy(patches) {
  const at = mkdtempSync(join(tmpdir(), 'tried-overlays-'))
  const run = (cmd, args, input) => execFileSync(cmd, args, { cwd: at, input, maxBuffer: 1e9, stdio: ['pipe', 'pipe', 'inherit'] })
  run('tar', ['x'], execFileSync('git', ['-C', root, 'archive', 'cda1976'], { maxBuffer: 1e9 }))
  symlinkSync(join(root, 'node_modules'), join(at, 'node_modules'))
  if (patches.length) writeFileSync(join(at, 'src/keys.ts'), readFileSync(join(at, 'src/keys.ts'), 'utf8') + '\nexport const notOurs = (event: KeyboardEvent) =>\n  event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey;\n')
  for (const name of patches) run('patch', ['-p1', '-s'], readFileSync(new URL(`../elements/overlays-${name}.patch`, import.meta.url)))
  run('node_modules/.bin/tsc', [])
  run('node', ['scripts/build.mjs'])
  return at
}
const base = copy([])
const patched = copy(['toolbar', 'menu', 'popover', 'dialog', 'drawer', 'tooltip', 'reach'])
console.log(`base: ${base}\nwith: ${patched}`)

// Each repair, undone in the built file. A replacement that finds nothing stops the run.
const undo = {
  '/dist/components/menu.js': [[/\(!at \|\| at\.contains\(source\)\)/, 'true'], [/if \(opener\.getAttribute\('aria-disabled'\) === 'true'\)\s*return;/, '']],
  '/dist/components/toolbar.js': [[/this\.addEventListener\('click', this\.#onClick, true\);/, '']],
  '/dist/insufferable.css': [[/overflow-wrap: break-word;\s*grid-template-columns: minmax\(0, 1fr\);/, 'overflow-wrap: anywhere;']],
}
const types = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.html': 'text/html', '.ttf': 'font/ttf' }
const serve = async (page, when) => {
  await page.unrouteAll()
  await page.route(/\/(dist|dev)\//, (route) => {
    const path = new URL(route.request().url()).pathname
    const file = join(when === 'base' ? base : patched, path)
    if (!existsSync(file)) return route.fulfill({ status: 404, body: '' })
    let body = readFileSync(file)
    if (when === 'without' && undo[path]) body = undo[path].reduce((text, [from, to]) => {
      if (!from.test(text)) throw new Error(`nothing to undo in ${path}: ${from}`)
      return text.replace(from, to)
    }, body.toString())
    route.fulfill({ contentType: types[extname(file)] ?? 'text/plain', body })
  })
}
const wait = (page, ms = 150) => page.waitForTimeout(ms)
const press = async (page, ...keys) => { for (const k of keys) { await page.keyboard.press(k); await wait(page) } }
const focused = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id || a.localName })
const open = async (t, when, html, names = [], size = [1000, 700]) => {
  await serve(t.page, when)
  await t.page.setViewportSize({ width: size[0], height: size[1] })
  await t.page.mouse.move(0, size[1] - 1)
  await t.blank(html + names.map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join(''))
  await t.page.waitForFunction((all) => all.every((n) => customElements.get(`insufferable-${n}`)), names)
  await t.page.evaluate(() => document.fonts.ready); await wait(t.page, 60)
}

await probe('popover: words', async (t) => {
  const row = '<tr><td>Ingredient</td><td>Wednesday</td><td>Quantity</td><td>Preparation</td><td>Temperature</td></tr>'
  const html = `<button id="o" popovertarget="p">Week</button><div id="p" popover role="group" aria-label="Week"><table>${row.repeat(3)}</table></div>`
  // A cell's word is split when its text is drawn on more than one line.
  const split = () => t.page.$$eval('td', (all) => all.filter((td) => { const r = document.createRange(); r.selectNodeContents(td); return r.getClientRects().length > 1 }).length)
  for (const size of [[1280, 800], [320, 600]]) for (const when of ['base', 'without', 'with']) {
    await open(t, when, html, [], size); await t.page.click('#o'); await wait(t.page)
    const n = await split()
    if (when === 'without') t.expect(`${size[0]} ${when}: some words split`, n > 0, true)
    else t.expect(`${size[0]} ${when}: words split`, n, 0)
  }
  const long = `<button id="o" popovertarget="p">Word</button><div id="p" popover role="group" aria-label="Word"><p>${'quince'.repeat(30)}</p><label>Name <input></label></div>`
  await open(t, 'with', long, [], [320, 600]); await t.page.click('#o'); await wait(t.page)
  t.expect('320 with: a long word stays inside', await t.page.$eval('#p', (p) => p.scrollWidth <= p.clientWidth && p.getBoundingClientRect().right <= innerWidth), true)
  const plain = '<button id="o" popovertarget="p">Share</button><div id="p" popover role="group" aria-label="Share"><h2>Share</h2><p>Anyone with the link can read this notebook, and nobody can change it.</p><label>Link <input value="https://example.org/q"></label><button type="button">Copy</button></div>'
  const boxes = []
  for (const when of ['without', 'with']) { await open(t, when, plain, [], [1280, 800]); await t.page.click('#o'); await wait(t.page); boxes.push(await t.page.$eval('#p', (p) => { const r = p.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round) })) }
  t.expect('1280 control: the repair moves no edge of plain content', boxes[1], boxes[0])
})

await probe('menu: where the focus goes', async (t) => {
  const html = '<input id="field"><button id="o" commandfor="m" command="toggle-popover">Edit</button><insufferable-menu id="m" popover><button type="button">Cut</button></insufferable-menu>'
  for (const [when, want] of [['base', 'field'], ['without', 'o'], ['with', 'field']]) {
    await open(t, when, html, ['menu'])
    await t.page.focus('#field')
    await t.page.evaluate(() => m.showPopover({ source: o })); await wait(t.page)
    await press(t.page, 'Escape')
    t.expect(`${when}: opened by the app from a field, Escape`, await focused(t.page), want)
    await open(t, when, html, ['menu'])
    await t.page.focus('#field')
    await t.page.evaluate(() => { m.addEventListener('beforetoggle', (e) => e.newState === 'open' && e.preventDefault()); m.showPopover({ source: o }) }); await wait(t.page)
    t.expect(`${when}: the app refuses the opening`, await focused(t.page), want)
  }
  for (const from of ['nowhere', 'a field']) {
    await open(t, 'with', html, ['menu'])
    if (from === 'a field') await t.page.focus('#field')
    await t.page.click('#o'); await wait(t.page)
    await press(t.page, 'Escape')
    t.expect(`with control: clicked with the focus ${from}, then Escape`, await focused(t.page), 'o')
  }
})

await probe('unavailable: what points elsewhere', async (t) => {
  const bar = (off) => `<insufferable-toolbar aria-label="Edit"><button id="a">Bold</button><button id="d" commandfor="dlg" command="show-modal" ${off}>Delete</button><button id="p" popovertarget="pop" ${off}>Note</button><button id="mb" commandfor="m" command="toggle-popover" ${off}>More</button></insufferable-toolbar><dialog id="dlg"><button>ok</button></dialog><div id="pop" popover>note</div><insufferable-menu id="m" popover><button type="button">Cut</button></insufferable-menu>`
  const off = 'aria-disabled="true"'
  const shown = () => t.page.evaluate(() => [dlg.open, pop.matches(':popover-open'), m.matches(':popover-open')])
  const walk = async (when, state, id, key) => {
    await open(t, when, bar(state), ['toolbar', 'menu'])
    await t.page.focus('#a')
    await press(t.page, ...Array(['d', 'p', 'mb'].indexOf(id) + 1).fill('ArrowRight'), key)
    return [await focused(t.page) === id, (await shown()).some(Boolean)]
  }
  for (const id of ['d', 'p', 'mb']) {
    t.expect(`without: Enter on unavailable ${id}, opens`, (await walk('without', off, id, 'Enter'))[1], true)
    t.expect(`with: Enter on unavailable ${id}, reached and opens`, await walk('with', off, id, 'Enter'), [true, false])
  }
  t.expect('without: Down on the unavailable menu button opens', (await walk('without', off, 'mb', 'ArrowDown'))[1], true)
  t.expect('with: Down on the unavailable menu button opens', (await walk('with', off, 'mb', 'ArrowDown'))[1], false)
  for (const [id, key] of [['d', 'Enter'], ['p', 'Enter'], ['mb', 'ArrowDown']]) {
    await open(t, 'with', bar(''), ['toolbar', 'menu'])
    await t.page.focus(`#${id}`); await press(t.page, key)
    t.expect(`with control: available ${id}, opens`, (await shown()).some(Boolean), true)
  }
})

await probe('drawer: Reset on its page', async (t) => {
  for (const [when, want] of [['base', [false, 'Vranja']], ['with', [true, 'Any']]]) {
    await serve(t.page, when)
    await t.page.goto(`${t.base}/dev/drawer.html`); await wait(t.page, 300)
    await t.page.click('[commandfor=filters]'); await wait(t.page, 500)
    await t.page.selectOption('#filters select', 'Vranja')
    await t.page.click('#filters footer button:first-child'); await wait(t.page, 500)
    t.expect(`${when}: after Reset, open and variety`, await t.page.evaluate(() => [filters.open, filters.querySelector('select').value]), want)
  }
})

await probe('dialog above 30rem, short and long title; an unknown popover value', async (t) => {
  const fields = Array.from({ length: 6 }, (_, i) => `<label>Field ${i} <input></label>`).join('')
  const dialog = (title) => `<dialog id="d" aria-label="x"><header><h2>${title}</h2></header><form method="dialog">${fields}<footer><button type="button">Cancel</button><button>Save</button></footer></form></dialog>`
  for (const [name, title] of [['short', 'Rename the notebook'], ['long', 'Rename the notebook of quinces, medlars and pears that the whole family writes in']]) {
    for (const height of [481, 520, 568, 640]) {
      await open(t, 'with', dialog(title), [], [320, height])
      await t.page.evaluate(() => d.showModal())
      let covered = 0, worst = 0
      for (let i = 0; i < 8; i++) {
        await press(t.page, 'Tab')
        const by = await t.page.evaluate(() => { const a = document.activeElement; if (a.localName !== 'input') return 0; const r = a.getBoundingClientRect(); return Math.round(Math.max(0, d.querySelector('header').getBoundingClientRect().bottom - r.top, r.bottom - d.querySelector('footer').getBoundingClientRect().top)) })
        if (by > 0) { covered++; worst = Math.max(worst, by) }
      }
      t.see(`320 by ${height}, ${name} title: fields covered, worst px`, [covered, worst])
    }
  }
  t.expect('popover="bogus" reads as', await t.page.evaluate(() => { const e = document.createElement('div'); e.setAttribute('popover', 'bogus'); return e.popover }), 'manual')
})
