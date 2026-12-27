// The waiting button: its name, what of its content shows, its width and its ring, under three ways of hiding
// the content; then forced colours (emulated) and two checks on what the document says.
import { probe } from './browser.mjs'

const RULES = {
  shipped: '',
  opacity: "button[aria-busy='true'] > * { visibility: visible; opacity: 0 }",
  inherit: "button[aria-busy='true'] > * { visibility: visible }",
  filter: "button[aria-busy='true'] > * { visibility: visible; filter: opacity(0) }",
}
const CASES = {
  words: '<button id="b">Status</button>',
  span: '<button id="b"><span>Status</span></button>',
  'icon+words': '<button id="b" title="Walk the watched folder"><insufferable-icon name="folder"></insufferable-icon> <span class="label">Status</span></button>',
  'icon button': '<button id="b" aria-label="Status"><insufferable-icon name="folder"></insufferable-icon></button>',
  count: '<button id="b">Status <data value="3">3</data></button>',
  kbd: '<button id="b">Status <kbd>Enter</kbd></button>',
  'solid kbd': '<button id="b" class="solid">Status <kbd><kbd>Ctrl</kbd>+<kbd>P</kbd></kbd></button>',
}
const icon = '<script type="module" src="/dist/components/icon.js"></script>'
const still = '<style>*, *::after { animation: none !important; transition: none !important }</style>'
const settle = async (page) => { await page.evaluate(() => Promise.all([customElements.whenDefined('insufferable-icon'), document.fonts.ready])); await page.waitForTimeout(100) }
const diff = (page, a, b) => page.evaluate(async (two) => {
  const [p, q] = await Promise.all(two.map(async (s) => { const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }))
  let n = p.length === q.length ? 0 : -1; for (let k = 0; k < p.length; k += 4) if (Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 12) n++
  return n
}, [a.toString('base64'), b.toString('base64')])

await probe('button: hiding the content and keeping the name', async ({ page, blank, engine, see, expect }) => {
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  const name = async () => {
    const out = { snapshot: (await page.locator('#b').ariaSnapshot()).split('\n')[0], byRole: await page.getByRole('button', { name: /^Status( (3|Enter|Ctrl ?\+ ?P))?$/ }).count() }
    if (cdp) {
      const { root } = await cdp.send('DOM.getDocument'); const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#b' })
      const { nodes } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false }); out.cdp = nodes[0].name?.value
    }
    return out
  }
  for (const [rule, css] of Object.entries(RULES)) for (const [kind, html] of Object.entries(CASES)) {
    await blank(`${still}<style>${css} body { padding: 20px }</style>${html}${icon}`); await settle(page)
    const width = () => page.$eval('#b', (b) => b.getBoundingClientRect().width.toFixed(1))
    const busy = (on) => page.$eval('#b', (b, on) => { b.ariaBusy = on ? 'true' : null }, on)
    const before = await width(), rest = (await name()).cdp
    await busy(true); await page.mouse.move(0, 0)
    const during = await width(), named = await name(), clip = await page.locator('#b').boundingBox(), shot = await page.screenshot({ clip })
    // The same busy button emptied, at the same size: any difference is content that shows.
    await page.$eval('#b', (b, box) => { b.dataset.html = b.innerHTML; b.style.cssText = `inline-size:${box.width}px;block-size:${box.height}px`; b.replaceChildren() }, clip)
    const empty = await page.screenshot({ clip })
    await page.addStyleTag({ content: '#b::after { content: none !important }' })
    const ringless = await page.screenshot({ clip })
    const leak = await diff(page, shot, empty), ring = await diff(page, empty, ringless)
    await page.$eval('#b', (b) => { b.innerHTML = b.dataset.html; b.style.cssText = ''; b.ariaBusy = null })
    see(`${rule} | ${kind}`, { ...named, rest, width: [before, during, await width()], shows: leak, ring })
  }
  // Tabularius's own markup: title, icon, span.
  for (const [rule, css] of [['shipped', ''], ['opacity', RULES.opacity]]) {
    await blank(`<style>${css}</style><button id="b" title="Walk the watched folder"><insufferable-icon name="folder"></insufferable-icon> <span class="label">Status</span></button>${icon}`); await settle(page)
    await page.$eval('#b', (b) => { b.ariaBusy = 'true' })
    expect(`${rule}: a button called Status is found`, await page.getByRole('button', { name: 'Status', exact: true }).count(), rule === 'shipped' ? 0 : 1)
    if (cdp) expect(`${rule}: Chromium's own name`, (await name()).cdp, rule === 'shipped' ? 'Walk the watched folder' : 'Status')
  }
})

const FORCED = {
  shipped: '',
  opacity: RULES.opacity,
  'no side': 'button[aria-busy=true]::after { border-inline-end-width: 0 }',
  'no top': 'button[aria-busy=true]::after { border-block-start-width: 0 }',
  dashed: 'button[aria-busy=true]::after { border-style: dashed }',
  'button dashed': '@media (forced-colors: active) { button[aria-busy=true] { border-style: dashed } }',
  'system colour': '@media (forced-colors: active) { button[aria-busy=true]::after { border-color: GrayText; border-block-start-color: ButtonText } }',
  'ring colour': 'button[aria-busy=true]::after { color: initial }',
  'ring colour, no side': 'button[aria-busy=true]::after { color: initial; border-inline-end-width: 0 }',
  'fill clear': '@media (forced-colors: active) { button[aria-busy=true] { -webkit-text-fill-color: transparent } }',
}
for (const colorScheme of ['dark', 'light']) await probe(`button: forced colours (emulated), ${colorScheme}`, async ({ page, blank, engine, see }) => {
  for (const [rule, css] of Object.entries(FORCED)) for (const kind of ['words', 'span', 'icon+words']) {
    await blank(`${still}<style>${css} body { padding: 20px }</style>${CASES[kind]}${icon}`); await settle(page)
    await page.$eval('#b', (b) => { b.ariaBusy = 'true' })
    const clip = await page.locator('#b').boundingBox(), shot = await page.screenshot({ clip })
    const after = await page.$eval('#b', (b) => { const s = getComputedStyle(b, '::after'), o = getComputedStyle(b); return { button: [o.color, o.borderTopColor, o.borderTopStyle], ring: [s.borderTopColor, s.borderRightColor], widths: [s.borderTopWidth, s.borderRightWidth], size: s.width, style: s.borderTopStyle } })
    const style = await page.addStyleTag({ content: '#b::after { content: none !important }' })
    const ring = await diff(page, shot, await page.screenshot({ clip }))
    await style.evaluate((n) => n.remove())
    // Content that shows: the busy button against itself emptied at the same size.
    await page.$eval('#b', (b, box) => { b.style.cssText = `inline-size:${box.width}px;block-size:${box.height}px`; b.replaceChildren() }, clip)
    const words = await diff(page, shot, await page.screenshot({ clip }))
    await blank(`${still}<style>${css} body { padding: 20px }</style>${CASES[kind]}${icon}`); await settle(page)
    await page.$eval('#b', (b) => { b.ariaBusy = 'true' })
    await page.screenshot({ clip, path: `${process.env.SHOTS}/${engine}-${colorScheme}-${rule}-${kind}.png`.replaceAll(' ', '_') })
    see(`${rule} | ${kind}`, { ring, shows: words, ...after })
  }
  // Unavailable and pressed against an ordinary button, same words, same place.
  for (const [rule, css] of [['shipped', ''], ['shape', '@media (forced-colors: active) { button[aria-disabled=true] { border-style: dashed } button[aria-pressed=true] { text-decoration: underline 3px } }']]) for (const variant of ['', 'solid', 'plain']) {
    await blank(`${still}<style>${css} body { padding: 20px }</style><button id="b" class="${variant}">Unread</button>`)
    const clip = await page.locator('#b').boundingBox(), plain = await page.screenshot({ clip }), out = {}
    for (const attr of ['aria-disabled', 'disabled', 'aria-pressed']) {
      await page.$eval('#b', (b, a) => b.setAttribute(a, a === 'disabled' ? '' : 'true'), attr)
      const shot = await page.screenshot({ clip }); out[attr] = await diff(page, plain, shot)
      await page.screenshot({ clip, path: `${process.env.SHOTS}/${engine}-${colorScheme}-${rule}-${variant || 'outlined'}-${attr}.png` })
      await page.$eval('#b', (b, a) => b.removeAttribute(a), attr)
    }
    await page.screenshot({ clip, path: `${process.env.SHOTS}/${engine}-${colorScheme}-${rule}-${variant || 'outlined'}-rest.png` })
    see(`${rule} | ${variant || 'outlined'}: pixels unlike an ordinary button`, out)
  }
}, { engines: ['chromium', 'firefox'], forcedColors: 'active', colorScheme })

await probe('button: a second press, and reset', async ({ page, blank, see, expect }) => {
  for (const unavailable of [true, false]) {
    await blank(`<button id="b">Save</button><script>window.clicks = window.sent = 0; b.onclick = () => { clicks++; if (b.ariaBusy) return; sent++; b.ariaBusy = 'true'; ${unavailable ? "b.ariaDisabled = 'true'" : ''} }</script>`)
    for (let i = 0; i < 3; i++) await page.click('#b', { force: true })
    expect(`${unavailable ? 'aria-busy and aria-disabled' : 'aria-busy alone'}, early return: [clicks, sent]`, await page.evaluate(() => [clicks, sent]), [3, 1])
  }
  await blank('<form><button type="button" aria-pressed="true">Bold</button><button aria-busy="true" aria-disabled="true">Save</button></form>')
  const after = await page.evaluate(() => { document.forms[0].reset(); return [...document.querySelectorAll('button')].map((b) => [b.ariaPressed, b.ariaBusy, b.ariaDisabled]) })
  expect('after form.reset(): [pressed, busy, disabled]', after, [['true', null, null], [null, 'true', 'true']])
})

const RING = 'button[aria-busy=true]::after { color: initial }'
await probe('button: the ring colour changes nothing outside forced colours', async ({ page, blank, expect }) => {
  for (const [variant, attr] of [['', ''], ['solid', ''], ['', 'aria-pressed="true"']]) {
    const shots = []
    for (const css of ['', RING]) {
      await blank(`${still}<style>${css} body { padding: 20px }</style><button id="b" class="${variant}" ${attr} aria-busy="true">Status</button>`)
      shots.push(await page.screenshot({ clip: await page.locator('#b').boundingBox() }))
    }
    expect(`${variant || 'outlined'} ${attr}: pixels changed`, await diff(page, ...shots), 0)
  }
})
await probe('button: disabled written in the markup, forced colours (emulated)', async ({ page, blank, see }) => {
  const out = {}
  for (const variant of ['', 'solid', 'plain']) {
    const shots = []
    for (const attr of ['', 'disabled']) {
      await blank(`${still}<style>body { padding: 20px }</style><button id="b" class="${variant}" ${attr}>Unread</button>`)
      shots.push(await page.screenshot({ clip: await page.locator('#b').boundingBox() }))
    }
    out[variant || 'outlined'] = await diff(page, ...shots)
  }
  see('pixels unlike an ordinary button', out)
}, { engines: ['chromium', 'firefox'], forcedColors: 'active' })
