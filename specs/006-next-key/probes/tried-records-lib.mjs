// A patched copy of cda1976 with the four patches under trial (table headings, card, empty, chips), built in a
// new folder of its own. patched(page, base) serves its stylesheet and its dev pages in place of the shipped ones;
// without the call a probe sees the kit as shipped, which is the control. Nothing shipped is touched.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../..', import.meta.url))
export const copy = mkdtempSync(join(tmpdir(), 'tried-records-'))
process.on('exit', () => rmSync(copy, { recursive: true, force: true }))
const run = (command, args, cwd = copy) => execFileSync(command, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] })
run('sh', ['-c', `git -C "${root}" archive cda1976 | tar -x -C "${copy}"`])
symlinkSync(join(root, 'node_modules'), join(copy, 'node_modules'))
run('git', ['init', '-q'])
for (const name of ['table-headings', 'card', 'empty', 'chips']) run('git', ['apply', join(root, `specs/006-next-key/elements/records-${name}.patch`)])
run('pnpm', ['build'])
export const file = (path) => readFileSync(join(copy, path), 'utf8')
if (!file('dist/insufferable.css').includes('th:not(:where([scope=row]))')) throw new Error('the patch is not in the built file')

export async function patched(page, base, on = true) {
  await page.unrouteAll()
  if (!on) return
  await page.route(`${base}/dist/insufferable.css`, (route) => route.fulfill({ contentType: 'text/css', body: file('dist/insufferable.css') }))
  await page.route(`${base}/dev/*.html`, (route) => route.fulfill({ contentType: 'text/html', body: file(new URL(route.request().url()).pathname.slice(1)) }))
}
