// Two things tried-answers-2.mjs left open: the segment in forced colours on fresh pages, and what breaking anywhere does to an ordinary selector in a crowded row.
import { probe } from './browser.mjs'
import { use, copy } from './tried-answers-2-copy.mjs'

const prose = 'The shelf by the north wall, where the quinces are kept until they turn from green to yellow and scent the room, and then for a week more.'
const rows = `<label><input type="radio" name="s" checked> <span>This paragraph</span> <small><code>#riepilogo-s1-p2</code></small> <data value="1">1</data></label><label><input type="radio" name="s"> <span>By name</span> <small><code>#riepilogo-s1 p</code></small> <data value="4">4</data></label>`
const g = `<fieldset class="choices"><legend>Amend</legend>${rows}</fieldset>`

await probe('second hand, the rest', async ({ page, blank, engine, see, expect }) => {
  for (const side of ['before', 'after']) {
    await use(page, side)
    console.log(`  -- ${side}`)
    await blank(`<div style="inline-size:360px"><div style="display:flex;gap:8px">${g}<span>${prose}</span></div></div><div style="inline-size:360px"><table><tbody><tr><td>${g}</td><td>${prose}</td></tr></tbody></table></div>`)
    see('an ordinary selector beside prose in 360 px: group width, description heights', await page.$$eval('fieldset', (a) => a.map((f) => `${Math.round(f.getBoundingClientRect().width)}px [${[...f.querySelectorAll('small')].map((s) => Math.round(s.getBoundingClientRect().height))}]`)))
    expect('beside prose, the group gives up width it kept before', await page.$$eval('fieldset', (a) => a.every((f) => f.getBoundingClientRect().width < 160)), side === 'after')
    await page.screenshot({ path: `${copy}/ordinary-${engine}-${side}.png` })
    if (engine === 'webkit') continue
    await page.emulateMedia({ forcedColors: 'active' })
    const shot = async (checked, extra = '') => { await blank(`<style>*{transition:none!important}</style><fieldset class="segmented" ${extra}><legend>Q</legend><label><input type="radio" name="f" ${checked ? 'checked' : ''}> List</label><label><input type="radio" name="f"> Grid</label></fieldset>`); await page.mouse.move(600, 600); return page.locator('label').first().screenshot() }
    const off = await shot(false), again = await shot(false), on = await shot(true), disabled = await shot(true, 'disabled')
    expect('control: the same state twice is the same picture', off.equals(again), true)
    // Pixels far apart, not any pixel: the shipped sheet already shifts a few faint ones at the group's corners.
    const far = (a, b) => page.evaluate(async (two) => {
      const [p, q] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }))
      let n = 0; for (let k = 0; k < p.length; k += 4) if (Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 200) n++
      return n
    }, [a.toString('base64'), b.toString('base64')])
    const marked = await far(off, on)
    see('forced: pixels far apart, chosen against unchosen, and disabled against enabled', [marked, await far(on, disabled)])
    expect('forced: the chosen segment is marked', marked > 0, side === 'after')
    await page.emulateMedia({ forcedColors: 'none' })
  }
})
console.log(`\ncopy and screenshots: ${copy}`)
