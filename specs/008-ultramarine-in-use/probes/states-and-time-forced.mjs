// Forced colours (emulated, Chromium), and the fonts blocked. node … <folder> forced|nofonts [scheme]
import { mkdirSync } from 'node:fs'
import { probe } from '../../006-next-key/probes/browser.mjs'
const [folder, mode = 'forced', scheme = 'light'] = process.argv.slice(2); mkdirSync(folder, { recursive: true })
const scripts = ['icon', 'tree', 'table', 'calendar', 'tabs'].map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
const html = `<meta name="color-scheme" content="light dark">${scripts}<style>.r{display:flex;gap:16px;align-items:start;padding:8px 16px;flex-wrap:wrap;inline-size:900px}</style><div id="x">
<div class="r"><button>Rest</button><button class="solid">Solid</button><button class="plain">Plain</button><button aria-pressed="true">Pressed</button><button disabled>Disabled</button><button aria-busy="true">Save</button><button aria-pressed="true" aria-busy="true">Save</button><button class="plain" aria-label="Close"><insufferable-icon name="x"></insufferable-icon></button></div>
<div class="r"><label>Refused <input aria-invalid="true" value="egildo@"></label><label>Fine <input value="egildo@example.com"></label><label><input type="checkbox" checked> Ticked</label><label><input type="checkbox" role="switch" checked> On</label><label><input type="checkbox" role="switch"> Off</label></div>
<div class="r"><div class="callout" role="note"><p>A plain note.</p></div><div class="callout warn" role="note"><p>Warning note.</p></div><div class="callout danger" role="note"><p>Danger note.</p></div></div>
<div class="r" style="display:block"><div style="inline-size:260px"><div class="skeleton"></div><div class="skeleton" style="inline-size:70%"></div><div class="skeleton circle" style="inline-size:40px"></div></div></div>
<div class="r"><div class="toast"><p>Saved.</p></div><div class="toast danger"><p>Not saved.</p></div><progress value="0.4"></progress><progress></progress><meter min="0" max="1" value="0.6"></meter><small class="status ok">ok</small><small class="status warn">warn</small><small class="status danger">no</small></div>
<div class="r"><insufferable-tabs aria-label="f"><button aria-controls="a">Apple</button><button aria-controls="b">Pear</button></insufferable-tabs><span id="a"></span><span id="b"></span><insufferable-calendar value="2027-01-14" month="2027-01" previous="p" next="n"></insufferable-calendar><insufferable-tree style="inline-size:220px" aria-label="t"><ul><li aria-expanded="true"><span><span>Node</span></span><ul><li aria-selected="true"><span><span>Chosen leaf</span></span></li></ul></li></ul></insufferable-tree></div></div>`
await probe(`${mode} ${scheme}`, async ({ page, blank, see }) => {
  if (mode === 'nofonts') await page.route(/\.(woff2?|ttf)(\?|$)/, (r) => r.abort())
  await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce', forcedColors: mode === 'forced' ? 'active' : 'none' })
  await blank(html); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(500)
  await page.locator('#x').screenshot({ path: `${folder}/${mode}-${scheme}.png` })
  see('done', mode)
}, { engines: ['chromium'], viewport: { width: 940, height: 900 } })
