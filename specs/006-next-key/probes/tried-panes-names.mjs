// Where the width goes in a narrow pane under the plan's `overflow-wrap: anywhere`, and what two other rules would do.
//   KIT=<patched folder> node specs/006-next-key/probes/tried-panes-names.mjs
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { probe } from './browser.mjs'

const kit = process.env.KIT
const L = 'fieldset.properties > div.property > label'
const rules = { 'as built': null, 'plan (anywhere)': '', 'break-word': `${L}{overflow-wrap:break-word}`, 'anywhere + min 9ch': `${L}{min-inline-size:min(9ch,100%)}`, 'break-word + max 16ch': `${L}{overflow-wrap:break-word;max-inline-size:16ch}` }
await probe('tried properties: where the width goes', async ({ page, blank, see }) => {
  const rows = (name) => ['font-size', 'line-height', name].map((n, i) => `<div class="property"><input type="checkbox" aria-label="Declare ${n}"><label for="v${i}">${n}</label><input id="v${i}" value="11"><select aria-label="Unit"><option>pt</option></select><button type="button" class="plain" aria-label="Reset">x</button></div>`).join('')
  for (const [what, css] of Object.entries(rules)) {
    if (css !== null) await page.route(/\/dist\/insufferable\.css/, (r) => r.fulfill({ body: readFileSync(join(kit, 'dist/insufferable.css')), contentType: 'text/css' }))
    else await page.unroute(/\/dist\/insufferable\.css/)
    for (const [width, name] of [[254, 'letter-spacing'], [220, 'letter-spacing'], [200, 'letter-spacing'], [254, 'LoadBearingThermalTransmittance']]) {
      await blank(`<style>${css ?? ''}</style><div id="p" style="inline-size:${width}px"><fieldset class="properties"><legend>T</legend>${rows(name)}</fieldset></div>`)
      see(`${what} · ${width} · ${name}: columns, lines per name, past`, await page.evaluate(async () => { await document.fonts.ready; const f = document.querySelector('fieldset'); return [getComputedStyle(f).gridTemplateColumns, [...f.querySelectorAll('label')].map((l) => Math.round(l.getBoundingClientRect().height / parseFloat(getComputedStyle(l).lineHeight))), Math.round(f.scrollWidth - document.getElementById('p').clientWidth)] }))
    }
  }
})
