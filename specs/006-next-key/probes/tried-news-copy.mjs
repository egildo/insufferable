// A copy of the kit in a folder of its own, with news.patch and then news-toast.patch applied, built and tested there.
// The shipped files are only read. `serve(page)` puts the copy's pages and stylesheet in front of the repository's.
import { execSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../..', import.meta.url)).replace(/\/$/, '')
export const copy = mkdtempSync(join(tmpdir(), 'tried-news-'))
process.on('exit', () => rmSync(copy, { recursive: true, force: true })) // the link to node_modules goes, not what it points to
const sh = (cmd) => execSync(cmd, { cwd: copy, stdio: 'pipe', encoding: 'utf8' })
execSync(`rsync -a --exclude .git --exclude node_modules --exclude specs --exclude figcraft "${root}/" "${copy}/"`)
symlinkSync(join(root, 'node_modules'), join(copy, 'node_modules'))
for (const patch of ['news.patch', 'news-toast.patch']) sh(`git apply "${root}/specs/006-next-key/elements/${patch}"`)
sh('pnpm build')
let out
try { out = sh('pnpm test 2>&1') } catch (e) { out = e.stdout }
export const tests = out.split('\n').filter((l) => /^. (tests|pass|fail) /.test(l))
export const read = (path) => readFileSync(join(copy, path), 'utf8')

export async function serve(page) {
  for (const path of ['dist/insufferable.css', 'dev/toast.html', 'dev/index.html', 'dev/log.html', 'dev/callout.html'])
    await page.route(`**/${path}`, (route) => route.fulfill({ contentType: path.endsWith('css') ? 'text/css' : 'text/html', body: read(path) }))
}
