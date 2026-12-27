// Button, as elements/actions.md writes it: the five faults on the shipped sheet, then on the patched one.
import { probe } from './browser.mjs'
import { build, serve, SHIPPED, differ } from './tried-actions-lib.mjs'

const { css: BUILT } = build()
const icon = '<script type="module" src="/dist/components/icon.js"></script>'
const x = '<insufferable-icon name="x"></insufferable-icon>'
const settle = async (page) => { await page.evaluate(() => Promise.all([customElements.whenDefined('insufferable-icon'), document.fonts.ready])); await page.waitForTimeout(150) }
const NAMES = {
  'span+title (plan)': ['<button type="button" title="What is running" aria-busy="true"><span>Status</span></button>', 'Status'],
  count: ['<button type="button" aria-busy="true">Status <data value="3">3</data></button>', 'Status 3'],
  kbd: ['<button type="button" aria-busy="true">Status <kbd>Enter</kbd></button>', 'Status Enter'],
  'tag in it': ['<button type="button" aria-busy="true">Status <small class="tag">new</small></button>', 'Status new'],
  'child with display:contents': ['<button type="button" aria-busy="true"><span style="display:contents"><span style="display:contents">Status</span></span></button>', 'Status'],
}
const KINDS = { words: 'Bold', 'icon only': x, 'icon+words': `${x} <span>Bold</span>` }
const VARIANTS = ['', 'solid', 'plain']
const nine = (attrs = '') => VARIANTS.flatMap((v) => Object.entries(KINDS).map(([k, inner]) => [`${v || 'outlined'} ${k}`, `<button type="button" class="${v}" ${k === 'icon only' ? 'aria-label="Bold"' : ''} ${attrs}>${inner}</button>`]))
const row = (list) => list.map(([, b], i) => `<p id="p${i}" style="margin:8px">${b}</p>`).join('')

await probe('button', async ({ page, blank, engine, see, expect }) => {
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  const axName = async (selector) => {
    if (!cdp) return (await page.locator(selector).ariaSnapshot()).split('\n')[0]
    const { root } = await cdp.send('DOM.getDocument'), { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector })
    return (await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })).nodes[0].name?.value
  }
  const idle = {}
  for (const [name, sheet] of [['shipped', SHIPPED], ['built', BUILT]]) {
    const built = name === 'built'
    await serve(page, sheet)

    // 1. The name while busy.
    for (const [kind, [html, want]] of Object.entries(NAMES)) {
      await blank(`${html}${icon}`)
      see(`${name} name, ${kind}`, await axName('button'))
      expect(`${name}: ${kind} is found as "${want}"`, await page.getByRole('button', { name: want, exact: true }).count() === 1, built || kind === 'child with display:contents')
      see(`${name} opacity of each descendant, ${kind}`, await page.$$eval('button *', (all) => all.map((e) => `${e.localName}:${getComputedStyle(e).opacity}/${getComputedStyle(e).visibility}/${getComputedStyle(e).display}`)))
    }

    // What opacity cannot reach: a child with no box.
    const contents = '<button type="button" aria-busy="true"><span style="display:contents">Status</span></button>'
    await blank(`<style>button::after{animation:none!important}</style>${contents}`)
    const withWords = await page.locator('button').screenshot()
    await page.$eval('button', (b) => { const w = b.getBoundingClientRect().width; b.style.inlineSize = `${w}px`; b.firstChild.textContent = '' })
    expect(`${name}: a display:contents child's words are not drawn while busy`, await differ(page, withWords, await page.locator('button').screenshot()), 0)

    // Control: outside forced colours a busy button looks as it did.
    for (const scheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
      const list = nine('aria-busy="true"').concat(nine('aria-busy="true" aria-pressed="true"'))
      await blank(row(list) + icon); await settle(page)
      const shots = []; for (let i = 0; i < list.length; i++) shots.push(await page.locator(`#p${i}`).screenshot())
      if (!built) idle[scheme] = shots
      else { const d = []; for (let i = 0; i < list.length; i++) { const n = await differ(page, idle[scheme][i], shots[i]); if (n) d.push([list[i][0], i < 9 ? 'busy' : 'busy+pressed', n]) } expect(`busy, ${scheme}, pixels as shipped`, d, []) }
    }
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })

    if (engine !== 'webkit') {
      await page.emulateMedia({ forcedColors: 'active' })
      // 2. The ring: is it drawn, and is it seen to turn?
      const rings = [['outlined', '<button type="button" aria-busy="true">Status</button>'], ['solid', '<button type="button" class="solid" aria-busy="true">Status</button>'], ['pressed', '<button type="button" aria-pressed="true" aria-busy="true">Status</button>'], ['span', '<button type="button" aria-busy="true"><span>Status</span></button>']]
      for (const [kind, html] of rings) {
        await blank(html)
        const at = async (deg) => { await page.addStyleTag({ content: `button::after{animation:none!important;rotate:${deg}deg}` }); return page.locator('button').screenshot() }
        const a = await at(0), b = await at(90)
        await page.addStyleTag({ content: 'button::after{content:none!important}' })
        const none = await page.locator('button').screenshot()
        const drawn = await differ(page, a, none), turns = await differ(page, a, b)
        see(`${name} forced ring ${kind}: pixels drawn / changed by a quarter turn`, [drawn, turns])
        expect(`${name}: ${kind} ring is seen to turn`, turns > 20, built)
      }
      // 3. Nine toggles, off against on. 4th row of control: a disabled pressed one.
      for (const extra of ['', 'disabled', 'aria-busy="true"']) {
        const off = nine(`aria-pressed="false" ${extra}`), on = nine(`aria-pressed="true" ${extra}`)
        const take = async (list) => { await blank(row(list) + '<style>button::after{animation:none!important}</style>' + icon); await settle(page); const s = [], w = []; for (let i = 0; i < list.length; i++) { s.push(await page.locator(`#p${i} button`).screenshot()); w.push(await page.$eval(`#p${i} button`, (b) => b.getBoundingClientRect().width.toFixed(1))) } return { s, w } }
        const a = await take(off), b = await take(on), same = []
        for (let i = 0; i < off.length; i++) if (await differ(page, a.s[i], b.s[i]) === 0) same.push(off[i][0])
        see(`${name} forced toggles ${extra}: on looks like off`, `${same.length} of 9 ${JSON.stringify(same)}`)
        expect(`${name}: toggles ${extra} told apart`, same.length === 0, built)
        expect(`${name}: widths ${extra} unchanged by pressing`, b.w, a.w)
      }
      if (built) {
        await serve(page, sheet + '@layer ins.components { @media (forced-colors: active) { button[aria-pressed=true][aria-busy=true]::before { color: initial } } }')
        for (const extra of ['', 'aria-busy="true"']) {
          const off = nine(`aria-pressed="false" ${extra}`), on = nine(`aria-pressed="true" ${extra}`), shots = []
          for (const list of [off, on]) { await blank(row(list) + '<style>button::after{animation:none!important}</style>' + icon); await settle(page); const s = []; for (let i = 0; i < list.length; i++) s.push(await page.locator(`#p${i} button`).screenshot()); shots.push(s) }
          let same = 0; for (let i = 0; i < off.length; i++) if (await differ(page, shots[0][i], shots[1][i]) === 0) same++
          expect(`with color: initial on a busy second edge, toggles ${extra} told apart (alike)`, same, 0)
        }
        await serve(page, sheet)
      }
      // The second edge must not take the click or move the focus ring.
      await blank(`<button type="button" aria-label="Bold" aria-pressed="true">${x}</button>${icon}`); await settle(page)
      see(`${name} click on the middle of a pressed icon button lands on`, await page.$eval('button', (b) => { const r = b.getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e.localName }))
      await page.emulateMedia({ forcedColors: 'none' })
    }

    // 4. The squeezed Close.
    for (const width of [390, 1280]) for (const [kind, title] of [['long title', 'Edit the recipe for the quince jelly that the whole kitchen argues about every autumn without end'], ['one long word', 'Quittenmarmeladeneinkochzeitvorschriftensammlungsverzeichnisregisterblatt']]) for (const tag of ['dialog', 'dialog class="drawer"']) {
      await page.setViewportSize({ width, height: 700 })
      await blank(`<${tag} id="d" aria-labelledby="t"><header><h2 id="t">${title}</h2><button type="button" class="plain" aria-label="Close">${x}</button></header><p>Body</p></dialog><script>d.showModal()</script>${icon}`); await settle(page)
      const got = await page.evaluate(() => { const b = d.querySelector('button').getBoundingClientRect(), box = d.getBoundingClientRect(); return { close: Math.round(b.width), past: Math.round(Math.max(0, b.right - box.right)), scrolls: d.scrollWidth - d.clientWidth } })
      see(`${name} ${width} ${tag} ${kind}`, got)
    }
    await page.setViewportSize({ width: 1280, height: 720 })
    // Chips' remove is matched by the same selector: it keeps its size beside a long value.
    await blank(`<div style="inline-size:200px"><ul class="chips" id="c"><li>Quittenmarmeladeneinkochzeitvorschriften <button type="button" aria-label="Remove">${x}</button></li><li>hyphens: none and a long tail of words <button type="button" aria-label="Remove">${x}</button></li></ul></div>${icon}`); await settle(page)
    see(`${name} chips remove buttons, box`, await page.$$eval('ul.chips button', (all) => all.map((b) => { const r = b.getBoundingClientRect(); return `${r.width.toFixed(1)}x${r.height.toFixed(1)}` })))

    // 5. A shadow root.
    await blank('<div id="host"></div>', { css: false })
    const shadow = await page.evaluate(async () => {
      const sheet = new CSSStyleSheet(); sheet.replaceSync(await (await fetch('/dist/insufferable.css')).text())
      const root = host.attachShadow({ mode: 'open' }); root.adoptedStyleSheets = [sheet]
      root.innerHTML = '<button type="button" id="b">B</button><insufferable-tabs><button type="button" id="t">T</button></insufferable-tabs><insufferable-menu><button type="button" id="m">M</button></insufferable-menu>'
      return ['b', 't', 'm'].map((id) => getComputedStyle(root.getElementById(id)).borderRadius + ' ' + getComputedStyle(root.getElementById(id)).whiteSpace)
    })
    see(`${name} shadow root button/tab/menu (radius, wrap)`, shadow)
    expect(`${name}: button in a shadow root is drawn`, shadow[0].startsWith('8px'), built || engine !== 'firefox')

    // The page's two declarations for one long label.
    const long = 'Save the draft and send it to the whole kitchen'
    await blank(`<div style="inline-size:200px"><button type="button" id="a" style="white-space: normal; max-inline-size: 100%">${long}</button></div><div style="display:flex;inline-size:200px"><button type="button" id="f" style="white-space: normal; max-inline-size: 100%">${long}</button><span>aside</span></div>`)
    see(`${name} long label: width x height, in a box and in a row of 200px`, await page.$$eval('#a, #f', (all) => all.map((b) => `${Math.round(b.getBoundingClientRect().width)}x${Math.round(b.getBoundingClientRect().height)}`)))
  }
})
