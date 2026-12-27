// The tooltip's fallback: the least that keeps the document's promises. Run as shipped and on altered copies of the built files; dist/ is not touched.
// Run: node element-tooltip.mjs [escape|reach|tap|twice|seen|late|disabled]   (no argument runs all)
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

// ---- the patches, each the exact text replaced in dist/ (and so in src/) ----
const hint = [["native ? 'hint' : 'manual'", "'hint'"]]
const noEscape = [
  ["this.#root.addEventListener('keydown', this.#onKeydown);", ''],
  ["this.#root.removeEventListener('keydown', this.#onKeydown);", ''],
]
// The pointer may rest on the hint as on its control. One line.
const reach = [["const control = this.#controlOf(event);", "const control = this.contains(event.target) ? this.#controls[0] : this.#controlOf(event);"]]
// A tap, way one: focus shows the hint only where the platform would ring it. One line.
const visible = [["if (entering)\n", "if (event.type === 'focusin' && !control.matches(':focus-visible'))\n            return;\n        if (entering)\n"]]
// A tap, way two: remember that the last pointer was a touch.
const memory = [
  ["#timer = 0;", "#timer = 0;\n    #touched = false;"],
  ["for (const type of ['pointerover', 'pointerout', 'focusin', 'focusout'])\n            this.#root.addEventListener", "for (const type of ['pointerover', 'pointerout', 'focusin', 'focusout', 'pointerdown'])\n            this.#root.addEventListener"],
  ["#onEvent = (event) => {", "#onEvent = (event) => {\n        if (event.type === 'pointerdown') {\n            this.#touched = event.pointerType === 'touch';\n            return;\n        }\n        if (event.type === 'focusin' && this.#touched)\n            return;"],
  ["#onKeydown = (event) => {", "#onKeydown = (event) => {\n        this.#touched = false;"],
]
// A description that only repeats the name is not written.
const once = [["const ids = (control.getAttribute('aria-describedby')", "if ((control.getAttribute('aria-label') ?? control.textContent).trim() === this.textContent.trim())\n                continue;\n            const ids = (control.getAttribute('aria-describedby')"]]
const border = [['overflow-wrap: anywhere;\n    color: var(--ins-tooltip-color', 'overflow-wrap: anywhere;\n    border: 1px solid transparent;\n    color: var(--ins-tooltip-color']]
const outline = [['overflow-wrap: anywhere;\n    color: var(--ins-tooltip-color', 'overflow-wrap: anywhere;\n    outline: 1px solid transparent;\n    outline-offset: -1px;\n    color: var(--ins-tooltip-color']]
// The deletion. An unknown popover value already means manual, so the element need not ask about hints or rewrite the attribute.
const short = [
  [`const native = (() => {
    const probe = document.createElement('div');
    probe.setAttribute('popover', 'hint');
    return 'interestForElement' in HTMLButtonElement.prototype && probe.popover === 'hint';
})();`, "const native = 'interestForElement' in HTMLButtonElement.prototype;"],
  [`if (!native || !this.hasAttribute('popover'))
            this.setAttribute('popover', native ? 'hint' : 'manual');`, `if (!this.hasAttribute('popover'))
            this.setAttribute('popover', 'hint');`],
]
// The gap between control and hint closed, to see whether it is what a slow pointer falls into.
const noGap = [['margin-block: var(--ins-tooltip-margin-block, var(--ins-space-1));', 'margin-block: 0;']]
// All together. The Escape listener stays: a browser without the hint kind still needs it.
const all = { js: [...short, ...reach, ...visible, ...once], css: outline }

const dist = new URL('../../../dist/', import.meta.url)
const alter = async (page, { js = [], css = [] }) => {
  await page.unrouteAll()
  for (const [file, pairs, type] of [['components/tooltip.js', js, 'text/javascript'], ['insufferable.css', css, 'text/css']]) {
    if (!pairs.length) continue
    let code = readFileSync(new URL(file, dist), 'utf8')
    for (const [from, to] of pairs) {
      if (!code.includes(from)) throw new Error(`${file} no longer holds ${from}`)
      code = code.replace(from, to)
    }
    await page.route(`**/dist/${file}`, (route) => route.fulfill({ contentType: type, body: code }))
  }
}
const only = process.argv[2]
const run = async (name, ...args) => { if (!only || only === name) await probe(...args) }
const script = '<script type="module" src="/dist/components/tooltip.js"></script><script type="module" src="/dist/components/menu.js"></script>'
const load = async ({ page, blank }, html, patch = {}) => {
  await alter(page, patch)
  await page.mouse.move(0, 0)
  await blank(`${html}${script}`)
  await page.waitForFunction(() => customElements.get('insufferable-tooltip') && customElements.get('insufferable-menu'))
}
const wait = (page, ms = 700) => page.waitForTimeout(ms)
const open = (page, id = 't') => page.evaluate((i) => document.getElementById(i).matches(':popover-open'), id)
const focused = (page) => page.evaluate(() => document.activeElement.id || document.activeElement.localName)
const icon = (id = 'b', tip = 't', words = 'Words of the hint', more = '') => `<button id="${id}" interestfor="${tip}" aria-label="Icon" ${more}>I</button><insufferable-tooltip id="${tip}" popover="hint">${words}</insufferable-tooltip>`

// ---- 1. one layer for one Escape ----
const layers = {
  alone: { html: `<p>${icon()}</p>`, go: (page) => page.focus('#b'), others: [] },
  'alone, pointer only': { html: `<p>${icon()}</p>`, go: (page) => page.hover('#b'), others: [] },
  dialog: { html: `<dialog id="d"><button>First</button>${icon()}</dialog>`, go: async (page) => { await page.evaluate(() => d.showModal()); await page.focus('#b') }, others: ['#d[open]'] },
  popover: { html: `<button id="o" popovertarget="p">Open</button><div id="p" popover><button>First</button>${icon()}</div>`, go: async (page) => { await page.focus('#o'); await page.keyboard.press('Enter'); await page.focus('#b') }, others: ['#p:popover-open'] },
  'opener of an open menu': { html: `<p style="padding:3rem">${icon('b', 't', 'More', 'commandfor="m" command="toggle-popover"')}</p><insufferable-menu id="m" popover><button>One</button><button>Two</button></insufferable-menu>`, go: async (page) => { await page.click('#b'); await wait(page, 300); await page.mouse.move(0, 0); await wait(page, 300); await page.hover('#b') }, others: ['#m:popover-open'] },
}
for (const [name, patch] of [['shipped', {}], ['hint', { js: hint }], ['hint, listener gone', { js: [...hint, ...noEscape] }], ['all', all]]) {
  await run('escape', `escape, ${name}`, async (t) => {
    const { page, see, expect, engine } = t
    for (const [where, { html, go, others }] of Object.entries(layers)) {
      for (const between of where === 'dialog' || where === 'popover' ? [false, true] : [false]) {
        await load(t, html, patch); await page.keyboard.press('Shift'); await go(page); await wait(page)
        const state = () => page.evaluate((s) => [document.getElementById('t').matches(':popover-open'), ...s.map((q) => !!document.querySelector(q))], others)
        const trail = [await state()]
        if (between) await page.keyboard.press('ArrowRight')
        for (let n = 0; n < 3 && trail.at(-1).some(Boolean); n++) { await page.keyboard.press('Escape'); await wait(page, 300); trail.push(await state()) }
        const layered = [[true, true], [false, true], [false, false]]
        const both = [[true, true], [false, false]]
        const want = !others.length ? [[true], [false]]
          : where === 'opener of an open menu' ? null
          : engine === 'chromium' || patch.js === undefined ? both : layered
        const label = `${where}${between ? ', a key between' : ''}: [hint, layer] after each Escape`
        if (want) expect(label, trail, want); else see(label, trail)
      }
    }
    // the hint is up by focus, then the menu is opened by key: who is left on top?
    await load(t, layers['opener of an open menu'].html, patch); await page.focus('#b'); await wait(page)
    await page.keyboard.press('Enter'); await wait(page)
    see('focus shows the hint, Enter opens the menu: [hint, menu]', [await open(page), await open(page, 'm')])
    // two hints at once: focus on one control, pointer on another
    await load(t, `<p style="padding:3rem">${icon()} <span style="margin-inline:8rem"></span>${icon('b2', 't2')}</p>`, patch); await page.focus('#b'); await wait(page); await page.hover('#b2'); await wait(page)
    see('focus on one, pointer on another: [first, second]', [await open(page), await open(page, 't2')])
  })
}

// ---- 2. the pointer reaches the hint ----
const centre = async (page, q) => { const r = await page.locator(q).boundingBox(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, ...{ top: r.y, bottom: r.y + r.height } } }
const toHint = async (page, pace) => {
  const a = await centre(page, '#b'), b = await centre(page, '#t')
  if (!pace) return page.mouse.move(b.x, b.y)
  for (let y = a.y; y < b.y; y += 1) { await page.mouse.move(a.x, y); await wait(page, pace) }
  await page.mouse.move(b.x, b.y)
}
for (const [name, patch] of [['shipped', {}], ['reach', { js: [...hint, ...reach] }], ['all', all], ['all, no gap', { ...all, css: [...outline, ...noGap] }]]) {
  await run('reach', `reach, ${name}`, async (t) => {
    const { page, see, expect, engine } = t
    const good = engine === 'chromium' || name !== 'shipped'
    const start = async () => { await load(t, `<p style="padding:3rem 8rem">${icon()}</p><button id="x">Next</button>`, patch) }
    for (const [how, pace] of [['in one move', 0], ['1px each 10ms', 10], ['1px each 60ms', 60]]) {
      await start(); await page.hover('#b'); await wait(page); await toHint(page, pace); await wait(page, 1000)
      const stays = await open(page)
      // 1px each 10ms sits near the 144ms the hint waits, so it is only recorded.
      if (pace === 10) see(`${how}: shown after 1s on the hint`, stays); else expect(`${how}: shown after 1s on the hint`, stays, pace ? name === 'all, no gap' : good)
      await page.mouse.move(600, 400); await wait(page, 400); expect(`${how}: gone after leaving`, await open(page), false)
    }
    await start(); await page.hover('#b'); await wait(page); await toHint(page, 0); await wait(page, 300); await page.keyboard.press('Escape'); await wait(page, 600)
    expect('Escape with the pointer on the hint: still shown', await open(page), false)
    await start(); await page.focus('#b'); await wait(page); await page.hover('#b'); await page.mouse.move(600, 400); await wait(page, 400)
    see('focus on the control, pointer passes and leaves: shown', await open(page))
    await start(); await page.focus('#b'); await wait(page); await toHint(page, 0); await wait(page, 300); await page.evaluate(() => x.focus()); await wait(page, 400)
    see('pointer on the hint, focus leaves: shown', await open(page))
    await page.mouse.move(600, 400); await wait(page, 400); expect('then the pointer leaves: shown', await open(page), false)
    await start(); await page.focus('#b'); await wait(page); await toHint(page, 0); await wait(page, 300); await page.mouse.move(600, 400); await page.evaluate(() => x.focus()); await wait(page, 400)
    expect('focus and pointer both gone: shown', await open(page), false)
    await start(); await page.focus('#b'); await wait(page); await toHint(page, 0); await wait(page, 300); await page.mouse.down(); await page.mouse.up(); await wait(page, 400)
    see('a click on the hint: [shown, focus]', [await open(page), await focused(page)])
  })
}

// ---- 3. a tap ----
const taps = `<p style="padding:2rem">${icon('b', 't', 'Words', 'type="button"')}</p><p style="padding:2rem"><input id="f" interestfor="tf" aria-label="Name"><insufferable-tooltip id="tf" popover="hint">Field words</insufferable-tooltip></p><button id="x">Elsewhere</button>
  <dialog id="d"><button id="c">Close</button></dialog><script>b.onclick = () => { if (window.opens) d.showModal() }; c.onclick = () => d.close()</script>`
for (const [name, patch] of [['shipped', {}], ['focus-visible', { js: [...hint, ...visible] }], ['memory', { js: [...hint, ...memory] }], ['all', all]]) {
  await run('tap', `tap, ${name}`, async (t) => {
    const { page, see, expect, engine } = t
    const at = async () => { await wait(page); return open(page) }
    const tab = engine === 'webkit' ? 'Alt+Tab' : 'Tab'
    await load(t, taps, patch); await page.tap('#b'); const tapped = await at()
    expect('a tap: shown', tapped, engine === 'firefox' && name === 'shipped')
    await load(t, taps, patch); await page.click('#b'); see('a click, pointer resting: shown', await at()); await page.mouse.move(600, 500); expect('then pointer away: shown', await at(), false)
    await load(t, taps, patch); await page.keyboard.press(tab); expect('Tab: [focus, shown]', [await focused(page), await at()], ['b', true])
    for (const by of ['keys', 'mouse', 'tap']) {
      await load(t, taps, patch); await page.evaluate(() => { window.opens = true })
      if (by === 'keys') { await page.focus('#b'); await page.keyboard.press('Enter'); await wait(page, 300); await page.keyboard.press('Escape') }
      else { await page[by === 'mouse' ? 'click' : 'tap']('#b'); await wait(page, 300); await page[by === 'mouse' ? 'click' : 'tap']('#c') }
      await wait(page); see(`dialog opened and closed by ${by}: [focus, shown]`, [await focused(page), await open(page)])
    }
    await load(t, taps, patch); await page.tap('#x'); await page.evaluate(() => b.focus()); see('a tap elsewhere, then focus from script: shown', await at())
    await load(t, taps, patch); await page.tap('#f'); await wait(page); see('text field, tap: shown', await open(page, 'tf'))
    await load(t, taps, patch); await page.click('#f'); await page.mouse.move(600, 500); await wait(page); see('text field, click and leave: shown', await open(page, 'tf'))
  }, { hasTouch: true })
}

// ---- 4. said twice ----
const tree = async (page, selector) => {
  const cdp = await page.context().newCDPSession(page)
  const { root } = await cdp.send('DOM.getDocument')
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector })
  const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })
  await cdp.detach()
  return [nodes[0].name?.value ?? '', nodes[0].description?.value ?? '']
}
const named = (words, more = '') => `<button id="b" interestfor="t" aria-label="Settings" ${more}>S</button><insufferable-tooltip id="t" popover="hint">${words}</insufferable-tooltip><p id="own">Own note</p>`
for (const [name, patch] of [['shipped', {}], ['left out when the same', { js: once }], ['all', all]]) {
  await run('twice', `twice, ${name}`, async (t) => {
    const { page, see, expect, engine } = t
    for (const [label, html] of [['same words', named('Settings')], ['more said', named('Settings of this notebook')], ['same, with its own description', named('Settings', 'aria-describedby="own"')], ['more, with its own', named('Open the settings', 'aria-describedby="own"')]]) {
      await load(t, html, patch)
      see(`${label}: attribute`, await page.getAttribute('#b', 'aria-describedby'))
      if (engine === 'chromium') see(`${label}: [name, description]`, await tree(page, '#b'))
      if (html.includes('aria-describedby="own"')) expect(`${label}: own id kept`, (await page.getAttribute('#b', 'aria-describedby')).split(' ')[0], 'own')
    }
    if (engine !== 'chromium') return
    await load(t, named('Settings'), patch); expect('same words, what Chromium says', await tree(page, '#b'), ['Settings', name === 'shipped' ? 'Settings' : ''])
    await blank0(t, '<button id="b" aria-label="Settings" title="Settings">S</button>'); see('title, same words', await tree(page, '#b'))
    await blank0(t, '<button id="b" aria-label="Frame" title="Frame the selection (F)">S</button>'); see('title, more said', await tree(page, '#b'))
    await blank0(t, '<button id="b" interestfor="t" aria-label="Settings">S</button><div id="t" popover="hint">Settings</div>'); see('no kit script, same words', await tree(page, '#b'))
  }, { engines: ['chromium', 'firefox'] })
}
async function blank0({ page, blank }, html) { await alter(page, {}); await blank(html) }

// ---- 5. seen ----
const box = (page) => page.evaluate(() => { const r = t.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height } })
/** How many of the pixels along the hint's own edge differ from the page just outside it. */
async function edge(page) {
  const r = await box(page)
  const png = await page.screenshot({ clip: { x: Math.round(r.x) - 3, y: Math.round(r.y) - 3, width: Math.round(r.width) + 6, height: Math.round(r.height) + 6 } })
  return page.evaluate(async (data) => {
    const image = new Image(); image.src = `data:image/png;base64,${data}`; await image.decode()
    const c = document.createElement('canvas'); c.width = image.width; c.height = image.height
    const g = c.getContext('2d'); g.drawImage(image, 0, 0)
    const px = (x, y) => g.getImageData(x, y, 1, 1).data.join()
    const page = px(0, 0); let differ = 0
    for (let x = 12; x < c.width - 12; x++) for (const y of [3, c.height - 4]) if (px(x, y) !== page) differ++
    return differ > (c.width - 24)
  }, png.toString('base64'))
}
for (const [name, patch] of [['shipped', {}], ['border', { css: border }], ['outline', { css: outline }]]) {
  await run('seen', `forced colours, ${name}`, async (t) => {
    const { page, see, expect } = t
    for (const forced of ['none', 'active']) {
      await page.emulateMedia({ forcedColors: forced })
      await load(t, `<p style="padding:2rem 8rem">${icon()}</p>`, patch); await page.focus('#b'); await wait(page)
      const r = await box(page)
      see(`forced ${forced}: width, height`, [Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10])
      if (forced === 'active') expect('an edge can be seen', await edge(page), name !== 'shipped')
    }
  }, { engines: ['chromium', 'firefox'] })
}
const long = 'The file\'s colours, or plain grey, 3D only (K)'
await run('seen', 'place at 320 by 256, all patches', async (t) => {
  const { page, see, expect } = t
  const bad = []
  for (const [v, top] of [['top', '0'], ['middle', 'calc(50% - 1rem)'], ['bottom', 'calc(100% - 2rem)']]) for (const [h, left] of [['left', '0'], ['centre', 'calc(50% - 1rem)'], ['right', 'calc(100% - 2rem)']]) {
    await load(t, `<style>#b{position:fixed;top:${top};left:${left};width:2rem;height:2rem;padding:0;min-width:0;min-height:0}</style>${icon('b', 't', long)}`, all); await page.focus('#b'); await wait(page)
    const [p, c] = await page.evaluate(() => [t.getBoundingClientRect().toJSON(), b.getBoundingClientRect().toJSON()])
    const whole = p.left >= 0 && p.top >= 0 && p.right <= 320 && p.bottom <= 256 && p.width > 0
    const covers = p.left < c.right && p.right > c.left && p.top < c.bottom && p.bottom > c.top
    if (!whole || covers) bad.push([`${v} ${h}`, { whole, covers }])
    see(`${v} ${h}: hint [left, top, right, bottom]`, [p.left, p.top, p.right, p.bottom].map(Math.round))
  }
  expect('places where it is cut off or covers its control', bad, [])
}, { viewport: { width: 320, height: 256 } })

// What an engine makes of a popover value it does not know: the ground for the deletion.
await run('late', 'an unknown popover value', async ({ page, blank, expect }) => {
  await blank('<div id="t" popover="bogus">Words</div>')
  expect('[state, opens by script]', await page.evaluate(() => { t.showPopover(); return [t.popover, t.matches(':popover-open')] }), ['manual', true])
})

// ---- 6. late controls ----
await run('late', 'late control, shipped', async (t) => {
  const { page, see, expect, engine } = t
  await load(t, `<p style="padding:3rem"><span id="host"></span></p><insufferable-tooltip id="t" popover="hint">Words</insufferable-tooltip>`)
  await page.evaluate(() => { host.innerHTML = '<button id="b" interestfor="t" aria-label="Icon">I</button>' })
  expect('described', await page.getAttribute('#b', 'aria-describedby'), null)
  await page.hover('#b'); await wait(page); expect('hint shows on hover', await open(page), true)
  if (engine !== 'chromium') return
  await load(t, `<p style="padding:3rem"><span id="host"></span></p><insufferable-tooltip id="t" popover="hint">Words</insufferable-tooltip>`)
  await page.evaluate(() => { host.innerHTML = '<button id="b" interestfor="t" aria-label="Icon">I</button>' })
  see('closed, [name, description]', await tree(page, '#b'))
})

// The one engine with interestfor: does it also show a manual popover? That is what a browser with interestfor and no hint kind would have after the deletion.
await run('late', 'interestfor on a manual popover', async ({ page, blank, expect }) => {
  await blank('<p style="padding:3rem"><button id="b" interestfor="t">I</button></p><div id="t" popover="manual">Words</div>')
  await page.hover('#b'); await wait(page, 1000)
  expect('shown', await open(page), true)
}, { engines: ['chromium'] })

// Does Chromium describe a control from interestfor alone, with no kit script?
await run('late', 'interestfor alone', async ({ page, blank, see }) => {
  for (const role of ['', 'role="tooltip"']) {
    await blank(`<button id="b" interestfor="t" aria-label="Icon">I</button><div id="t" popover="hint" ${role}>Words</div>`)
    see(`${role || 'no role'}: [name, description]`, await tree(page, '#b'))
  }
}, { engines: ['chromium'] })

// ---- the reason on a disabled button ----
for (const how of ['disabled', 'aria-disabled="true"']) {
  await run('disabled', `${how}, all patches`, async (t) => {
    const { page, expect, see, engine } = t
    const html = `<p style="padding:3rem"><button id="a">Before</button> ${icon('b', 't', 'Nothing to undo', how)} <button id="z">After</button></p>`
    const soft = how !== 'disabled'
    for (const [name, patch] of [['shipped', {}], ['patched', all]]) {
      await load(t, html, patch); await page.focus('#a'); await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); await wait(page)
      expect(`${name}, key: [focus, shown]`, [await focused(page), await open(page)], soft ? ['b', true] : ['z', false])
      await load(t, html, patch); await page.hover('#b', { force: true }); await wait(page); see(`${name}, pointer: shown`, await open(page))
      await load(t, html, patch); await page.tap('#b', { force: true }); await wait(page); see(`${name}, tap: shown`, await open(page))
    }
    if (engine === 'chromium') see('[name, description]', await tree(page, '#b'))
  }, { hasTouch: true })
}
