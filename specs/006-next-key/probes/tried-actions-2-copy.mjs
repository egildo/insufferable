// A copy of the base commit in a folder of its own, with the named patches of notes/elements/ applied and built.
// The shipped files are only read.
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const root = fileURLToPath(new URL('../../..', import.meta.url))
export const SHIPPED = readFileSync(join(root, 'dist/insufferable.css'), 'utf8')
export function copy(...patches) {
  const at = mkdtempSync(join(tmpdir(), 'ins-tried2-'))
  execFileSync('sh', ['-c', `git -C "${root}" archive cda1976 | tar -x -C "${at}"`])
  symlinkSync(join(root, 'node_modules'), join(at, 'node_modules'))
  // Each as it was for that commit: today's icon.patch is made for a later kit.
  for (const name of patches) execFileSync('patch', ['-p1', '-s'], { cwd: at, input: execFileSync('git', ['-C', root, 'show', `b8c6e38:specs/006-next-key/notes/elements/${name}.patch`]) })
  execFileSync('node_modules/.bin/tsc', { cwd: at })
  execFileSync('node', ['scripts/build.mjs'], { cwd: at })
  return { at, css: readFileSync(join(at, 'dist/insufferable.css'), 'utf8') }
}
export const test = (at) => spawnSync('node', ['--test', 'test/*.test.ts'], { cwd: at, encoding: 'utf8' }).stdout.split('\n').filter((l) => /^ℹ (tests|pass|fail)|^✖|GrayText/.test(l.trim())).slice(0, 20)
export const serve = async (page, css) => {
  await page.unroute('**/dist/insufferable.css')
  await page.route('**/dist/insufferable.css', (route) => route.fulfill({ contentType: 'text/css', body: css }))
}
// Chromium's own tree; elsewhere Playwright's reading of the page, which is not the engine's.
export const nameOf = async (page, engine, selector) => {
  if (engine !== 'chromium') return (await page.locator(selector).ariaSnapshot()).match(/"(.*?)"/)?.[1] ?? ''
  const cdp = await page.context().newCDPSession(page)
  const { root: { nodeId } } = await cdp.send('DOM.getDocument')
  const { nodeId: at } = await cdp.send('DOM.querySelector', { nodeId, selector })
  const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId: at, fetchRelatives: false })
  return nodes[0].name?.value ?? ''
}
// Pixels of two shots that differ by more than a quarter of the range in any channel.
export const pixels = (page, a, b) => page.evaluate(async (two) => {
  const [p, q] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }))
  if (p.length !== q.length) return -1
  let n = 0; for (let k = 0; k < p.length; k += 4) if ([0, 1, 2].some((c) => Math.abs(p[k + c] - q[k + c]) > 64)) n++
  return n
}, [a.toString('base64'), b.toString('base64')])
