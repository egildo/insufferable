// A copy of the kit in a folder of its own, with the field and choice hunks of elements/answers.patch applied and built, as the plans' commands write them.
// `use(page, side)` serves that copy's sheet and pages in place of the shipped ones. Nothing in the repository changes.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../..', import.meta.url))
export const copy = mkdtempSync(join(tmpdir(), 'tried-answers-'))
process.on('exit', () => rmSync(copy, { recursive: true, force: true }))
const run = (cmd, args) => execFileSync(cmd, args, { cwd: copy, stdio: 'pipe' })
run('rsync', ['-a', '--exclude', '.git', '--exclude', 'node_modules', '--exclude', 'specs', '--exclude', 'figcraft', root, './'])
symlinkSync(join(root, 'node_modules'), join(copy, 'node_modules'))
const patch = join(root, 'specs/006-next-key/elements/answers.patch')
run('git', ['apply', '--include=*field*', '--include=dev/demo.html', '--include=examples/app/index.html', patch])
run('git', ['apply', '--include=*choice.*', patch])
run('pnpm', ['build'])
const read = (path) => readFileSync(join(copy, path), 'utf8')
if (!read('dist/insufferable.css').includes('[role=radiogroup][aria-invalid=true] *')) throw new Error('the change is not in the built sheet')

const files = ['dist/insufferable.css', 'dev/demo.html', 'dev/field.html', 'dev/choice.html', 'examples/app/index.html']
export async function use(page, side) {
  await page.unrouteAll()
  if (side === 'after') for (const file of files) await page.route(`**/${file}`, (route) => route.fulfill({ body: read(file), contentType: file.endsWith('.css') ? 'text/css' : 'text/html' }))
}

export const still = '* { transition: none !important; caret-color: transparent !important }'
export const differ = (page, a, b) => page.evaluate(async (two) => {
  const [p, q] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }))
  let n = Math.abs(p.length - q.length) / 4; for (let k = 0; k < Math.min(p.length, q.length); k += 4) if (Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 60) n++
  return n
}, [a.toString('base64'), b.toString('base64')])
