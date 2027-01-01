// The drawings against the browser: every member of the main interactive sets of a synced copy of the FigCraft library,
// drawn and computed: ground, edge, corner, height, words, ring. Chromium only, since the states are forced through its protocol.
//
//   figcraft-cli convert <library.figcraft> library.json
//   python3 phase-4-drawings-members.py library.json members.json
//   node phase-4-drawings.mjs members.json [set…]
//
// Not a gate: what it still finds is told in notes/phase-4-evidence.md, and most of it is the tool's.
import { readFileSync } from 'node:fs'
import { probe } from './browser.mjs'
const [file, ...only] = process.argv.slice(2)
const drawn = JSON.parse(readFileSync(file, 'utf8'))
const at = (o, name) => o.name === name ? o : (o.children ?? []).map((c) => at(c, name)).find(Boolean)
const dis = (p) => (p.availability === 'disabled' ? ' disabled' : '')
const force = (p) => [p.pointer === 'hover' && 'hover', ...(p.pointer === 'active' ? ['hover', 'active'] : []), ...(p.focus === 'focus' ? ['focus', 'focus-visible'] : [])].filter(Boolean)
const icon = '<insufferable-icon name="x"></insufferable-icon>'
// How each set is written, where its face, its words and its ring are in the page, and the drawing's layers of the same.
const sets = {
  Button: { html: (p) => `<button type="button" class="t ${p.variant === 'rest' ? '' : p.variant}"${p.selection === 'pressed' ? ' aria-pressed="true"' : ''}${dis(p)}>Save</button>`, face: 'Face', words: 'Label' },
  IconButton: { html: (p) => `<button type="button" aria-label="x" class="t ${p.variant === 'rest' ? '' : p.variant}"${p.selection === 'pressed' ? ' aria-pressed="true"' : ''}${dis(p)}>${icon}</button>`, face: 'Face', words: 'Glyph', wordsIn: 'insufferable-icon' },
  MenuItem: { html: (p) => `<insufferable-menu role="menu"><button type="button" role="menuitem" class="t"${dis(p)}>Copy</button></insufferable-menu>`, words: 'Label' },
  PaginationItem: { html: (p) => `<ul class="pagination"><li><a class="t" ${p.availability === 'disabled' ? 'role="link" aria-disabled="true"' : 'href="?p"'}${p.selection === 'current' ? ' aria-current="page"' : ''}>2</a></li></ul>`, words: 'Label' },
  Checkbox: { html: (p) => `<input type="${p.type}" class="t" ${p.selection === 'selected' ? 'checked' : ''} ${p.validity === 'invalid' ? 'aria-invalid="true"' : ''}>`, face: 'Box' },
  Switch: { html: (p) => `<input type="checkbox" role="switch" class="t" ${p.selection === 'selected' ? 'checked' : ''} ${p.validity === 'invalid' ? 'aria-invalid="true"' : ''}${dis(p)}>`, face: 'Track' },
  Field: { html: (p) => `<label>Name ${p.control === 'textarea' ? `<textarea class="t" ${p.validity === 'invalid' ? 'aria-invalid="true"' : ''}${dis(p)}>Quince</textarea>` : p.control === 'select' ? `<select class="t" ${p.validity === 'invalid' ? 'aria-invalid="true"' : ''}${dis(p)}><option>Quince</option></select>` : `<input class="t" value="Quince" ${p.validity === 'invalid' ? 'aria-invalid="true"' : ''}${dis(p)}>`}</label>`, face: 'Face', ring: 'Ring' },
  Link: { html: () => '<p><a class="t" href="?x">See the recipe</a></p>', words: 'Label', noHeight: true },
  SegmentedOption: { html: (p, i) => `<fieldset class="segmented"><legend>View</legend><label class="t"><input type="radio" name="v${i}" ${p.selection === 'selected' ? 'checked' : ''}${dis(p)}> List</label></fieldset>`, words: 'Label' },
  ListboxOption: { html: (p) => `<select size="4"${p.holder === 'focused' ? ' class="h"' : ''}><option class="t" ${p.selection === 'selected' ? 'selected' : ''}${dis(p)}>Apple</option><option>Pear</option></select>`, words: 'Label' },
  Tab: { html: (p) => `<insufferable-tabs role="tablist"><button type="button" role="tab" class="t" aria-selected="${p.selection === 'selected'}"${dis(p)}>Apple</button></insufferable-tabs>`, face: 'Face', words: 'Label' },
  PillTab: { html: (p) => `<insufferable-tabs role="tablist" class="pill"><button type="button" role="tab" class="t" aria-selected="${p.selection === 'selected'}"${dis(p)}>Apple</button></insufferable-tabs>`, face: 'Face', words: 'Label' },
  TreeRow: { html: (p) => `<insufferable-tree${p.holder === 'focused' ? ' class="h"' : ''}><ul role="tree"><li role="treeitem" ${p.node === 'end' ? '' : `aria-expanded="${p.node === 'open'}"`} aria-selected="${p.selection === 'selected'}"><span class="t"><span>Paola</span> <code>.name</code></span></li></ul></insufferable-tree>`, words: 'Name', wordsIn: 'span' },
  DockButton: { html: (p) => `<insufferable-shell><insufferable-toolbar role="toolbar" class="dock" aria-orientation="vertical"><button type="button" class="t" aria-expanded="${p.disclosure === 'open'}"${dis(p)}>${icon} Structure</button></insufferable-toolbar></insufferable-shell>`, words: 'Label' },
  ChoiceRow: { html: (p, i) => `<fieldset class="choices"><legend>Amend</legend><label class="t"><input type="radio" name="c${i}" ${p.selection === 'selected' ? 'checked' : ''}${dis(p)}> <span>This paragraph</span> <small>One</small> <data value="1">1</data></label></fieldset>`, words: 'Title', wordsIn: 'span' },
  Callout: { html: (p) => `<div role="note" class="t ${p.variant === 'rest' ? '' : p.variant}"><p>Text</p></div>`, words: 'Text', noHeight: true, start: true },
  Status: { html: (p) => `<small class="status t ${p.variant === 'rest' ? '' : p.variant}"></small>` },
  Meter: { html: () => '<meter class="t" min="0" max="100" value="60"></meter>' },
  Tag: { html: () => '<small class="tag t">Draft</small>', words: 'Label' },
  Count: { html: () => '<button type="button">All <data class="t" value="12">12</data></button>', words: 'Value', noHeight: true, count: true },
  Key: { html: () => '<kbd class="t">Esc</kbd>', words: 'Label' },
  Chip: { html: () => '<ul class="chips"><li class="t"><code>hyphens</code> <button type="button" aria-label="x">' + icon + '</button></li></ul>', words: 'Value', wordsIn: 'code' },
  Avatar: { html: () => '<span class="avatar t" role="img" aria-label="Ada">AL</span>', words: 'Initials' },
  Card: { html: () => '<article class="card t"><h3>Quince</h3><p>Text</p></article>', words: 'Heading', wordsIn: 'h3', noHeight: true },
  Skeleton: { html: (p) => `<span class="skeleton t ${p.shape === 'bar' ? '' : p.shape}"></span>`, noHeight: true },
  TableCell: { html: (p) => `<table><thead><tr><th scope="col" class="${p.kind === 'header' ? 't' : ''}">Kind</th></tr></thead><tbody><tr><td class="${p.kind === 'cell' ? 't' : ''}">Quince</td></tr></tbody></table>`, words: 'Text' },
}
const near = (a, b, by) => a == null || b == null || Math.abs(a - b) <= by
const clear = (c) => !c || c[3] < 0.01
const same = (a, b) => (clear(a) && clear(b)) || (!clear(a) && !clear(b) && a.every((v, i) => Math.abs(v - b[i]) <= (i < 3 ? 2 : 0.03)))
const hex = (c) => clear(c) ? 'none' : '#' + c.slice(0, 3).map((v) => v.toString(16).padStart(2, '0')).join('') + (c[3] > 0.99 ? '' : `/${c[3]}`)

await probe('the drawings and the browser', async ({ page, base, blank, see, expect }) => {
  const names = (only.length ? only : Object.keys(sets)).filter((name) => drawn[name])
  for (const name of names) {
    const set = sets[name]
    const members = Object.entries(drawn[name]).map(([key, node]) => [Object.fromEntries(key.split(', ').map((part) => part.split('='))), node, key])
      // A row has the focus only where its tree or list has it too.
      .filter(([p]) => !(p.holder === 'rest' && p.focus === 'focus'))
    await blank(`<main>${members.map(([p], i) => `<div class="m" id="m${i}" style="inline-size:30rem;margin:12px">${set.html(p, i)}</div>`).join('')}</main>`)
    const session = await page.context().newCDPSession(page)
    await session.send('DOM.enable'); await session.send('CSS.enable')
    const { root } = await session.send('DOM.getDocument')
    for (const [i, [p]] of members.entries()) {
      const { nodeId } = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector: `#m${i} .t` })
      if (force(p).length) await session.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: force(p) })
      // The focus of a tree is on the item, and its ring on the row inside.
      if (name === 'TreeRow' && p.focus === 'focus') { const item = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector: `#m${i} li` }); await session.send('CSS.forcePseudoState', { nodeId: item.nodeId, forcedPseudoClasses: ['focus', 'focus-visible'] }) }
      if (p.holder === 'focused') { const h = await session.send('DOM.querySelector', { nodeId: root.nodeId, selector: `#m${i} .h` }); if (h.nodeId) await session.send('CSS.forcePseudoState', { nodeId: h.nodeId, forcedPseudoClasses: ['focus-within', ...(name === 'ListboxOption' ? ['focus', 'focus-visible'] : [])] }) }
    }
    await page.waitForTimeout(500)
    const real = await page.evaluate(({ wordsIn, before }) => {
      const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
      const rgba = (color) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1); const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data; return [r, g, b, Math.round(a / 2.55) / 100] }
      return [...document.querySelectorAll('.m')].map((m) => {
        const face = m.querySelector('.t'); if (!face) return null
        const style = getComputedStyle(face, before ? '::before' : null)
        const words = getComputedStyle(wordsIn ? face.querySelector(wordsIn) ?? face : face)
        const bottom = parseFloat(style.borderBottomWidth), left = parseFloat(style.borderLeftWidth)
        return { fill: rgba(style.backgroundColor), edge: bottom ? rgba(style.borderBottomColor) : left ? rgba(style.borderLeftColor) : null, r: parseFloat(style.borderTopLeftRadius), h: before ? parseFloat(style.height) : face.getBoundingClientRect().height,
          ring: style.outlineStyle === 'none' ? null : rgba(style.outlineColor), words: rgba(words.color), px: parseFloat(words.fontSize), wght: Number(words.fontWeight) }
      })
    }, { wordsIn: set.wordsIn, before: set.before })
    const off = new Map()
    const miss = (what, key, a, b) => { const line = `${what}: drawn ${a}, browser ${b}`; off.set(line, [...(off.get(line) ?? []), key]) }
    for (const [i, [p, node, key]] of members.entries()) {
      const r = real[i]; if (!r) { miss('no element', key, '', ''); continue }
      const face = set.face ? at(node, set.face) : node, words = set.words && at(node, set.words)
      const ringNode = set.ring ? at(node, set.ring) : set.face ? node : node
      if (!same(face.fill, r.fill)) miss('ground', key, hex(face.fill), hex(r.fill))
      if (set.face && !same(face.stroke, r.edge)) miss('edge', key, hex(face.stroke), hex(r.edge))
      if (p.focus && !same(ringNode.stroke, r.ring)) miss('ring', key, hex(ringNode.stroke), hex(r.ring))
      if (face.r != null && !near(Math.min(face.r, face.h / 2), Math.min(r.r, r.h / 2), 3)) miss('corner', key, face.r, r.r)
      if (!set.noHeight && !near(face.h, r.h, 1)) miss('height', key, face.h, Math.round(r.h * 10) / 10)
      if (words) { if (!same(words.fill, r.words)) miss('words', key, hex(words.fill), hex(r.words)); if (!near(words.px, r.px, 0.6)) miss('size', key, words.px, r.px); if (words.wght && words.wght !== r.wght) miss('weight', key, words.wght, r.wght) }
    }
    expect(`${name}: ${members.length} members drawn as the browser draws them`, off.size, 0)
    for (const [line, keys] of off) see(`  ${line} · ${keys.length} of ${members.length}`, keys[0])
  }
}, { engines: ['chromium'], viewport: { width: 900, height: 900 } })
