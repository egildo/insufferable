// The select's arrow and the disclosure's chevron, now and with the icon font's chevron-down. node … <folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const [folder] = process.argv.slice(2); mkdirSync(folder, { recursive: true })
const cure = `select::picker-icon { content: '\\ea5f' / ''; font-family: var(--ins-font-family-icon); color: var(--ins-color-text-2); line-height: 1; block-size: auto; align-self: center }`
const html = (css) => `<meta name="color-scheme" content="light dark"><style>.r{display:flex;gap:16px;align-items:center;padding:16px;inline-size:max-content}${css}</style><div class="r" id="x"><button>Button</button><select><option>Autumn</option><option>Winter</option></select><details style="inline-size:130px"><summary>Method</summary></details></div>`
await probe('marks', async ({ page, blank, see, engine }) => {
  for (const scheme of ['light', 'dark']) for (const [n, css] of [['now', ''], ['cure', cure]]) {
    await page.emulateMedia({ colorScheme: scheme }); await blank(html(css)); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300)
    await page.locator('#x').screenshot({ path: `${folder}/${engine}-${scheme}-${n}.png` })
    see(`${scheme} ${n}`, await page.evaluate(() => { const s = document.querySelector('select'), i = getComputedStyle(s, '::picker-icon'); return { base: CSS.supports('appearance: base-select'), icon: [i.content, i.fontFamily, i.width], width: s.getBoundingClientRect().width, family: getComputedStyle(document.body).getPropertyValue('--ins-font-family-icon') } }))
  }
}, { deviceScaleFactor: 3 })
