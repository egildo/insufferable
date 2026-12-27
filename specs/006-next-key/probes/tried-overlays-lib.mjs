// Shared by tried-overlays-*.mjs. "before" is the shipped dist/; "after" is the same page with a style element in the
// components layer and, for modules, copies compiled from a patched archive of the base in a folder of this run's own.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = fileURLToPath(new URL('../../..', import.meta.url))

// Compiles src/ of cda1976 with the named overlays patches, and returns the dist folder.
export function patched(...names) {
  const at = mkdtempSync(join(tmpdir(), 'tried-overlays-'))
  process.on('exit', () => rmSync(at, { recursive: true, force: true }))
  const run = (cmd, args, input) => execFileSync(cmd, args, { cwd: at, input, maxBuffer: 1e9, stdio: ['pipe', 'pipe', 'inherit'] })
  run('tar', ['x'], execFileSync('git', ['-C', root, 'archive', 'cda1976'], { maxBuffer: 1e9 }))
  symlinkSync(join(root, 'node_modules'), join(at, 'node_modules'))
  writeFileSync(join(at, 'src/keys.ts'), readFileSync(join(at, 'src/keys.ts'), 'utf8') + `
export const notOurs = (event: KeyboardEvent) =>
  event.defaultPrevented || event.isComposing || event.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey;
`)
  for (const name of names) run('patch', ['-p1', '-s'], readFileSync(new URL(`../elements/overlays-${name}.patch`, import.meta.url)))
  run('node_modules/.bin/tsc', [])
  console.log(`patched ${names.join('+')}: ${at}`)
  return join(at, 'dist')
}

// Opens a page of our own. `dist` swaps the modules, `css` goes into the components layer.
export async function open(t, html, { modules = [], dist, css = '', size = [1000, 700] } = {}) {
  const { page, blank } = t
  await page.unrouteAll()
  if (dist) await page.route(/\/dist\/.*\.js$/, (route) => route.fulfill({ contentType: 'text/javascript', body: readFileSync(join(dist, new URL(route.request().url()).pathname.slice('/dist/'.length))) }))
  await page.setViewportSize({ width: size[0], height: size[1] })
  await page.mouse.move(0, size[1] - 1)
  await blank(`<style>@layer ins.components { ${css} }</style>${html}${modules.map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')}`)
  await page.waitForFunction((all) => all.every((n) => customElements.get(`insufferable-${n}`)), modules)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(60)
}

export const press = async (page, ...keys) => { for (const k of keys) { await page.keyboard.press(k); await page.waitForTimeout(150) } }
export const focused = (page) => page.evaluate(() => { const a = document.activeElement; return a === document.body ? 'body' : a.id || a.localName })
