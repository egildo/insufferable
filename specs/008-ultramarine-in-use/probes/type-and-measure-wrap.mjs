// The heading cure tried where it could do harm: the pages at 390 px, and a title beside a button.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/type-and-measure-wrap.mjs
import { probe } from '../../006-next-key/probes/browser.mjs'
const cures = { none: '', 'break-word': 'overflow-wrap:break-word', anywhere: 'overflow-wrap:anywhere', hyphens: 'overflow-wrap:break-word;hyphens:auto' }
await probe('wrap', async ({ page, base, blank, see }) => {
  for (const [name, rule] of Object.entries(cures)) {
    const css = rule ? `:where(h1,h2,h3,h4,h5,h6){${rule}}` : ''
    const got = []
    for (const path of ['/specs/005-quince-notebook/study.html', '/examples/app/index.html', '/dev/type.html', '/dev/demo.html']) {
      await page.goto(base + path); if (css) await page.addStyleTag({ content: css }); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(200)
      got.push(await page.evaluate(() => `${document.documentElement.scrollWidth}: ` + [...document.querySelectorAll('h1,h2,h3')].filter((h) => h.offsetHeight).slice(0, 6).map((h) => h.offsetHeight).join(',')))
    }
    see(`${name} pages (study, app, type, demo)`, got)
    await blank(`<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;padding:1rem}header{display:flex;flex-wrap:wrap;gap:8px}h1{margin:0}${css}</style><div lang="it"><header><h1>Amministrazione</h1><button>File</button></header></div>`)
    await page.evaluate(() => document.fonts.ready)
    see(`${name} title in a flex row`, await page.evaluate(() => `page ${document.documentElement.scrollWidth}, h1 ${document.querySelector('h1').offsetWidth}x${document.querySelector('h1').offsetHeight}`))
  }
}, { engines: ['chromium'], viewport: { width: 390, height: 844 } })
