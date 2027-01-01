// Which way does the chevron of an open and a closed tree row point, left to right and right to left? Read from the pixels.
// tree.md: the chevron is "turned down when its node is open and mirrored right to left".
import { probe } from './browser.mjs'
const html = `<script type="module" src="/dist/components/tree.js"></script><style>body{margin:20px;zoom:3}insufferable-tree{display:block;inline-size:200px}</style>
<insufferable-tree aria-label="S"><ul><li id="open" aria-expanded="true"><span><span>Open</span></span><ul><li><span><span>Child</span></span></li></ul></li><li id="shut" aria-expanded="false"><span><span>Shut</span></span><ul><li><span><span>Child</span></span></li></ul></li></ul></insufferable-tree>`
await probe('tree chevron', async ({ page, blank, see, expect }) => {
  for (const dir of ['ltr', 'rtl']) {
    await blank(html); await page.evaluate((d) => { document.documentElement.dir = d }, dir); await page.waitForTimeout(400)
    for (const id of ['open', 'shut']) {
      const row = await page.locator(`#${id} > span`).boundingBox()
      const pad = await page.evaluate((id) => { const s = getComputedStyle(document.querySelector(`#${id} > span`)); return [parseFloat(s.paddingInlineStart), parseFloat(getComputedStyle(document.querySelector(`#${id} > span`), '::before').inlineSize)] }, id)
      const z = 3, start = (pad[0] - 2) * z, size = (pad[1] + 4) * z
      const shot = await page.screenshot({ clip: { x: dir === 'ltr' ? row.x + start : row.x + row.width - start - size, y: row.y, width: size, height: row.height } })
      const points = await page.evaluate(async (b64) => {
        const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode()
        const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0)
        const d = g.getImageData(0, 0, c.width, c.height).data; const ink = []
        for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (Math.abs(d[(y * c.width + x) * 4] - d[0]) > 60) ink.push([x, y])
        const xs = ink.map((p) => p[0]), ys = ink.map((p) => p[1]); const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
        const tall = y1 - y0 > x1 - x0 // a chevron to a side is taller than wide
        const [u, v, a, b] = tall ? [1, 0, y0, y1] : [0, 1, x0, x1] // u: along the arms, v: the way it points
        const mean = (from, to) => { const s = ink.filter((p) => p[u] >= a + (b - a) * from && p[u] <= a + (b - a) * to); return s.reduce((t, p) => t + p[v], 0) / s.length }
        const apex = mean(0.4, 0.6) - mean(0, 0.15)
        return tall ? (apex > 0 ? 'right' : 'left') : (apex > 0 ? 'down' : 'up')
      }, shot.toString('base64'))
      const want = id === 'open' ? 'down' : dir === 'ltr' ? 'right' : 'left'
      expect(`${dir} ${id} row: the chevron points`, points, want)
    }
  }
})
