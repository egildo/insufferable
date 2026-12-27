// tried-marks-1: the divider and avatar plans in marks.md, tried as a worker would build them.
// The patch is applied to a copy of the kit in a folder of this run's own, built there, and served in place of the shipped files.
// Run: node specs/006-next-key/probes/tried-marks-1.mjs
import { execSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { probe } from './browser.mjs'

const root = fileURLToPath(new URL('../../..', import.meta.url))
const copy = mkdtempSync(join(tmpdir(), 'tried-marks-'))
const run = (command, cwd = copy) => execSync(command, { cwd, stdio: 'pipe' })
run(`rsync -a --exclude .git --exclude node_modules --exclude specs ${root} ${copy}/`, root)
symlinkSync(join(root, 'node_modules'), join(copy, 'node_modules'))
run('git init -q')
const patch = join(root, 'specs/006-next-key/elements/marks.patch')
run(`git apply --include='*divider*' --include=dev/demo.html --include=examples/app/index.html ${patch}`)
run(`git apply --include='*avatar*' --include=manual.md ${patch}`)
run('pnpm build')
const read = (dir, file) => readFileSync(join(dir, file), 'utf8')
const sheets = { shipped: read(root, 'dist/insufferable.css'), patched: read(copy, 'dist/insufferable.css') }
if (!sheets.patched.includes('hr:not([hidden]) + hr') || sheets.shipped.includes('hr:not([hidden]) + hr')) throw new Error('the change is not where it should be')
console.log(`copy: ${copy}`)

await probe('divider', async ({ page, base, blank, see, expect }) => {
  const show = (css, html) => blank(`<style>${css}</style><body style="margin:0">${html}`, { css: false })
  const rect = (selector) => page.$eval(selector, (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.width), Math.round(r.height)] })
  const recipe = '<p>Peel the quinces.</p><hr><p>The paste keeps for a year.</p>'
  for (const [name, css] of Object.entries(sheets)) {
    const after = name === 'patched'
    for (const [place, style] of [['the case as written', 'display: grid'], ['column with a gap', 'display:flex;flex-direction:column;gap:8px']]) {
      await show(css, `<div style="inline-size:400px;${style}">${recipe}</div>`)
      expect(`${name}, ${place}: length`, (await rect('hr'))[1], after ? 400 : 0)
    }
    await show(css, `<div style="inline-size:400px">${recipe}</div>`)
    expect(`${name}, control, block flow`, (await rect('hr'))[1], 400)
    await show(css, '<style>insufferable-toolbar>hr{align-self:stretch;margin:var(--ins-space-1);border:0;border-inline-start:var(--ins-border-1) solid var(--ins-color-line)}</style><insufferable-toolbar><button>A</button><hr><button>B</button></insufferable-toolbar>')
    expect(`${name}, control, the document's upright rule`, (await rect('hr')).slice(1), [1, 24])
    await show(css, '<insufferable-menu popover><button id="a">One</button><hr><button id="b">Two</button></insufferable-menu>')
    expect(`${name}, neighbour, menu: room, whole line`, await page.evaluate(() => { document.querySelector('insufferable-menu').showPopover(); const r = (s) => document.querySelector(s).getBoundingClientRect(); return [Math.round(r('#b').top - r('#a').bottom), Math.round(r('hr').width) === Math.round(r('#a').width)] }), [11, true])
    // not in the plan: an hr in a row, which auto margins turned into a spacer
    for (const [where, html] of [['flex row', '<div style="display:flex;inline-size:400px"><button>A</button><hr><button id="b">B</button></div>'], ['bare toolbar', '<insufferable-toolbar style="display:flex;inline-size:400px"><button>A</button><hr><button id="b">B</button></insufferable-toolbar>']]) {
      await show(css, html)
      see(`${name}, ${where}: x of the button after the hr`, (await rect('#b'))[0])
    }
    // not in the plan's probe: an hr among the options of a select
    for (const hrs of ['<hr>', '<hr><hr>']) {
      await show(css, `<select size="6"><option>Quince</option>${hrs}<option>Medlar</option></select>`)
      see(`${name}, select size=6 with ${hrs}: y of Medlar`, await page.$eval('option:last-of-type', (o) => Math.round(o.getBoundingClientRect().y)))
    }
  }
  // the pages
  const serve = async (css, pages) => {
    await page.unrouteAll()
    await page.route('**/dist/insufferable.css', (route) => route.fulfill({ contentType: 'text/css', body: css }))
    for (const [file, dir] of Object.entries(pages)) await page.route(`**/${file}`, (route) => route.fulfill({ contentType: 'text/html', body: read(dir, file) }))
  }
  const lines = () => page.$$eval('hr', (all) => all.filter((h) => h.parentElement.matches('#pantry, #composition .stack')).map((h) => Math.round(h.getBoundingClientRect().width)))
  for (const [name, css, dir] of [['today', sheets.shipped, root], ['new sheet, old page', sheets.patched, root], ['old sheet, new page', sheets.shipped, copy], ['built', sheets.patched, copy]]) {
    await serve(css, { 'dev/demo.html': dir, 'dev/divider.html': dir })
    await page.goto(`${base}/dev/demo.html`)
    await page.getByRole('tab', { name: /Pantry/ }).click()
    see(`${name}, demo pantry line`, await lines())
    await page.goto(`${base}/dev/divider.html`)
    see(`${name}, divider page's new column`, await lines())
    if (name === 'old sheet, new page') expect('the new sample shows the fault before the rule', (await lines())[0], 0)
  }
  await page.unrouteAll()
})

await probe('avatar', async ({ page, blank, see, expect, engine }) => {
  const img = (label, text) => `<span class="avatar" role="img" aria-label="${label}">${text}</span>`
  const mute = (text) => `<span class="avatar" aria-hidden="true">${text}</span>`
  const manual = (a) => ['PE', 'GR'].map((t, i) => `<div>${a(t)} <span>${['Paola Esempio', 'Giulio Rossi'][i]}</span> <small>${['Owner', 'Reviewer'][i]}</small></div>`).join('')
  const empty = (t) => `<span class="avatar" role="img" aria-label="">${t}</span>`
  const cases = {
    'beside a name, today': `<button>${img('Paola Esempio', 'PE')} Paola Esempio</button>`,
    'beside a name, planned': `<button>${mute('PE')} Paola Esempio</button>`,
    'beside a name, picture alt=""': '<button><img class="avatar" alt="" src="data:,"> Paola Esempio</button>',
    'manual without script, today': `<div>${manual(empty)}</div>`,
    'manual without script, planned': `<div>${manual(mute)}</div>`,
    'neighbour, option, today': `<div role="listbox" aria-label="Editor">${manual(empty).replaceAll('<div>', '<div role="option">')}</div>`,
    'neighbour, option, planned': `<div role="listbox" aria-label="Editor">${manual(mute).replaceAll('<div>', '<div role="option">')}</div>`,
    'group, today': `<ul class="avatars" aria-label="Editors: Paola Esempio, Giulio Rossi, Anna Verdi and 2 more"><li>${img('Paola Esempio', 'PE')}</li><li>${img('Giulio Rossi', 'GR')}</li><li>${img('Anna Verdi', 'AV')}</li><li>${mute('+2')}</li></ul>`,
    'group, planned': `<ul class="avatars" aria-label="Editors"><li>${img('Paola Esempio', 'PE')}</li><li>${img('Giulio Rossi', 'GR')}</li><li>${img('Anna Verdi', 'AV')}</li><li>${img('Marta Bianchi and Luca Neri', '+2')}</li></ul>`,
  }
  const shots = {}
  for (const [name, html] of Object.entries(cases)) {
    await blank(html)
    see(name, await page.locator('body').ariaSnapshot())
    shots[name] = await page.screenshot()
    if (engine === 'chromium') {
      const { nodes } = await (await page.context().newCDPSession(page)).send('Accessibility.getFullAXTree')
      see(`${name}, Chromium's own tree`, nodes.filter((n) => !n.ignored && !/RootWebArea|generic|none|InlineTextBox/.test(n.role.value)).map((n) => `${n.role.value}:${n.name?.value ?? ''}`))
    }
  }
  const named = async (key, role, name) => { await blank(cases[key]); return page.getByRole(role, { name, exact: true }).count() }
  expect('the fault: name twice', await named('beside a name, today', 'button', 'Paola Esempio Paola Esempio'), 1)
  expect('repaired: name once', await named('beside a name, planned', 'button', 'Paola Esempio'), 1)
  expect('neighbour: option name', await named('neighbour, option, planned', 'option', 'Paola Esempio Owner'), 1)
  expect('the +2 is named', await named('group, planned', 'img', 'Marta Bianchi and Luca Neri'), 1)
  for (const kind of ['beside a name', 'manual without script', 'group']) expect(`nothing changes on screen: ${kind}`, shots[`${kind}, today`].equals(shots[`${kind}, planned`]), true)
})

rmSync(copy, { recursive: true, force: true })
