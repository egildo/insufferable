// Can a page put a callout away with `hidden`, keep a region waiting for it, or wrap it in `role="status"`?
// The repairs are tried on a copy of dist/insufferable.css inside the probe's own page; dist/ is not written.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'

const kit = readFileSync(new URL('../../../dist/insufferable.css', import.meta.url), 'utf8')
const rule = ':is([role=note], [role=alert]) {\n    display: block;'
if (!kit.includes(rule)) throw new Error('the callout rule has moved')
const repairs = {
  shipped: kit,
  'a: no display:block': kit.replace(rule, ':is([role=note], [role=alert]) {'),
  'b: &[hidden]': kit.replace(rule, `${rule}\n    &[hidden] { display: none; }`),
}

const cases = `<div id="w">
  <div id="alert" role="alert" class="danger" hidden><p>Not saved.</p></div>
  <div id="note" role="note" class="danger" hidden><p>Not saved.</p></div>
  <fieldset class="properties"><div class="property"><label for="f">importo</label><input id="f"><div id="row" role="alert" class="warn" hidden><p>Changed.</p></div></div></fieldset>
  <div id="toast" class="toast" role="alert" hidden><p>Not saved.</p></div>
  <p id="p" hidden>p</p><button id="button" hidden>button</button>
  <div id="vdiv" role="note">div</div><p id="vp" role="note">p</p><section id="vsection" role="note">section</section><span id="vspan" role="note">span</span>
  <div id="vtoast" class="toast" role="alert"><p>toast</p></div>
  <fieldset class="properties"><div class="property"><label for="g">importo</label><input id="g"><div id="vrow" role="alert" class="warn"><p>Changed.</p><div><button>Take</button></div></div></div></fieldset>
</div>`

await probe('callout: hidden, and two repairs', async ({ page, blank, see, expect }) => {
  const out = {}
  for (const [name, css] of Object.entries(repairs)) {
    await blank(`<style>${css}</style>${cases}`, { css: false })
    out[name] = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#w [id]')].filter((e) => !['f', 'g'].includes(e.id)).map((e) => {
      const s = getComputedStyle(e), r = e.getBoundingClientRect()
      return [e.id, `${s.display} ${Math.round(r.width)}x${Math.round(r.height)}`]
    })))
    see(name, out[name])
  }
  const shown = (name) => ['alert', 'note', 'row', 'toast', 'p', 'button'].filter((id) => !out[name][id].startsWith('none'))
  expect('shipped: drawn despite hidden (p and button are the controls)', shown('shipped'), ['alert', 'note', 'row', 'toast'])
  expect('a: still drawn', shown('a: no display:block'), ['row', 'toast'])
  expect('b: still drawn', shown('b: &[hidden]'), ['row'])
  const changed = (name) => Object.keys(out.shipped).filter((id) => id.startsWith('v') && out[name][id] !== out.shipped[id])
  expect('a: visible cases that change', changed('a: no display:block'), ['vspan'])
  expect('b: visible cases that change', changed('b: &[hidden]'), [])
})

const others = {
  avatar: '<span class="avatar">AB</span>', avatars: '<ul class="avatars"><li><span class="avatar">A</span></li></ul>', breadcrumb: '<ol class="breadcrumb"><li><a href="#">A</a></li></ol>',
  button: '<button>A</button>', card: '<div class="card"><p>A</p></div>', chips: '<ul class="chips"><li>A</li></ul>', choice: '<label><input type="checkbox"> A</label>', switch: '<input type="checkbox" role="switch">',
  checkbox: '<input type="checkbox">', choices: '<fieldset class="choices"><legend>A</legend></fieldset>', count: '<button>A <data value="3">3</data></button>', 'dialog[open]': '<dialog open><p>A</p></dialog>',
  disclosure: '<details><summary>A</summary></details>', divider: '<hr>', drawer: '<dialog class="drawer" open><p>A</p></dialog>', empty: '<div class="empty"><p>A</p></div>', 'field: input': '<input>',
  'field: select': '<select><option>A</option></select>', 'field: textarea': '<textarea></textarea>', 'field: label': '<label>A <input></label>', kbd: '<kbd>A</kbd>', link: '<a href="#">A</a>',
  listbox: '<select multiple><option>A</option></select>', log: '<ol class="log"><li>A</li></ol>', meter: '<meter value="0.5"></meter>', pagination: '<ul class="pagination"><li><a href="#">1</a></li></ul>',
  popover: '<div popover>A</div>', progress: '<progress></progress>', spinner: '<progress class="spinner"></progress>', properties: '<fieldset class="properties"><legend>A</legend></fieldset>',
  segmented: '<fieldset class="segmented"><legend>A</legend><label><input type="radio"> A</label></fieldset>', skeleton: '<div class="skeleton"></div>', slider: '<input type="range">',
  status: '<small class="status">A</small>', table: '<table><tr><td>A</td></tr></table>', tag: '<small class="tag">A</small>', toast: '<div class="toast"><p>A</p></div>', toasts: '<div class="toasts"><p>A</p></div>',
}

await probe('every element that is not a module: which does hidden not hide?', async ({ page, blank, see, expect }) => {
  const found = []
  for (const [name, html] of Object.entries(others)) {
    await blank(`<div id="w">${html}</div>`)
    const display = await page.evaluate(() => { const e = document.querySelector('#w > *'); e.hidden = true; return getComputedStyle(e).display })
    if (display !== 'none') found.push(name)
  }
  see('not hidden', found)
  expect('button, hr and input do vanish', ['button', 'divider', 'field: input'].filter((n) => found.includes(n)), [])
})

const arrival = `<div style="padding:8px">
  <div id="empty" role="alert" class="danger"></div>
  <div id="away" role="alert" class="danger" hidden><p>Not saved.</p></div>
  <div id="wait" role="status"></div>
  <fieldset class="properties"><div class="property"><label for="f">importo</label><input id="f"><div id="row" role="alert" class="warn"></div></div></fieldset>
</div>`

await probe('three ways to arrive: what is drawn before the news', async ({ page, blank, see, expect }) => {
  await blank(arrival)
  const h = await page.evaluate(() => Object.fromEntries(['empty', 'away', 'wait', 'row'].map((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [id, `${Math.round(r.width)}x${Math.round(r.height)}`] })))
  see('before the news', h)
  expect('an empty alert is a box 26px high', h.empty.split('x')[1], '26')
  expect('an empty status region draws nothing', h.wait.split('x')[1], '0')
}, { viewport: { width: 390, height: 700 } })

const forms = {
  alert: '<div id="region" role="alert" class="danger"><p>One.</p></div>',
  wrapper: '<div id="region" role="status"><div role="note" class="danger"><p>One.</p></div></div>',
  status: '<div id="region" role="status" class="danger"><p>One.</p></div>',
}
const measure = () => {
  const region = document.getElementById('region'), note = region.querySelector('[role=note]')
  const box = (e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return `x${Math.round(r.x)} y${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)} m ${s.marginTop}/${s.marginBottom} pad ${s.paddingTop} bar ${s.borderLeftWidth} bg ${s.backgroundColor}` }
  return { region: box(region), ...(note && { note: box(note) }), after: Math.round(document.getElementById('after').getBoundingClientRect().y) }
}
const tree = async (page) => {
  const cdp = await page.context().newCDPSession(page)
  const { nodes } = await cdp.send('Accessibility.getFullAXTree')
  return nodes.filter((n) => !n.ignored && ['alert', 'status', 'note', 'StaticText'].includes(n.role?.value))
    .map((n) => [n.role.value, n.name?.value, n.properties?.filter((p) => ['live', 'atomic'].includes(p.name)).map((p) => `${p.name}=${p.value.value}`).join(' ')].filter(Boolean).join(' | '))
}

for (const width of [390, 1200]) await probe(`a message that stays, three ways, ${width}px`, async ({ page, engine, blank, see, expect }) => {
  const at = {}
  for (const [name, html] of Object.entries(forms)) {
    await blank(`<p>Before.</p>${html}<p id="after">After.</p>`)
    at[name] = await page.evaluate(measure)
    see(name, at[name])
    for (const word of ['Two.', 'Three.']) await page.evaluate(([name, word]) => {
      const region = document.getElementById('region')
      if (name === 'wrapper') region.innerHTML = `<div role="note" class="danger"><p>${word}</p></div>`
      else region.querySelector('p').textContent = word
    }, [name, word])
    see(`${name}, replaced twice`, await page.evaluate(() => document.getElementById('region').innerHTML))
    expect(`${name}: same box after two replacements`, (await page.evaluate(measure)).region, at[name].region)
    if (engine === 'chromium') see(`${name}, Chromium tree`, await tree(page))
    await page.evaluate(() => document.getElementById('region').replaceChildren())
    see(`${name}, emptied`, await page.evaluate(measure))
    if (engine === 'chromium') see(`${name}, emptied tree`, await tree(page))
  }
  expect('wrapper: the note is drawn as the alert is', at.wrapper.note, at.alert.region)
  expect('wrapper: what follows does not move', at.wrapper.after, at.alert.after)
  expect('status.danger drawn as the alert is', at.status.region === at.alert.region, false)
}, { viewport: { width, height: 700 } })

const notice = '<p>Changed elsewhere to 131,04 €</p><div><button type="button" class="plain">Take theirs</button><button type="button" class="plain">Keep mine</button></div>'
const inRow = (inner) => `<fieldset class="properties"><legend>Type</legend><div class="property"><input type="checkbox" aria-label="Declare importo"><label for="f">importo</label><input id="f" value="130,72 €"><button type="button" class="plain">Reset</button>${inner}</div></fieldset>`

for (const width of [390, 1200]) await probe(`the wrapper in a property row, ${width}px`, async ({ page, blank, see, expect }) => {
  const at = {}
  for (const [name, html] of Object.entries({ direct: `<div id="n" role="alert" class="warn">${notice}</div>`, wrapper: `<div id="n" role="status"><div role="note" class="warn">${notice}</div></div>`, 'empty wrapper': '<div id="n" role="status"></div>', none: '' })) {
    await blank(inRow(html))
    at[name] = await page.evaluate(() => {
      const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return `x${Math.round(r.x)} ${Math.round(r.width)}x${Math.round(r.height)} ${getComputedStyle(e).display}` }
      const n = document.getElementById('n')
      return { row: box(document.querySelector('.property')), field: box(document.getElementById('f')), n: box(n), note: box(n?.querySelector('[role=note]')) }
    })
    see(name, at[name])
  }
  expect('wrapped, the notice is as wide as the direct one', at.wrapper.n.split(' ')[1].split('x')[0] === at.direct.n.split(' ')[1].split('x')[0], false)
  expect('an empty wrapper leaves the row as it was', at['empty wrapper'].row, at.none.row)
}, { viewport: { width, height: 700 } })
