// Which words stand on which ground: every colour role is painted a colour of its own, and every page of dev/ is walked
// at rest, with every :hover rule made true, and with :active too, in light and in dark. It fails on a pair of roles that
// `src/color.ts` does not measure. It reads words, not marks, edges or rings, and only what the pages show.
// After `pnpm build`: node specs/006-next-key/probes/theme-pairs.mjs [all]     `all` prints every pair and where it was met
import { readdirSync, readFileSync } from 'node:fs'
import { pairs } from '../../../dist/color.js'
import { probe } from './browser.mjs'

const css = readFileSync(new URL('../../../dist/insufferable.css', import.meta.url), 'utf8')
// `clear` is no ground: it stays transparent, and what is behind it counts.
const roles = [...new Set([...css.matchAll(/--ins-color-([\w-]+)\s*:/g)].map((found) => found[1]))].filter((role) => role !== 'clear')
const code = (n) => `rgb(${(n * 37) % 251 + 2}, ${(n * 91) % 241 + 5}, ${n + 1})`
const paint = `:root, :root * { ${roles.map((role, n) => `--ins-color-${role}: ${code(n)} !important`).join(';')} }`
const kebab = (role) => role.replace('.', '-').replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
const measured = new Set(pairs.filter(({ owes }) => owes === 4.5).map(({ role, on }) => `${kebab(role)} on ${kebab(on)}`))
// A tooltip turns the page over: the paper on the text's colour is the first pair, read backwards. A status hides its word.
measured.add('surface on text-1')

for (const colorScheme of ['light', 'dark']) await probe(`pairs of words and grounds, ${colorScheme}`, async ({ page, base, see, expect }) => {
  const met = new Map()
  for (const file of readdirSync(new URL('../../../dev/', import.meta.url)).filter((name) => name.endsWith('.html'))) {
    await page.goto(`${base}/dev/${file}`)
    await page.waitForTimeout(80)
    const here = await page.evaluate(({ paint, names }) => {
      const out = []
      const walk = (state) => {
        for (const element of document.querySelectorAll('body *')) {
          if (!element.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || element.matches('small.status, :disabled, [aria-disabled=true], :disabled *, [aria-disabled=true] *')) continue
          if (![...element.childNodes].some((node) => node.nodeType === 3 && node.data.trim())) continue
          let at = element, ground
          while (at && !ground) { const colour = getComputedStyle(at).backgroundColor; if (colour !== 'rgba(0, 0, 0, 0)') ground = colour; at = at.parentElement }
          const words = names[getComputedStyle(element).color]
          if (words && names[ground] && words !== 'text-disabled') out.push([`${words} on ${names[ground]}`, `${state} ${element.localName}${[...element.classList].map((name) => `.${name}`).join('')}`])
        }
      }
      const painted = document.createElement('style')
      painted.textContent = paint
      document.head.append(painted)
      for (const dialog of document.querySelectorAll('dialog:not([open])')) try { dialog.showModal() } catch {}
      for (const popover of document.querySelectorAll('[popover]:not(:popover-open)')) try { popover.showPopover() } catch {}
      for (const details of document.querySelectorAll('details')) details.open = true
      walk('at rest')
      const sheet = [...document.styleSheets].find((each) => each.href?.endsWith('insufferable.css'))
      for (const [state, pattern] of sheet ? [['hover', /:hover/g], ['pressed', /:(hover|active)/g]] : []) {
        const turned = (rules) => [...rules].map((rule) => rule.selectorText ? `${rule.selectorText.replaceAll(pattern, ':not(#nobody)')} { ${rule.style.cssText} ${turned(rule.cssRules ?? [])} }`
          : rule.cssRules ? `${rule.cssText.slice(0, rule.cssText.indexOf('{'))} { ${turned(rule.cssRules)} }` : '').join('\n')
        const copy = document.createElement('style')
        copy.textContent = turned(sheet.cssRules)
        painted.before(copy)
        sheet.disabled = true
        walk(state)
        copy.remove()
        sheet.disabled = false
      }
      return out
    }, { paint, names: Object.fromEntries(roles.map((role, n) => [code(n), role])) })
    for (const [pair, where] of here) met.set(pair, (met.get(pair) ?? new Set()).add(`${file.slice(0, -5)}, ${where}`))
  }
  if (process.argv[2] === 'all') for (const [pair, where] of [...met].sort()) see(pair, `${where.size} places, as ${[...where][0]}`)
  see('pairs met', met.size)
  expect('pairs nobody measures', Object.fromEntries([...met].filter(([pair]) => !measured.has(pair)).map(([pair, where]) => [pair, [...where].slice(0, 3)])), {})
}, { engines: ['chromium'], viewport: { width: 1300, height: 900 }, colorScheme })
