// A refused question answered by radio buttons or boxes: what each group draws, when refused by the browser,
// by the server (aria-invalid on the fieldset), or by both (the recipe's script), as shipped and with each
// candidate override. SHOTS=<folder> keeps the pictures.
import { mkdirSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { probe } from './browser.mjs'

const shots = process.env.SHOTS ?? `${tmpdir()}/insufferable-choice-refused`
mkdirSync(shots, { recursive: true })
const script = readFileSync(new URL('../recipes/refused-and-corrected.md', import.meta.url), 'utf8')
  .match(/<script>\n(\{\n  const told[\s\S]*?)<\/script>/)[1]

const words = { baked: 'Baked', jam: 'Jam', raw: 'Raw' }
const legends = { plain: 'How will you cook it?', choices: 'Which crate?', segmented: 'How ripe?', boxes: 'Who is told?' }
const group = (kind, { name = kind, sound = false, server = false, role = true, why: said = server } = {}) => {
  const type = kind === 'boxes' ? 'checkbox' : 'radio'
  const items = Object.entries(words).map(([value, word], i) => `<label><input type="${type}" name="${name}" value="${value}"${type === 'radio' && !i ? ' required' : ''}${sound && !i ? ' checked' : ''}> ${kind === 'choices' ? `<span>${word}</span><small>From the north wall</small>` : word}</label>`).join(' ')
  const attrs = [`id="q-${name}"`, kind === 'choices' || kind === 'segmented' ? `class="${kind}"` : '', role && type === 'radio' ? 'role="radiogroup"' : '', server ? `aria-invalid="true" aria-describedby="why-${name}"` : ''].join(' ')
  const why = said ? `<small class="why" id="why-${name}">Choose one, please.</small>` : ''
  return `<fieldset ${attrs}><legend>${legends[kind]}</legend>${items}${why}</fieldset>`
}
const text = (name, { sound = false, server = false } = {}) => `<p><label>${name} <input name="${name}" required${sound ? ' value="Orchard"' : ''}${server ? ' aria-invalid="true"' : ''}></label></p>`
const style = '<style>body{padding:16px;max-width:36rem} fieldset{margin:0 0 12px} p{margin:0 0 12px} .why{display:block;color:var(--ins-color-danger)} *{transition:none!important}</style>'

// The candidates. Each reads the group's mark; (d) also a refused radio inside.
const mark = '[aria-invalid=true]'
const candidates = {
  shipped: '',
  ring: `fieldset${mark} input:is([type=radio],[type=checkbox]):not(:focus-visible){outline-color:var(--ins-color-danger)}`,
  edge: `fieldset${mark}{outline:2px solid var(--ins-color-danger);outline-offset:4px}`,
  'segmented-edge': `fieldset.segmented:is(${mark},:has(:user-invalid)){border-color:var(--ins-color-danger)}`,
}

const page_ = (kind, way, css, { control = true } = {}) => {
  const server = way === 'server'
  const rule = kind === 'boxes' && way !== 'server' ? `<script>{const b=document.forms[0].elements.boxes[0];const r=()=>b.setCustomValidity([...document.forms[0].elements.boxes].some(x=>x.checked)?'':'Choose at least one.');b.form.addEventListener('input',r);b.form.addEventListener('click',r)}</script>` : ''
  return `${style}<style>${css}</style><form action="/blank.html">${group(kind, { server })}${control ? text('Name', { server }) : ''}<button>Add</button></form>${rule}${way === 'both' || way === 'served+script' ? `<script>${script}</script>` : ''}`
}

const read = (page, kind) => page.evaluate((kind) => {
  const set = document.getElementById(`q-${kind}`), s = getComputedStyle(set), danger = (() => { const e = document.body.appendChild(document.createElement('i')); e.style.color = 'var(--ins-color-danger)'; const c = getComputedStyle(e).color; e.remove(); return c })()
  const inputs = [...set.querySelectorAll('input')]
  const name = document.querySelector('[name=Name]')
  const red = (e) => { const c = getComputedStyle(e); return c.outlineStyle !== 'none' && c.outlineColor === danger && +c.opacity > 0 }
  return {
    mark: set.getAttribute('aria-invalid'),
    userInvalid: inputs.filter((i) => i.matches(':user-invalid')).length,
    redRings: inputs.filter(red).length,
    groupRed: red(set) || (s.borderStyle !== 'none' && s.borderTopColor === danger),
    focus: inputs.includes(document.activeElement) ? `radio${document.activeElement.matches(':focus-visible') ? ' visible' : ''}` : document.activeElement.name || document.activeElement.tagName,
    words: [...set.querySelectorAll('.why')].filter((e) => !e.hidden).map((e) => e.textContent).join('') ,
    textRed: name ? getComputedStyle(name).borderTopColor === danger : null,
  }
}, kind)

// Red pixels of the group, the words hidden so that only the drawing counts. Colour is blind in forced colours, so also: changed pixels against the sound group.
const picture = async (page, kind, path) => {
  await page.evaluate(() => document.activeElement.blur())
  await page.addStyleTag({ content: '.why{visibility:hidden}' })
  await page.waitForTimeout(100)
  const box = await page.locator(`#q-${kind}`).boundingBox()
  const shot = await page.screenshot({ clip: { x: box.x - 8, y: box.y - 8, width: box.width + 16, height: box.height + 16 }, path })
  return shot.toString('base64')
}
const redPixels = (page, b64) => page.evaluate(async (s) => {
  const i = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0)
  const p = c.getImageData(0, 0, i.width, i.height).data; let n = 0
  for (let k = 0; k < p.length; k += 4) if (p[k] > 120 && p[k] - p[k + 1] > 60 && p[k] - p[k + 2] > 50) n++
  return n
}, b64)
const layout = (page, kind) => page.evaluate((kind) => JSON.stringify([...document.getElementById(`q-${kind}`).querySelectorAll('*')].filter((e) => !e.matches('.why')).map((e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height] })), kind)

const axNode = async (page, cdp, selector) => {
  const { root } = await cdp.send('DOM.getDocument')
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector })
  const { nodes: [n] } = await cdp.send('Accessibility.getPartialAXTree', { nodeId, fetchRelatives: false })
  return { role: n.role?.value, name: n.name?.value ?? '', description: n.description?.value ?? '', invalid: n.properties?.find((p) => p.name === 'invalid')?.value.value }
}

const kinds = Object.keys(legends)

await probe('choice refused', async ({ page, blank: open, engine, see, expect, ax }) => {
  const blank = async (html) => { await open(html); await page.evaluate(() => document.fonts.ready) }
  console.log(' -- the name and the mark, with and without role=radiogroup')
  const cdp = engine === 'chromium' ? await page.context().newCDPSession(page) : null
  for (const kind of kinds) for (const role of kind === 'boxes' ? [false] : [false, true]) {
    await blank(`<form>${group(kind, { server: true, role })}</form>`)
    const got = cdp ? await axNode(page, cdp, `#q-${kind}`) : (await ax(`#q-${kind}`)).split('\n')[0]
    see(`${kind}${role ? ' radiogroup' : ''} (${cdp ? 'Chromium tree' : "Playwright's own reading"})`, got)
    if (cdp) expect(`${kind}: named by its legend`, got.name, legends[kind])
  }

  console.log(' -- three refusals, as shipped')
  for (const kind of kinds) for (const way of ['browser', 'server', 'both']) {
    await blank(page_(kind, way, ''))
    if (way !== 'server') { await page.getByRole('button').click(); await page.waitForTimeout(150) }
    const got = await read(page, kind)
    const red = await redPixels(page, await picture(page, kind, `${shots}/${engine}-${kind}-${way}.png`))
    see(`${kind} / ${way}`, { ...got, redPixels: red })
    expect(`control, ${kind} / ${way}: the text field reddens`, got.textRed, true)
    if (way === 'server') expect(`${kind} / server: nothing drawn on the group`, red, 0)
    if (way !== 'server' && (kind === 'plain' || kind === 'choices')) expect(`${kind} / ${way}: red is drawn`, red > 0, true)
    if (way !== 'server' && kind === 'segmented') see(`${kind} / ${way}: red pixels`, red)
  }

  console.log(' -- the candidates: red pixels by kind and refusal; movement')
  for (const [name, css] of Object.entries(candidates)) for (const kind of kinds) {
    if (name === 'segmented-edge' && kind !== 'segmented') continue
    const row = {}
    for (const way of ['browser', 'server', 'both']) {
      await blank(page_(kind, way, css))
      const before = way === 'server' ? null : await layout(page, kind)
      if (way !== 'server') { await page.getByRole('button').click(); await page.waitForTimeout(150) }
      if (way === 'browser') expect(`${name} ${kind}: nothing moves`, await layout(page, kind), before)
      row[way] = await redPixels(page, await picture(page, kind, `${shots}/${engine}-${kind}-${way}-${name}.png`))
    }
    see(`${name} / ${kind}: red pixels`, row)
    // control: an unmarked group is as shipped
    const bare = []
    for (const c of ['', css]) { await blank(`${style}<style>${c}</style><form>${group(kind)}</form>`); bare.push(await picture(page, kind)) }
    expect(`control, ${name} ${kind}: an unmarked group is unchanged`, bare[0] === bare[1], true)
  }

  console.log(' -- clearing: the server case from the keyboard, then a click or an arrow')
  for (const kind of kinds) for (const how of ['click', 'keys']) for (const way of ['server', 'served+script', 'both']) {
    if (way !== 'served+script') await blank(page_(kind, way, candidates.ring))
    if (way === 'served+script') await blank(`${style}<style>${candidates.ring}</style><form action="/blank.html">${group(kind, { server: true })}<button>Add</button></form><script>${script}</script>`)
    if (way === 'both') { await page.getByRole('button').click(); await page.waitForTimeout(150) }
    const first = page.locator(`#q-${kind} input`).first()
    if (how === 'click') await page.locator(`#q-${kind} label`).nth(1).click()
    else {
      await page.locator(`#q-${kind}`).evaluate((e) => e.insertAdjacentHTML('beforebegin', '<button type="button" id="above">above</button>'))
      await page.locator('#above').focus()
      // WebKit tabs to radio buttons only with Alt
      await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab')
      see(`${kind} ${way}: Tab arrives`, await read(page, kind).then((r) => ({ focus: r.focus, redRings: r.redRings, ringOnFocused: null })))
      await first.evaluate((e) => getComputedStyle(e).outlineColor).then((c) => see(`${kind} ${way}: first one's outline`, c))
      await page.keyboard.press(kind === 'boxes' ? 'Space' : 'ArrowRight')
    }
    await page.waitForTimeout(100)
    const got = await read(page, kind)
    see(`${kind} / ${way} / after ${how}`, { mark: got.mark, userInvalid: got.userInvalid, redRings: got.redRings, words: got.words, boxMarks: kind === 'boxes' ? await page.$$eval('#q-boxes input', (a) => a.map((e) => e.getAttribute('aria-invalid'))) : undefined })
  }
}, { viewport: { width: 640, height: 600 } })

console.log('\n -- forced colours: changed pixels, refused by the server against sound')
await probe('choice refused, forced colours', async ({ page, blank, engine, see, expect }) => {
  for (const [name, css] of Object.entries(candidates)) for (const kind of kinds) {
    if (name === 'segmented-edge' && kind !== 'segmented') continue
    const two = []
    for (const server of [false, true]) { await blank(`${style}<style>${css}</style><form>${group(kind, { server, why: true })}</form>`); two.push(await picture(page, kind, `${shots}/forced-${engine}-${kind}-${name}-${server ? 'refused' : 'sound'}.png`)) }
    see(`${name} / ${kind}: the refused picture differs`, two[0] !== two[1])
    if (name === 'edge') expect(`${kind}: an edge shows in forced colours`, two[0] !== two[1], true)
    if (name === 'shipped') expect(`${kind}: nothing shows as shipped`, two[0] === two[1], true)
  }
}, { engines: ['chromium', 'firefox'], forcedColors: 'active', viewport: { width: 640, height: 500 } })

// One page of six questions, the third refused by the server, for the eye.
await probe('choice refused, at a glance', async ({ page, blank, see }) => {
  for (const [name, css] of Object.entries(candidates)) for (const kind of ['plain', 'choices', 'segmented']) {
    if (name === 'segmented-edge' && kind !== 'segmented') continue
    const others = kinds.filter((k) => k !== kind)
    await blank(`${style}<style>${css}</style><form>${text('Orchard', { sound: true })}${group(others[0], { sound: true })}${group(kind, { server: true })}${text('Row', { sound: true })}${group(others[1], { sound: true })}${group(others[2], { sound: true })}<button>Add</button></form>`)
    await page.screenshot({ path: `${shots}/glance-${kind}-${name}.png`, fullPage: true })
  }
  see('pictures', shots)
}, { engines: ['chromium'], viewport: { width: 420, height: 800 } })

// Two things a candidate must live with: the forced-colours ring rule that element-choice.mjs proposes, and segmented's own outline.
const mend = '<style>@layer ins.tokens, ins.base, ins.components, ins.forced; @layer ins.forced { @media (forced-colors: active) { :not(:focus-visible, :has(:focus-visible), :user-invalid, [aria-invalid=true]) { outline-style: none } } }</style>'
await probe('choice refused, forced colours with the ring rule', async ({ page, blank, expect }) => {
  for (const [name, shows] of [['ring', false], ['edge', true]]) {
    const two = []
    for (const server of [false, true]) { await blank(`${mend}${style}<style>${candidates[name]}</style><form>${group('plain', { server, why: true })}</form>`); two.push(await picture(page, 'plain')) }
    expect(`${name} shows`, two[0] !== two[1], shows)
  }
}, { engines: ['chromium', 'firefox'], forcedColors: 'active' })

await probe('choice refused, edge against the segmented focus ring', async ({ page, blank, expect }) => {
  await blank(`${style}<style>${candidates.edge}</style><button id="above">above</button>${group('segmented', { server: true })}`)
  await page.locator('#above').focus()
  await page.keyboard.press('Tab')
  expect('the outline is still the danger one, not the accent ring', await page.$eval('#q-segmented', (e) => getComputedStyle(e).outlineColor === getComputedStyle(e.querySelector('.why')).color), true)
}, { engines: ['chromium', 'firefox'] })
