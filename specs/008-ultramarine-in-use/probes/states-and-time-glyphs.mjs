// The marks of the kit side by side, and the ink of each measured against its box. node … <folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const [folder] = process.argv.slice(2); mkdirSync(folder, { recursive: true })
const scripts = ['icon', 'tree', 'table', 'calendar'].map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
const html = `${scripts}<style>.r{display:flex;gap:24px;align-items:center;padding:16px;inline-size:max-content}</style><div class="r" id="x">
<select id="sel"><option>Autumn</option></select>
<details id="det" style="inline-size:120px"><summary>Closed</summary></details>
<details open style="inline-size:120px"><summary>Open</summary></details>
<insufferable-tree style="inline-size:120px"><ul><li aria-expanded="true"><span><span>Node</span></span><ul><li><span><span>Leaf</span></span></li></ul></li></ul></insufferable-tree>
<insufferable-table><table><thead><tr><th aria-sort="none"><button>Name</button></th><th aria-sort="ascending"><button>Kg</button></th></tr></thead></table></insufferable-table>
<button class="plain" aria-label="Close" id="close"><insufferable-icon name="x"></insufferable-icon></button>
<label><input type="checkbox" checked> Ticked</label>
<nav aria-label="Breadcrumb"><ol><li><a href="#">Home</a></li><li><a href="#">Fruit</a></li></ol></nav>
<small class="status ok">ok</small><small class="status warn">warn</small><small class="status danger">danger</small><small class="status off">off</small>
</div>`
await probe('glyphs', async ({ page, blank, see }) => {
  for (const scheme of ['light', 'dark']) {
    await page.emulateMedia({ colorScheme: scheme }); await blank(html); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
    await page.locator('#x').screenshot({ path: `${folder}/glyphs-${scheme}.png` })
    if (scheme === 'light') see('marks', await page.evaluate(() => {
      const of = (sel, pseudo) => { const e = document.querySelector(sel); const s = getComputedStyle(e, pseudo); return [sel + (pseudo ?? ''), s.fontSize, s.width, s.height, s.borderRightWidth, s.color] }
      return [of('#sel', '::picker-icon'), of('#det summary', '::before'), of('insufferable-tree li > span', '::before'), of('th[aria-sort] button', '::after'), of('#close insufferable-icon'), of('input[type=checkbox]'), of('nav li', '::after'), of('small.status')]
    }))
  }
}, { engines: ['chromium'], deviceScaleFactor: 3 })
