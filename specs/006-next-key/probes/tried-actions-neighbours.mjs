// Every element of every dev page, on the shipped and on the patched sheet: at rest, with every button pressed, disabled
// and busy, and with the pointer on each neighbour of the button (chips, pagination, calendar, properties, dock).
// The plan expects only the icon button's flex, the busy children and ring, and the current link.
import { globSync } from 'node:fs'
import { basename } from 'node:path'
import { fileURLToPath } from 'node:url'
import { probe } from './browser.mjs'
import { build, serve, SHIPPED } from './tried-actions-lib.mjs'

const { css: BUILT } = build()
const pages = globSync(fileURLToPath(new URL('../../../dev/*.html', import.meta.url))).map((p) => basename(p)).sort()
const snap = (page) => page.evaluate(() => {
  const out = []
  const walk = (root) => root.querySelectorAll('*').forEach((e) => {
    if (e.shadowRoot) walk(e.shadowRoot)
    if (e.closest('head, script, style')) return
    for (const pseudo of [null, '::before', '::after']) {
      const s = getComputedStyle(e, pseudo)
      if (pseudo && (s.content === 'none' || s.content === 'normal')) continue
      const r = pseudo ? null : e.getBoundingClientRect()
      const o = {}; for (const p of ['display', 'position', 'color', 'backgroundColor', 'borderTopColor', 'borderTopWidth', 'borderTopStyle', 'borderRadius', 'paddingLeft', 'paddingTop', 'marginTop', 'marginLeft', 'fontWeight', 'fontSize', 'textDecorationLine', 'textDecorationThickness', 'whiteSpace', 'visibility', 'opacity', 'flexShrink', 'outlineColor', 'minHeight', 'cursor']) o[p] = s[p]
      if (r) o.box = [r.width, r.height].map(Math.round).join('x')
      out.push([`${e.localName}${e.className && typeof e.className === 'string' ? '.' + e.className : ''}${e.ariaLabel ? `[${e.ariaLabel}]` : ''} "${e.textContent.trim().slice(0, 20)}"${pseudo ?? ''}`, o])
    }
  })
  walk(document)
  return out
})
const compare = (a, b) => {
  if (a.length !== b.length) return [`count ${a.length} / ${b.length}`]
  const kinds = new Map()
  a.forEach(([who, s], i) => { for (const k in s) if (s[k] !== b[i][1][k]) { const key = `${who.replace(/ ".*"/, '')} ${k}: ${s[k]} -> ${b[i][1][k]}`; kinds.set(key, (kinds.get(key) ?? 0) + 1) } })
  return [...kinds].map(([k, n]) => `${k} (${n})`)
}
const NEAR = 'ul.chips button, ul.pagination button, insufferable-calendar header button, div.property > button, insufferable-toolbar.dock button, ul.pagination a, ol.breadcrumb a'

await probe('neighbours on the dev pages', async ({ page, base, see, expect }) => {
  const found = {}
  for (const name of pages) {
    const got = {}
    for (const [which, sheet] of [['shipped', SHIPPED], ['built', BUILT]]) {
      await serve(page, sheet)
      await page.goto(`${base}/dev/${name}`); await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important }' })
      await page.mouse.move(0, 0); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(400)
      const states = { rest: await snap(page) }
      const hovers = []
      for (const near of await page.locator(NEAR).all()) if (await near.isVisible() && hovers.length < 8) { try { await near.hover({ timeout: 2000 }); hovers.push(await near.evaluate((e) => { const s = getComputedStyle(e); return [e.textContent.trim() || e.ariaLabel, s.color, s.backgroundColor, s.borderTopColor, s.textDecorationThickness].join(' ') })) } catch { hovers.push('not hoverable') } }
      states.hover = hovers; await page.mouse.move(0, 0)
      for (const [state, attr] of [['pressed', 'aria-pressed'], ['unavailable', 'aria-disabled'], ['busy', 'aria-busy']]) {
        await page.evaluate((attr) => { document.querySelectorAll('[data-was]').forEach((b) => { b.removeAttribute(b.dataset.was) }); document.querySelectorAll('button').forEach((b) => { if (!b.hasAttribute(attr)) { b.setAttribute(attr, 'true'); b.dataset.was = attr } }) }, attr)
        states[state] = await snap(page)
      }
      got[which] = states
    }
    for (const state of ['rest', 'pressed', 'unavailable', 'busy']) for (const d of compare(got.shipped[state], got.built[state])) (found[`${state}: ${d}`] ??= []).push(name)
    got.shipped.hover.forEach((h, i) => { if (h !== got.built.hover[i]) (found[`hover: ${h} -> ${got.built.hover[i]}`] ??= []).push(name) })
  }
  // What the patch is meant to move: the icon button's flex, the clear ring's `color: initial`, a busy button's content.
  const meant = /flexShrink: 1 -> 0|::after (color|outlineColor): |^busy: .* (visibility: hidden -> visible|opacity: \S+ -> 0)|progress\.spinner.* box|skeleton.* opacity/
  const other = Object.entries(found).filter(([d]) => !meant.test(d))
  for (const [d, where] of other) see(d.slice(0, 200), [...new Set(where)].join(' '))
  expect('differences the plan does not name', other.length, 0)
})
