// shared, tried on a fresh copy: what element-shared-lead.mjs does not reach. That probe (`--built`) holds the ring,
// `hidden`, paper, keys, names, the command's type and the frame; this one holds that the changes are in the files the
// browser loads, the manual's new snippets as written, and the starter page `init` writes.
// Run in a copy of the kit with the patches applied and built, from its root:
//   node specs/006-next-key/probes/tried-shared.mjs
// It fails on cda1976, which is its control.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { probe } from './browser.mjs'

const root = fileURLToPath(new URL('../../..', import.meta.url))
const manual = readFileSync(`${root}manual.md`, 'utf8')
rmSync(`${root}tried-starter`, { recursive: true, force: true })
execFileSync('node', ['scripts/cli.mjs', 'init', 'tried-starter'], { cwd: root })
execFileSync('node', ['scripts/cli.mjs', 'build', 'tried-starter/insufferable.config.json'], { cwd: root })

await probe('the files the browser loads', async ({ page, base, expect }) => {
  await page.goto(`${base}/dev/index.html`)
  const has = await page.evaluate(async () => {
    const t = async (p) => (await fetch(p)).text()
    const css = await t('/dist/insufferable.css')
    return {
      layer: css.includes('@layer ins.tokens, ins.base, ins.components, ins.last;'),
      hidden: css.includes("[hidden]:not([hidden='until-found' i])"),
      paper: /@media print \{\s*pre \{/.test(css),
      notOurs: (await t('/dist/keys.js')).includes('notOurs'),
      frame: (await t('/dev/page.js')).includes('DOMParser'),
    }
  })
  expect('in the built files', has, { layer: true, hidden: true, paper: true, notOurs: true, frame: true })
})

await probe('manual: Copy, Clear, one more, Tomorrow', async ({ page, blank, expect }) => {
  const copy = /```js\n(\s*const copy = [\s\S]*?)```/.exec(manual)?.[1]
  expect('the manual has the sample', !!copy, true)
  if (!copy) return
  await blank(`<code id="t">quince-42</code> <p role="status" id="s"></p> <input type="number" id="n" min="0" max="2" value="1">
    <insufferable-combobox><input id="c" list="v" aria-label="Fruit"><datalist id="v"><option value="Quince"></datalist></insufferable-combobox>
    <script type="module" src="/dist/components/combobox.js"></script>`)
  await page.waitForFunction(() => customElements.get('insufferable-combobox'))
  const run = (clipboard) => page.evaluate(async ([code, clipboard]) => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: clipboard === 'none' ? undefined : { writeText: (x) => clipboard === 'yes' ? Promise.resolve(window.took = x) : Promise.reject(new Error('no')) } })
    getSelection().removeAllRanges(); s.textContent = ''
    await new Function(`${code}; return copy`)()(t, s)
    return [s.textContent.slice(0, 10), String(getSelection())]
  }, [copy, clipboard])
  expect('taken', await run('yes'), ['Copied', ''])
  expect('refused: the text is selected', await run('refused'), ['Not copied', 'quince-42'])
  expect('no clipboard, as on plain HTTP: the text is selected', await run('none'), ['Not copied', 'quince-42'])
  const open = (bubbles) => page.evaluate(async (bubbles) => {
    const list = () => !!document.querySelector('[role=listbox]:popover-open')
    c.blur(); c.value = 'Qu'; let heard = 0; const hear = () => heard++
    document.addEventListener('input', hear)
    c.value = ''; c.dispatchEvent(new Event('input', { bubbles })); c.focus()
    await new Promise((r) => setTimeout(r, 50)); document.removeEventListener('input', hear)
    const was = list(); c.blur(); await new Promise((r) => setTimeout(r, 50))
    return [was, heard]
  }, bubbles)
  const [loud, quiet] = [await open(true), await open(false)]
  expect('beside a combobox: bubbling opens the list, the quiet event does not', [loud[0], quiet[0], quiet[1]], [true, false, 0])
  expect('one more stops at the limit', await page.evaluate(() => { n.stepUp(); n.stepUp(); n.stepUp(); return n.value }), '2')
  const day = await page.evaluate(async () => {
    const { addDays } = await import('/dist/dates.js')
    const d = new Date('2026-12-27T00:30:00+01:00'), p = (x) => String(x).padStart(2, '0')
    return [addDays(`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, 1), d.toISOString().slice(0, 10)]
  })
  expect('half past midnight in Rome: tomorrow is the 28th, and toISOString says the 26th', day, ['2026-12-28', '2026-12-26'])
}, { timezoneId: 'Europe/Rome' })

await probe('starter: the page init writes', async ({ page, base, expect }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errors.push(`${r.status()} ${new URL(r.url()).pathname}`) })
  await page.goto(`${base}/tried-starter/index.html`); await page.waitForTimeout(300)
  expect('a main region', await page.locator('main').count(), 1)
  await page.locator('main button, body > p button').first().click()
  expect('its first button does something', await page.locator('dialog[open]').count(), 1)
  if (await page.locator('dialog[open]').count()) await page.keyboard.press('Escape')
  await page.getByRole('tab', { name: 'Pear' }).click()
  expect('the second tab opens', await page.locator('#pear').isVisible(), true)
  await page.evaluate(() => { const f = document.createElement('form'); f.append(...document.body.childNodes); document.body.append(f) })
  await page.waitForTimeout(100)
  await page.getByRole('tab', { name: 'Apple' }).click()
  expect('copied into a form, a tab still opens', await page.locator('#apple').isVisible(), true)
  expect('nothing missing and no error', errors, [])
})
process.on('exit', () => existsSync(`${root}tried-starter`) && rmSync(`${root}tried-starter`, { recursive: true, force: true }))
