// The second look at elements/records.md. It lays the seven patches on a fresh copy of cda1976, builds it, runs the kit's tests
// and the plan's three exit probes there, and then tries what was corrected after the first trials and nobody had run.
// The kit as shipped is the control. Run: node specs/006-next-key/probes/tried-records.mjs
import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { probe as shipped } from './browser.mjs'

const root = fileURLToPath(new URL('../../..', import.meta.url))
const copy = mkdtempSync(join(tmpdir(), 'tried-records-'))
process.on('exit', () => rmSync(copy, { recursive: true, force: true }))
const names = ['table-membership', 'table-sorting', 'table-grid', 'table-headings', 'card', 'empty', 'chips']
const run = (command, args) => execFileSync(command, args, { cwd: copy, stdio: 'inherit' })
run('sh', ['-c', `git -C "${root}" archive cda1976 | tar -x -C "${copy}"`])
symlinkSync(join(root, 'node_modules'), join(copy, 'node_modules'))
run('git', ['init', '-q'])
for (const name of names) run('git', ['apply', join(root, `specs/006-next-key/elements/records-${name}.patch`)])
run('pnpm', ['build'])
if (!readFileSync(join(copy, 'dist/insufferable.css'), 'utf8').match(/& > ul\.chips|\.card > ul\.chips/)) throw new Error('the patch is not in the built file')
run('pnpm', ['typecheck'])
run('pnpm', ['test'])
const probes = 'specs/006-next-key/probes'
mkdirSync(join(copy, probes), { recursive: true })
for (const file of ['browser.mjs', 'element-records-table.mjs', 'element-records-table-diffs.mjs', 'element-records-pages.mjs', 'element-records-chips.mjs']) cpSync(join(root, probes, file), join(copy, probes, file))
run('node', [`${probes}/element-records-table.mjs`, 'membership', 'sorting', 'grid'])
run('node', [`${probes}/element-records-pages.mjs`, ...names])
run('node', [`${probes}/element-records-chips.mjs`, 'chips'])
const { probe: patched } = await import(pathToFileURL(join(copy, probes, 'browser.mjs')))

const script = [...readFileSync(join(copy, 'src/components/chips.md'), 'utf8').matchAll(/```js\n([\s\S]*?)```/g)][0][1]
const chip = (value) => `<li>${value} <button type="button" commandfor="c" command="--remove" value="${value}" aria-label="${value}">x</button></li>`

for (const [kit, probe] of [['patched', patched], ['shipped', shipped]]) {
  const after = kit === 'patched'
  await probe(`records, second look: ${kit}`, async ({ page, base, blank, engine, expect }) => {
    const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
    const focus = () => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'page' : e.getAttribute('aria-label') ?? e.id ?? e.localName })

    // table.md: "if the column was the last it passes the grid by, and Shift+Tab enters" (Chromium, a query on the last column).
    if (engine === 'chromium') {
      await page.setViewportSize({ width: 900, height: 700 })
      await blank(`<style>@media (width < 600px) { tr > :nth-child(2) { display: none } }</style><button id="before">b</button><insufferable-table grid><table aria-label="Orders"><thead><tr><th>A</th><th>B</th></tr></thead><tbody><tr><td><a href="#1" id="a1">1</a></td><td><a href="#2" id="a2">2</a></td></tr></tbody></table></insufferable-table><button id="end">e</button>`)
      await page.addScriptTag({ url: '/dist/components/table.js', type: 'module' }); await page.waitForTimeout(150)
      await page.focus('#a2'); await page.setViewportSize({ width: 390, height: 700 }); await page.waitForTimeout(200)
      await page.keyboard.press('Shift+Tab'); await page.waitForTimeout(60)
      expect('last column hidden under her: Shift+Tab enters the grid', await page.evaluate(() => !!document.activeElement.closest('table')), after)
      await page.setViewportSize({ width: 900, height: 700 })
    }

    // chips.md: an app that draws the list again, keeping its id. The script is the document's, in both rounds.
    const list = `<ul class="chips" id="c" aria-label="Fruit">${['a', 'b', 'c'].map(chip).join('')}</ul>`
    const redraw = async (code) => {
      await blank(`${list}<input id="add"><script>const field = document.getElementById('add'); const remove = (value) => { const next = document.getElementById('c').cloneNode(true); next.querySelector('button[value=' + value + ']').closest('li').remove(); document.getElementById('c').replaceWith(next) }</script><script>${code}</script>`)
      await page.locator('[aria-label=b]').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(100)
      return focus()
    }
    if (after) {
      expect("the document's script, the list drawn again: focus on the next chip", await redraw(script), 'c')
      expect('  reading the old list instead (control)', (await redraw(script.replace('document.getElementById(list.id)', 'list'))) === 'c', false)
    }

    // The specimens: after the last chip, somewhere to stand.
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto(`${base}/dev/card.html`); await page.waitForTimeout(250)
    await page.locator('#rule-2 button').focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(60)
    expect('card page, a rule\'s only chip removed: focus, errors', [await page.evaluate(() => document.activeElement.textContent.trim().slice(0, 40)) === '.envelope .name', errors], [after, []])
  }, { viewport: { width: 900, height: 700 } })
}
