// What every check of a recipe needs: the page's blocks as printed, a small server of its own, and Back to a page kept alive.
//
//   import { keptAlive, printed, probe, serve, settles } from './lib.mjs'
//   const { html: [form], wrong: [mistake] } = printed('sent-twice')
//   const server = await serve(({ method, path, body }) => method === 'POST' ? { status: 303, headers: { location: '/saved' } } : form)
//   await probe('sent twice', async ({ page, blank, expect }) => {
//     await blank(form, { css: false })            // or page.goto(server.at + '/batches'), when sending, Back or reload must be real
//     expect('focus', await settles(() => page.evaluate(() => document.activeElement.id), 'name'), 'name')
//   })
//   server.close()
//
// ENGINES=chromium node <check>   while you write: one engine. Finish without it, in all three.
// RECIPES=<folder> node <check>   reads the pages from a copy, so that a sample can be broken there and the page left alone.
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'
import { probe as run } from '../../006-next-key/probes/browser.mjs'

const recipes = resolve(process.env.RECIPES ?? fileURLToPath(new URL('../../../docs/recipes', import.meta.url)))
process.env.SLOTS ??= '4'

export const probe = (title, steps, options) => run(title, steps, { engines: process.env.ENGINES?.split(','), ...options })

/** The blocks of a page, by the word after the fence; `under` gives those below one heading, right and wrong together. */
export const printed = (name) => {
  const text = readFileSync(`${recipes}/${name}.md`, 'utf8')
  const blocks = (kind, from = text) => [...from.matchAll(new RegExp(`^\`\`\`${kind}\\n([\\s\\S]*?)^\`\`\``, 'gm'))].map((found) => found[1])
  const under = (title) => {
    const part = text.split(/^##+ /m).find((piece) => piece.startsWith(`${title}\n`))
    if (!part) throw new Error(`${name}: no heading “${title}”`)
    return blocks('\\w+(?: wrong)?', part)
  }
  return { text, html: blocks('html'), wrong: blocks('html wrong'), js: blocks('js'), css: blocks('css'), under }
}

/** A server that answers with what `answer` gives: a page, or { status, headers, body }. `log` holds what was asked, as “POST /batches”. */
export async function serve(answer) {
  const log = []
  const server = createServer((request, response) => {
    let body = ''
    request.on('data', (chunk) => { body += chunk })
    request.on('end', async () => {
      const { pathname: path, searchParams: query } = new URL(request.url, 'http://x')
      if (path === '/favicon.ico') return response.writeHead(404).end()
      log.push(`${request.method} ${path}`)
      const given = await answer({ method: request.method, path, query, body, request })
      const { status = 200, headers = {}, body: page = '' } = typeof given === 'string' ? { body: given } : given
      response.writeHead(status, { 'content-type': 'text/html; charset=utf-8', ...headers }).end(page)
    })
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  return { at: `http://127.0.0.1:${server.address().port}`, log, close: () => { server.closeAllConnections(); server.close() } }
}

/** Reads until it gets what is wanted, for two seconds at most, and returns the last thing read. For what must NOT happen, wait a fixed moment and then look. */
export async function settles(read, want, ms = 2000) {
  const end = Date.now() + ms
  for (;;) {
    const got = await Promise.resolve().then(read).catch((error) => `${error.message.split('\n')[0]}`)
    if (isDeepStrictEqual(got, want) || Date.now() > end) return got
    await new Promise((done) => setTimeout(done, 25))
  }
}

/** Playwright switches off the store that keeps the last page alive for Back. This runs the steps in a Chromium that has it; the other engines cannot be asked. */
export async function keptAlive({ page, engine }, steps) {
  if (engine !== 'chromium') return
  const browser = await page.context().browser().browserType().launch({ channel: 'chromium', ignoreDefaultArgs: ['--disable-back-forward-cache'] })
  try { await steps(await browser.newPage()) } finally { await browser.close() }
}
