// "Icon" of elements/actions.md, tried by the worker who would be handed it: the plan's own config built with the
// shipped scripts and with icon.patch, then the two stylesheets looked at.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { probe } from './browser.mjs'
import { copy, test, serve, nameOf, pixels, root, SHIPPED } from './tried-actions-2-copy.mjs'

const base = copy(), fixed = copy('icon')
console.log('patched copy, its tests:', test(fixed.at))
const MARKS = ['arrow-down', 'arrow-up', 'chevron-left', 'chevron-right', 'selector']
const svg = (box) => `<svg xmlns="http://www.w3.org/2000/svg" ${box} fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/></svg>`
const build = (kit, config, files = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'ins-tried2-app-'))
  for (const [name, text] of Object.entries({ 'icons/quince-mark.svg': svg('viewBox="0 0 24 24"'), ...files })) { mkdirSync(join(dir, name, '..'), { recursive: true }); writeFileSync(join(dir, name), text) }
  writeFileSync(join(dir, 'insufferable.config.json'), JSON.stringify(config))
  const run = spawnSync('node', [join(kit.at, 'scripts/cli.mjs'), 'build', join(dir, 'insufferable.config.json')], { encoding: 'utf8' })
  const out = join(dir, config.out ?? '.'), ok = run.status === 0
  return { ok, said: run.stderr.split('\n').find((l) => /icon|drawing|grid/i.test(l) && !/^\s*at /.test(l))?.trim() ?? run.stderr.trim().slice(0, 200), out, css: ok ? readFileSync(join(out, 'insufferable.css'), 'utf8') : '' }
}
const rules = (css) => [...css.matchAll(/-icon\[name='([a-z-]+)'\]::before/g)].map((m) => m[1])
let failed = 0
const check = (what, got, want) => { const holds = JSON.stringify(got) === JSON.stringify(want); if (!holds) failed = 1; console.log(`  ${holds ? 'holds' : 'FAILS'} ${what}: ${JSON.stringify(got)}${holds ? '' : `, expected ${JSON.stringify(want)}`}`) }

console.log('\nbuilds')
const listed = { icons: ['check', 'quince-mark'], out: 'site' }
const asWritten = build(base, listed)
console.log('  shipped, the plan\'s config:', asWritten.ok ? 'builds' : asWritten.said)
check('shipped: out set, the build stops', asWritten.ok, false)
const noOut = build(base, { icons: ['check', 'quince-mark'] })
check('shipped, no out: rules written', rules(noOut.css), ['check', 'quince-mark'])
const app = build(fixed, listed)
check('patched: the plan\'s config builds', app.ok, true)
check('patched: rules written', rules(app.css).sort(), ['check', 'quince-mark', ...MARKS].sort())
console.log('  font bytes, without and with the five:', readFileSync(join(noOut.out, 'fonts/insufferable-icons.woff2')).length, readFileSync(join(app.out, 'fonts/insufferable-icons.woff2')).length)
for (const [what, box] of [['512 grid', 'viewBox="0 0 512 512"'], ['no viewBox', 'width="24" height="24"']]) {
  const off = build(fixed, listed, { 'icons/quince-mark.svg': svg(box) })
  console.log(`  patched says: ${off.said}`)
  check(`patched: ${what} stops the build, naming icon and file`, [off.ok, /quince-mark.*viewBox.*|quince-mark.*24px grid.*quince-mark\.svg/.test(off.said)], [false, true])
}
// Drawings that are on the grid and written another way.
for (const [what, box] of [['decimals', 'viewBox="0.0 0.0 24.0 24.0"'], ['spaces round =', 'viewBox = "0 0 24 24"']]) {
  const off = build(fixed, listed, { 'icons/quince-mark.svg': svg(box) })
  console.log(`  patched: on the grid, ${what}: ${off.ok ? 'builds' : 'REFUSED'}`)
}
// The place a person may have put icons to get past the fault: beside what `out` writes.
const dir = mkdtempSync(join(tmpdir(), 'ins-tried2-out-'))
mkdirSync(join(dir, 'site/icons'), { recursive: true })
writeFileSync(join(dir, 'site/icons/quince-mark.svg'), svg('viewBox="0 0 24 24"'))
writeFileSync(join(dir, 'insufferable.config.json'), JSON.stringify(listed))
for (const [tag, kit] of [['shipped', base], ['patched', fixed]]) console.log(`  ${tag}: a drawing only in out/icons/: ${spawnSync('node', [join(kit.at, 'scripts/cli.mjs'), 'build', join(dir, 'insufferable.config.json')]).status === 0 ? 'builds' : 'stops'}`)
check('patched: the example app builds', spawnSync('node', ['scripts/cli.mjs', 'build', 'examples/app/insufferable.config.json'], { cwd: fixed.at }).status, 0)

// The marks of the neighbours, drawn with the app's own font: breadcrumb, sort heading, tree, calendar.
const PAGE = `<style>body{padding:20px}</style><ol class="breadcrumb" id="crumb"><li><a href="#a">Pantry</a></li><li><a href="#b">Jars</a></li></ol>
<insufferable-table><table><thead><tr><th id="sort" aria-sort="ascending"><button type="button">Name</button></th><th id="unsorted" aria-sort="none"><button type="button">Kilos</button></th></tr></thead><tbody><tr><td>a</td><td>1</td></tr></tbody></table></insufferable-table>
<insufferable-tree><ul role="tree" id="tree"><li role="treeitem" aria-expanded="false" tabindex="0"><span>Shelf</span><ul role="group"><li role="treeitem"><span>Jar</span></li></ul></li></ul></insufferable-tree>
<p><insufferable-icon name="chevron-left"></insufferable-icon></p>`
const font = async (page, out) => { await page.unroute('**/dist/fonts/insufferable-icons.woff2'); if (out) await page.route('**/dist/fonts/insufferable-icons.woff2', (r) => r.fulfill({ contentType: 'font/woff2', body: readFileSync(join(out, 'fonts/insufferable-icons.woff2')) })) }
const PARTS = ['#crumb', '#sort', '#unsorted', '#tree', 'p']
const SPOKEN = { '\\eae5': true }

await probe('icon', async ({ page, blank, engine, see, expect }) => {
  const shot = async (built) => {
    await serve(page, built.css); await font(page, built.out); await blank(PAGE)
    await page.evaluate(async () => { await document.fonts.load('16px insufferable-icons', '\uea61'); await document.fonts.ready }); await page.waitForTimeout(150)
    const out = []; for (const p of PARTS) out.push(await page.locator(p).screenshot()); return out
  }
  const lost = await shot(noOut), kept = await shot(app)
  const d = []; for (let i = 0; i < PARTS.length; i++) d.push(await pixels(page, lost[i], kept[i]))
  see('pixels between the shipped build and the patched one: crumb, sorted, unsorted, tree, left arrow', d)
  expect('every mark comes back', d.map((n) => n > 0), [true, true, true, true, true])
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/marks-${engine}.png` })

  // The name before the script, and after it, with the shipped font.
  await font(page, null)
  const style = SHIPPED.replace(/(-icon\[name='[a-z0-9-]+'\]::before \{ content: "\\[0-9a-f]+")/g, '$1 / ""')
  for (const [what, html] of [['button', '<button type="button"><insufferable-icon name="mail"></insufferable-icon> Messages</button>'], ['link', '<a href="#x"><insufferable-icon name="mail"></insufferable-icon> Messages</a>'], ['icon alone, labelled on the button', '<button type="button" aria-label="Messages"><insufferable-icon name="mail"></insufferable-icon></button>']]) {
    for (const script of ['', '<script type="module" src="/dist/components/icon.js"></script>']) {
      const got = []
      for (const css of [SHIPPED, style, fixed.css]) {
        await serve(page, css); await blank(html + script); await page.evaluate(() => document.fonts.ready)
        const sel = what === 'link' ? 'a' : 'button'
        got.push({ name: (await nameOf(page, engine, sel)).trim(), shot: await page.locator(sel).screenshot() })
      }
      see(`${what}${script ? ', script' : ', no script'}: names as code points (shipped, override, patched)`, got.map((g) => [...g.name].map((c) => c.codePointAt(0) > 0x7f ? `U+${c.codePointAt(0).toString(16)}` : c).join('')))
      expect('the patched name is the word', got[2].name, 'Messages')
      expect('not a pixel differs', [await pixels(page, got[0].shot, got[1].shot), await pixels(page, got[0].shot, got[2].shot)], [0, 0])
    }
  }
  // Control: a labelled icon keeps its name; the doubled one the document warns of.
  await serve(page, fixed.css); await blank('<button type="button" id="a"><insufferable-icon name="search" aria-label="Search"></insufferable-icon></button><button type="button" id="b"><insufferable-icon name="search" aria-label="Search"></insufferable-icon> Search</button><script type="module" src="/dist/components/icon.js"></script>')
  await page.evaluate(() => customElements.whenDefined('insufferable-icon'))
  expect('a labelled icon alone still names its button', (await nameOf(page, engine, '#a')).trim(), 'Search')
  see('labelled icon beside the word', (await nameOf(page, engine, '#b')).trim())
})

// The warning, from the patched module.
await probe('icon: the warning', async ({ page, blank, expect, see }) => {
  const said = []; page.on('console', (m) => said.push(m.text()))
  await page.route('**/dist/components/icon.js', (r) => r.fulfill({ contentType: 'text/javascript', body: readFileSync(join(fixed.at, 'dist/components/icon.js'), 'utf8') }))
  await blank('<insufferable-icon name="nothing"></insufferable-icon><script type="module" src="/dist/components/icon.js"></script>')
  await page.evaluate(() => customElements.whenDefined('insufferable-icon'))
  see('console', said)
  expect('it says where an app\'s list is', said.some((t) => t.includes('insufferable.config.json')), true)
}, { engines: ['chromium'] })
if (failed) process.exitCode = 1
