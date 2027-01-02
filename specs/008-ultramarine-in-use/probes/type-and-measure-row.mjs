// A row of different controls on one line, in both densities: do they share a centre line, and what height is each?
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/type-and-measure-row.mjs <folder>
import { probe } from '../../006-next-key/probes/browser.mjs'
const out = process.argv[2]
const row = `<div class="r" style="display:flex;gap:var(--ins-space-3);align-items:var(--a);padding:var(--ins-space-3);margin-block-end:var(--ins-space-4)">
<button>Save</button><button class="solid">Add</button><input value="Quince" size="8" aria-label="n"><select aria-label="s"><option>Autumn</option></select>
<label><input type="checkbox" checked> Ripe</label><small class="tag">Draft</small><button class="plain">Pantry <data value="4">4</data></button><small class="status ok">Synced</small><span><small class="status warn" aria-hidden="true"></small> Ripening</span><span>Text 12 kg</span><code>a/b.css</code><kbd>K</kbd></div>`
const dense = '<style>:root{--ins-size-control:var(--ins-quanta-lu-29);--ins-font-size-md:var(--ins-quanta-fi-13)}</style>'
await probe('row of controls', async ({ page, blank, see, engine }) => {
  for (const [name, extra] of [['ordinary', ''], ['compact', dense]]) for (const a of ['center', 'normal', 'baseline']) {
    await blank(extra + `<style>.r{--a:${a}}</style>` + row)
    await page.evaluate(() => document.fonts.ready)
    const boxes = await page.evaluate(() => [...document.querySelector('.r').children].map((e) => {
      const r = e.getBoundingClientRect()
      const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let t, base = null
      while ((t = w.nextNode())) if (t.textContent.trim()) break
      if (t) { const s = document.createElement('i'); s.style.cssText = 'display:inline-block;inline-size:0;block-size:0'; t.parentNode.insertBefore(s, t); base = s.getBoundingClientRect().bottom; s.remove() }
      return `${e.tagName.toLowerCase()}${e.className ? '.' + e.className.split(' ').join('.') : ''} h${+r.height.toFixed(1)} mid${+(r.top + r.height / 2).toFixed(1)}${base ? ' base' + +base.toFixed(1) : ''}`
    }))
    see(`${name} align=${a}`, boxes)
    if (engine === 'chromium') await page.locator('.r').screenshot({ path: `${out}/row-${name}-${a}.png` })
  }
}, { engines: ['chromium', 'firefox', 'webkit'], viewport: { width: 1100, height: 400 } })
