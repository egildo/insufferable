// The combobox and calendar plans of elements/values.md, followed as a worker would: a copy of cda1976 in a new temp
// folder, the plan's own `git apply` line, the tests, the build. Probes then serve either that copy or the shipped kit.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../..', import.meta.url)).replace(/\/$/, '')
const patches = join(root, 'specs/006-next-key/elements')

export function copy(includes, { then = [] } = {}) {
  const at = mkdtempSync(join(tmpdir(), 'tried-values-'))
  process.on('exit', () => rmSync(at, { recursive: true, force: true }))
  execFileSync('sh', ['-c', `git -C "${root}" archive cda1976 | tar -x -C "${at}"`])
  symlinkSync(join(root, 'node_modules'), join(at, 'node_modules'))
  const run = (cmd, args) => execFileSync(cmd, args, { cwd: at, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  run('git', ['apply', ...includes.map((i) => `--include=${i}`), join(patches, 'values.patch')])
  for (const patch of then) run('git', ['apply', join(patches, patch)])
  run('node_modules/.bin/tsc', [])
  run('node', ['scripts/build.mjs'])
  let tests
  try { tests = run('sh', ['-c', 'node --test --test-reporter=tap test/*.test.ts']) } catch (error) { tests = error.stdout; process.exitCode = 1 }
  console.log(`copy with ${then.join(' ') || 'values.patch only'}: tests ${tests.match(/^# pass .*/m)?.[0]}, ${tests.match(/^# fail .*/m)?.[0]}`)
  return at
}

/** Serves the shipped kit, or the copy once `use(true)`. */
export async function served(page, at) {
  let changed = false
  await page.route(/\/(dist|dev)\//, (route) => {
    const file = join(at, new URL(route.request().url()).pathname)
    return changed && existsSync(file) ? route.fulfill({ path: file }) : route.continue()
  })
  return (which) => { changed = which }
}
export const has = (at, file, text) => readFileSync(join(at, file), 'utf8').includes(text)
