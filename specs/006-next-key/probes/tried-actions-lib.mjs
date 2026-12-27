// A copy of the base commit with link.patch and button.patch applied, built in a folder of its own. The probe serves
// its stylesheet in place of dist/insufferable.css; the shipped files are only read. `gray` adds the unrun GrayText
// rule of "Button, one that is unavailable" (elements/actions.md), written where the plan says.
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../..', import.meta.url)), notes = new URL('../notes/elements/', import.meta.url)
export const SHIPPED = readFileSync(join(root, 'dist/insufferable.css'), 'utf8')
export function build({ gray = false, test = false } = {}) {
  const copy = mkdtempSync(join(tmpdir(), 'ins-tried-actions-'))
  execFileSync('sh', ['-c', `git -C "${root}" archive cda1976 | tar -x -C "${copy}"`])
  symlinkSync(join(root, 'node_modules'), join(copy, 'node_modules'))
  for (const name of ['link', 'button']) execFileSync('patch', ['-p1', '-s', '-i', fileURLToPath(new URL(`${name}.patch`, notes))], { cwd: copy })
  if (gray) {
    const at = join(copy, 'src/components/button.css'), css = readFileSync(at, 'utf8'), mark = '@media (forced-colors: active) {\n'
    if (!css.includes(mark)) throw new Error('no forced-colors block')
    writeFileSync(at, css.replace(mark, `${mark}    &[aria-disabled='true'] {\n      color: GrayText;\n      border-color: GrayText;\n    }\n\n`))
  }
  execFileSync('node_modules/.bin/tsc', { cwd: copy })
  execFileSync('node', ['scripts/build.mjs'], { cwd: copy })
  const css = readFileSync(join(copy, 'dist/insufferable.css'), 'utf8')
  const tests = test ? spawnSync('node', ['--test', 'test/**/*.test.ts'], { cwd: copy, encoding: 'utf8' }).stdout : ''
  rmSync(copy, { recursive: true })
  return { css, tests }
}
export const serve = async (page, css) => {
  await page.unroute('**/dist/insufferable.css')
  await page.route('**/dist/insufferable.css', (route) => route.fulfill({ contentType: 'text/css', body: css }))
}
// Pixels that differ between two screenshots, counted in the page; -1 for two sizes.
export const differ = (page, a, b) => page.evaluate(async (two) => {
  const [p, q] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }))
  let n = p.length === q.length ? 0 : -1; for (let k = 0; n >= 0 && k < p.length; k += 4) if (Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 12) n++
  return n
}, [a.toString('base64'), b.toString('base64')])
