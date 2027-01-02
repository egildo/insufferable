// Runs one probe in real browser engines against the repository, served from its root.
//
//   import { probe } from './browser.mjs'
//   await probe('tabs: refusal', async ({ page, base, see, expect, ax }) => {
//     await page.goto(`${base}/dev/tabs.html`)
//     see('stops', await page.evaluate(() => document.querySelectorAll('[role=tab][tabindex="0"]').length))
//     expect('role', await page.getAttribute('insufferable-tabs', 'role'), 'tablist')
//     see('tree', await ax('insufferable-tabs'))
//   }, { engines: ['chromium', 'firefox', 'webkit'], viewport: { width: 390, height: 700 } })
//
// `see` records what happened; `expect` also judges it, and a miss makes the exit code 1.
// `blank(html)` opens a page of your own, with the kit's stylesheet and no script.
// It reads dist/ as built: run `pnpm build` first, once, never from a probe.
// ENGINES=firefox runs that engine alone, so that three commands at once do the three sooner.
// Playwright is not a dependency of the kit: PLAYWRIGHT names a copy, or the one npx keeps is found.
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { existsSync, globSync, mkdirSync, readFileSync, rmdirSync, statSync, utimesSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { extname, join, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'

const root = fileURLToPath(new URL('../../..', import.meta.url))
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.json': 'application/json', '.png': 'image/png' }
const pages = new Map()

function playwright() {
  const found = [process.env.PLAYWRIGHT, ...globSync(join(homedir(), '.npm/_npx/*/node_modules/playwright'))].filter((at) => at && existsSync(at))
  for (const at of found) {
    const library = createRequire(import.meta.url)(at)
    if (['chromium', 'firefox', 'webkit'].every((name) => existsSync(library[name].executablePath()))) return library
  }
  throw new Error('No Playwright with its three browsers. Set PLAYWRIGHT to the folder of a copy.')
}

// Two browsers at once on the whole machine, or SLOTS of them, however many probes are started. A slot is a folder; one untouched for a minute was left by a crash.
async function slot() {
  for (;;) {
    for (let n = 1; n <= (process.env.SLOTS ?? 2); n++) {
      const at = join(tmpdir(), `insufferable-probe-${n}`)
      try {
        mkdirSync(at)
        const beat = setInterval(() => utimesSync(at, new Date(), new Date()), 10_000)
        return () => { clearInterval(beat); rmdirSync(at) }
      } catch (error) {
        if (error.code !== 'EEXIST') throw error
        try { if (Date.now() - statSync(at).mtimeMs > 60_000) rmdirSync(at) } catch {}
      }
    }
    await new Promise((done) => setTimeout(done, 400))
  }
}

export async function probe(title, steps, { engines = ['chromium', 'firefox', 'webkit'], ...context } = {}) {
  const library = playwright()
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://x').pathname)
    const file = normalize(join(root, path))
    if (pages.has(path)) return response.writeHead(200, { 'content-type': 'text/html' }).end(pages.get(path))
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || !existsSync(file) || statSync(file).isDirectory()) return response.writeHead(404).end()
    response.writeHead(200, { 'content-type': types[extname(file)] ?? 'text/plain' }).end(readFileSync(file))
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  const base = `http://127.0.0.1:${server.address().port}`
  try {
    for (const engine of engines.filter((name) => !process.env.ENGINES || process.env.ENGINES.split(',').includes(name))) {
      const free = await slot()
      let browser
      try {
        browser = await library[engine].launch({ timeout: 120_000 })
        console.log(`\n${title} · ${engine} ${browser.version()}`)
        const page = await (await browser.newContext(context)).newPage()
        page.setDefaultTimeout(20_000)
        page.on('pageerror', (error) => { console.log(`  page error: ${error.message}`) })
        const say = (value) => typeof value === 'string' ? value : JSON.stringify(value)
        await steps({
          page, base, engine,
          see: (what, value) => console.log(`  ${what}: ${say(value)}`),
          expect: (what, got, want) => {
            const holds = isDeepStrictEqual(got, want)
            if (!holds) process.exitCode = 1
            console.log(`  ${holds ? 'holds' : 'FAILS'} ${what}: ${say(got)}${holds ? '' : `, expected ${say(want)}`}`)
          },
          ax: (selector) => page.locator(selector).first().ariaSnapshot(),
          blank: async (html, { css = true } = {}) => {
            pages.set('/blank.html', `<!doctype html><html lang="en"><meta charset="utf-8"><title>probe</title>${css ? '<link rel="stylesheet" href="/dist/insufferable.css">' : ''}${html}`)
            await page.goto(`${base}/blank.html`)
          },
        })
      } catch (error) {
        process.exitCode = 1
        console.log(`  STOPPED ${error.message.split('\n')[0]}`)
      } finally {
        await browser?.close()
        free()
      }
    }
  } finally {
    server.closeAllConnections()
    server.close()
  }
}
