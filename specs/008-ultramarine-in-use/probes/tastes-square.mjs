// "No corners", all of them: `radius.round` set to nothing, as a config's token file may, and the status marks drawn
// under it, whose shape is what tells ok from danger.
//
//   node specs/008-ultramarine-in-use/probes/tastes-square.mjs <pictures folder>
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'

const [folder] = process.argv.slice(2)
mkdirSync(folder, { recursive: true })
const marks = ['ok', 'warn', 'danger', 'off'].map((kind) => `<p><small class="status ${kind}">${kind}</small> ${kind}</p>`).join('')

await probe('status under square corners', async ({ page, base, see, blank }) => {
  for (const [name, css] of [['kit', ''], ['square', ':root { --ins-radius-round: 0px; }'], ['cured', ':root { --ins-radius-round: 0px; } small.status:not(.warn, .danger) { border-radius: 50%; }']]) {
    await page.setViewportSize({ width: 160, height: 200 })
    await blank(`<style>${css} body { padding: 1rem } p { margin: 0 0 .75rem }</style>${marks}`)
    await page.screenshot({ path: `${folder}/status-${name}.png` })
    see(name, await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.status')].map((e) => { const s = getComputedStyle(e); return [e.className.split(' ')[1], `radius ${s.borderTopLeftRadius}, clip ${s.clipPath === 'none' ? 'none' : 'triangle'}, ${s.inlineSize}`] }))))
  }
}, { engines: ['chromium'], deviceScaleFactor: 3 })
