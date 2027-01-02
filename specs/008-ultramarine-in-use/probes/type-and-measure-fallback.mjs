// How much wider is what stands in for Archivo and Plex while they are away, and does a measured stand-in keep the lines?
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/type-and-measure-fallback.mjs
import { probe } from '../../006-next-key/probes/browser.mjs'
const text = 'Quinces are hard and sour raw, and turn rose-red and fragrant when cooked long. In Spain the paste is membrillo, eaten with Manchego.'
await probe('fallback widths', async ({ page, blank, see }) => {
  await blank('<body>')
  await page.evaluate(() => Promise.all(['400 16px Archivo', '500 29px "IBM Plex Serif"'].map((f) => document.fonts.load(f))))
  see('widths, px', await page.evaluate((text) => {
    const c = document.createElement('canvas').getContext('2d')
    const w = (font) => { c.font = font; return +c.measureText(text).width.toFixed(0) }
    return { archivo: w('400 16px Archivo'), systemUi: w('400 16px system-ui'), arial: w('400 16px Arial'), helvetica: w('400 16px Helvetica'), plex: w('500 29px "IBM Plex Serif"'), uiSerif: w('500 29px ui-serif'), georgia: w('500 29px Georgia') }
  }, text))
}, { engines: ['chromium', 'firefox', 'webkit'] })
// The app page with no house face, with and without a stand-in cut to Archivo's width.
const stand = `@font-face{font-family:'Archivo Stand-in';src:local('Arial');size-adjust:98%}
body{font-family:Archivo,'Archivo Stand-in',system-ui,sans-serif}`
await probe('stand-in', async ({ page, base, see }) => {
  const heights = () => page.evaluate(() => [...document.querySelectorAll('#recipes p, #recipes li')].map((e) => e.getBoundingClientRect().height))
  await page.goto(`${base}/examples/app/index.html`); await page.evaluate(() => document.fonts.ready); see('with Archivo', await heights())
  await page.route(/\.woff2$/, (r) => r.abort())
  await page.goto(`${base}/examples/app/index.html?b`); await page.waitForTimeout(400); see('without', await heights())
  await page.addStyleTag({ content: stand }); await page.waitForTimeout(300); see('without, stand-in', await heights()); see('family, face status', await page.evaluate(() => [getComputedStyle(document.querySelector('#recipes p')).fontFamily, [...document.fonts].filter((f) => f.family.includes('Stand')).map((f) => f.status)]))
}, { engines: ['chromium'], viewport: { width: 900, height: 760 } })
