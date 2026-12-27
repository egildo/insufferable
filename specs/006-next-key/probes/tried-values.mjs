// What the correction of the values patches left untried, beside element-values-lead.mjs, which holds the rows. A fresh
// copy of cda1976 takes each plan's own `git apply` line, then the Escape patch; the page is served the shipped kit, then it.
//   node tried-values.mjs
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { probe } from './browser.mjs'

const root = fileURLToPath(new URL('../../..', import.meta.url)).replace(/\/$/, '')
const patches = join(root, 'specs/006-next-key/elements')
const at = mkdtempSync(join(tmpdir(), 'tried-values-'))
process.on('exit', () => rmSync(at, { recursive: true, force: true }))
execFileSync('sh', ['-c', `git -C "${root}" archive cda1976 | tar -x -C "${at}"`])
symlinkSync(join(root, 'node_modules'), join(at, 'node_modules'))
const run = (cmd, ...args) => execFileSync(cmd, args, { cwd: at, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })
for (const includes of [['*slider*'], ['*listbox*'], ['*combobox*', 'src/keys.ts', 'test/keys.test.ts', 'dev/index.html'], ['*calendar*']])
  run('git', 'apply', ...includes.map((i) => `--include=${i}`), join(patches, 'values.patch'))
run('git', 'apply', join(patches, 'values-escape.patch'))
run('node_modules/.bin/tsc'); run('node', 'scripts/build.mjs')
const tests = run('sh', '-c', 'node --test --test-reporter=tap test/*.test.ts')
console.log(`tests: ${tests.match(/^# pass .*/m)[0]}, ${tests.match(/^# fail .*/m)[0]}`)

for (const [file, text] of [['dist/insufferable.css', ':empty'], ['dist/components/combobox.js', '#gone'], ['dist/components/calendar.js', 'part >= 0']])
  if (!readFileSync(join(at, file), 'utf8').includes(text)) throw new Error(`${text} is not in the served ${file}`)

const served = async (page) => {
  let changed = false
  await page.route(/\/dist\//, (route) => {
    const file = join(at, new URL(route.request().url()).pathname)
    return changed && existsSync(file) ? route.fulfill({ path: file }) : route.continue()
  })
  const pixels = (a, b) => page.evaluate(async ([a, b]) => {
    const read = async (s) => { const i = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }
    const x = await read(a), y = await read(b)
    let n = 0
    for (let i = 0; i < x.length; i += 4) if ([0, 1, 2].some((k) => Math.abs(x[i + k] - y[i + k]) > 1)) n++
    return n
  }, [a.toString('base64'), b.toString('base64')])
  return { pixels, use: (which) => { changed = which } }
}

// The calendar's border now stands on marked days only: in ordinary colours nothing a person sees should move.
await probe('calendar, ordinary colours, under the pointer and the focus', async ({ page, blank, see, expect }) => {
  const { pixels, use } = await served(page)
  await page.clock.setFixedTime(new Date('2026-12-27T12:00:00'))
  const take = async (which, css = '') => {
    use(which)
    await blank(`<style>body{padding:20px}${css}</style><insufferable-calendar value="2026-12-15" min="2026-12-05" previous="P" next="N"></insufferable-calendar><script type="module" src="/dist/components/calendar.js"></script>`)
    await page.waitForSelector('td > button'); await page.mouse.move(700, 600)
    const shot = () => page.locator('insufferable-calendar table').screenshot({ animations: 'disabled' })
    const out = []
    for (const day of ['09', '15', '27', '02']) { await page.hover(`td > button[value="2026-12-${day}"]`); await page.waitForTimeout(300); out.push(await shot()) }
    await page.mouse.move(700, 600)
    await page.focus('td > button[value="2026-12-15"]'); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(300); out.push(await shot())
    await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(300); out.push(await shot())
    return out
  }
  const was = await take(false), again = await take(false), now = await take(true), other = await take(false, 'td > button { padding-inline-start: 3px !important }')
  const differ = async (list) => { const n = []; for (const [i, s] of list.entries()) n.push(await pixels(was[i], s)); return n }
  const noise = await differ(again), changed = await differ(now)
  see('pixels that differ, hovered plain, chosen, today, out of range, focused plain, chosen: [shipped against itself, against changed]', [noise, changed])
  expect('no day differs by more than a few pixels', changed.every((n, i) => n <= noise[i] + 2), true)
  expect('control: a day nudged is seen', (await differ(other)).every((n) => n > 0), true)
})

// slider.md says where the figure stands.
await probe('slider, the figure of the example', async ({ page, blank, expect }) => {
  const { use } = await served(page); use(true)
  const example = readFileSync(join(at, 'src/components/slider.md'), 'utf8').match(/```html\n([\s\S]*?)```/)[1]
  const under = () => page.evaluate(() => document.querySelector('output').getBoundingClientRect().top >= document.querySelector('input').getBoundingClientRect().bottom - 1)
  await blank(example); expect('as written, the figure is under', await under(), true)
  await blank(`<style>p{display:flex;gap:8px}</style>${example}`); expect('in a flex row, under', await under(), false)
})
