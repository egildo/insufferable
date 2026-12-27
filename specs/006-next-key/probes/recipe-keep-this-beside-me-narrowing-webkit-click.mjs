// In WebKit the overlay sometimes opens and closes again at once. Who closes it, and does a page without the
// kit do the same? Thirty clicks each, a fresh page each time.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

// shell.js with one line added, saying what each fit measured. Served altered; dist/ is not written.
const shell = readFileSync(new URL('../../../dist/components/shell.js', import.meta.url), 'utf8')
const heard = "if (narrow === states.has('narrow'))"
if (!shell.includes(heard)) throw new Error('shell.js no longer holds ' + heard)

const size = (page) => page.setViewportSize({ width: 900, height: 700 })
const opened = (page, id) => page.waitForTimeout(400).then(() => page.evaluate((id) => document.getElementById(id).matches(':popover-open'), id))
const count = async (load, page, button, id) => {
  const misses = []
  for (let i = 0; i < 30; i++) {
    await size(page); await load(i)
    await page.click(button)
    if (!await opened(page, id)) misses.push(await page.evaluate(() => (window.log ?? []).join(' | ')))
  }
  return [misses.length, misses[0]]
}

await probe('webkit: the click', async ({ page, blank, base, see, expect, engine }) => {
  // A custom element of nobody's: adds a state once, and is asked for it 200 ms later.
  let lost = 0
  for (let i = 0; i < 30; i++) {
    await blank(`<i>${i}</i><x-y style="display:block">text</x-y><script>customElements.define('x-y', class extends HTMLElement { i = this.attachInternals(); connectedCallback() { this.i.states.add('narrow') } })</script>`, { css: false })
    await page.waitForTimeout(200)
    if (await page.evaluate(() => !document.querySelector('x-y').i.states.has('narrow'))) lost++
  }
  if (engine === 'webkit') see('no kit, a custom state added once: gone 200 ms later, of 30', lost)
  else expect('control engine: a custom state added once, gone of 30', lost, 0)
  if (engine !== 'webkit') return

  const icon = '<svg width="24" height="24"><rect width="24" height="24"/></svg>'
  for (const [how, html] of [
    ['popovertarget, no script', `<button id="b" popovertarget="p">${icon}</button><aside id="p" popover>Pane</aside>`],
    ['showPopover with a source, on click', `<button id="b">${icon}</button><aside id="p" popover>Pane</aside><script>b.onclick=()=>p.showPopover({source:b})</script>`],
  ]) see(`no kit, ${how}: not open, of 30`, await count(async (i) => { await blank(`<i>${i}</i>${html}`, { css: false }) }, page, '#b svg', 'p'))

  await page.route('**/dist/components/shell.js', (route) => route.fulfill({ contentType: 'text/javascript', body: shell.replace(heard, "window.log?.push(`${Math.round(performance.now())} fit width=${Math.round(width)} narrow=${narrow} had=${states.has('narrow')} size=${states.size}`);\n        " + heard) }))
  await page.addInitScript(() => {
    window.log = []
    const at = () => Math.round(performance.now())
    for (const name of ['showPopover', 'hidePopover']) {
      const real = HTMLElement.prototype[name]
      HTMLElement.prototype[name] = function (...args) { log.push(`${at()} ${name}() from ${(new Error().stack.match(/[\w-]+\.js:\d+/g) ?? []).join(' < ')}`); return real.apply(this, args) }
    }
    const attr = Element.prototype.setAttribute
    Element.prototype.setAttribute = function (name, value) { if (name === 'aria-expanded' && this.getAttribute('aria-controls') === 'structure') log.push(`${at()} aria-expanded=${value} from ${(new Error().stack.match(/[\w-]+\.js:\d+/g) ?? []).join(' < ')}`); return attr.call(this, name, value) }
    for (const t of ['pointerdown', 'pointerup', 'click', 'command', 'keydown', 'beforetoggle']) addEventListener(t, (e) => log.push(`${at()} ${t} ${e.newState ?? ''}`), true)
  })
  const count2 = async (n) => { let misses = 0; for (let i = 0; i < n; i++) { await size(page); await page.goto(`${base}/dev/shell.html?f${i}`); await page.waitForFunction(() => document.querySelector('#structure[popover]') && customElements.get('insufferable-toolbar')); await page.click('button[aria-controls=structure] insufferable-icon'); if (!await opened(page, 'structure')) misses++ } return misses }
  see('kit, dev/shell.html: not open, of 30', await count(async (i) => {
    await page.goto(`${base}/dev/shell.html?c${i}`)
    await page.waitForFunction(() => document.querySelector('#structure[popover]') && customElements.get('insufferable-toolbar'))
  }, page, 'button[aria-controls=structure] insufferable-icon', 'structure'))

  await page.unrouteAll()
  const remembered = shell.replace(heard, "const had = this.was; this.was = narrow;\n        if (narrow === had)")
  await page.route('**/dist/components/shell.js', (route) => route.fulfill({ contentType: 'text/javascript', body: remembered }))
  see('kit, width remembered in a field: not open, of 60', await count2(60))
}, { engines: ['webkit', 'chromium', 'firefox'] })
