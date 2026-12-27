// The same page and server as ...-break.mjs, with the SECOND batch removed, so that another batch's button stands above the line.
// An `expect` states what happens now. A line that begins `limit` is a break that still works, and the recipe warns of it.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

// The server is borrowed from the first probe's text, so that there is one of it.
const source = readFileSync(new URL('./recipe-let-me-have-it-back-break.mjs', import.meta.url), 'utf8')
const head = source.slice(source.indexOf('const text ='), source.indexOf("await probe("))
const { serve, at, press, hold, names } = await new Function('createServer', 'readFileSync', 'base', `return (async () => {${head.replaceAll('import.meta.url', 'base')}; return { serve, at, press, hold, names } })()`)((await import('node:http')).createServer, readFileSync, new URL('./recipe-let-me-have-it-back-break.mjs', import.meta.url))

await probe('the second batch removed', async ({ page, see, expect, engine }) => {
  const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
  const search = (html) => html.replace('<h1>', '<form action="/find"><input name="q" aria-label="Find" autofocus></form><h1>')
  const other = `Take off: ${names[1]}`
  for (const [name, options, want = `Put back: ${names[2]}`] of [
    ['CONTROL as written', {}],
    ['limit: redirect to /#shelf', { to: () => '/#shelf', edit: (h) => h.replace('<h2>Batches', '<h2 id="shelf">Batches') }, other],
    ['limit: search box with autofocus', { edit: search }, other],
  ]) {
    await serve(async (home, server) => {
      await page.goto('about:blank'); await page.goto(home); await page.focus('#batch-2 button'); await press(page, 'Enter'); await press(page, tab)
      const next = await at(page)
      expect(`${name}: one Tab after removing the jelly`, next, want)
      await press(page, 'Enter'); see(`${name}: then Enter`, { off: server.off })
    }, options)
    await serve(async (home, server) => {
      await page.goto('about:blank'); await page.goto(home); await page.focus('#batch-2 button'); await hold(page, 12)
      see(`${name}: Enter held on Take off jelly`, { posts: server.posts, off: server.off, url: new URL(page.url()).pathname + new URL(page.url()).search })
    }, options)
  }
})
