// Two radio buttons side by side in a bare fieldset, with the cure, and the one bare fieldset the kit itself lays out.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/type-and-measure-radios.mjs
import { probe } from '../../006-next-key/probes/browser.mjs'
const cure = '@layer ins.base{:where(fieldset:not([class]) > label:has(> input:is([type=checkbox],[type=radio]))){margin-inline-end:var(--ins-space-3)}}'
await probe('radios', async ({ page, base, blank, see }) => {
  const gap = () => page.evaluate(() => { const [a, b] = document.querySelectorAll('label'); return (b.querySelector('input').getBoundingClientRect().left - a.getBoundingClientRect().right).toFixed(1) })
  for (const css of ['', cure]) {
    await blank(`<style>${css}</style><fieldset><legend>Jar</legend>\n<label><input type="radio" name="j"> Small</label>\n<label><input type="radio" name="j"> Large</label></fieldset>`)
    see(css ? 'cured' : 'kit', await gap())
    await page.goto(`${base}/dev/properties.html`); if (css) await page.addStyleTag({ content: css }); await page.evaluate(() => document.fonts.ready)
    see('properties notice labels', await page.evaluate(() => [...document.querySelectorAll('.property [role=note] fieldset label')].slice(0, 2).map((l) => `x${l.getBoundingClientRect().left.toFixed(0)} w${l.offsetWidth} m${getComputedStyle(l).marginRight}`)))
  }
}, { engines: ['chromium'] })
