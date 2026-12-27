// Two follow-ups to recipe-did-it-take-wire.mjs, for one dropped form post.
// Chromium: does a connection opened ahead and never used count as one the post can be resent from?
// Firefox: why is a post on a brand new connection sent ten times? `MOZ_LOG=nsHttp:5 MOZ_LOG_FILE=/somewhere/ff.log` keeps its reasons.
import { createServer } from 'node:http'
import { probe } from './browser.mjs'

let arrivals = []
const server = createServer((request, response) => {
  const socket = request.socket
  socket.nth = (socket.nth ?? 0) + 1
  request.resume()
  request.on('end', () => {
    if (request.method === 'POST') { arrivals.push({ nth: socket.nth, age: Date.now() - socket.born }); return socket.destroy() }
    response.writeHead(200, { 'content-type': 'text/html', connection: 'close' }).end('<!doctype html><title>t</title><link rel="icon" href="data:,"><form method="post" action="/save"><button>Save</button></form>')
  })
})
let opened = 0
server.on('connection', (socket) => { socket.born = Date.now(); opened++ })
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const at = `http://127.0.0.1:${server.address().port}`

await probe('did it take: a connection opened ahead', async ({ page, engine, see, expect }) => {
  for (const ahead of engine === 'firefox' ? [false] : [false, true]) {
    await page.goto(`${at}/`)
    await page.waitForTimeout(1000)
    const before = opened
    if (ahead) await page.evaluate((href) => document.head.append(Object.assign(document.createElement('link'), { rel: 'preconnect', href })), at)
    await page.waitForTimeout(2000)
    see('connections opened by the preconnect', opened - before)
    arrivals = []
    await page.click('button', { noWaitAfter: true })
    await page.waitForTimeout(3000)
    if (!ahead) expect('a fresh connection: arrivals', arrivals.length, engine === 'firefox' ? 10 : 1)
    see(ahead ? 'opened ahead' : 'fresh', { arrivals: arrivals.length, placeOnConnection: arrivals.map((a) => a.nth).join(','), connectionAgeMs: arrivals.map((a) => a.age).join(',') })
  }
}, { engines: (process.env.ENGINE ?? 'chromium,firefox').split(',') })
server.closeAllConnections(); server.close()
