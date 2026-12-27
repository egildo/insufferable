// news: the corrections made after the two trials, on a copy of cda1976 with news.patch and news-toast.patch applied and built.
// Each is held against what it replaces. Run: node specs/006-next-key/probes/tried-news.mjs
import { execSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { probe } from './browser.mjs'

const root = fileURLToPath(new URL('../../..', import.meta.url)).replace(/\/$/, '')
const copy = mkdtempSync(join(tmpdir(), 'tried-news-fixed-'))
process.on('exit', () => rmSync(copy, { recursive: true, force: true }))
const sh = (cmd) => execSync(cmd, { cwd: copy, stdio: 'pipe', encoding: 'utf8' })
sh(`git -C "${root}" archive cda1976 | tar -x -C .`)
symlinkSync(join(root, 'node_modules'), join(copy, 'node_modules'))
sh(`git init -q && git apply "${root}/specs/006-next-key/elements/news.patch" "${root}/specs/006-next-key/elements/news-toast.patch"`)
sh('pnpm build')
const read = (path) => readFileSync(join(copy, path), 'utf8')
const serve = async (page, paths) => { for (const path of paths) await page.route(`**/${path}`, (r) => r.fulfill({ contentType: path.endsWith('css') ? 'text/css' : 'text/html', body: read(path) })) }
const CSS = 'dist/insufferable.css'
if (!read(CSS).includes('@media print, (forced-colors: active) {\n      &:not(.off)')) throw new Error('the built sheet lacks the change')

await probe('status: filled only where grounds are not drawn', async ({ page, blank, expect }) => {
  const width = () => page.$eval('small', (e) => getComputedStyle(e).borderTopWidth)
  const html = '<p id="p">File <small class="status ok">Synced</small> end</p>'
  for (const [name, patched] of [['today', false], ['patched', true]]) {
    if (patched) await serve(page, [CSS])
    await blank(html)
    expect(`${name}, screen: border`, await width(), '2px')
    expect(`${name}, screen: the lone word is in the text`, await page.$eval('#p', (e) => e.innerText), 'File Synced end')
    await page.emulateMedia({ media: 'print' })
    expect(`${name}, print: border`, await width(), patched ? '4px' : '2px')
    await page.emulateMedia({ media: 'screen', forcedColors: 'active' })
    expect(`${name}, forced colours: border`, await width(), patched ? '4px' : '2px')
    await page.emulateMedia({ forcedColors: 'none' })
  }
})

await probe('log: dev/log.html has one edge', async ({ page, base, see, expect }) => {
  const edges = async () => {
    await page.goto(`${base}/dev/log.html`)
    await page.evaluate(() => document.fonts.ready)
    return page.$$eval('.narrow ol.log > li', (all) => all.map((li) => Math.round(li.querySelector('span').getBoundingClientRect().left - li.getBoundingClientRect().left)))
  }
  await serve(page, [CSS, 'dev/log.html'])
  const kept = await edges() // the repository's page.css, which still has its own rule
  expect('control, with today’s page.css: more than one edge', new Set(kept).size > 1, true)
  await serve(page, ['dev/page.css'])
  const got = await edges()
  see('edges', got)
  expect('patched: one edge', new Set(got).size, 1)
})

// The document's script against the one the trial received, under a fast stream.
const NEW = read('src/components/log.md').match(/```js\n([\s\S]*?)```/)[1]
const OLD = NEW.replace(/const follow = \(\) => \{[\s\S]*?\n\};/, 'const follow = () => { if (atEnd) box.scrollTop = box.scrollHeight; };')
if (OLD === NEW) throw new Error('the old script could not be rebuilt')
await probe('log: a reader gets away from a fast stream', async ({ page, blank, see, expect }) => {
  const engine = page.context().browser().browserType().name()
  for (const [name, script] of [['as received', OLD], ['patched', NEW]]) {
    await blank(`<style>#run { block-size: 300px; overflow: auto }</style><div id="run" role="log" aria-live="off" aria-label="Print run" tabindex="0"><ol class="log"></ol></div><script>{ ${script}
      window.box = box; window.add = (n = 1) => { for (let i = 0; i < n; i++) { box.querySelector('ol').insertAdjacentHTML('beforeend', '<li><time datetime="10:43">10:43</time> <span>Printed a label</span></li>'); follow() } }
      window.gap = () => box.scrollHeight - box.scrollTop - box.clientHeight }</script>`)
    await page.evaluate(() => add(60)); await page.waitForTimeout(300)
    const b = await page.locator('#run').boundingBox()
    await page.mouse.move(b.x + 50, b.y + 50)
    let got = 0
    for (let k = 0; k < 10; k++) {
      await page.evaluate(() => { box.scrollTop = 1e7 }); await page.waitForTimeout(150); await page.evaluate(() => add()); await page.waitForTimeout(150)
      await page.evaluate(() => { window.timer = setInterval(() => add(), 16) })
      await page.waitForTimeout(100)
      for (let i = 0; i < 5; i++) { await page.mouse.wheel(0, -8); await page.waitForTimeout(30) }
      await page.waitForTimeout(400)
      await page.evaluate(() => clearInterval(timer)); await page.waitForTimeout(150)
      got += await page.evaluate(() => gap() > 2)
    }
    see(`${name}, a line every 16 ms: of ten tries she got away in`, got)
    if (engine === 'chromium') expect(`${name}: she can leave`, got > 7, name === 'patched')
    await page.evaluate(() => { box.scrollTop = 1e7 }); await page.waitForTimeout(150)
    await page.evaluate(() => { add(); box.style.blockSize = '200px' }); await page.waitForTimeout(150)
    expect(`${name}: a box that shrinks as a line lands stays at the end`, await page.evaluate(() => gap() < 2), true)
  }
}, { viewport: { width: 600, height: 500 } })

await probe('callout: an empty status in a column with a gap', async ({ page, blank, expect }) => {
  const apart = async (middle) => { await blank(`<div style="display:flex;flex-direction:column;gap:16px"><p id="a" style="margin:0">A</p>${middle}<p id="b" style="margin:0">B</p></div>`); return page.evaluate(() => b.getBoundingClientRect().top - a.getBoundingClientRect().bottom) }
  expect('control, without it', Math.round(await apart('')), 16)
  expect('with it: one gap more', Math.round(await apart('<div role="status"></div>')), 32)
})
