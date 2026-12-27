// Tries "menu and toolbar, what is unavailable": shipped dist/ before; menu + toolbar + reach compiled after.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { probe } from './browser.mjs'
import { open, press, focused, patched } from './tried-overlays-lib.mjs'

const dist = patched('menu', 'toolbar', 'reach')
const reason = `insufferable-menu > button:is(:disabled, [aria-disabled='true']) > small { color: var(--ins-color-text-2) }`
const builds = [['before', {}], ['after', { dist, css: reason }]]
const off = 'aria-disabled="true"'
const opener = '<button type="button" id="o" commandfor="m" command="toggle-popover">More</button>'

await probe('reach', async (t) => {
  const { page, see, expect } = t
  for (const [when, how] of builds) {
    const after = when === 'after'
    const go = (html, modules, more = {}) => open(t, html, { ...how, modules, ...more })
    const walk = async (key, n) => { const out = []; for (let i = 0; i < n; i++) { await press(page, key); out.push(await focused(page)) } return out }
    const state = () => page.evaluate(() => [document.getElementById('d')?.open ?? null, document.getElementById('m')?.matches(':popover-open') ?? null])

    // The plan's cases.
    await go(`<insufferable-toolbar aria-label="x"><button type="button" id="a">A</button><button type="button" id="b" aria-pressed="false" ${off}>B</button><button type="button" id="z" disabled>Z</button><button type="button" id="c">C</button></insufferable-toolbar><script>window.heard = []; document.addEventListener('command', (e) => heard.push(e.command), true)</script>`, ['toolbar'])
    await page.focus('#a'); expect(`${when}: toolbar, Right three times`, await walk('ArrowRight', 3), after ? ['b', 'c', 'a'] : ['c', 'a', 'c'])
    await page.focus('#b'); await press(page, 'Enter'); expect(`${when}: toggle refused, command heard`, await page.evaluate(() => [b.ariaPressed, heard]), ['false', ['--press']])
    const items = (extra = '') => `${opener}<insufferable-menu id="m" popover><button type="button" id="one">Cut</button><button type="button" id="no" ${off} commandfor="d" command="show-modal">Send <small>(no address)</small></button><button type="button" id="z" disabled>Z</button><button type="button" id="two">All</button></insufferable-menu><dialog id="d"><button>k</button></dialog>${extra}<script>window.heard = []; no.addEventListener('click', (e) => heard.push(e.defaultPrevented))</script>`
    await go(items(), ['menu']); await page.focus('#o'); expect(`${when}: menu, Down three times`, await walk('ArrowDown', 3), after ? ['one', 'no', 'two'] : ['one', 'two', 'one'])
    for (const key of ['Enter', 'Space', 'click']) {
      await go(items(), ['menu']); await page.focus('#o'); await press(page, 'ArrowDown')
      if (key === 'click') await page.click('#no', { force: true }); else { await page.focus('#no'); await press(page, key) }
      await page.waitForTimeout(200)
      see(`${when}: ${key} on the unavailable item: [dialog, menu], heard cancelled, focus`, [await state(), await page.evaluate(() => heard), await focused(page)])
    }
    // Other ways an item acts.
    await go(`${opener}<insufferable-menu id="m" popover><button id="sub" ${off}>Save</button><button type="button" id="pop" popovertarget="p" ${off}>Info</button><button type="button" id="own" commandfor="box" command="--x" ${off}>X</button><button type="button" id="js" ${off}>Js</button></insufferable-menu>`.replace(/^/, '<form id="f">') + `</form><div popover id="p">p</div><div id="box"></div><script>window.log = []; f.onsubmit = (e) => { e.preventDefault(); log.push('sent') }; box.addEventListener('command', () => log.push('command')); js.onclick = () => log.push('unasking listener ran'); p.addEventListener('toggle', () => log.push('popover'))</script>`, ['menu'])
    for (const id of ['sub', 'pop', 'own', 'js']) { await page.evaluate(() => { if (!m.matches(':popover-open')) o.click() }); await page.waitForTimeout(100); await page.focus(`#${id}`); await press(page, 'Enter') }
    see(`${when}: unavailable submit, popovertarget, custom command, app onclick`, await page.evaluate(() => log))

    // The reason's contrast.
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme })
      await go(items(), ['menu']); await page.focus('#o'); await press(page, 'ArrowDown')
      see(`${when} ${scheme}: contrast of [item words, reason] on the menu`, await page.evaluate(() => {
        const rgb = (c) => { const x = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3) }
        const lum = (c) => rgb(c).map((v) => v / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0)
        const bg = lum(getComputedStyle(m).backgroundColor)
        return [no, no.querySelector('small')].map((e) => { const a = lum(getComputedStyle(e).color); return +((Math.max(a, bg) + 0.05) / (Math.min(a, bg) + 0.05)).toFixed(2) })
      }))
    }
    await page.emulateMedia({ colorScheme: null })

    // A toolbar button whose command goes to somebody else: what the menu had to stop.
    for (const [what, attrs, down] of [['opens a dialog', 'commandfor="d" command="show-modal"', false], ['opens a menu, by Enter', 'commandfor="m" command="toggle-popover"', false], ['opens a menu, by Down', 'commandfor="m" command="toggle-popover"', true], ['has popovertarget', 'popovertarget="p"', false]]) {
      await go(`<insufferable-toolbar aria-label="x"><button type="button" id="a">A</button><button type="button" id="b" ${off} ${attrs}>Send</button></insufferable-toolbar><dialog id="d"><button>k</button></dialog><insufferable-menu id="m" popover><button type="button">Item</button></insufferable-menu><div popover id="p">p</div>`, ['toolbar', 'menu'])
      await page.focus('#a'); await press(page, 'ArrowRight'); const at = await focused(page)
      await press(page, down ? 'ArrowDown' : 'Enter')
      see(`${when}: unavailable toolbar button that ${what}: arrows land on, then [dialog, menu, popover]`, [at, await page.evaluate(() => [d.open, m.matches(':popover-open'), p.matches(':popover-open')])])
    }
    // All unavailable.
    await go(`${opener}<insufferable-menu id="m" popover><button type="button" id="one" ${off}>a</button><button type="button" id="two" ${off}>b</button></insufferable-menu>`, ['menu'])
    await page.focus('#o'); await press(page, 'ArrowDown'); see(`${when}: every item unavailable, Down on the button: open, focus`, [await page.evaluate(() => m.matches(':popover-open')), await focused(page)])

    // Neighbour: the shell's dock, which is a toolbar.
    await go(`<insufferable-shell><insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Panes"><button id="x" type="button" aria-expanded="false" aria-controls="q">Files</button><button id="y" type="button" aria-expanded="false" aria-controls="r" ${off}>Notes</button></insufferable-toolbar><aside id="q" class="pane" aria-label="Files">f</aside><aside id="r" class="pane" aria-label="Notes">n</aside><main class="pane">Text</main></insufferable-shell>`, ['toolbar', 'splitter', 'shell'], { size: [1280, 700] })
    await page.focus('#x'); await press(page, 'ArrowDown'); const at = await focused(page); await press(page, 'Enter')
    see(`${when}: dock, Down then Enter: focus, unavailable pane expanded`, [at, await page.evaluate(() => y.ariaExpanded)])
    await page.evaluate(() => { x.setAttribute('aria-expanded', 'false') }); await page.focus('#x'); await press(page, 'Enter'); expect(`${when}: dock, available button still opens (control)`, await page.evaluate(() => x.ariaExpanded), 'true')
  }

  // The pointer, before any change; then a repair of the two holes, tried as page script plus one line in the menu's module.
  const repaired = patched('menu', 'toolbar', 'reach')
  const file = join(repaired, 'components/menu.js'), source = readFileSync(file, 'utf8')
  const line = source.replace("opener.getAttribute('commandfor') !== this.id", "opener.getAttribute('aria-disabled') === 'true' || opener.getAttribute('commandfor') !== this.id")
  if (line === source) throw new Error('the menu line was not found')
  writeFileSync(file, line)
  const refuse = `<script>document.addEventListener('click', (e) => { const b = e.target.closest('insufferable-toolbar > button[aria-disabled=true]'); if (b && (b.popoverTargetElement || (b.commandForElement && b.commandForElement !== b.parentElement))) e.preventDefault() }, true)</script>`
  const bar = (attrs) => `<insufferable-toolbar aria-label="x"><button type="button" id="a">A</button><button type="button" id="b" ${off} ${attrs}>Send</button></insufferable-toolbar><dialog id="d"><button>k</button></dialog><insufferable-menu id="m" popover><button type="button">Item</button></insufferable-menu><div popover id="p">p</div>`
  const open3 = () => page.evaluate(() => [d.open, m.matches(':popover-open'), p.matches(':popover-open')])
  for (const [attrs, down] of [['commandfor="d" command="show-modal"'], ['commandfor="m" command="toggle-popover"'], ['commandfor="m" command="toggle-popover"', true], ['popovertarget="p"']]) {
    const key = down ? 'ArrowDown' : 'Enter'
    if (!down) { await open(t, bar(attrs), { modules: ['toolbar', 'menu'] }); await page.click('#b', { force: true }); await page.waitForTimeout(200); see(`shipped, mouse on ${attrs}: [dialog, menu, popover]`, await open3()) }
    await open(t, bar(attrs) + refuse, { dist: repaired, modules: ['toolbar', 'menu'] })
    await page.focus('#a'); await press(page, 'ArrowRight', key)
    expect(`repaired, ${key} on ${attrs}: focus, [dialog, menu, popover]`, [await focused(page), await open3()], ['b', [false, false, false]])
  }
  await open(t, `<insufferable-toolbar aria-label="x"><button type="button" id="b" commandfor="d" command="show-modal">Go</button></insufferable-toolbar><dialog id="d"><button>k</button></dialog>` + refuse, { dist: repaired, modules: ['toolbar'] })
  await page.focus('#b'); await press(page, 'Enter'); expect('repaired: an available button still opens its dialog (control)', await page.evaluate(() => d.open), true)
})
