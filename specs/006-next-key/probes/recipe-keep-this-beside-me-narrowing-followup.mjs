// About the kit before phase 3. It holds in a checkout of ebcb8c5, built.
// Three things the first run raised: where Escape leaves the focus under B and what would repair it; which
// events a half-typed word sets off; and the order of a press in the main pane under D.
import { probe } from './browser.mjs'
import { use } from './recipe-keep-this-beside-me-narrowing-variants.mjs'

const scripts = ['toolbar', 'shell'].map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
const filler = Array.from({ length: 30 }, (_, i) => `<p>Line ${i + 1} of the text.</p>`).join('')
const dock = (id) => `<insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="${id}"><button id="${id}-dock" aria-expanded="true" aria-controls="${id}">${id}</button></insufferable-toolbar>`
const style = '<style>html,body{height:100%;margin:0;max-inline-size:none}body>insufferable-shell{height:100%}</style>'
const main = (head = '') => `<main class="pane" aria-label="Document"><header><h1>Document</h1>${head}</header><div><button type="button" id="main-b">Count</button></div>${filler}</main>`
const fields = '<label>Name <input id="f"></label><label>Note <textarea id="t"></textarea></label><div contenteditable id="c" aria-label="Rich">plain words here</div>'
const page1 = `${style}<insufferable-shell>${dock('start')}<aside class="pane" id="start" aria-label="Styles">${fields}${filler}</aside>${main()}</insufferable-shell>${scripts}`
// The only disclosure button of its toolbar, in the main pane's head.
const page2 = `${style}<insufferable-shell>${main('<insufferable-toolbar aria-label="Inspector"><button type="button" id="end-dock" aria-expanded="true" aria-controls="end">Inspector</button></insufferable-toolbar>')}<aside class="pane" id="end" aria-label="Inspector pane"><input id="f" aria-label="Name"></aside></insufferable-shell>${scripts}`

const settle = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 60)))))
const focus = (page) => page.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.id)
async function open(page, blank, name, html) {
  await use(page, name)
  await page.setViewportSize({ width: 1400, height: 700 })
  await blank(html)
  await page.waitForFunction(() => customElements.get('insufferable-shell') && customElements.get('insufferable-toolbar'))
  await settle(page)
}
const narrow = async (page) => { await page.setViewportSize({ width: 900, height: 700 }); await page.waitForFunction(() => document.querySelector('insufferable-shell').matches(':state(narrow)')); await settle(page) }

await probe('narrowing, follow-up', async ({ page, blank, see, expect }) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 80)))
  for (const name of ['A', 'B', 'R']) for (const field of ['f', 't', 'c']) {
    await open(page, blank, name, page1)
    await page.focus(`#${field}`); await page.keyboard.press('ControlOrMeta+a'); await page.keyboard.type('halfway')
    await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft')
    await page.evaluate((field) => { window.log = []; const el = document.getElementById(field); for (const t of ['change', 'blur', 'focus']) el.addEventListener(t, () => log.push(t)) }, field)
    await narrow(page)
    const events = await page.evaluate(() => log.join(' '))
    await page.keyboard.type('Z')
    const word = await page.$eval(`#${field}`, (el) => el.value ?? el.textContent)
    await page.keyboard.press('Escape'); await settle(page)
    see(`${name}, ${{ f: 'input', t: 'textarea', c: 'contenteditable' }[field]}`, { events, word, afterEscape: await focus(page), errors: errors.splice(0) })
  }
  for (const name of ['B', 'S']) {
    await open(page, blank, name, page2)
    await page.focus('#f'); await narrow(page); await page.keyboard.press('Escape'); await settle(page)
    expect(`${name}: only button in its toolbar, after Escape it says`, await page.getAttribute('#end-dock', 'aria-expanded'), name === 'B' ? 'false' : 'true')
  }
  // D: a press in the main pane, held. Does the thing under the pointer move between down and up?
  // The listener is on Count before the button goes down; the control is the same press with nothing focused in the pane.
  for (const typing of [false, true]) {
    await open(page, blank, 'D', page1)
    if (typing) await page.focus('#f')
    await narrow(page)
    await page.evaluate(() => { window.got = []; for (const t of ['mousedown', 'mouseup', 'click']) addEventListener(t, (e) => got.push(`${t} ${e.target.id || e.target.localName}`), true) })
    const at = await page.locator('#main-b').boundingBox()
    await page.mouse.move(at.x + at.width / 2, at.y + at.height / 2); await page.mouse.down(); await page.waitForTimeout(300)
    const moved = await page.locator('#main-b').boundingBox()
    const under = await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e.id || e.localName }, [at.x + at.width / 2, at.y + at.height / 2])
    await page.mouse.up(); await settle(page)
    expect(`D, ${typing ? 'typing' : 'control'}: the click lands on Count`, (await page.evaluate(() => got)).includes('click main-b'), !typing)
    see(`D, ${typing ? 'typing in the pane' : 'nothing focused in the pane (control)'}`, { countBefore: Math.round(at.x), whileDown: Math.round(moved.x), underThePointer: under, events: await page.evaluate(() => got) })
  }
}, { engines: (process.env.ENGINES ?? 'chromium,firefox,webkit').split(',') })
