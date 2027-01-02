// What a page gets that only links the sheet: a form, a fieldset after a field, prose with long words, other scripts,
// code beside prose, the length of a line, figures in columns.
//   SLOTS=4 node specs/008-ultramarine-in-use/probes/type-and-measure-bare.mjs <folder>   (CSS=<file> tries a cure)
import { readFileSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const out = process.argv[2]
const css = process.env.CSS ? `<style>${readFileSync(process.env.CSS, 'utf8')}</style>` : ''
const form = `<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{padding:0 1rem;max-width:40rem}</style>
<h2>Correct a record</h2>
<form id="f"><label>Variety <input value="Champion"></label><label>Weight in kilograms <input value="3,0"></label><small>With at most two decimals.</small>
<label>Season <select><option>Autumn</option></select></label><label><input type="checkbox" checked> Ripe</label>
<fieldset><legend>Where it is kept</legend><label><input type="radio" name="w" checked> Cellar</label><label><input type="radio" name="w"> Loft</label></fieldset>
<label>Note <textarea rows="2">Soft spot.</textarea></label><button>Cancel</button> <button class="solid">Save</button></form>`
const prose = `<meta name="viewport" content="width=device-width, initial-scale=1">
<article id="a"><h1>Über die Donaudampfschifffahrtsgesellschaftskapitänsmütze</h1>
<h2>Précipitevolissimevolmente: Ålborg’s Éclairs</h2>
<p id="long">Quinces are hard and sour raw, and turn rose-red and fragrant when cooked long. In Spain the paste is <em>membrillo</em>, eaten with Manchego; in Italy it is <em>cotognata</em>, cut into squares and rolled in sugar. <strong>Cut out every core</strong> and <strong><em>never</em></strong> keep the seeds.</p>
<p>The Arabic name is <bdi lang="ar">سفرجل</bdi> (2 kg), the Hebrew <bdi lang="he">חבוש</bdi> (3 kg), and the file is <code>quince/סוכר.css</code>.</p>
<h3>Rechtsschutzversicherungsgesellschaften und Lebensmittelunverträglichkeiten</h3>
<p>Run <code>sugar = purée × 0.8</code> in the sheet, beside the word sugar = purée × 0.8 in prose: 0O 1lI rn m.</p>
<pre><code>sugar = purée × 0.8
water = fruit × 500</code></pre>
<table id="t"><thead><tr><th>Item</th><th class="numeric">Amount</th></tr></thead><tbody><tr><td>Quinces</td><td><data value="1111.11">1,111.11</data></td></tr><tr><td>Sugar</td><td><data value="888.88">888.88</data></td></tr></tbody></table>
<p>Bare figures 1111111 and 0000000 and 7777777.</p></article>`
await probe('bare', async ({ page, blank, see, engine }) => {
  const shot = async (name) => { if (engine === 'chromium') await page.screenshot({ path: `${out}/bare-${name}.png`, fullPage: true }) }
  await blank(css + form); await page.evaluate(() => document.fonts.ready)
  see('form gaps (above, element)', await page.evaluate(() => {
    const rows = []; let last = null
    for (const e of document.querySelectorAll('h2, #f > *')) { const r = e.getBoundingClientRect(); rows.push(`${last === null ? '-' : (r.top - last).toFixed(1)} ${e.tagName} ${e.textContent.trim().slice(0, 14)} @${r.left}`); last = r.bottom }
    const l = document.querySelector('#f label'); rows.push('label words to own field ' + (l.querySelector('input').getBoundingClientRect().top - (l.getBoundingClientRect().top + parseFloat(getComputedStyle(l).lineHeight))).toFixed(1))
    return rows
  }))
  await shot('form')
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await blank(css + prose); await page.evaluate(() => document.fonts.ready)
    see(`${width} page scroll width`, await page.evaluate(() => document.documentElement.scrollWidth))
    see(`${width} line`, await page.evaluate(() => { const p = document.querySelector('#long'), r = document.createRange(); r.selectNodeContents(p); const lines = new Set([...r.getClientRects()].map((x) => Math.round(x.top / 12))).size; return `${p.getBoundingClientRect().width}px, about ${Math.round(p.textContent.length / Math.round(p.getBoundingClientRect().height / 24))} characters a line` }))
    see(`${width} table width`, await page.evaluate(() => document.querySelector('#t').getBoundingClientRect().width))
    await shot(`prose-${width}`)
  }
}, { engines: ['chromium', 'firefox', 'webkit'], viewport: { width: 900, height: 900 } })
