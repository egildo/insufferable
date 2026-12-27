// An alternative to `overflow-wrap: anywhere` on a choice row's description, which also breaks ordinary ids mid-word in a crowded row.
// `min-content` asks for the narrowest the group will bear: the fewer pixels below today's, the more words are cut in a squeeze.
import { probe } from './browser.mjs'

const row = (d) => `<label><input type="radio" name="s"> <span>By name</span> <small><code>${d}</code></small> <data value="4">4</data></label>`
const box = (d) => `<div style="inline-size:240px"><fieldset class="choices"><legend>Amend</legend>${row(d)}</fieldset></div>`
const ways = {
  today: '',
  proposed: 'fieldset.choices > label > small { overflow-wrap: anywhere }',
  'break-word and floors at zero': 'fieldset.choices { min-inline-size: 0; grid-template-columns: minmax(0, 1fr) } fieldset.choices > label { grid-template-columns: auto minmax(0, 1fr) auto } fieldset.choices > label > small { overflow-wrap: break-word }',
}

await probe('second hand: another way to break a selector', async ({ page, blank, see }) => {
  for (const [how, css] of Object.entries(ways)) {
    const got = []
    for (const d of ['section.paragrafi_introduttivi_della_sottosezione', '#riepilogo-s1-p2']) {
      await blank(`<style>${css}</style>${box(d)}`)
      got.push(await page.$eval('fieldset', (f) => { const s = Math.round(f.getBoundingClientRect().width); f.style.width = 'min-content'; return `${s}px in 240, min-content ${Math.round(f.getBoundingClientRect().width)}` }))
    }
    see(`${how}: unbroken class | short id`, got.join(' | '))
  }
})
