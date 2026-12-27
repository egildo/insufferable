// What a person loses under other conditions: forced colours, touch, zoom, less motion, no fonts, another's page, ids.
// node telling-other-conditions.mjs [colours|ring|touch|zoom|motion|fonts|shadow|ids|follow ...]; SHOTS names a folder for pictures.
import { mkdirSync, readFileSync, globSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { basename, join } from 'node:path'
import { tmpdir } from 'node:os'
import { probe } from './browser.mjs'

const root = fileURLToPath(new URL('../../..', import.meta.url))
const shots = process.env.SHOTS ?? join(tmpdir(), 'telling-other-conditions')
mkdirSync(shots, { recursive: true })
const only = process.argv.slice(2)
const want = (name) => only.length === 0 || only.includes(name)
const dev = globSync('dev/*.html', { cwd: root }).map((f) => basename(f)).filter((f) => !['shadow.html', 'density.html'].includes(f)).sort()
const script = (...names) => names.map((n) => `<script type="module" src="/dist/components/${n}.js"></script>`).join('')
const settle = (page) => page.waitForTimeout(250)

// ---------- forced colours: photograph a state, take the state away, photograph again. Equal pictures: the state is gone.
const attr = (sel, name, value) => `document.querySelector('${sel}').${value === null ? `removeAttribute('${name}')` : `setAttribute('${name}','${value}')`}`
const check = (sel, on) => `document.querySelector('${sel}').checked=${on}`
const cases = [
  ['control: colour alone', '<span style="background:#c00020;color:#fff;padding:4px">state</span>', attr('#C span', 'style', 'background:#006030;color:#fff;padding:4px')],
  ['selected tab', '<insufferable-tabs><button aria-selected="true">Star</button></insufferable-tabs>', attr('#C button', 'aria-selected', 'false')],
  ['selected pill tab', '<insufferable-tabs class="pill"><button aria-selected="true">Star</button></insufferable-tabs>', attr('#C button', 'aria-selected', 'false')],
  ['pressed toggle', '<button aria-pressed="true">Bold</button>', attr('#C button', 'aria-pressed', 'false')],
  ['pressed plain toggle', '<button class="plain" aria-pressed="true">Bold</button>', attr('#C button', 'aria-pressed', 'false')],
  ['pressed solid toggle', '<button class="solid" aria-pressed="true">Bold</button>', attr('#C button', 'aria-pressed', 'false')],
  ['disabled button', '<button disabled>Save</button>', attr('#C button', 'disabled', null)],
  ['aria-disabled button', '<button aria-disabled="true">Save</button>', attr('#C button', 'aria-disabled', null)],
  ['chosen segment', '<fieldset class="segmented"><legend>View</legend><label><input type="radio" name="s" checked> List</label><label><input type="radio" name="s"> Grid</label></fieldset>', check('#C input', false)],
  ['switch on/off', '<label><input type="checkbox" role="switch" checked> Notify</label>', check('#C input', false)],
  ['checkbox', '<label><input type="checkbox" checked> Ripe</label>', check('#C input', false)],
  ['selected tree node, focus elsewhere', '<insufferable-tree><ul role="none"><li role="treeitem" aria-selected="true"><span><span>Name</span></span></li></ul></insufferable-tree>', attr('#C li', 'aria-selected', 'false')],
  ['selected tree node, holding focus', '<insufferable-tree><ul role="none"><li role="treeitem" tabindex="0" aria-selected="true"><span><span>Name</span></span></li></ul></insufferable-tree>', `document.querySelector('#C li').focus(); document.querySelector('#C li').setAttribute('aria-selected','false')`],
  ['selected table row (cell beside the checkbox)', '<insufferable-table><table><tbody><tr><td><input type="checkbox" checked aria-label="x"></td><td id="C2">Champion</td></tr></tbody></table></insufferable-table>', check('#C input', false)],
  ['selected table row (first cell)', '<insufferable-table><table><tbody><tr><th><input type="checkbox" checked aria-label="x"> A</th><td>Champion</td></tr></tbody></table></insufferable-table>', check('#C input', false)],
  ['list box option', '<select multiple size="2"><option selected>Champion</option><option>Vranja</option></select>', `document.querySelector('#C option').selected=false`],
  ['combobox option', '<insufferable-combobox><ul role="listbox" style="position:static;inset:auto"><li role="option" aria-selected="true">Champion</li><li role="option">Vranja</li></ul></insufferable-combobox>', attr('#C li', 'aria-selected', 'false')],
  ['calendar chosen day', '<insufferable-calendar value="2026-12-10" previous="Prev" next="Next"></insufferable-calendar>', attr('#C td[aria-selected=true]', 'aria-selected', 'false')],
  ['calendar today', '<insufferable-calendar value="2026-12-10" previous="Prev" next="Next"></insufferable-calendar>', attr('#C [aria-current=date]', 'aria-current', null)],
  ['current page (pagination)', '<nav><ul class="pagination"><li><a href="#" aria-current="page">1</a></li></ul></nav>', attr('#C a', 'aria-current', null)],
  ['current crumb', '<nav><ol class="breadcrumb"><li><a href="#" aria-current="page">Paste</a></li></ol></nav>', attr('#C a', 'aria-current', null)],
  ['disabled tab', '<insufferable-tabs><button aria-selected="false" disabled>Fig</button></insufferable-tabs>', attr('#C button', 'disabled', null)],
  ['invalid field', '<input aria-invalid="true" value="x">', attr('#C input', 'aria-invalid', null)],
  ['slider 20/80', '<input type="range" value="20" aria-label="v">', `document.querySelector('#C input').value=80`],
  ['progress .2/.8', '<progress value="20" max="100"></progress>', attr('#C progress', 'value', '80')],
  ['meter .2/.8', '<meter min="0" max="100" low="60" high="85" optimum="0" value="20"></meter>', attr('#C meter', 'value', '50')],
  ['meter good/bad, same value', '<meter min="0" max="100" low="60" high="85" optimum="0" value="95"></meter>', attr('#C meter', 'optimum', '100')],
  ...['warn', 'danger', 'off', 'new'].map((k) => [`status ok/${k}`, '<small class="status ok">S</small>', attr('#C small', 'class', `status ${k}`)]),
  ['status warn/danger', '<small class="status warn">S</small>', attr('#C small', 'class', 'status danger')],
  ['callout bar present', '<div role="note"><p>Ripen apart.</p></div>', attr('#C div', 'role', null)],
  ['callout note/warn', '<div role="note"><p>Ripen apart.</p></div>', attr('#C div', 'class', 'warn')],
  ['callout warn/danger', '<div role="note" class="warn"><p>Ripen apart.</p></div>', attr('#C div', 'class', 'danger')],
  ...['button', 'input', 'a'].map((t) => [`focus ring: ${t}`, t === 'a' ? '<a href="#">Link</a>' : t === 'input' ? '<input type="range" aria-label="v">' : '<button>Save</button>', `document.querySelector('#C ${t}').focus({focusVisible:true})`]),
  ['focus ring: tab', '<insufferable-tabs><button aria-selected="true">Star</button></insufferable-tabs>', `document.querySelector('#C button').focus({focusVisible:true})`],
  ['focus ring: field', '<input value="x" aria-label="v">', `document.querySelector('#C input').focus({focusVisible:true})`],
  ['focus ring: tree row', '<insufferable-tree><ul role="none"><li role="treeitem" tabindex="0"><span><span>Name</span></span></li></ul></insufferable-tree>', `document.querySelector('#C li').focus({focusVisible:true})`],
  ['busy, bare words: words change', '<button aria-busy="true">Saving now</button>', `document.querySelector('#C button').textContent='MMMMMMMMMM'`],
  ['busy, words in span: words change', '<button aria-busy="true"><span>Saving now</span></button>', `document.querySelector('#C span').textContent='MMMMMMMMMM'`],
]
const holder = cases.map(([name, html], i) => `<figure id="c${i}" style="display:block;margin:0 0 8px;padding:8px;width:340px">${html.replaceAll('name="s"', `name="s${i}"`)}</figure>`).join('')

async function colours({ page, blank, engine, see }, mode) {
  await blank(`<style>*{animation:none!important;caret-color:transparent}</style>${holder}${script('calendar', 'icon')}`)
  await settle(page)
  const emulated = await page.evaluate(() => {
    const s = document.body.appendChild(document.createElement('span'))
    s.style.cssText = 'color:rgb(1,2,3);background:rgb(200,0,32)'
    const out = { media: matchMedia('(forced-colors: active)').matches, color: getComputedStyle(s).color, background: getComputedStyle(s).backgroundColor }
    s.remove(); return out
  })
  see('emulation', emulated)
  // Computed values keep the author's colour in some engines, so the picture of the control case is the second proof.
  see('resting outline of a button', await page.evaluate(() => { const b = document.body.appendChild(document.createElement('button')); const s = getComputedStyle(b); const out = `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`; b.remove(); return out }))
  const differ = (a, b) => page.evaluate(async ([a, b]) => {
    const load = async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data }
    const [x, y] = [await load(a), await load(b)]
    let n = 0; for (let k = 0; k < Math.max(x.length, y.length); k += 4) if (Math.abs(x[k] - y[k]) + Math.abs(x[k + 1] - y[k + 1]) + Math.abs(x[k + 2] - y[k + 2]) > 48) n++
    return n
  }, [a.toString('base64'), b.toString('base64')])
  const rows = []
  for (const [i, [name, , mutate]] of cases.entries()) {
    const fig = page.locator(`#c${i}`)
    await page.evaluate(() => document.activeElement?.blur())
    const before = await fig.screenshot({ animations: 'disabled' })
    await page.evaluate(mutate.replaceAll('#C', `#c${i}`))
    await page.waitForTimeout(60)
    const after = await fig.screenshot({ animations: 'disabled' })
    const n = await differ(before, after)
    rows.push({ name, same: n === 0, n, before, after, focused: name.startsWith('focus') ? await page.evaluate(() => !!document.activeElement?.matches(':focus-visible')) : undefined })
  }
  see('changed pixels per case', Object.fromEntries(rows.map((r) => [r.name, r.n])))
  see('focus cases that matched :focus-visible', rows.filter((r) => r.focused).length + ' of ' + rows.filter((r) => r.focused !== undefined).length)
  see(`states whose picture does not change (${mode})`, rows.filter((r) => r.same).map((r) => r.name))
  const sheet = await page.context().newPage()
  await sheet.setViewportSize({ width: 1100, height: 800 })
  await sheet.setContent(`<body style="font:12px sans-serif;margin:8px;display:grid;grid-template-columns:1fr 1fr;gap:0 16px">${rows.map((r) => `<div style="border-bottom:1px solid #999;padding:2px"><b>${r.name}${r.same ? ' — SAME' : ''}</b><br>${[r.before, r.after].map((b) => `<img style="max-width:250px;vertical-align:top;margin-right:6px" src="data:image/png;base64,${b.toString('base64')}">`).join('')}</div>`).join('')}`)
  await sheet.screenshot({ path: `${shots}/colours-${mode}-${engine}.png`, fullPage: true })
  // Pairs at double size, a dozen to a sheet, to be looked at.
  await sheet.setViewportSize({ width: 900, height: 800 })
  for (let k = 0; k * 10 < rows.length; k++) {
    await sheet.setContent(`<body style="font:14px sans-serif;margin:8px">${rows.slice(k * 10, k * 10 + 10).map((r) => `<div style="border-bottom:1px solid #999;padding:4px"><b>${r.name} (${r.n})</b><br>${[r.before, r.after].map((b) => `<img style="max-width:430px;max-height:330px;vertical-align:top;margin-right:8px;zoom:1" src="data:image/png;base64,${b.toString('base64')}">`).join('')}</div>`).join('')}`)
    await sheet.screenshot({ path: `${shots}/pairs-${mode}-${engine}-${k}.png`, fullPage: true })
  }
  await sheet.close()
}
if (want('colours')) {
  await probe('forced colours', (t) => colours(t, 'forced'), { forcedColors: 'active', deviceScaleFactor: 2, engines: ['chromium', 'firefox'] })
  await probe('normal colours', (t) => colours(t, 'normal'), { deviceScaleFactor: 2, engines: ['chromium', 'firefox'] })
}

// ---------- touch: what a finger can hit, by hit testing, and whether 24px circles spare the small ones.
function targets() {
  const q = 'button, a[href], input, select, textarea, summary, label:has(input), [role=tab], [role=option], [role=treeitem] > span, td[tabindex], insufferable-splitter, [data-probe]'
  const hidden = (el) => !el.checkVisibility({ visibilityProperty: true, opacityProperty: false }) || el.closest('[inert]')
  const out = []
  for (const el of document.querySelectorAll(q)) {
    if (hidden(el) || el.matches('input[type=hidden]')) continue
    // A control inside a label, or a label round a control, is one target: the label.
    if (el.matches('input') && el.closest('label')) continue
    if (el.matches('button') && el.closest('[role=treeitem]')) continue
    el.scrollIntoView({ block: 'center', inline: 'center' })
    const r = el.getClientRects()[0]
    if (!r || r.width <= 1) continue
    const cx = r.x + r.width / 2, cy = r.y + r.height / 2
    const mine = (x, y) => { const h = document.elementFromPoint(x, y); return !!h && (el === h || el.contains(h) || [...(el.labels ?? [])].some((l) => l.contains(h))) }
    if (!mine(cx, cy)) continue
    const run = (dx, dy) => { let n = 0; while (n < 30 && mine(cx + dx * (n + 1), cy + dy * (n + 1))) n++; return n }
    const w = Math.max(r.width, run(1, 0) + run(-1, 0) + 1), h = Math.max(r.height, run(0, 1) + run(0, -1) + 1)
    const inline = el.matches('a') && getComputedStyle(el).display === 'inline' && !!el.closest('p, li, dd, small, figcaption') && el.closest('p, li, dd, small, figcaption').textContent.trim().length > el.textContent.trim().length + 3
    out.push({ el, w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10, x: cx + scrollX, y: cy + scrollY, box: { l: r.left + scrollX, t: r.top + scrollY, r: r.right + scrollX, b: r.bottom + scrollY }, inline })
  }
  const small = (t) => t.w < 24 || t.h < 24
  return out.filter(small).map((t) => {
    const near = out.filter((o) => o !== t && !o.el.contains(t.el) && !t.el.contains(o.el)).find((o) => {
      const d = Math.hypot(Math.max(o.box.l - t.x, 0, t.x - o.box.r), Math.max(o.box.t - t.y, 0, t.y - o.box.b))
      return d < 12 || (small(o) && Math.hypot(o.x - t.x, o.y - t.y) < 24)
    })
    const e = t.el
    const kind = e.localName + (e.type && e.localName === 'input' ? `[${e.type}]` : '') + (e.localName === 'label' ? `[${e.querySelector('input').getAttribute('role') ?? e.querySelector('input').type}]` : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '') + (e.getAttribute('role') ? `[${e.getAttribute('role')}]` : '')
    const where = e.closest('insufferable-calendar, insufferable-tabs, insufferable-toolbar, insufferable-table, insufferable-menu, ul.pagination, ol.breadcrumb, fieldset, dialog, ol.log, small.tag, nav, header')?.localName ?? ''
    return { kind: `${where ? where + ' ' : ''}${kind}`, name: (e.getAttribute('aria-label') ?? e.textContent ?? '').trim().slice(0, 24), w: t.w, h: t.h, spared: t.inline ? 'inline' : near ? 'no' : 'spacing' }
  })
}
if (want('touch')) await probe('touch, 390 wide', async ({ page, base, see, blank, engine }) => {
  await blank('<button data-probe style="width:16px;height:16px;padding:0;border:0;min-width:0;min-height:0"></button><button style="width:16px;height:16px;padding:0;border:0;min-width:0;min-height:0"></button>')
  see('control: two adjacent 16px buttons must be listed, not spared', await page.evaluate(targets))
  const all = {}
  for (const density of ['default', 'compact']) {
    const rows = []
    for (const file of dev) {
      await page.goto(`${base}/dev/${file}`); await settle(page)
      if (density === 'compact') await page.addStyleTag({ content: ':root, :host, body { --ins-size-control: var(--ins-quanta-lu-29); --ins-font-size-md: var(--ins-quanta-fi-13); }' })
      for (const r of await page.evaluate(targets)) rows.push({ ...r, page: file.replace('.html', '') })
    }
    // one line per kind, page set and verdict
    const by = new Map()
    for (const r of rows) {
      const key = `${r.kind}|${r.spared}`
      const e = by.get(key) ?? { kind: r.kind, spared: r.spared, n: 0, w: r.w, h: r.h, pages: new Set(), eg: r.name }
      e.n++; e.w = Math.min(e.w, r.w); e.h = Math.min(e.h, r.h); e.pages.add(r.page); by.set(key, e)
    }
    all[density] = [...by.values()].map((e) => ({ ...e, pages: [...e.pages].slice(0, 4).join(',') })).sort((a, b) => a.spared.localeCompare(b.spared))
    see(`under 24px, ${density}`, '')
    for (const e of all[density]) console.log(`    ${e.spared.padEnd(7)} ${String(e.n).padStart(3)} ${e.kind} ${e.w}x${e.h} "${e.eg}" [${e.pages}]`)
  }
  writeFileSync(`${shots}/touch-${engine}.json`, JSON.stringify(all, null, 1))
}, { hasTouch: true, viewport: { width: 390, height: 844 }, engines: ['chromium', 'webkit', 'firefox'] })

// ---------- zoom, large root font, text spacing: what is cut or covered.
function cut() {
  const out = []
  const vw = document.documentElement.clientWidth
  const name = (e) => `${e.localName}${e.id ? '#' + e.id : ''}${typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : ''} "${(e.getAttribute('aria-label') ?? e.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 28)}"`
  const scroller = (e) => { for (let p = e.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX)) return p; return null }
  if (document.documentElement.scrollWidth > vw + 1) out.push(`PAGE scrolls sideways: ${document.documentElement.scrollWidth} > ${vw}`)
  for (const e of document.querySelectorAll('body *')) {
    if (!e.checkVisibility({ visibilityProperty: true })) continue
    const s = getComputedStyle(e)
    const r = e.getBoundingClientRect()
    if (r.width <= 2 || r.height <= 2) continue
    if (e.closest('small.status, iframe, pre, code')) continue
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    if (/hidden|clip/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1) out.push(`clipped-x ${name(e)} ${e.scrollWidth}>${e.clientWidth}${s.textOverflow === 'ellipsis' ? ' (ellipsis)' : ''}`)
    if (/hidden|clip/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 2) out.push(`clipped-y ${name(e)} ${e.scrollHeight}>${e.clientHeight}`)
    if (e.matches('button, a[href], input, select, textarea, summary') && r.right > vw + 1 && !scroller(e) && r.left < vw * 3 && r.left > -1) out.push(`control past the edge ${name(e)} right=${Math.round(r.right)}`)
    if (own && e.matches('button, [role=tab], label, th, td, a') && s.overflowX === 'visible' && e.clientWidth && e.scrollWidth > e.clientWidth + 2) out.push(`spills ${name(e)} ${e.scrollWidth}>${e.clientWidth}`)
  }
  return [...new Set(out)]
}
async function sweep({ page, base, see }, label, prepare = async () => {}) {
  const found = {}
  for (const file of dev) {
    await page.goto(`${base}/dev/${file}`); await settle(page)
    await prepare(page); await page.waitForTimeout(150)
    const c = await page.evaluate(cut)
    if (c.length) found[file] = c.length > 7 ? [...c.slice(0, 7), `... ${c.length - 7} more`] : c
  }
  see(label, '')
  for (const [f, c] of Object.entries(found)) console.log(`    ${f}: ${c.join(' ; ')}`)
}
// Open each dialog of a page and measure what its stuck header and footer leave for the content.
async function dialogs({ page, base, see }, label, prepare = async () => {}) {
  see(`dialogs, ${label}`, '')
  for (const file of ['dialog.html', 'drawer.html']) {
    await page.goto(`${base}/dev/${file}`); await settle(page); await prepare(page)
    const ids = await page.$$eval('[command=show-modal]', (all) => [...new Set(all.map((b) => b.getAttribute('commandfor')))])
    for (const id of ids) {
      const m = await page.evaluate((id) => {
        const d = document.getElementById(id); d.showModal()
        const head = d.querySelector('header'), foot = d.querySelector('footer')
        const h = (e) => e && getComputedStyle(e).position === 'sticky' ? Math.round(e.getBoundingClientRect().height) : 0
        const box = d.getBoundingClientRect()
        const past = [...d.querySelectorAll('button, input, select, textarea')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > box.right + 1 || r.left < box.left - 1 }).map((e) => e.getAttribute('aria-label') ?? (e.textContent.trim() || e.name))
        const out = { dialog: Math.round(box.height), header: h(head), footer: h(foot), left: Math.round(d.clientHeight - h(head) - h(foot)), sideways: d.scrollWidth > d.clientWidth + 1, past }
        d.close(); return out
      }, id)
      console.log(`    ${file}#${id}: ${JSON.stringify(m)}`)
    }
  }
}
const spacing = (page) => page.addStyleTag({ content: '*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p{margin-bottom:2em!important}' })
const big = (page) => page.addStyleTag({ content: 'html{font-size:32px!important}' })
if (want('zoom')) {
  const engines = ['chromium', 'firefox', 'webkit']
  await probe('1280x1024, the baseline (clips that are there before any zoom)', (t) => sweep(t, 'found'), { viewport: { width: 1280, height: 1024 }, engines: ['chromium'] })
  await probe('200% (640x512)', async (t) => { await sweep(t, 'found'); await dialogs(t, '200%') }, { viewport: { width: 640, height: 512 }, engines: ['chromium'] })
  await probe('400% (320x256)', async (t) => {
    await t.blank('<div style="width:600px"><button>wide</button></div><div style="overflow:hidden;width:40px;white-space:nowrap">cut off text here</div>')
    t.see('control: must report a sideways page and a clip', await t.page.evaluate(cut))
    await sweep(t, 'found'); await dialogs(t, '400%')
  }, { viewport: { width: 320, height: 256 }, engines })
  await probe('root font 32px, 1280x1024', async (t) => { await sweep(t, 'found', big); await dialogs(t, 'root 32px', big) }, { viewport: { width: 1280, height: 1024 }, engines: ['chromium'] })
  await probe('text spacing, 1280x1024', async (t) => { await sweep(t, 'found', spacing); await dialogs(t, 'spacing', spacing) }, { viewport: { width: 1280, height: 1024 }, engines })
  await probe('text spacing, 320x640', (t) => sweep(t, 'found', spacing), { viewport: { width: 320, height: 640 }, engines: ['chromium'] })
}

// ---------- less motion
const running = () => document.getAnimations().filter((a) => a.playState === 'running').map((a) => `${a.animationName ?? 'transition:' + a.transitionProperty} on ${a.effect.target?.localName}${a.effect.pseudoElement ?? ''}`)
async function motion({ page, base, see }) {
  const tally = async (label) => { const all = await page.evaluate(running); const by = {}; for (const a of all) by[a] = (by[a] ?? 0) + 1; see(label, by) }
  for (const file of ['progress.html', 'button.html', 'skeleton.html', 'spinner.html', 'table.html']) {
    if (!dev.includes(file)) continue
    await page.goto(`${base}/dev/${file}`); await settle(page); await tally(file)
  }
  await page.goto(`${base}/dev/toast.html`); await settle(page)
  await page.click('#saved'); await page.waitForTimeout(40); await tally('toast.html after a toast')
  for (const [file, id] of [['drawer.html', 'filters'], ['dialog.html', 'parts'], ['popover.html', null], ['menu.html', null]]) {
    await page.goto(`${base}/dev/${file}`); await settle(page)
    const opener = id ? `[commandfor="${id}"]` : '[command=toggle-popover], [popovertarget], insufferable-menu > button'
    if (!(await page.locator(opener).count())) continue
    await page.locator(opener).first().click(); await page.waitForTimeout(30); await tally(`${file} just opened`)
  }
}
if (want('motion')) {
  await probe('reduced motion', motion, { reducedMotion: 'reduce' })
  await probe('motion allowed (the control)', motion, { reducedMotion: 'no-preference' })
}

// ---------- no fonts
const pua = /[\u{E000}-\u{F8FF}]/u
if (want('fonts')) await probe('fonts aborted', async ({ page, base, see, engine }) => {
  let aborted = 0
  await page.route(/\.(woff2?|ttf)(\?|$)/, (route) => { aborted++; route.abort() })
  const signs = {}, named = {}, nameless = {}
  for (const file of dev) {
    await page.goto(`${base}/dev/${file}`); await settle(page)
    const found = await page.evaluate(() => {
      const pua = /[\u{E000}-\u{F8FF}]/u, out = { signs: [], nameless: [] }
      for (const el of document.querySelectorAll('body *')) {
        if (!el.checkVisibility()) continue
        for (const pseudo of ['::before', '::after']) {
          const c = getComputedStyle(el, pseudo).content
          if (pua.test(c)) out.signs.push(`${el.localName}${el.getAttribute('role') ? `[${el.getAttribute('role')}]` : ''}${el.localName === 'insufferable-icon' ? '' : pseudo} U+${c.codePointAt(1).toString(16)}`)
        }
      }
      for (const c of document.querySelectorAll('button, a[href], summary')) {
        if (!c.checkVisibility() || c.innerText.replace(/[\s\u{E000}-\u{F8FF}]/gu, '')) continue
        if (!c.querySelector('insufferable-icon')) continue
        out.nameless.push(c.getAttribute('aria-label') ?? c.querySelector('insufferable-icon').getAttribute('aria-label') ?? `NO NAME ${c.outerHTML.slice(0, 90)}`)
      }
      return out
    })
    for (const s of found.signs) { const k = s.replace(/^insufferable-icon(\[img\])?/, 'icon'); (signs[k] ??= new Set()).add(file.replace('.html', '')) }
    for (const n of found.nameless) (nameless[n] ??= new Set()).add(file.replace('.html', ''))
    // Accessible names: the engine's own tree in Chromium, Playwright's reckoning elsewhere.
    let names
    if (engine === 'chromium') {
      const cdp = await page.context().newCDPSession(page)
      const { nodes } = await cdp.send('Accessibility.getFullAXTree')
      names = nodes.filter((n) => !n.ignored && !['StaticText', 'InlineTextBox'].includes(n.role?.value) && pua.test(n.name?.value ?? '')).map((n) => `${n.role.value} ${JSON.stringify(n.name.value).replace(/[\u{E000}-\u{F8FF}]/gu, (c) => `\\u${c.codePointAt(0).toString(16)}`)}`)
      await cdp.detach()
    } else names = (await page.locator('body').ariaSnapshot()).split('\n').filter((l) => pua.test(l)).map((l) => l.trim().replace(/[\u{E000}-\u{F8FF}]/gu, (c) => `\\u${c.codePointAt(0).toString(16)}`))
    if (names.length) named[file] = [names.length, ...names.slice(0, 3)]
  }
  see('font requests aborted', aborted)
  see('glyphs drawn from the private use area (element: pages)', Object.fromEntries(Object.entries(signs).map(([k, v]) => [k, [...v].slice(0, 3).join(',')])))
  see('controls whose only visible sign is an icon, by name', Object.keys(nameless))
  see('private-use characters in accessible names', named)
  await page.goto(`${base}/dev/toolbar.html`); await settle(page)
  await page.locator('insufferable-toolbar[aria-label=Icons]').screenshot({ path: `${shots}/fonts-toolbar-${engine}.png` })
  await page.goto(`${base}/dev/table.html`); await settle(page)
  await page.locator('insufferable-table').first().screenshot({ path: `${shots}/fonts-table-${engine}.png` })
  await page.goto(`${base}/dev/tree.html`); await settle(page)
  await page.locator('insufferable-tree').first().screenshot({ path: `${shots}/fonts-tree-${engine}.png` })
  await page.goto(`${base}/dev/calendar.html`); await settle(page)
  await page.locator('#main').screenshot({ path: `${shots}/fonts-calendar-${engine}.png` })
})

// ---------- in another's page
if (want('shadow')) await probe('dev/shadow.html', async ({ page, base, see }) => {
  const read = async () => {
    await page.waitForFunction(() => document.documentElement.dataset.done !== undefined, null, { timeout: 60_000 })
    return page.evaluate(() => ({ proof: window.proof, lines: [...document.querySelectorAll('#results li:not(.pass)')].map((l) => `${l.className}: ${l.textContent.slice(0, 260)}`) }))
  }
  await page.bringToFront()
  await page.goto(`${base}/dev/shadow.html`)
  try { const r = await read(); see('proof', r.proof); for (const l of r.lines) console.log(`    ${l}`) } catch (error) {
    see('did not finish as written', error.message.split('\n')[0])
    // The same page with the sheet built by fetch, to tell the import from the kit.
    await page.route(/shadow\.html\?fetched$/, (route) => route.fulfill({ contentType: 'text/html', body: readFileSync(`${root}/dev/shadow.html`, 'utf8').replace(/import sheet from '\.\.\/dist\/insufferable\.css' with \{ type: 'css' \};/, "const sheet = new CSSStyleSheet(); sheet.replaceSync(await (await fetch('../dist/insufferable.css')).text());") }))
    await page.goto(`${base}/dev/shadow.html?fetched`)
    const r = await read(); see('proof, sheet fetched instead of imported', r.proof); for (const l of r.lines) console.log(`    ${l}`)
  }
}, { viewport: { width: 1280, height: 900 } })

// ---------- ids
if (want('ids')) await probe('ids', async ({ page, base, blank, see, expect }) => {
  const dupes = () => page.evaluate(() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))] })
  await blank('<p id="x"></p><p id="x"></p>')
  expect('control: a duplicate written by hand is found', await dupes(), ['x'])
  await blank(`<insufferable-tabs aria-label="F"><button aria-controls="pa">Apple</button><button aria-controls="pp">Pear</button></insufferable-tabs><div id="pa">apple</div><div id="pp">pear</div>
    <insufferable-tree aria-label="T"><ul><li><span>Alpha</span></li><li><span>Beta</span></li></ul></insufferable-tree>${script('tabs', 'tree')}`)
  await page.waitForFunction(() => document.querySelector('li[aria-labelledby]') && document.querySelector('[role=tab]'))
  await page.evaluate(() => {
    document.body.insertAdjacentHTML('beforeend', '<div id="pn">new</div>')
    document.querySelector('insufferable-tabs').insertAdjacentHTML('afterbegin', '<button aria-controls="pn">Quince</button>')
    document.querySelector('insufferable-tree > ul').insertAdjacentHTML('afterbegin', '<li><span>Zero</span></li>')
  })
  await settle(page)
  see('duplicate ids after adding before', await dupes())
  see('tabs: id of each', await page.$$eval('[role=tab]', (all) => all.map((t) => `${t.textContent}=${t.id}`)))
  see('tree: labelledby of each node', await page.$$eval('[role=treeitem]', (all) => all.map((n) => `${n.textContent.trim()}->${n.getAttribute('aria-labelledby')}`)))
  see('panels, as the platform names them', await page.locator('body').ariaSnapshot())
  await page.getByRole('tab', { name: 'Apple' }).click()
  see('tree and panel after choosing Apple', await page.locator('body').ariaSnapshot())

  // Two module URLs of one script: the second finds the name taken.
  await blank(`<insufferable-tabs><button>a</button></insufferable-tabs><insufferable-tabs><button>b</button></insufferable-tabs>
    <script type="module" src="/dist/components/tabs.js"></script><script type="module" src="/dist/components/tabs.js?again"></script>`)
  await settle(page)
  expect('same kit, two URLs: element ids', await page.$$eval('insufferable-tabs', (all) => all.map((e) => e.id)), ['ins-tabs-1', 'ins-tabs-2'])
  // Two copies under two prefixes, as two apps' builds would give: the prefix renames the elements and not the ids.
  await page.route(/\/dist\/components\/tabs\.js\?other$/, (route) => route.fulfill({ contentType: 'text/javascript', body: readFileSync(`${root}/dist/components/tabs.js`, 'utf8').replaceAll('insufferable-', 'other-').replaceAll("'../", "'/dist/") }))
  await blank(`<insufferable-tabs><button aria-controls="p1">a</button></insufferable-tabs><other-tabs><button aria-controls="p2">b</button></other-tabs><div id="p1">1</div><div id="p2">2</div>
    <script type="module" src="/dist/components/tabs.js"></script><script type="module" src="/dist/components/tabs.js?other"></script>`)
  await settle(page)
  see('two prefixes: element ids', await page.$$eval('insufferable-tabs, other-tabs', (all) => all.map((e) => e.id)))
  see('two prefixes: duplicates', await dupes())
  see('two prefixes: what each tab command points at', await page.$$eval('[role=tab]', (all) => all.map((t) => `${t.textContent}->${t.commandForElement?.localName}`)))
})

// ---------- follow-ups on what the sweeps turned up
if (want('follow')) {
  // A kit mounted in a shadow root, sheet built by fetch: do the button rules reach, and does a pressed toggle still differ?
  await probe('shadow root: the button rules', async ({ page, base, blank, see }) => {
    await blank('<div id="h"></div>', { css: false })
    await page.evaluate(async () => {
      const sheet = new CSSStyleSheet(); sheet.replaceSync(await (await fetch('/dist/insufferable.css')).text())
      const root = document.getElementById('h').attachShadow({ mode: 'open' }); root.adoptedStyleSheets = [sheet]
      root.innerHTML = '<button aria-pressed="true">Bold</button> <button aria-pressed="false">Bold</button> <button aria-busy="true">Saving</button>'
    })
    see('pressed, not pressed, busy: display and background', await page.evaluate(() => [...document.getElementById('h').shadowRoot.querySelectorAll('button')].map((b) => `${getComputedStyle(b).display} ${getComputedStyle(b).backgroundColor} ring=${getComputedStyle(b, '::after').content}`)))
    await page.screenshot({ path: `${shots}/shadow-buttons-${page.context().browser().browserType().name()}.png`, clip: { x: 0, y: 0, width: 300, height: 60 } })
    // The same three in a document: the case that must come out the other way.
    await blank('<button aria-pressed="true">Bold</button> <button aria-pressed="false">Bold</button>')
    see('in a document', await page.$$eval('button', (all) => all.map((b) => `${getComputedStyle(b).display} ${getComputedStyle(b).backgroundColor}`)))
  })

  await probe('dev/shadow.html?fallback', async ({ page, base, see }) => {
    await page.route(/shadow\.html\?fallback$/, async (route) => route.fulfill({ contentType: 'text/html', body: readFileSync(`${root}/dev/shadow.html`, 'utf8').replace(/import sheet from '\.\.\/dist\/insufferable\.css' with \{ type: 'css' \};/, page.context().browser().browserType().name() === 'webkit' ? "const sheet = new CSSStyleSheet(); sheet.replaceSync(await (await fetch('../dist/insufferable.css')).text());" : '$&') }))
    await page.goto(`${base}/dev/shadow.html?fallback`)
    await page.waitForFunction(() => document.documentElement.dataset.done !== undefined, null, { timeout: 60_000 })
    see('not passed', await page.$$eval('#results li.fail', (all) => all.map((l) => l.textContent.slice(0, 120))))
  }, { viewport: { width: 1280, height: 900 }, engines: ['firefox', 'webkit'] })

  await probe('400%: the dialog with the long title', async ({ page, base, see }) => {
    await page.goto(`${base}/dev/dialog.html`); await settle(page)
    const state = () => page.evaluate(() => {
      const d = document.getElementById('long')
      const seen = (e) => { const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.x + r.width / 2, r.y + Math.min(r.height / 2, 10)); return !!h && (e === h || e.contains(h)) }
      const all = [...d.querySelectorAll('input, select, textarea, button, p')]
      return { scrolled: d.scrollTop, of: d.scrollHeight - d.clientHeight, reachable: all.filter(seen).map((e) => `${e.localName} ${(e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 20)}`), total: all.length }
    })
    await page.evaluate(() => document.getElementById('long').showModal())
    see('at the top', await state())
    await page.screenshot({ path: `${shots}/long-dialog-top.png` })
    const ever = new Set()
    for (let y = 0; ; y += 20) {
      const s = await page.evaluate((y) => { const d = document.getElementById('long'); d.scrollTop = y; return d.scrollTop >= d.scrollHeight - d.clientHeight }, y)
      for (const r of (await state()).reachable) ever.add(r)
      if (s) break
    }
    see('ever in reach at some scroll position', [...ever])
    await page.screenshot({ path: `${shots}/long-dialog-end.png` })
  }, { viewport: { width: 320, height: 256 }, engines: ['chromium', 'firefox', 'webkit'] })

  await probe('text spacing: an icon button', async ({ page, base, see }) => {
    await page.goto(`${base}/dev/toolbar.html`); await settle(page)
    const bar = page.locator('insufferable-toolbar[aria-label=Icons]')
    await bar.screenshot({ path: `${shots}/spacing-before.png` })
    await spacing(page)
    await bar.screenshot({ path: `${shots}/spacing-after.png` })
  }, { engines: ['chromium'], deviceScaleFactor: 3 })

  await probe('drag, hover and small zones, by touch', async ({ page, base, blank, see, expect }) => {
    await page.goto(`${base}/dev/shell.html`); await settle(page)
    const split = page.locator('insufferable-splitter:visible').first()
    const box = await split.boundingBox()
    const value = () => split.getAttribute('aria-valuenow')
    see('splitter box', `${Math.round(box.width)}x${Math.round(box.height)}`)
    const before = await value()
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
    see('splitter value before and after a tap', [before, await value()])
    await page.mouse.move(box.x + box.width / 2, box.y + 100); await page.mouse.down(); await page.mouse.move(box.x + 80, box.y + 100); await page.mouse.up()
    see('after a drag (the control)', await value())
    await page.goto(`${base}/dev/tree.html`); await settle(page)
    see('tree: width of the zone that opens a node', await page.evaluate(() => { const row = document.querySelector('insufferable-tree li[aria-expanded] > span'); return parseFloat(getComputedStyle(row).paddingInlineStart) + parseFloat(getComputedStyle(row, '::before').inlineSize) }))
    await blank(`<p style="padding:80px"><button interestfor="h">Save</button></p><insufferable-tooltip id="h" popover="hint">Keeps a copy</insufferable-tooltip><input type="range" value="10" aria-label="v">${script('tooltip')}`)
    await settle(page)
    await page.getByRole('button').tap(); await page.waitForTimeout(1500)
    see('tooltip open after a tap', await page.evaluate(() => document.getElementById('h').matches(':popover-open')))
    const r = await page.locator('input').boundingBox()
    await page.touchscreen.tap(r.x + r.width * 0.8, r.y + r.height / 2)
    see('slider: value 10 after a tap at 80% of the track', await page.inputValue('input'))
  }, { hasTouch: true, viewport: { width: 1024, height: 768 } })

  await probe('two prefixes: the second copy', async ({ page, base, blank, see }) => {
    await page.route(/\/dist\/components\/tabs\.js\?other$/, (route) => route.fulfill({ contentType: 'text/javascript', body: readFileSync(`${root}/dist/components/tabs.js`, 'utf8').replaceAll('insufferable-', 'other-').replaceAll("'../", "'/dist/") }))
    await blank(`<insufferable-tabs><button aria-controls="p1">a</button><button aria-controls="p2">b</button></insufferable-tabs><other-tabs><button aria-controls="p3">c</button><button aria-controls="p4">d</button></other-tabs><div id="p1">1</div><div id="p2">2</div><div id="p3">3</div><div id="p4">4</div>
      <script type="module" src="/dist/components/tabs.js"></script><script type="module" src="/dist/components/tabs.js?other"></script>`)
    await settle(page)
    await page.getByRole('tab', { name: 'b', exact: true }).click()
    see('first copy, after choosing b (the control)', await page.getAttribute('[aria-controls=p2]', 'aria-selected'))
    await page.getByRole('tab', { name: 'd', exact: true }).click()
    see('second copy, after choosing d', await page.getAttribute('[aria-controls=p4]', 'aria-selected'))
  })
}

// ---------- the focus ring and the busy ring as computed colours, focus reached by Tab
if (want('ring')) for (const forcedColors of ['active', 'none']) await probe(`ring and busy, forced=${forcedColors}`, async ({ page, blank, see }) => {
  await blank('<p><button id="a">Before</button> <button id="b">Save</button></p><p><button id="c" aria-busy="true">Saving</button></p>')
  const ring = () => page.evaluate(() => getComputedStyle(document.querySelector('#b')).outlineColor)
  const rest = await ring()
  await page.locator('#a').focus(); await page.keyboard.press('Tab')
  see('outline at rest, then focused', [rest, await ring()])
  see('busy ring, top and side', await page.evaluate(() => { const s = getComputedStyle(document.querySelector('#c'), '::after'); return [s.borderTopColor, s.borderRightColor] }))
}, { forcedColors, engines: ['chromium', 'firefox'] })
