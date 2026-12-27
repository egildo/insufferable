// A fresh copy of the kit with the segmented and choices hunks of elements/answers.patch applied by the plans' own commands, and built.
// `use(page, side)` serves that copy's sheet and dev pages in place of the shipped ones. Nothing in the repository changes.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../..', import.meta.url))
export const copy = mkdtempSync(join(tmpdir(), 'tried-answers-2-'))
export const run = (cmd, args) => execFileSync(cmd, args, { cwd: copy, stdio: 'pipe' }).toString()
run('rsync', ['-a', '--exclude', '.git', '--exclude', 'node_modules', root, './'])
symlinkSync(join(root, 'node_modules'), join(copy, 'node_modules'))
const patch = join(root, 'specs/006-next-key/elements/answers.patch')
run('git', ['apply', '--include=*segmented*', patch])
run('git', ['apply', '--include=*choices*', '--include=*choicerow*', '--include=specs.md', '--include=manual.md', patch])
run('pnpm', ['build'])
const read = (path) => readFileSync(join(copy, path), 'utf8')
if (!/:is\(td, th\) fieldset\.segmented/.test(read('dist/insufferable.css')) || !read('dist/insufferable.css').includes('overflow-wrap: anywhere')) throw new Error('the change is not in the built sheet')

export async function use(page, side) {
  await page.unrouteAll()
  if (side === 'after') for (const file of ['dist/insufferable.css', 'dev/segmented.html', 'dev/choices.html']) await page.route(`**/${file}`, (route) => route.fulfill({ body: read(file), contentType: file.endsWith('.css') ? 'text/css' : 'text/html' }))
}
