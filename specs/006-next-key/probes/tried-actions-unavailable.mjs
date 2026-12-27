// "Button, one that is unavailable": the GrayText rule the plan writes and did not run.
import { probe } from './browser.mjs'
import { build, serve, differ } from './tried-actions-lib.mjs'

const { css: BUILT } = build()
const { css: GRAY, tests } = build({ gray: true, test: true })
console.log(tests.split('\n').filter((l) => /^ℹ (tests|pass|fail)|✖|GrayText/.test(l.trim())).slice(0, 30).join('\n'))
const x = '<insufferable-icon name="x"></insufferable-icon>'
const icon = '<script type="module" src="/dist/components/icon.js"></script>'
const CASES = {
  outlined: ['', 'Save'], solid: ['class="solid"', 'Save'], plain: ['class="plain"', 'Save'], 'icon only': ['class="plain" aria-label="Close"', x], 'icon+words': ['', `${x} <span>Close</span>`],
  'count': ['', 'Status <data value="3">3</data>'], kbd: ['', 'Print <kbd>P</kbd>'], pressed: ['aria-pressed="true"', 'Bold'], 'pressed icon': ['aria-pressed="true" aria-label="Bold"', x], busy: ['aria-busy="true"', 'Save'],
}
const OTHERS = {
  'menu item': (a) => `<insufferable-menu><button type="button" ${a}>Delete</button></insufferable-menu>`,
  tab: (a) => `<insufferable-tabs><button type="button" ${a}>Notes</button></insufferable-tabs>`,
  'pagination button': (a) => `<ul class="pagination"><li><button type="button" ${a}>2</button></li></ul>`,
  'pagination link': (a) => `<ul class="pagination"><li><a href="#2" ${a}>2</a></li></ul>`,
}

await probe('button: unavailable in forced colours', async ({ page, blank, see, expect }) => {
  await page.emulateMedia({ forcedColors: 'active' })
  for (const [name, sheet] of [['built', BUILT], ['built+GrayText', GRAY]]) {
    await serve(page, sheet)
    const all = { ...Object.fromEntries(Object.entries(CASES).map(([k, [attrs, inner]]) => [k, (a) => `<button type="button" ${attrs} ${a}>${inner}</button>`])), ...OTHERS }
    for (const [kind, make] of Object.entries(all)) {
      const shot = async (a) => { await blank(`<style>*::after{animation:none!important}</style><div id="w" style="padding:8px;display:inline-block">${make(a)}</div>${icon}`); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(150); return page.locator('#w').screenshot() }
      const ready = await shot(''), off = await shot('aria-disabled="true"')
      const n = await differ(page, ready, off)
      see(`${name} ${kind}: pixels changed by aria-disabled`, n)
      if (kind === 'outlined') expect(`${name}: outlined is told apart`, n > 0, name !== 'built')
    }
    // set by a script after the page is painted, as an app does it
    await blank('<div id="w" style="padding:8px;display:inline-block"><button type="button">Save</button></div>')
    const before = await page.locator('#w').screenshot()
    await page.$eval('button', (b) => b.setAttribute('aria-disabled', 'true')); await page.waitForTimeout(200)
    see(`${name} set by script: pixels changed`, await differ(page, before, await page.locator('#w').screenshot()))
    await blank('<button type="button" aria-disabled="true">Save</button><button type="button" disabled>Save</button>')
    see(`${name} colour and edge: aria-disabled, disabled`, await page.$$eval('button', (b) => b.map((e) => `${getComputedStyle(e).color} ${getComputedStyle(e).borderTopColor}`)))
    await page.locator('button').first().hover()
    see(`${name} aria-disabled under the pointer`, await page.$eval('button', (e) => `${getComputedStyle(e).color} ${getComputedStyle(e).borderTopColor} ${getComputedStyle(e).backgroundColor}`))
  }
}, { engines: ['chromium', 'firefox'] })
