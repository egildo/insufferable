// A copy of cda1976 with the src hunks of the toolbar, menu and popover patches, in a folder of this run's own.
// Only the browser's /dist/ requests are answered from it; the repository's dist/ stays the "before".
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
export const root = fileURLToPath(new URL('../../..', import.meta.url))

export function copy() {
  const at = mkdtempSync(join(tmpdir(), 'tried-overlays-1-'))
  const run = (cmd, list, o = {}) => execFileSync(cmd, list, { cwd: at, stdio: ['pipe', 'pipe', 'inherit'], maxBuffer: 1e9, ...o })
  run('tar', ['x'], { input: execFileSync('git', ['-C', root, 'archive', 'cda1976'], { maxBuffer: 1e9 }) })
  symlinkSync(join(root, 'node_modules'), join(at, 'node_modules'))
  // notOurs, as written in elements/places.md (the overlay patches import it and do not hold it)
  writeFileSync(join(at, 'src/keys.ts'), readFileSync(join(at, 'src/keys.ts'), 'utf8') + `
export const notOurs = (event: KeyboardEvent) =>
  event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey;
`)
  for (const name of ['toolbar', 'menu', 'popover']) {
    const patch = readFileSync(new URL(`../elements/overlays-${name}.patch`, import.meta.url), 'utf8')
    run('patch', ['-p1', '-s'], { input: patch.split(/^(?=diff --git )/m).filter((part) => part.startsWith('diff --git a/src/')).join('') })
  }
  run('node_modules/.bin/tsc', [])
  run('node', ['scripts/build.mjs'])
  for (const [file, mark] of [['dist/components/toolbar.js', 'isReachable'], ['dist/components/menu.js', '#onBeforetoggle'], ['dist/insufferable.css', 'block-end, block-start']])
    if (!readFileSync(join(at, file), 'utf8').includes(mark)) throw new Error(`the change is not in ${file}`)
  return at
}

const types = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.ttf': 'font/ttf' }
export const serve = async (page, at) => {
  await page.unrouteAll()
  if (!at) return
  await page.route(/\/dist\//, (route) => {
    const file = join(at, new URL(route.request().url()).pathname)
    return existsSync(file) ? route.fulfill({ contentType: types[extname(file)] ?? 'text/plain', body: readFileSync(file) }) : route.fulfill({ status: 404, body: '' })
  })
}
export const script = (names) => names.map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
export const wait = (page, ms = 150) => page.waitForTimeout(ms)
export const focused = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id || a.localName })
export const press = async (page, ...keys) => { for (const k of keys) { await page.keyboard.press(k); await wait(page) } }

// Runs one case on the kit as it is, then with the change, and states both answers.
export const cases = (t, after) => async (what, { html, names = [], size = [1000, 700], run, was, is }) => {
  for (const [when, at, answer] of [['before', null, was], ['after', after, is]]) {
    const errors = []; const hear = (e) => errors.push(e.message)
    t.page.on('pageerror', hear)
    await serve(t.page, at)
    await t.page.setViewportSize({ width: size[0], height: size[1] })
    await t.page.mouse.move(0, size[1] - 1)
    await t.blank(html + script(names))
    await t.page.waitForFunction((all) => all.every((n) => customElements.get(`insufferable-${n}`)), names)
    await t.page.evaluate(() => document.fonts.ready); await wait(t.page, 100)
    const got = await run(t.page, errors)
    if (answer === undefined) t.see(`${when}: ${what}`, got); else t.expect(`${when}: ${what}`, got, answer)
    t.page.off('pageerror', hear)
  }
}
